#!/usr/bin/env python3
"""Everwell retrieval: candidates only; no clinical or appraisal status changes."""
import argparse, datetime, hashlib, json, os, re, time, urllib.request, urllib.parse
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parent
OUT=ROOT/"retrieval-results"
FILES=["BATCH_75_BULK_300_ARCHIVE_EXTRACTION.json","BATCH_76_BULK_500_ARCHIVE_EXTRACTION.json","BATCH_77_BULK_637_ARCHIVE_EXTRACTION.json"]
NCBI="https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"
EPMC="https://www.ebi.ac.uk/europepmc/webservices/rest/"
CROSS="https://api.crossref.org/works/"
def now(): return datetime.datetime.now(datetime.timezone.utc).isoformat()
def save(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix(path.suffix+".tmp")
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
    tmp.replace(path)
def load():
    rows=[r for f in FILES for r in json.loads((ROOT/f).read_text())["records"]]
    ledger=json.loads((ROOT/"MASTER_LEDGER.json").read_text())["records"]
    assert len(rows)==len(ledger)==1437
    assert len({r["id"] for r in rows})==1437
    assert {r["id"] for r in rows}=={r["id"] for r in ledger}
    return rows
def request(base, params=None):
    url=base+("?" + urllib.parse.urlencode(params) if params else "")
    for attempt in range(3):
        time.sleep(.55)
        try:
            req=urllib.request.Request(url,headers={"User-Agent":"EverwellEvidenceAudit/1.0","Accept":"*/*"})
            with urllib.request.urlopen(req,timeout=35) as response:
                b=response.read(25_000_001)
                if len(b)>25_000_000: raise ValueError("response too large")
                return b,{"url":url,"retrieved_at":now(),"sha256":hashlib.sha256(b).hexdigest()}
        except Exception as e:
            error=type(e).__name__+": "+str(e)[:200]
            if attempt<2: time.sleep(2**attempt)
    return None,{"url":url,"retrieved_at":now(),"error":error}
def txt(node,path):
    x=node.find(path)
    return "".join(x.itertext()).strip() if x is not None else ""
def pubmed_parse(b):
    root=ET.fromstring(b)
    out={}
    for a in root.findall("./PubmedArticle"):
        p=txt(a,"./MedlineCitation/PMID")
        if not p: continue
        out[p]={"pmid":p,"title":txt(a,"./MedlineCitation/Article/ArticleTitle"),
            "ids":{x.get("IdType"):x.text for x in a.findall("./PubmedData/ArticleIdList/ArticleId")},
            "publication_types":[x.text for x in a.findall(".//PublicationType")],
            "grants":[{"id":txt(x,"GrantID"),"agency":txt(x,"Agency"),"country":txt(x,"Country")} for x in a.findall(".//Grant")],
            "coi_statement":txt(a,"./MedlineCitation/CoiStatement") or None,
            "integrity_links":[{"type":x.get("RefType"),"pmid":txt(x,"PMID"),"source":txt(x,"RefSource")} for x in a.findall(".//CommentsCorrections")],
            "registry_candidates":[txt(x,"AccessionNumberList/AccessionNumber") for x in a.findall(".//DataBank")],
            "affiliations":[x.text for x in a.findall(".//Affiliation") if x.text]}
    return out
def fetch_pubmed(ids):
    b,prov=request(NCBI,{"db":"pubmed","id":",".join(ids),"retmode":"xml","tool":"everwell_evidence_audit"})
    try: return pubmed_parse(b) if b else {},prov
    except ET.ParseError: return {},dict(prov,error="invalid XML")
def europe(field,value):
    query=f'{field}:"{value}"' + (" AND SRC:MED" if field=="EXT_ID" else "")
    b,prov=request(EPMC+"search",{"query":query,"format":"json","resultType":"core","pageSize":25})
    try:
        hits=json.loads(b)["resultList"]["result"] if b else []
        exact=[x for x in hits if str(x.get("pmid") or x.get("id"))==value] if field=="EXT_ID" else [x for x in hits if str(x.get("doi","")).lower()==value.lower()]
        if len(exact)!=1: return None,dict(prov,error="no unique exact match")
        x=exact[0]
        return {k:x.get(k) for k in ("pmid","pmcid","doi","title","authorString","pubYear","isOpenAccess","pubTypeList","grantsList","authorIdList","commentCorrectionList")},prov
    except (ValueError,KeyError,TypeError): return None,dict(prov,error="invalid JSON")
def crossref(doi):
    b,prov=request(CROSS+urllib.parse.quote(doi,safe=""))
    try:
        x=json.loads(b)["message"] if b else {}
        if str(x.get("DOI","")).lower()!=doi.lower(): return None,dict(prov,error="DOI mismatch")
        return {k:x.get(k) for k in ("DOI","title","type","funder","relation","update-to","updated-by","license","published")},prov
    except (ValueError,KeyError,TypeError): return None,dict(prov,error="invalid JSON")
def fulltext(pmc):
    if not re.fullmatch(r"PMC\d+",pmc): return None,{"error":"invalid PMCID"}
    b,prov=request(EPMC+pmc+"/fullTextXML")
    if not b: return None,prov
    try:
        root=ET.fromstring(b)
        nodes=[]
        for x in root.iter():
            tag=x.tag.split("}")[-1]
            heading=txt(x,"title")
            if tag in ("funding-group","conflict-of-interest") or (tag in ("sec","fn") and re.search(r"funding|conflict|competing interest|disclosure|role of (the )?sponsor",heading+" "+str(x.attrib),re.I)):
                # Record locators and hashes, not copyrighted full text.
                content=" ".join("".join(x.itertext()).split())
                nodes.append({"tag":tag,"id":x.get("id"),"heading":heading,"text_sha256":hashlib.sha256(content.encode()).hexdigest(),"characters":len(content)})
        return {"pmcid":pmc,"disclosure_section_candidates":nodes,"license_candidates":[x.attrib for x in root.findall(".//license")]},prov
    except ET.ParseError: return None,dict(prov,error="invalid XML")
def key(r):
    return "pmid:"+str(r["pmid"]) if r.get("pmid") else "doi:"+r["doi"].lower() if r.get("doi") else "url:"+str(r.get("url"))
def path_for(k): return OUT/"records"/(hashlib.sha256(k.encode()).hexdigest()+".json")
def run(limit, refresh):
    rows=load(); groups={}
    for r in rows: groups.setdefault(key(r),[]).append(r)
    def pending(k):
        p=path_for(k)
        if refresh or not p.exists(): return True
        try: return not json.loads(p.read_text()).get("metadata_retrieved")
        except (ValueError,OSError): return True
    keys=[k for k in groups if pending(k)]
    chosen=keys[:limit] if limit else keys
    pmids=[k[5:] for k in chosen if k.startswith("pmid:") and k[5:].isdigit()]
    pub={}
    for i in range(0,len(pmids),100):
        batch=pmids[i:i+100]; found,prov=fetch_pubmed(batch)
        for p in batch: pub[p]=(found.get(p),prov)
    for k in chosen:
        result={"key":k,"record_ids":[r["id"] for r in groups[k]],"retrieved_at":now(),"metadata_retrieved":False,"evidence":{},"provenance":{},"status":"unresolved","clinical_review":False,"publish":False,"automation_allowed":False,"full_appraisal":False}
        if k.startswith("pmid:"):
            p=k[5:]; x,prov=pub.get(p,(None,{"error":"invalid PMID"}))
            result["evidence"]["pubmed"]=x;result["provenance"]["pubmed"]=prov
            if not x:
                x2,p2=europe("EXT_ID",p);result["evidence"]["europe_pmc"]=x2;result["provenance"]["europe_pmc"]=p2
        elif k.startswith("doi:"):
            x2,p2=europe("DOI",k[4:]);result["evidence"]["europe_pmc"]=x2;result["provenance"]["europe_pmc"]=p2
        else:
            result["status"]="manual_url_identity_media_or_rights_review"
        x=result["evidence"].get("pubmed") or {}
        y=result["evidence"].get("europe_pmc") or {}
        doi=(x.get("ids") or {}).get("doi") or y.get("doi") or (k[4:] if k.startswith("doi:") else None)
        if doi and re.fullmatch(r"10\.\d{4,9}/\S+",doi):
            z,p3=crossref(doi);result["evidence"]["crossref"]=z;result["provenance"]["crossref"]=p3
        pmc=(x.get("ids") or {}).get("pmc") or y.get("pmcid")
        if pmc:
            z,p4=fulltext(pmc);result["evidence"]["fulltext_locators"]=z;result["provenance"]["fulltext_locators"]=p4
        result["metadata_retrieved"]=any(result["evidence"].get(a) for a in ("pubmed","europe_pmc","crossref"))
        if result["metadata_retrieved"]: result["status"]="retrieved_candidate_requires_identity_and_scientific_review"
        save(path_for(k),result)
    records=[]
    for k in groups:
        p=path_for(k)
        if p.exists():
            x=json.loads(p.read_text());assert x["key"]==k
            assert set(x["record_ids"])=={r["id"] for r in groups[k]}
            assert not x["full_appraisal"] and not x["publish"] and not x["clinical_review"] and not x["automation_allowed"]
            records.append({"key":k,"record_ids":x["record_ids"],"status":x["status"],"metadata_retrieved":x["metadata_retrieved"],"file":str(p.relative_to(OUT))})
    summary={"generated_at":now(),"inventory":len(rows),"groups":len(groups),"attempted_this_run":len(chosen),"groups_with_saved_result":len(records),"metadata_groups":sum(r["metadata_retrieved"] for r in records),"metadata_record_ids":sum(len(r["record_ids"]) for r in records if r["metadata_retrieved"]),"new_full_appraisals":0,"records":records}
    save(OUT/"summary.json",summary)
    print(json.dumps({k:v for k,v in summary.items() if k!="records"},indent=2))
def self_test():
    rows=load();assert len(rows)==1437
    xml=b'<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID>123</PMID><Article><ArticleTitle>Test</ArticleTitle><GrantList><Grant><GrantID>G1</GrantID></Grant></GrantList></Article><CoiStatement>Disclosure</CoiStatement><CommentsCorrectionsList><CommentsCorrections RefType="RetractionIn"><PMID>456</PMID></CommentsCorrections></CommentsCorrectionsList></MedlineCitation><PubmedData><ArticleIdList><ArticleId IdType="doi">10.1234/test</ArticleId></ArticleIdList></PubmedData></PubmedArticle></PubmedArticleSet>'
    x=pubmed_parse(xml)["123"];assert x["grants"][0]["id"]=="G1" and x["integrity_links"][0]["type"]=="RetractionIn" and x["coi_statement"]=="Disclosure"
    assert key({"pmid":"123"})=="pmid:123"
    print("Offline inventory and XML fixture checks passed.")
if __name__=="__main__":
    ap=argparse.ArgumentParser();ap.add_argument("--limit",type=int,default=0,help="0 = all pending groups");ap.add_argument("--refresh",action="store_true");ap.add_argument("--self-test",action="store_true");args=ap.parse_args()
    if args.limit<0: ap.error("limit must be nonnegative")
    self_test() if args.self_test else run(args.limit,args.refresh)
