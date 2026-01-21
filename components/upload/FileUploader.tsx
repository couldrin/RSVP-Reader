'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface FileUploaderProps {
  onFileSelect: (file: File) => void
  isLoading?: boolean
  error?: string | null
}

export function FileUploader({ onFileSelect, isLoading, error }: FileUploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0])
      }
    },
    [onFileSelect]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/epub+zip': ['.epub'],
      'text/html': ['.html', '.htm'],
    },
    maxFiles: 1,
    disabled: isLoading,
  })

  return (
    <Card
      {...getRootProps()}
      className={cn(
        'cursor-pointer border-2 border-dashed transition-colors duration-200',
        isDragActive && 'border-primary bg-primary/5',
        isLoading && 'cursor-not-allowed opacity-50',
        error && 'border-destructive'
      )}
    >
      <CardContent className="flex flex-col items-center justify-center py-12">
        <input {...getInputProps()} />

        {isLoading ? (
          <>
            <Loader2 className="mb-4 h-12 w-12 animate-spin text-muted-foreground" />
            <p className="text-lg font-medium">Processing file...</p>
          </>
        ) : (
          <>
            <div
              className={cn(
                'mb-4 rounded-full p-4 transition-colors',
                isDragActive ? 'bg-primary/10' : 'bg-muted'
              )}
            >
              {isDragActive ? (
                <FileText className="h-8 w-8 text-primary" />
              ) : (
                <Upload className="h-8 w-8 text-muted-foreground" />
              )}
            </div>

            <p className="mb-2 text-lg font-medium">
              {isDragActive ? 'Drop your file here' : 'Drag & drop a file here'}
            </p>

            <p className="mb-4 text-sm text-muted-foreground">
              or click to browse
            </p>

            <p className="text-xs text-muted-foreground">
              Supports TXT, PDF, DOCX, EPUB, and HTML
            </p>
          </>
        )}

        {error && (
          <p className="mt-4 text-sm text-destructive">{error}</p>
        )}
      </CardContent>
    </Card>
  )
}
