/** Thin horizontal bar. value runs from 0 to 1; the number itself is always shown as text nearby. */
export default function Meter({ value, color = 'bg-chart-1', className = '' }) {
    return (
        <div className={`h-1.5 overflow-hidden rounded-full bg-foreground/8 ${className}`} aria-hidden>
            <div className={`h-full rounded-full transition-[width] duration-300 ${color}`} style={{ width: `${Math.min(Math.max(value, 0), 1) * 100}%` }} />
        </div>
    );
}
