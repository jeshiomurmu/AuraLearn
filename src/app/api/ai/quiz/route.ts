import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL } from '@/lib/ai/gemini'
import { buildEducationDirective } from '@/lib/education/levels'
import { getAuthedContext } from '@/lib/auth/get-user'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  const userId = ctx?.userId

  try {
    const { content, type = 'multiple_choice', difficulty = 'medium', count = 5, educationLevel } = await req.json()

    const model = genAI.getGenerativeModel({
      model: AI_MODEL,
      systemInstruction: buildEducationDirective(educationLevel),
    })

    const prompt = `Generate a ${difficulty} difficulty quiz with ${count} ${type} questions based on this content:
    Content: ${content}

    Calibrate question difficulty, vocabulary, and cognitive demand (Bloom's tiers) to the student level described in the system instructions.

    Return ONLY a JSON object with the following structure:
    {
      "quiz": {
        "title": "Generated Quiz Title",
        "description": "Brief description of the quiz"
      },
      "questions": [
        {
          "question_text": "The question",
          "question_type": "${type}",
          "options": [
            { "id": "a", "text": "Option A", "is_correct": false },
            { "id": "b", "text": "Option B", "is_correct": true }
          ],
          "correct_answer": "b",
          "explanation": "Detailed explanation of why this is correct",
          "points": 1
        }
      ]
    }`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()
    const jsonString = responseText.replace(/```json\n?|```/g, '').trim()
    const quizData = JSON.parse(jsonString)

    if (userId) {
      try {
        await addXP(userId, 100, 'quiz_gen')
        await updateStreak(userId)
      } catch (e) {
        console.warn('Gamification tracking failed:', e)
      }
    }

    return NextResponse.json({ data: quizData })
  } catch (error: any) {
    console.error('Quiz generation error:', error)
    return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 })
  }
}