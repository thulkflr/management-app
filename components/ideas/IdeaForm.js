'use client';
import { Star } from 'lucide-react';
import { useFormState } from '@/hooks/useFormState';
import Dropdown from '@/components/ui/Dropdown';
import { Field } from '@/components/ui/Field';

const CATEGORIES = ['Portrait', 'Landscape', 'Street', 'Commercial', 'Abstract', 'Nature', 'Cinematic'];

const toFields = (idea) => ({
    title: idea?.title || '',
    description: idea?.description || '',
    category: idea?.category || 'Portrait',
    tags: idea?.tags || '',
    rating: Number(idea?.rating) || (idea ? 0 : 5),
    createdBy: idea?.createdBy || '',
});

function RatingInput({ value, onChange }) {
    return (
        <fieldset>
            <legend className="mb-1.5 text-[13px] font-medium">Potential</legend>
            <div className="flex">
                {[1, 2, 3, 4, 5].map(number => (
                    <label key={number} title={`${number} of 5`} className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-brand-accent hover:bg-surface-hover has-focus-visible:outline-2 has-focus-visible:outline-brand-accent">
                        <input type="radio" name="rating" value={number} checked={value === number} onChange={() => onChange(number)} aria-label={`${number} of 5`} className="sr-only" />
                        <Star size={20} className={number <= value ? '' : 'text-text-subtle'} fill={number <= value ? 'currentColor' : 'none'} aria-hidden />
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

export default function IdeaForm({ id, idea, onSubmit, onDirtyChange }) {
    const [form, set] = useFormState(() => toFields(idea), onDirtyChange);
    // Rows edited in the sheet may use a category that is not on the list.
    const categories = CATEGORIES.includes(form.category) ? CATEGORIES : [form.category, ...CATEGORIES];

    return (
        <form id={id} onSubmit={event => { event.preventDefault(); onSubmit(form); }} className="space-y-4">
            <Field label="Title">
                {fieldId => <input id={fieldId} data-autofocus required dir="auto" type="text" placeholder="Neon night portraits" className="field-input" value={form.title} onChange={e => set('title')(e.target.value)} />}
            </Field>
            <Field label="Concept" optional>
                {fieldId => <textarea id={fieldId} dir="auto" rows={5} placeholder="Lighting, mood, references" className="field-input resize-y" value={form.description} onChange={e => set('description')(e.target.value)} />}
            </Field>
            <Field label="Category">
                {fieldId => <Dropdown id={fieldId} ariaLabel="Category" value={form.category} onChange={set('category')} options={categories} />}
            </Field>
            <RatingInput value={form.rating} onChange={set('rating')} />
            <Field label="Tags" optional>
                {fieldId => <input id={fieldId} dir="auto" type="text" placeholder="night, low light, colour" className="field-input" value={form.tags} onChange={e => set('tags')(e.target.value)} />}
            </Field>
            <Field label="Suggested by" optional>
                {fieldId => <input id={fieldId} dir="auto" type="text" className="field-input" value={form.createdBy} onChange={e => set('createdBy')(e.target.value)} />}
            </Field>
        </form>
    );
}
