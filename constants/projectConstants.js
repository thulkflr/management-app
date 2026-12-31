// constants/projectConstants.js

export const PROJECT_CATEGORIES = [
    'Event', 'School Graduation', 'University Graduation', 'Family',
    'Portrait', 'Commercial', 'Wedding', 'Product',
];

export const PROJECT_STATUSES = [
    { value: 'planned',     label: 'Planned',     tone: 'warning' },
    { value: 'in_progress', label: 'In progress', tone: 'info' },
    { value: 'completed',   label: 'Completed',   tone: 'success' },
];

const ALIASES = { planning: 'planned', active: 'in_progress', done: 'completed', complete: 'completed' };

/**
 * Sheet rows may hold older spellings ("In Progress", "Planning"), so status
 * is always read through here. Unknown values keep their own text.
 */
export function getProjectStatus(status) {
    const key = String(status || 'planned').trim().toLowerCase().replace(/[\s-]+/g, '_');
    const value = ALIASES[key] || key;
    return PROJECT_STATUSES.find(s => s.value === value) || { value, label: String(status), tone: 'neutral' };
}
