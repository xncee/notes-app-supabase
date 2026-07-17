import type { auth } from '@/lib/auth.js';
import type { organization } from '@/lib/db/schema/index.js';
import type { OrgRole } from '@/middleware/auth.js';
import type { Workspace, WorkspaceRole } from '@/lib/access.js';

type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;
type Organization = typeof organization.$inferSelect;

declare global {
    namespace Express {
        interface Request {
            user: Session['user'];
            session: Session['session'];
            org: Organization;
            orgRole: OrgRole;
            workspace: Workspace;
            workspaceRole: WorkspaceRole;
        }
    }
}

export {};
