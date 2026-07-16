export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: 'student' | 'teacher' | 'admin'
  education_level: 'high_school' | 'undergraduate' | 'masters' | 'phd' | 'teacher' | 'other' | null
  subjects: string[]
  preferred_language: string
  subscription_tier: 'free' | 'pro' | 'team' | 'enterprise'
  stripe_customer_id: string | null
  onboarding_completed: boolean
  study_streak: number
  longest_streak: number
  last_study_date: string | null
  total_study_minutes: number
  xp_points: number
  level: number
  created_at: string
  updated_at: string
}

export interface UserPreference {
  id: string
  user_id: string
  ai_depth: 'eli5' | 'normal' | 'advanced' | 'expert'
  use_socratic_method: boolean
  daily_goal_minutes: number
  notifications_enabled: boolean
  pomodoro_work_minutes: number
  pomodoro_break_minutes: number
  accessibility_dyslexia: boolean
  accessibility_high_contrast: boolean
  show_confidence_scores: boolean
  updated_at: string
}

export interface Subject {
  id: string
  name: string
  slug: string
  category: string | null
  icon: string | null
  color: string | null
  description: string | null
  education_levels: string[]
  created_at: string
}

export interface Conversation {
  id: string
  user_id: string
  title: string
  subject_id: string | null
  topic_id: string | null
  mode: 'tutor' | 'socratic' | 'research' | 'essay' | 'code' | 'math'
  message_count: number
  is_archived: boolean
  is_pinned: boolean
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  content_type: 'text' | 'math' | 'code' | 'image' | 'mixed'
  attachments: any[]
  metadata: any
  is_bookmarked: boolean
  feedback: 'up' | 'down' | null
  created_at: string
}

export interface Document {
  id: string
  user_id: string
  title: string
  description: string | null
  file_url: string | null
  file_type: string | null
  file_size_bytes: number | null
  subject_id: string | null
  is_processed: boolean
  page_count: number | null
  word_count: number | null
  ai_summary: string | null
  key_concepts: string[]
  created_at: string
  updated_at: string
}

export interface FlashcardDeck {
  id: string
  user_id: string
  title: string
  description: string | null
  subject_id: string | null
  is_public: boolean
  card_count: number
  due_count: number
  cover_color: string
  source_document_id: string | null
  created_at: string
  updated_at: string
}

export interface Flashcard {
  id: string
  deck_id: string
  user_id: string
  front: string
  back: string
  front_type: 'text' | 'image' | 'math' | 'code'
  back_type: 'text' | 'image' | 'math' | 'code'
  hint: string | null
  tags: string[]
  ease_factor: number
  interval_days: number
  repetitions: number
  next_review_at: string
  last_reviewed_at: string | null
  last_quality: number | null
  created_at: string
}
