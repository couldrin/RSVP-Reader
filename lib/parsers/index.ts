import { parseTxtFromFile } from './txt-parser'
import { parseHtmlFromFile } from './html-parser'

export type SupportedFileType = 'txt' | 'pdf' | 'docx' | 'epub' | 'html'

export interface ParseResult {
  text: string
  title: string
}

export function getFileType(file: File): SupportedFileType | null {
  const extension = file.name.split('.').pop()?.toLowerCase()
  const mimeType = file.type

  if (extension === 'txt' || mimeType === 'text/plain') return 'txt'
  if (extension === 'pdf' || mimeType === 'application/pdf') return 'pdf'
  if (
    extension === 'docx' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )
    return 'docx'
  if (extension === 'epub' || mimeType === 'application/epub+zip') return 'epub'
  if (extension === 'html' || extension === 'htm' || mimeType === 'text/html') return 'html'

  return null
}

export function getAcceptedFileTypes(): string {
  return '.txt,.pdf,.docx,.epub,.html,.htm,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/epub+zip,text/html'
}

export async function parseFile(file: File): Promise<ParseResult> {
  const fileType = getFileType(file)
  const title = file.name.replace(/\.[^/.]+$/, '') // Remove extension

  if (!fileType) {
    throw new Error(`Unsupported file type: ${file.name}`)
  }

  let text: string

  switch (fileType) {
    case 'txt':
      text = await parseTxtFromFile(file)
      break
    case 'html':
      text = await parseHtmlFromFile(file)
      break
    case 'pdf':
      text = await parsePdfFromFile(file)
      break
    case 'docx':
      text = await parseDocxFromFile(file)
      break
    case 'epub':
      text = await parseEpubFromFile(file)
      break
    default:
      throw new Error(`Parser not implemented for: ${fileType}`)
  }

  return { text, title }
}

async function parsePdfFromFile(file: File): Promise<string> {
  // PDF parsing requires server-side processing due to pdf-parse limitations
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('/api/parse', {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error('Failed to parse PDF')
  }

  const data = await response.json()
  return data.text
}

async function parseDocxFromFile(file: File): Promise<string> {
  const mammoth = await import('mammoth')
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value
}

async function parseEpubFromFile(file: File): Promise<string> {
  const ePub = (await import('epubjs')).default
  const arrayBuffer = await file.arrayBuffer()
  const book = ePub(arrayBuffer)

  await book.ready
  const spine = book.spine as { each: (callback: (item: { load: (book: unknown) => Promise<{ document: Document }> }) => void) => void }

  return new Promise((resolve, reject) => {
    const items: Array<{ load: (book: unknown) => Promise<{ document: Document }> }> = []
    spine.each((item) => items.push(item))

    Promise.all(
      items.map(async (item) => {
        try {
          const content = await item.load(book.load.bind(book))
          const doc = content.document
          return doc.body?.textContent || ''
        } catch {
          return ''
        }
      })
    )
      .then((parts) => {
        resolve(parts.join('\n\n'))
      })
      .catch(reject)
  })
}

export function tokenizeText(text: string): string[] {
  // Split text into words, preserving punctuation attached to words
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n+/g, ' \n ') // Preserve paragraph breaks
    .split(/\s+/)
    .filter((word) => word.length > 0)
}

export function calculateReadingTime(wordCount: number, wpm: number): string {
  const minutes = Math.ceil(wordCount / wpm)
  if (minutes < 60) {
    return `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return `${hours}h ${remainingMinutes}m`
}
