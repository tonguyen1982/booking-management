import { useState } from 'react';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';
import { useAuthContext } from '../../context/AuthContext';
import { useBookingContext } from '../../context/BookingContext';
import { RoomBookingModal } from './RoomBookingModal';
import { RoomBookingsModal } from './RoomBookingsModal';
import { RoomDetailPanel } from './RoomDetailPanel';
import { RoomFilters } from './RoomFilters';
import { RoomTable } from './RoomTable';

export function RoomManagementPage() {
    const { isAdmin } = useAuthContext();
    const { deleteBooking } = useBookingContext();
    const [editingBooking, setEditingBooking] = useState(null);
    const [creatingBooking, setCreatingBooking] = useState(false);
    const [deletingBooking, setDeletingBooking] = useState(null);
    const [viewingBookings, setViewingBookings] = useState(false);

    return (
        <div className="space-y-6">
            <RoomFilters
                onCreateBooking={() => {
                    if (isAdmin) {
                        setCreatingBooking(true);
                    }
                }}
            />

            <section className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.85fr)]">
                <RoomTable />
                <RoomDetailPanel
                    onCreateBooking={() => {
                        if (isAdmin) {
                            setCreatingBooking(true);
                        }
                    }}
                    onDeleteBooking={(booking) => {
                        if (isAdmin) {
                            setDeletingBooking(booking);
                        }
                    }}
                    onEditBooking={(booking) => {
                        if (isAdmin) {
                            setEditingBooking(booking);
                        }
                    }}
                    onViewBookings={() => setViewingBookings(true)}
                />
            </section>

            {(creatingBooking || editingBooking) ? (
                <RoomBookingModal
                    booking={editingBooking}
                    onClose={() => {
                        setCreatingBooking(false);
                        setEditingBooking(null);
                    }}
                />
            ) : null}

            {viewingBookings ? (
                <RoomBookingsModal
                    onClose={() => setViewingBookings(false)}
                    onDeleteBooking={setDeletingBooking}
                    onEditBooking={(booking) => {
                        setViewingBookings(false);
                        setEditingBooking(booking);
                    }}
                />
            ) : null}

            <ConfirmDeleteModal
                booking={deletingBooking}
                onCancel={() => setDeletingBooking(null)}
                onConfirm={async (bookingId) => {
                    await deleteBooking(bookingId);
                    setDeletingBooking(null);
                }}
            />
        </div>
    );
}
