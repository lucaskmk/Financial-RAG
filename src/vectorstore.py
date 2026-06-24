"""ChromaDB wrapper: persist and query the vector store."""
import chromadb

from config import VECTORSTORE_DIR, COLLECTION_NAME


def get_collection():
    client = chromadb.PersistentClient(path=str(VECTORSTORE_DIR))
    return client.get_or_create_collection(name=COLLECTION_NAME)


def add_chunks(ids: list[str], texts: list[str], embeddings: list[list[float]], metadatas: list[dict]):
    collection = get_collection()
    collection.add(ids=ids, documents=texts, embeddings=embeddings, metadatas=metadatas)
    #   texto original + embedding + metadados

def query_top_k(query_embedding: list[float], k: int) -> dict:
    collection = get_collection()
    return collection.query(query_embeddings=[query_embedding], n_results=k)
