'use client';
import { Field } from '@/components/ui/Field';

export const toItemFields = (item) => ({
    name: item?.name || '',
    quantity: String(item?.quantity || 1),
    notes: item?.notes || '',
});

/** What gets saved: trimmed text, quantity at least 1, and the edit time. */
export const toItemPayload = ({ name, quantity, notes }) => ({
    name: name.trim(),
    quantity: Math.max(1, Number(quantity) || 1),
    notes: notes.trim(),
    updatedAt: new Date().toISOString(),
});

export default function ItemFields({ values, onChange }) {
    const set = (key) => (event) => onChange({ ...values, [key]: event.target.value });
    return (
        <>
            <div className="grid grid-cols-[1fr_5.5rem] gap-3">
                <Field label="Item">
                    {fieldId => <input id={fieldId} autoFocus required dir="auto" type="text" placeholder="85mm lens" className="field-input" value={values.name} onChange={set('name')} />}
                </Field>
                <Field label="Quantity">
                    {fieldId => <input id={fieldId} type="number" inputMode="numeric" min="1" step="1" className="field-input" value={values.quantity} onChange={set('quantity')} />}
                </Field>
            </div>
            <Field label="Notes" optional>
                {fieldId => <input id={fieldId} dir="auto" type="text" className="field-input" value={values.notes} onChange={set('notes')} />}
            </Field>
        </>
    );
}
