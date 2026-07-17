import { relations } from 'drizzle-orm';
import {
    pgTable,
    pgEnum,
    uuid,
    text,
    timestamp,
    index,
    uniqueIndex,
    primaryKey,
} from 'drizzle-orm/pg-core';
import { organization, user, team } from './auth.js';

// ---- WORKSPACES ----
export const workspaceVisibility = pgEnum('workspace_visibility', [
    'org',
    'private',
]);
export const workspaceRole = pgEnum('workspace_role', [
    'owner',
    'editor',
    'viewer',
]);

// organization -> workspace (1:N)
export const workspace = pgTable(
    'workspace',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        organizationId: text('organization_id')
            .notNull()
            .references(() => organization.id, { onDelete: 'cascade' }),
        name: text('name').notNull(),
        slug: text('slug').notNull(),
        icon: text('icon'),
        visibility: workspaceVisibility('visibility')
            .notNull()
            .default('private'),
        createdById: text('created_by_id')
            .notNull()
            .references(() => user.id),
        createdAt: timestamp('created_at', { withTimezone: true })
            .notNull()
            .defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        uniqueIndex('workspaceSlug_organizationId_uidx').on(
            table.organizationId,
            table.slug,
        ),
    ],
);

// user -> workspace (N:M)
export const workspaceMember = pgTable(
    'workspace_member',
    {
        workspaceId: uuid('workspace_id')
            .notNull()
            .references(() => workspace.id, { onDelete: 'cascade' }),
        userId: text('user_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
        role: workspaceRole('role').notNull(), // workspace role
        createdAt: timestamp('created_at', { withTimezone: true })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        primaryKey({ columns: [table.workspaceId, table.userId] }),
        index('workspaceMember_userId_idx').on(table.userId),
    ],
);

// Assigns a workspace role to all members of a team
// e.g. Development team can have a 'viewer' role on Design workspace
// team -> workspace (N:M)
export const workspaceTeam = pgTable(
    'workspace_team',
    {
        workspaceId: uuid('workspace_id')
            .notNull()
            .references(() => workspace.id, { onDelete: 'cascade' }),
        teamId: text('team_id')
            .notNull()
            .references(() => team.id, { onDelete: 'cascade' }),
        role: workspaceRole('role').notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.workspaceId, table.teamId] }),
        index('workspaceTeam_teamId_idx').on(table.teamId),
    ],
);

export const workspaceRelations = relations(workspace, ({ one, many }) => ({
    // A workspace belongs to one orgnization
    organization: one(organization, {
        fields: [workspace.organizationId],
        references: [organization.id],
    }),
    // A workspace is created by one user
    createdBy: one(user, {
        fields: [workspace.createdById],
        references: [user.id],
    }),
    // A workspace have many members
    members: many(workspaceMember),
    teams: many(workspaceTeam),
}));

export const workspaceMemberRelations = relations(
    workspaceMember,
    ({ one }) => ({
        // a row in workspaceMember is assoiciated with exactly one workspace and one user
        workspace: one(workspace, {
            fields: [workspaceMember.workspaceId],
            references: [workspace.id],
        }),
        user: one(user, {
            fields: [workspaceMember.userId],
            references: [user.id],
        }),
    }),
);

export const workspaceTeamRelations = relations(workspaceTeam, ({ one }) => ({
    // a row in workspaceTeam is associated with exactly one workspace and one team
    workspace: one(workspace, {
        fields: [workspaceTeam.workspaceId],
        references: [workspace.id],
    }),
    team: one(team, {
        fields: [workspaceTeam.teamId],
        references: [team.id],
    }),
}));
