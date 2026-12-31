'use client';
import { useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useDialog } from '@/hooks/useDialog';
import Button from '@/components/ui/Button';

/** Right-hand drawer for viewing or editing a record without leaving the list. */
export default function SidePanel({ isOpen, onClose, title, footer, children }) {
    const ref = useDialog(isOpen, onClose);
    const titleId = useId();

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[90] flex justify-end">
                    <motion.div
                        className="absolute inset-0 bg-overlay"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        onClick={onClose}
                    />
                    <motion.div
                        ref={ref}
                        tabIndex={-1}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={titleId}
                        className="relative flex h-full w-full max-w-md flex-col border-l border-card-border bg-card-bg shadow-pop outline-none"
                        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-card-border py-3 pl-5 pr-3">
                            <h2 id={titleId} className="truncate text-base font-semibold text-foreground">{title}</h2>
                            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close panel"><X size={18} /></Button>
                        </div>
                        <div className="custom-scrollbar flex-1 overflow-y-auto p-5">{children}</div>
                        {footer && (
                            <div className="flex flex-shrink-0 items-center gap-2 border-t border-card-border px-5 py-3">{footer}</div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
