#!/usr/bin/env python3
"""Deterministic candidate appraisal screen, never a scientific/clinical clearance."""
import collections, datetime, hashlib, json, re
from pathlib import Path
ROOT=Path(__file__).resolve().parent
OUT=ROOT/"appraisal-screen"
def read(p): return json.loads(p.read_text())
def write(p,obj):
    p.parent.mkdir(parents=True,exist_ok=True)
    tmp=p.with_suffix(".tmp");tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n");tmp.replace(p)
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def listify(x): return x if isinstance(x,list) else [x] if x else []
def registry_ids(obj):
    return sorted(set(re.findall(r"\b(?:NCT\d{8}|ISRCTN\d{8}|ACTRN\d{14})\b",json.dumps(obj).upper())))
def screen(g):
    e=g.get("evidence",{}); pm=e.get("pubmed") or {}; eu=e.get("europe_pmc") or {}; cr=e.get("crossref") or {}; reg=e.get("registry_candidate") or {}; ft=e.get("fulltext_locators") or {}
    tc=(e.get("title_candidate") or {}).get("metadata") or {}
    ids=pm.get("ids") or {}
    dois=sorted({str(v).lower() for v in (ids.get("doi"),eu.get("doi"),cr.get("DOI"),tc.get("DOI")) if v})
    pmids=sorted({str(v) for v in (pm.get("pmid"),eu.get("pmid")) if v})
    pmcs=sorted({str(v).upper() for v in (ids.get("pmc"),eu.get("pmcid"),ft.get("pmcid")) if v})
    funding={k:v for k,v in {"pubmed_grants":pm.get("grants"),"europe_pmc_grants":eu.get("grantsList"),"crossref_funders":cr.get("funder"),"title_candidate_funders":tc.get("funder"),"registry_sponsor_collaborators":reg.get("sponsorCollaboratorsModule")}.items() if v}
    affiliations=pm.get("affiliations") or []
    company_pattern=r"\b(?:inc\.?|ltd\.?|llc|gmbh|corp\.?|corporation|pharma(?:ceuticals)?|biotech)\b"
    corporate=[a for a in affiliations if re.search(company_pattern,a,re.I)]
    integrity={k:v for k,v in {"pubmed_relationships":pm.get("integrity_links"),"europe_pmc_relationships":eu.get("commentCorrectionList"),"crossref_update_to":cr.get("update-to"),"crossref_updated_by":cr.get("updated-by"),"crossref_relations":cr.get("relation"),"publication_type_signals":[t for t in listify(pm.get("publication_types")) if re.search(r"retract|correct|errat|concern",str(t),re.I)]}.items() if v}
    signals=[]
    if len(dois)>1 or len(pmids)>1 or len(pmcs)>1: signals.append("identifier_conflict")
    if integrity: signals.append("integrity_relationship_requires_classification")
    if funding: signals.append("funding_or_sponsor_candidate")
    if pm.get("coi_statement"): signals.append("indexed_coi_statement")
    if corporate: signals.append("possible_corporate_affiliation")
    if ft.get("disclosure_section_candidates"): signals.append("fulltext_disclosure_locators")
    if reg: signals.append("registry_design_and_outcomes_available")
    registries=registry_ids({"pubmed":pm.get("registry_candidates"),"registry":reg.get("identificationModule"),"key":g.get("key")})
    return {"key":g["key"],"record_ids":g["record_ids"],"retrieval_status":g["status"],"identifiers":{"doi":dois,"pmid":pmids,"pmcid":pmcs,"registry":registries},"title_candidates":[v for v in (pm.get("title"),eu.get("title"),cr.get("title"),tc.get("title"),(e.get("page_candidate") or {}).get("page_title"),(e.get("media_candidate") or {}).get("title")) if v],"signals":signals,"funding_candidates":funding,"coi_statement_present":bool(pm.get("coi_statement")),"possible_corporate_affiliations":corporate,"integrity_candidates":integrity,"disclosure_locators":ft.get("disclosure_section_candidates") or [],"registry_available":bool(reg),"asset_license_candidates_not_reuse_permission":bool(ft.get("license_candidates") or cr.get("license")),"scientific_appraisal_complete":False,"clinical_review":False,"publish":False,"automation_allowed":False}
def main():
    sp=ROOT/"retrieval-results/summary.json";lp=ROOT/"MASTER_LEDGER.json";qp=ROOT/"COMPLETION_QUEUE.json"
    s=read(sp); ledger=read(lp); q=read(qp)
    ids={r["id"] for r in ledger["records"]}; assert len(ids)==1437
    priorities={r["id"]:r["priority"] for r in q["records"]};assert set(priorities)==ids
    rows=[]; seen=set(); edges=collections.defaultdict(set)
    for item in s["records"]:
        path=ROOT/"retrieval-results"/item["file"];g=read(path)
        assert g["key"]==item["key"] and set(g["record_ids"])==set(item["record_ids"])
        assert not any(g[k] for k in ("full_appraisal","clinical_review","publish","automation_allowed"))
        assert not (set(g["record_ids"])&seen);seen.update(g["record_ids"])
        row=screen(g); row["candidate_file"]=str(path.relative_to(ROOT));row["candidate_sha256"]=digest(path)
        row["archived_priority"]=min(priorities[i] for i in row["record_ids"])
        for typ,values in row["identifiers"].items():
            for v in values: edges[typ+":"+v].add(row["key"])
        rows.append(row)
    assert seen==ids
    overlaps={k:sorted(v) for k,v in edges.items() if len(v)>1}
    linked={k for vs in overlaps.values() for k in vs}
    for row in rows:
        if row["key"] in linked or len(row["record_ids"])>1: row["signals"].append("shared_identifier_or_record_group_review")
    rows.sort(key=lambda r:(0 if "identifier_conflict" in r["signals"] or "integrity_relationship_requires_classification" in r["signals"] else 1,r["archived_priority"],r["key"]))
    counts=collections.Counter();groupcounts=collections.Counter()
    for r in rows:
        for signal in r["signals"]: counts[signal]+=len(r["record_ids"]);groupcounts[signal]+=1
    # Output is intentionally separate from master ledger and does not grant any dimension verified status.
    write(OUT/"screened_groups.json",{"records":rows,"shared_identifier_links":overlaps})
    summary={"generated_at":datetime.datetime.now(datetime.timezone.utc).isoformat(),"retrieval_summary_sha256":digest(sp),"master_ledger_sha256":digest(lp),"archived_priority_queue_sha256":digest(qp),"inventory_records_screened":len(seen),"groups_screened":len(rows),"record_counts_by_signal_nonexclusive":dict(counts),"group_counts_by_signal_nonexclusive":dict(groupcounts),"shared_identifier_links":len(overlaps),"new_full_appraisals":0,"limitations":"Signals only. Missing flags do not establish absence. Shared identifiers do not establish shared cohorts. Current ledger is unchanged; queue priority historical. No design-specific bias ratings, clinical approval, claim applicability or visual rights determination."}
    write(OUT/"summary.json",summary);print(json.dumps(summary,indent=2))
if __name__=="__main__":
    demo={"key":"pmid:123","record_ids":["test"],"status":"candidate","evidence":{"pubmed":{"pmid":"123","ids":{"doi":"10.1234/test"},"integrity_links":[{"type":"RetractionIn","pmid":"456"}],"coi_statement":"Disclosure","registry_candidates":["NCT12345678"]},"crossref":{"funder":[{"name":"Example"}]}}}
    d=screen(demo);assert "integrity_relationship_requires_classification" in d["signals"] and "funding_or_sponsor_candidate" in d["signals"] and d["identifiers"]["registry"]==["NCT12345678"] and not d["scientific_appraisal_complete"]
    main()
