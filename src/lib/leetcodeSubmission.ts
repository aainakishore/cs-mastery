export function submissionLink(input: string, slug: string): string | null {
  try {
    const url = new URL(input.trim())
    if (url.protocol !== 'https:' || !['leetcode.com', 'www.leetcode.com'].includes(url.hostname) ||
        url.username || url.password || url.port) return null
    const parts = url.pathname.split('/').filter(Boolean)
    const id = parts.pop()
    const prefix = parts.join('/')
    if (!id || !/^\d+$/.test(id) || (prefix !== 'submissions/detail' && prefix !== `problems/${slug}/submissions`)) return null
    url.search = ''
    url.hash = ''
    return url.toString()
  } catch { return null }
}
