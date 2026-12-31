// app/members/page.js
'use client';
import { Suspense, useMemo } from 'react';
import { Mail, Plus, Search, Users } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { useAdminPage } from '@/hooks/useAdmin';
import { useFilters } from '@/hooks/useFilters';
import { useRecordPanel } from '@/hooks/useRecordPanel';
import { formatShare, getPartnerShares } from '@/services/profitCalculator';
import { formatMoney, roundMoney } from '@/lib/format';
import ActionButtons from '@/components/ActionButtons';
import RecordPanel, { DetailList } from '@/components/RecordPanel';
import MemberForm from '@/components/members/MemberForm';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Dropdown from '@/components/ui/Dropdown';
import EmptyState from '@/components/ui/EmptyState';
import FilterBar from '@/components/ui/FilterBar';
import Meter from '@/components/ui/Meter';
import Page, { PageLoading } from '@/components/ui/Page';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import SummaryStrip from '@/components/ui/SummaryStrip';

const PAGE_SIZE = 10;
const NO_FILTERS = { query: '', role: 'all' };

const roleOf = (member) => member.role || 'Partner';
const profitClass = (profit) => (profit < 0 ? 'text-danger' : '');

function MemberList({ shares, panel }) {
    return (
        <div className="overflow-hidden rounded-xl border border-card-border bg-card-bg">
            {/* Phones */}
            <ul className="divide-y divide-card-border md:hidden">
                {shares.map(({ member, percentage, profit }) => (
                    <li key={member.id}>
                        <button type="button" onClick={() => panel.openView(member)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                            <Avatar name={member.name} />
                            <span className="min-w-0 flex-1">
                                <span dir="auto" className="block truncate text-left text-sm font-medium">{member.name}</span>
                                <span className="mt-0.5 block truncate text-[13px] text-text-muted">{roleOf(member)}</span>
                            </span>
                            <span className="tabular flex-shrink-0 text-right">
                                <span className={`block text-sm font-medium ${profitClass(profit)}`}>{formatMoney(profit)}</span>
                                <span className="mt-0.5 block text-[13px] text-text-muted">{formatShare(percentage)} share</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            {/* Tablet and up */}
            <table className="hidden w-full table-fixed text-sm md:table">
                <thead>
                    <tr className="border-b border-card-border text-left text-[13px] text-text-muted">
                        <th className="px-4 py-2.5 font-normal">Member</th>
                        <th className="w-[17%] px-4 py-2.5 font-normal">Role</th>
                        <th className="w-[16%] px-4 py-2.5 text-right font-normal">Invested</th>
                        <th className="w-[19%] px-4 py-2.5 font-normal">Share</th>
                        <th className="w-[16%] px-4 py-2.5 text-right font-normal">Profit share</th>
                        <th className="w-24 px-4 py-2.5"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                    {shares.map(({ member, percentage, profit, totalInvestedAmount }) => (
                        <tr key={member.id} onClick={() => panel.openView(member)} className="cursor-pointer transition-colors hover:bg-surface-raised">
                            <td className="px-4 py-2.5">
                                <div className="flex items-center gap-3">
                                    <Avatar name={member.name} />
                                    <div className="min-w-0">
                                        <button type="button" dir="auto" onClick={event => { event.stopPropagation(); panel.openView(member); }} className="block max-w-full truncate rounded text-left font-medium">
                                            {member.name}
                                        </button>
                                        {member.email && <span className="block truncate text-[13px] text-text-muted">{member.email}</span>}
                                    </div>
                                </div>
                            </td>
                            <td className="truncate px-4 py-2.5 text-text-muted">{roleOf(member)}</td>
                            <td className="tabular whitespace-nowrap px-4 py-2.5 text-right text-text-muted">{formatMoney(totalInvestedAmount)}</td>
                            <td className="px-4 py-2.5">
                                <div className="flex items-center gap-2.5">
                                    <Meter value={percentage} className="flex-1" />
                                    <span className="tabular w-12 text-right">{formatShare(percentage)}</span>
                                </div>
                            </td>
                            <td className={`tabular whitespace-nowrap px-4 py-2.5 text-right font-medium ${profitClass(profit)}`}>{formatMoney(profit)}</td>
                            <td className="px-4 py-2.5">
                                <div className="flex justify-end">
                                    <ActionButtons onEdit={() => panel.openEdit(member)} onDelete={() => panel.remove(member)} />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function MemberDetails({ share }) {
    const { member, percentage, profit, totalInvestedAmount } = share;
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3.5">
                <Avatar name={member.name} size="lg" />
                <div className="min-w-0">
                    <h3 dir="auto" className="truncate text-left text-xl font-semibold tracking-tight">{member.name}</h3>
                    <p className="text-sm text-text-muted">{roleOf(member)}</p>
                </div>
            </div>
            <DetailList rows={[
                ['Email', member.email
                    ? <a href={`mailto:${member.email}`} className="inline-flex items-center gap-1.5 text-brand-accent underline-offset-4 hover:underline"><Mail size={14} aria-hidden /> {member.email}</a>
                    : 'None'],
                ['Invested', formatMoney(totalInvestedAmount)],
                ['Share', formatShare(percentage)],
                ['Profit share', <span key="profit" className={`font-medium ${profitClass(profit)}`}>{formatMoney(profit)}</span>],
            ]} />
            <p className="text-[13px] text-text-muted">The share is this member’s part of all invested capital. It splits the net profit.</p>
        </div>
    );
}

function Members() {
    const { data, loading, netProfit, totalCapital } = useAppContext();
    const { members } = data;
    const { filters, setFilter, clearFilters, hasFilters, setPage, paginate } = useFilters(NO_FILTERS);
    const panel = useRecordPanel({ type: 'Members', path: '/members', noun: 'member', records: members, nameOf: m => m.name });

    const shares = useMemo(
        () => getPartnerShares(members, netProfit).sort((a, b) =>
            b.percentage - a.percentage || String(a.member.name || '').localeCompare(String(b.member.name || ''))),
        [members, netProfit],
    );
    const roles = [...new Set(members.map(roleOf))].sort();
    const invested = shares.reduce((sum, share) => sum + share.totalInvestedAmount, 0);
    const unassigned = roundMoney(totalCapital - invested);

    const q = filters.query.trim().toLowerCase();
    const visible = shares.filter(({ member }) =>
        (!q || `${member.name || ''} ${member.email || ''} ${member.role || ''}`.toLowerCase().includes(q))
        && (filters.role === 'all' || roleOf(member) === filters.role));
    const { page, rows } = paginate(visible, PAGE_SIZE);

    if (loading && members.length === 0) return <PageLoading label="Loading members" />;

    return (
        <Page>
            <PageHeader title="Members" description={`${members.length} on the team`}>
                <Button variant="primary" onClick={() => panel.openNew()}><Plus size={16} /> New member</Button>
            </PageHeader>

            <SummaryStrip
                headline={{ label: 'Net profit to share', amount: netProfit, note: 'Split by how much each member invested' }}
                stats={[
                    { label: 'Invested capital', value: formatMoney(invested), note: unassigned > 0 ? `${formatMoney(unassigned)} more has no contributor` : undefined },
                    { label: 'Members with a share', value: shares.filter(share => share.percentage > 0).length },
                ]}
            />

            <FilterBar filters={filters} onChange={setFilter} onClear={clearFilters} hasFilters={hasFilters} placeholder="Search members">
                <Dropdown
                    className="flex-1 sm:w-52 sm:flex-none"
                    ariaLabel="Role"
                    value={filters.role}
                    onChange={role => setFilter({ role })}
                    options={[{ value: 'all', label: 'All roles' }, ...roles]}
                />
            </FilterBar>

            {visible.length === 0 ? (
                <div className="rounded-xl border border-card-border bg-card-bg">
                    {members.length === 0 ? (
                        <EmptyState icon={Users} title="No members yet" className="py-20"
                            action={<Button variant="primary" onClick={() => panel.openNew()}><Plus size={16} /> New member</Button>}>
                            Add the team to assign tasks and track invested capital.
                        </EmptyState>
                    ) : (
                        <EmptyState icon={Search} title="No members match these filters" className="py-20"
                            action={<Button onClick={clearFilters}>Clear filters</Button>} />
                    )}
                </div>
            ) : (
                <>
                    <MemberList shares={rows} panel={panel} />
                    <Pagination page={page} pageSize={PAGE_SIZE} total={visible.length} onChange={setPage} />
                </>
            )}

            <RecordPanel
                panel={panel}
                details={member => <MemberDetails share={shares.find(share => share.member === member)} />}
                form={props => <MemberForm key={panel.selected?.id ?? 'new'} member={panel.selected} {...props} />}
            />
        </Page>
    );
}

export default function MembersPage() {
    const canView = useAdminPage('members');
    if (!canView) return null;
    return (
        <Suspense fallback={<PageLoading label="Loading members" />}>
            <Members />
        </Suspense>
    );
}
