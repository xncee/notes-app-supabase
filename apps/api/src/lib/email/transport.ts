export interface SendEmailInput {
    to: string;
    subject: string;
    html: string;
}

export interface EmailTransport {
    send(input: SendEmailInput): Promise<void>;
}

export const FROM_ADDRESS = process.env.FROM_EMAIL;
