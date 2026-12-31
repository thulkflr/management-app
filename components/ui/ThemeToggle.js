// components/ui/ThemeToggle.js
'use client';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import Button from '@/components/ui/Button';

export default function ThemeToggle({ className = '' }) {
    const { theme, toggleTheme } = useTheme();
    const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

    return (
        <Button variant="ghost" size="icon" onClick={toggleTheme} title={label} aria-label={label} className={className}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </Button>
    );
}
