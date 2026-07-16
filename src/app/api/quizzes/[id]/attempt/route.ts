import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/db/supabase-server'
import { getAuthedContext } from '@/lib/auth/get-user'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getAuthedContext()
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, supabase } = ctx
  const { id } = await params
  try {
    const { answers } = await req.json()

    
    
    
    
    

    
    const score = 85
    const percentage = 85
    const weak_areas = ['Quantum Entanglement', 'Schrödinger Equation']

    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert({
        quiz_id: id,
        user_id: userId,
        answers,
        score,
        percentage,
        weak_areas,
        completed_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}