import { and, eq } from 'drizzle-orm';
import { db } from './db/client.js';
import {
    workspaceMember,
    workspaceTeam,
    teamMember,
} from './db/schema/index.js';
import type { Workspace } from '@/modules/workspaces/types.js';

export type OrgRole = 'owner' | 'admin' | 'member';
export type WorkspaceRole = 'viewer' | 'editor' | 'owner';

const RANK: Record<WorkspaceRole, number> = { viewer: 1, editor: 2, owner: 3 };

export function isAtLeast(
    role: WorkspaceRole,
    minimum: WorkspaceRole,
): boolean {
    return RANK[role] >= RANK[minimum];
}

export function higherRole(a: WorkspaceRole, b: WorkspaceRole): WorkspaceRole {
    return RANK[a] >= RANK[b] ? a : b;
}

// The one place the role rules from plan §5 are encoded. Assumes the caller
// already confirmed org membership (requireOrg) — org owner/admin outrank
// every per-workspace grant, so nothing else needs checking in that case.
export function computeEffectiveRole(
    ws: Pick<Workspace, 'visibility'>,
    orgRole: OrgRole,
    directRole: WorkspaceRole | undefined,
    teamRoles: WorkspaceRole[],
): WorkspaceRole | null {
    if (orgRole === 'owner' || orgRole === 'admin') return 'owner';

    const candidates: WorkspaceRole[] = [...teamRoles];
    if (directRole) candidates.push(directRole);
    if (ws.visibility === 'org') candidates.push('editor');

    return candidates.length === 0 ? null : candidates.reduce(higherRole);
}

// Single-workspace lookup — used by requireWorkspace, which already has the
// row loaded, so this only fetches this one workspace's grants.
export async function getEffectiveWorkspaceRole(
    ws: Workspace,
    userId: string,
    orgRole: OrgRole,
): Promise<WorkspaceRole | null> {
    const [direct, teamGrants] = await Promise.all([
        db.query.workspaceMember.findFirst({
            where: and(
                eq(workspaceMember.workspaceId, ws.id),
                eq(workspaceMember.userId, userId),
            ),
        }),
        db
            .select({ role: workspaceTeam.role })
            .from(workspaceTeam)
            .innerJoin(teamMember, eq(teamMember.teamId, workspaceTeam.teamId))
            .where(
                and(
                    eq(workspaceTeam.workspaceId, ws.id),
                    eq(teamMember.userId, userId),
                ),
            ),
    ]);

    return computeEffectiveRole(
        ws,
        orgRole,
        direct?.role,
        teamGrants.map((g) => g.role),
    );
}
