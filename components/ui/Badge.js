const TONES = {
    neutral: 'bg-foreground/8 text-text-muted',
    accent:  'bg-brand-accent/12 text-brand-accent',
    success: 'bg-success/12 text-success',
    warning: 'bg-warning/12 text-warning',
    danger:  'bg-danger/12 text-danger',
    info:    'bg-info/12 text-info',
};

export default function Badge({ tone = 'neutral', dot = false, className = '', children }) {
    return (
        <span className={`inline-flex flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}>
            {dot && <span className="size-1.5 rounded-full bg-current" />}
            {children}
        </span>
    );
}
