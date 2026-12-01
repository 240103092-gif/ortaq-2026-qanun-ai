from datetime import date

from sqlalchemy import Date, ForeignKey, Text, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class LegalCategory(Base):
    __tablename__ = "legal_categories"

    category_id: Mapped[int] = mapped_column(primary_key=True)
    category_name: Mapped[str]
    description: Mapped[str | None] = mapped_column(Text)

    documents: Mapped[list["LegalDocument"]] = relationship(back_populates="category")


class LegalDocument(Base):
    __tablename__ = "legal_documents"

    document_id: Mapped[int] = mapped_column(primary_key=True)
    category_id: Mapped[int | None] = mapped_column(ForeignKey("legal_categories.category_id"))
    title: Mapped[str]
    source_url: Mapped[str] = mapped_column(Text)
    updated_at: Mapped[date | None] = mapped_column(Date)

    category: Mapped[LegalCategory | None] = relationship(back_populates="documents")
    articles: Mapped[list["LegalArticle"]] = relationship(back_populates="document")


class LegalArticle(Base):
    __tablename__ = "legal_articles"
    __table_args__ = (UniqueConstraint("document_id", "article_number"),)

    article_id: Mapped[int] = mapped_column(primary_key=True)
    document_id: Mapped[int] = mapped_column(ForeignKey("legal_documents.document_id"))
    article_number: Mapped[str]
    article_title: Mapped[str | None]
    article_text: Mapped[str] = mapped_column(Text)
    explanation: Mapped[str | None] = mapped_column(Text)

    document: Mapped[LegalDocument] = relationship(back_populates="articles")
    cases: Mapped[list["LegalCase"]] = relationship(back_populates="article")


class LegalCase(Base):
    __tablename__ = "legal_cases"

    case_id: Mapped[int] = mapped_column(primary_key=True)
    article_id: Mapped[int | None] = mapped_column(ForeignKey("legal_articles.article_id"))
    situation: Mapped[str] = mapped_column(Text)
    recommended_action: Mapped[str | None] = mapped_column(Text)
    responsibility: Mapped[str | None] = mapped_column(Text)

    article: Mapped[LegalArticle | None] = relationship(back_populates="cases")
