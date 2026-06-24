"""
CLI entrypoint to ask questions against the indexed financial documents.

Usage:
    python src/query.py "What were Apple's main risk factors in the latest 10-K?"
"""
import argparse

from rag_pipeline import answer_question


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("question", type=str, help="Question to ask about the indexed documents")
    parser.add_argument("--k", type=int, default=5, help="Number of chunks to retrieve")
    args = parser.parse_args()

    result = answer_question(args.question, k=args.k)

    print("\n=== Answer ===")
    print(result["answer"])
    print("\n=== Sources used ===")
    for s in result["sources"]:
        print(f"- {s}")


if __name__ == "__main__":
    main()
