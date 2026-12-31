'use client';
import { useCallback, useState } from 'react';
import { useTasks } from '@/context/TasksContext';
import { useToast } from '@/components/ui/Toast';
import { DISCARD_PROMPT } from '@/hooks/useRecordPanel';

/** Save, delete and discard for one task, shared by the board dialog and the task page. */
export function useTaskRecord(task, { onSaved, onDelete }) {
    const { addTask, updateTask, deleteTask } = useTasks();
    const toast = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [confirm, setConfirm] = useState(null);

    const save = async (values) => {
        setIsSaving(true);
        try {
            if (task) await updateTask(task.id, values);
            else await addTask(values);
            toast.success(task ? 'Changes saved' : 'New task added');
            setIsDirty(false);
            onSaved?.();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const remove = () => setConfirm({
        title: 'Delete task?',
        message: `“${task.title}” will be removed for everyone. This cannot be undone.`,
        confirmLabel: 'Delete task',
        onConfirm: async () => {
            // The task disappears at once, so leave it first; it comes back if this fails.
            setConfirm(null);
            onDelete();
            try {
                await deleteTask(task.id);
                toast.success(`Deleted “${task.title}”`);
            } catch (err) {
                toast.error(err.message);
            }
        },
    });

    /** Runs leave() at once, or after a prompt when there are unsaved changes. */
    const guard = (leave) => {
        if (isSaving) return;
        if (!isDirty) return leave();
        setConfirm({ ...DISCARD_PROMPT, onConfirm: () => { setConfirm(null); leave(); } });
    };

    return {
        isSaving, isDirty, save, remove, guard,
        setDirty: useCallback((dirty) => setIsDirty(dirty), []),
        confirmProps: {
            isOpen: !!confirm,
            title: confirm?.title,
            message: confirm?.message,
            confirmLabel: confirm?.confirmLabel,
            cancelLabel: confirm?.cancelLabel,
            onConfirm: confirm?.onConfirm,
            onCancel: () => setConfirm(null),
        },
    };
}
