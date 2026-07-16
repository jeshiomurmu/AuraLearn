import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/db/supabase-server'
import { getAuthedContext } from '@/lib/auth/get-user'

export async function GET(req: NextRequest) {
  const ctx = await getAuthedContext()
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, supabase } = ctx

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 })

  const { data: sessions, error: sessionError } = await supabase
    .from('study_sessions')
    .select('activity_type, duration_minutes, xp_earned')
    .eq('user_id', userId)

  if (sessionError) return NextResponse.json({ error: sessionError.message }, { status: 500 })

  const totalMinutes = sessions.reduce((acc, s) => acc + (s.duration_minutes || 0), 0)
  const totalXP = sessions.reduce((acc, s) => acc + (s.xp_earned || 0), 0)

  return NextResponse.json({
    profile,
    stats: {
      totalMinutes,
      totalXP,
      sessionCount: sessions.length,
    }
  })
}