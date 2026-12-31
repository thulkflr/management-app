// app/tasks/page.js
'use client';
import { Suspense } from 'react';
import KanbanBoard from '@/components/tasks/KanbanBoard';

export default function TasksPage() {
    return (
        <div className="h-full overflow-hidden px-4 pt-6 md:px-8">
            <Suspense>
                <KanbanBoard />
            </Suspense>
        </div>
    );
}
