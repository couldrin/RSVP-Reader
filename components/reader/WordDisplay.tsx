'use client'

import { useMemo } from 'react'
import { useReaderStore } from '@/stores/reader-store'

interface WordDisplayProps {
  word: string
}

// Calculate the Optimal Recognition Point (ORP) for a word
// This is typically around 30% into the word, focusing on where the eye naturally lands
function calculateORP(word: string): number {
  const length = word.length
  if (length <= 1) return 0
  if (length <= 5) return Math.floor(length / 2) - 1
  if (length <= 9) return Math.floor(length / 3)
  if (length <= 13) return Math.floor(length / 4) + 1
  return Math.floor(length / 4) + 2
}

export function WordDisplay({ word }: WordDisplayProps) {
  const { fontSize } = useReaderStore()

  const { before, orp, after } = useMemo(() => {
    if (!word) return { before: '', orp: '', after: '' }

    const orpIndex = calculateORP(word)
    return {
      before: word.slice(0, orpIndex),
      orp: word[orpIndex] || '',
      after: word.slice(orpIndex + 1),
    }
  }, [word])

  if (!word) {
    return (
      <div
        className="flex items-center justify-center font-mono"
        style={{ fontSize: `${fontSize}px`, minHeight: `${fontSize * 1.5}px` }}
      >
        <span className="text-muted-foreground">Ready to start</span>
      </div>
    )
  }

  return (
    <div
      className="relative flex items-center justify-center font-mono"
      style={{ fontSize: `${fontSize}px`, minHeight: `${fontSize * 1.5}px` }}
    >
      {/* ORP indicator line */}
      <div className="absolute left-1/2 top-0 h-2 w-0.5 -translate-x-1/2 bg-primary/30" />
      <div className="absolute bottom-0 left-1/2 h-2 w-0.5 -translate-x-1/2 bg-primary/30" />

      {/* Word with ORP highlighting */}
      <div className="flex items-baseline">
        <span className="text-right" style={{ minWidth: '45%', textAlign: 'right' }}>
          {before}
        </span>
        <span className="text-primary font-bold">{orp}</span>
        <span className="text-left" style={{ minWidth: '45%', textAlign: 'left' }}>
          {after}
        </span>
      </div>
    </div>
  )
}
