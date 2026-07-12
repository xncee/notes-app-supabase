import type { auth } from '@/lib/auth.js';

type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

declare global {
    namespace Express {
        interface Request {
            user: Session['user'];
            session: Session['session'];
        }
    }
}

export {};
