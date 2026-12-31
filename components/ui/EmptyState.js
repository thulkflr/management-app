export default function EmptyState({ icon: Icon, title, children, action, className = 'py-10' }) {
    return (
        <div className={`flex flex-col items-center justify-center text-center ${className}`}>
            {Icon && <Icon size={22} strokeWidth={1.75} className="mb-3 text-text-subtle" aria-hidden />}
            <p className="text-sm font-medium text-foreground">{title}</p>
            {children && <p className="mt-1 max-w-xs text-[13px] text-text-muted">{children}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
