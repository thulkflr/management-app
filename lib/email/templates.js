/** HTML for the task emails, in the app's ivory, carbon and ox blood. */
import { getPriority, getTaskType } from '@/lib/tasks';
import { formatDate } from '@/lib/format';

const INK = '#151617';
const MUTED = '#59544E';
const LINE = '#DDD9D0';
const PAPER = '#FCFAF5';
const IVORY = '#F1EDE3';
const OX_BLOOD = '#4A1117';

// Titles and names are typed by people, so they must not be read as HTML.
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);

/** rows: [[label, value]]. Tables and inline styles, because mail clients drop the rest. */
const layout = ({ heading, message, rows, link }) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:32px 16px;background:${IVORY};color:${INK};font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${PAPER};border:1px solid ${LINE};border-radius:12px;">
            <tr><td style="padding:24px 32px;border-bottom:1px solid ${LINE};font-size:16px;font-weight:bold;color:${OX_BLOOD};">Caprice</td></tr>
            <tr><td style="padding:32px;">
                <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;">${heading}</h1>
                <p dir="auto" style="margin:0 0 24px;font-size:15px;line-height:1.6;color:${MUTED};">${message}</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;font-size:14px;">
                    ${rows.map(([label, value]) => `<tr>
                        <td style="padding:10px 0;border-top:1px solid ${LINE};color:${MUTED};">${label}</td>
                        <td align="right" style="padding:10px 0;border-top:1px solid ${LINE};font-weight:bold;">${escape(value)}</td>
                    </tr>`).join('')}
                </table>
                <a href="${escape(link)}" style="display:inline-block;padding:12px 22px;border-radius:8px;background:${OX_BLOOD};color:${IVORY};font-size:14px;font-weight:bold;text-decoration:none;">Open task</a>
            </td></tr>
        </table>
    </td></tr></table>
</body>
</html>`;

const taskLink = (task, appUrl) => `${appUrl}/tasks/${encodeURIComponent(task.id)}`;
const strong = (text) => `<strong style="color:${INK};">${escape(text)}</strong>`;

export const templates = {
    taskCreated: (task, appUrl) => layout({
        heading: 'You have a new task',
        message: `${strong(task.title)} was assigned to you.`,
        rows: [
            ['Stage', task.status],
            ['Priority', getPriority(task).label],
            ['Type', getTaskType(task).label],
            ['Due', formatDate(task.dueDate)],
        ],
        link: taskLink(task, appUrl),
    }),

    taskUpdated: (task, appUrl, changeType, oldValue, newValue) => layout({
        heading: changeType === 'assignee' ? 'A task was assigned to you' : 'A task moved to a new stage',
        message: changeType === 'assignee'
            ? `${strong(task.title)} is now yours. It was with ${escape(oldValue || 'no one')} before.`
            : `${strong(task.title)} moved from ${escape(oldValue)} to ${strong(newValue)}.`,
        rows: [
            ['Stage', task.status],
            ['Priority', getPriority(task).label],
            ['Assignee', task.assignee],
        ],
        link: taskLink(task, appUrl),
    }),
};
