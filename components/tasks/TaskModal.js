'use client';
import { useId } from 'react';
import { Trash2 } from 'lucide-react';
import { useIsAdmin } from '@/hooks/useAdmin';
import { useTaskRecord } from '@/hooks/useTaskRecord';
import AppModal from '@/components/AppModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import TaskEditor from '@/components/tasks/TaskEditor';
import Button from '@/components/ui/Button';

/** task is undefined when adding one; initialStatus is the stage it starts in. */
export default function TaskModal({ isOpen, task, initialStatus, onClose }) {
    const formId = useId();
    const isAdmin = useIsAdmin();
    const { isSaving, save, remove, guard, setDirty, confirmProps } = useTaskRecord(task, { onSaved: onClose, onDelete: onClose });
    const requestClose = () => guard(onClose);

    return (
        <>
            <AppModal
                isOpen={isOpen}
                onClose={requestClose}
                title={task ? 'Task' : 'New task'}
                size="lg"
                footer={(
                    <>
                        {task && isAdmin && <Button variant="ghost" className="mr-auto hover:text-danger!" onClick={remove}><Trash2 size={15} /> Delete</Button>}
                        <Button className="ml-auto" onClick={requestClose} disabled={isSaving}>Cancel</Button>
                        <Button variant="primary" type="submit" form={formId} loading={isSaving}>{task ? 'Save changes' : 'Add task'}</Button>
                    </>
                )}
            >
                <TaskEditor key={task?.id ?? 'new'} id={formId} task={task} initialStatus={initialStatus} onSubmit={save} onDirtyChange={setDirty} />
            </AppModal>
            <ConfirmDialog {...confirmProps} />
        </>
    );
}
