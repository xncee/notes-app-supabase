import { resendTransport } from './transports/resend.js';
import { smtpTransport } from './transports/smtp.js';

const transport =
    process.env.NODE_ENV === 'production' ? resendTransport : smtpTransport;
