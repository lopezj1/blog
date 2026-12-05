type Remark42Instance = {
  destroy: () => void
  changeTheme: (theme: "light" | "dark") => void
}

const remark42Win = window as any
let remark42Instance: Remark42Instance | null = null

const remark42Theme = (): "light" | "dark" =>
  document.documentElement.getAttribute("saved-theme") === "dark" ? "dark" : "light"

// Remark42's SPA API needs a global remark_config and the embed script loaded once
function ensureEmbed(host: string, siteId: string) {
  if (!remark42Win.remark_config) {
    remark42Win.remark_config = { host, site_id: siteId, theme: remark42Theme() }
  }
  if (document.getElementById("remark42-embed")) {
    return
  }
  const s = document.createElement("script")
  s.id = "remark42-embed"
  s.type = "module"
  s.async = true
  s.src = `${host}/web/embed.mjs`
  document.head.appendChild(s)
}

function mount(node: HTMLElement) {
  if (!node.isConnected) {
    return
  }
  remark42Instance = remark42Win.REMARK42.createInstance({
    ...remark42Win.remark_config,
    node,
    url: node.dataset.pageUrl ?? window.location.origin + window.location.pathname,
    page_title: document.title,
    theme: remark42Theme(),
  })
}

document.addEventListener("nav", () => {
  const node = document.querySelector(".remark42-comments") as HTMLElement | null
  if (!node) {
    return
  }

  ensureEmbed(node.dataset.host!, node.dataset.siteId!)

  const onReady = () => mount(node)
  if (remark42Win.REMARK42) {
    mount(node)
  } else {
    window.addEventListener("REMARK42::ready", onReady, { once: true })
  }

  const onTheme = (e: CustomEventMap["themechange"]) =>
    remark42Instance?.changeTheme(e.detail.theme === "dark" ? "dark" : "light")
  document.addEventListener("themechange", onTheme)

  window.addCleanup(() => {
    window.removeEventListener("REMARK42::ready", onReady)
    document.removeEventListener("themechange", onTheme)
    remark42Instance?.destroy()
    remark42Instance = null
  })
})
