import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/db/supabase-server'
import { getAuthedContext } from '@/lib/auth/get-user'
import { genAI, AI_MODEL, SYSTEM_PROMPTS } from '@/lib/ai/gemini'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, supabase } = ctx

  try {
    const { submissionId, rubric } = await req.json()

    const { data: submission, error: fetchError } = await supabase
      .from('submissions')
      .select('*, assignments(description, max_points)')
      .eq('id', submissionId)
      .single()

    if (fetchError || !submission) throw new Error('Submission not found')

    const model = genAI.getGenerativeModel({
      model: AI_MODEL,
      systemInstruction: SYSTEM_PROMPTS.teacher,
    })

    const prompt = `Grade this submission based on the provided rubric.
    Assignment Description: ${submission.assignments.description}
    Max Points: ${submission.assignments.max_points}
    Rubric: ${JSON.stringify(rubric)}
    Student Submission: ${submission.content}

    Provide a preliminary grade (numeric) and a detailed explanation.`

    const result = await model.generateContent(prompt)
    const response = result.response.text()

    
    const suggestedGrade = 85 

    const { error: updateError } = await supabase
      .from('submissions')
      .update({
        ai_preliminary_feedback: response,
        ai_grade_suggestion: suggestedGrade,
      })
      .eq('id', submissionId)

    if (updateError) throw updateError

    return NextResponse.json({ success: true, grade: suggestedGrade, feedback: response })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}