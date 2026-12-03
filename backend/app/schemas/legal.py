from datetime import date

from pydantic import BaseModel, ConfigDict


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    category_id: int
    category_name: str
    description: str | None


class DocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    document_id: int
    category_id: int | None
    category_name: str | None = None
    title: str
    source_url: str
    updated_at: date | None


class ArticleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    article_id: int
    document_id: int
    document_title: str | None = None
    source_url: str | None = None
    article_number: str
    article_title: str | None
    article_text: str
    explanation: str | None


class CaseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    case_id: int
    article_id: int | None
    situation: str
    recommended_action: str | None
    responsibility: str | None


class HealthOut(BaseModel):
    status: str
    database: str
    categories: int
    documents: int
    articles: int
    cases: int
    ai_provider: str
    ai_configured: bool
    gemini_configured: bool
    openai_configured: bool
