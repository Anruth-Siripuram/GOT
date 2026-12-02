// Base-aware public asset URL resolver for Vite + GitHub Pages (/GOT/)
// Works consistently in local dev, production preview, and GitHub Pages subpath deployments.

export function assetUrl(path) {
  const base = import.meta.env.BASE_URL || '/'
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  const cleanPath = String(path || '').replace(/^\/+/, '')
  return `${cleanBase}${cleanPath}`
}
