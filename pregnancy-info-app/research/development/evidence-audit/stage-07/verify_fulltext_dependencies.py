#!/usr/bin/env python3
"""Retrieve open JATS reference lists and disclosure/method locators, with exact-ID matches.
A reference is not proof of inclusion in a meta-analysis. No release or ledger mutation."""
import collections, datetime, hashlib, json, re, time, urllib.request, urllib.parse
import xml.etree.ElementTree as ET
from pathlib import Path
ROOT=Path(__file__).resolve().parent
OUT=ROOT/"fulltext-verification"
def read(p):return json.loads(p.read_text())
def write(p,x):
    p.parent.mkdir(parents=True,exist_ok=True)
    t=p.with_suffix(".tmp");t.write_text(json.dumps(x,ensure_ascii=False,indent=2)+"\n");t.replace(p)
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def local(x):return x.tag.rsplit("}",1)[-1]
def text(x):return " ".join(" ".join(x.itertext()).split())
def norm_doi(s):return s.lower().strip().removeprefix("https://doi.org/").rstrip(".,;")
def fetch(pmc,provider="ncbi"):
    if provider=="ncbi":
        url="https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?"+urllib.parse.urlencode({"db":"pmc","id":pmc[3:],"retmode":"xml","tool":"everwell_evidence_audit"})
    else:
        url="https://www.ebi.ac.uk/europepmc/webservices/rest/"+pmc+"/fullTextXML"
    time.sleep(.55)
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"EverwellEvidenceAudit/3.0"}),timeout=20) as r:
            b=r.read(25000001)
            if len(b)>25000000:raise ValueError("response too large")
        return b,{"url":url,"retrieved_at":stamp(),"sha256":hashlib.sha256(b).hexdigest()}
    except Exception as exc:return None,{"url":url,"retrieved_at":stamp(),"error":type(exc).__name__+": "+str(exc)[:180]}
def targets():
    rows=read(ROOT/"BATCH_79_RETRACTION_NOTICE_VERIFICATION.json")["records"]
    out={"pmid:"+x["pmid"]:x["id"] for x in rows}
    for x in read(ROOT/"MASTER_LEDGER.json")["holds"]:
        r=x.get("record",{})
        if r.get("status")=="retracted" or r.get("correction_retraction_status")=="retracted":
            p=r.get("original_pmid") or r.get("pmid")
            if p:out["pmid:"+str(p)]=r.get("id") or "quarantined:"+str(p)
            for a in r.get("known_aliases",[]):
                if a.startswith("10."):out["doi:"+norm_doi(a)]=r.get("id") or "quarantined:"+str(p)
    screen=read(ROOT/"appraisal-screen/screened_groups.json")
    for r in screen["records"]:
        labels={out["pmid:"+p] for p in r["identifiers"]["pmid"] if "pmid:"+p in out}
        if len(labels)==1:
            label=next(iter(labels))
            for d in r["identifiers"]["doi"]:out["doi:"+norm_doi(d)]=label
    return out
def parse(b,pmc,known):
    root=ET.fromstring(b)
    # Use top-level JATS article only; reject ambiguous nested article trees.
    if local(root) in ("pmc-articleset","article-set"):
        articles=[n for n in root if local(n)=="article"]
        if len(articles)!=1:raise ValueError("ambiguous article set")
        root=articles[0]
    if local(root)!="article":raise ValueError("not a JATS article")
    if not any(local(n)=="body" for n in root):raise ValueError("front matter only, no full text body")
    actual=set()
    for meta in root:
        if local(meta)=="front":
            for n in meta.iter():
                if local(n)=="article-id" and n.get("pub-id-type") in ("pmc","pmcid"):
                    v=text(n).upper();actual.add(v if v.startswith("PMC") else "PMC"+v)
    if actual!={pmc}:raise ValueError("full text PMCID not independently matched")
    refs=[];matches=[];locators=[];funders=[];awards=[];registry=set()
    for node in root.iter():
        tag=local(node)
        if tag=="ref":
            ids=set()
            for n in node.iter():
                if local(n)=="pub-id":
                    t=n.get("pub-id-type","").lower();v=text(n)
                    if t=="pmid" and v.isdigit():ids.add("pmid:"+v)
                    if t=="doi" and re.match(r"10\.\d{4,9}/",v,re.I):ids.add("doi:"+norm_doi(v))
            if ids:refs.append(ids)
            hit={i:known[i] for i in ids if i in known}
            if hit:matches.append({"reference_id":node.get("id"),"matched_identifiers":hit,"classification":"citation_only_inclusion_unverified"})
        if tag in ("funding-source","award-id"):
            v=text(node)
            if v and len(v)<=250:(funders if tag=="funding-source" else awards).append(v)
        if tag in ("sec","fn","funding-group","conflict-of-interest"):
            title=next((text(n) for n in node if local(n)=="title"),"")
            kind=" ".join([title,node.get("sec-type",""),node.get("fn-type",""),tag])
            if re.search(r"funding|conflict|competing|disclosure|sponsor|method|randomi[sz]|blind|statistic|limitation|trial registration|risk of bias|included stud",kind,re.I):
                t=text(node)
                locators.append({"id":node.get("id"),"tag":tag,"heading":title[:250],"sha256":hashlib.sha256(t.encode()).hexdigest(),"characters":len(t)})
                if re.search(r"trial registration|method",kind,re.I):
                    registry.update(re.findall(r"\b(?:NCT\d{8}|ISRCTN\d{8}|ACTRN\d{14})\b",t.upper()))
    return {"pmcid":pmc,"reference_count":sum(local(n)=="ref" for n in root.iter()),"references_with_identifiers":len(refs),"retracted_citation_matches":matches,"structured_funding_sources":sorted(set(funders)),"structured_award_ids":sorted(set(awards)),"methods_disclosure_locators":locators,"registry_candidates_from_methods":sorted(registry),"clinical_review":False,"full_appraisal":False,"publish":False}
def main():
    s=read(ROOT/"appraisal-screen/screened_groups.json"); known=targets()
    groups=collections.defaultdict(set)
    for r in s["records"]:
        for pmc in r["identifiers"]["pmcid"]:
            if re.fullmatch(r"PMC\d+",pmc):groups[pmc].update(r["record_ids"])
    hits=[];available=[];failed=[];funding=[];methods=[];attempted=0;preserved=0
    for pmc,ids in sorted(groups.items()):
        p=OUT/"records"/(pmc+".json")
        previous=read(p) if p.exists() else {}
        if previous.get("status")=="parsed_exact_pmcid" and set(previous.get("record_ids",[]))==ids:
            result=previous;preserved+=1
        else:
            attempted+=1;attempts=list(previous.get("attempt_history",[]))
            if previous.get("provenance") and not attempts:attempts.append(dict(previous["provenance"],parse_error=previous.get("error")))
            result=None
            for provider in ("ncbi","europe"):
                b,prov=fetch(pmc,provider)
                try:
                    if b is None:raise ValueError(prov.get("error","no response"))
                    result=parse(b,pmc,known)
                    attempts.append(dict(prov,provider=provider,parsed=True))
                    result.update({"record_ids":sorted(ids),"provenance":prov,"status":"parsed_exact_pmcid","attempt_history":attempts})
                    break
                except (ValueError,ET.ParseError) as exc:
                    attempts.append(dict(prov,provider=provider,parse_error=str(exc)[:200]))
            if result is None:
                result={"pmcid":pmc,"record_ids":sorted(ids),"provenance":prov,"status":"unavailable_or_identity_not_confirmed","error":attempts[-1].get("parse_error"),"attempt_history":attempts,"clinical_review":False,"full_appraisal":False,"publish":False}
            write(p,result)
            if attempted%25==0:print("Retried",attempted,"of",len(groups),"full-text groups",flush=True)
        if result["status"]=="parsed_exact_pmcid":
            available.extend(ids)
            if result["retracted_citation_matches"]:hits.append({"pmcid":pmc,"record_ids":sorted(ids),"matches":result["retracted_citation_matches"]})
            if result["structured_funding_sources"] or result["structured_award_ids"]:funding.extend(ids)
            if result["methods_disclosure_locators"]:methods.extend(ids)
        else:failed.append(pmc)
    summary={"generated_at":stamp(),"target_pmcids":len(groups),"attempted_this_run":attempted,"preserved_previous_parsed_pmcids":preserved,"target_record_ids":len(set().union(*groups.values())),"parsed_pmcids":len(groups)-len(failed),"parsed_record_ids":len(set(available)),"unavailable_pmcids":len(failed),"record_ids_with_structured_funding":len(set(funding)),"record_ids_with_method_or_disclosure_locators":len(set(methods)),"retracted_citation_hit_articles":len(hits),"retracted_citation_hits":hits,"retraction_target_identifiers":known,"new_full_appraisals":0,"limitations":"Open JATS only; no reference match does not establish absence, especially for unstructured references. Citation matches do not demonstrate pooled inclusion, outcome dependency or need to overturn conclusions. Structured funding is not complete disclosure. No publication or clinical clearance."}
    write(OUT/"summary.json",summary);print(json.dumps({k:v for k,v in summary.items() if k not in ("retracted_citation_hits","retraction_target_identifiers")},indent=2))
if __name__=="__main__":
    fixture=b'<article><front><article-meta><article-id pub-id-type="pmc">123</article-id></article-meta></front><body><sec sec-type="methods"><title>Methods</title><p>NCT12345678</p></sec></body><back><ref-list><ref id="r1"><element-citation><pub-id pub-id-type="pmid">456</pub-id></element-citation></ref></ref-list></back></article>'
    x=parse(fixture,"PMC123",{"pmid:456":"TEST"});assert x["retracted_citation_matches"][0]["matched_identifiers"]["pmid:456"]=="TEST" and x["registry_candidates_from_methods"]==["NCT12345678"]
    assert text(ET.fromstring("<sec><title>Methods</title><p>NCT12345678</p></sec>"))=="Methods NCT12345678"
    assert parse(b"<pmc-articleset>"+fixture+b"</pmc-articleset>","PMC123",{"pmid:456":"TEST"})["pmcid"]=="PMC123"
    try:
        parse(b'<article><front><article-meta><article-id pub-id-type="pmc">123</article-id></article-meta></front></article>',"PMC123",{})
    except ValueError:pass
    else:raise AssertionError("front-only XML accepted")
    print("Offline JATS identity, citation, registry and alternate-response fixtures passed.",flush=True)
    main()
