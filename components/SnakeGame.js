'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useStoredState } from '@/hooks/useStoredState';

const GRID_SIZE = 16;
const INITIAL_SPEED = 130;

function getRandomFood(snake) {
    let newFood;
    while (true) {
        newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE),
        };
        const isCollision = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
        if (!isCollision) break;
    }
    return newFood;
}

export default function SnakeGame() {
    const [snake, setSnake] = useState([{ x: 8, y: 8 }, { x: 8, y: 9 }]);
    const [food, setFood] = useState({ x: 8, y: 4 });
    const [isGameOver, setIsGameOver] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [score, setScore] = useState(0);
    const [storedHigh, setStoredHigh] = useStoredState('photobiz_snake_highscore', '0');
    const highScore = Number(storedHigh);

    const dirRef = useRef({ x: 0, y: -1 }); // Moving up initially

    const resetGame = () => {
        const initSnake = [{ x: 8, y: 8 }, { x: 8, y: 9 }];
        setSnake(initSnake);
        setFood(getRandomFood(initSnake));
        dirRef.current = { x: 0, y: -1 };
        setScore(0);
        setIsGameOver(false);
        setIsPaused(false);
        setIsPlaying(true);
    };

    const changeDirection = useCallback((newDir) => {
        if (!isPlaying || isPaused || isGameOver) return;
        const current = dirRef.current;
        // Prevent opposite direction 180 turn
        if (newDir.x === -current.x && newDir.x !== 0) return;
        if (newDir.y === -current.y && newDir.y !== 0) return;
        dirRef.current = newDir;
    }, [isPlaying, isPaused, isGameOver]);

    // Keyboard Listeners
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Leave typing alone, e.g. in the Ctrl+K search over this page.
            if (e.target.closest?.('input, textarea, [role="dialog"]')) return;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault(); // Prevent page scrolling
            }
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') changeDirection({ x: 0, y: -1 });
            if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') changeDirection({ x: 0, y: 1 });
            if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') changeDirection({ x: -1, y: 0 });
            if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') changeDirection({ x: 1, y: 0 });
            if (e.key === ' ') {
                if (!isPlaying) resetGame();
                else setIsPaused(p => !p);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [changeDirection, isPlaying]);

    // Main Game Loop
    useEffect(() => {
        if (!isPlaying || isPaused || isGameOver) return;

        const interval = setInterval(() => {
            setSnake(prevSnake => {
                const head = { ...prevSnake[0] };
                const currentDir = dirRef.current;
                head.x += currentDir.x;
                head.y += currentDir.y;

                // Wall Collision check
                if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
                    setIsGameOver(true);
                    return prevSnake;
                }

                // Self Collision check
                if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
                    setIsGameOver(true);
                    return prevSnake;
                }

                const newSnake = [head, ...prevSnake];

                // Food Eaten check
                if (head.x === food.x && head.y === food.y) {
                    setScore(s => {
                        const newScore = s + 10;
                        if (newScore > highScore) {
                            setStoredHigh(String(newScore));
                        }
                        return newScore;
                    });
                    setFood(getRandomFood(newSnake));
                } else {
                    newSnake.pop();
                }

                return newSnake;
            });
        }, Math.max(60, INITIAL_SPEED - Math.floor(score / 30) * 10));

        return () => clearInterval(interval);
    }, [isPlaying, isPaused, isGameOver, food, score, highScore, setStoredHigh]);

    const overlay = !isPlaying
        ? { title: 'Snake', text: 'Use the arrow keys or the buttons below.', action: 'Start' }
        : isGameOver
            ? { title: `You scored ${score}`, text: score > 0 && score >= highScore ? 'That is your best score.' : `Your best is ${highScore}.`, action: 'Play again' }
            : null;

    return (
        <div className="rounded-xl border border-card-border bg-card-bg p-5">
            <dl className="tabular mb-4 flex gap-6 text-sm">
                {[['Score', score], ['Best', highScore]].map(([label, value]) => (
                    <div key={label} className="flex items-baseline gap-2">
                        <dt className="text-text-muted">{label}</dt>
                        <dd className="text-lg font-semibold">{value}</dd>
                    </div>
                ))}
            </dl>

            <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-lg border border-card-border bg-accent-slate p-1">
                <div className="grid h-full w-full gap-px" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)` }}>
                    {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
                        const x = idx % GRID_SIZE;
                        const y = Math.floor(idx / GRID_SIZE);
                        const at = snake.findIndex(s => s.x === x && s.y === y);
                        const color = at === 0 ? 'bg-brand-accent' : at > 0 ? 'bg-chart-1' : food.x === x && food.y === y ? 'rounded-full! bg-chart-2' : '';
                        return <div key={idx} className={`rounded-[3px] ${color}`} />;
                    })}
                </div>

                {overlay && (
                    <div className="animate-in absolute inset-0 flex flex-col items-center justify-center bg-card-bg/90 p-4 text-center">
                        <p className="text-lg font-semibold">{overlay.title}</p>
                        <p className="mb-4 mt-1 text-sm text-text-muted">{overlay.text}</p>
                        <Button variant="primary" onClick={resetGame}><Play size={15} /> {overlay.action}</Button>
                    </div>
                )}
                {isPlaying && isPaused && !isGameOver && (
                    <div className="absolute inset-0 flex items-center justify-center bg-card-bg/80 text-sm font-medium">Paused</div>
                )}
            </div>

            <div className="mt-4 flex items-end justify-between">
                <div className="flex gap-2">
                    <Button onClick={() => setIsPaused(p => !p)} disabled={!isPlaying || isGameOver}>
                        {isPaused ? <><Play size={15} /> Resume</> : <><Pause size={15} /> Pause</>}
                    </Button>
                    <Button variant="ghost" onClick={resetGame} disabled={!isPlaying}>Restart</Button>
                </div>

                <div className="grid grid-cols-3 gap-1">
                    {[
                        ['Up',    ChevronUp,    { x: 0, y: -1 }, 'col-start-2'],
                        ['Left',  ChevronLeft,  { x: -1, y: 0 }, 'col-start-1'],
                        ['Down',  ChevronDown,  { x: 0, y: 1 },  ''],
                        ['Right', ChevronRight, { x: 1, y: 0 },  ''],
                    ].map(([label, Icon, direction, place]) => (
                        <Button key={label} size="icon" className={place} aria-label={label} onClick={() => changeDirection(direction)}><Icon size={17} /></Button>
                    ))}
                </div>
            </div>
        </div>
    );
}
