import { auth } from '@/lib/auth.js';
import type { RequestHandler } from 'express';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { fromNodeHeaders } from 'better-auth/node';
import { db } from '@/lib/db/client.js';
import { member, workspace } from '@/lib/db/schema/index.js';
import {
    getEffectiveWorkspaceRole,
    isAtLeast,
    type OrgRole,
    type WorkspaceRole,
} from '@/lib/access.js';
import { HttpError } from './error.js';

export const requireAuth: RequestHandler = async (req, _res, next) => {
    const result = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
    });

    if (!result) {
        next(new HttpError(401, 'UNAUTHORIZED', 'Sign-in required'));
        return;
    }

    req.user = result.user;
    req.session = result.session;
    next();
};

export const requireOrg: RequestHandler = async (req, _res, next) => {
    const orgId =
        req.header('X-Organization-Id') || req.session.activeOrganizationId;

    if (!orgId) {
        next(
            new HttpError(
                403,
                'NO_ACTIVE_ORGANIZATION',
                'No active organization selected',
            ),
        );
        return;
    }

    const membership = await db.query.member.findFirst({
        where: and(
            eq(member.organizationId, orgId),
            eq(member.userId, req.user.id),
        ),
        with: { organization: true },
    });

    if (!membership) {
        next(
            new HttpError(
                403,
                'FORBIDDEN',
                'You are not a member of this organization',
            ),
        );
        return;
    }

    req.org = membership.organization;
    req.orgRole = membership.role as OrgRole;
    next();
};

/**
 * reads workspaceId from the route params, validates the id, and verifies workspace membership. It also requires a minumum role to access a workspace
 * @param paramName the route param the workspace ID is read from (`:id` for `/workspaces/:id`, `:workspaceId` for nested routes like `/workspaces/:workspaceId/folders`)
 * @param minRole the minimum effective role the route requires
 */
export function requireWorkspace(
    paramName: string,
    minRole: WorkspaceRole,
): RequestHandler {
    return async (req, _res, next) => {
        const workspaceId = req.params[paramName];

        // ensures workspaceId is a valid uuid before a database lookup
        if (
            typeof workspaceId !== 'string' ||
            !z.uuid().safeParse(workspaceId).success
        ) {
            next(new HttpError(404, 'NOT_FOUND', 'Workspace not found'));
            return;
        }

        const ws = await db.query.workspace.findFirst({
            where: and(
                eq(workspace.id, workspaceId),
                eq(workspace.organizationId, req.org.id),
            ),
        });

        if (!ws) {
            next(new HttpError(404, 'NOT_FOUND', 'Workspace not found'));
            return;
        }

        const role = await getEffectiveWorkspaceRole(
            ws,
            req.user.id,
            req.orgRole,
        );

        if (!role || !isAtLeast(role, minRole)) {
            next(
                new HttpError(403, 'FORBIDDEN', 'Insufficient workspace role'),
            );
            return;
        }

        req.workspace = ws;
        req.workspaceRole = role;
        next();
    };
}
