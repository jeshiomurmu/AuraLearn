

export interface SM2Card {
  easeFactor: number    
  intervalDays: number  
  repetitions: number   
}

export interface SM2Result {
  easeFactor: number
  intervalDays: number
  repetitions: number
  nextReviewAt: Date
}

export function calculateSM2(card: SM2Card, quality: number): SM2Result {
  let { easeFactor, intervalDays, repetitions } = card

  
  const q = Math.max(0, Math.min(5, quality))

  if (q >= 3) {
    
    if (repetitions === 0) {
      intervalDays = 1
    } else if (repetitions === 1) {
      intervalDays = 6
    } else {
      intervalDays = Math.round(intervalDays * easeFactor)
    }
    repetitions++
  } else {
    
    repetitions = 0
    intervalDays = 1
  }

  
  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  if (easeFactor < 1.3) easeFactor = 1.3

  const nextReviewAt = new Date()
  nextReviewAt.setDate(nextReviewAt.getDate() + intervalDays)

  return {
    easeFactor,
    intervalDays,
    repetitions,
    nextReviewAt,
  }
}
