'use client';
import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Button from '@/components/ui/Button';

/** onChange takes an updater function, like a state setter. */
export default function TaskChecklist({ items, onChange }) {
    const [text, setText] = useState('');
    const done = items.filter(item => item.checked).length;

    const add = () => {
        if (!text.trim()) return;
        onChange(list => [...list, { id: Date.now(), text: text.trim(), checked: false }]);
        setText('');
    };

    return (
        <section aria-label="Checklist">
            <h3 className="mb-1.5 text-[13px] font-medium">
                Checklist {items.length > 0 && <span className="tabular ml-1 font-normal text-text-muted">{done} of {items.length}</span>}
            </h3>
            {items.length > 0 && (
                <ul className="mb-2 divide-y divide-card-border rounded-lg border border-card-border">
                    {items.map(item => (
                        <li key={item.id} className="flex items-center pr-1">
                            <label className="flex min-h-10 min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-1.5 text-sm">
                                <input type="checkbox" checked={Boolean(item.checked)} className="size-4 flex-shrink-0 accent-primary"
                                    onChange={() => onChange(list => list.map(i => (i.id === item.id ? { ...i, checked: !i.checked } : i)))} />
                                <span dir="auto" className={`min-w-0 flex-1 break-words text-left ${item.checked ? 'text-text-muted line-through' : ''}`}>{item.text}</span>
                            </label>
                            <Button variant="ghost" size="icon" className="size-9! text-text-subtle!" aria-label={`Remove ${item.text}`} onClick={() => onChange(list => list.filter(i => i.id !== item.id))}><X size={15} /></Button>
                        </li>
                    ))}
                </ul>
            )}
            <div className="flex gap-2">
                <input type="text" dir="auto" aria-label="New checklist item" placeholder="Add gear or a step" className="field-input" value={text}
                    onChange={e => setText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
                <Button className="h-10!" onClick={add} disabled={!text.trim()}><Plus size={16} /> Add</Button>
            </div>
        </section>
    );
}
