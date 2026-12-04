import { useEffect, useRef, useState } from "react"

import type { ChatMessage } from "../App"
import { Button } from "../components/ui/button"
import { Textarea } from "../components/ui/textarea"
import { answerToText, structureAnswer, type ArticleSource, type BlockKey } from "../lib/answer"
import type { AskResponse } from "../lib/api"
import type { Copy, Language } from "../lib/copy"
import { cn } from "../lib/utils"

export function ChatPage({
  text,
  language,
  messages,
  asking,
  onAsk,
  onClear,
  onFeedback,
}: {
  text: Copy
  language: Language
  messages: ChatMessage[]
  asking: boolean
  onAsk: (question: string) => void
  onClear: () => void
  onFeedback: (id: number, value: "up" | "down") => void
}) {
  const [draft, setDraft] = useState("")
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages.length, asking])

  function send() {
    if (draft.trim().length < 2 || asking) return
    onAsk(draft)
    setDraft("")
  }

  const lastAssistantId = [...messages].reverse().find((item) => item.role === "assistant")?.id

  return (
    <div className="mx-auto flex max-w-3xl flex-col pt-8 md:pt-12">
      <div className="reveal flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl text-primary md:text-5xl">{text.chatTitle}</h1>
          <p className="mt-3 max-w-2xl text-muted">{text.chatLead}</p>
        </div>
        {messages.length > 0 ? (
          <Button type="button" variant="outline" size="sm" onClick={onClear} disabled={asking}>
            ＋ {text.chatClear}
          </Button>
        ) : null}
      </div>

      <div className="mt-8 space-y-5 pb-4" aria-live="polite">
        {messages.length === 0 ? (
          <div className="reveal rounded-card border border-dashed border-border bg-surface/60 p-6">
            <p className="text-muted">{text.chatEmpty}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {text.popular.map((item) => (
                <SuggestionChip key={item} onClick={() => onAsk(item)}>
                  {item}
                </SuggestionChip>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((message) => {
          if (message.role === "user") {
            return (
              <div key={message.id} className="reveal flex justify-end">
                <div className="max-w-[88%] rounded-card rounded-br-md bg-primary px-5 py-3 text-white shadow-card md:max-w-[75%]">
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-white/60">{text.you}</p>
                  <p className="mt-1 whitespace-pre-line font-medium">{message.text}</p>
                </div>
              </div>
            )
          }
          if (message.role === "error") {
            return (
              <div
                key={message.id}
                role="alert"
                className="reveal max-w-[88%] rounded-card rounded-bl-md border border-gold/60 bg-surface px-5 py-4 text-sm shadow-card"
              >
                <span className="font-bold text-primary">{text.errorPrefix}: </span>
                {message.text}
              </div>
            )
          }
          return (
            <AnswerCard
              key={message.id}
              text={text}
              language={language}
              answer={message.response}
              feedback={message.feedback}
              showFollowUps={message.id === lastAssistantId && !asking}
              onFeedback={(value) => onFeedback(message.id, value)}
              onAsk={onAsk}
            />
          )
        })}

        {asking ? (
          <div className="reveal flex w-fit items-center gap-3 rounded-card rounded-bl-md border border-border bg-surface px-5 py-4 text-sm font-medium text-muted shadow-card">
            <span>{text.chatWaiting}</span>
            <span className="flex gap-1" aria-hidden="true">
              <span className="typing-dot size-2 rounded-full bg-accent" />
              <span className="typing-dot size-2 rounded-full bg-accent [animation-delay:0.15s]" />
              <span className="typing-dot size-2 rounded-full bg-accent [animation-delay:0.3s]" />
            </span>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      {/* On phones the input stays at the bottom of the screen. */}
      <form
        className="sticky bottom-0 z-20 -mx-4 mt-2 border-t border-border bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-raised md:bottom-4 md:mx-0 md:rounded-card md:border md:p-3"
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <label htmlFor="chat-question" className="sr-only">
          {text.chatPlaceholder}
        </label>
        <div className="flex items-end gap-2">
          <Textarea
            id="chat-question"
            value={draft}
            maxLength={800}
            rows={1}
            placeholder={text.chatPlaceholder}
            className="max-h-40 min-h-12 flex-1 resize-none border-0 bg-bg px-4 py-3 focus:border-0 md:min-h-16"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                send()
              }
            }}
          />
          <Button type="submit" disabled={asking || draft.trim().length < 2} aria-label={text.chatSend} className="h-12 shrink-0">
            <span className="hidden sm:inline">{text.chatSend}</span>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Button>
        </div>
        <p className="mt-1.5 hidden px-1 text-xs text-muted md:block">{text.chatHint}</p>
      </form>
    </div>
  )
}

function SuggestionChip({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-border bg-surface px-4 py-2 text-left text-sm font-medium text-text transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-accent"
    >
      {children}
    </button>
  )
}

const BLOCK_ORDER: BlockKey[] = ["summary", "rights", "liability", "action", "where"]

const BLOCK_STYLE: Record<BlockKey, string> = {
  summary: "border-accent",
  rights: "border-primary",
  liability: "border-gold",
  action: "border-accent",
  where: "border-primary",
}

function AnswerCard({
  text,
  language,
  answer,
  feedback,
  showFollowUps,
  onFeedback,
  onAsk,
}: {
  text: Copy
  language: Language
  answer: AskResponse
  feedback: "up" | "down" | undefined
  showFollowUps: boolean
  onFeedback: (value: "up" | "down") => void
  onAsk: (question: string) => void
}) {
  const [copied, setCopied] = useState(false)
  const structured = structureAnswer(answer)
  const hasArticle = structured.articles.length > 0

  const label =
    answer.model === "gemini"
      ? "AI · Gemini"
      : answer.model === "openai"
        ? "AI · OpenAI"
        : answer.ai_used
          ? text.fromModel
          : text.fromDatabase

  function articleLabel(source: ArticleSource) {
    const number = source.citation.article_number
    const law = source.lawTitle ?? source.citation.title
    return number ? `${law}, ${text.articleShort(number)}` : law
  }

  async function copyAnswer() {
    const body = answerToText(structured, { ...text.blocks }, articleLabel)
    try {
      await navigator.clipboard.writeText(`${body}\n\n${answer.disclaimer}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const firstArticle = structured.articles[0]
  const followUps = [
    ...(firstArticle?.citation.article_number ? [text.followArticle(text.articleShort(firstArticle.citation.article_number))] : []),
    ...text.followUps,
  ].slice(0, 3)

  return (
    <article className="reveal max-w-full rounded-card rounded-bl-md border border-border bg-surface p-5 shadow-card md:max-w-[92%] md:p-6">
      <span className="inline-flex rounded-full bg-accent/10 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-accent">
        {label}
      </span>

      <div className="mt-4 space-y-4">
        {hasArticle ? (
          <section>
            <h3 className="flex items-center gap-2 text-sm text-primary">
              <span className="rounded-md bg-gold px-2 py-0.5 text-xs font-extrabold text-primary">{text.blocks.article}</span>
            </h3>
            <ul className="mt-2 space-y-2">
              {structured.articles.map((source, index) => (
                <li key={`${source.citation.article_number}-${index}`} className="rounded-2xl bg-bg px-4 py-3">
                  <p className="font-bold text-primary">
                    {source.citation.article_number ? `${text.articleShort(source.citation.article_number)}. ` : ""}
                    {source.citation.title}
                  </p>
                  <p className="mt-1 text-sm text-muted">{source.citation.excerpt}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {BLOCK_ORDER.map((key) =>
          structured.blocks[key] ? (
            <section key={key} className={cn("border-l-4 pl-4", BLOCK_STYLE[key])}>
              <h3 className="text-sm text-primary">{text.blocks[key]}</h3>
              <p className="mt-1 whitespace-pre-line text-[0.95rem]">{structured.blocks[key]}</p>
            </section>
          ) : null,
        )}
      </div>

      {hasArticle ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted">{text.sourceLabel}:</span>
          {structured.articles.map((source, index) =>
            source.citation.source_url ? (
              <a
                key={`${source.citation.source_url}-${index}`}
                href={source.citation.source_url}
                target="_blank"
                rel="noreferrer"
                title={text.openSource}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/70 bg-gold/15 px-3 py-1 text-xs font-semibold text-primary transition duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-gold/30"
              >
                ⚖ {articleLabel(source)} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span key={index} className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-primary">
                ⚖ {articleLabel(source)}
              </span>
            ),
          )}
        </div>
      ) : (
        <LawyerCard text={text} language={language} />
      )}

      <p className="mt-4 text-xs text-muted">{answer.disclaimer}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <Button type="button" variant="ghost" size="sm" onClick={copyAnswer} aria-live="polite">
          {copied ? `✓ ${text.copied}` : text.copyAnswer}
        </Button>
        <FeedbackButton active={feedback === "up"} label={text.helpful} onClick={() => onFeedback("up")}>
          👍
        </FeedbackButton>
        <FeedbackButton active={feedback === "down"} label={text.notHelpful} onClick={() => onFeedback("down")}>
          👎
        </FeedbackButton>
        {feedback ? <span className="text-xs font-medium text-accent">{text.feedbackThanks}</span> : null}
      </div>

      {showFollowUps ? (
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">{text.followTitle}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {followUps.map((item) => (
              <SuggestionChip key={item} onClick={() => onAsk(item)}>
                {item}
              </SuggestionChip>
            ))}
          </div>
        </div>
      ) : null}
    </article>
  )
}

function FeedbackButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean
  label: string
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid size-9 place-items-center rounded-full border text-base transition duration-200 hover:-translate-y-0.5",
        active ? "border-accent bg-accent/15" : "border-border bg-surface hover:border-accent",
      )}
    >
      {children}
    </button>
  )
}

function LawyerCard({ text, language }: { text: Copy; language: Language }) {
  const govLang = language === "en" ? "en" : language
  const egovLang = language === "kk" ? "kk" : "ru"
  const links = [
    {
      title: text.lawyer.legalAid,
      note: text.lawyer.legalAidNote,
      href: `https://egov.kz/cms/${egovLang}/articles/kak-nayti-advokatov`,
    },
    {
      title: text.lawyer.labor,
      note: text.lawyer.laborNote,
      href: `https://www.gov.kz/memleket/entities/kgit?lang=${govLang}`,
    },
    {
      title: text.lawyer.egov,
      note: text.lawyer.egovNote,
      href: "https://egov.kz",
    },
  ]
  return (
    <div className="mt-5 rounded-card border border-gold/60 bg-gold/10 p-4 md:p-5">
      <p className="font-extrabold tracking-[-0.02em] text-primary">⚖ {text.lawyer.title}</p>
      <p className="mt-1 text-sm text-muted">{text.lawyer.text}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="flex h-full flex-col rounded-2xl border border-border bg-surface px-4 py-3 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-accent"
            >
              <span className="text-sm font-bold text-primary">
                {link.title}&nbsp;<span className="text-accent" aria-hidden="true">↗</span>
              </span>
              <span className="mt-1 text-xs text-muted">{link.note}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
