import { useState, type CSSProperties } from "react"

import type { LegalData } from "../App"
import { Button } from "../components/ui/button"
import type { Copy } from "../lib/copy"

/** Stagger the fade-in of items in a list. */
function delay(index: number, base = 0): CSSProperties {
  return { animationDelay: `${base + index * 70}ms` }
}

export function HomePage({
  text,
  data,
  onAsk,
  onOpenCases,
}: {
  text: Copy
  data: LegalData
  onAsk: (question: string) => void
  onOpenCases: (categoryId: number | null) => void
}) {
  const [question, setQuestion] = useState("")

  // Only show figures that are above zero; hide the whole strip when none are.
  const counts = data.health
    ? [
        { label: text.stats.categories, value: data.health.categories },
        { label: text.stats.documents, value: data.health.documents },
        { label: text.stats.articles, value: data.health.articles },
        { label: text.stats.cases, value: data.health.cases },
      ].filter((item) => item.value > 0)
    : []

  return (
    <div className="space-y-16 pt-10 md:space-y-20 md:pt-16">
      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="reveal">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-accent">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            {text.heroEyebrow}
          </p>
          <h1 className="mt-5 text-4xl text-primary sm:text-5xl lg:text-6xl">{text.heroTitle}</h1>
          <p className="mt-5 max-w-xl text-lg font-medium text-muted">{text.heroLead}</p>

          <form
            className="mt-8 flex flex-col gap-2 rounded-card border border-border bg-surface p-2 shadow-card sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault()
              onAsk(question)
            }}
          >
            <label htmlFor="hero-question" className="sr-only">
              {text.heroPlaceholder}
            </label>
            <input
              id="hero-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={text.heroPlaceholder}
              maxLength={800}
              className="min-w-0 flex-1 rounded-2xl bg-transparent px-4 py-3 text-base font-medium outline-none placeholder:font-normal placeholder:text-muted"
            />
            <Button type="submit" disabled={question.trim().length < 2}>
              {text.heroSubmit} →
            </Button>
          </form>
          <p className="mt-3 text-sm text-muted">{text.disclaimer}</p>
        </div>

        <div className="reveal rounded-card bg-primary p-6 text-white shadow-raised md:p-8" style={delay(1, 80)}>
          <p className="text-xl font-extrabold tracking-[-0.02em]">{text.popularTitle}</p>
          <ul className="mt-5 space-y-2">
            {text.popular.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => onAsk(item)}
                  className="group flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.07] px-4 py-3 text-left text-sm font-medium transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.14]"
                >
                  <span>{item}</span>
                  <span aria-hidden="true" className="text-gold transition duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Stats: hidden when every figure is zero or the server is offline */}
      {counts.length > 0 ? (
        <section aria-label={text.statsTitle}>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {counts.map((item, index) => (
              <div key={item.label} className="reveal rounded-card border border-border bg-surface px-5 py-4 shadow-card" style={delay(index)}>
                <dd className="text-4xl font-extrabold tracking-[-0.02em] text-primary">{item.value}</dd>
                <dt className="mt-1 text-sm font-medium text-muted">{item.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {/* How it works */}
      <section>
        <h2 className="reveal text-3xl text-primary md:text-4xl">{text.howTitle}</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {text.how.map((step, index) => (
            <li key={step.title} className="reveal rounded-card border border-border bg-surface p-6 shadow-card" style={delay(index, 60)}>
              <span className="grid size-11 place-items-center rounded-full bg-gold text-lg font-extrabold text-primary">
                {index + 1}
              </span>
              <p className="mt-4 text-lg font-bold text-primary">{step.title}</p>
              <p className="mt-2 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Areas of law */}
      {data.categories.length > 0 ? (
        <section>
          <h2 className="reveal text-3xl text-primary md:text-4xl">{text.areasTitle}</h2>
          <p className="reveal mt-2 text-muted">{text.areasLead}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.categories.map((category, index) => (
              <li key={category.category_id} className="reveal" style={delay(index, 60)}>
                <button
                  type="button"
                  onClick={() => onOpenCases(category.category_id)}
                  className="group h-full w-full rounded-card border border-border bg-surface p-5 text-left shadow-card transition duration-200 hover:-translate-y-1 hover:border-accent hover:shadow-raised"
                >
                  <p className="flex items-center justify-between gap-3 font-bold text-primary">
                    {category.category_name}
                    <span className="text-accent transition duration-200 group-hover:translate-x-1" aria-hidden="true">
                      →
                    </span>
                  </p>
                  {category.description ? <p className="mt-1 text-sm text-muted">{category.description}</p> : null}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Cases CTA */}
      <section className="reveal flex flex-col items-start justify-between gap-6 rounded-card bg-primary p-8 text-white shadow-raised md:flex-row md:items-center md:p-10">
        <div className="max-w-2xl">
          <h2 className="text-2xl md:text-3xl">{text.casesCtaTitle}</h2>
          <p className="mt-2 text-white/75">{text.casesCtaText}</p>
        </div>
        <Button type="button" variant="accent" onClick={() => onOpenCases(null)}>
          {text.casesCtaButton} →
        </Button>
      </section>

      {/* Team */}
      <section>
        <h2 className="reveal text-3xl text-primary md:text-4xl">{text.teamTitle}</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {text.team.map((member, index) => (
            <li key={member.name} className="reveal rounded-card border border-border bg-surface p-5 shadow-card" style={delay(index, 60)}>
              <span className="grid size-12 place-items-center rounded-full bg-primary text-lg font-extrabold text-gold">
                {member.name.charAt(0)}
              </span>
              <p className="mt-3 font-bold text-primary">{member.name}</p>
              <p className="mt-1 text-sm leading-5 text-muted">{member.role}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
