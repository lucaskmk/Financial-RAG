"""Text chunking utilities: split long documents into overlapping chunks."""
from dataclasses import dataclass

from transformers import AutoTokenizer

from config import CHUNK_SIZE_TOKENS, CHUNK_OVERLAP_TOKENS, EMBEDDING_MODEL_NAME

_tokenizer = AutoTokenizer.from_pretrained(f"sentence-transformers/{EMBEDDING_MODEL_NAME}")


@dataclass
class Chunk:
    text: str
    source: str
    chunk_index: int


def chunk_text(text: str, source: str) -> list[Chunk]:
    tokens = _tokenizer.encode(text, add_special_tokens=False)
    chunks = []
    start = 0
    idx = 0

    while start < len(tokens):
        end = min(start + CHUNK_SIZE_TOKENS, len(tokens))
        chunk_tokens = tokens[start:end]
        chunk_str = _tokenizer.decode(chunk_tokens)
        chunks.append(Chunk(text=chunk_str, source=source, chunk_index=idx))

        if end == len(tokens):
            break

        start = end - CHUNK_OVERLAP_TOKENS
        idx += 1

    return chunks
