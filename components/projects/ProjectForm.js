'use client';
import { useEffect, useState } from 'react';
import Dropdown from '@/components/ui/Dropdown';
import { Field } from '@/components/ui/Field';
import { PROJECT_CATEGORIES, PROJECT_STATUSES, getProjectStatus } from '@/constants/projectConstants';

/** Submitted by a button with form={id} in the panel footer. */
export default function ProjectForm({ id, initial, onSubmit, onDirtyChange }) {
    const [form, setForm] = useState(initial);

    useEffect(() => { onDirtyChange(false); }, [onDirtyChange]);

    const set = (key) => (value) => {
        setForm(prev => ({ ...prev, [key]: value }));
        onDirtyChange(true);
    };

    return (
        <form id={id} onSubmit={event => { event.preventDefault(); onSubmit(form); }} className="space-y-4">
            <Field label="Title">
                {fieldId => <input id={fieldId} data-autofocus required dir="auto" type="text" placeholder="Summer wedding" className="field-input"
                    value={form.title || ''} onChange={e => set('title')(e.target.value)} />}
            </Field>
            <div className="grid grid-cols-2 gap-3">
                <Field label="Category">
                    {fieldId => <Dropdown id={fieldId} ariaLabel="Category" value={form.category} onChange={set('category')} options={PROJECT_CATEGORIES} placeholder="Choose" />}
                </Field>
                <Field label="Status">
                    {fieldId => <Dropdown id={fieldId} ariaLabel="Status" value={getProjectStatus(form.status).value} onChange={set('status')} options={PROJECT_STATUSES} placeholder="Choose" />}
                </Field>
            </div>
            <Field label="Date and time">
                {fieldId => <input id={fieldId} type="datetime-local" className="field-input" value={form.date || ''} onChange={e => set('date')(e.target.value)} />}
            </Field>
            <Field label="Photographer" optional>
                {fieldId => <input id={fieldId} dir="auto" type="text" className="field-input" value={form.createdBy || ''} onChange={e => set('createdBy')(e.target.value)} />}
            </Field>
            <Field label="Description" optional>
                {fieldId => <textarea id={fieldId} dir="auto" rows={5} placeholder="Scope, location, anything the team should know" className="field-input resize-y"
                    value={form.description || ''} onChange={e => set('description')(e.target.value)} />}
            </Field>
        </form>
    );
}
