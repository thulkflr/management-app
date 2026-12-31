/** Checklist rows are typed by hand in the sheet too, so "yes" and "done" also count. */
export const isPacked = (item) =>
    ['true', 'yes', '1', 'packed', 'done', 'completed'].includes(String(item?.isPacked ?? '').trim().toLowerCase());
