'use client';
import { useEffect, useState } from 'react';

/**
 * Form values plus a setter per field: set('title')(value), or an updater
 * function for changes that land later, such as a finished upload.
 */
export function useFormState(initial, onDirtyChange) {
    const [form, setForm] = useState(initial);

    useEffect(() => { onDirtyChange(false); }, [onDirtyChange]);

    const set = (key) => (value) => {
        setForm(prev => ({ ...prev, [key]: typeof value === 'function' ? value(prev[key]) : value }));
        onDirtyChange(true);
    };

    return [form, set];
}
