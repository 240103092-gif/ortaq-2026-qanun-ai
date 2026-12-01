from app.models.legal import LegalArticle, LegalDocument
from app.services.assistant import _stays_inside_context
from app.services.retrieval import search_articles


def _article() -> LegalArticle:
    document = LegalDocument(
        document_id=1,
        title="Қазақстан Республикасының Еңбек кодексі",
        source_url="https://adilet.zan.kz/kaz/docs/K1500000414",
    )
    article = LegalArticle(
        article_id=1,
        document_id=1,
        article_number="36",
        article_title="Еңбек шартындағы сынақ мерзімі туралы талап",
        article_text="Сынақ мерзімі еңбек шартында көрсетіледі.",
        explanation="Сынақ мерзімі шартта жазылуы керек.",
    )
    article.document = document
    return article


def test_search_finds_article_by_everyday_word() -> None:
    hits = search_articles([_article()], "сынақ мерзімі қанша")
    assert len(hits) == 1
    assert hits[0].article.article_number == "36"


def test_search_ignores_unrelated_question() -> None:
    assert search_articles([_article()], "ғарыш кемесі қайда ұшады") == []


def test_model_reply_with_unknown_article_is_rejected() -> None:
    context = [{"article_number": "36", "text": "сынақ"}]
    assert _stays_inside_context("36-бап бойынша сынақ мерзімі шартта жазылады.", context)
    assert not _stays_inside_context("99-бап бойынша айыппұл бар.", context)
