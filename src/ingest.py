"""
Main ingestion pipeline: read raw documents -> chunk -> embed -> store.

Run this after downloading documents (e.g. via ingest_sec.py) into data/raw/.
"""
from pathlib import Path

from bs4 import BeautifulSoup
from tqdm import tqdm

from config import RAW_DATA_DIR
from chunking import chunk_text
from embeddings import embed_texts
from vectorstore import add_chunks


def load_text_from_file(path: Path) -> str:
    """Load and clean text from a raw file (HTML filings or plain text)."""
    raw = path.read_text(encoding="utf-8", errors="ignore")
    if path.suffix.lower() in (".htm", ".html"):
        soup = BeautifulSoup(raw, "lxml")
        return soup.get_text(separator="\n")
    return raw


def main():
    raw_files = list(RAW_DATA_DIR.rglob("*"))
    raw_files = [f for f in raw_files if f.is_file() and f.suffix.lower() in (".htm", ".html", ".txt")]

    if not raw_files:
        print(f"No raw documents found in {RAW_DATA_DIR}. Run ingest_sec.py first.")
        return

    all_ids, all_texts, all_embeddings, all_metadatas = [], [], [], []

    for file_path in tqdm(raw_files, desc="Processing documents"):
        text = load_text_from_file(file_path)
        chunks = chunk_text(text, source=file_path.name) # quebrar em pedacos menores para melhor indexação e busca

        if not chunks:
            continue

        chunk_texts = [c.text for c in chunks]
        embeddings = embed_texts(chunk_texts) # convertendo os pedaços de texto em vetores numéricos para busca semântica

        for i, chunk in enumerate(chunks):
            all_ids.append(f"{file_path.stem}_{chunk.chunk_index}")
            all_texts.append(chunk.text)
            all_embeddings.append(embeddings[i])
            all_metadatas.append({"source": chunk.source, "chunk_index": chunk.chunk_index})

    print(f"Indexing {len(all_ids)} chunks into the vector store...")
    add_chunks(all_ids, all_texts, all_embeddings, all_metadatas) # salvar os vetores e metadados no banco de dados vetorial (vetor store)
    print("Done.")


if __name__ == "__main__":
    main()
