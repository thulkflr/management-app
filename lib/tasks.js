import { TASK_PRIORITIES, TASK_STATUSES, TASK_TYPES } from '@/constants/taskConstants';
import { toDate } from '@/lib/format';

export const getPriority = (task) =>
    TASK_PRIORITIES.find(p => p.id === String(task.priority || '').toLowerCase()) || TASK_PRIORITIES[2];

export const getTaskType = (task) => TASK_TYPES.find(t => t.id === task.type) || TASK_TYPES[0];

/** Checklists and attachments are stored as JSON text in one sheet cell. */
export function parseList(text) {
    if (!text) return [];
    try {
        const list = JSON.parse(text);
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

/** Due before today, unless the task was delivered or reached the last stage. */
export function isOverdue(task, columns) {
    const due = toDate(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const finished = task.status === TASK_STATUSES.DELIVERED.id || task.status === columns.at(-1)?.id;
    return Boolean(due) && due < today && !finished;
}

/**
 * Names a task can go to. Only admins can load the member list, so names
 * already on tasks are included for everyone else.
 */
export const getAssignees = (members, tasks) =>
    [...new Set([...members.map(m => m.name || m.username), ...tasks.map(t => t.assignee)])]
        .filter(name => name && name !== 'Unassigned')
        .sort((a, b) => a.localeCompare(b));
