import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import RAW_DATA_DIR
from ingest_sec import get_filing_index, find_filings, download_filing
from ingest import load_text_from_file
from chunking import chunk_text
from embeddings import embed_texts, get_model
from vectorstore import add_chunks, get_collection
from rag_pipeline import answer_question

app = FastAPI(title="FinRAG API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def preload_model():
    """Load the embedding model at server start so the first request isn't slow."""
    get_model()


@app.get("/companies")
def list_companies():
    collection = get_collection()
    results = collection.get(include=["metadatas"])
    seen = {}
    for meta in results["metadatas"]:
        source = meta.get("source", "")
        cik = meta.get("cik") or (source.split("_")[0] if "_" in source else source)
        name = meta.get("company_name") or source
        filing_date = meta.get("filing_date", "")
        if cik not in seen:
            seen[cik] = {"cik": cik, "name": name, "filing_date": filing_date, "chunks": 0}
        seen[cik]["chunks"] += 1
    return list(seen.values())


class IngestRequest(BaseModel):
    cik: str
    form: str = "10-K"


@app.post("/ingest")
def ingest_company(req: IngestRequest):
    cik = req.cik.zfill(10)

    index = get_filing_index(cik)
    company_name = index.get("name", "Unknown")

    filings = find_filings(index, req.form, limit=1)
    if not filings:
        raise HTTPException(status_code=404, detail=f"No {req.form} found for CIK {cik}")

    out_dir = RAW_DATA_DIR / "sec_filings"
    out_dir.mkdir(parents=True, exist_ok=True)
    all_ids, all_texts, all_embeddings, all_metadatas = [], [], [], []

    for filing in filings:
        # Skip download if file already exists on disk
        expected_path = out_dir / f"{cik}_{filing['filingDate']}_{filing['primaryDocument']}"
        if expected_path.exists():
            path = expected_path
        else:
            path = download_filing(cik, filing, out_dir)
            time.sleep(0.5)

        text = load_text_from_file(path)
        chunks = chunk_text(text, source=path.name)

        chunk_texts = [c.text for c in chunks]
        embeddings = embed_texts(chunk_texts)

        for chunk, emb in zip(chunks, embeddings):
            all_ids.append(f"{path.stem}_{chunk.chunk_index}")
            all_texts.append(chunk.text)
            all_embeddings.append(emb)
            all_metadatas.append({
                "source": chunk.source,
                "chunk_index": chunk.chunk_index,
                "company_name": company_name,
                "cik": cik,
                "filing_date": filing["filingDate"],
                "form_type": req.form,
            })

    add_chunks(all_ids, all_texts, all_embeddings, all_metadatas)
    return {"company": company_name, "cik": cik, "chunks_indexed": len(all_ids)}


class QueryRequest(BaseModel):
    question: str
    k: int = 5
    cik_filter: list[str] | None = None


@app.post("/query")
def query(req: QueryRequest):
    return answer_question(req.question, k=req.k, cik_filter=req.cik_filter or None)
