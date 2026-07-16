-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists vector;

-- ============================================================
-- PROFILES & USERS
-- ============================================================

create table profiles (
  id uuid references auth.users primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  role text check (role in ('student', 'teacher', 'admin')) default 'student',
  education_level text check (education_level in (
    'high_school', 'undergraduate', 'masters', 'phd', 'teacher', 'other'
  )),
  subjects text[],
  preferred_language text default 'en',
  subscription_tier text check (subscription_tier in (
    'free', 'pro', 'team', 'enterprise'
  )) default 'free',
  stripe_customer_id text,
  onboarding_completed boolean default false,
  study_streak integer default 0,
  longest_streak integer default 0,
  last_study_date date,
  total_study_minutes integer default 0,
  xp_points integer default 0,
  level integer default 1,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade unique,
  ai_depth text check (ai_depth in ('eli5', 'normal', 'advanced', 'expert')) default 'normal',
  use_socratic_method boolean default false,
  daily_goal_minutes integer default 60,
  notifications_enabled boolean default true,
  pomodoro_work_minutes integer default 25,
  pomodoro_break_minutes integer default 5,
  accessibility_dyslexia boolean default false,
  accessibility_high_contrast boolean default false,
  show_confidence_scores boolean default true,
  updated_at timestamptz default now()
);

-- ============================================================
-- SUBJECTS & TOPICS
-- ============================================================

create table subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  category text,
  icon text,
  color text,
  description text,
  education_levels text[],
  created_at timestamptz default now()
);

create table topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references subjects(id) on delete cascade,
  name text not null,
  description text,
  prerequisites uuid[],
  difficulty integer check (difficulty between 1 and 10) default 5,
  created_at timestamptz default now()
);

create table user_subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  subject_id uuid references subjects(id) on delete cascade,
  proficiency_level integer default 0,
  created_at timestamptz default now(),
  unique(user_id, subject_id)
);

-- ============================================================
-- AI CONVERSATIONS (Core feature)
-- ============================================================

create table conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text default 'New Conversation',
  subject_id uuid references subjects(id),
  topic_id uuid references topics(id),
  mode text check (mode in (
    'tutor', 'socratic', 'research', 'essay', 'code', 'math'
  )) default 'tutor',
  message_count integer default 0,
  is_archived boolean default false,
  is_pinned boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade,
  role text check (role in ('user', 'assistant', 'system')) not null,
  content text not null,
  content_type text check (content_type in (
    'text', 'math', 'code', 'image', 'mixed'
  )) default 'text',
  attachments jsonb default '[]',
  metadata jsonb default '{}',   -- { confidence: 0.95, sources: [], tokens: 500 }
  is_bookmarked boolean default false,
  feedback text check (feedback in ('up', 'down')),
  created_at timestamptz default now()
);

-- ============================================================
-- DOCUMENTS & RAG
-- ============================================================

create table documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  description text,
  file_url text,
  file_type text,
  file_size_bytes bigint,
  subject_id uuid references subjects(id),
  is_processed boolean default false,
  page_count integer,
  word_count integer,
  ai_summary text,
  key_concepts text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  content text not null,
  embedding vector(1536),
  chunk_index integer,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Vector similarity search function
create or replace function match_document_chunks(
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  p_user_id uuid
)
returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    dc.id,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  where dc.user_id = p_user_id
    and 1 - (dc.embedding <=> query_embedding) > match_threshold
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;

-- ============================================================
-- NOTES
-- ============================================================

create table notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text not null default 'Untitled Note',
  content text,
  content_html text,
  subject_id uuid references subjects(id),
  topic_id uuid references topics(id),
  document_id uuid references documents(id),
  tags text[] default '{}',
  is_public boolean default false,
  is_pinned boolean default false,
  ai_summary text,
  key_concepts text[],
  word_count integer default 0,
  read_time_minutes integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- FLASHCARDS + SPACED REPETITION
-- ============================================================

create table flashcard_decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  description text,
  subject_id uuid references subjects(id),
  is_public boolean default false,
  card_count integer default 0,
  due_count integer default 0,
  cover_color text default '#6d28d9',
  source_document_id uuid references documents(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table flashcards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid references flashcard_decks(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  front text not null,
  back text not null,
  front_type text check (front_type in ('text', 'image', 'math', 'code')) default 'text',
  back_type text check (back_type in ('text', 'image', 'math', 'code')) default 'text',
  hint text,
  tags text[] default '{}',
  -- SM-2 Spaced Repetition fields
  ease_factor float default 2.5,
  interval_days integer default 1,
  repetitions integer default 0,
  next_review_at timestamptz default now(),
  last_reviewed_at timestamptz,
  last_quality integer,             -- 0-5 rating
  created_at timestamptz default now()
);

-- ============================================================
-- QUIZZES & ASSESSMENTS
-- ============================================================

create table quizzes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  description text,
  subject_id uuid references subjects(id),
  topic_id uuid references topics(id),
  difficulty text check (difficulty in ('easy', 'medium', 'hard', 'mixed')) default 'medium',
  question_count integer default 0,
  time_limit_minutes integer,
  is_public boolean default false,
  pass_percentage integer default 70,
  source_document_id uuid references documents(id),
  ai_generated boolean default false,
  created_at timestamptz default now()
);

create table quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid references quizzes(id) on delete cascade,
  question_text text not null,
  question_type text check (question_type in (
    'multiple_choice', 'true_false', 'short_answer',
    'essay', 'fill_blank', 'matching', 'code'
  )) default 'multiple_choice',
  options jsonb,                     -- [{id, text, is_correct}]
  correct_answer text,
  explanation text,
  hint text,
  points integer default 1,
  difficulty integer check (difficulty between 1 and 5) default 3,
  media_url text,
  order_index integer,
  created_at timestamptz default now()
);

create table quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid references quizzes(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  answers jsonb default '{}',
  score float default 0,
  max_score float,
  percentage float,
  time_taken_seconds integer,
  ai_feedback text,
  weak_areas text[],
  completed_at timestamptz,
  created_at timestamptz default now()
);

-- ============================================================
-- STUDY PLANS & TRACKING
-- ============================================================

create table study_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  goal text,
  target_date date,
  subjects uuid[],
  daily_minutes integer default 60,
  is_active boolean default true,
  ai_generated boolean default false,
  plan_data jsonb default '{}',      -- structured daily tasks
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  subject_id uuid references subjects(id),
  activity_type text check (activity_type in (
    'ai_chat', 'flashcards', 'quiz', 'reading', 'notes', 'research'
  )),
  duration_minutes integer,
  xp_earned integer default 0,
  reference_id uuid,                  -- id of chat/quiz/deck used
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz default now()
);

create table concept_mastery (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  topic_id uuid references topics(id),
  mastery_level float default 0,
  last_practiced_at timestamptz,
  practice_count integer default 0,
  created_at timestamptz default now(),
  unique(user_id, topic_id)
);

-- ============================================================
-- TEACHER FEATURES
-- ============================================================

create table classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references profiles(id) on delete cascade,
  name text not null,
  description text,
  subject_id uuid references subjects(id),
  grade_level text,
  invite_code text unique default upper(substr(md5(random()::text), 1, 8)),
  is_active boolean default true,
  student_count integer default 0,
  created_at timestamptz default now()
);

create table class_enrollments (
  class_id uuid references classes(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (class_id, student_id)
);

create table assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references classes(id) on delete cascade,
  teacher_id uuid references profiles(id),
  title text not null,
  description text,
  instructions text,
  type text check (type in (
    'essay', 'quiz', 'project', 'reading', 'problem_set', 'presentation'
  )) default 'essay',
  due_date timestamptz,
  max_points integer default 100,
  rubric jsonb,
  attachments jsonb default '[]',
  linked_quiz_id uuid references quizzes(id),
  created_at timestamptz default now()
);

create table submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid references assignments(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  content text,
  attachments jsonb default '[]',
  submitted_at timestamptz,
  grade float,
  feedback text,
  ai_preliminary_feedback text,
  ai_grade_suggestion float,
  status text check (status in (
    'draft', 'submitted', 'graded', 'returned'
  )) default 'draft',
  created_at timestamptz default now()
);

-- ============================================================
-- COLLABORATION — STUDY ROOMS
-- ============================================================

create table study_rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid references profiles(id),
  is_public boolean default false,
  max_members integer default 10,
  subject_id uuid references subjects(id),
  invite_code text unique default upper(substr(md5(random()::text), 1, 6)),
  is_active boolean default true,
  created_at timestamptz default now()
);

create table study_room_members (
  room_id uuid references study_rooms(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text check (role in ('owner', 'member')) default 'member',
  joined_at timestamptz default now(),
  primary key (room_id, user_id)
);

create table room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references study_rooms(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  content text not null,
  is_ai_response boolean default false,
  created_at timestamptz default now()
);

-- ============================================================
-- RESEARCH TOOLS (PhD / Masters)
-- ============================================================

create table research_papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  authors text[] default '{}',
  abstract text,
  doi text,
  arxiv_id text,
  url text,
  file_url text,
  publication_year integer,
  journal text,
  tags text[] default '{}',
  personal_notes text,
  ai_summary text,
  key_findings text[],
  methodology text,
  limitations text,
  is_processed boolean default false,
  created_at timestamptz default now()
);

create table paper_citations (
  citing_paper_id uuid references research_papers(id) on delete cascade,
  cited_paper_id uuid references research_papers(id) on delete cascade,
  primary key (citing_paper_id, cited_paper_id)
);

-- ============================================================
-- GAMIFICATION
-- ============================================================

create table achievements (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  title text not null,
  description text,
  icon text,
  xp_reward integer default 100,
  condition_type text,
  condition_value integer,
  created_at timestamptz default now()
);

create table user_achievements (
  user_id uuid references profiles(id) on delete cascade,
  achievement_id uuid references achievements(id),
  earned_at timestamptz default now(),
  primary key (user_id, achievement_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table profiles enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table documents enable row level security;
alter table document_chunks enable row level security;
alter table notes enable row level security;
alter table flashcard_decks enable row level security;
alter table flashcards enable row level security;
alter table quizzes enable row level security;
alter table quiz_attempts enable row level security;
alter table study_sessions enable row level security;

-- Profiles: users can only see/edit their own
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- Conversations: own only
create policy "Users own conversations" on conversations for all using (auth.uid() = user_id);
create policy "Users own messages" on messages for all using (
  auth.uid() = (select user_id from conversations where id = conversation_id)
);

-- Documents: own only (plus public flashcard decks readable by all)
create policy "Users own documents" on documents for all using (auth.uid() = user_id);
create policy "Users own chunks" on document_chunks for all using (auth.uid() = user_id);
create policy "Users own notes" on notes for all using (auth.uid() = user_id);
create policy "Users own decks" on flashcard_decks for all using (auth.uid() = user_id);
create policy "Public decks readable" on flashcard_decks for select using (is_public = true);
create policy "Users own cards" on flashcards for all using (auth.uid() = user_id);
create policy "Users own quizzes" on quizzes for all using (auth.uid() = user_id);
create policy "Users own attempts" on quiz_attempts for all using (auth.uid() = user_id);
create policy "Users own sessions" on study_sessions for all using (auth.uid() = user_id);

-- ============================================================
-- SEED DATA: Default Subjects
-- ============================================================

insert into subjects (name, slug, category, icon, color, education_levels) values
('Mathematics', 'mathematics', 'STEM', '📐', '#6d28d9', '{"high_school","undergraduate","masters","phd"}'),
('Physics', 'physics', 'STEM', '⚛️', '#1d4ed8', '{"high_school","undergraduate","masters","phd"}'),
('Chemistry', 'chemistry', 'STEM', '🧪', '#065f46', '{"high_school","undergraduate","masters","phd"}'),
('Biology', 'biology', 'STEM', '🧬', '#15803d', '{"high_school","undergraduate","masters","phd"}'),
('Computer Science', 'computer-science', 'STEM', '💻', '#0f172a', '{"high_school","undergraduate","masters","phd"}'),
('English Literature', 'english-literature', 'Humanities', '📖', '#92400e', '{"high_school","undergraduate","masters"}'),
('History', 'history', 'Humanities', '🏛️', '#7f1d1d', '{"high_school","undergraduate","masters","phd"}'),
('Economics', 'economics', 'Social Sciences', '📊', '#1e3a5f', '{"high_school","undergraduate","masters","phd"}'),
('Psychology', 'psychology', 'STEM', '🧠', '#5b21b6', '{"undergraduate","masters","phd"}'),
('Statistics', 'statistics', 'STEM', '📈', '#0369a1', '{"undergraduate","masters","phd"}'),
('Machine Learning', 'machine-learning', 'STEM', '🤖', '#1e1b4b', '{"undergraduate","masters","phd"}'),
('Medicine', 'medicine', 'Health Sciences', '⚕️', '#991b1b', '{"undergraduate","masters","phd"}');
