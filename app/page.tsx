'use client'

import { useCallback } from 'react'
import { FileUploader } from '@/components/upload/FileUploader'
import { RSVPReader } from '@/components/reader/RSVPReader'
import { SummaryPanel } from '@/components/summary/SummaryPanel'
import { useFileParser } from '@/hooks/useFileParser'
import { useReaderStore } from '@/stores/reader-store'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BookOpen, Sparkles, Upload, Zap } from 'lucide-react'

export default function Home() {
  const { words, title, reset } = useReaderStore()
  const { isLoading, error, parseAndLoad, clearError } = useFileParser()

  const handleFileSelect = useCallback(
    async (file: File) => {
      clearError()
      await parseAndLoad(file)
    },
    [parseAndLoad, clearError]
  )

  const handleNewDocument = useCallback(() => {
    reset()
    useReaderStore.getState().setWords([], '')
  }, [reset])

  // Show reader if we have a document loaded
  if (words.length > 0) {
    return (
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-muted-foreground">
              {words.length.toLocaleString()} words
            </p>
          </div>
          <Button variant="outline" onClick={handleNewDocument}>
            <Upload className="mr-2 h-4 w-4" />
            New Document
          </Button>
        </div>

        <Tabs defaultValue="reader">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reader" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Reader
            </TabsTrigger>
            <TabsTrigger value="summary" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              AI Summary
            </TabsTrigger>
          </TabsList>

          <TabsContent value="reader" className="mt-6">
            <RSVPReader />
          </TabsContent>

          <TabsContent value="summary" className="mt-6">
            <SummaryPanel />
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  // Show upload screen
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">RSVP Reader</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Read faster with Rapid Serial Visual Presentation
        </p>
      </div>

      <FileUploader
        onFileSelect={handleFileSelect}
        isLoading={isLoading}
        error={error}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <Zap className="mb-2 h-8 w-8 text-primary" />
            <CardTitle className="text-lg">Speed Reading</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Adjustable reading speed from 100 to 1000 words per minute with ORP
              (Optimal Recognition Point) highlighting.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <BookOpen className="mb-2 h-8 w-8 text-primary" />
            <CardTitle className="text-lg">Multiple Formats</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Support for TXT, PDF, DOCX, EPUB, and HTML files. Just drag and drop
              your document.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <Sparkles className="mb-2 h-8 w-8 text-primary" />
            <CardTitle className="text-lg">AI Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Get AI-powered summaries with main ideas, key points, and notable
              quotations.
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
