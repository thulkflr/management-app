'use client';
import { useId } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import ConfirmDialog from '@/components/ConfirmDialog';
import Button from '@/components/ui/Button';
import SidePanel from '@/components/ui/SidePanel';
import { useIsAdmin } from '@/hooks/useAdmin';

/**
 * Side panel and delete prompt for useRecordPanel().
 * details(record) and actions(record) fill the view; form(props) gets
 * { id, onSubmit, onDirtyChange } and is submitted by the panel's own button.
 */
export default function RecordPanel({ panel, details, form, actions }) {
    const { noun, mode, selected, isSaving, confirm } = panel;
    const isAdmin = useIsAdmin();
    const formId = useId();
    const editing = mode === 'edit' || mode === 'new';

    return (
        <>
            <SidePanel
                isOpen={!!mode}
                onClose={panel.requestClose}
                title={mode === 'new' ? `New ${noun}` : mode === 'edit' ? `Edit ${noun}` : noun.charAt(0).toUpperCase() + noun.slice(1)}
                footer={editing ? (
                    <>
                        <Button variant="primary" type="submit" form={formId} loading={isSaving}>{mode === 'edit' ? 'Save changes' : `Add ${noun}`}</Button>
                        <Button variant="ghost" onClick={panel.requestClose} disabled={isSaving}>Cancel</Button>
                    </>
                ) : (
                    <>
                        <Button variant="primary" onClick={() => panel.openEdit(selected)}><Pencil size={15} /> Edit</Button>
                        {selected && actions?.(selected)}
                        {isAdmin && (
                            <Button variant="ghost" className="ml-auto hover:text-danger!" onClick={() => panel.remove(selected)}><Trash2 size={15} /> Delete</Button>
                        )}
                    </>
                )}
            >
                {mode === 'view' && details(selected)}
                {editing && form({ id: formId, onSubmit: panel.submit, onDirtyChange: panel.setDirty })}
            </SidePanel>

            <ConfirmDialog
                isOpen={!!confirm}
                title={confirm?.title}
                message={confirm?.message}
                confirmLabel={confirm?.confirmLabel}
                cancelLabel={confirm?.cancelLabel}
                onCancel={panel.dismissConfirm}
                onConfirm={confirm?.onConfirm}
            />
        </>
    );
}

/** rows: [[label, value]] */
export function DetailList({ rows }) {
    return (
        <dl className="divide-y divide-card-border border-y border-card-border text-sm">
            {rows.map(([label, value]) => (
                <div key={label} className="flex min-h-11 items-center gap-4 py-2">
                    <dt className="w-28 flex-shrink-0 text-text-muted">{label}</dt>
                    <dd className="min-w-0 break-words">{value}</dd>
                </div>
            ))}
        </dl>
    );
}
