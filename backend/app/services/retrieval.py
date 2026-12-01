import re
from dataclasses import dataclass

from app.models.legal import LegalArticle, LegalCase

_WORD = re.compile(r"[0-9A-Za-zА-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі]+", re.UNICODE)

STOP = {
    "және",
    "менен",
    "үшін",
    "туралы",
    "бойынша",
    "бұл",
    "осы",
    "қандай",
    "қалай",
    "неге",
    "ма",
    "ме",
    "ба",
    "бе",
    "па",
    "пе",
    "или",
    "это",
    "как",
    "что",
    "для",
    "при",
    "если",
    "можно",
    "ли",
    "the",
    "and",
    "for",
}

# Small bilingual hints so a later article load can match everyday wording.
SYNONYMS = {
    "демалыс": ["отпуск"],
    "отпуск": ["демалыс"],
    "жалақы": ["зарплата"],
    "зарплата": ["жалақы"],
    "шарт": ["договор"],
    "договор": ["шарт"],
    "сынақ": ["испытательн"],
    "испытательный": ["сынақ"],
    "жұмыс": ["работ"],
    "увольнение": ["жұмыстан"],
    "ақы": ["оплата", "жалақы"],
}


@dataclass(frozen=True)
class ArticleHit:
    article: LegalArticle
    score: int


@dataclass(frozen=True)
class CaseHit:
    case: LegalCase
    score: int


def tokens(text: str) -> list[str]:
    words = [item.lower() for item in _WORD.findall(text)]
    expanded: list[str] = []
    for word in words:
        if len(word) < 3 or word in STOP:
            continue
        expanded.append(word)
        expanded.extend(SYNONYMS.get(word, []))
    return expanded


def _score(query_tokens: list[str], blob: str) -> int:
    haystack = blob.lower()
    return sum(1 for token in query_tokens if token in haystack)


def search_articles(articles: list[LegalArticle], question: str, limit: int = 4) -> list[ArticleHit]:
    query = tokens(question)
    if not query:
        return []
    hits: list[ArticleHit] = []
    for article in articles:
        document = article.document
        blob = " ".join(
            part
            for part in (
                article.article_number,
                article.article_title or "",
                article.article_text,
                article.explanation or "",
                document.title if document is not None else "",
            )
            if part
        )
        score = _score(query, blob)
        if score > 0:
            hits.append(ArticleHit(article=article, score=score))
    hits.sort(key=lambda item: item.score, reverse=True)
    return hits[:limit]


def search_cases(cases: list[LegalCase], question: str, limit: int = 3) -> list[CaseHit]:
    query = tokens(question)
    if not query:
        return []
    hits: list[CaseHit] = []
    for case in cases:
        blob = " ".join(
            part
            for part in (case.situation, case.recommended_action or "", case.responsibility or "")
            if part
        )
        score = _score(query, blob)
        if score > 0:
            hits.append(CaseHit(case=case, score=score))
    hits.sort(key=lambda item: item.score, reverse=True)
    return hits[:limit]
