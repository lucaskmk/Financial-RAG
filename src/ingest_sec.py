"""
O SEC EDGAR é o site do governo americano onde todas as empresas listadas na bolsa 
são obrigadas por lei a publicar seus relatórios (10-K = relatório anual, 10-Q = trimestral).
É tudo público e gratuito.
https://www.sec.gov/edgar/sec-api-documentation

python src/ingest_sec.py --cik 0000320193 --form 10-K --limit 1

Common CIKs to try:
    Apple      0000320193
    Amazon     0001018724
    Microsoft  0000789019
    Tesla      0001318605
"""
import argparse
import json
import time
from pathlib import Path

import requests

from config import RAW_DATA_DIR, SEC_USER_AGENT

HEADERS = {"User-Agent": SEC_USER_AGENT}


def get_filing_index(cik: str) -> dict:
    """Fetch the company's filing submissions index from EDGAR."""
    cik_padded = cik.zfill(10)
    url = f"https://data.sec.gov/submissions/CIK{cik_padded}.json"
    resp = requests.get(url, headers=HEADERS, timeout=30)
    resp.raise_for_status()
    return resp.json()


def find_filings(index: dict, form_type: str, limit: int) -> list[dict]:
    """Filter the submissions index for a given form type (e.g. '10-K')."""
    recent = index["filings"]["recent"]
    results = []
    for i, form in enumerate(recent["form"]):
        if form == form_type:
            results.append(
                {
                    "accessionNumber": recent["accessionNumber"][i],
                    "filingDate": recent["filingDate"][i],
                    "primaryDocument": recent["primaryDocument"][i],
                }
            )
            if len(results) >= limit:
                break
    return results


def download_filing(cik: str, filing: dict, out_dir: Path) -> Path:
    """Download the primary document of a filing as raw HTML/text."""
    accession_nodash = filing["accessionNumber"].replace("-", "")
    url = (
        f"https://www.sec.gov/Archives/edgar/data/"
        f"{int(cik)}/{accession_nodash}/{filing['primaryDocument']}"
    )
    resp = requests.get(url, headers=HEADERS, timeout=30)
    resp.raise_for_status()

    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{cik}_{filing['filingDate']}_{filing['primaryDocument']}"
    out_path.write_bytes(resp.content)
    return out_path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--cik", required=True, help="Company CIK, e.g. 0000320193 (Apple)")
    parser.add_argument("--form", default="10-K", help="Form type, e.g. 10-K or 10-Q")
    parser.add_argument("--limit", type=int, default=1, help="How many recent filings to fetch")
    args = parser.parse_args()

    print(f"Fetching filing index for CIK {args.cik}...")
    index = get_filing_index(args.cik)
    company_name = index.get("name", "unknown")
    print(f"Company: {company_name}")

    filings = find_filings(index, args.form, args.limit)
    if not filings:
        print(f"No {args.form} filings found for this CIK.")
        return

    out_dir = RAW_DATA_DIR / "sec_filings"
    for filing in filings:
        print(f"Downloading {args.form} filed on {filing['filingDate']}...")
        path = download_filing(args.cik, filing, out_dir)
        print(f"  Saved to {path}")
        time.sleep(0.5)  # be polite to SEC servers

    print("Done.")


if __name__ == "__main__":
    main()
