import { createServerClientHelper } from '@/lib/db/supabase-server'

export const XP_PER_LEVEL = 1000

export async function addXP(userId: string, amount: number, activityType: string, referenceId?: string) {
  const supabase = await createServerClientHelper()

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('xp_points, level')
    .eq('id', userId)
    .single()

  if (profileError) throw profileError

  const newXP = (profile?.xp_points || 0) + amount
  const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1

  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      xp_points: newXP,
      level: newLevel,
    })
    .eq('id', userId)

  if (updateError) throw updateError

  const { error: sessionError } = await supabase
    .from('study_sessions')
    .insert({
      user_id: userId,
      activity_type: activityType,
      xp_earned: amount,
      reference_id: referenceId,
      started_at: new Date().toISOString(),
      ended_at: new Date().toISOString(),
    })

  if (sessionError) console.error('Failed to log session:', sessionError)

  return { newXP, newLevel }
}

export async function updateStreak(userId: string) {
  const supabase = await createServerClientHelper()
  const today = new Date().toISOString().split('T')[0]

  const { data: profile } = await supabase
    .from('profiles')
    .select('last_study_date, study_streak')
    .eq('id', userId)
    .single()

  if (!profile) return

  if (profile.last_study_date === today) return

  const lastDate = profile.last_study_date ? new Date(profile.last_study_date) : null
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)

  const isConsecutive = lastDate && lastDate.toDateString() === yesterday.toDateString()
  const newStreak = isConsecutive ? profile.study_streak + 1 : 1

  await supabase
    .from('profiles')
    .update({
      study_streak: newStreak,
      last_study_date: today,
    })
    .eq('id', userId)
}
