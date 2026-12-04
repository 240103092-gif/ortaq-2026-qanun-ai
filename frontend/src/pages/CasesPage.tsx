import { useMemo, useState } from "react"

import type { LegalData } from "../App"
import { Button } from "../components/ui/button"
import type { LegalArticle, LegalCase } from "../lib/api"
import type { Copy } from "../lib/copy"
import { cn } from "../lib/utils"

export function CasesPage({
  text,
  data,
  category,
  onCategory,
  onAsk,
}: {
  text: Copy
  data: LegalData
  category: number | null
  onCategory: (categoryId: number | null) => void
  onAsk: (question: string) => void
}) {
  const [query, setQuery] = useState("")

  const articlesById = useMemo(
    () => new Map(data.articles.map((article) => [article.article_id, article])),
    [data.articles],
  )
  const categoryByDocument = useMemo(
    () => new Map(data.documents.map((document) => [document.document_id, document.category_id])),
    [data.documents],
  )

  function categoryOf(item: LegalCase): number | null {
    const article = item.article_id != null ? articlesById.get(item.article_id) : undefined
    return article ? (categoryByDocument.get(article.document_id) ?? null) : null
  }

  const needle = query.trim().toLowerCase()
  const visible = data.cases.filter((item) => {
    if (category != null && categoryOf(item) !== category) return false
    if (!needle) return true
    const article = item.article_id != null ? articlesById.get(item.article_id) : undefined
    return [item.situation, item.recommended_action, item.responsibility, article?.article_title, article?.article_number]
      .filter(Boolean)
      .some((value) => value!.toLowerCase().includes(needle))
  })

  return (
    <div className="pt-10">
      <h1 className="reveal text-3xl text-primary md:text-5xl">{text.casesTitle}</h1>
      <p className="reveal mt-3 max-w-2xl text-muted">{text.casesLead}</p>

      <div className="reveal mt-8 flex flex-col gap-4">
        <label htmlFor="cases-search" className="sr-only">
          {text.casesSearch}
        </label>
        <input
          id="cases-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={text.casesSearch}
          className="w-full rounded-full border border-border bg-surface px-5 py-3 font-medium shadow-card outline-none placeholder:font-normal placeholder:text-muted focus:border-accent md:max-w-md"
        />
        {data.categories.length > 0 ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label={text.areasTitle}>
            <FilterChip active={category == null} onClick={() => onCategory(null)}>
              {text.allAreas}
            </FilterChip>
            {data.categories.map((item) => (
              <FilterChip key={item.category_id} active={category === item.category_id} onClick={() => onCategory(item.category_id)}>
                {item.category_name}
              </FilterChip>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        {data.loading ? (
          <p className="text-muted">{text.loading}</p>
        ) : data.error && data.cases.length === 0 ? (
          <Notice>{text.offline}</Notice>
        ) : data.cases.length === 0 ? (
          <Notice>{text.casesEmpty}</Notice>
        ) : visible.length === 0 ? (
          <Notice>{text.casesNoMatch}</Notice>
        ) : (
          <ul className="grid gap-5 lg:grid-cols-2">
            {visible.map((item) => (
              <CaseCard
                key={item.case_id}
                text={text}
                item={item}
                article={item.article_id != null ? articlesById.get(item.article_id) : undefined}
                onAsk={onAsk}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-sm font-semibold transition duration-200 hover:-translate-y-0.5",
        active ? "border-primary bg-primary text-white" : "border-border bg-surface text-text hover:border-accent hover:text-accent",
      )}
    >
      {children}
    </button>
  )
}

function Notice({ children }: { children: string }) {
  return <p className="rounded-card border border-dashed border-border bg-surface/60 px-6 py-8 text-center text-muted">{children}</p>
}

function CaseCard({
  text,
  item,
  article,
  onAsk,
}: {
  text: Copy
  item: LegalCase
  article: LegalArticle | undefined
  onAsk: (question: string) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <li className="reveal flex flex-col rounded-card border border-border bg-surface p-6 shadow-card transition duration-200 hover:shadow-raised">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">{text.situation}</p>
      <h2 className="mt-2 text-xl text-primary md:text-2xl">{item.situation}</h2>

      {item.recommended_action ? (
        <div className="mt-5 rounded-2xl border-l-4 border-accent bg-accent/10 px-4 py-3">
          <p className="text-sm font-bold text-primary">✓ {text.action}</p>
          <p className="mt-1 whitespace-pre-line text-sm">{item.recommended_action}</p>
        </div>
      ) : null}

      {item.responsibility ? (
        <div className="mt-3 rounded-2xl border-l-4 border-gold bg-gold/15 px-4 py-3">
          <p className="text-sm font-bold text-primary">! {text.responsibility}</p>
          <p className="mt-1 whitespace-pre-line text-sm">{item.responsibility}</p>
        </div>
      ) : null}

      {article ? (
        <div className="mt-4 border-t border-border pt-4">
          <p className="flex items-center gap-2 text-sm font-bold text-primary"><span className="rounded-md bg-gold px-2 py-0.5 text-xs font-extrabold">⚖</span>{text.basedOn}</p>
          <p className="mt-1 text-sm font-medium">
            {article.document_title ? `${article.document_title}, ` : ""}
            {article.article_number}
            {article.article_title ? ` — ${article.article_title}` : ""}
          </p>
          {article.explanation ? (
            <p className="mt-2 text-sm text-muted">
              <span className="font-bold text-text">{text.simple}: </span>
              {article.explanation}
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
            >
              {open ? text.hideArticle : text.showArticle}
            </button>
            {article.source_url ? (
              <a className="font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent" href={article.source_url} target="_blank" rel="noreferrer">
                {text.openSource} ↗
              </a>
            ) : null}
          </div>
          {open ? (
            <blockquote className="mt-3 max-h-64 overflow-y-auto whitespace-pre-line rounded-2xl bg-bg px-4 py-3 text-sm text-text">
              {article.article_text}
            </blockquote>
          ) : null}
        </div>
      ) : null}

      <div className="mt-auto pt-5">
        <Button type="button" variant="outline" size="sm" onClick={() => onAsk(item.situation)}>
          {text.askAbout} →
        </Button>
      </div>
    </li>
  )
}
