import { CalendarPlus, Eye, Pencil, Trash2 } from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';
import { useBookingContext } from '../../context/BookingContext';
import { toReadableDateTime } from '../../lib/datetime';

function DetailCard({ label, value }) {
    return (
        <div className="rounded-[18px] border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
        </div>
    );
}

export function RoomDetailPanel({ onCreateBooking, onDeleteBooking, onEditBooking, onViewBookings }) {
    const { isAdmin } = useAuthContext();
    const { loadingRoomDetail, selectedRoom } = useBookingContext();
    const hasBookings = (selectedRoom?.bookings_count ?? 0) > 0;

    return (
        <aside className="rounded-[28px] border border-slate-200/80 bg-white/85 p-5 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.18)]">
            {loadingRoomDetail ? (
                <p className="text-sm text-slate-500">Loading room details...</p>
            ) : selectedRoom ? (
                <>
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h3 className="text-3xl font-semibold text-slate-950">{selectedRoom.name}</h3>
                            <p className="mt-2 text-sm text-slate-500">Room ID {selectedRoom.id}</p>
                        </div>
                        {isAdmin ? (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    title="Add booking"
                                    onClick={onCreateBooking}
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                                >
                                    <CalendarPlus size={18} />
                                </button>
                            </div>
                        ) : null}
                    </div>

                    <div className="mt-5 rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Recent Bookings</p>
                            {hasBookings ? (
                                <button
                                    type="button"
                                    title="View booking details"
                                    onClick={onViewBookings}
                                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                                >
                                    <Eye size={14} />
                                    View bookings
                                </button>
                            ) : null}
                        </div>
                        <div className="mt-3 space-y-3">
                            {selectedRoom.recent_bookings?.length ? (
                                selectedRoom.recent_bookings.map((booking) => (
                                    <div key={booking.id} className="rounded-[18px] border border-slate-200 bg-white p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900">{booking.user_name}</p>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    {toReadableDateTime(booking.start_time)} to {toReadableDateTime(booking.end_time)}
                                                </p>
                                            </div>
                                            {isAdmin ? (
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        title="Edit booking"
                                                        onClick={() => onEditBooking(booking)}
                                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Delete booking"
                                                        onClick={() => onDeleteBooking(booking)}
                                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-600 transition hover:bg-red-100"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-[18px] border border-slate-200 bg-white p-4 text-sm text-slate-500">
                                    No recent bookings for this room.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-5 rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Summary</p>
                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            This room can host up to <span className="font-semibold text-slate-900">{selectedRoom.capacity}</span> people and currently has{' '}
                            <span className="font-semibold text-slate-900">{selectedRoom.bookings_count ?? 0}</span> booking entries in the system.
                        </p>
                    </div>

                    <div className="mt-5 grid gap-3 md:grid-cols-2">
                        <DetailCard label="Capacity" value={`${selectedRoom.capacity} people`} />
                        <DetailCard label="Bookings Count" value={`${selectedRoom.bookings_count ?? 0}`} />
                        <DetailCard
                            label="Created At"
                            value={selectedRoom.created_at ? toReadableDateTime(selectedRoom.created_at) : '-'}
                        />
                        <DetailCard
                            label="Updated At"
                            value={selectedRoom.updated_at ? toReadableDateTime(selectedRoom.updated_at) : '-'}
                        />
                    </div>

                </>
            ) : (
                <div className="rounded-[22px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                    Select a room from the table to inspect its details here.
                </div>
            )}
        </aside>
    );
}
