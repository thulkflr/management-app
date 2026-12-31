'use client';
import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set();
const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

/** A string preference kept in localStorage, shared by every component using the key. */
export function useStoredState(key, fallback) {
    const value = useSyncExternalStore(
        subscribe,
        () => {
            try { return window.localStorage.getItem(key) ?? fallback; } catch { return fallback; }
        },
        () => fallback,
    );

    const setValue = useCallback((next) => {
        try { window.localStorage.setItem(key, next); } catch { return; }
        listeners.forEach((listener) => listener());
    }, [key]);

    return [value, setValue];
}
