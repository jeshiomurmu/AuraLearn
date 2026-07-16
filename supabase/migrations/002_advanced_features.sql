-- ============================================================
-- DIGITAL TWIN & PERFORMANCE MODELING
-- ============================================================

create table learning_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade unique,
  learning_speed float default 1.0, -- multiplier
  memory_retention_rate float default 0.7,
  procrastination_index float default 0.0,
  peak_study_hour integer,
  preferred_learning_style text check (preferred_learning_style in ('visual', 'auditory', 'read_write', 'kinesthetic')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table student_strengths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  topic_id uuid references topics(id) on delete cascade,
  confidence_level float,
  mastery_score float,
  last_verified_at timestamptz default now(),
  unique(user_id, topic_id)
);

create table student_weaknesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  topic_id uuid references topics(id) on delete cascade,
  error_patterns jsonb, -- common mistakes
  difficulty_gap float,
  last_verified_at timestamptz default now(),
  unique(user_id, topic_id)
);

create table performance_predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  exam_name text,
  predicted_score float,
  probability_of_passing float,
  weak_chapters text[],
  prediction_date timestamptz default now()
);

-- ============================================================
-- KNOWLEDGE GRAPH
-- ============================================================

create table knowledge_nodes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  topic_id uuid references topics(id),
  label text,
  status text check (status in ('mastered', 'learning', 'struggling', 'unexplored')),
  weight float default 1.0,
  created_at timestamptz default now()
);

create table knowledge_edges (
  id uuid primary key default gen_random_uuid(),
  from_node uuid references knowledge_nodes(id) on delete cascade,
  to_node uuid references knowledge_nodes(id) on delete cascade,
  relation_type text, -- e.g., 'prerequisite', 'related', 'contradicts'
  strength float,
  created_at timestamptz default now()
);

-- ============================================================
-- CAREER & SCHOLARSHIP
-- ============================================================

create table scholarships (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider text,
  amount text,
  deadline date,
  requirements jsonb,
  country_eligibility text[],
  url text,
  created_at timestamptz default now()
);

create table scholarship_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  scholarship_id uuid references scholarships(id) on delete cascade,
  status text check (status in ('wishlist', 'applied', 'accepted', 'rejected')),
  applied_at timestamptz,
  created_at timestamptz default now()
);

create table career_roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  target_role text,
  current_stage text,
  steps jsonb, -- array of milestones
  created_at timestamptz default now()
);

-- ============================================================
-- LECTURE COPILOT
-- ============================================================

create table lecture_recordings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text,
  audio_url text,
  transcript text,
  duration_seconds integer,
  created_at timestamptz default now()
);

create table lecture_summaries (
  id uuid primary key default gen_random_uuid(),
  recording_id uuid references lecture_recordings(id) on delete cascade,
  summary_text text,
  key_takeaways text[],
  action_items text[],
  created_at timestamptz default now()
);

-- ============================================================
-- GAMIFICATION & BATTLES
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

create table battle_royale_sessions (
  id uuid primary key default gen_random_uuid(),
  title text,
  subject_id uuid references subjects(id),
  start_time timestamptz,
  end_time timestamptz,
  winner_id uuid references profiles(id),
  is_active boolean default true,
  created_at timestamptz default now()
);

create table battle_participants (
  session_id uuid references battle_royale_sessions(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  current_score integer default 0,
  status text check (status in ('active', 'eliminated')),
  primary key (session_id, user_id)
);
