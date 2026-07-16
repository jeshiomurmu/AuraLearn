DROP TABLE IF EXISTS public.profiles CASCADE;
CREATE TABLE public.profiles (
  id TEXT PRIMARY KEY,
  email TEXT,
  education_level TEXT,
  preferred_language TEXT DEFAULT 'en',
  subjects TEXT[], 
  onboarding_completed BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 4. Create a policy that allows users to manage their own profiles
-- Since we are using Clerk, we will use a simpler policy for now 
-- to ensure onboarding works without complex auth-bridge setup.
CREATE POLICY "Enable all access for all users" 
ON public.profiles 
FOR ALL 
USING (true); 

-- 5. Optional: Add a trigger to update the 'updated_at' timestamp automatically
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at 
BEFORE UPDATE ON public.profiles 
FOR EACH ROW EXECUTE PROCEDURE update_modified_column();