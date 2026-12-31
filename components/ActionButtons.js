'use client';
import { Pencil, Trash2, Eye } from 'lucide-react';

function Btn({ onClick, icon: Icon, title, hover }) {
    return (
        <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onClick(); }}
            className={`flex size-9 items-center justify-center rounded-md text-text-subtle transition-colors sm:size-8 ${hover}`}
            title={title}
            aria-label={title}
        >
            <Icon size={15} />
        </button>
    );
}

export default function ActionButtons({ onView, onEdit, onDelete }) {
    if (!onView && !onEdit && !onDelete) return null;

    return (
        <div className="flex items-center">
            {onView && <Btn onClick={onView} icon={Eye} title="View" hover="hover:bg-surface-hover hover:text-foreground" />}
            {onEdit && <Btn onClick={onEdit} icon={Pencil} title="Edit" hover="hover:bg-surface-hover hover:text-foreground" />}
            {onDelete && <Btn onClick={onDelete} icon={Trash2} title="Delete" hover="hover:bg-danger/10 hover:text-danger" />}
        </div>
    );
}
