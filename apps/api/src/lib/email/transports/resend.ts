import { Resend } from 'resend';
import { FROM_ADDRESS, type EmailTransport } from '../transport.js';

const resend = new Resend(process.env.RESEND_API_KEY || 'resend-api-key');

export const resendTransport: EmailTransport = {
    async send({ to, subject, html }) {
        const { error } = await resend.emails.send({
            from: FROM_ADDRESS || 'no-reply@placeholder.invalid',
            to,
            subject,
            html,
        });
        if (error) {
            throw new Error(`Resend send failed: ${error.message}`);
        }
    },
};
