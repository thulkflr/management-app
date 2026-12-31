'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useDialog } from '@/hooks/useDialog';
import Button from '@/components/ui/Button';

export default function AppModal({ isOpen, onClose, title, children, description, icon, size = 'lg' }) {
    const ref = useDialog(isOpen, onClose);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
                    <motion.div
                        className="absolute inset-0 bg-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        onClick={onClose}
                    />

                    <motion.div
                        ref={ref}
                        tabIndex={-1}
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-xl border border-card-border bg-card-bg shadow-pop outline-none sm:max-h-[86vh] sm:rounded-xl ${size === 'sm' ? 'max-w-md' : 'max-w-2xl'}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                    >
                        <div className="flex flex-shrink-0 items-start justify-between gap-4 border-b border-card-border py-3 pl-5 pr-3">
                            <div className="flex min-w-0 items-center gap-2.5 py-1.5">
                                {icon && <span className="flex-shrink-0 text-text-muted">{icon}</span>}
                                <div className="min-w-0">
                                    <h2 className="truncate text-base font-semibold leading-tight text-foreground">{title}</h2>
                                    {description && <p className="mt-1 text-[13px] text-text-muted">{description}</p>}
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close dialog"><X size={18} /></Button>
                        </div>

                        <div className="premium-modal-content custom-scrollbar overflow-y-auto overflow-x-hidden p-5">
                            {children}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
