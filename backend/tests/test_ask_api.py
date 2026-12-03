from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_reads_the_seeded_database() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["database"] == "connected"
    assert body["categories"] == 6
    assert body["documents"] == 1
    assert body["articles"] == 0
    assert body["cases"] == 0
    assert body["ai_configured"] is False
    assert body["ai_provider"] == "gemini"
    assert body["gemini_configured"] is False
    assert body["openai_configured"] is False


def test_ask_does_not_invent_an_article_before_texts_are_loaded() -> None:
    response = client.post("/api/ask", json={"question": "сынақ мерзімі қанша уақыт"})
    assert response.status_code == 200
    body = response.json()
    assert body["grounded"] is True
    assert body["ai_used"] is False
    assert body["citations"] == []
    assert body["articles_in_database"] == 0
    assert "Аманжол" in body["answer"]
    assert "36" not in body["answer"]
    assert any(
        item["source_url"] and item["source_url"].startswith("https://adilet.zan.kz/")
        for item in body["catalog"]
    )
    assert body["disclaimer"]


def test_ask_rejects_a_blank_question() -> None:
    response = client.post("/api/ask", json={"question": " "})
    assert response.status_code == 422


def test_categories_come_from_postgres() -> None:
    response = client.get("/api/categories")
    assert response.status_code == 200
    names = [row["category_name"] for row in response.json()]
    assert names[0] == "Еңбек құқығы"
    assert "Студенттердің құқықтары" in names
