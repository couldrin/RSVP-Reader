'use client'

import { useEffect, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { WordDisplay } from './WordDisplay'
import { ReaderControls } from './ReaderControls'
import { SpeedControl } from './SpeedControl'
import { ProgressBar } from './ProgressBar'
import { useRSVP } from '@/hooks/useRSVP'
import { useReaderStore } from '@/stores/reader-store'

export function RSVPReader() {
  const { currentWord, toggle, restart, totalWords } = useRSVP()
  const { wpm, setWpm, previousWord, nextWord, setFontSize, fontSize } = useReaderStore()

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault()
          toggle()
          break
        case 'ArrowLeft':
          e.preventDefault()
          previousWord()
          break
        case 'ArrowRight':
          e.preventDefault()
          nextWord()
          break
        case 'ArrowUp':
          e.preventDefault()
          setWpm(Math.min(1000, wpm + 50))
          break
        case 'ArrowDown':
          e.preventDefault()
          setWpm(Math.max(100, wpm - 50))
          break
        case 'KeyR':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault()
            restart()
          }
          break
        case 'Equal':
        case 'NumpadAdd':
          e.preventDefault()
          setFontSize(Math.min(96, fontSize + 4))
          break
        case 'Minus':
        case 'NumpadSubtract':
          e.preventDefault()
          setFontSize(Math.max(24, fontSize - 4))
          break
      }
    },
    [toggle, previousWord, nextWord, wpm, setWpm, restart, fontSize, setFontSize]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (totalWords === 0) {
    return null
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <CardContent className="py-12">
          <WordDisplay word={currentWord} />
        </CardContent>
      </Card>

      <ProgressBar />

      <ReaderControls />

      <Card>
        <CardContent className="py-4">
          <SpeedControl />
        </CardContent>
      </Card>

      <div className="text-center text-xs text-muted-foreground">
        <p>
          <strong>Keyboard shortcuts:</strong> Space = Play/Pause | ←/→ = Previous/Next word |
          ↑/↓ = Speed | R = Restart | +/- = Font size
        </p>
      </div>
    </div>
  )
}
