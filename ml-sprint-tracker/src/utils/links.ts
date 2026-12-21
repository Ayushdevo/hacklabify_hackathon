export function webLink(value?: string): string | undefined {
  if (typeof value !== "string" || !/^https?:\/\//i.test(value) || /[\s\u0000-\u001f\u007f\\]/u.test(value)) return undefined
  // URL normalizes empty userinfo away, so inspect the original authority.
  const authority = value.split("/")[2]
  if (!authority || authority.includes("@")) return undefined
  try {
    const url = new URL(value)
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) return url.href
  } catch {
    // Incomplete and legacy relative URLs have no external destination.
  }
  return undefined
}
