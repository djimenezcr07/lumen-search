# Lumen Search

[Try the live search](https://djimenezcr07.github.io/lumen-search/) · [Español](README.es.md) · [![Tests and deploy](https://github.com/djimenezcr07/lumen-search/actions/workflows/pages.yml/badge.svg)](https://github.com/djimenezcr07/lumen-search/actions/workflows/pages.yml)

Find tools by the task you want to solve. Try **API con Python**, **local models** or **analizar CSV**. Save a result, search again and see how that topic affects the order.

[![Lumen Search web interface](preview.webp)](https://djimenezcr07.github.io/lumen-search/)

## How the search works

- **Documentation** runs [the Python engine](engine.py) in a Pyodide worker. It searches 43 bilingual summaries linking to official resources. It indexes the summaries and tags only. The first query downloads a Python runtime, so it may take a few seconds.
- **Ranking** combines BM25, query coverage and a multinomial Naive Bayes topic classifier trained on the catalog at startup. It normalizes accents and attempts spelling correction for unknown words. Each saved documentation entry increases its topic's score by 5% on subsequent searches, capped at 15%. Remove bookmarks to undo the effect.
- **GitHub** sends the query to the public repository search API. It displays up to 20 results in GitHub's order, subject to rate limits. Language and bookmarks stay in browser storage. Switching sources with text in the field runs that query.
- **Scope** is developer discovery. The catalog is small and manually curated, so unfamiliar vocabulary can produce empty or weak results. The classifier estimates topics, not answer accuracy.

## Terminal

Python 3.10+ with the standard library. Clone this repository and run from its root.

```sh
python lumen.py "Python REST API" --lang en
python lumen.py "modelos locales" --json
python -m unittest -v
```

Supply a custom UTF-8 TSV with `--catalog path.tsv`. Follow [catalog.tsv](catalog.tsv) with six headerless columns in this order — title, topic, URL, keywords, Spanish summary, English summary. The CLI uses the base ranking without browser preferences.

For an optional generated comparison use `python lumen.py "API Python" --model MODEL_NAME` with a model already running through local Ollama. Lumen sends the query and up to five summaries to localhost port 11434. Verify generated claims against the links. The public demo does not require a generative model.

## Web development

With Node 24 and Python installed, run `npm ci`, `npm run build` and `python -m http.server 8000 --directory dist`. Open [localhost](http://localhost:8000). Rebuild after edits. GitHub Actions tests the Python engine before deploying to Pages.

[MIT](LICENSE) · Danny Jiménez Palma · [Pyodide](https://github.com/pyodide/pyodide/tree/0.27.7) · [Lucide](public/lucide-LICENSE.txt) · [Manrope](public/manrope-LICENSE.txt)
