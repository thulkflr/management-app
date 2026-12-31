'use client';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const ToastContext = createContext(null);
let nextId = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const dismiss = useCallback((id) => setToasts(list => list.filter(t => t.id !== id)), []);

    const push = useCallback((tone, message) => {
        const id = ++nextId;
        setToasts(list => [...list.slice(-2), { id, tone, message }]);
        setTimeout(() => dismiss(id), tone === 'error' ? 8000 : 4000);
    }, [dismiss]);

    const api = useMemo(() => ({
        success: (message) => push('success', message),
        error: (message) => push('error', message),
    }), [push]);

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-16 z-[200] sm:bottom-4 sm:top-auto flex flex-col items-center gap-2">
                <AnimatePresence>
                    {toasts.map(({ id, tone, message }) => (
                        <motion.div
                            key={id}
                            layout
                            role={tone === 'error' ? 'alert' : 'status'}
                            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            className="pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-lg border border-card-border bg-card-bg py-2.5 pl-3 pr-2 text-sm text-foreground shadow-pop"
                        >
                            {tone === 'error'
                                ? <AlertCircle size={17} className="mt-0.5 flex-shrink-0 text-danger" aria-hidden />
                                : <CheckCircle2 size={17} className="mt-0.5 flex-shrink-0 text-success" aria-hidden />}
                            <span className="min-w-0 flex-1 break-words">{message}</span>
                            <button type="button" onClick={() => dismiss(id)} aria-label="Dismiss" className="rounded p-1 text-text-subtle hover:text-foreground">
                                <X size={14} />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within a ToastProvider');
    return ctx;
}
