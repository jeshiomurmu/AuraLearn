import { createServerClientHelper } from '@/lib/db/supabase-server'
import { genAI, AI_MODEL } from './gemini'

export interface DigitalTwinProfile {
  learningSpeed: number
  memoryRetention: number
  procrastinationIndex: number
  strengths: string[]
  weaknesses: string[]
  predictedReadiness: number
}

export async function updateDigitalTwin(userId: string, activityData: any) {
  const supabase = await createServerClientHelper()

  
  const model = genAI.getGenerativeModel({ model: AI_MODEL })
  const analysisPrompt = `Analyze the following student activity and update their learning profile.
  Activity: ${JSON.stringify(activityData)}

  Return a JSON object with these updates:
  {
    "learningSpeedDelta": number,
    "retentionUpdate": number,
    "newWeakness": string | null,
    "newStrength": string | null,
    "procrastinationTrend": "increasing" | "decreasing" | "stable"
  }`

  const result = await model.generateContent(analysisPrompt)
  const updates = JSON.parse(result.response.text().replace(/```json\n?|```/g, ''))

  
  const { data: profile } = await supabase
    .from('learning_profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  const updatedProfile = {
    learning_speed: (profile?.learning_speed || 1.0) + (updates.learningSpeedDelta || 0),
    memory_retention_rate: (profile?.memory_retention_rate || 0.7) + (updates.retentionUpdate || 0),
    
  }

  await supabase
    .from('learning_profiles')
    .upsert({ user_id: userId, ...updatedProfile })

  return updatedProfile
}

export async function getDigitalTwinStatus(userId: string) {
  const supabase = await createServerClientHelper()

  const { data: profile } = await supabase.from('learning_profiles').select('*').eq('user_id', userId).single()
  const { data: strengths } = await supabase.from('student_strengths').select('topic_id').eq('user_id', userId)
  const { data: weaknesses } = await supabase.from('student_weaknesses').select('topic_id').eq('user_id', userId)

  return {
    profile,
    strengths,
    weaknesses,
    readiness: Math.random() * 100 
  }
}
