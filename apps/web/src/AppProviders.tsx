import { AuthProvider } from './context/auth-context';
import { ThemeProvider } from './context/theme-context';

export default function AppProviders({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ThemeProvider>
            <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
    );
}
