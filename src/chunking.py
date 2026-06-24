"""Text chunking utilities: split long documents into overlapping chunks."""
from dataclasses import dataclass

import tiktoken

from config import CHUNK_SIZE_TOKENS, CHUNK_OVERLAP_TOKENS

_encoding = tiktoken.get_encoding("cl100k_base")


@dataclass # dataclass para representar um pedaço de texto (chunk) com seus metadados
class Chunk:
    text: str
    source: str
    chunk_index: int


def chunk_text(text: str, source: str) -> list[Chunk]:
    tokens = _encoding.encode(text)
    chunks = []
    start = 0
    idx = 0

    while start < len(tokens):
        end = min(start + CHUNK_SIZE_TOKENS, len(tokens))
        chunk_tokens = tokens[start:end]
        chunk_str = _encoding.decode(chunk_tokens)
        chunks.append(Chunk(text=chunk_str, source=source, chunk_index=idx))

        if end == len(tokens):
            break

        start = end - CHUNK_OVERLAP_TOKENS
        idx += 1

    return chunks
