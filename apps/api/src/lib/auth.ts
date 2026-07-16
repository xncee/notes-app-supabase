import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { organization } from 'better-auth/plugins';
import { db } from './db/client.js';
import * as schema from './db/schema/index.js';
import {
    sendPasswordResetEmail,
    sendVerificationEmail,
    sendInvitationEmail,
} from './email/index.js';
import { uniqueSlug } from './slug.js';

const webUrl = process.env.WEB_URL ?? 'http://localhost:5173';

const socialProviders = {
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
};

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: 'pg',
        schema,
    }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:5000',
    trustedOrigins: [webUrl],
    emailAndPassword: {
        enabled: true,
        // No mandatory email verification for V1 — the PRD calls for
        // email/password sign-up and login, not a verification gate.
        requireEmailVerification: false,
        sendResetPassword: async ({ user, url }) => {
            await sendPasswordResetEmail(user.email, url);
        },
    },
    emailVerification: {
        sendVerificationEmail: async ({ user, url }) => {
            await sendVerificationEmail(user.email, url);
        },
        sendOnSignUp: true,
    },
    socialProviders,
    databaseHooks: {
        user: {
            create: {
                after: async (user) => {
                    // Auto create an Org on user signup
                    await auth.api.createOrganization({
                        body: {
                            name: `${user.name}'s Organization`,
                            slug: uniqueSlug(user.name),
                            userId: user.id,
                        },
                    });
                },
            },
        },
    },
    plugins: [
        organization({
            teams: { enabled: true },
            sendInvitationEmail: async (data) => {
                await sendInvitationEmail(
                    data.email,
                    `${webUrl}/invite/${data.id}`,
                    data.organization.name,
                    data.inviter.user.name,
                );
            },
        }),
    ],
});
