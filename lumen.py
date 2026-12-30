"""Search from the terminal, optionally asking a local Ollama model to compare hits."""
import argparse
import json
import urllib.request
from pathlib import Path
from engine import Index


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query")
    parser.add_argument("--lang", choices=["en", "es"], default="es")
    parser.add_argument("--catalog", type=Path, default=Path(__file__).with_name("catalog.tsv"))
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--model", help="Installed Ollama model name")
    args = parser.parse_args()
    hits = Index(args.catalog.read_text(encoding="utf8")).search(args.query)[:10]
    if args.json:
        print(json.dumps(hits, ensure_ascii=False))
        return
    if not hits:
        print("Sin resultados" if args.lang == "es" else "No results")
        return
    for i, hit in enumerate(hits, 1):
        print(f"[{i}] {hit['title']} · {hit['url']}\n    {hit[args.lang]}")
    if args.model:
        prompt = (f"Answer in {args.lang}. Compare options for {args.query!r} "
                  "using only these records. Cite [number].\n" +
                  "\n".join(f"[{i}] {h['title']} {h[args.lang]}" for i, h in enumerate(hits[:5], 1)))
        body = json.dumps(dict(model=args.model, stream=False, prompt=prompt)).encode()
        req = urllib.request.Request("http://127.0.0.1:11434/api/generate", body,
                                     {"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=120) as response:
                print(json.load(response)["response"])
        except (OSError, ValueError, KeyError) as ex:
            parser.exit(1, f"Ollama · {ex}\n")


if __name__ == "__main__":
    main()
