import { Trash2, X } from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';

export function RoomDeleteModal({ onCancel, onConfirm, room }) {
    const { isAdmin } = useAuthContext();

    if (!room) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm">
            <button type="button" title="Close room delete confirmation" onClick={onCancel} className="fixed inset-0 cursor-default" />
            <div className="relative z-10 w-full max-w-md rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_24px_80px_-34px_rgba(15,23,42,0.5)]">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-red-500">Delete Room</p>
                        <h3 className="mt-2 text-2xl font-semibold text-slate-950">Confirm deletion</h3>
                    </div>
                    <button
                        type="button"
                        title="Close room delete confirmation"
                        onClick={onCancel}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">{room.name}</p>
                    <p className="mt-1 text-sm text-slate-500">Capacity {room.capacity} people</p>
                </div>

                <p className="mt-5 text-sm leading-6 text-slate-600">
                    This action will permanently remove the room. Related bookings may also be removed because of the database relationship.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                    <button
                        type="button"
                        title="Confirm delete room"
                        onClick={() => onConfirm(room.id)}
                        disabled={!isAdmin}
                        className="inline-flex items-center gap-2 rounded-full bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Trash2 size={16} />
                        Delete
                    </button>
                    <button
                        type="button"
                        title="Cancel delete room"
                        onClick={onCancel}
                        className="rounded-full bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-300"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}
