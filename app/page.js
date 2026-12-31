// app/page.js
'use client';
import { useMemo } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { CalendarDays, FolderKanban, Lightbulb, ListChecks, Plus, Users } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { formatShare, getPartnerShares } from '@/services/profitCalculator';
import { getProjectStatus } from '@/constants/projectConstants';
import { getTransactionType } from '@/constants/transactionConstants';
import { byDateDesc, formatMoney, formatShortDate, formatTime, parseAmount, toDate } from '@/lib/format';
import { isPacked } from '@/lib/checklist';
import CashflowChart from '@/components/dashboard/CashflowChart';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import Meter from '@/components/ui/Meter';
import PageHeader from '@/components/ui/PageHeader';
import SummaryStrip, { Stat } from '@/components/ui/SummaryStrip';
import { buttonClass } from '@/components/ui/Button';

function greeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
}

function CardLink({ href, children }) {
    return (
        <Link href={href} className="flex-shrink-0 rounded text-[13px] text-text-muted underline-offset-4 hover:text-foreground hover:underline">
            {children}
        </Link>
    );
}

function StudioSummary({ projects, checklist, ideas }) {
    const open = projects.filter(p => ['planned', 'in_progress'].includes(getProjectStatus(p.status).value)).length;

    return (
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-card-border bg-card-border lg:grid-cols-4">
            <Stat label="Open projects" value={open} note="Planned or in progress" />
            <Stat label="All projects" value={projects.length} />
            <Stat label="Gear packed" value={`${checklist.filter(isPacked).length} of ${checklist.length}`} />
            <Stat label="Ideas" value={ideas.length} />
        </dl>
    );
}

// ── Cards ────────────────────────────────────────────────────────────────────
function UpcomingShoots({ projects }) {
    const upcoming = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return projects
            .filter(p => getProjectStatus(p.status).value !== 'completed' && toDate(p.date) >= today)
            .sort((a, b) => toDate(a.date) - toDate(b.date))
            .slice(0, 4);
    }, [projects]);

    return (
        <Card title="Upcoming shoots" action={<CardLink href="/projects">All projects</CardLink>} bodyClassName="p-2 pt-3">
            {upcoming.length === 0 ? (
                <EmptyState icon={CalendarDays} title="Nothing scheduled"
                    action={<Link href="/projects?new=1" className={buttonClass({ size: 'sm' })}><Plus size={15} /> New project</Link>}>
                    Open projects with a future date appear here.
                </EmptyState>
            ) : (
                <ul>
                    {upcoming.map(project => {
                        const date = toDate(project.date);
                        return (
                            <li key={project.id}>
                                <Link href={`/projects?id=${encodeURIComponent(project.id)}`} className="flex items-center gap-3.5 rounded-lg px-3 py-2 transition-colors hover:bg-surface-hover">
                                    <span className="flex w-10 flex-shrink-0 flex-col items-center">
                                        <span className="text-xs text-brand-accent">{date.toLocaleDateString('en-US', { month: 'short' })}</span>
                                        <span className="tabular text-lg font-semibold leading-tight">{date.getDate()}</span>
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span dir="auto" className="block truncate text-left text-sm font-medium">{project.title}</span>
                                        <span className="block truncate text-[13px] text-text-muted">
                                            {date.toLocaleDateString('en-US', { weekday: 'long' })}, {formatTime(project.date)}
                                            {project.createdBy && ` · ${project.createdBy}`}
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}

function RecentTransactions({ transactions }) {
    const recent = useMemo(() => transactions.filter(t => t?.date).sort(byDateDesc).slice(0, 5), [transactions]);

    return (
        <Card title="Recent transactions" action={<CardLink href="/wallet">Open wallet</CardLink>}>
            {recent.length === 0 ? <EmptyState title="No transactions yet" /> : (
                <ul className="-my-2 divide-y divide-card-border">
                    {recent.map(tx => {
                        const { icon: Icon, iconClass, sign } = getTransactionType(tx.type);
                        return (
                            <li key={tx.id} className="flex items-center gap-3 py-2.5">
                                <Icon size={17} className={`flex-shrink-0 ${iconClass}`} aria-hidden />
                                <span dir="auto" className="min-w-0 flex-1 truncate text-left text-sm">{tx.category || tx.description || 'Transaction'}</span>
                                <span className="flex-shrink-0 text-[13px] text-text-muted">{formatShortDate(tx.date)}</span>
                                <span className="tabular min-w-28 flex-shrink-0 text-right text-sm font-medium">{sign}{formatMoney(parseAmount(tx.amount))}</span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}

function PartnerShares({ members, netProfit }) {
    const shares = useMemo(() => getPartnerShares(members, netProfit), [members, netProfit]);

    return (
        <Card title="Partner shares" description="Net profit split by invested capital" action={<CardLink href="/members">Members</CardLink>}>
            {shares.length === 0 ? <EmptyState icon={Users} title="No partners yet" /> : (
                <ul className="space-y-3.5">
                    {shares.map(({ member, percentage, profit }) => (
                        <li key={member.id}>
                            <div className="flex items-baseline gap-3 text-sm">
                                <span dir="auto" className="min-w-0 flex-1 truncate text-left">{member.name}</span>
                                <span className="tabular text-[13px] text-text-muted">{formatShare(percentage)}</span>
                                <span className={`tabular min-w-28 text-right font-medium ${profit < 0 ? 'text-danger' : ''}`}>{formatMoney(profit)}</span>
                            </div>
                            <Meter value={percentage} className="mt-1.5" />
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}

function LatestProjects({ projects }) {
    const latest = useMemo(() => [...projects].sort(byDateDesc).slice(0, 5), [projects]);

    return (
        <Card title="Latest projects" action={<CardLink href="/projects">All projects</CardLink>} bodyClassName="p-2 pt-3">
            {latest.length === 0 ? <EmptyState icon={FolderKanban} title="No projects yet" /> : (
                <ul>
                    {latest.map(project => {
                        const status = getProjectStatus(project.status);
                        return (
                            <li key={project.id}>
                                <Link href={`/projects?id=${encodeURIComponent(project.id)}`} className="flex min-h-10 items-center gap-3 rounded-lg px-3 py-1.5 transition-colors hover:bg-surface-hover">
                                    <span dir="auto" className="min-w-0 flex-1 truncate text-left text-sm">{project.title}</span>
                                    <Badge tone={status.tone}>{status.label}</Badge>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}

function GearProgress({ checklist }) {
    const missing = checklist.filter(item => !isPacked(item));
    const packed = checklist.length - missing.length;

    return (
        <Card title="Gear checklist" action={<CardLink href="/checklist">Open checklist</CardLink>}>
            {checklist.length === 0 ? <EmptyState icon={ListChecks} title="No gear listed yet" /> : (
                <>
                    <p className="text-sm"><span className="tabular text-xl font-semibold tracking-tight">{packed}</span> <span className="text-text-muted">of {checklist.length} packed</span></p>
                    <Meter value={packed / checklist.length} color="bg-success" className="mt-2.5" />
                    {missing.length > 0 ? (
                        <>
                            <p className="mt-4 text-[13px] text-text-muted">Still to pack</p>
                            <ul className="mt-1.5 space-y-1.5 text-sm">
                                {missing.slice(0, 3).map(item => <li key={item.id} dir="auto" className="truncate text-left">{item.name || item.title}</li>)}
                            </ul>
                            {missing.length > 3 && <p className="mt-1.5 text-[13px] text-text-subtle">and {missing.length - 3} more</p>}
                        </>
                    ) : <p className="mt-4 text-sm text-success">Everything is packed.</p>}
                </>
            )}
        </Card>
    );
}

function IdeasByCategory({ ideas }) {
    const counts = useMemo(() => {
        const map = new Map();
        ideas.forEach(idea => {
            const category = idea.category || 'Uncategorised';
            map.set(category, (map.get(category) || 0) + 1);
        });
        return [...map].sort((a, b) => b[1] - a[1]).slice(0, 5);
    }, [ideas]);

    return (
        <Card title="Ideas by category" action={<CardLink href="/ideas">All ideas</CardLink>}>
            {counts.length === 0 ? <EmptyState icon={Lightbulb} title="No ideas yet" /> : (
                <ul className="space-y-2.5 text-sm">
                    {counts.map(([category, count]) => (
                        <li key={category} className="flex items-center gap-3">
                            <span dir="auto" className="w-2/5 truncate text-left">{category}</span>
                            <Meter value={count / counts[0][1]} color="bg-chart-2" className="flex-1" />
                            <span className="tabular w-6 text-right text-text-muted">{count}</span>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}

// ── Page ─────────────────────────────────────────────────────────────────────
const PAGE = 'mx-auto max-w-6xl space-y-5';

export default function Dashboard() {
    const { data, loading, totalIncome, totalExpenses, totalCapital, netProfit, remainingMoney } = useAppContext();
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === 'Admin';
    const firstName = session?.user?.name?.split(' ')[0];

    if (loading) return (
        <div className="h-full overflow-hidden px-4 py-6 md:px-8" role="status" aria-label="Loading dashboard">
            <div className={PAGE}>
                <div className="skeleton h-13 w-64" />
                <div className="skeleton h-38" />
                <div className="grid gap-5 lg:grid-cols-3">
                    <div className="skeleton h-80 lg:col-span-2" />
                    <div className="skeleton h-80" />
                </div>
            </div>
        </div>
    );

    const { members, transactions, projects, ideas, checklist } = data;

    return (
        <div className="custom-scrollbar h-full overflow-y-auto px-4 py-6 md:px-8">
            <div className={PAGE}>
                <PageHeader
                    title={firstName ? `${greeting()}, ${firstName}` : greeting()}
                    description={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                >
                    <Link href="/projects?new=1" className={buttonClass({ variant: 'primary' })}><Plus size={16} /> New project</Link>
                </PageHeader>

                {isAdmin ? (
                    <>
                        <SummaryStrip
                            headline={{ label: 'Net profit', amount: netProfit, note: 'All-time revenue less expenses' }}
                            stats={[
                                { label: 'Revenue', value: formatMoney(totalIncome) },
                                { label: 'Expenses', value: formatMoney(totalExpenses) },
                                { label: 'Cash on hand', value: formatMoney(remainingMoney) },
                                { label: 'Partner capital', value: formatMoney(totalCapital) },
                            ]}
                        />
                        <div className="grid gap-5 lg:grid-cols-3">
                            <CashflowChart transactions={transactions} className="lg:col-span-2" />
                            <UpcomingShoots projects={projects} />
                        </div>
                        <div className="grid gap-5 lg:grid-cols-2">
                            <RecentTransactions transactions={transactions} />
                            <PartnerShares members={members} netProfit={netProfit} />
                        </div>
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            <LatestProjects projects={projects} />
                            <GearProgress checklist={checklist} />
                            <IdeasByCategory ideas={ideas} />
                        </div>
                    </>
                ) : (
                    <>
                        <StudioSummary projects={projects} checklist={checklist} ideas={ideas} />
                        <div className="grid gap-5 lg:grid-cols-2">
                            <UpcomingShoots projects={projects} />
                            <LatestProjects projects={projects} />
                            <GearProgress checklist={checklist} />
                            <IdeasByCategory ideas={ideas} />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
