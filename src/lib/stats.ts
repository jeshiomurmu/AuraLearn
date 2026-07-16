import { db } from "./db/indexdb";

export async function addXP(amount: number) {
    const profile = await db.userProfile.get('current');
    if (!profile) return 0;

    const newXP = (profile.xp || 0) + amount;
    await db.userProfile.update('current', {
        xp: newXP,
        updatedAt: Date.now()
    });
    return newXP;
}

export async function updateStreak() {
    const profile = await db.userProfile.get('current');
    if (!profile) return 0;

    const now = new Date();
    const lastStudyDate = profile.lastStudyDate ? new Date(profile.lastStudyDate) : null;

    const todayStr = now.toDateString();
    const lastStudyStr = lastStudyDate?.toDateString();

    if (lastStudyStr === todayStr) {

        return profile.streak;
    }

    let newStreak = profile.streak || 0;

    if (lastStudyDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (lastStudyStr === yesterday.toDateString()) {
            newStreak++;
        } else {
            newStreak = 1;
        }
    } else {
        newStreak = 1;
    }

    await db.userProfile.update('current', {
        streak: newStreak,
        lastStudyDate: now.getTime(),
        updatedAt: now.getTime()
    });

    return newStreak;
}

export async function rewardStudySession(cardsReviewed: number, accuracy: number) {

    const reviewXP = cardsReviewed * 10;

    const accuracyBonus = Math.round(reviewXP * accuracy);

    const totalXP = reviewXP + accuracyBonus;

    await addXP(totalXP);
    await updateStreak();

    return { totalXP };
}

export async function rewardGoalCompletion() {
    const GOAL_XP = 100;
    await addXP(GOAL_XP);
    await updateStreak();

    return { xpEarned: GOAL_XP };
}
