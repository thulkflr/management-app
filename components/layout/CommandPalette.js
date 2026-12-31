'use client';
import { useId, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FolderKanban, LayoutList, Lightbulb, Moon, Plus, Search, Sun, User } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useTasks } from '@/context/TasksContext';
import { useTheme } from '@/context/ThemeContext';
import { useDialog } from '@/hooks/useDialog';
import { getNavSections } from '@/components/layout/navigation';

const MAX_PER_GROUP = 5;

export default function CommandPalette({ onClose, isAdmin }) {
    const router = useRouter();
    const { data } = useAppContext();
    const { tasks } = useTasks();
    const { theme, toggleTheme } = useTheme();
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const ref = useDialog(true, onClose);
    const listId = useId();

    const groups = useMemo(() => {
        const q = query.trim().toLowerCase();
        const go = (href) => () => router.push(href);
        const records = (label, list, icon, toItem) => ({
            label,
            items: q ? list.map(record => ({ icon, ...toItem(record) })) : [],
        });

        return [
            {
                label: 'Actions',
                items: [
                    { key: 'new-project', label: 'New project', icon: Plus, run: go('/projects?new=1') },
                    { key: 'new-task', label: 'New task', icon: Plus, run: go('/tasks?new=1') },
                    { key: 'new-idea', label: 'New idea', icon: Plus, run: go('/ideas?new=1') },
                    ...(isAdmin ? [{ key: 'new-transaction', label: 'New transaction', icon: Plus, run: go('/wallet?new=1') }] : []),
                    { key: 'theme', label: theme === 'dark' ? 'Use light theme' : 'Use dark theme', icon: theme === 'dark' ? Sun : Moon, run: toggleTheme },
                ],
            },
            {
                label: 'Go to',
                all: true,
                items: getNavSections(isAdmin).flatMap(s => s.items).map(item => ({ key: item.href, label: item.label, icon: item.icon, run: go(item.href) })),
            },
            records('Projects', data.projects, FolderKanban, p => ({ key: `p-${p.id}`, label: p.title, hint: p.category, run: go(`/projects?id=${encodeURIComponent(p.id)}`) })),
            records('Tasks', tasks, LayoutList, t => ({ key: `t-${t.id}`, label: t.title, hint: t.assignee, run: go(`/tasks/${encodeURIComponent(t.id)}`) })),
            records('Ideas', data.ideas, Lightbulb, i => ({ key: `i-${i.id}`, label: i.title, hint: i.category, run: go(`/ideas?id=${encodeURIComponent(i.id)}`) })),
            records('Members', data.members, User, m => ({ key: `m-${m.id}`, label: m.name, hint: m.role, run: go(`/members?id=${encodeURIComponent(m.id)}`) })),
        ]
            .map(group => {
                const matches = q ? group.items.filter(item => String(item.label || '').toLowerCase().includes(q)) : group.items;
                return { ...group, items: group.all ? matches : matches.slice(0, MAX_PER_GROUP) };
            })
            .filter(group => group.items.length > 0);
    }, [query, data, tasks, theme, toggleTheme, isAdmin, router]);

    const flat = groups.flatMap(group => group.items);

    const run = (item) => {
        if (!item) return;
        onClose();
        item.run();
    };

    const onKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (flat.length === 0) return;
            const next = (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + flat.length) % flat.length;
            setActiveIndex(next);
            document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' });
        } else if (event.key === 'Enter') {
            event.preventDefault();
            run(flat[activeIndex]);
        }
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-start justify-center p-3 pt-[12vh]">
            <div className="animate-in absolute inset-0 bg-overlay" onClick={onClose} />
            <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Search"
                className="animate-in relative w-full max-w-lg overflow-hidden rounded-xl border border-card-border bg-card-bg shadow-pop outline-none">
                <div className="flex items-center gap-2.5 border-b border-card-border px-4">
                    <Search size={17} className="flex-shrink-0 text-text-subtle" aria-hidden />
                    <input
                        data-autofocus
                        role="combobox"
                        aria-expanded="true"
                        aria-controls={listId}
                        aria-activedescendant={flat.length ? `${listId}-${activeIndex}` : undefined}
                        aria-label="Search pages, projects and tasks"
                        placeholder="Search pages, projects and tasks"
                        value={query}
                        onChange={event => { setQuery(event.target.value); setActiveIndex(0); }}
                        onKeyDown={onKeyDown}
                        className="h-12 w-full bg-transparent text-base text-foreground outline-none placeholder:text-text-subtle sm:text-sm"
                    />
                </div>
                <div id={listId} role="listbox" aria-label="Results" className="custom-scrollbar max-h-[52vh] overflow-y-auto p-1.5">
                    {flat.length === 0 && <p className="px-3 py-8 text-center text-sm text-text-muted">Nothing matches “{query}”</p>}
                    {groups.map(group => (
                        <div key={group.label} role="group" aria-label={group.label} className="pb-1">
                            <p className="px-2.5 pb-1 pt-2 text-xs text-text-subtle">{group.label}</p>
                            {group.items.map(item => {
                                const index = flat.indexOf(item);
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.key}
                                        id={`${listId}-${index}`}
                                        role="option"
                                        aria-selected={index === activeIndex}
                                        onMouseMove={() => setActiveIndex(index)}
                                        onClick={() => run(item)}
                                        className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm text-foreground sm:min-h-9 ${index === activeIndex ? 'bg-surface-hover' : ''}`}
                                    >
                                        <Icon size={16} className="flex-shrink-0 text-text-muted" aria-hidden />
                                        <span dir="auto" className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                                        {item.hint && <span className="flex-shrink-0 text-xs text-text-subtle">{item.hint}</span>}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
