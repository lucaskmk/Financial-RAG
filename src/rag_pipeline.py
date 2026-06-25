"""RAG pipeline: retrieve relevant chunks, build a grounded prompt, call the LLM."""
import ollama

from config import OLLAMA_MODEL, TOP_K
from embeddings import embed_query
from vectorstore import query_top_k

SYSTEM_PROMPT = """You are a financial analysis assistant. Answer the user's question \
using ONLY the provided context excerpts from company filings or financial news. \
If the context does not contain enough information to answer, say so explicitly \
instead of guessing. Always cite which source(s) you used."""


def retrieve(question: str, k: int = TOP_K, cik_filter: list[str] | None = None) -> list[dict]:
    query_embedding = embed_query(question)
    results = query_top_k(query_embedding, k, cik_filter=cik_filter)

    retrieved = []
    for doc, meta, dist in zip(
        results["documents"][0], results["metadatas"][0], results["distances"][0]
    ):
        retrieved.append({"text": doc, "source": meta.get("source"), "distance": dist})
    return retrieved


def build_prompt(question: str, retrieved_chunks: list[dict]) -> str:
    context_block = "\n\n".join(
        f"[Source: {c['source']}]\n{c['text']}" for c in retrieved_chunks
    )
    return f"""Context excerpts:
{context_block}

Question: {question}

Answer the question based only on the context above, and cite the source(s) you used."""


def answer_question(question: str, k: int = TOP_K, cik_filter: list[str] | None = None) -> dict:
    retrieved_chunks = retrieve(question, k, cik_filter=cik_filter)

    if not retrieved_chunks:
        return {
            "answer": "No documents have been indexed yet. Add a company first using the sidebar.",
            "sources": [],
            "retrieved_chunks": [],
        }

    prompt = build_prompt(question, retrieved_chunks)

    response = ollama.chat(
        model=OLLAMA_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ],
    )

    answer_text = response["message"]["content"]

    return {
        "answer": answer_text,
        "sources": list({c["source"] for c in retrieved_chunks}),
        "retrieved_chunks": retrieved_chunks,
    }
