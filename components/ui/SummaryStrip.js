import { CURRENCY, formatAmount, roundMoney } from '@/lib/format';

export function Stat({ label, value, note }) {
    return (
        <div className="bg-card-bg px-5 py-4">
            <dt className="text-[13px] text-text-muted">{label}</dt>
            <dd className="tabular mt-1 text-xl font-semibold tracking-tight text-foreground">{value}</dd>
            {note && <dd className="mt-0.5 text-[13px] text-text-subtle">{note}</dd>}
        </div>
    );
}

/** One leading amount beside smaller figures. headline: { label, amount, note } */
export default function SummaryStrip({ headline, stats }) {
    const negative = roundMoney(headline.amount) < 0;
    return (
        // The 1px gaps over a border-coloured background draw the dividers.
        <dl className="grid gap-px overflow-hidden rounded-xl border border-card-border bg-card-border lg:grid-cols-[1.1fr_2fr]">
            <div className="flex flex-col justify-center bg-card-bg px-5 py-5">
                <dt className="text-sm text-text-muted">{headline.label}</dt>
                <dd className={`tabular mt-1 whitespace-nowrap text-4xl font-semibold tracking-tight ${negative ? 'text-danger' : 'text-foreground'}`}>
                    {negative && '-'}<span className="text-xl font-medium text-text-muted">{CURRENCY}</span> {formatAmount(headline.amount)}
                </dd>
                <dd className="mt-1.5 text-[13px] text-text-muted">{headline.note}</dd>
            </div>
            <div className="grid grid-cols-2 gap-px">
                {stats.map(stat => <Stat key={stat.label} {...stat} />)}
            </div>
        </dl>
    );
}
