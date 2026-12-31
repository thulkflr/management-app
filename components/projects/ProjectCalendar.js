'use client';
import { useMemo, useState } from 'react';
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, isToday, startOfMonth, startOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { getProjectStatus } from '@/constants/projectConstants';
import { formatTime, toDate } from '@/lib/format';

const MAX_PER_DAY = 3;
const dayKey = (date) => format(date, 'yyyy-MM-dd');

const TONE_CLASS = {
    warning: 'bg-warning/12 text-warning hover:bg-warning/20',
    info:    'bg-info/12 text-info hover:bg-info/20',
    success: 'bg-success/12 text-success hover:bg-success/20',
    neutral: 'bg-foreground/8 text-text-muted hover:bg-foreground/12',
};

export default function ProjectCalendar({ projects, onOpen, onCreate }) {
    const [month, setMonth] = useState(() => startOfMonth(new Date()));
    const [expandedDay, setExpandedDay] = useState(null);

    const byDay = useMemo(() => {
        const map = {};
        projects.forEach(project => {
            const date = toDate(project.date);
            if (date) (map[dayKey(date)] ||= []).push(project);
        });
        Object.values(map).forEach(list => list.sort((a, b) => toDate(a.date) - toDate(b.date)));
        return map;
    }, [projects]);

    const days = eachDayOfInterval({ start: startOfWeek(month), end: endOfWeek(endOfMonth(month)) });
    const agenda = days.filter(day => isSameMonth(day, month) && byDay[dayKey(day)]);
    const showMonth = (next) => { setMonth(next); setExpandedDay(null); };

    return (
        <section className="overflow-hidden rounded-xl border border-card-border bg-card-bg">
            <div className="flex items-center justify-between gap-2 border-b border-card-border py-2.5 pl-4 pr-2.5">
                <h2 className="text-sm font-semibold" aria-live="polite">{format(month, 'MMMM yyyy')}</h2>
                <div className="flex items-center gap-1">
                    <Button size="sm" onClick={() => showMonth(startOfMonth(new Date()))}>Today</Button>
                    <Button size="icon" variant="ghost" aria-label="Previous month" onClick={() => showMonth(addMonths(month, -1))}><ChevronLeft size={17} /></Button>
                    <Button size="icon" variant="ghost" aria-label="Next month" onClick={() => showMonth(addMonths(month, 1))}><ChevronRight size={17} /></Button>
                </div>
            </div>

            {/* Phones get a list of booked days: seven columns do not fit. */}
            <div className="p-2 md:hidden">
                {agenda.length === 0 ? <EmptyState title="Nothing booked this month" /> : agenda.map(day => (
                    <div key={dayKey(day)} className="flex gap-3 border-b border-card-border px-2 py-2.5 last:border-0">
                        <div className="w-10 flex-shrink-0 text-center">
                            <p className="text-xs text-text-muted">{format(day, 'EEE')}</p>
                            <p className={`tabular text-lg font-semibold leading-tight ${isToday(day) ? 'text-brand-accent' : ''}`}>{format(day, 'd')}</p>
                        </div>
                        <ul className="min-w-0 flex-1">
                            {byDay[dayKey(day)].map(project => {
                                const status = getProjectStatus(project.status);
                                return (
                                    <li key={project.id}>
                                        <button type="button" onClick={() => onOpen(project)} className="flex min-h-10 w-full items-center gap-2 text-left text-sm">
                                            <span dir="auto" className="min-w-0 flex-1 truncate text-left">{project.title}</span>
                                            <Badge tone={status.tone}>{status.label}</Badge>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="hidden md:block">
                <div className="grid grid-cols-7 border-b border-card-border text-[13px] text-text-muted">
                    {days.slice(0, 7).map(day => <div key={day.getDay()} className="px-2.5 py-2">{format(day, 'EEE')}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-px bg-card-border">
                    {days.map(day => {
                        const key = dayKey(day);
                        const list = byDay[key] || [];
                        const shown = expandedDay === key ? list : list.slice(0, MAX_PER_DAY);
                        const inMonth = isSameMonth(day, month);
                        return (
                            <div key={key} className={`group min-h-28 min-w-0 p-1.5 ${inMonth ? 'bg-card-bg' : 'bg-surface-raised'}`}>
                                <div className="mb-1 flex h-6 items-center justify-between">
                                    <span className={`tabular flex size-6 items-center justify-center rounded-full text-[13px] ${isToday(day) ? 'bg-primary font-medium text-primary-foreground' : inMonth ? 'text-foreground' : 'text-text-subtle'}`}>
                                        {format(day, 'd')}
                                    </span>
                                    <button type="button" onClick={() => onCreate(day)} aria-label={`New project on ${format(day, 'd MMMM')}`}
                                        className="flex size-6 items-center justify-center rounded text-text-subtle opacity-0 hover:bg-surface-hover hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
                                        <Plus size={14} />
                                    </button>
                                </div>
                                <ul className="space-y-1">
                                    {shown.map(project => {
                                        const status = getProjectStatus(project.status);
                                        return (
                                            <li key={project.id}>
                                                <button type="button" onClick={() => onOpen(project)} title={`${project.title}, ${formatTime(project.date)}, ${status.label}`} dir="auto"
                                                    className={`block w-full truncate rounded px-1.5 py-1 text-left text-xs font-medium transition-colors ${TONE_CLASS[status.tone]}`}>
                                                    {project.title}
                                                </button>
                                            </li>
                                        );
                                    })}
                                    {list.length > shown.length && (
                                        <li>
                                            <button type="button" onClick={() => setExpandedDay(key)} className="px-1.5 text-xs text-text-muted hover:text-foreground">
                                                {list.length - shown.length} more
                                            </button>
                                        </li>
                                    )}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
