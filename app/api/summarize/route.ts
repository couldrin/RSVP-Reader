import { NextRequest } from 'next/server'
import OpenAI from 'openai'

export const runtime = 'nodejs'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const CHUNK_SIZE = 8000 // Characters per chunk

function chunkText(text: string): string[] {
  const chunks: string[] = []
  let currentChunk = ''

  const sentences = text.split(/(?<=[.!?])\s+/)

  for (const sentence of sentences) {
    if (currentChunk.length + sentence.length > CHUNK_SIZE) {
      if (currentChunk) {
        chunks.push(currentChunk.trim())
      }
      currentChunk = sentence
    } else {
      currentChunk += ' ' + sentence
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim())
  }

  return chunks
}

async function summarizeChunk(chunk: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: `You are a summarization assistant. Summarize the following text, preserving key information, main ideas, and notable quotes. Be concise but comprehensive.`,
      },
      {
        role: 'user',
        content: chunk,
      },
    ],
    max_tokens: 1000,
  })

  return response.choices[0]?.message?.content || ''
}

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json()

    if (!text || typeof text !== 'string') {
      return new Response(JSON.stringify({ error: 'No text provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (!process.env.OPENAI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // For streaming response
    const encoder = new TextEncoder()

    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Chunk the text if it's too long
          const chunks = chunkText(text)

          let combinedSummary = ''

          if (chunks.length > 1) {
            // Summarize each chunk first
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ status: 'Processing document in ${chunks.length} parts...' })}\n\n`
              )
            )

            for (let i = 0; i < chunks.length; i++) {
              const chunkSummary = await summarizeChunk(chunks[i])
              combinedSummary += chunkSummary + '\n\n'
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ status: `Processed part ${i + 1}/${chunks.length}` })}\n\n`
                )
              )
            }
          } else {
            combinedSummary = text
          }

          // Final structured summary with streaming
          const response = await openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: [
              {
                role: 'system',
                content: `You are an expert summarization assistant. Analyze the provided text and generate a structured summary with these exact sections:

## Main Ideas
Provide 2-4 bullet points covering the central themes and arguments.

## Key Points
List 4-8 important details, facts, or supporting arguments.

## Key Quotations
Extract 2-4 significant direct quotes from the text (if available). Use exact wording and quotation marks.

Be concise but thorough. Use markdown formatting.`,
              },
              {
                role: 'user',
                content: combinedSummary,
              },
            ],
            stream: true,
            max_tokens: 2000,
          })

          for await (const chunk of response) {
            const content = chunk.choices[0]?.delta?.content || ''
            if (content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
              )
            }
          }

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`))
          controller.close()
        } catch (error) {
          console.error('Summarization error:', error)
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: 'Failed to generate summary' })}\n\n`
            )
          )
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    console.error('API error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
