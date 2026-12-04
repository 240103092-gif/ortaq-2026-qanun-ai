import { useCallback, useEffect, useRef, useState } from "react"

import { Footer, Header } from "./components/Layout"
import {
  askQuestion,
  getArticles,
  getCases,
  getCategories,
  getDocuments,
  getHealth,
  type AskResponse,
  type Category,
  type Health,
  type LegalArticle,
  type LegalCase,
  type LegalDocument,
} from "./lib/api"
import { copy, type Language } from "./lib/copy"
import { navigate, useRoute } from "./lib/router"
import { CasesPage } from "./pages/CasesPage"
import { ChatPage } from "./pages/ChatPage"
import { HomePage } from "./pages/HomePage"

export type LegalData = {
  loading: boolean
  error: string
  health: Health | null
  categories: Category[]
  documents: LegalDocument[]
  articles: LegalArticle[]
  cases: LegalCase[]
}

export type ChatMessage =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; response: AskResponse; feedback?: "up" | "down" }
  | { id: number; role: "error"; text: string }

const emptyData: LegalData = {
  loading: true,
  error: "",
  health: null,
  categories: [],
  documents: [],
  articles: [],
  cases: [],
}

const CHAT_STORAGE_KEY = "qanun-chat"
const CHAT_HISTORY_LIMIT = 60

function loadChat(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is ChatMessage =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as ChatMessage).id === "number" &&
        ["user", "assistant", "error"].includes((item as ChatMessage).role),
    )
  } catch {
    return []
  }
}

function saveChat(messages: ChatMessage[]) {
  try {
    if (messages.length === 0) window.localStorage.removeItem(CHAT_STORAGE_KEY)
    else window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-CHAT_HISTORY_LIMIT)))
  } catch {
    // Storage full or unavailable: the chat still works for this visit.
  }
}

function initialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem("qanun-language")
    if (saved === "kk" || saved === "ru" || saved === "en") return saved
  } catch {
    // Storage can be unavailable (private mode); fall back to Kazakh.
  }
  return "kk"
}

export default function App() {
  const route = useRoute()
  const [language, setLanguageState] = useState<Language>(initialLanguage)
  const [data, setData] = useState<LegalData>(emptyData)
  const [messages, setMessages] = useState<ChatMessage[]>(loadChat)
  const [asking, setAsking] = useState(false)
  const [casesCategory, setCasesCategory] = useState<number | null>(null)
  const nextId = useRef(messages.reduce((max, item) => Math.max(max, item.id), 0) + 1)

  const text = copy[language]

  function setLanguage(value: Language) {
    setLanguageState(value)
    try {
      window.localStorage.setItem("qanun-language", value)
    } catch {
      // Ignore: the choice still applies for this visit.
    }
  }

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    saveChat(messages)
  }, [messages])

  function setFeedback(id: number, value: "up" | "down") {
    setMessages((current) =>
      current.map((item) =>
        item.id === id && item.role === "assistant"
          ? { ...item, feedback: item.feedback === value ? undefined : value }
          : item,
      ),
    )
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      const results = await Promise.allSettled([
        getHealth(),
        getCategories(),
        getDocuments(),
        getArticles(),
        getCases(),
      ])
      if (cancelled) return
      const [health, categories, documents, articles, cases] = results
      const failed = results.find((result) => result.status === "rejected")
      setData({
        loading: false,
        error:
          failed && failed.status === "rejected"
            ? failed.reason instanceof Error
              ? failed.reason.message
              : String(failed.reason)
            : "",
        health: health.status === "fulfilled" ? health.value : null,
        categories: categories.status === "fulfilled" ? categories.value : [],
        documents: documents.status === "fulfilled" ? documents.value : [],
        articles: articles.status === "fulfilled" ? articles.value : [],
        cases: cases.status === "fulfilled" ? cases.value : [],
      })
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const ask = useCallback(
    async (question: string) => {
      const trimmed = question.trim()
      if (trimmed.length < 2 || asking) return
      navigate("chat")
      setMessages((current) => [...current, { id: nextId.current++, role: "user", text: trimmed }])
      setAsking(true)
      try {
        const response = await askQuestion(trimmed, language)
        setMessages((current) => [...current, { id: nextId.current++, role: "assistant", response }])
      } catch (error) {
        const message = error instanceof Error ? error.message : copy[language].offline
        setMessages((current) => [...current, { id: nextId.current++, role: "error", text: message }])
      } finally {
        setAsking(false)
      }
    },
    [asking, language],
  )

  function openCases(categoryId: number | null) {
    setCasesCategory(categoryId)
    navigate("cases")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header text={text} route={route} language={language} onLanguage={setLanguage} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 md:px-8">
        {route === "home" ? (
          <HomePage text={text} data={data} onAsk={ask} onOpenCases={openCases} />
        ) : null}
        {route === "chat" ? (
          <ChatPage
            text={text}
            messages={messages}
            asking={asking}
            onAsk={ask}
            onClear={() => setMessages([])}
            onFeedback={setFeedback}
            language={language}
          />
        ) : null}
        {route === "cases" ? (
          <CasesPage
            text={text}
            data={data}
            category={casesCategory}
            onCategory={setCasesCategory}
            onAsk={ask}
          />
        ) : null}
      </main>
      <Footer text={text} />
    </div>
  )
}
