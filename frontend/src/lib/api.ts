export type Health = {
  status: string
  database: string
  categories: number
  documents: number
  articles: number
  cases: number
  ai_provider: string
  ai_configured: boolean
}

export type Category = {
  category_id: number
  category_name: string
  description: string | null
}

export type LegalDocument = {
  document_id: number
  title: string
  source_url: string
  category_name: string | null
}

export type Citation = {
  kind: "article" | "case"
  title: string
  article_number: string | null
  source_url: string | null
  excerpt: string
}

export type CatalogItem = {
  kind: "category" | "document"
  title: string
  detail: string | null
  source_url: string | null
}

export type AskResponse = {
  answer: string
  language: "kk" | "ru"
  citations: Citation[]
  catalog: CatalogItem[]
  grounded: boolean
  ai_used: boolean
  model: "gemini" | "openai" | "database" | null
  articles_in_database: number
  cases_in_database: number
  disclaimer: string
}

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: string }
    if (typeof body.detail === "string") return body.detail
  } catch {
    // The body was not JSON.
  }
  return `HTTP ${response.status}`
}

export async function getHealth(): Promise<Health> {
  const response = await fetch("/api/health")
  if (!response.ok) throw new Error(await readError(response))
  return response.json() as Promise<Health>
}

export async function getCategories(): Promise<Category[]> {
  const response = await fetch("/api/categories")
  if (!response.ok) throw new Error(await readError(response))
  return response.json() as Promise<Category[]>
}

export async function getDocuments(): Promise<LegalDocument[]> {
  const response = await fetch("/api/documents")
  if (!response.ok) throw new Error(await readError(response))
  return response.json() as Promise<LegalDocument[]>
}

export async function askQuestion(question: string, language: "kk" | "ru"): Promise<AskResponse> {
  const response = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, language }),
  })
  if (!response.ok) throw new Error(await readError(response))
  return response.json() as Promise<AskResponse>
}
