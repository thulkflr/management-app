'use client';
import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useStoredState } from '@/hooks/useStoredState';

const RATINGS = [
    { under: 220, text: 'Pin sharp, like 1/8000 s' },
    { under: 320, text: 'Crisp, like 1/4000 s' },
    { under: 450, text: 'Good shot, like 1/1000 s' },
    { under: Infinity, text: 'A little motion blur, like 1/250 s' },
];

const TONES = {
    idle:    'border-card-border bg-accent-slate',
    waiting: 'border-warning/50 bg-warning/8',
    ready:   'border-success bg-success/20',
    early:   'border-danger/50 bg-danger/8',
    result:  'border-field-border bg-accent-slate',
};

export default function ShutterSpeedGame() {
    const [phase, setPhase] = useState('idle');
    const [reaction, setReaction] = useState(null);
    const [storedBest, setStoredBest] = useStoredState('photobiz_shutter_best', '');
    const best = Number(storedBest);
    const readyAt = useRef(0);
    const timer = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), []);

    const press = (event) => {
        if (phase === 'waiting') {
            clearTimeout(timer.current);
            setPhase('early');
        } else if (phase === 'ready') {
            const elapsed = Math.round(event.timeStamp - readyAt.current);
            setReaction(elapsed);
            setPhase('result');
            if (!best || elapsed < best) setStoredBest(String(elapsed));
        } else {
            setPhase('waiting');
            timer.current = setTimeout(() => {
                readyAt.current = performance.now();
                setPhase('ready');
            }, 1800 + Math.random() * 2400);
        }
    };

    const [title, text] = {
        idle:    ['Press to start', 'Then press again the moment the frame turns green.'],
        waiting: ['Focusing', 'Wait for green.'],
        ready:   ['Shoot!', 'Now!'],
        early:   ['Too early', 'The focus was not locked. Press to try again.'],
        result:  [`${reaction} ms`, `${RATINGS.find(r => reaction < r.under).text}. Press to go again.`],
    }[phase];

    return (
        <div className="rounded-xl border border-card-border bg-card-bg p-5">
            <div className="mb-4 flex min-h-9 items-center justify-between text-sm">
                <p className="tabular text-text-muted">Best <span className="ml-1 text-lg font-semibold text-foreground">{best ? `${best} ms` : 'None yet'}</span></p>
                {best > 0 && <Button variant="ghost" size="sm" onClick={() => setStoredBest('')}>Reset</Button>}
            </div>
            {/* pointerdown, so the time measured does not include releasing the button */}
            <button
                type="button"
                onPointerDown={press}
                onKeyDown={event => { if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); press(event); } }}
                className={`flex h-64 w-full touch-manipulation select-none flex-col items-center justify-center rounded-lg border-2 px-4 text-center ${TONES[phase]}`}
            >
                <Camera size={26} className={`mb-3 ${phase === 'ready' ? 'text-success' : 'text-text-subtle'}`} aria-hidden />
                <span className="tabular text-xl font-semibold" aria-live="polite">{title}</span>
                <span className="mt-1 text-sm text-text-muted">{text}</span>
            </button>
        </div>
    );
}
