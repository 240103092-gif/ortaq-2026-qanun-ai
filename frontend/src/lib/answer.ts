import type { AskResponse, CatalogItem, Citation } from "./api"

export type BlockKey = "summary" | "rights" | "liability" | "action" | "where"

export type ArticleSource = {
  citation: Citation
  /** Name of the law, taken from the related documents when it can be matched. */
  lawTitle: string | null
}

export type StructuredAnswer = {
  articles: ArticleSource[]
  blocks: Partial<Record<BlockKey, string>>
}

// Headings the assistant may use, in Kazakh, Russian and English.
const HEADINGS: [BlockKey, RegExp][] = [
  ["summary", /^(қысқаша|қорытынды|кратко|коротко|вкратце|summary|in short|short answer)$/i],
  ["rights", /^(сіздің\s+)?құқықтарыңыз$|^(ваши\s+)?права$|^(your\s+)?rights$/i],
  ["liability", /^(жауапкершілік|ответственность|liability|responsibility|penalties)$/i],
  ["action", /^(не\s+істеу\s+керек|не\s+істеу\s+қажет|что\s+делать|what\s+to\s+do|next\s+steps)$/i],
  ["where", /^(қайда\s+жүгіну|қайда\s+жүгінуге\s+болады|куда\s+обращаться|куда\s+обратиться|where\s+to\s+(turn|go|apply|get\s+help))$/i],
]

// Headings that only repeat the article (it already has its own block) are dropped.
const SKIP_HEADING = /^(⚖\s*)?(бап|баптар|статья|статьи|article|articles|legal\s+basis|заңдағы\s+негіздеме|основание)$/i

function cleanHeading(line: string): string {
  return line
    .replace(/^#{1,6}\s*/, "")
    .replace(/\*\*|__/g, "")
    .replace(/^[\s\-–•*\d.)]+/, "")
    .replace(/^[^\p{L}]+/u, "")
    .replace(/[:：]\s*$/, "")
    .trim()
}

function stripMarkdown(line: string): string {
  return line.replace(/\*\*|__/g, "").replace(/^#{1,6}\s*/, "")
}

/** Split "Heading: text" or a heading on its own line. */
function matchHeading(line: string): { key: BlockKey | "skip"; rest: string } | null {
  const trimmed = line.trim()
  if (!trimmed || trimmed.length > 90) return null
  const colon = trimmed.indexOf(":")
  const candidates: [string, string][] = [[trimmed, ""]]
  if (colon > 0 && colon < 40) candidates.push([trimmed.slice(0, colon), trimmed.slice(colon + 1)])
  for (const [head, rest] of candidates) {
    const label = cleanHeading(head)
    if (!label || label.length > 40) continue
    const body = stripMarkdown(rest).trim()
    if (SKIP_HEADING.test(label)) return { key: "skip", rest: body }
    for (const [key, pattern] of HEADINGS) {
      if (pattern.test(label)) return { key, rest: body }
    }
  }
  return null
}

/**
 * Turn the assistant's free text into named blocks for display.
 * Text before the first recognised heading becomes the summary. The answer
 * itself is never changed, only grouped; unknown headings stay inside the
 * block they appear in.
 */
export function structureAnswer(answer: AskResponse): StructuredAnswer {
  const blocks: Partial<Record<BlockKey, string[]>> = {}
  let current: BlockKey | "skip" = "summary"

  for (const raw of answer.answer.split(/\r?\n/)) {
    const heading = matchHeading(raw)
    if (heading) {
      current = heading.key
      if (heading.rest && current !== "skip") (blocks[current] ??= []).push(heading.rest)
      continue
    }
    if (current === "skip") {
      // Lines under an "Article" heading belong to the summary text.
      if (raw.trim()) (blocks.summary ??= []).push(stripMarkdown(raw))
      continue
    }
    ;(blocks[current] ??= []).push(stripMarkdown(raw))
  }

  // Life-situation rows carry a recommended action; use them when the text has none.
  const caseActions = answer.citations.filter((item) => item.kind === "case").map((item) => item.excerpt)
  if (!blocks.action?.some((line) => line.trim()) && caseActions.length > 0) blocks.action = caseActions

  const result: Partial<Record<BlockKey, string>> = {}
  for (const key of Object.keys(blocks) as BlockKey[]) {
    const text = (blocks[key] ?? []).join("\n").replace(/\n{3,}/g, "\n\n").trim()
    if (text) result[key] = text
  }

  const documents = answer.catalog.filter((item): item is CatalogItem => item.kind === "document")
  const articles = answer.citations
    .filter((item) => item.kind === "article")
    .map((citation) => ({
      citation,
      lawTitle: documents.find((doc) => doc.source_url && doc.source_url === citation.source_url)?.title ?? null,
    }))

  return { articles, blocks: result }
}

/** Plain-text version of an answer for the copy button. */
export function answerToText(
  structured: StructuredAnswer,
  titles: Record<BlockKey | "article", string>,
  articleLabel: (source: ArticleSource) => string,
): string {
  const parts: string[] = []
  if (structured.articles.length > 0) {
    parts.push(
      `${titles.article}\n` +
        structured.articles
          .map((source) => `${articleLabel(source)}${source.citation.source_url ? ` — ${source.citation.source_url}` : ""}`)
          .join("\n"),
    )
  }
  for (const key of ["summary", "rights", "liability", "action", "where"] as BlockKey[]) {
    const body = structured.blocks[key]
    if (body) parts.push(`${titles[key]}\n${body}`)
  }
  return parts.join("\n\n")
}
