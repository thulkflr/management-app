export default function PageHeader({ title, description, children }) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
                {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
            </div>
            {children && <div className="flex items-center gap-2">{children}</div>}
        </header>
    );
}
