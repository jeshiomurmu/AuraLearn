import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL } from '@/lib/ai/gemini'
import { getAuthedContext } from '@/lib/auth/get-user'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, supabase } = ctx

  try {
    const { profile } = await req.json() 

    const model = genAI.getGenerativeModel({ model: AI_MODEL })

    const prompt = `Based on the following student profile, find and recommend the best scholarships and universities.
    Profile: ${JSON.stringify(profile)}

    Return ONLY a JSON object with:
    {
      "recommendations": [
        { "name": "Scholarship Name", "amount": "Amount", "deadline": "Date", "matchProbability": 0.95, "reason": "Why this matches" }
      ],
      "universitySuggestions": [
        { "name": "University Name", "fitScore": 0.88, "reason": "Why this fits" }
      ]
    }`

    const result = await model.generateContent(prompt)
    const data = JSON.parse(result.response.text().replace(/```json\n?|L\n?|```/g, ''))

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: 'Scholarship hunter failed' }, { status: 500 })
  }
}