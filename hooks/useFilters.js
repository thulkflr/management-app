'use client';
import { useState } from 'react';

/** Filter values plus the page number, which goes back to 1 whenever a filter changes. */
export function useFilters(defaults) {
    const [filters, setFilters] = useState(defaults);
    const [page, setPage] = useState(1);

    return {
        filters,
        page,
        setPage,
        setFilter: (changes) => { setFilters(prev => ({ ...prev, ...changes })); setPage(1); },
        clearFilters: () => { setFilters(defaults); setPage(1); },
        hasFilters: Object.keys(defaults).some(key => filters[key] !== defaults[key]),
        // Deleting the last row of the last page must not leave an empty page behind.
        paginate: (list, pageSize) => {
            const current = Math.min(page, Math.max(1, Math.ceil(list.length / pageSize)));
            return { page: current, rows: list.slice((current - 1) * pageSize, current * pageSize) };
        },
    };
}
