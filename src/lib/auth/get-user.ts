import { auth } from '@clerk/nextjs/server';
import { createAdminClient } from '@/lib/db/supabase-server';

export async function getUserId(): Promise<string | null> {
    const { userId } = await auth();
    return userId;
}

export async function getAuthedContext() {
    const { userId } = await auth();
    if (!userId) return null;
    const supabase = await createAdminClient();
    return { userId, supabase };
}
