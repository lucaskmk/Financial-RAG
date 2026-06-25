"""ChromaDB wrapper: persist and query the vector store."""
import chromadb

from config import VECTORSTORE_DIR, COLLECTION_NAME


def get_collection():
    client = chromadb.PersistentClient(path=str(VECTORSTORE_DIR))
    return client.get_or_create_collection(name=COLLECTION_NAME)


def add_chunks(ids: list[str], texts: list[str], embeddings: list[list[float]], metadatas: list[dict]):
    collection = get_collection()
    collection.upsert(ids=ids, documents=texts, embeddings=embeddings, metadatas=metadatas)


def query_top_k(query_embedding: list[float], k: int, cik_filter: list[str] | None = None) -> dict:
    collection = get_collection()
    count = collection.count()
    if count == 0:
        return {"documents": [[]], "metadatas": [[]], "distances": [[]]}

    fetch_k = min(count, k * 3 if cik_filter else k)
    results = collection.query(query_embeddings=[query_embedding], n_results=fetch_k)

    if not cik_filter:
        return {
            "documents": [results["documents"][0][:k]],
            "metadatas": [results["metadatas"][0][:k]],
            "distances": [results["distances"][0][:k]],
        }

    # Filter by CIK in Python — handles old chunks (no cik field) via filename parsing
    filtered = {"documents": [[]], "metadatas": [[]], "distances": [[]]}
    for doc, meta, dist in zip(
        results["documents"][0], results["metadatas"][0], results["distances"][0]
    ):
        source = meta.get("source", "")
        cik = meta.get("cik") or (source.split("_")[0] if "_" in source else "")
        if cik in cik_filter:
            filtered["documents"][0].append(doc)
            filtered["metadatas"][0].append(meta)
            filtered["distances"][0].append(dist)
            if len(filtered["documents"][0]) >= k:
                break

    return filtered
