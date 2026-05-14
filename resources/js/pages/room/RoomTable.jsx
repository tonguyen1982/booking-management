import { Pagination } from '../../components/Pagination';
import { useBookingContext } from '../../context/BookingContext';

export function RoomTable() {
    const {
        fetchRoomDetail,
        fetchRooms,
        loadingRooms,
        rooms,
        roomsMeta,
        selectedRoom,
    } = useBookingContext();

    return (
        <section className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/85 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.18)]">
            <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-4">
                <div className="grid grid-cols-[minmax(0,1.8fr)_0.8fr_0.9fr_1fr] gap-4 text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                    <span>Room Name</span>
                    <span>Capacity</span>
                    <span>Bookings</span>
                    <span>Updated</span>
                </div>
            </div>

            <div className="divide-y divide-slate-200">
                {loadingRooms ? (
                    <div className="px-5 py-10 text-sm text-slate-500">Loading rooms...</div>
                ) : rooms.length > 0 ? (
                    rooms.map((room) => {
                        const active = selectedRoom?.id === room.id;

                        return (
                            <button
                                key={room.id}
                                type="button"
                                title={`Select ${room.name}`}
                                onClick={() => fetchRoomDetail(room.id)}
                                className={`grid w-full grid-cols-[minmax(0,1.8fr)_0.8fr_0.9fr_1fr] gap-4 px-5 py-4 text-left transition ${
                                    active ? 'bg-rose-50' : 'bg-white hover:bg-slate-50'
                                }`}
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-900">{room.name}</p>
                                    <p className="mt-1 truncate text-xs text-slate-500">ID {room.id.slice(0, 8)}</p>
                                </div>
                                <div className="text-sm text-slate-700">{room.capacity}</div>
                                <div className="text-sm text-slate-700">{room.bookings_count ?? 0}</div>
                                <div className="text-sm text-slate-500">
                                    {room.updated_at ? new Date(room.updated_at).toLocaleDateString('en-GB') : '-'}
                                </div>
                            </button>
                        );
                    })
                ) : (
                    <div className="px-5 py-10 text-sm text-slate-500">No rooms match the current filter.</div>
                )}
            </div>

            <div className="border-t border-slate-200 px-5 py-4">
                <Pagination meta={roomsMeta} onPageChange={fetchRooms} />
            </div>
        </section>
    );
}
