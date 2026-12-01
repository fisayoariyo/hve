export const dynamic = 'force-dynamic'

import { auth } from '@/auth'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { messages } = await request.json()
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Messages array required' }, { status: 400 })
    }

    const systemPrompt = {
      role: 'system',
      content: 'You are Jenny, an AI assistant for Nectrr Hive, a music community platform for African artistes. Help artistes with: community management, release announcements, marketing copy, fan engagement ideas, event planning, and content strategy. Be friendly, creative, and knowledgeable about the African music industry. Keep responses concise and actionable.',
    }

    const response = await fetch('https://apps.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-5.4-mini',
        messages: [systemPrompt, ...messages.map((m: any) => ({ role: m?.role ?? 'user', content: m?.content ?? '' }))],
        stream: true,
        max_tokens: 1500,
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('LLM API error:', errText)
      return NextResponse.json({ error: 'LLM API request failed' }, { status: 500 })
    }

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response?.body?.getReader()
        const decoder = new TextDecoder()
        const encoder = new TextEncoder()
        try {
          while (reader) {
            const { done, value } = await reader.read()
            if (done) break
            const chunk = decoder.decode(value)
            controller.enqueue(encoder.encode(chunk))
          }
        } catch (error) {
          console.error('Stream error:', error)
          controller.error(error)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error: any) {
    console.error('Jenny API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
