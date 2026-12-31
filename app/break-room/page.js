// app/break-room/page.js
'use client';
import { useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import SegmentedControl from '@/components/ui/SegmentedControl';
import ShutterSpeedGame from '@/components/ShutterSpeedGame';
import SnakeGame from '@/components/SnakeGame';

const GAMES = [
    { value: 'snake', label: 'Snake' },
    { value: 'shutter', label: 'Shutter speed' },
];

export default function BreakRoom() {
    const [game, setGame] = useState('snake');

    return (
        <div className="custom-scrollbar h-full overflow-y-auto px-4 py-6 md:px-8">
            <div className="mx-auto max-w-2xl space-y-6">
                <PageHeader title="Break room" description="Two quick games for between shoots.">
                    <SegmentedControl ariaLabel="Game" value={game} onChange={setGame} options={GAMES} />
                </PageHeader>
                {game === 'snake' ? <SnakeGame /> : <ShutterSpeedGame />}
            </div>
        </div>
    );
}
