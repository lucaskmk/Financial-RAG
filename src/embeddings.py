from functools import lru_cache

from sentence_transformers import SentenceTransformer

from config import EMBEDDING_MODEL_NAME
#embedding é uma forma de transformar texto em um vetor de números 

@lru_cache(maxsize=1) # cache para evitar recarregar o modelo de embedding toda vez que a função for chamada
def get_model() -> SentenceTransformer:
    return SentenceTransformer(EMBEDDING_MODEL_NAME)#("all-MiniLM-L6-v2")  # modelo open-source, roda local


def embed_texts(texts: list[str]) -> list[list[float]]:
    model = get_model()
    embeddings = model.encode(texts, show_progress_bar=False, normalize_embeddings=True)
    return embeddings.tolist()


def embed_query(text: str) -> list[float]:
    return embed_texts([text])[0]
