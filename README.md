# FinRAG — Retrieval-Augmented Generation for Financial Filings & News

A lightweight RAG (Retrieval-Augmented Generation) system that lets you ask natural-language
questions about company financial filings (10-K / 10-Q) and financial news, and get answers
grounded in the actual source text — with citations.

Built as a portfolio project to demonstrate end-to-end RAG architecture: ingestion,
chunking, embedding, vector search, and generation.

---

## Demo

https://youtu.be/nk8veFssCHg

---

## Why this project

LLMs don't know about company-specific or recent financial data out of the box, and their
context window can't fit hundreds of pages of filings. RAG solves this by retrieving only
the relevant passages and grounding the model's answer in them — reducing hallucination and
enabling source citation, which matters a lot in a financial context.

---

## Architecture

```
                     ┌─────────────────┐
   PDFs / .txt  ───▶ │   Ingestion      │  (parse → chunk → embed)
  (filings/news)     └────────┬─────────┘
                               ▼
                      ┌─────────────────┐
                      │   Vector Store   │  (ChromaDB)
                      └────────┬─────────┘
                               ▲
                               │ top-k similarity search
                               │
   User question  ───▶ ┌─────────────────┐      ┌─────────────┐
                        │  Retriever       │ ───▶ │  LLM (Claude)│ ───▶ Answer + sources
                        └─────────────────┘      └─────────────┘
```

**Pipeline stages:**
1. **Ingestion (offline)**: load raw documents → clean text → split into overlapping chunks → embed each chunk → store in vector DB
2. **Query (online)**: embed user question → retrieve top-k most similar chunks → build prompt with retrieved context → call LLM → return answer with cited sources

---

## Dataset

This project uses two complementary data sources — both free and public, no paid API keys required for the data itself:

### Option A — SEC EDGAR filings (10-K / 10-Q) — recommended primary source
Real company filings, free, no auth required (just a descriptive User-Agent header per SEC's fair-use policy).

- Full-text search UI: https://www.sec.gov/cgi-bin/srqsb?text=&first=1&last=40
- EDGAR full-text search (modern): https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany
- EDGAR API docs: https://www.sec.gov/edgar/sec-api-documentation
- Direct company filings example (Apple): https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000320193&type=10-K
- Bulk submissions JSON API: `https://data.sec.gov/submissions/CIK##########.json`

Suggested companies to start with (large, well-known, filings are clean): Apple (CIK 0000320193), Amazon (CIK 0001018724), Microsoft (CIK 0000789019).

`src/ingest_sec.py` includes a fetcher that pulls the latest 10-K for a given CIK directly from EDGAR.

### Option B — Financial news dataset (Kaggle)
Good for a second corpus / comparing retrieval across document types (short news vs. long filings).

- "US Financial News Articles": https://www.kaggle.com/datasets/jeet2016/us-financial-news-articles
- "Financial News and Stock Price Integration (FNSPID-style)": https://www.kaggle.com/datasets/aaron7sun/stocknews
- Reuters financial headlines: https://www.kaggle.com/datasets/notlucasp/financial-news-headlines

Download via `kaggle datasets download -d <dataset-slug>` (requires a free Kaggle account + API token) or manual download into `data/raw/news/`.

---

## Tech Stack

| Component | Choice | Why |
|---|---|---|
| LLM | Claude (Anthropic API) | Strong reasoning, easy to swap models |
| Embeddings | `sentence-transformers` (`all-MiniLM-L6-v2`) | Free, runs locally, no API cost |
| Vector DB | ChromaDB | Simple, embeddable, no external infra needed |
| Orchestration | Plain Python | Keeps the pipeline transparent for explaining design choices in interviews |
| Containerization | Docker / docker-compose | Reproducible environment |

---

## Project Structure

```
finrag/
├── data/
│   ├── raw/              # original PDFs / txt / json (gitignored, except .gitkeep)
│   └── processed/        # cleaned/chunked intermediate outputs
├── notebooks/            # exploration notebooks
├── vectorstore/          # persisted ChromaDB index (gitignored)
├── src/
│   ├── config.py         # central config (paths, chunk size, model names)
│   ├── ingest_sec.py      # fetch + parse SEC filings
│   ├── chunking.py        # text splitting logic
│   ├── embeddings.py      # embedding model wrapper
│   ├── vectorstore.py      # ChromaDB read/write wrapper
│   ├── ingest.py           # main ingestion pipeline (run this first)
│   ├── rag_pipeline.py      # retrieval + prompt assembly + LLM call
│   └── query.py             # CLI entrypoint to ask questions
├── .env.example
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## Setup

### 1. Clone & environment variables
```bash
git clone <your-repo-url> finrag
cd finrag
cp .env.example .env
# edit .env and add your ANTHROPIC_API_KEY
```

### 2. Run with Docker (recommended)
```bash
docker compose build
docker compose run app python src/ingest_sec.py --cik 0000320193 --form 10-K
docker compose run app python src/ingest.py
docker compose run app python src/query.py "What were Apple's main risk factors in the latest 10-K?"
```

### 3. Run locally without Docker
```bash
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

python src/ingest_sec.py --cik 0000320193 --form 10-K
python src/ingest.py
python src/query.py "What were Apple's main risk factors in the latest 10-K?"
```

---

## Design Decisions Worth Discussing (interview talking points)

- **Chunk size (default 500 tokens, 50 overlap)**: balances retrieval precision vs. context completeness. Tune in `src/config.py`.
- **Top-k retrieval (default k=5)**: more chunks = more context but more noise/cost. Tunable.
- **Why ChromaDB over Pinecone/Weaviate**: no external service, no cost, runs fully local — appropriate for a portfolio project; in production at scale you'd weigh managed vs. self-hosted trade-offs.
- **Why sentence-transformers over OpenAI/Anthropic embeddings**: free, no rate limits, good enough quality for a project of this size; production system might use a higher-quality hosted embedding model.
- **Source citation**: every answer includes which document/chunk it was grounded in — critical in a financial context to avoid silent hallucination.

## Possible Extensions (if you want to go further)
- Add a re-ranker (e.g., cross-encoder) after initial retrieval
- Hybrid search (BM25 + vector) for ticker symbols / exact terms
- Add an evaluation script (retrieval recall@k, faithfulness scoring via LLM-as-judge)
- Simple Streamlit UI on top of `rag_pipeline.py`

---
## Resumo do fluxo completo

ingest_sec.py       → baixa HTML do 10-K da Apple do site do governo
     ↓
ingest.py           → lê HTML, limpa texto com BeautifulSoup
     ↓
chunking.py         → quebra em pedaços de 500 tokens com 50 de overlap
     ↓
embeddings.py       → converte cada pedaço em vetor de 384 números
     ↓
vectorstore.py      → salva tudo no ChromaDB em disco

━━━━━ (isso acima roda uma vez, offline) ━━━━━

query.py            → você digita uma pergunta
     ↓
rag_pipeline.py     → converte pergunta em vetor → busca os 5 chunks mais próximos
                    → monta prompt com os chunks → manda pro Claude → retorna resposta + fontes

