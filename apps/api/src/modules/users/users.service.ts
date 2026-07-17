import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/client.js';
import { user } from '@/lib/db/schema/index.js';
import type { UpdateMeInput } from './users.validator.js';

export async function updateProfile(userId: string, data: UpdateMeInput) {
    const [updated] = await db
        .update(user)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(user.id, userId))
        .returning();

    return updated;
}
