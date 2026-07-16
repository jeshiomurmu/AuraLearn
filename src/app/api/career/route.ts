import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL } from '@/lib/ai/gemini'
import { getAuthedContext } from '@/lib/auth/get-user'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, supabase } = ctx

  try {
    const { currentLevel, targetRole, interests } = await req.json()

    const model = genAI.getGenerativeModel({ model: AI_MODEL })

    const prompt = `Generate a comprehensive career GPS roadmap from ${currentLevel} to ${targetRole}.
    Interests: ${interests.join(', ')}

    Return ONLY a JSON object:
    {
      "roadmap": [
        { "stage": "Step 1: Education", "milestones": ["Degree in X", "Certification Y"], "duration": "4 years" },
        { "stage": "Step 2: Experience", "milestones": ["Internship at Z", "Project A"], "duration": "1 year" },
        { "stage": "Step 3: Entry Level", "milestones": ["Junior Role", "Specialization"], "duration": "2 years" }
      ],
      "topSkillsToAcquire": ["Skill A", "Skill B"],
      "predictedPath": "Detailed description of the most likely successful path"
    }`

    const result = await model.generateContent(prompt)
    const data = JSON.parse(result.response.text().replace(/```json\n?|L\n?|```/g, ''))

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: 'Career GPS failed' }, { status: 500 })
  }
}