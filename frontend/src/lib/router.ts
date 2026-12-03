import { useEffect, useState } from "react"

export type Route = "home" | "chat" | "cases"

const routes: Route[] = ["home", "chat", "cases"]

function readRoute(): Route {
  const value = window.location.hash.replace(/^#\/?/, "")
  return routes.includes(value as Route) ? (value as Route) : "home"
}

export function navigate(route: Route) {
  window.location.hash = route === "home" ? "/" : `/${route}`
  window.scrollTo({ top: 0 })
}

/** Small hash router: the site works as static files without server-side routes. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute)
  useEffect(() => {
    const onChange = () => setRoute(readRoute())
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])
  return route
}
