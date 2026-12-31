// app/checklist/page.js
'use client';
import { useState } from 'react';
import { CheckCheck, FolderPlus, ListChecks, RotateCcw } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useIsAdmin } from '@/hooks/useAdmin';
import { isPacked } from '@/lib/checklist';
import AppModal from '@/components/AppModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import ChecklistSection from '@/components/checklist/ChecklistSection';
import ItemFields, { toItemFields, toItemPayload } from '@/components/checklist/ItemFields';
import Button from '@/components/ui/Button';
import Dropdown from '@/components/ui/Dropdown';
import EmptyState from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import Meter from '@/components/ui/Meter';
import Page, { PageLoading } from '@/components/ui/Page';
import PageHeader from '@/components/ui/PageHeader';
import { useToast } from '@/components/ui/Toast';

// Ticks show at once; the sheet catches up behind them.
const QUIET = { reload: false, optimistic: true };
const NO_SECTION = 'Other';

const sectionOf = (item) => String(item.category || '').trim() || NO_SECTION;

function EditItemForm({ item, sections, onSave, onClose }) {
    const [values, setValues] = useState(() => ({ ...toItemFields(item), category: sectionOf(item) }));
    const [isSaving, setIsSaving] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        if (!values.name.trim()) return;
        setIsSaving(true);
        const saved = await onSave({ ...toItemPayload(values), category: values.category });
        setIsSaving(false);
        if (saved) onClose();
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <ItemFields values={values} onChange={setValues} />
            <Field label="Section">
                {fieldId => <Dropdown id={fieldId} ariaLabel="Section" value={values.category} onChange={category => setValues(prev => ({ ...prev, category }))} options={sections} />}
            </Field>
            <div className="flex justify-end gap-2 pt-2">
                <Button onClick={onClose} disabled={isSaving}>Cancel</Button>
                <Button variant="primary" type="submit" loading={isSaving}>Save changes</Button>
            </div>
        </form>
    );
}

export default function ChecklistPage() {
    const { data, loading, addRecord, updateRecord, deleteRecord } = useAppContext();
    const isAdmin = useIsAdmin();
    const toast = useToast();

    // A section is only a name on its items, so a new one lives here until it has an item.
    const [emptySections, setEmptySections] = useState([]);
    const [newSection, setNewSection] = useState(null);
    const [editing, setEditing] = useState(null);
    const [confirm, setConfirm] = useState(null);

    const items = data.checklist;
    const packed = items.filter(isPacked).length;
    const saved = [...new Set(items.map(sectionOf))].sort((a, b) => a.localeCompare(b));
    const sections = [...saved, ...emptySections.filter(name => !saved.includes(name))];
    const itemsIn = (section) => items.filter(item => sectionOf(item) === section);

    /** Runs a change and reports whether it was saved. */
    const attempt = async (change) => {
        try {
            await change();
            return true;
        } catch (err) {
            toast.error(err.message);
            return false;
        }
    };

    const update = (item, changes) => updateRecord('Checklist', item.id, { updatedAt: new Date().toISOString(), ...changes }, QUIET);

    // One at a time: rows shift in the sheet, and it limits requests per minute.
    const forEachItem = async (list, change) => {
        for (const item of list) await change(item);
    };

    const nameTaken = (name) => {
        const taken = sections.some(section => section.toLowerCase() === name.toLowerCase());
        if (taken) toast.error(`There is already a section called “${name}”`);
        return taken;
    };

    const addSection = (event) => {
        event.preventDefault();
        const name = newSection.trim();
        if (!name || nameTaken(name)) return;
        setEmptySections(list => [...list, name]);
        setNewSection(null);
    };

    const renameSection = (section) => async (name) => {
        if (name.toLowerCase() !== section.toLowerCase() && nameTaken(name)) return false;
        const renamed = await attempt(() => forEachItem(itemsIn(section), item => update(item, { category: name })));
        if (renamed) setEmptySections(list => list.map(s => (s === section ? name : s)));
        return renamed;
    };

    const forgetEmpty = (section) => setEmptySections(list => list.filter(s => s !== section));

    const ask = (options, change) => setConfirm({
        ...options,
        onConfirm: async () => {
            await attempt(change);
            setConfirm(null);
        },
    });

    const deleteSection = (section) => {
        const list = itemsIn(section);
        if (list.length === 0) return forgetEmpty(section);
        ask({
            title: 'Delete section?',
            message: `“${section}” and its ${list.length} ${list.length === 1 ? 'item' : 'items'} will be removed for everyone. This cannot be undone.`,
            confirmLabel: 'Delete section',
        }, async () => {
            await forEachItem(list, item => deleteRecord('Checklist', item.id, QUIET));
            forgetEmpty(section);
        });
    };

    const deleteItem = (item) => ask({
        title: 'Delete item?',
        message: `“${item.name}” will be removed for everyone. This cannot be undone.`,
        confirmLabel: 'Delete item',
    }, () => deleteRecord('Checklist', item.id, QUIET));

    const markAll = (value) => {
        const changing = items.filter(item => isPacked(item) !== value);
        ask({
            title: value ? 'Mark everything as packed?' : 'Start the checklist over?',
            message: `${changing.length} ${changing.length === 1 ? 'item changes' : 'items change'} to ${value ? 'packed' : 'not packed'} for everyone.`,
            confirmLabel: value ? 'Mark as packed' : 'Unpack all',
            variant: 'primary',
        }, () => forEachItem(changing, item => update(item, { isPacked: value })));
    };

    if (loading && items.length === 0) return <PageLoading label="Loading checklist" />;

    const openNewSection = () => setNewSection('');

    return (
        <Page>
            <PageHeader title="Checklist" description="Gear to pack before a shoot">
                <Button variant="primary" onClick={openNewSection}><FolderPlus size={16} /> New section</Button>
            </PageHeader>

            {items.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-card-border bg-card-bg px-5 py-4">
                    <div className="min-w-0 flex-1 basis-60">
                        <p className="text-sm">
                            <span className="tabular text-xl font-semibold tracking-tight">{packed}</span>{' '}
                            <span className="text-text-muted">of {items.length} packed</span>
                        </p>
                        <Meter value={packed / items.length} color={packed === items.length ? 'bg-success' : 'bg-chart-1'} className="mt-2" />
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={() => markAll(false)} disabled={packed === 0}><RotateCcw size={15} /> Unpack all</Button>
                        <Button onClick={() => markAll(true)} disabled={packed === items.length}><CheckCheck size={16} /> Pack all</Button>
                    </div>
                </div>
            )}

            {newSection !== null && (
                <form onSubmit={addSection} onKeyDown={e => e.key === 'Escape' && setNewSection(null)} className="animate-in slide-in-from-top-2 flex flex-wrap gap-2">
                    <input autoFocus dir="auto" aria-label="Section name" placeholder="Camera gear" value={newSection} onChange={e => setNewSection(e.target.value)} className="field-input min-w-0 basis-full sm:flex-1 sm:basis-0" />
                    <Button variant="primary" type="submit" className="h-10!">Add section</Button>
                    <Button variant="ghost" className="h-10!" onClick={() => setNewSection(null)}>Cancel</Button>
                </form>
            )}

            {sections.length === 0 ? (
                <div className="rounded-xl border border-card-border bg-card-bg">
                    <EmptyState icon={ListChecks} title="Nothing on the checklist yet" className="py-20"
                        action={newSection === null && <Button variant="primary" onClick={openNewSection}><FolderPlus size={16} /> New section</Button>}>
                        Group gear into sections, such as camera, lighting and audio.
                    </EmptyState>
                </div>
            ) : (
                <div className="grid items-start gap-4 lg:grid-cols-2">
                    {sections.map(section => (
                        <ChecklistSection
                            key={section}
                            name={section}
                            items={itemsIn(section)}
                            onAdd={values => attempt(() => addRecord('Checklist', { ...values, category: section, isPacked: false }, QUIET))}
                            onRename={renameSection(section)}
                            onDelete={isAdmin || itemsIn(section).length === 0 ? () => deleteSection(section) : undefined}
                            onToggle={item => attempt(() => update(item, { isPacked: !isPacked(item) }))}
                            onEditItem={setEditing}
                            onDeleteItem={isAdmin ? deleteItem : undefined}
                        />
                    ))}
                </div>
            )}

            <AppModal isOpen={!!editing} onClose={() => setEditing(null)} title="Edit item" size="sm">
                {editing && (
                    <EditItemForm
                        item={editing}
                        sections={sections}
                        onSave={values => attempt(() => update(editing, values))}
                        onClose={() => setEditing(null)}
                    />
                )}
            </AppModal>

            <ConfirmDialog
                isOpen={!!confirm}
                title={confirm?.title}
                message={confirm?.message}
                confirmLabel={confirm?.confirmLabel}
                variant={confirm?.variant}
                onCancel={() => setConfirm(null)}
                onConfirm={confirm?.onConfirm}
            />
        </Page>
    );
}
