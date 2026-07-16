import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL } from '@/lib/ai/gemini'
import { buildEducationDirective } from '@/lib/education/levels'
import { getAuthedContext } from '@/lib/auth/get-user'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  const userId = ctx?.userId

  try {
    const { text, count = 5, subject, educationLevel } = await req.json()

    const model = genAI.getGenerativeModel({
      model: AI_MODEL,
      systemInstruction: buildEducationDirective(educationLevel),
    })

    const prompt = `Generate ${count} high-quality flashcards from the following content:
    Subject: ${subject}
    Content: ${text}

    Return ONLY a JSON array of objects with this structure:
    [
      { "front": "Question or term", "back": "Detailed answer or definition", "front_type": "text", "back_type": "text" }
    ]
    Ensure the "back" is comprehensive and pedagogical, with depth, vocabulary, and cognitive demand calibrated to the student level described in the system instructions.`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    
    const jsonString = responseText.replace(/```json\n?|```/g, '').trim()
    const flashcards = JSON.parse(jsonString)

    
    if (userId) {
      try {
        await addXP(userId, 50, 'flashcards_gen')
        await updateStreak(userId)
      } catch (e) {
        console.warn('Gamification tracking failed:', e)
      }
    }

    return NextResponse.json({ data: flashcards })
  } catch (error: any) {
    console.error('Flashcard generation error:', error)
    return NextResponse.json({ error: 'Failed to generate flashcards' }, { status: 500 })
  }
}