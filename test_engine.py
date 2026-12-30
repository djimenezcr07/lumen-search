from pathlib import Path
import unittest
from engine import Index


class SearchTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.index = Index(Path("catalog.tsv").read_text(encoding="utf8"))

    def test_bilingual(self):
        for query, first in [
            ("crear una API con Python", "FastAPI"),
            ("Python REST APIs", "FastAPI"),
            ("analizar CSV", "pandas"),
            ("local models", "Ollama"),
            ("modelos locales", "Ollama"),
            ("pruebas en navegadores", "Playwright"),
        ]:
            with self.subTest(query=query):
                self.assertEqual(self.index.search(query)[0]["title"], first)

    def test_unmatched(self):
        for q in ("", "!!!", "la el una", "zxqzxq"):
            self.assertEqual(self.index.search(q), [])

    def test_accent(self):
        self.assertEqual(self.index.search("graficos"), self.index.search("gráficos"))

    def test_typo(self):
        self.assertEqual(self.index.search("pythonn"), self.index.search("python"))

    def test_preferences_are_bounded(self):
        self.assertEqual(self.index.search("pytest", ["test"] * 5)[0]["boost"], 15)
        self.assertEqual(self.index.search("pytest")[0]["boost"], 0)

    def test_classifier(self):
        p = self.index.predict(["redes", "neuronales"])
        self.assertAlmostEqual(sum(p.values()), 1)
        self.assertEqual(max(p, key=p.get), "ai")

    def test_catalog(self):
        docs = [d for d, _ in self.index.docs]
        self.assertEqual(len(set(d["url"] for d in docs)), 43)
        self.assertTrue(all(d["url"].startswith("https://") for d in docs))
