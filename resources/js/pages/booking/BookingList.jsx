import { Pencil, Trash2 } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { useAuthContext } from '../../context/AuthContext';
import { useBookingContext } from '../../context/BookingContext';
import { toReadableDateTime } from '../../lib/datetime';

export function BookingList({ onAskDelete, onEdit }) {
    const { isAdmin } = useAuthContext();
    const { bookings, bookingsMeta, fetchBookings, loadingBookings, selectedRoom } = useBookingContext();

    return (
        <section className="rounded-[32px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.18)]">
            <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Current Bookings</p>
                    <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                        {selectedRoom ? selectedRoom.name : 'Select a room'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">Bookings are loaded page by page to keep the UI light.</p>
                </div>
                <Pagination
                    meta={bookingsMeta}
                    compact
                    onPageChange={(page) => fetchBookings(selectedRoom?.id, page)}
                />
            </div>

            <div className="space-y-3">
                {loadingBookings ? (
                    <p className="rounded-2xl bg-slate-100 px-4 py-5 text-sm text-slate-500">Loading bookings...</p>
                ) : bookings.length > 0 ? (
                    bookings.map((booking) => (
                        <article key={booking.id} className="rounded-[26px] border border-slate-200 bg-white p-4 transition hover:border-slate-300">
                            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                <div>
                                    <p className="text-lg font-semibold text-slate-900">{booking.user_name}</p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {toReadableDateTime(booking.start_time)} to {toReadableDateTime(booking.end_time)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        title="Edit booking"
                                        onClick={() => onEdit(booking)}
                                        disabled={!isAdmin}
                                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Pencil size={18} />
                                    </button>
                                    <button
                                        type="button"
                                        title="Delete booking"
                                        onClick={() => onAskDelete(booking)}
                                        disabled={!isAdmin}
                                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))
                ) : (
                    <p className="rounded-2xl bg-slate-100 px-4 py-5 text-sm text-slate-500">
                        {selectedRoom ? 'No bookings on this page yet.' : 'Pick a room to view its bookings.'}
                    </p>
                )}
            </div>
        </section>
    );
}
