'use client';
import { TRANSACTION_TYPES } from '@/constants/transactionConstants';
import { useFormState } from '@/hooks/useFormState';
import { CURRENCY, toDateInput, toNumber } from '@/lib/format';
import Dropdown from '@/components/ui/Dropdown';
import { Field } from '@/components/ui/Field';

/** Only the fields the form owns, in the shape its inputs need. */
const toFields = (tx) => ({
    description: tx?.description || '',
    amount: tx ? String(toNumber(tx.amount)) : '',
    type: tx?.type || 'income',
    memberId: tx?.memberId || '',
    date: toDateInput(tx ? tx.date : new Date()),
});

export default function TransactionForm({ id, transaction, members, onSubmit, onDirtyChange }) {
    const [form, set] = useFormState(() => toFields(transaction), onDirtyChange);

    return (
        <form id={id} onSubmit={event => { event.preventDefault(); onSubmit(form); }} className="space-y-4">
            <Field label="Description">
                {fieldId => <input id={fieldId} data-autofocus required dir="auto" type="text" placeholder="Wedding shoot payment" className="field-input"
                    value={form.description} onChange={e => set('description')(e.target.value)} />}
            </Field>
            <div className="grid grid-cols-2 gap-3">
                <Field label={`Amount (${CURRENCY})`}>
                    {fieldId => <input id={fieldId} required type="number" inputMode="decimal" min="0" step="0.001" placeholder="0" className="field-input tabular"
                        value={form.amount} onChange={e => set('amount')(e.target.value)} />}
                </Field>
                <Field label="Type">
                    {fieldId => <Dropdown id={fieldId} ariaLabel="Type" value={form.type} onChange={set('type')} options={TRANSACTION_TYPES.map(({ value, label }) => ({ value, label }))} />}
                </Field>
            </div>
            <Field label="Date">
                {fieldId => <input id={fieldId} required type="date" className="field-input" value={form.date} onChange={e => set('date')(e.target.value)} />}
            </Field>
            <Field label="Contributor">
                {fieldId => <Dropdown id={fieldId} ariaLabel="Contributor" value={form.memberId} onChange={set('memberId')}
                    options={[{ value: '', label: 'General' }, ...members.map(m => ({ value: m.id, label: m.name }))]} />}
            </Field>
            {form.type === 'capital' && !form.memberId && (
                <p className="text-[13px] text-text-muted">Capital only counts toward a partner’s share when you choose who put it in.</p>
            )}
        </form>
    );
}
