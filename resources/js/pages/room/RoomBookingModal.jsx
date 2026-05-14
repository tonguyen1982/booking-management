import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthContext } from '../../context/AuthContext';
import { useBookingContext } from '../../context/BookingContext';
import { toDateTimeLocal } from '../../lib/datetime';

export function RoomBookingModal({ booking, onClose }) {
    const { isAdmin } = useAuthContext();
    const { createBooking, selectedRoom, submittingBooking, updateBooking } = useBookingContext();
    const {
        clearErrors,
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm({
        defaultValues: {
            user_name: '',
            start_time: '',
            end_time: '',
        },
    });

    useEffect(() => {
        reset({
            user_name: booking?.user_name ?? '',
            start_time: booking ? toDateTimeLocal(booking.start_time) : '',
            end_time: booking ? toDateTimeLocal(booking.end_time) : '',
        });
        clearErrors();
    }, [booking, clearErrors, reset, selectedRoom?.id]);

    const onSubmit = handleSubmit(async (values) => {
        if (!selectedRoom || !isAdmin) {
            return;
        }

        const payload = {
            ...values,
            room_id: selectedRoom.id,
        };

        try {
            if (booking) {
                await updateBooking(booking.id, payload);
            } else {
                await createBooking(payload);
            }

            onClose();
        } catch (error) {
            const apiErrors = error?.response?.data?.errors;

            if (apiErrors) {
                Object.entries(apiErrors).forEach(([field, messages]) => {
                    setError(field, { type: 'server', message: messages[0] });
                });
            }
        }
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm">
            <button type="button" title="Close booking modal" onClick={onClose} className="fixed inset-0 cursor-default" />
            <div className="relative z-10 w-full max-w-lg rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_24px_80px_-34px_rgba(15,23,42,0.5)]">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-500">
                            {booking ? 'Edit Booking' : 'Add Booking'}
                        </p>
                        <h3 className="mt-2 text-2xl font-semibold text-slate-950">
                            {booking ? 'Update booking schedule' : 'Create a booking for this room'}
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Overlapping bookings for the same room are blocked by backend validation.
                        </p>
                    </div>
                    <button
                        type="button"
                        title="Close booking modal"
                        onClick={onClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={onSubmit} className="mt-6 grid gap-4">
                    <label className="grid gap-1 text-sm">
                        <span className="font-medium text-slate-700">User name</span>
                        <input
                            type="text"
                            disabled={!isAdmin}
                            {...register('user_name', { required: 'User name is required.' })}
                            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                        />
                        {errors.user_name ? <span className="text-xs text-rose-600">{errors.user_name.message}</span> : null}
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span className="font-medium text-slate-700">Start time</span>
                        <input
                            type="datetime-local"
                            disabled={!isAdmin}
                            {...register('start_time', { required: 'Start time is required.' })}
                            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                        />
                        {errors.start_time ? <span className="text-xs text-rose-600">{errors.start_time.message}</span> : null}
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span className="font-medium text-slate-700">End time</span>
                        <input
                            type="datetime-local"
                            disabled={!isAdmin}
                            {...register('end_time', { required: 'End time is required.' })}
                            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                        />
                        {errors.end_time ? <span className="text-xs text-rose-600">{errors.end_time.message}</span> : null}
                    </label>
                    {errors.room_id ? <p className="text-xs text-rose-600">{errors.room_id.message}</p> : null}

                    <div className="mt-2 flex flex-wrap gap-3">
                        <button
                            type="submit"
                            title={booking ? 'Save booking changes' : 'Create booking'}
                            disabled={!isAdmin || submittingBooking}
                            className="rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submittingBooking ? 'Saving...' : 'Save'}
                        </button>
                        <button
                            type="button"
                            title="Cancel booking modal"
                            onClick={onClose}
                            className="rounded-full bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-300"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
