export default function Card({ title, description, action, className = '', bodyClassName = 'p-5', children }) {
    return (
        <section className={`flex min-w-0 flex-col rounded-xl border border-card-border bg-card-bg ${className}`}>
            {title && (
                <header className="flex items-start justify-between gap-3 px-5 pt-4">
                    <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
                        {description && <p className="mt-0.5 text-[13px] text-text-muted">{description}</p>}
                    </div>
                    {action}
                </header>
            )}
            <div className={`flex-1 ${bodyClassName}`}>{children}</div>
        </section>
    );
}
