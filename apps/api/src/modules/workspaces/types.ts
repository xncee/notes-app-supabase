import type { workspace } from '@/lib/db/schema/app.js';

export type Workspace = typeof workspace.$inferSelect;
