/** options: [{ value, label, icon?, count? }] */
export default function SegmentedControl({ value, onChange, options, ariaLabel, className = '' }) {
    return (
        <div role="group" aria-label={ariaLabel} className={`inline-flex gap-0.5 rounded-lg bg-accent-slate p-0.5 ring-1 ring-inset ring-card-border ${className}`}>
            {options.map(({ value: optionValue, label, icon: Icon, count }) => {
                const selected = optionValue === value;
                return (
                    <button
                        key={optionValue}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onChange(optionValue)}
                        className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] font-medium transition-colors sm:h-8 ${selected
                            ? 'bg-card-bg text-foreground shadow-sm ring-1 ring-card-border'
                            : 'text-text-muted hover:text-foreground'}`}
                    >
                        {Icon && <Icon size={15} aria-hidden />}
                        {label}
                        {count !== undefined && <span className="tabular text-text-subtle">{count}</span>}
                    </button>
                );
            })}
        </div>
    );
}
