import { Eye, Pencil, Trash2, X } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { useAuthContext } from '../../context/AuthContext';
import { useBookingContext } from '../../context/BookingContext';
import { toReadableDateTime } from '../../lib/datetime';

export function RoomBookingsModal({ onClose, onDeleteBooking, onEditBooking }) {
    const { isAdmin } = useAuthContext();
    const {
        bookings,
        bookingsMeta,
        fetchBookings,
        loadingBookings,
        selectedRoom,
    } = useBookingContext();

    if (!selectedRoom) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm">
            <button type="button" title="Close booking list" onClick={onClose} className="fixed inset-0 cursor-default" />
            <div className="relative z-10 flex max-h-[88vh] w-full max-w-5xl flex-col rounded-[30px] border border-white/60 bg-white shadow-[0_24px_80px_-34px_rgba(15,23,42,0.5)]">
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-500">Booking Details</p>
                        <h3 className="mt-2 text-2xl font-semibold text-slate-950">{selectedRoom.name}</h3>
                        <p className="mt-2 text-sm text-slate-500">
                            {isAdmin
                                ? 'View, edit, and delete all bookings for the selected room.'
                                : 'View all bookings for the selected room in read-only mode.'}
                        </p>
                    </div>
                    <button
                        type="button"
                        title="Close booking list"
                        onClick={onClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="overflow-auto px-6 py-5">
                    <div className="overflow-hidden rounded-[24px] border border-slate-200">
                        <div className="grid grid-cols-[minmax(0,1.2fr)_1fr_1fr_120px] gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                            <span>User</span>
                            <span>Start Time</span>
                            <span>End Time</span>
                            <span>Actions</span>
                        </div>

                        <div className="divide-y divide-slate-200">
                            {loadingBookings ? (
                                <div className="px-4 py-8 text-sm text-slate-500">Loading bookings...</div>
                            ) : bookings.length > 0 ? (
                                bookings.map((booking) => (
                                    <div key={booking.id} className="grid grid-cols-[minmax(0,1.2fr)_1fr_1fr_120px] gap-4 px-4 py-4">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-slate-900">{booking.user_name}</p>
                                            <p className="mt-1 truncate text-xs text-slate-500">Booking ID {booking.id.slice(0, 8)}</p>
                                        </div>
                                        <div className="text-sm text-slate-600">{toReadableDateTime(booking.start_time)}</div>
                                        <div className="text-sm text-slate-600">{toReadableDateTime(booking.end_time)}</div>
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
                                ))
                            ) : (
                                <div className="px-4 py-8 text-sm text-slate-500">No bookings found for this room.</div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-200 px-6 py-4">
                    <Pagination
                        meta={bookingsMeta}
                        onPageChange={(page) => fetchBookings(selectedRoom.id, page)}
                    />
                </div>
            </div>
        </div>
    );
}
