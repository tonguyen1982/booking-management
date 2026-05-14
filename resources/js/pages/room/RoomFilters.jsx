import { CalendarRange, Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuthContext } from '../../context/AuthContext';
import { useBookingContext } from '../../context/BookingContext';

export function RoomFilters({ onCreateBooking }) {
    const { isAdmin } = useAuthContext();
    const { roomFilters, selectedRoom, setRoomFilters } = useBookingContext();
    const [keyword, setKeyword] = useState(roomFilters.keyword);
    const [startTime, setStartTime] = useState(roomFilters.start_time);
    const [endTime, setEndTime] = useState(roomFilters.end_time);

    useEffect(() => {
        setKeyword(roomFilters.keyword);
        setStartTime(roomFilters.start_time);
        setEndTime(roomFilters.end_time);
    }, [roomFilters.end_time, roomFilters.keyword, roomFilters.start_time]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const hasFullAvailabilityRange = startTime && endTime;

            setRoomFilters((currentFilters) => {
                const nextFilters = {
                    keyword,
                    start_time: hasFullAvailabilityRange ? startTime : '',
                    end_time: hasFullAvailabilityRange ? endTime : '',
                };

                if (
                    currentFilters.keyword === nextFilters.keyword
                    && currentFilters.start_time === nextFilters.start_time
                    && currentFilters.end_time === nextFilters.end_time
                ) {
                    return currentFilters;
                }

                return nextFilters;
            });
        }, 300);

        return () => window.clearTimeout(timer);
    }, [endTime, keyword, setRoomFilters, startTime]);

    return (
        <section className="rounded-[32px] border border-slate-200/80 bg-white/85 p-6 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.18)]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">Filters</p>
                    <h2 className="mt-3 text-3xl font-semibold text-slate-950">Filters</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                        Filter rooms by keyword or by a booking window to show only rooms that stay available in that time range.
                    </p>
                </div>

                {isAdmin ? (
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            title="Create booking"
                            onClick={onCreateBooking}
                            disabled={!selectedRoom}
                            className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Plus size={16} />
                            New Reservation
                        </button>
                    </div>
                ) : null}
            </div>

            <div className="mt-4 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                {isAdmin
                    ? (
                        selectedRoom
                            ? `Creating a reservation will use the currently selected room: ${selectedRoom.name}.`
                            : 'Select a room from the table first, then create a reservation with start and end time.'
                    )
                    : 'Read-only mode: you can browse rooms and available booking time slots, but only admins can create or change data.'}
            </div>

            <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_auto]">
                <label className="flex items-center gap-3 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                    <Search size={18} className="text-slate-400" />
                    <input
                        type="text"
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        placeholder="Search room name"
                        className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                    />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex items-center gap-3 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                        <CalendarRange size={18} className="text-slate-400" />
                        <input
                            type="datetime-local"
                            value={startTime}
                            onChange={(event) => setStartTime(event.target.value)}
                            className="w-full bg-transparent text-sm text-slate-700 outline-none"
                        />
                    </label>
                    <label className="flex items-center gap-3 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                        <CalendarRange size={18} className="text-slate-400" />
                        <input
                            type="datetime-local"
                            value={endTime}
                            min={startTime || undefined}
                            onChange={(event) => setEndTime(event.target.value)}
                            className="w-full bg-transparent text-sm text-slate-700 outline-none"
                        />
                    </label>
                </div>
                <div className="flex flex-wrap gap-3 lg:justify-end">
                    <button
                        type="button"
                        title="Reset filters"
                        onClick={() => {
                            setKeyword('');
                            setStartTime('');
                            setEndTime('');
                            setRoomFilters({ keyword: '', start_time: '', end_time: '' });
                        }}
                        className="rounded-full bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-300"
                    >
                        Reset
                    </button>
                </div>
            </div>
        </section>
    );
}
