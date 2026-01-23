import DOMPurify from 'dompurify'

export async function parseHtml(content: string): Promise<string> {
  // Create a temporary DOM element to parse HTML
  if (typeof window === 'undefined') {
    // Server-side: use basic regex approach
    const textOnly = content
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
    return textOnly
  }

  // Client-side: use DOMPurify and DOM APIs
  const clean = DOMPurify.sanitize(content, { ALLOWED_TAGS: [] })
  const div = document.createElement('div')
  div.innerHTML = clean
  return div.textContent || div.innerText || ''
}

export async function parseHtmlFromFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = async (e) => {
      const html = e.target?.result as string
      try {
        const text = await parseHtml(html)
        resolve(text)
      } catch (error) {
        reject(error)
      }
    }
    reader.onerror = () => reject(new Error('Failed to read HTML file'))
    reader.readAsText(file)
  })
}
