import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, History } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeToggle'
import './globals.css'

export const metadata: Metadata = {
  title: 'RSVP Reader - Speed Reading App',
  description:
    'A Rapid Serial Visual Presentation (RSVP) reader with AI-powered summaries. Read faster and understand more.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark')
                } else {
                  document.documentElement.classList.remove('dark')
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <div className="min-h-screen bg-background">
          <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-14 items-center justify-between px-4">
              <Link href="/" className="flex items-center gap-2 font-semibold">
                <BookOpen className="h-5 w-5" />
                <span>RSVP Reader</span>
              </Link>

              <nav className="flex items-center gap-2">
                <Link
                  href="/history"
                  className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <History className="h-4 w-4" />
                  History
                </Link>
                <ThemeToggle />
              </nav>
            </div>
          </header>

          <main className="container mx-auto px-4 py-8">{children}</main>

          <footer className="border-t py-6 text-center text-sm text-muted-foreground">
            <p>RSVP Reader - Speed reading with AI-powered insights</p>
          </footer>
        </div>
      </body>
    </html>
  )
}
