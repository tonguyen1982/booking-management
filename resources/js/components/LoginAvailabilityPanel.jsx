import { CalendarRange } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../lib/api';

function roundToNextHalfHour(date) {
    const nextDate = new Date(date);
    nextDate.setSeconds(0, 0);

    const minutes = nextDate.getMinutes();

    if (minutes === 0 || minutes === 30) {
        return nextDate;
    }

    if (minutes < 30) {
        nextDate.setMinutes(30);
        return nextDate;
    }

    nextDate.setHours(nextDate.getHours() + 1, 0, 0, 0);
    return nextDate;
}

function addHours(date, hours) {
    const nextDate = new Date(date);
    nextDate.setHours(nextDate.getHours() + hours);
    return nextDate;
}

function toDatetimeLocalValue(date) {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

    return localDate.toISOString().slice(0, 16);
}

function buildDefaultWindow() {
    const start = roundToNextHalfHour(new Date());
    const end = addHours(start, 1);

    return {
        startTime: toDatetimeLocalValue(start),
        endTime: toDatetimeLocalValue(end),
    };
}

function toReadableDateTime(value) {
    return new Date(value).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function LoginAvailabilityPanel() {
    const [windowRange, setWindowRange] = useState(() => buildDefaultWindow());
    const [rooms, setRooms] = useState([]);
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        if (!windowRange.startTime || !windowRange.endTime) {
            setRooms([]);
            return undefined;
        }

        if (windowRange.endTime <= windowRange.startTime) {
            setRooms([]);
            setErrorMessage('End time must be later than start time.');
            return undefined;
        }

        setLoadingRooms(true);
        setErrorMessage('');

        const timer = window.setTimeout(async () => {
            try {
                const response = await api.get('/rooms', {
                    params: {
                        page: 1,
                        per_page: 6,
                        start_time: windowRange.startTime,
                        end_time: windowRange.endTime,
                    },
                });

                setRooms(response.data.data);
            } catch {
                setErrorMessage('Could not load available rooms.');
                setRooms([]);
            } finally {
                setLoadingRooms(false);
            }
        }, 250);

        return () => {
            window.clearTimeout(timer);
        };
    }, [windowRange.endTime, windowRange.startTime]);

    return (
        <section className="rounded-[28px] border border-slate-200/70 bg-slate-950 px-5 py-5 text-white shadow-[0_22px_70px_-30px_rgba(15,23,42,0.65)]">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-300">Availability Preview</p>
                    <h2 className="mt-2 text-2xl font-semibold">Rooms you can still book</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                        Public preview for rooms that stay free in the selected booking window.
                    </p>
                </div>
                <button
                    type="button"
                    title="Reset booking window"
                    onClick={() => setWindowRange(buildDefaultWindow())}
                    className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                    Reset window
                </button>
            </div>

            <div className="mt-5 grid gap-3 lg:grid-cols-2">
                <label className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-white/10 px-4 py-3">
                    <CalendarRange size={18} className="text-rose-200" />
                    <input
                        type="datetime-local"
                        value={windowRange.startTime}
                        onChange={(event) => setWindowRange((current) => ({ ...current, startTime: event.target.value }))}
                        className="w-full bg-transparent text-sm text-white outline-none [color-scheme:dark]"
                    />
                </label>
                <label className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-white/10 px-4 py-3">
                    <CalendarRange size={18} className="text-rose-200" />
                    <input
                        type="datetime-local"
                        min={windowRange.startTime || undefined}
                        value={windowRange.endTime}
                        onChange={(event) => setWindowRange((current) => ({ ...current, endTime: event.target.value }))}
                        className="w-full bg-transparent text-sm text-white outline-none [color-scheme:dark]"
                    />
                </label>
            </div>

            <div className="mt-4 rounded-[22px] border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                {windowRange.startTime && windowRange.endTime
                    ? `Showing rooms available from ${toReadableDateTime(windowRange.startTime)} to ${toReadableDateTime(windowRange.endTime)}.`
                    : 'Choose a start and end time to preview available rooms.'}
            </div>

            <div className="mt-5 grid gap-3">
                {loadingRooms ? (
                    <div className="rounded-[22px] border border-white/10 bg-white/5 px-4 py-5 text-sm text-slate-300">
                        Loading available rooms...
                    </div>
                ) : errorMessage ? (
                    <div className="rounded-[22px] border border-rose-400/30 bg-rose-500/10 px-4 py-5 text-sm text-rose-100">
                        {errorMessage}
                    </div>
                ) : rooms.length > 0 ? (
                    rooms.map((room) => (
                        <article
                            key={room.id}
                            className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-4 transition hover:bg-white/10"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate text-base font-semibold text-white">{room.name}</p>
                                    <p className="mt-1 text-sm text-slate-300">Capacity {room.capacity} people</p>
                                </div>
                                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                                    Available
                                </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                                <span className="rounded-full bg-white/10 px-3 py-1">
                                    {room.bookings_count ?? 0} total bookings
                                </span>
                                <span className="rounded-full bg-white/10 px-3 py-1">
                                    Updated {room.updated_at ? toReadableDateTime(room.updated_at) : '-'}
                                </span>
                            </div>
                        </article>
                    ))
                ) : (
                    <div className="rounded-[22px] border border-white/10 bg-white/5 px-4 py-5 text-sm text-slate-300">
                        No rooms stay available for that time range. Try another booking window.
                    </div>
                )}
            </div>
        </section>
    );
}
