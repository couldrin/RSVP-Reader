'use client'

import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { Clock, FileText, Trash2, Play, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useReaderStore, ReadingSession } from '@/stores/reader-store'

function formatTimeAgo(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
}

function formatProgress(currentIndex: number, wordCount: number): string {
  const percent = Math.round((currentIndex / wordCount) * 100)
  return `${percent}% (${currentIndex.toLocaleString()} / ${wordCount.toLocaleString()} words)`
}

export default function HistoryPage() {
  const router = useRouter()
  const { history, removeFromHistory, clearHistory, loadFromHistory } = useReaderStore()

  const handleResume = (session: ReadingSession) => {
    loadFromHistory(session.id)
    router.push('/')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reading History</h1>
          <p className="text-muted-foreground">
            Resume where you left off or clear your history
          </p>
        </div>
        {history.length > 0 && (
          <Button variant="outline" onClick={clearHistory}>
            <Trash2 className="mr-2 h-4 w-4" />
            Clear All
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">No reading history yet</p>
            <p className="text-muted-foreground">
              Upload a document to start reading
            </p>
            <Button className="mt-4" onClick={() => router.push('/')}>
              Start Reading
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {history.map((session) => (
            <Card key={session.id} className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <CardTitle className="text-lg">{session.title}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3" />
                        {formatTimeAgo(session.lastRead)}
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFromHistory(session.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-1 text-sm">
                    <p className="text-muted-foreground">
                      Progress: {formatProgress(session.currentIndex, session.wordCount)}
                    </p>
                    <p className="text-muted-foreground">
                      Reading speed: {session.wpm} WPM
                    </p>
                  </div>
                  <Button onClick={() => handleResume(session)}>
                    <Play className="mr-2 h-4 w-4" />
                    Resume
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
