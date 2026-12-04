import type { Copy, Language } from "../lib/copy"
import type { Route } from "../lib/router"
import { cn } from "../lib/utils"

const languageLabels: Record<Language, string> = { kk: "ҚАЗ", ru: "РУС", en: "ENG" }

export function Logo() {
  return (
    <a href="#/" className="flex items-center gap-3" aria-label="QANUN AI">
      <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-gold ring-1 ring-white/15">
        {/* Simple balance mark, drawn for this project. */}
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M12 3v17M7 20h10M5 7h14" strokeLinecap="round" />
          <path d="M5 7l-3 6a3 3 0 0 0 6 0L5 7zM19 7l-3 6a3 3 0 0 0 6 0l-3-6z" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block text-xl font-extrabold tracking-[-0.02em] text-white">QANUN AI</span>
        <span className="mt-1 block text-[0.62rem] font-bold uppercase tracking-[0.24em] text-gold">ORTAQ 2026</span>
      </span>
    </a>
  )
}

export function Header({
  text,
  route,
  language,
  onLanguage,
}: {
  text: Copy
  route: Route
  language: Language
  onLanguage: (value: Language) => void
}) {
  const links: { route: Route; href: string; label: string }[] = [
    { route: "home", href: "#/", label: text.nav.home },
    { route: "chat", href: "#/chat", label: text.nav.chat },
    { route: "cases", href: "#/cases", label: text.nav.cases },
  ]
  return (
    <header className="sticky top-0 z-30 bg-primary text-white shadow-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 md:px-8">
        <Logo />
        <nav className="order-3 -mx-1 flex w-full items-center gap-1 overflow-x-auto px-1 lg:order-2 lg:w-auto" aria-label="Main">
          {links.map((link) => (
            <a
              key={link.route}
              href={link.href}
              aria-current={route === link.route ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition duration-200",
                route === link.route ? "bg-accent text-white" : "text-white/75 hover:bg-white/10 hover:text-white",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div
          className="order-2 flex rounded-full bg-white/10 p-1 ring-1 ring-white/15 lg:order-3"
          role="group"
          aria-label="Тіл / Язык / Language"
        >
          {(["kk", "ru", "en"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={language === item}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold tracking-wide transition duration-200",
                language === item ? "bg-white text-primary" : "text-white/75 hover:text-white",
              )}
              onClick={() => onLanguage(item)}
            >
              {languageLabels[item]}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}

export function Footer({ text }: { text: Copy }) {
  return (
    <footer className="bg-primary text-white">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 text-sm md:grid-cols-2 md:px-8">
        <div>
          <p className="text-lg font-extrabold tracking-[-0.02em]">
            QANUN AI <span className="text-gold">·</span> ORTAQ 2026
          </p>
          <p className="mt-2 text-white/70">{text.footer}</p>
        </div>
        <p className="text-white/70 md:text-right">{text.disclaimer}</p>
      </div>
    </footer>
  )
}
