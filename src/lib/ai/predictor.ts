import { createServerClientHelper } from '@/lib/db/supabase-server'
import { genAI, AI_MODEL } from './gemini'

export async function predictExamScore(userId: string, examName: string) {
  const supabase = await createServerClientHelper()

  
  const { data: attempts, error: attemptError } = await supabase
    .from('quiz_attempts')
    .select('score, percentage, weak_areas')
    .eq('user_id', userId)

  if (attemptError || !attempts?.length) {
    return { error: 'Not enough data to predict score' }
  }

  
  const { data: mastery } = await supabase
    .from('concept_mastery')
    .select('topic_id, mastery_level')
    .eq('user_id', userId)

  
  const model = genAI.getGenerativeModel({ model: AI_MODEL })
  const prompt = `Based on the following student performance data, predict their score for an upcoming "${examName}" exam.

  Quiz Performance: ${JSON.stringify(attempts)}
  Concept Mastery: ${JSON.stringify(mastery)}

  Return ONLY a JSON object:
  {
    "predictedScore": number,
    "probabilityOfPassing": number,
    "weakChapters": ["Chapter 1", "Chapter 4"],
    "confidenceInterval": [number, number],
    "recommendation": "Specific advice to increase score"
  }`

  const result = await model.generateContent(prompt)
  const prediction = JSON.parse(result.response.text().replace(/```json\n?|```/g, ''))

  
  await supabase.from('performance_predictions').insert({
    user_id: userId,
    exam_name: examName,
    predicted_score: prediction.predictedScore,
    probability_of_passing: prediction.probabilityOfPassing,
    weak_chapters: prediction.weakChapters,
  })

  return prediction
}
