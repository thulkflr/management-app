'use client';
import { useCallback, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/components/ui/Toast';

export const DISCARD_PROMPT = {
    title: 'Discard changes?',
    message: 'What you typed in this form has not been saved.',
    confirmLabel: 'Discard',
    cancelLabel: 'Keep editing',
};

/**
 * View, edit, create and delete for one list page. Which record is open lives
 * in the URL (?new=1, ?id=…, ?id=…&edit=1), so links, Ctrl+K and the Back
 * button can all open and close it. Render it with <RecordPanel>.
 *
 * type: sheet name, noun: "project", nameOf: record -> text for the delete prompt
 */
export function useRecordPanel({ type, path, noun, records, nameOf }) {
    const { addRecord, updateRecord, deleteRecord } = useAppContext();
    const toast = useToast();
    const params = useSearchParams();
    const [isSaving, setIsSaving] = useState(false);
    const [confirm, setConfirm] = useState(null);
    const isDirty = useRef(false);
    const setDirty = useCallback((dirty) => { isDirty.current = dirty; }, []);

    const setUrl = (values) => {
        const search = new URLSearchParams(values).toString();
        window.history.pushState(null, '', search ? `${path}?${search}` : path);
    };
    const close = () => setUrl({});

    const newParam = params.get('new');
    const selected = records.find(r => String(r.id) === params.get('id'));
    const mode = newParam ? 'new' : selected ? (params.get('edit') ? 'edit' : 'view') : null;

    const requestClose = () => {
        if (isSaving) return;
        if (mode === 'view' || !isDirty.current) return close();
        setConfirm({ ...DISCARD_PROMPT, onConfirm: () => { setConfirm(null); close(); } });
    };

    const submit = async (values) => {
        setIsSaving(true);
        try {
            if (mode === 'edit') await updateRecord(type, selected.id, values);
            else await addRecord(type, values);
            toast.success(mode === 'edit' ? 'Changes saved' : `New ${noun} added`);
            close();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const remove = (record) => setConfirm({
        title: `Delete ${noun}?`,
        message: `“${nameOf(record)}” will be removed for everyone. This cannot be undone.`,
        confirmLabel: `Delete ${noun}`,
        onConfirm: async () => {
            try {
                await deleteRecord(type, record.id);
                if (mode) close();
                toast.success(`Deleted “${nameOf(record)}”`);
            } catch (err) {
                toast.error(err.message);
            }
            setConfirm(null);
        },
    });

    return {
        noun, mode, selected, newParam, isSaving, confirm, setDirty, requestClose, submit, remove,
        openNew: (value = '1') => setUrl({ new: value }),
        openView: (record) => setUrl({ id: record.id }),
        openEdit: (record) => setUrl({ id: record.id, edit: '1' }),
        dismissConfirm: () => setConfirm(null),
    };
}
