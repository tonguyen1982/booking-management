import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthContext } from '../../context/AuthContext';
import { useBookingContext } from '../../context/BookingContext';
import { toDateTimeLocal } from '../../lib/datetime';

export function BookingForm({ editingBooking, onCancelEdit }) {
    const { isAdmin } = useAuthContext();
    const { createBooking, selectedRoom, submittingBooking, updateBooking } = useBookingContext();
    const {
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
        if (editingBooking) {
            reset({
                user_name: editingBooking.user_name,
                start_time: toDateTimeLocal(editingBooking.start_time),
                end_time: toDateTimeLocal(editingBooking.end_time),
            });

            return;
        }

        reset({
            user_name: '',
            start_time: '',
            end_time: '',
        });
    }, [editingBooking, reset, selectedRoom?.id]);

    const onSubmit = handleSubmit(async (values) => {
        if (!selectedRoom) {
            return;
        }

        const payload = {
            ...values,
            room_id: selectedRoom.id,
        };

        try {
            if (editingBooking) {
                await updateBooking(editingBooking.id, payload);
                onCancelEdit();
            } else {
                await createBooking(payload);
                reset({
                    user_name: '',
                    start_time: '',
                    end_time: '',
                });
            }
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
        <form onSubmit={onSubmit} className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.18)]">
            <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Booking Form</p>
                <h3 className="mt-2 text-xl font-semibold text-slate-900">
                    {editingBooking ? 'Edit booking' : 'Create a new booking'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                    {selectedRoom ? `For ${selectedRoom.name}` : 'Select a room to start.'}
                </p>
            </div>

            <div className="grid gap-4">
                <label className="grid gap-1 text-sm">
                    <span className="font-medium text-slate-700">User name</span>
                    <input
                        type="text"
                        disabled={!selectedRoom || !isAdmin}
                        {...register('user_name', { required: 'User name is required.' })}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                    {errors.user_name ? <span className="text-xs text-rose-600">{errors.user_name.message}</span> : null}
                </label>
                <label className="grid gap-1 text-sm">
                    <span className="font-medium text-slate-700">Start time</span>
                    <input
                        type="datetime-local"
                        disabled={!selectedRoom || !isAdmin}
                        {...register('start_time', { required: 'Start time is required.' })}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                    {errors.start_time ? <span className="text-xs text-rose-600">{errors.start_time.message}</span> : null}
                </label>
                <label className="grid gap-1 text-sm">
                    <span className="font-medium text-slate-700">End time</span>
                    <input
                        type="datetime-local"
                        disabled={!selectedRoom || !isAdmin}
                        {...register('end_time', { required: 'End time is required.' })}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                    {errors.end_time ? <span className="text-xs text-rose-600">{errors.end_time.message}</span> : null}
                </label>
                {errors.room_id ? <p className="text-xs text-rose-600">{errors.room_id.message}</p> : null}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
                <button
                    type="submit"
                    title={editingBooking ? 'Update booking' : 'Save booking'}
                    disabled={!selectedRoom || !isAdmin || submittingBooking}
                    className="rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submittingBooking ? 'Saving...' : 'Save'}
                </button>
                <button
                    type="button"
                    title="Cancel editing"
                    onClick={() => {
                        onCancelEdit();
                        reset({
                            user_name: '',
                            start_time: '',
                            end_time: '',
                        });
                    }}
                    disabled={submittingBooking}
                    className="rounded-full bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Cancel
                </button>
            </div>

            {!isAdmin ? (
                <p className="mt-4 text-sm text-slate-500">Sign in as admin to create or edit bookings.</p>
            ) : null}
        </form>
    );
}
