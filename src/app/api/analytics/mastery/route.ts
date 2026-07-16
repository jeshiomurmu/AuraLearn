import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/db/supabase-server'
import { getAuthedContext } from '@/lib/auth/get-user'

export async function GET(req: NextRequest) {
  const ctx = await getAuthedContext()
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, supabase } = ctx
  const { data, error } = await supabase
    .from('concept_mastery')
    .select('topic_id, mastery_level')
    .eq('user_id', userId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}