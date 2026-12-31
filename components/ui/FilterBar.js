'use client';
import { useState } from 'react';
import { CalendarDays, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/Field';

/**
 * Search, dropdowns (children) and an optional date range in one row.
 * filters holds at least { query }, plus { from, to } when withDates is set.
 */
export default function FilterBar({ filters, onChange, onClear, hasFilters, placeholder, withDates = false, children }) {
    const [showDates, setShowDates] = useState(false);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                <SearchInput value={filters.query} onChange={query => onChange({ query })} placeholder={placeholder} className="min-w-0 basis-full sm:flex-1 sm:basis-0" />
                {children}
                {withDates && (
                    <Button className="h-10!" aria-expanded={showDates} onClick={() => setShowDates(show => !show)}>
                        <CalendarDays size={16} /> Dates
                        {(filters.from || filters.to) && <span className="size-1.5 rounded-full bg-brand-accent" />}
                    </Button>
                )}
                {hasFilters && <Button variant="ghost" className="h-10!" onClick={onClear}><X size={15} /> Clear</Button>}
            </div>

            {withDates && showDates && (
                <div className="animate-in slide-in-from-top-2 flex flex-wrap gap-3">
                    {[['from', 'From'], ['to', 'To']].map(([key, label]) => (
                        <label key={key} className="flex min-w-0 flex-1 items-center gap-2 text-[13px] text-text-muted sm:flex-none">
                            {label}
                            <input type="date" value={filters[key]} onChange={e => onChange({ [key]: e.target.value })} className="field-input" />
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}
