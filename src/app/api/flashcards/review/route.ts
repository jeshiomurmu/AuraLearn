import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/db/supabase-server'
import { getAuthedContext } from '@/lib/auth/get-user'
import { calculateSM2 } from '@/lib/ai/sm2'

export async function POST(req: NextRequest) {
  const ctx = await getAuthedContext()
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, supabase } = ctx

  try {
    const { cardId, quality } = await req.json()

    const { data: card, error: fetchError } = await supabase
      .from('flashcards')
      .select('*')
      .eq('id', cardId)
      .eq('user_id', userId)
      .single()

    if (fetchError || !card) throw new Error('Card not found')

    const sm2Card = {
      easeFactor: card.ease_factor,
      intervalDays: card.interval_days,
      repetitions: card.repetitions,
    }

    const result = calculateSM2(sm2Card, quality)

    const { error: updateError } = await supabase
      .from('flashcards')
      .update({
        ease_factor: result.easeFactor,
        interval_days: result.intervalDays,
        repetitions: result.repetitions,
        next_review_at: result.nextReviewAt.toISOString(),
        last_reviewed_at: new Date().toISOString(),
        last_quality: quality,
      })
      .eq('id', cardId)

    if (updateError) throw updateError

    return NextResponse.json({ success: true, nextReviewAt: result.nextReviewAt })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}