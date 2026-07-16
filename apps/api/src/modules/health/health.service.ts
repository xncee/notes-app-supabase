import { sql } from 'drizzle-orm';
import { db } from '@/lib/db/client.js';

export async function checkDatabase(): Promise<void> {
    await db.execute(sql`select 1`);
}
