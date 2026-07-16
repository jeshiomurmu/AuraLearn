import { NextRequest, NextResponse } from 'next/server'
import { genAI, AI_MODEL } from '@/lib/ai/gemini'
import { getAuthedContext } from '@/lib/auth/get-user'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  const userId = ctx?.userId

  try {
    const { goal, deadline, subjects } = await req.json()

    
    let profile = null
    let knowledge = null
    if (userId) {
      const { userId: uid, supabase } = ctx
      const { data } = await supabase
        .from('learning_profiles')
        .select('*')
        .eq('user_id', uid)
        .single()
      profile = data

      const { data: knowledgeData } = await supabase
        .from('knowledge_nodes')
        .select('label, status')
        .eq('user_id', uid)
      knowledge = knowledgeData
    }

    const model = genAI.getGenerativeModel({ model: AI_MODEL })

    const prompt = `Create a highly personalized, adaptive study plan for a student.

    USER PROFILE:
    - Learning Speed: ${profile?.learning_speed || '1.0'}x (1.0 is average)
    - Preferred Style: ${profile?.preferred_learning_style || 'unknown'}
    - Current Knowledge Base: ${knowledge ? JSON.stringify(knowledge) : 'No prior data'}

    GOAL: ${goal}
    DEADLINE: ${deadline}
    SUBJECTS: ${subjects.join(', ')}

    The plan must perform a GAP ANALYSIS: identify what the user already knows and focus on the missing pieces.

    The plan should be structured as a JSON object:
    {
      "plan_title": "Title of the plan",
      "gap_analysis": "Brief summary of what the student is missing",
      "estimated_hours_total": number,
      "daily_schedule": [
        {
          "day": 1,
          "focus": "Core Theme of the day",
          "tasks": [
            {
              "subject": "Subject Name",
              "task": "Specific action (e.g., 'Watch X video', 'Solve Y problems')",
              "duration": "30 mins",
              "priority": "high",
              "pedagogy": "Suggested approach (e.g., 'Feynman technique', 'Socratic questioning')"
            }
          ]
        }
      ],
      "milestones": [
        { "date": "ISO Date", "goal": "Milestone goal", "verification": "How to verify mastery" }
      ],
      "resource_suggestions": ["Suggested free resources or types of content to search for"]
    }

    Ensure the plan is realistic, adjusts for the user's learning speed, and uses their preferred learning style in the task descriptions.`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()
    const jsonString = responseText.replace(/```json\n?|```/g, '').trim()
    const plan = JSON.parse(jsonString)

    if (userId) {
      try {
        await addXP(userId, 150, 'advanced_study_plan_gen')
        await updateStreak(userId)
      } catch (e) {
        console.warn('Gamification tracking failed:', e)
      }
    }

    return NextResponse.json({ data: plan })
  } catch (error: any) {
    console.error('Study plan error:', error)
    return NextResponse.json({ error: 'Failed to generate study plan' }, { status: 500 })
  }
}