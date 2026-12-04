from typing import Literal

from pydantic import BaseModel, Field


class AskRequest(BaseModel):
    question: str = Field(min_length=2, max_length=800)
    language: Literal["kk", "ru", "en"] | None = None


class Citation(BaseModel):
    kind: Literal["article", "case"]
    title: str
    article_number: str | None = None
    source_url: str | None = None
    excerpt: str


class CatalogItem(BaseModel):
    kind: Literal["category", "document"]
    title: str
    detail: str | None = None
    source_url: str | None = None


class AskResponse(BaseModel):
    answer: str
    language: Literal["kk", "ru", "en"]
    citations: list[Citation]
    catalog: list[CatalogItem]
    grounded: bool
    ai_used: bool
    model: Literal["gemini", "openai", "database"] | None = None
    articles_in_database: int
    cases_in_database: int
    disclaimer: str
