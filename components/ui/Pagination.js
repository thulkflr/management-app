import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function Pagination({ page, pageSize, total, onChange }) {
    const pages = Math.ceil(total / pageSize);
    if (pages <= 1) return null;

    const from = (page - 1) * pageSize + 1;
    const to = Math.min(page * pageSize, total);

    return (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
            <p className="tabular text-[13px] text-text-muted">{from} to {to} of {total}</p>
            <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => onChange(page - 1)} disabled={page === 1}>
                    <ChevronLeft size={15} /> Previous
                </Button>
                <Button size="sm" onClick={() => onChange(page + 1)} disabled={page === pages}>
                    Next <ChevronRight size={15} />
                </Button>
            </div>
        </nav>
    );
}
