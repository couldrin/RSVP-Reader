import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ReadingSession {
  id: string
  title: string
  wordCount: number
  currentIndex: number
  lastRead: number
  wpm: number
}

interface ReaderState {
  // Current document state
  words: string[]
  title: string
  currentIndex: number
  isPlaying: boolean

  // Settings
  wpm: number
  fontSize: number

  // History
  history: ReadingSession[]

  // Actions
  setWords: (words: string[], title: string) => void
  setCurrentIndex: (index: number) => void
  setIsPlaying: (playing: boolean) => void
  setWpm: (wpm: number) => void
  setFontSize: (size: number) => void
  nextWord: () => void
  previousWord: () => void
  reset: () => void

  // History actions
  saveToHistory: () => void
  loadFromHistory: (sessionId: string) => void
  removeFromHistory: (sessionId: string) => void
  clearHistory: () => void
}

export const useReaderStore = create<ReaderState>()(
  persist(
    (set, get) => ({
      // Initial state
      words: [],
      title: '',
      currentIndex: 0,
      isPlaying: false,
      wpm: 300,
      fontSize: 48,
      history: [],

      // Actions
      setWords: (words, title) => set({ words, title, currentIndex: 0, isPlaying: false }),

      setCurrentIndex: (index) => set({ currentIndex: Math.max(0, Math.min(index, get().words.length - 1)) }),

      setIsPlaying: (isPlaying) => set({ isPlaying }),

      setWpm: (wpm) => set({ wpm: Math.max(100, Math.min(1000, wpm)) }),

      setFontSize: (fontSize) => set({ fontSize: Math.max(24, Math.min(96, fontSize)) }),

      nextWord: () => {
        const { currentIndex, words, isPlaying } = get()
        if (currentIndex < words.length - 1) {
          set({ currentIndex: currentIndex + 1 })
        } else {
          set({ isPlaying: false })
        }
      },

      previousWord: () => {
        const { currentIndex } = get()
        if (currentIndex > 0) {
          set({ currentIndex: currentIndex - 1 })
        }
      },

      reset: () => set({ currentIndex: 0, isPlaying: false }),

      saveToHistory: () => {
        const { words, title, currentIndex, wpm, history } = get()
        if (words.length === 0 || !title) return

        const existingIndex = history.findIndex(
          (session) => session.title === title && session.wordCount === words.length
        )

        const session: ReadingSession = {
          id: existingIndex >= 0 ? history[existingIndex].id : crypto.randomUUID(),
          title,
          wordCount: words.length,
          currentIndex,
          lastRead: Date.now(),
          wpm,
        }

        let newHistory: ReadingSession[]
        if (existingIndex >= 0) {
          newHistory = [...history]
          newHistory[existingIndex] = session
        } else {
          newHistory = [session, ...history].slice(0, 20) // Keep only 20 most recent
        }

        set({ history: newHistory })
      },

      loadFromHistory: (sessionId) => {
        const { history } = get()
        const session = history.find((s) => s.id === sessionId)
        if (session) {
          set({
            currentIndex: session.currentIndex,
            wpm: session.wpm,
          })
        }
      },

      removeFromHistory: (sessionId) => {
        const { history } = get()
        set({ history: history.filter((s) => s.id !== sessionId) })
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'rsvp-reader-storage',
      partialize: (state) => ({
        wpm: state.wpm,
        fontSize: state.fontSize,
        history: state.history,
      }),
    }
  )
)
