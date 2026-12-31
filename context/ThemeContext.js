// context/ThemeContext.js
'use client';
import { createContext, useContext, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'caprice-theme';
const ThemeContext = createContext();
const listeners = new Set();

// <html data-theme> is the single source of truth: the inline script in
// app/layout.js sets it before first paint and setTheme updates it after.
const readTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

function setTheme(next) {
    document.documentElement.setAttribute('data-theme', next);
    try {
        window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
        // localStorage unavailable (private mode, etc.): the theme still works for this session.
    }
    listeners.forEach((listener) => listener());
}

const toggleTheme = () => setTheme(readTheme() === 'dark' ? 'light' : 'dark');

export function ThemeProvider({ children }) {
    const theme = useSyncExternalStore(subscribe, readTheme, () => 'dark');

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
    return ctx;
}
