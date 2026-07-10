import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Laptop, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/theme-context';

const ThemeSwitcher = ({ ICON_SIZE }: { ICON_SIZE: number }) => {
    const { theme, setTheme } = useTheme();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button variant="ghost" size={'icon'}>
                        {theme === 'light' ? (
                            <Sun
                                key="light"
                                size={ICON_SIZE}
                                className={'text-muted-foreground'}
                            />
                        ) : theme === 'dark' ? (
                            <Moon
                                key="dark"
                                size={ICON_SIZE}
                                className={'text-muted-foreground'}
                            />
                        ) : (
                            <Laptop
                                key="system"
                                size={ICON_SIZE}
                                className={'text-muted-foreground'}
                            />
                        )}
                    </Button>
                }
            />
            <DropdownMenuContent className="w-content" align="start">
                <DropdownMenuRadioGroup
                    value={theme}
                    onValueChange={(e) =>
                        setTheme(e as 'light' | 'dark' | 'system')
                    }
                >
                    <DropdownMenuRadioItem className="flex gap-2" value="light">
                        <Sun
                            size={ICON_SIZE}
                            className="text-muted-foreground"
                        />{' '}
                        <span>Light</span>
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem className="flex gap-2" value="dark">
                        <Moon
                            size={ICON_SIZE}
                            className="text-muted-foreground"
                        />{' '}
                        <span>Dark</span>
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem
                        className="flex gap-2"
                        value="system"
                    >
                        <Laptop
                            size={ICON_SIZE}
                            className="text-muted-foreground"
                        />{' '}
                        <span>System</span>
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export { ThemeSwitcher };
