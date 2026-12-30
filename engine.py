"""Bilingual BM25 retrieval with a multinomial Naive Bayes topic prior."""
import math
import re
import unicodedata
from collections import Counter, defaultdict
from difflib import get_close_matches

STOP = set("""como donde quiero puedo necesito para hacer crear una unos las los que con del por
mi el un en la y de a me es o al sin mi usar busco mejor ayuda herramientas herramienta
build make best can what where want how do i is with for on of in a to an the or and my
using use tools tool documentation documentacion aprender learn guia tutorial""".split())


def tokens(text):
    raw = unicodedata.normalize("NFKD", text.lower())
    raw = "".join(c for c in raw if not unicodedata.combining(c))
    return [("api" if t == "apis" else t) for t in re.findall(r"[a-z0-9]+(?:\+\+)?", raw) if t not in STOP]


class Index:
    def __init__(self, tsv):
        self.docs = []
        self.df = Counter()
        self.topics = defaultdict(Counter)
        for row in tsv.splitlines():
            if not row.strip():
                continue
            title, topic, url, tags, es, en = row.split("\t")
            counts = Counter(tokens(f"{title} {title} {tags} {es} {en}"))
            self.df.update(counts.keys())
            self.topics[topic].update(counts)
            self.docs.append((dict(title=title, topic=topic, url=url, es=es, en=en), counts))
        self.avg = sum(c.total() for _, c in self.docs) / max(len(self.docs), 1)

    def predict(self, words):
        # Equal priors and Laplace smoothing, normalized in log space.
        scores = {k: sum(math.log((c[w]+1)/(c.total()+len(self.df))) for w in words)
                  for k, c in self.topics.items()}
        peak = max(scores.values())
        weights = {k: math.exp(v-peak) for k, v in scores.items()}
        return {k: v/sum(weights.values()) for k, v in weights.items()}

    def search(self, query, favorites=()):
        words = []
        for word in dict.fromkeys(tokens(query[:240])):
            if word in self.df:
                words.append(word)
            elif 5 <= len(word) <= 32:
                words.extend(get_close_matches(word, self.df, 1, cutoff=.81))
        if not words:
            return []
        weights = self.predict(words)
        interests = Counter(favorites)
        results = []
        for doc, counts in self.docs:
            match = [w for w in words if counts[w]]
            if not match:
                continue
            norm = 1.2 * (.25 + .75 * counts.total()/self.avg)
            score = sum(math.log(1+(len(self.docs)-self.df[w]+.5)/(self.df[w]+.5))
                        * counts[w]*2.2/(counts[w]+norm) for w in match)
            score *= len(match) / len(words)
            score *= 1 + .55 * weights[doc["topic"]]
            boost = min(3, interests[doc["topic"]]) * 5
            score *= 1 + boost / 100
            results.append(dict(doc, terms=match, score=round(score, 4), boost=boost))
        return sorted(results, key=lambda d: -d["score"])

