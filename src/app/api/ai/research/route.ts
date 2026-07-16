import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL, SYSTEM_PROMPTS } from '@/lib/ai/gemini'
import { getAuthedContext } from '@/lib/auth/get-user'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  const userId = ctx?.userId

  try {
    const { paperContent, query } = await req.json()

    const model = genAI.getGenerativeModel({
      model: AI_MODEL,
      systemInstruction: SYSTEM_PROMPTS.research
    })

    const prompt = `Analyze this academic paper content based on the query:
    Query: ${query}
    Content: ${paperContent}

    Provide a detailed research analysis focusing on methodology, findings, and limitations.
    Format the response in Markdown.`

    const result = await model.generateContent(prompt)
    const analysis = result.response.text()

    if (userId) {
      try {
        await addXP(userId, 200, 'research_analysis')
        await updateStreak(userId)
      } catch (e) {
        console.warn('Gamification tracking failed:', e)
      }
    }

    return NextResponse.json({ data: { analysis } })
  } catch (error: any) {
    return NextResponse.json({ error: 'Research analysis failed' }, { status: 500 })
  }
}