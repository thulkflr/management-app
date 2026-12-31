'use client';
import { useId } from 'react';
import { Search, X } from 'lucide-react';

/** Children is a function so the control gets the id its label points at. */
export function Field({ label, optional = false, className = '', children }) {
    const id = useId();
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-foreground">
                {label}
                {optional && <span className="ml-1.5 font-normal text-text-subtle">Optional</span>}
            </label>
            {children(id)}
        </div>
    );
}

export function SearchInput({ value, onChange, placeholder, className = '' }) {
    return (
        <div className={`relative ${className}`}>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle" aria-hidden />
            <input
                type="text"
                value={value}
                onChange={event => onChange(event.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="field-input pl-9! pr-9!"
            />
            {value && (
                <button type="button" onClick={() => onChange('')} aria-label="Clear search"
                    className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-text-subtle hover:text-foreground">
                    <X size={15} />
                </button>
            )}
        </div>
    );
}
