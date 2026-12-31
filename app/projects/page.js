// app/projects/page.js
'use client';
import { Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { format } from 'date-fns';
import { CalendarDays, FolderKanban, Pencil, Plus, Rows3, Search, Trash2, X } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { PROJECT_CATEGORIES, PROJECT_STATUSES, getProjectStatus } from '@/constants/projectConstants';
import { formatDate, formatTime, toDate } from '@/lib/format';
import ActionButtons from '@/components/ActionButtons';
import ConfirmDialog from '@/components/ConfirmDialog';
import ProjectCalendar from '@/components/projects/ProjectCalendar';
import ProjectForm from '@/components/projects/ProjectForm';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Dropdown from '@/components/ui/Dropdown';
import EmptyState from '@/components/ui/EmptyState';
import { SearchInput } from '@/components/ui/Field';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import SegmentedControl from '@/components/ui/SegmentedControl';
import SidePanel from '@/components/ui/SidePanel';
import { useToast } from '@/components/ui/Toast';

const PAGE_SIZE = 10;
const FORM_ID = 'project-form';
const NO_FILTERS = { query: '', status: 'all', category: 'all', from: '', to: '' };

/** `day` is yyyy-MM-dd when it comes from the calendar; otherwise start from now. */
const newProject = (day) => ({
    title: '',
    description: '',
    category: 'Event',
    status: 'planned',
    date: /^\d{4}-\d{2}-\d{2}$/.test(day) ? `${day}T10:00` : format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    createdBy: '',
});

// Which panel is open lives in the URL (?new=1, ?id=…, ?id=…&edit=1), so the
// dashboard, Ctrl+K and the Back button can all open and close it.
const setPanelUrl = (params) => {
    const search = new URLSearchParams(params).toString();
    window.history.pushState(null, '', search ? `/projects?${search}` : '/projects');
};
const openNew = (day) => setPanelUrl({ new: day ? format(day, 'yyyy-MM-dd') : '1' });
const openView = (project) => setPanelUrl({ id: project.id });
const openEdit = (project) => setPanelUrl({ id: project.id, edit: '1' });
const closePanel = () => setPanelUrl({});

function ProjectDetails({ project }) {
    const status = getProjectStatus(project.status);
    const time = formatTime(project.date);
    const rows = [
        ['Status', <Badge key="status" tone={status.tone} dot>{status.label}</Badge>],
        ['Category', project.category || 'None'],
        ['Date', formatDate(project.date)],
        ...(time ? [['Time', time]] : []),
        ['Photographer', project.createdBy || 'Unassigned'],
    ];

    return (
        <div className="space-y-6">
            <h3 dir="auto" className="text-left text-xl font-semibold leading-snug tracking-tight">{project.title}</h3>
            <dl className="divide-y divide-card-border border-y border-card-border text-sm">
                {rows.map(([label, value]) => (
                    <div key={label} className="flex min-h-11 items-center gap-4 py-2">
                        <dt className="w-28 flex-shrink-0 text-text-muted">{label}</dt>
                        <dd className="min-w-0 break-words">{value}</dd>
                    </div>
                ))}
            </dl>
            <div>
                <h4 className="mb-1.5 text-sm text-text-muted">Description</h4>
                {project.description
                    ? <p dir="auto" className="whitespace-pre-wrap text-left text-sm leading-relaxed">{project.description}</p>
                    : <p className="text-sm text-text-subtle">No description added.</p>}
            </div>
        </div>
    );
}

function ProjectList({ projects, onDelete }) {
    return (
        <div className="overflow-hidden rounded-xl border border-card-border bg-card-bg">
            {/* Phones */}
            <ul className="divide-y divide-card-border md:hidden">
                {projects.map(project => {
                    const status = getProjectStatus(project.status);
                    return (
                        <li key={project.id}>
                            <button type="button" onClick={() => openView(project)} className="flex w-full items-start gap-3 px-4 py-3 text-left">
                                <span className="min-w-0 flex-1">
                                    <span dir="auto" className="block truncate text-left text-sm font-medium">{project.title}</span>
                                    <span className="mt-0.5 block truncate text-[13px] text-text-muted">{formatDate(project.date)} · {project.createdBy || 'Unassigned'}</span>
                                </span>
                                <Badge tone={status.tone}>{status.label}</Badge>
                            </button>
                        </li>
                    );
                })}
            </ul>

            {/* Tablet and up */}
            <table className="hidden w-full table-fixed text-sm md:table">
                <thead>
                    <tr className="border-b border-card-border text-left text-[13px] text-text-muted">
                        <th className="px-4 py-2.5 font-normal">Project</th>
                        <th className="w-[20%] px-4 py-2.5 font-normal">Photographer</th>
                        <th className="w-32 px-4 py-2.5 font-normal">Date</th>
                        <th className="w-34 px-4 py-2.5 font-normal">Status</th>
                        <th className="w-24 px-4 py-2.5"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                    {projects.map(project => {
                        const status = getProjectStatus(project.status);
                        return (
                            <tr key={project.id} onClick={() => openView(project)} className="cursor-pointer transition-colors hover:bg-surface-raised">
                                <td className="px-4 py-2.5">
                                    <button type="button" dir="auto" onClick={event => { event.stopPropagation(); openView(project); }} className="block max-w-full truncate rounded text-left font-medium">
                                        {project.title}
                                    </button>
                                    <span className="block truncate text-[13px] text-text-muted">{project.category}</span>
                                </td>
                                <td className="truncate px-4 py-2.5">
                                    {project.createdBy || <span className="text-text-subtle">Unassigned</span>}
                                </td>
                                <td className="tabular whitespace-nowrap px-4 py-2.5 text-text-muted">{formatDate(project.date)}</td>
                                <td className="px-4 py-2.5"><Badge tone={status.tone} dot>{status.label}</Badge></td>
                                <td className="px-4 py-2.5">
                                    <div className="flex justify-end">
                                        <ActionButtons onEdit={() => openEdit(project)} onDelete={() => onDelete(project)} />
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function ProjectsLoading() {
    return (
        <div className="h-full overflow-hidden px-4 py-6 md:px-8" role="status" aria-label="Loading projects">
            <div className="mx-auto max-w-6xl space-y-5">
                <div className="skeleton h-13 w-48" />
                <div className="skeleton h-10" />
                <div className="skeleton h-96" />
            </div>
        </div>
    );
}

function Projects() {
    const { data, loading, addRecord, updateRecord, deleteRecord } = useAppContext();
    const toast = useToast();
    const params = useSearchParams();

    const [view, setView] = useState('list');
    const [filters, setFilters] = useState(NO_FILTERS);
    const [showDates, setShowDates] = useState(false);
    const [page, setPage] = useState(1);
    const [isSaving, setIsSaving] = useState(false);
    const [confirm, setConfirm] = useState(null);
    const isDirty = useRef(false);
    const setDirty = useCallback((dirty) => { isDirty.current = dirty; }, []);

    const setFilter = (changes) => { setFilters(prev => ({ ...prev, ...changes })); setPage(1); };
    const clearFilters = () => { setFilters(NO_FILTERS); setPage(1); };
    const hasFilters = Object.keys(NO_FILTERS).some(key => filters[key] !== NO_FILTERS[key]);

    // Everything except the status filter, so the status tabs can show counts.
    const matching = useMemo(() => {
        const q = filters.query.trim().toLowerCase();
        return data.projects
            .filter(p => {
                if (q && !`${p.title || ''} ${p.description || ''} ${p.createdBy || ''}`.toLowerCase().includes(q)) return false;
                if (filters.category !== 'all' && p.category !== filters.category) return false;
                const day = String(p.date || '').slice(0, 10);
                if (filters.from && day < filters.from) return false;
                if (filters.to && day > filters.to) return false;
                return true;
            })
            .sort((a, b) => (toDate(b.date)?.getTime() ?? 0) - (toDate(a.date)?.getTime() ?? 0));
    }, [data.projects, filters]);

    const visible = filters.status === 'all' ? matching : matching.filter(p => getProjectStatus(p.status).value === filters.status);
    const statusTabs = [
        { value: 'all', label: 'All', count: matching.length },
        ...PROJECT_STATUSES.map(({ value, label }) => ({
            value, label, count: matching.filter(p => getProjectStatus(p.status).value === value).length,
        })),
    ];

    // Deleting the last row of the last page must not leave an empty page behind.
    const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / PAGE_SIZE)));
    const inProgress = data.projects.filter(p => getProjectStatus(p.status).value === 'in_progress').length;

    const newParam = params.get('new');
    const selected = data.projects.find(p => String(p.id) === params.get('id'));
    const mode = newParam ? 'new' : selected ? (params.get('edit') ? 'edit' : 'view') : null;

    const requestClose = () => {
        if (isSaving) return;
        if (mode === 'view' || !isDirty.current) return closePanel();
        setConfirm({
            title: 'Discard changes?',
            message: 'What you typed in this form has not been saved.',
            confirmLabel: 'Discard',
            cancelLabel: 'Keep editing',
            onConfirm: () => { setConfirm(null); closePanel(); },
        });
    };

    const handleSubmit = async (form) => {
        setIsSaving(true);
        try {
            if (mode === 'edit') {
                await updateRecord('Projects', selected.id, form);
                toast.success('Changes saved');
            } else {
                await addRecord('Projects', form);
                toast.success('Project created');
            }
            closePanel();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = (project) => setConfirm({
        title: 'Delete project?',
        message: `“${project.title}” will be removed for everyone. This cannot be undone.`,
        confirmLabel: 'Delete project',
        onConfirm: async () => {
            try {
                await deleteRecord('Projects', project.id);
                if (mode) closePanel();
                toast.success('Project deleted');
            } catch (err) {
                toast.error(err.message);
            }
            setConfirm(null);
        },
    });

    // Saving reloads the data too; only the first load replaces the page.
    if (loading && data.projects.length === 0) return <ProjectsLoading />;

    return (
        <div className="custom-scrollbar h-full overflow-y-auto px-4 py-6 md:px-8">
            <div className="mx-auto max-w-6xl space-y-5">
                <PageHeader title="Projects" description={`${data.projects.length} in total, ${inProgress} in progress`}>
                    <Button variant="primary" onClick={() => openNew()}><Plus size={16} /> New project</Button>
                </PageHeader>

                <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="scrollbar-hide -mx-4 max-w-[100vw] overflow-x-auto px-4 md:mx-0 md:px-0">
                            <SegmentedControl ariaLabel="Status" value={filters.status} onChange={status => setFilter({ status })} options={statusTabs} />
                        </div>
                        <SegmentedControl ariaLabel="View" value={view} onChange={setView}
                            options={[{ value: 'list', label: 'List', icon: Rows3 }, { value: 'calendar', label: 'Calendar', icon: CalendarDays }]} />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <SearchInput value={filters.query} onChange={query => setFilter({ query })} placeholder="Search projects" className="min-w-0 basis-full sm:flex-1 sm:basis-0" />
                        <Dropdown
                            className="flex-1 sm:w-52 sm:flex-none"
                            ariaLabel="Category"
                            value={filters.category}
                            onChange={category => setFilter({ category })}
                            options={[{ value: 'all', label: 'All categories' }, ...PROJECT_CATEGORIES]}
                        />
                        <Button className="h-10!" aria-expanded={showDates} onClick={() => setShowDates(show => !show)}>
                            <CalendarDays size={16} /> Dates
                            {(filters.from || filters.to) && <span className="size-1.5 rounded-full bg-brand-accent" />}
                        </Button>
                        {hasFilters && <Button variant="ghost" className="h-10!" onClick={clearFilters}><X size={15} /> Clear</Button>}
                    </div>

                    {showDates && (
                        <div className="animate-in slide-in-from-top-2 flex flex-wrap gap-3">
                            {[['from', 'From'], ['to', 'To']].map(([key, label]) => (
                                <label key={key} className="flex min-w-0 flex-1 items-center gap-2 text-[13px] text-text-muted sm:flex-none">
                                    {label}
                                    <input type="date" value={filters[key]} onChange={e => setFilter({ [key]: e.target.value })} className="field-input" />
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                {data.projects.length === 0 ? (
                    <div className="rounded-xl border border-card-border bg-card-bg">
                        <EmptyState icon={FolderKanban} title="No projects yet" className="py-20"
                            action={<Button variant="primary" onClick={() => openNew()}><Plus size={16} /> New project</Button>}>
                            Add your first shoot to see it here and on the calendar.
                        </EmptyState>
                    </div>
                ) : view === 'calendar' ? (
                    <ProjectCalendar projects={visible} onOpen={openView} onCreate={openNew} />
                ) : visible.length === 0 ? (
                    <div className="rounded-xl border border-card-border bg-card-bg">
                        <EmptyState icon={Search} title="No projects match these filters" className="py-20"
                            action={<Button onClick={clearFilters}>Clear filters</Button>} />
                    </div>
                ) : (
                    <>
                        <ProjectList projects={visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)} onDelete={handleDelete} />
                        <Pagination page={currentPage} pageSize={PAGE_SIZE} total={visible.length} onChange={setPage} />
                    </>
                )}
            </div>

            <SidePanel
                isOpen={!!mode}
                onClose={requestClose}
                title={mode === 'new' ? 'New project' : mode === 'edit' ? 'Edit project' : 'Project'}
                footer={mode === 'view' ? (
                    <>
                        <Button variant="primary" onClick={() => openEdit(selected)}><Pencil size={15} /> Edit</Button>
                        <Button variant="ghost" className="ml-auto hover:text-danger!" onClick={() => handleDelete(selected)}><Trash2 size={15} /> Delete</Button>
                    </>
                ) : (
                    <>
                        <Button variant="primary" type="submit" form={FORM_ID} loading={isSaving}>{mode === 'edit' ? 'Save changes' : 'Create project'}</Button>
                        <Button variant="ghost" onClick={requestClose} disabled={isSaving}>Cancel</Button>
                    </>
                )}
            >
                {mode === 'view' && <ProjectDetails project={selected} />}
                {(mode === 'edit' || mode === 'new') && (
                    <ProjectForm
                        key={mode === 'edit' ? selected.id : `new-${newParam}`}
                        id={FORM_ID}
                        initial={mode === 'edit' ? { ...selected } : newProject(newParam)}
                        onSubmit={handleSubmit}
                        onDirtyChange={setDirty}
                    />
                )}
            </SidePanel>

            <ConfirmDialog
                isOpen={!!confirm}
                title={confirm?.title}
                message={confirm?.message}
                confirmLabel={confirm?.confirmLabel}
                cancelLabel={confirm?.cancelLabel}
                onCancel={() => setConfirm(null)}
                onConfirm={confirm?.onConfirm}
            />
        </div>
    );
}

export default function ProjectsPage() {
    return (
        <Suspense fallback={<ProjectsLoading />}>
            <Projects />
        </Suspense>
    );
}
