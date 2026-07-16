import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL } from '@/lib/ai/gemini'
import { getAuthedContext } from '@/lib/auth/get-user'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  const userId = ctx?.userId

  try {
    const { problem } = await req.json()

    const model = genAI.getGenerativeModel({ model: AI_MODEL })

    const prompt = `Solve the following problem step-by-step.
    Problem: ${problem}

    Strict requirements:
    1. Show EVERY step of the mathematical or logical working.
    2. Explain the reasoning for each step.
    3. Use LaTeX for all equations ($...$ for inline, $$...$$ for block).
    4. Provide a clear final answer at the end.

    Format the response in Markdown.`

    const result = await model.generateContent(prompt)
    const solution = result.response.text()

    if (userId) {
      try {
        await addXP(userId, 80, 'problem_solved')
        await updateStreak(userId)
      } catch (e) {
        console.warn('Gamification tracking failed:', e)
      }
    }

    return NextResponse.json({ data: { solution } })
  } catch (error: any) {
    return NextResponse.json({ error: 'Problem solving failed' }, { status: 500 })
  }
}