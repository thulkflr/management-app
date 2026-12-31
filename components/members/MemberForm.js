'use client';
import { useFormState } from '@/hooks/useFormState';
import { Field } from '@/components/ui/Field';

const ROLES = [
    'Photographer', 'Videographer', 'Editor', 'Assistant', 'Manager', 'Partner',
    'Social Media Manager', 'Marketing', 'Content Creator', 'Designer', 'Sales', 'Accountant',
];

export default function MemberForm({ id, member, onSubmit, onDirtyChange }) {
    const [form, set] = useFormState({ name: member?.name || '', role: member?.role || '', email: member?.email || '' }, onDirtyChange);

    return (
        <form id={id} onSubmit={event => { event.preventDefault(); onSubmit(form); }} className="space-y-4">
            <Field label="Full name">
                {fieldId => <input id={fieldId} data-autofocus required dir="auto" type="text" className="field-input" value={form.name} onChange={e => set('name')(e.target.value)} />}
            </Field>
            <Field label="Role" optional>
                {fieldId => (
                    <>
                        <input id={fieldId} type="text" list={`${fieldId}-roles`} placeholder="Photographer" className="field-input" value={form.role} onChange={e => set('role')(e.target.value)} />
                        <datalist id={`${fieldId}-roles`}>{ROLES.map(role => <option key={role} value={role} />)}</datalist>
                    </>
                )}
            </Field>
            <Field label="Email" optional>
                {fieldId => <input id={fieldId} type="email" placeholder="name@example.com" className="field-input" value={form.email} onChange={e => set('email')(e.target.value)} />}
            </Field>
            <p className="text-[13px] text-text-muted">Task notifications go to this email. Invested capital comes from the Wallet.</p>
        </form>
    );
}
