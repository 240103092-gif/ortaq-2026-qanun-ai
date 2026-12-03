import { useEffect, useState } from "react"

import { Button } from "./components/ui/button"
import { Textarea } from "./components/ui/textarea"
import {
  askQuestion,
  getCategories,
  getDocuments,
  getHealth,
  type AskResponse,
  type Category,
  type Health,
  type LegalDocument,
} from "./lib/api"
import { copy, type Language } from "./lib/copy"

export default function App() {
  const [language, setLanguage] = useState<Language>("kk")
  const [question, setQuestion] = useState("")
  const [health, setHealth] = useState<Health | null>(null)
  const [healthError, setHealthError] = useState("")
  const [categories, setCategories] = useState<Category[]>([])
  const [documents, setDocuments] = useState<LegalDocument[]>([])
  const [answer, setAnswer] = useState<AskResponse | null>(null)
  const [asking, setAsking] = useState(false)
  const [askError, setAskError] = useState("")

  const text = copy[language]

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [healthBody, categoryRows, documentRows] = await Promise.all([
          getHealth(),
          getCategories(),
          getDocuments(),
        ])
        if (cancelled) return
        setHealth(healthBody)
        setCategories(categoryRows)
        setDocuments(documentRows)
        setHealthError("")
      } catch (error) {
        if (cancelled) return
        setHealthError(error instanceof Error ? error.message : text.disconnected)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [text.disconnected])

  async function onAsk() {
    const trimmed = question.trim()
    if (trimmed.length < 2) return
    setAsking(true)
    setAskError("")
    try {
      setAnswer(await askQuestion(trimmed, language))
    } catch (error) {
      setAnswer(null)
      setAskError(error instanceof Error ? error.message : text.disconnected)
    } finally {
      setAsking(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-serif text-3xl tracking-tight text-pine">{text.mark}</p>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{text.edition}</p>
        </div>
        <div className="flex rounded-full border border-line bg-card p-1">
          {(["kk", "ru"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                language === item ? "bg-pine text-paper" : "text-ink/70"
              }`}
              onClick={() => setLanguage(item)}
            >
              {item.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <section className="rounded-[2rem] border border-line bg-card p-6 shadow-[8px_8px_0_0_rgb(23_56_44_/_0.08)] md:p-8">
          <h1 className="font-serif text-4xl leading-tight text-ink md:text-5xl">{text.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink/80">{text.lead}</p>
          <p className="mt-4 rounded-2xl bg-paper px-4 py-3 text-sm leading-6 text-ink/80">{text.disclaimer}</p>

          <form
            className="mt-6"
            onSubmit={(event) => {
              event.preventDefault()
              void onAsk()
            }}
          >
            <label className="mb-2 block text-sm font-semibold" htmlFor="question">
              {text.ask}
            </label>
            <Textarea
              id="question"
              value={question}
              placeholder={text.placeholder}
              onChange={(event) => setQuestion(event.target.value)}
            />
            <div className="mt-4 flex items-center gap-3">
              <Button type="submit" disabled={asking || question.trim().length < 2}>
                {asking ? text.waiting : text.submit}
              </Button>
            </div>
          </form>

          {askError ? (
            <p className="mt-6 rounded-2xl border border-brass/40 bg-paper px-4 py-3 text-sm" role="alert">
              {askError}
            </p>
          ) : null}

          {answer ? (
            <AnswerPanel
              answer={answer}
              label={sourceLabel(answer, text.fromDatabase, text.fromModel)}
              emptyLabel={text.noCitation}
            />
          ) : null}
        </section>

        <aside className="space-y-4">
          <StatusCard
            health={health}
            error={healthError}
            connectedLabel={text.connected}
            disconnectedLabel={text.disconnected}
            emptyLabel={text.articlesEmpty}
            countsLabel={text.counts}
            labels={{
              categories: text.categories,
              documents: text.documents,
              articles: text.articles,
              cases: text.cases,
            }}
          />
          <section className="rounded-[1.5rem] border border-line bg-card p-5">
            <h2 className="font-serif text-2xl text-pine">{text.directions}</h2>
            <ul className="mt-4 space-y-3">
              {categories.map((category) => (
                <li key={category.category_id}>
                  <p className="font-semibold">{category.category_name}</p>
                  {category.description ? (
                    <p className="text-sm text-ink/70">{category.description}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-[1.5rem] border border-line bg-card p-5">
            <h2 className="font-serif text-2xl text-pine">{text.sources}</h2>
            <ul className="mt-4 space-y-3">
              {documents.map((document) => (
                <li key={document.document_id}>
                  <a className="font-semibold text-moss underline decoration-brass underline-offset-4" href={document.source_url}>
                    {document.title}
                  </a>
                  {document.category_name ? (
                    <p className="text-sm text-ink/70">{document.category_name}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </main>
    </div>
  )
}

function sourceLabel(answer: AskResponse, databaseLabel: string, modelLabel: string) {
  if (answer.model === "gemini") return "Gemini"
  if (answer.model === "openai") return "OpenAI"
  if (answer.model === "database") return databaseLabel
  return answer.ai_used ? modelLabel : databaseLabel
}

function AnswerPanel({
  answer,
  label,
  emptyLabel,
}: {
  answer: AskResponse
  label: string
  emptyLabel: string
}) {
  return (
    <article className="mt-6 border-t border-line pt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">{label}</p>
      <p className="mt-3 whitespace-pre-line text-base leading-7">{answer.answer}</p>
      {answer.citations.length === 0 ? (
        <p className="mt-4 text-sm font-semibold text-pine">{emptyLabel}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {answer.citations.map((citation) => (
            <li key={`${citation.kind}-${citation.title}`} className="rounded-2xl bg-paper px-4 py-3">
              <p className="font-semibold">
                {citation.article_number ? `${citation.article_number}. ` : ""}
                {citation.title}
              </p>
              <p className="mt-1 text-sm leading-6 text-ink/80">{citation.excerpt}</p>
              {citation.source_url ? (
                <a className="mt-2 inline-block text-sm text-moss underline" href={citation.source_url}>
                  {citation.source_url}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {answer.catalog.length > 0 ? (
        <ul className="mt-4 space-y-2 text-sm">
          {answer.catalog
            .filter((item) => item.kind === "document")
            .map((item) => (
              <li key={item.title}>
                <a className="text-moss underline" href={item.source_url ?? undefined}>
                  {item.title}
                </a>
              </li>
            ))}
        </ul>
      ) : null}
      <p className="mt-4 text-sm text-ink/70">{answer.disclaimer}</p>
    </article>
  )
}

function StatusCard({
  health,
  error,
  connectedLabel,
  disconnectedLabel,
  emptyLabel,
  countsLabel,
  labels,
}: {
  health: Health | null
  error: string
  connectedLabel: string
  disconnectedLabel: string
  emptyLabel: string
  countsLabel: string
  labels: { categories: string; documents: string; articles: string; cases: string }
}) {
  return (
    <section className="rounded-[1.5rem] bg-pine p-5 text-paper">
      <h2 className="font-serif text-2xl">{countsLabel}</h2>
      {error ? <p className="mt-3 text-sm leading-6">{disconnectedLabel}</p> : null}
      {!health && !error ? <p className="mt-3 text-sm">…</p> : null}
      {health ? (
        <>
          <p className="mt-3 text-sm text-paper/80">{connectedLabel}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Count label={labels.categories} value={health.categories} />
            <Count label={labels.documents} value={health.documents} />
            <Count label={labels.articles} value={health.articles} />
            <Count label={labels.cases} value={health.cases} />
          </dl>
          {health.articles === 0 ? <p className="mt-4 text-sm leading-6 text-paper/85">{emptyLabel}</p> : null}
        </>
      ) : null}
    </section>
  )
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/10 px-3 py-2">
      <dt className="text-paper/70">{label}</dt>
      <dd className="font-serif text-2xl">{value}</dd>
    </div>
  )
}
