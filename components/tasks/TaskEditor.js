'use client';
import { useMemo, useState } from 'react';
import { TASK_PRIORITIES, TASK_TYPES } from '@/constants/taskConstants';
import { useAppContext } from '@/context/AppContext';
import { useTasks } from '@/context/TasksContext';
import { useFormState } from '@/hooks/useFormState';
import { formatDate, toDateInput } from '@/lib/format';
import { getAssignees, parseList } from '@/lib/tasks';
import CommentsSection from '@/components/tasks/CommentsSection';
import TaskAttachments from '@/components/tasks/TaskAttachments';
import TaskChecklist from '@/components/tasks/TaskChecklist';
import Dropdown from '@/components/ui/Dropdown';
import { Field } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';

const toOptions = (list) => list.map(({ id, label }) => ({ value: id, label }));

const toFields = (task, status) => ({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || status,
    type: task?.type || 'photography-session',
    priority: task?.priority || 'medium',
    assignee: task?.assignee || '',
    dueDate: toDateInput(task?.dueDate),
    checklist: parseList(task?.checklist),
    attachments: parseList(task?.attachments),
});

/** Every field of a task. Submitted by a button with form={id} wherever it is shown. */
export default function TaskEditor({ id, task, initialStatus, onSubmit, onDirtyChange }) {
    const { tasks, columns } = useTasks();
    const { data } = useAppContext();
    const toast = useToast();
    const [form, set] = useFormState(() => toFields(task, initialStatus), onDirtyChange);
    const [isUploading, setIsUploading] = useState(false);
    const assignees = useMemo(() => getAssignees(data.members, tasks), [data.members, tasks]);

    const submit = (event) => {
        event.preventDefault();
        if (isUploading) return toast.error('A file is still uploading. Save again when it is done.');
        onSubmit({
            ...form,
            title: form.title.trim(),
            checklist: JSON.stringify(form.checklist),
            attachments: JSON.stringify(form.attachments),
        });
    };

    return (
        <div className="grid gap-x-8 gap-y-6 md:grid-cols-[minmax(0,1fr)_15rem]">
            <form id={id} onSubmit={submit} className="space-y-4">
                <Field label="Title">
                    {fieldId => <input id={fieldId} data-autofocus required pattern=".*\S.*" title="Enter a title" dir="auto" type="text" placeholder="Edit the wedding highlights" className="field-input"
                        value={form.title} onChange={e => set('title')(e.target.value)} />}
                </Field>
                <Field label="Description" optional>
                    {fieldId => <textarea id={fieldId} dir="auto" rows={5} className="field-input resize-y"
                        value={form.description} onChange={e => set('description')(e.target.value)} />}
                </Field>
            </form>

            <div className="grid grid-cols-2 content-start gap-x-3 gap-y-4 md:row-span-2 md:grid-cols-1">
                <Field label="Stage">
                    {fieldId => <Dropdown id={fieldId} ariaLabel="Stage" value={form.status} onChange={set('status')} options={toOptions(columns)} placeholder="No stage" />}
                </Field>
                <Field label="Priority">
                    {fieldId => <Dropdown id={fieldId} ariaLabel="Priority" value={form.priority} onChange={set('priority')} options={toOptions(TASK_PRIORITIES)} />}
                </Field>
                <Field label="Assignee">
                    {fieldId => <Dropdown id={fieldId} ariaLabel="Assignee" value={form.assignee} onChange={set('assignee')} options={[{ value: '', label: 'Unassigned' }, ...assignees]} />}
                </Field>
                <Field label="Type">
                    {fieldId => <Dropdown id={fieldId} ariaLabel="Type" value={form.type} onChange={set('type')} options={toOptions(TASK_TYPES)} />}
                </Field>
                <Field label="Due date" className="col-span-2 md:col-span-1">
                    {fieldId => <input id={fieldId} type="date" className="field-input" value={form.dueDate} onChange={e => set('dueDate')(e.target.value)} />}
                </Field>
                {task?.createdAt && <p className="col-span-2 text-[13px] text-text-muted md:col-span-1">Created {formatDate(task.createdAt)}</p>}
            </div>

            <div className="space-y-6">
                <TaskChecklist items={form.checklist} onChange={set('checklist')} />
                <TaskAttachments attachments={form.attachments} onChange={set('attachments')} isUploading={isUploading} onUploadingChange={setIsUploading} />
                {task && <CommentsSection taskId={task.id} />}
            </div>
        </div>
    );
}
