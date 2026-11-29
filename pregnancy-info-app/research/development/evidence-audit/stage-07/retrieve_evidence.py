#!/usr/bin/env python3
"""Everwell retrieval: candidates only; no clinical or appraisal status changes."""
import argparse, datetime, hashlib, json, os, re, time, urllib.request, urllib.parse
from pathlib import Path
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

# Exact public source hosts from the archived inventory; no arbitrary redirects.
URL_HOSTS = set(["academic.oup.com","afro.who.int","apps.apple.com","bjsm.bmj.com","bjsmbmj.podbean.com","bornathomefilm.com","bornforthis.us","cdn.who.int","clinicaltrials.gov","commons.wikimedia.org","dailymed.nlm.nih.gov","diabetesjournals.org","educare.fiocruz.br","embryology.med.unsw.edu.au","etheses.whiterose.ac.uk","evidencebasedbirth.com","globalhealthmedia.org","ideiasus.fiocruz.br","irep.ntu.ac.uk","jamanetwork.com","journals.plos.org","lilynicholsrdn.com","link.springer.com","maternalwarningsigns.org","medlineplus.gov","medsafe.govt.nz","mothertobaby.org","myhealth.alberta.ca","new.scielo.br","newbornscreening.hrsa.gov","odphp.health.gov","ods.od.nih.gov","onehealthtrust.org","openstax.org","ourarchive.otago.ac.nz","parentingscience.com","pehsu.net","pmc.ncbi.nlm.nih.gov","podcasts.apple.com","podcasts.ox.ac.uk","portaldeboaspraticas.iff.fiocruz.br","presse.inserm.fr","publications.aap.org","pure.kaist.ac.kr","raisingchildren.net.au","realfoodforpregnancy.com","repository.up.ac.za","researchspace.ukzn.ac.za","signhealth.org.uk","smart.servier.com","sph.brown.edu","sph.umich.edu","teses.usp.br","thebirthhour.com","thepogp.co.uk","uktis.org","wellcomecollection.org","westernhealth.org.au","www.3dembryoatlas.com","www.aad.org","www.acog.org","www.ada.org","www.afro.who.int","www.ahrq.gov","www.ajogmfm.org","www.anzctr.org.au","www.asrm.org","www.atsdr.cdc.gov","www.bmj.com","www.buzzsprout.com","www.cambridge.org","www.canada.ca","www.canalsaude.fiocruz.br","www.cdc.gov","www.cochrane.org","www.cpsc.gov","www.crumii.com","www.dejavu.org","www.efsa.europa.eu","www.ema.europa.eu","www.emjreviews.com","www.epa.gov","www.epsjv.fiocruz.br","www.europe1.fr","www.fda.gov","www.gao.gov","www.gesund-ins-leben.de","www.gov.uk","www.healthychildren.org","www.hhs.gov","www.inserm.fr","www.isrctn.com","www.jstage.jst.go.jp","www.jwomenssportsmed.org","www.kindergesundheit-info.de","www.law.cornell.edu","www.leedsth.nhs.uk","www.medicinesinpregnancy.org","www.medlineplus.gov","www.medrxiv.org","www.nationalacademies.org","www.ncbi.nlm.nih.gov","www.nccih.nih.gov","www.nct.org.uk","www.nestlefoundation.org","www.nhs.uk","www.nhtsa.gov","www.niaid.nih.gov","www.nice.org.uk","www.nichd.nih.gov","www.nsw.gov.au","www.nuh.nhs.uk","www.nwlondonicb.nhs.uk","www.oviahealth.com","www.podcasts.ox.ac.uk","www.poison.org","www.radiopodcast.unam.mx","www.rcog.org.uk","www.redcross.org","www.researchbank.ac.nz","www.scielo.br","www.sciencedirect.com","www.selondonics.org","www.spreaker.com","www.thebusinessof.life","www.thewomens.org.au","www.tommys.org","www.uhbristol.nhs.uk","www.unicef.org","www.usfa.fema.gov","www.uspreventiveservicestaskforce.org","www.w3.org","www.who.int","www.whynothome.com","www.youtube.com"])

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
        exact=[x for x in hits if str(x.get("pmid") or x.get("id"))==value] if field=="EXT_ID" else [x for x in hits if str(x.get("pmcid","")).upper()==value.upper()] if field=="PMCID" else [x for x in hits if str(x.get("doi","")).lower()==value.lower()]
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

def safe_redirect(original, target):
    try:
        a=urllib.parse.urlsplit(original); b=urllib.parse.urlsplit(target)
        return (b.scheme=="https" and b.hostname is not None and not b.username and not b.password
                and b.port in (None,443) and
                (b.hostname==a.hostname or b.hostname.removeprefix("www.")==a.hostname.removeprefix("www.") or b.hostname in URL_HOSTS))
    except (ValueError,AttributeError):
        return False

class RestrictedRedirect(urllib.request.HTTPRedirectHandler):
    max_redirections=4
    max_repeats=2
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not safe_redirect(req.full_url,newurl): return None
        return super().redirect_request(req,fp,code,msg,headers,newurl)

class PageMetadata(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.title=[]; self.inside=False; self.meta={}
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=="title": self.inside=True
        if tag=="meta":
            name=(a.get("name") or a.get("property") or "").lower()
            if name in {"citation_title","citation_doi","citation_pmid","citation_publication_date","dc.identifier","dc.title","og:title","og:type","article:published_time"}:
                self.meta.setdefault(name,(a.get("content") or "")[:1000])
    def handle_endtag(self, tag):
        if tag=="title": self.inside=False
    def handle_data(self, data):
        if self.inside and sum(map(len,self.title))<2000: self.title.append(data[:2000])

def url_identifiers(url):
    u=urllib.parse.urlsplit(url)
    if u.scheme!="https" or u.hostname not in URL_HOSTS or u.username or u.password or u.port not in (None,443): return {}
    out={}
    if u.hostname=="pmc.ncbi.nlm.nih.gov":
        m=re.search(r"/articles/(PMC\d+)(?:/|$)",u.path,re.I)
        if m: out["pmcid"]=m.group(1).upper()
    if u.hostname=="clinicaltrials.gov":
        m=re.search(r"/(?:study|ct2/show)/(NCT\d{8})(?:/|$)",u.path,re.I)
        if m: out["nct"]=m.group(1).upper()
    decoded=urllib.parse.unquote(u.path)
    if u.hostname=="www.bmj.com":
        m=re.fullmatch(r"/content/\d+/(?:bmj\.)?([a-z]\d+)(?:\.full|\.abstract|\.pdf)?/?",decoded)
        if m: out["doi"]="10.1136/bmj."+m.group(1)
    if u.hostname=="www.isrctn.com":
        m=re.fullmatch(r"/(ISRCTN\d{8})/?",decoded,re.I)
        if m: out["doi"]="10.1186/"+m.group(1).upper()
    if u.hostname=="link.springer.com":
        m=re.search(r"/article/(10\.\d{4,9}/[^/]+)",decoded)
        if m: out["doi"]=m.group(1)
    if u.hostname=="journals.plos.org":
        d=urllib.parse.parse_qs(u.query).get("id",[""])[0]
        if re.fullmatch(r"10\.\d{4,9}/\S+",d): out["doi"]=d
    if u.hostname=="www.medrxiv.org":
        m=re.search(r"/content/(10\.\d{4,9}/[^/]+)",decoded)
        if m: out["doi"]=re.sub(r"v\d+$","",m.group(1)); out["versioned_url"]=url
    return out

def page_candidate(url):
    u=urllib.parse.urlsplit(url)
    if u.scheme!="https" or u.hostname not in URL_HOSTS or u.username or u.password or u.port not in (None,443):
        return None,{"error":"URL outside public HTTPS inventory allowlist"}
    prov={"url":url,"retrieved_at":now()}
    try:
        time.sleep(.55)
        req=urllib.request.Request(url,headers={"User-Agent":"EverwellEvidenceAudit/2.0","Accept":"text/html,application/pdf;q=0.5,*/*;q=0.1"})
        with urllib.request.build_opener(RestrictedRedirect()).open(req,timeout=12) as resp:
            typ=resp.headers.get_content_type()
            b=resp.read(1_000_001)
            truncated=len(b)>1_000_000; b=b[:1_000_000]
            prov.update({"http_status":resp.status,"final_url":resp.geturl(),"content_type":typ,"prefix_sha256":hashlib.sha256(b).hexdigest(),"bytes_hashed":len(b),"truncated":truncated})
            if typ not in ("text/html","application/xhtml+xml"):
                if b.startswith(b"%PDF-") or (typ.startswith("image/") and len(b)>100):
                    return {"content_type":typ,"identity_requires_manual_review":True},prov
                return None,dict(prov,error="non-HTML response without recognized document or image signature")
            parser=PageMetadata();parser.feed(b.decode(resp.headers.get_content_charset() or "utf-8",errors="replace"))
            title=" ".join("".join(parser.title).split())[:1000]
            label=parser.meta.get("citation_title") or parser.meta.get("dc.title") or parser.meta.get("og:title") or title
            if not label or re.search(r"access denied|just a moment|attention required|page not found|request blocked|verify (that )?you are human|robot check|403 forbidden|404 not found|captcha",label,re.I):
                return None,dict(prov,error="missing title or access/error page")
            return {"page_title":title,"metadata":parser.meta,"identity_requires_manual_review":True},prov
    except Exception as e:
        prov["error"]=type(e).__name__+": "+str(e)[:200]
        return None,prov

def norm_title(s):
    return re.sub(r"[\W_]+"," ",s.casefold()).strip()

def exact_title_candidate(titles):
    # Archived labels can be paraphrases; accept only one exact normalized title
    # across all returned DOIs, with sufficient specificity. Never infer identity.
    titles=list(dict.fromkeys(t.strip() for t in titles if isinstance(t,str) and len(t.split())>=6 and len(t)<=400))[:2]
    for title in titles:
        b,prov=request(CROSS,{"query.bibliographic":title,"rows":8})
        try:
            hits=json.loads(b)["message"]["items"] if b else []
            exact={h["DOI"].lower():h for h in hits if h.get("DOI") and any(norm_title(t)==norm_title(title) for t in h.get("title",[]) if isinstance(t,str))}
            if len(exact)==1:
                x=next(iter(exact.values()))
                return {"matched_archive_title":title,"identity_requires_manual_review":True,"metadata":{k:x.get(k) for k in ("DOI","title","type","funder","relation","update-to","updated-by","license","published")}},prov
        except (ValueError,KeyError,TypeError): pass
    return None,{"error":"no unique exact archived title in public Crossref results","attempted_titles":titles}

def youtube_candidate(url):
    u=urllib.parse.urlsplit(url)
    v=urllib.parse.parse_qs(u.query).get("v",[""])[0]
    if u.hostname!="www.youtube.com" or not re.fullmatch(r"[A-Za-z0-9_-]{11}",v): return None,{"error":"not an exact public video identifier"}
    b,prov=request("https://www.youtube.com/oembed",{"url":"https://www.youtube.com/watch?v="+v,"format":"json"})
    try:
        x=json.loads(b) if b else {}
        if not x.get("title") or x.get("provider_name")!="YouTube": return None,dict(prov,error="no public oEmbed metadata")
        return {"video_id":v,"title":x["title"],"author_name":x.get("author_name"),"author_url":x.get("author_url"),"identity_requires_manual_review":True},prov
    except (ValueError,TypeError): return None,dict(prov,error="invalid oEmbed JSON")

def registry_candidate(nct):
    b,prov=request("https://clinicaltrials.gov/api/v2/studies/"+nct)
    try:
        x=json.loads(b)["protocolSection"] if b else {}
        i=x.get("identificationModule",{})
        if i.get("nctId")!=nct: return None,dict(prov,error="registry ID mismatch")
        return {k:x.get(k) for k in ("identificationModule","statusModule","sponsorCollaboratorsModule","designModule","outcomesModule","oversightModule")},prov
    except (ValueError,KeyError,TypeError): return None,dict(prov,error="invalid registry response")

def key(r):
    return "pmid:"+str(r["pmid"]) if r.get("pmid") else "doi:"+r["doi"].lower() if r.get("doi") else "url:"+str(r.get("url"))
def path_for(k): return OUT/"records"/(hashlib.sha256(k.encode()).hexdigest()+".json")
def run(limit, refresh):
    rows=load(); groups={}
    for r in rows: groups.setdefault(key(r),[]).append(r)
    def pending(k):
        p=path_for(k)
        if refresh or not p.exists(): return True
        try:
            previous=json.loads(p.read_text())
            return not (previous.get("metadata_retrieved") or any(previous.get("evidence",{}).get(a) for a in ("registry_candidate","page_candidate","fulltext_locators","title_candidate","media_candidate")))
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
            url=k[4:]
            identifiers=url_identifiers(url)
            result["evidence"]["url_identifiers"]=identifiers
            if identifiers.get("pmcid"):
                z,p2=europe("PMCID",identifiers["pmcid"]);result["evidence"]["europe_pmc"]=z;result["provenance"]["europe_pmc"]=p2
            elif identifiers.get("doi"):
                z,p2=europe("DOI",identifiers["doi"]);result["evidence"]["europe_pmc"]=z;result["provenance"]["europe_pmc"]=p2
            if identifiers.get("nct"):
                z,p2=registry_candidate(identifiers["nct"]);result["evidence"]["registry_candidate"]=z;result["provenance"]["registry_candidate"]=p2
            if not result["evidence"].get("europe_pmc") and not result["evidence"].get("registry_candidate"):
                z,p2=page_candidate(url);result["evidence"]["page_candidate"]=z;result["provenance"]["page_candidate"]=p2
            host=urllib.parse.urlsplit(url).hostname
            if not result["evidence"].get("page_candidate") and host=="www.youtube.com":
                z,p2=youtube_candidate(url);result["evidence"]["media_candidate"]=z;result["provenance"]["media_candidate"]=p2
            academic={"jamanetwork.com","www.sciencedirect.com","www.scielo.br","new.scielo.br","publications.aap.org","academic.oup.com","www.bmj.com","bjsm.bmj.com","www.ajogmfm.org","diabetesjournals.org","teses.usp.br","irep.ntu.ac.uk"}
            if not any(result["evidence"].get(a) for a in ("page_candidate","europe_pmc","registry_candidate")) and not identifiers.get("doi") and host in academic:
                z,p2=exact_title_candidate([r.get("title") for r in groups[k]]);result["evidence"]["title_candidate"]=z;result["provenance"]["title_candidate"]=p2
        x=result["evidence"].get("pubmed") or {}
        y=result["evidence"].get("europe_pmc") or {}
        doi=(x.get("ids") or {}).get("doi") or y.get("doi") or (k[4:] if k.startswith("doi:") else (result["evidence"].get("url_identifiers") or {}).get("doi"))
        if doi and re.fullmatch(r"10\.\d{4,9}/\S+",doi):
            z,p3=crossref(doi);result["evidence"]["crossref"]=z;result["provenance"]["crossref"]=p3
        pmc=(x.get("ids") or {}).get("pmc") or y.get("pmcid") or (result["evidence"].get("url_identifiers") or {}).get("pmcid")
        if pmc:
            z,p4=fulltext(pmc);result["evidence"]["fulltext_locators"]=z;result["provenance"]["fulltext_locators"]=p4
        result["metadata_retrieved"]=any(result["evidence"].get(a) for a in ("pubmed","europe_pmc","crossref"))
        if result["metadata_retrieved"]: result["status"]="retrieved_candidate_requires_identity_and_scientific_review"
        elif result["evidence"].get("registry_candidate") or result["evidence"].get("page_candidate") or result["evidence"].get("fulltext_locators") or result["evidence"].get("title_candidate") or result["evidence"].get("media_candidate"):
            result["status"]="url_candidate_requires_manual_identity_and_scientific_review"
        save(path_for(k),result)
    records=[]
    for k in groups:
        p=path_for(k)
        if p.exists():
            x=json.loads(p.read_text());assert x["key"]==k
            assert set(x["record_ids"])=={r["id"] for r in groups[k]}
            assert not x["full_appraisal"] and not x["publish"] and not x["clinical_review"] and not x["automation_allowed"]
            records.append({"key":k,"record_ids":x["record_ids"],"status":x["status"],"metadata_retrieved":x["metadata_retrieved"],"url_candidate_retrieved":bool(x["evidence"].get("registry_candidate") or x["evidence"].get("page_candidate") or x["evidence"].get("fulltext_locators") or x["evidence"].get("title_candidate") or x["evidence"].get("media_candidate")),"file":str(p.relative_to(OUT))})
    summary={"generated_at":now(),"inventory":len(rows),"groups":len(groups),"attempted_this_run":len(chosen),"groups_with_saved_result":len(records),"metadata_groups":sum(r["metadata_retrieved"] for r in records),"metadata_record_ids":sum(len(r["record_ids"]) for r in records if r["metadata_retrieved"]),"url_candidate_only_groups":sum(r["url_candidate_retrieved"] and not r["metadata_retrieved"] for r in records),"url_candidate_only_record_ids":sum(len(r["record_ids"]) for r in records if r["url_candidate_retrieved"] and not r["metadata_retrieved"]),"new_full_appraisals":0,"records":records}
    save(OUT/"summary.json",summary)
    print(json.dumps({k:v for k,v in summary.items() if k!="records"},indent=2))
def self_test():
    rows=load();assert len(rows)==1437
    xml=b'<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID>123</PMID><Article><ArticleTitle>Test</ArticleTitle><GrantList><Grant><GrantID>G1</GrantID></Grant></GrantList></Article><CoiStatement>Disclosure</CoiStatement><CommentsCorrectionsList><CommentsCorrections RefType="RetractionIn"><PMID>456</PMID></CommentsCorrections></CommentsCorrectionsList></MedlineCitation><PubmedData><ArticleIdList><ArticleId IdType="doi">10.1234/test</ArticleId></ArticleIdList></PubmedData></PubmedArticle></PubmedArticleSet>'
    x=pubmed_parse(xml)["123"];assert x["grants"][0]["id"]=="G1" and x["integrity_links"][0]["type"]=="RetractionIn" and x["coi_statement"]=="Disclosure"
    assert key({"pmid":"123"})=="pmid:123"
    assert url_identifiers("https://pmc.ncbi.nlm.nih.gov/articles/PMC123/")=={"pmcid":"PMC123"}
    assert url_identifiers("https://clinicaltrials.gov/study/NCT12345678")=={"nct":"NCT12345678"}
    assert url_identifiers("https://example.invalid/")=={}
    parser=PageMetadata(); parser.feed('<title>Example</title><meta name="citation_doi" content="10.1234/test">'); assert parser.title==["Example"] and parser.meta["citation_doi"]=="10.1234/test"
    assert safe_redirect("https://www.fda.gov/a","https://www.fda.gov/b")
    assert not safe_redirect("https://www.fda.gov/a","http://www.fda.gov/b")
    assert not safe_redirect("https://www.fda.gov/a","https://127.0.0.1/")
    assert url_identifiers("https://www.bmj.com/content/348/bmj.g2107.full")=={"doi":"10.1136/bmj.g2107"}
    assert url_identifiers("https://www.isrctn.com/ISRCTN16425597")=={"doi":"10.1186/ISRCTN16425597"}
    assert norm_title("An Example: Test!")=="an example test"
    print("Offline inventory, URL parsing, redirect and XML fixture checks passed.")
if __name__=="__main__":
    ap=argparse.ArgumentParser();ap.add_argument("--limit",type=int,default=0,help="0 = all pending groups");ap.add_argument("--refresh",action="store_true");ap.add_argument("--self-test",action="store_true");args=ap.parse_args()
    if args.limit<0: ap.error("limit must be nonnegative")
    self_test() if args.self_test else run(args.limit,args.refresh)
