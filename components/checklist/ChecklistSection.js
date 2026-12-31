'use client';
import { useState } from 'react';
import { Check, ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { isPacked } from '@/lib/checklist';
import ItemFields, { toItemFields, toItemPayload } from '@/components/checklist/ItemFields';
import ActionButtons from '@/components/ActionButtons';
import Button from '@/components/ui/Button';
import Meter from '@/components/ui/Meter';

function AddItem({ onAdd, onClose }) {
    const [values, setValues] = useState(() => toItemFields());
    const [isSaving, setIsSaving] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!values.name.trim()) return;
        setIsSaving(true);
        const added = await onAdd(toItemPayload(values));
        setIsSaving(false);
        // Stay open and empty, ready for the next piece of gear.
        if (added) {
            setValues(toItemFields());
            form.querySelector('input').focus();
        }
    };

    return (
        <form onSubmit={submit} onKeyDown={e => e.key === 'Escape' && onClose()} className="animate-in space-y-3 border-t border-card-border px-5 py-4">
            <ItemFields values={values} onChange={setValues} />
            <div className="flex gap-2">
                <Button variant="primary" type="submit" size="sm" loading={isSaving}>Add item</Button>
                <Button variant="ghost" size="sm" onClick={onClose}>Done</Button>
            </div>
        </form>
    );
}

function RenameForm({ name, onRename, onClose }) {
    const [value, setValue] = useState(name);
    const [isSaving, setIsSaving] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        const next = value.trim();
        if (!next || next === name) return onClose();
        setIsSaving(true);
        const renamed = await onRename(next);
        setIsSaving(false);
        if (renamed) onClose();
    };

    return (
        <form onSubmit={submit} onKeyDown={e => e.key === 'Escape' && onClose()} className="flex min-w-0 flex-1 items-center gap-2">
            <input autoFocus dir="auto" aria-label="Section name" value={value} onChange={e => setValue(e.target.value)} className="field-input" />
            <Button variant="primary" type="submit" loading={isSaving}>Rename</Button>
            <Button variant="ghost" onClick={onClose} disabled={isSaving}>Cancel</Button>
        </form>
    );
}

function Item({ item, onToggle, onEdit, onDelete }) {
    const packed = isPacked(item);
    return (
        <li className="flex items-center gap-2 pr-3">
            <label className="relative flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2 pl-5 transition-colors hover:bg-surface-raised">
                <input type="checkbox" checked={packed} onChange={onToggle} className="peer sr-only" />
                <span className={`flex size-5 flex-shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-accent ${packed ? 'border-success bg-success text-card-bg' : 'border-text-subtle'}`} aria-hidden>
                    {packed && <Check size={14} strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1">
                    <span dir="auto" className={`block break-words text-left text-sm ${packed ? 'text-text-muted line-through' : 'font-medium'}`}>
                        {item.name}
                        {Number(item.quantity) > 1 && <span className="tabular ml-2 inline-block font-normal text-text-muted">×{item.quantity}</span>}
                    </span>
                    {item.notes && <span dir="auto" className="block break-words text-left text-[13px] text-text-muted">{item.notes}</span>}
                </span>
            </label>
            <ActionButtons onEdit={onEdit} onDelete={onDelete} />
        </li>
    );
}

/** onAdd and onRename resolve to true when the change was saved. */
export default function ChecklistSection({ name, items, onAdd, onRename, onDelete, onToggle, onEditItem, onDeleteItem }) {
    const [isOpen, setIsOpen] = useState(true);
    const [isRenaming, setIsRenaming] = useState(false);
    const [isAdding, setIsAdding] = useState(items.length === 0);

    const packed = items.filter(isPacked).length;
    const complete = items.length > 0 && packed === items.length;
    const sorted = [...items].sort((a, b) =>
        Number(isPacked(a)) - Number(isPacked(b)) || String(a.name || '').localeCompare(String(b.name || '')));

    return (
        <section aria-label={name} className="overflow-hidden rounded-xl border border-card-border bg-card-bg">
            <div className="flex min-h-14 items-center gap-2 py-2 pl-3 pr-3">
                {isRenaming ? <RenameForm name={name} onRename={onRename} onClose={() => setIsRenaming(false)} /> : (
                    <>
                        <h2 className="min-w-0 flex-1">
                            <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(open => !open)} className="flex min-h-10 w-full items-center gap-2 rounded-md px-1 text-left">
                                <ChevronDown size={17} className={`flex-shrink-0 text-text-subtle transition-transform ${isOpen ? '' : '-rotate-90'}`} aria-hidden />
                                <span dir="auto" className="truncate text-sm font-semibold">{name}</span>
                                <span className={`tabular flex-shrink-0 text-[13px] ${complete ? 'text-success' : 'text-text-muted'}`}>
                                    {items.length === 0 ? 'Empty' : `${packed} of ${items.length}`}
                                </span>
                            </button>
                        </h2>
                        <Button variant="ghost" size="icon" onClick={() => setIsRenaming(true)} aria-label={`Rename ${name}`} title="Rename section"><Pencil size={15} /></Button>
                        {onDelete && <Button variant="ghost" size="icon" className="hover:text-danger!" onClick={onDelete} aria-label={`Delete ${name}`} title="Delete section"><Trash2 size={15} /></Button>}
                    </>
                )}
            </div>

            {isOpen && (
                <>
                    {items.length > 0 && (
                        <>
                            <Meter value={packed / items.length} color={complete ? 'bg-success' : 'bg-chart-1'} className="h-0.5! rounded-none!" />
                            <ul className="divide-y divide-card-border">
                                {sorted.map(item => (
                                    <Item key={item.id} item={item}
                                        onToggle={() => onToggle(item)}
                                        onEdit={() => onEditItem(item)}
                                        onDelete={onDeleteItem && (() => onDeleteItem(item))} />
                                ))}
                            </ul>
                        </>
                    )}
                    {isAdding ? <AddItem onAdd={onAdd} onClose={() => setIsAdding(false)} /> : (
                        <div className="border-t border-card-border px-2.5 py-1.5">
                            <Button variant="ghost" size="sm" onClick={() => setIsAdding(true)}><Plus size={15} /> Add item</Button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
