import { Pagination } from '../../components/Pagination';
import { useBookingContext } from '../../context/BookingContext';

export function RoomSidebar() {
    const {
        fetchRooms,
        loadingRooms,
        rooms,
        roomsMeta,
        selectedRoom,
        setSelectedRoom,
    } = useBookingContext();

    return (
        <aside className="flex min-h-[540px] flex-col rounded-[32px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.22)] backdrop-blur">
            <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Rooms</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Choose a room</h2>
            </div>

            <div className="flex-1 space-y-3">
                {loadingRooms ? (
                    <p className="rounded-2xl bg-slate-100 px-4 py-5 text-sm text-slate-500">Loading rooms...</p>
                ) : rooms.length > 0 ? (
                    rooms.map((room) => {
                        const active = selectedRoom?.id === room.id;

                        return (
                            <button
                                key={room.id}
                                type="button"
                                title={`Select ${room.name}`}
                                onClick={() => setSelectedRoom(room)}
                                className={`w-full rounded-[24px] border px-4 py-4 text-left transition ${
                                    active
                                        ? 'border-rose-300 bg-rose-50 shadow-sm'
                                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-base font-semibold text-slate-900">{room.name}</p>
                                        <p className="mt-1 text-sm text-slate-500">Capacity {room.capacity} people</p>
                                    </div>
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                                        #{room.id}
                                    </span>
                                </div>
                            </button>
                        );
                    })
                ) : (
                    <p className="rounded-2xl bg-slate-100 px-4 py-5 text-sm text-slate-500">No rooms found.</p>
                )}
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4">
                <Pagination meta={roomsMeta} onPageChange={fetchRooms} />
            </div>
        </aside>
    );
}
