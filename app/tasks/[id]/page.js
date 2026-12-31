// app/tasks/[id]/page.js - where the links in task emails lead
'use client';
import { useId, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, SearchX, Trash2 } from 'lucide-react';
import { useTasks } from '@/context/TasksContext';
import { useIsAdmin } from '@/hooks/useAdmin';
import { useTaskRecord } from '@/hooks/useTaskRecord';
import ConfirmDialog from '@/components/ConfirmDialog';
import TaskEditor from '@/components/tasks/TaskEditor';
import Button, { buttonClass } from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Page, { PageLoading } from '@/components/ui/Page';

function BackLink() {
    return (
        <Link href="/tasks" className="inline-flex items-center gap-1.5 rounded text-sm text-text-muted hover:text-foreground">
            <ArrowLeft size={15} aria-hidden /> Tasks
        </Link>
    );
}

function TaskView({ task }) {
    const formId = useId();
    const router = useRouter();
    const isAdmin = useIsAdmin();
    // Remounting the editor puts the saved values back.
    const [version, setVersion] = useState(0);
    const { isSaving, isDirty, save, remove, guard, setDirty, confirmProps } = useTaskRecord(task, { onDelete: () => router.push('/tasks') });

    return (
        <Page>
            <div className="flex min-h-9 items-center justify-between gap-3">
                <BackLink />
                {isAdmin && <Button variant="ghost" className="hover:text-danger!" onClick={remove}><Trash2 size={15} /> Delete</Button>}
            </div>
            <h1 dir="auto" className="break-words text-left text-2xl font-semibold tracking-tight">{task.title}</h1>
            <div className="rounded-xl border border-card-border bg-card-bg p-5 md:p-6">
                <TaskEditor key={version} id={formId} task={task} onSubmit={save} onDirtyChange={setDirty} />
            </div>
            {isDirty && (
                <div className="animate-in slide-in-from-bottom-2 sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-card-border bg-card-bg px-5 py-3 shadow-pop">
                    <p className="text-sm text-text-muted">You have unsaved changes</p>
                    <div className="flex gap-2">
                        <Button onClick={() => guard(() => setVersion(v => v + 1))} disabled={isSaving}>Discard</Button>
                        <Button variant="primary" type="submit" form={formId} loading={isSaving}>Save changes</Button>
                    </div>
                </div>
            )}
            <ConfirmDialog {...confirmProps} />
        </Page>
    );
}

export default function TaskPage() {
    const { id } = useParams();
    const { tasks, loading } = useTasks();
    const task = tasks.find(t => String(t.id) === decodeURIComponent(id));

    if (task) return <TaskView key={task.id} task={task} />;
    if (loading) return <PageLoading label="Loading task" />;
    return (
        <Page>
            <BackLink />
            <EmptyState icon={SearchX} title="Task not found" className="py-24"
                action={<Link href="/tasks" className={buttonClass()}>Open the board</Link>}>
                It may have been deleted.
            </EmptyState>
        </Page>
    );
}
