import nodemailer from 'nodemailer';
import { FROM_ADDRESS, type EmailTransport } from '../transport.js';

// Dev-only transport — sends to the local Mailpit container (docker-compose)
// instead of a real inbox. View captured mail at http://localhost:8025.
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'localhost',
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: false,
});

export const smtpTransport: EmailTransport = {
    async send({ to, subject, html }) {
        await transporter.sendMail({ from: FROM_ADDRESS, to, subject, html });
    },
};
