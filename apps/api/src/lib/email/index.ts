import { resendTransport } from './transports/resend.js';
import { smtpTransport } from './transports/smtp.js';

const transport =
    process.env.NODE_ENV === 'production' ? resendTransport : smtpTransport;

export async function sendPasswordResetEmail(
    to: string,
    url: string,
): Promise<void> {
    await transport.send({
        to,
        subject: 'Reset your Folio password',
        html: `<p>Someone requested a password reset for this account.</p>
<p><a href="${url}">Reset your password</a></p>
<p>If this wasn't you, you can safely ignore this email.</p>`,
    });
}

export async function sendVerificationEmail(
    to: string,
    url: string,
): Promise<void> {
    await transport.send({
        to,
        subject: 'Verify your email address',
        html: `<p>Confirm this is your email address to finish setting up your Folio account.</p>
<p><a href="${url}">Verify email</a></p>`,
    });
}

export async function sendInvitationEmail(
    to: string,
    url: string,
    organizationName: string,
    inviterName: string,
): Promise<void> {
    await transport.send({
        to,
        subject: `${inviterName} invited you to join ${organizationName} on Folio`,
        html: `<p><strong>${inviterName}</strong> invited you to join <strong>${organizationName}</strong> on Folio.</p>
<p><a href="${url}">Accept invitation</a></p>
<p>If you weren't expecting this, you can safely ignore this email.</p>`,
    });
}
