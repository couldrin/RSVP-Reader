'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useReaderStore } from '@/stores/reader-store'

export function useRSVP() {
  const {
    words,
    currentIndex,
    isPlaying,
    wpm,
    setCurrentIndex,
    setIsPlaying,
    nextWord,
    saveToHistory,
  } = useReaderStore()

  const animationRef = useRef<number | null>(null)
  const lastUpdateRef = useRef<number>(0)

  const msPerWord = (60 / wpm) * 1000

  const tick = useCallback(
    (timestamp: number) => {
      if (!lastUpdateRef.current) {
        lastUpdateRef.current = timestamp
      }

      const elapsed = timestamp - lastUpdateRef.current

      if (elapsed >= msPerWord) {
        const wordsToAdvance = Math.floor(elapsed / msPerWord)
        const newIndex = Math.min(currentIndex + wordsToAdvance, words.length - 1)

        if (newIndex >= words.length - 1) {
          setIsPlaying(false)
          setCurrentIndex(words.length - 1)
          saveToHistory()
          return
        }

        setCurrentIndex(newIndex)
        lastUpdateRef.current = timestamp - (elapsed % msPerWord)
      }

      animationRef.current = requestAnimationFrame(tick)
    },
    [currentIndex, msPerWord, words.length, setCurrentIndex, setIsPlaying, saveToHistory]
  )

  useEffect(() => {
    if (isPlaying && words.length > 0) {
      lastUpdateRef.current = 0
      animationRef.current = requestAnimationFrame(tick)
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = null
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isPlaying, words.length, tick])

  // Save to history periodically when playing
  useEffect(() => {
    if (isPlaying && currentIndex > 0 && currentIndex % 50 === 0) {
      saveToHistory()
    }
  }, [currentIndex, isPlaying, saveToHistory])

  const play = useCallback(() => {
    if (words.length > 0 && currentIndex < words.length - 1) {
      setIsPlaying(true)
    }
  }, [words.length, currentIndex, setIsPlaying])

  const pause = useCallback(() => {
    setIsPlaying(false)
    saveToHistory()
  }, [setIsPlaying, saveToHistory])

  const toggle = useCallback(() => {
    if (isPlaying) {
      pause()
    } else {
      play()
    }
  }, [isPlaying, play, pause])

  const restart = useCallback(() => {
    setIsPlaying(false)
    setCurrentIndex(0)
  }, [setIsPlaying, setCurrentIndex])

  const seekTo = useCallback(
    (index: number) => {
      setCurrentIndex(Math.max(0, Math.min(index, words.length - 1)))
    },
    [setCurrentIndex, words.length]
  )

  const seekByPercent = useCallback(
    (percent: number) => {
      const index = Math.floor((percent / 100) * words.length)
      seekTo(index)
    },
    [words.length, seekTo]
  )

  const currentWord = words[currentIndex] || ''
  const progress = words.length > 0 ? (currentIndex / (words.length - 1)) * 100 : 0
  const wordsRemaining = words.length - currentIndex - 1
  const timeRemaining = Math.ceil((wordsRemaining / wpm) * 60)

  return {
    currentWord,
    currentIndex,
    totalWords: words.length,
    progress,
    isPlaying,
    wordsRemaining,
    timeRemaining,
    play,
    pause,
    toggle,
    restart,
    seekTo,
    seekByPercent,
  }
}
