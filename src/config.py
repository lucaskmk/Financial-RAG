"""Central configuration for the FinRAG pipeline."""
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

# Paths
ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DATA_DIR = ROOT_DIR / "data" / "raw"
PROCESSED_DATA_DIR = ROOT_DIR / "data" / "processed"
VECTORSTORE_DIR = ROOT_DIR / "vectorstore"

# Chunking
CHUNK_SIZE_TOKENS = 500
CHUNK_OVERLAP_TOKENS = 50

# Embedding model (runs locally via sentence-transformers)
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"

# Retrieval
TOP_K = 5

# LLM
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
CLAUDE_MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-6")

# SEC EDGAR
SEC_USER_AGENT = os.getenv("SEC_USER_AGENT", "finrag-portfolio-project contact@example.com")

# Vector store collection name
COLLECTION_NAME = "finrag_filings"
