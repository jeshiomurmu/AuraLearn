import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL } from '@/lib/ai/gemini'
import { getAuthedContext } from '@/lib/auth/get-user'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST(req: NextRequest) {
  
  const ctx = await getAuthedContext()
  const userId = ctx?.userId

  try {
    const { concept, depth = 'normal' } = await req.json()

    const model = genAI.getGenerativeModel({ model: AI_MODEL })

    const prompt = `Explain the concept of "${concept}" at a ${depth} level of depth.
    - If depth is 'eli5', use extremely simple language and analogies for a child.
    - If 'normal', use standard academic language.
    - If 'advanced', provide technical depth and nuanced details.
    - If 'expert', provide a PhD-level theoretical analysis.

    Format the output using Markdown and LaTeX for any mathematical notations.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()

    
    if (userId) {
      try {
        await addXP(userId, 20, 'concept_explanation')
        await updateStreak(userId)
      } catch (e) {
        console.warn('Gamification tracking failed:', e)
      }
    }

    return NextResponse.json({ data: { text } })
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to explain concept' }, { status: 500 })
  }
}