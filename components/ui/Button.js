import Loader from '@/components/Loader';

const VARIANTS = {
    primary:   'bg-primary text-primary-foreground hover:bg-primary-hover',
    secondary: 'border border-field-border bg-card-bg text-foreground hover:bg-surface-hover',
    ghost:     'text-text-muted hover:bg-surface-hover hover:text-foreground',
    danger:    'border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20',
};

const SIZES = {
    md:   'h-10 px-4 sm:h-9 sm:px-3.5',
    sm:   'h-9 px-3 sm:h-8 sm:px-2.5',
    icon: 'size-10 sm:size-9',
};

/** Class string for elements that must look like a button but are links. */
export const buttonClass = ({ variant = 'secondary', size = 'md', className = '' } = {}) =>
    `inline-flex flex-shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

export default function Button({ variant, size, className, loading = false, disabled, type = 'button', children, ...props }) {
    return (
        <button type={type} disabled={disabled || loading} className={buttonClass({ variant, size, className })} {...props}>
            {loading && <Loader size={14} />}
            {children}
        </button>
    );
}
