import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthContext } from '../../context/AuthContext';
import { useBookingContext } from '../../context/BookingContext';

export function RoomFormModal({ onClose, room }) {
    const { isAdmin } = useAuthContext();
    const { createRoom, submittingRoom, updateRoom } = useBookingContext();
    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm({
        defaultValues: {
            name: '',
            capacity: 1,
        },
    });

    useEffect(() => {
        reset({
            name: room?.name ?? '',
            capacity: room?.capacity ?? 1,
        });
    }, [reset, room]);

    const onSubmit = handleSubmit(async (values) => {
        if (!isAdmin) {
            return;
        }

        try {
            if (room) {
                await updateRoom(room.id, {
                    ...values,
                    capacity: Number(values.capacity),
                });
            } else {
                await createRoom({
                    ...values,
                    capacity: Number(values.capacity),
                });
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
            <button type="button" title="Close room modal" onClick={onClose} className="fixed inset-0 cursor-default" />
            <div className="relative z-10 w-full max-w-lg rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_24px_80px_-34px_rgba(15,23,42,0.5)]">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-500">
                            {room ? 'Edit Room' : 'Add New Room'}
                        </p>
                        <h3 className="mt-2 text-2xl font-semibold text-slate-950">
                            {room ? 'Update room details' : 'Create a room'}
                        </h3>
                    </div>
                    <button
                        type="button"
                        title="Close room modal"
                        onClick={onClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={onSubmit} className="mt-6 grid gap-4">
                    <label className="grid gap-1 text-sm">
                        <span className="font-medium text-slate-700">Room name</span>
                        <input
                            type="text"
                            disabled={!isAdmin}
                            {...register('name', { required: 'Room name is required.' })}
                            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                        />
                        {errors.name ? <span className="text-xs text-rose-600">{errors.name.message}</span> : null}
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span className="font-medium text-slate-700">Capacity</span>
                        <input
                            type="number"
                            min="1"
                            disabled={!isAdmin}
                            {...register('capacity', { required: 'Capacity is required.' })}
                            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                        />
                        {errors.capacity ? <span className="text-xs text-rose-600">{errors.capacity.message}</span> : null}
                    </label>

                    <div className="mt-2 flex flex-wrap gap-3">
                        <button
                            type="submit"
                            title={room ? 'Save room changes' : 'Create room'}
                            disabled={!isAdmin || submittingRoom}
                            className="rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submittingRoom ? 'Saving...' : 'Save'}
                        </button>
                        <button
                            type="button"
                            title="Cancel room modal"
                            onClick={onClose}
                            className="rounded-full bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-300"
                        >
                            Cancel
                        </button>
                    </div>
                </form>

                {!isAdmin ? (
                    <p className="mt-4 text-sm text-slate-500">Sign in as admin to create or edit rooms.</p>
                ) : null}
            </div>
        </div>
    );
}
