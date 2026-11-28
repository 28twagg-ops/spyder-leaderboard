"""Run beside MASTER_LEDGER.json. Print a JSON retrieval queue to stdout.

Shared identifiers allow one metadata request for several archive IDs.
They do not establish shared outcomes, participants, or disclosures.
"""
import json
import re
from collections import defaultdict
from pathlib import Path
from urllib.parse import unquote, urlsplit

def retrieval_key(row):
    url = (row.get("url") or "").strip()
    parsed = urlsplit(url)
    host = (parsed.hostname or "").lower()
    path = unquote(parsed.path).strip("/")
    if host == "pubmed.ncbi.nlm.nih.gov" and path.isdigit():
        return "pmid:" + path
    if host in {"doi.org", "dx.doi.org"} and re.fullmatch(r"10\.\d{4,9}/\S+", path):
        return "doi:" + path.lower()
    if host in {"pmc.ncbi.nlm.nih.gov", "www.ncbi.nlm.nih.gov"}:
        match = re.fullmatch(r"(?:pmc/)?articles/(PMC\d+)", path, re.I)
        if match:
            return "pmcid:" + match[1].upper()
    return "url:" + url if url else "missing:" + row["id"]

def main():
    ledger = json.loads(Path(__file__).with_name("MASTER_LEDGER.json").read_text())
    groups = defaultdict(list)
    seen = set()
    for row in ledger["records"]:
        if row["id"] in seen:
            raise ValueError("Duplicate inventory ID " + row["id"])
        seen.add(row["id"])
        groups[retrieval_key(row)].append(row["id"])
    if len(seen) != ledger["stats"]["total"]:
        raise ValueError("Inventory count differs from ledger")
    print(json.dumps(dict(sorted(groups.items())), indent=2))

if __name__ == "__main__":
    main()
