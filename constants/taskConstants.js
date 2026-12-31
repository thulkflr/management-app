// constants/taskConstants.js

export const TASK_STATUSES = {
    PLANNING: { id: 'planning', label: 'Planning', color: 'bg-slate-500' },
    READY_TO_SHOOT: { id: 'ready-to-shoot', label: 'Ready To Shoot', color: 'bg-blue-500' },
    EDITING: { id: 'editing', label: 'Editing', color: 'bg-amber-500' },
    CLIENT_REVIEW: { id: 'client-review', label: 'Client Review', color: 'bg-purple-500' },
    DELIVERED: { id: 'delivered', label: 'Delivered', color: 'bg-emerald-500' },
};

export const TASK_TYPES = [
    { id: 'photography-session', label: 'Photography session' },
    { id: 'video-production', label: 'Video production' },
    { id: 'editing-task', label: 'Editing' },
    { id: 'client-request', label: 'Client request' },
    { id: 'marketing-content', label: 'Marketing content' },
    { id: 'social-media-content', label: 'Social media' },
    { id: 'equipment-preparation', label: 'Equipment prep' },
    { id: 'administrative-task', label: 'Admin' },
];

export const TASK_PRIORITIES = [
    { id: 'urgent', label: 'Urgent', tone: 'danger' },
    { id: 'high',   label: 'High',   tone: 'warning' },
    { id: 'medium', label: 'Medium', tone: 'info' },
    { id: 'low',    label: 'Low',    tone: 'neutral' },
];

/**
 * Stage colours. The class name is what the sheet stores, so the names stay;
 * globals.css defines the calmer shades they stand for.
 */
export const STAGE_COLORS = [
    { value: 'bg-slate-500',   label: 'Slate' },
    { value: 'bg-blue-500',    label: 'Blue' },
    { value: 'bg-amber-500',   label: 'Amber' },
    { value: 'bg-purple-500',  label: 'Purple' },
    { value: 'bg-emerald-500', label: 'Emerald' },
    { value: 'bg-red-500',     label: 'Red' },
    { value: 'bg-pink-500',    label: 'Pink' },
    { value: 'bg-indigo-500',  label: 'Indigo' },
    { value: 'bg-cyan-500',    label: 'Cyan' },
    { value: 'bg-orange-500',  label: 'Orange' },
    { value: 'bg-teal-500',    label: 'Teal' },
    { value: 'bg-lime-500',    label: 'Lime' },
];

export const COLUMNS = [
    TASK_STATUSES.PLANNING,
    TASK_STATUSES.READY_TO_SHOOT,
    TASK_STATUSES.EDITING,
    TASK_STATUSES.CLIENT_REVIEW,
    TASK_STATUSES.DELIVERED,
];
