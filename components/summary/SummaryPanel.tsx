'use client'

import { useState, useCallback } from 'react'
import { Sparkles, Loader2, AlertCircle, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useReaderStore } from '@/stores/reader-store'

export function SummaryPanel() {
  const { words } = useReaderStore()
  const [summary, setSummary] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('')
  const [copied, setCopied] = useState(false)

  const generateSummary = useCallback(async () => {
    if (words.length === 0) return

    setIsLoading(true)
    setError(null)
    setSummary('')
    setStatus('Connecting...')

    try {
      const text = words.join(' ')

      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate summary')
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response stream')

      const decoder = new TextDecoder()
      let accumulatedSummary = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))

              if (data.status) {
                setStatus(data.status)
              }

              if (data.content) {
                accumulatedSummary += data.content
                setSummary(accumulatedSummary)
                setStatus('')
              }

              if (data.error) {
                throw new Error(data.error)
              }

              if (data.done) {
                setStatus('')
              }
            } catch {
              // Ignore JSON parse errors for incomplete chunks
            }
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate summary'
      setError(message)
    } finally {
      setIsLoading(false)
      setStatus('')
    }
  }, [words])

  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }, [summary])

  if (words.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          AI Summary
        </CardTitle>
        {!summary && !isLoading && (
          <Button onClick={generateSummary} disabled={isLoading}>
            <Sparkles className="mr-2 h-4 w-4" />
            Generate Summary
          </Button>
        )}
        {summary && (
          <Button variant="outline" size="sm" onClick={copyToClipboard}>
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </>
            )}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>{status || 'Generating summary...'}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        )}

        {summary && (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <div
              dangerouslySetInnerHTML={{
                __html: summary
                  .replace(/^## /gm, '<h2>')
                  .replace(/\n## /g, '</p><h2>')
                  .replace(/<h2>([^<]+)/g, '<h2 class="text-lg font-semibold mt-4 mb-2">$1</h2><p>')
                  .replace(/\n- /g, '</p><li>')
                  .replace(/<li>([^<]+)/g, '<li class="ml-4">$1</li>')
                  .replace(/\n\n/g, '</p><p>')
                  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                  .replace(/"([^"]+)"/g, '<q class="italic">"$1"</q>'),
              }}
            />
          </div>
        )}

        {!summary && !isLoading && !error && (
          <p className="text-muted-foreground">
            Click &quot;Generate Summary&quot; to get an AI-powered analysis of your document including
            main ideas, key points, and notable quotations.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
