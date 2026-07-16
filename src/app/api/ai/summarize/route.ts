import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL } from '@/lib/ai/gemini'
import { getAuthedContext } from '@/lib/auth/get-user'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  const userId = ctx?.userId

  try {
    const { text } = await req.json()

    const model = genAI.getGenerativeModel({ model: AI_MODEL })

    const prompt = `Provide a concise and structured summary of the following text.
    Identify the main thesis, key arguments, and essential conclusions.

    Text: ${text}

    Return the summary in Markdown format.`

    const result = await model.generateContent(prompt)
    const summary = result.response.text()

    if (userId) {
      try {
        await addXP(userId, 30, 'summarization')
        await updateStreak(userId)
      } catch (e) {
        console.warn('Gamification tracking failed:', e)
      }
    }

    return NextResponse.json({ data: { summary } })
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to summarize text' }, { status: 500 })
  }
}