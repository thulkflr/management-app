'use client';
import { CalendarDays, CheckSquare } from 'lucide-react';
import { useTasks } from '@/context/TasksContext';
import { formatShortDate } from '@/lib/format';
import { getPriority, isOverdue, parseList } from '@/lib/tasks';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';

export default function TaskCard({ task, isDragging }) {
    const { columns } = useTasks();
    const priority = getPriority(task);
    const checklist = parseList(task.checklist);
    const overdue = isOverdue(task, columns);

    return (
        <div className={`rounded-lg border bg-card-bg p-3 transition-colors ${isDragging ? 'border-brand-accent shadow-pop' : 'border-card-border hover:border-field-border'}`}>
            <p dir="auto" className="line-clamp-2 break-words text-left text-sm font-medium leading-snug">{task.title}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-text-muted">
                <Badge tone={priority.tone}>{priority.label}</Badge>
                {task.dueDate && (
                    <span className={`flex items-center gap-1 ${overdue ? 'text-danger' : ''}`}>
                        <CalendarDays size={13} aria-hidden /> {formatShortDate(task.dueDate)}{overdue && <span className="sr-only">, overdue</span>}
                    </span>
                )}
                {checklist.length > 0 && (
                    <span className="tabular flex items-center gap-1">
                        <CheckSquare size={13} aria-hidden /> {checklist.filter(item => item.checked).length}/{checklist.length}
                    </span>
                )}
            </div>
            {task.assignee && (
                <p className="mt-2.5 flex items-center gap-1.5 text-[13px] text-text-muted">
                    <Avatar name={task.assignee} size="sm" />
                    <span dir="auto" className="truncate">{task.assignee}</span>
                </p>
            )}
        </div>
    );
}
