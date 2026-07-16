import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL, SYSTEM_PROMPTS } from '@/lib/ai/gemini'
import { getAuthedContext } from '@/lib/auth/get-user'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  const userId = ctx?.userId

  try {
    const { essay, rubric } = await req.json()

    const model = genAI.getGenerativeModel({
      model: AI_MODEL,
      systemInstruction: SYSTEM_PROMPTS.essay
    })

    const prompt = `Analyze the following essay based on this rubric:
    Rubric: ${JSON.stringify(rubric)}
    Essay: ${essay}

    Provide:
    1. A clear evaluation of the thesis and argument strength.
    2. Analysis of evidence quality and integration.
    3. Feedback on paragraph structure.
    4. A specific, actionable improvement priority list (max 5 items).
    5. A final encouraging note.

    Format the response in Markdown.`

    const result = await model.generateContent(prompt)
    const feedback = result.response.text()

    if (userId) {
      try {
        await addXP(userId, 150, 'essay_review')
        await updateStreak(userId)
      } catch (e) {
        console.warn('Gamification tracking failed:', e)
      }
    }

    return NextResponse.json({ data: { feedback } })
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to analyze essay' }, { status: 500 })
  }
}