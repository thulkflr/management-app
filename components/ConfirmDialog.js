'use client';
import { useState } from 'react';
import AppModal from '@/components/AppModal';
import Button from '@/components/ui/Button';

export default function ConfirmDialog({
    isOpen,
    title = 'Confirm action',
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'danger',
    onConfirm,
    onCancel,
}) {
    const [isConfirming, setIsConfirming] = useState(false);

    const handleConfirm = async () => {
        setIsConfirming(true);
        try {
            await onConfirm?.();
        } finally {
            setIsConfirming(false);
        }
    };

    return (
        <AppModal isOpen={isOpen} onClose={onCancel} title={title} size="sm">
            <p className="text-sm leading-relaxed text-text-muted">{message}</p>
            <div className="mt-6 flex justify-end gap-2">
                <Button onClick={onCancel} disabled={isConfirming} data-autofocus>{cancelLabel}</Button>
                <Button variant={variant === 'danger' ? 'danger' : 'primary'} onClick={handleConfirm} loading={isConfirming}>
                    {confirmLabel}
                </Button>
            </div>
        </AppModal>
    );
}
