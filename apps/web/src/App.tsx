import { Toaster } from 'sonner';
import { Analytics } from '@vercel/analytics/react';
import AppProviders from './AppProviders';
import AppRouter from './AppRouter';

function App() {
    return (
        <AppProviders>
            <Analytics />
            <Toaster dir="ltr" position="top-right" richColors />
            <AppRouter>
                <div className="bg-[var(--color-background)]"></div>
            </AppRouter>
        </AppProviders>
    );
}

export default App;
