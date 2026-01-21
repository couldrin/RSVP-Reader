'use client'

import { useState, useCallback } from 'react'
import { parseFile, tokenizeText, getFileType } from '@/lib/parsers'
import { useReaderStore } from '@/stores/reader-store'

interface UseFileParserReturn {
  isLoading: boolean
  error: string | null
  parseAndLoad: (file: File) => Promise<void>
  clearError: () => void
}

export function useFileParser(): UseFileParserReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { setWords } = useReaderStore()

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const parseAndLoad = useCallback(
    async (file: File) => {
      setIsLoading(true)
      setError(null)

      try {
        const fileType = getFileType(file)

        if (!fileType) {
          throw new Error(
            `Unsupported file type. Please upload TXT, PDF, DOCX, EPUB, or HTML files.`
          )
        }

        const { text, title } = await parseFile(file)

        if (!text || text.trim().length === 0) {
          throw new Error('The file appears to be empty or could not be read.')
        }

        const words = tokenizeText(text)

        if (words.length === 0) {
          throw new Error('No readable text found in the file.')
        }

        setWords(words, title)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to parse file'
        setError(message)
        console.error('File parsing error:', err)
      } finally {
        setIsLoading(false)
      }
    },
    [setWords]
  )

  return {
    isLoading,
    error,
    parseAndLoad,
    clearError,
  }
}
