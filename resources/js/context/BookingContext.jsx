import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import { useFeedbackContext } from './FeedbackContext';

const BookingContext = createContext(null);

function normalizeBookingError(error, fallbackMessage) {
    return error?.response?.data?.message
        || error?.response?.data?.errors?.room_id?.[0]
        || fallbackMessage;
}

export function BookingProvider({ children }) {
    const { clearMessage, setMessage } = useFeedbackContext();
    const [roomFilters, setRoomFilters] = useState({ keyword: '', start_time: '', end_time: '' });
    const [rooms, setRooms] = useState([]);
    const [roomsMeta, setRoomsMeta] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [loadingRoomDetail, setLoadingRoomDetail] = useState(false);
    const [bookings, setBookings] = useState([]);
    const [bookingsMeta, setBookingsMeta] = useState(null);
    const [bookingsPage, setBookingsPage] = useState(1);
    const [loadingRooms, setLoadingRooms] = useState(false);
    const [loadingBookings, setLoadingBookings] = useState(false);
    const [submittingBooking, setSubmittingBooking] = useState(false);
    const [submittingRoom, setSubmittingRoom] = useState(false);

    const mergeRoomIntoList = (room) => {
        setRooms((currentRooms) => {
            const normalizedRoom = {
                bookings_count: room.bookings_count ?? 0,
                ...room,
            };
            const nextRooms = currentRooms.filter((item) => item.id !== normalizedRoom.id);

            return [normalizedRoom, ...nextRooms].slice(0, roomsMeta?.per_page ?? 10);
        });
    };

    const updateRoomCountInList = (roomId, updater) => {
        setRooms((currentRooms) => currentRooms.map((room) => (
            room.id === roomId
                ? {
                    ...room,
                    bookings_count: updater(room.bookings_count ?? 0),
                }
                : room
        )));
    };

    const fetchRooms = async (page = 1) => {
        setLoadingRooms(true);

        try {
            const response = await api.get('/rooms', {
                params: {
                    page,
                    per_page: 10,
                    keyword: roomFilters.keyword || undefined,
                    start_time: roomFilters.start_time || undefined,
                    end_time: roomFilters.end_time || undefined,
                },
            });

            setRooms(response.data.data);
            setRoomsMeta(response.data.meta);

            if (!selectedRoom && response.data.data.length > 0) {
                await fetchRoomDetail(response.data.data[0].id);
            } else if (selectedRoom) {
                const refreshedSelectedRoom = response.data.data.find((room) => room.id === selectedRoom.id);

                if (refreshedSelectedRoom) {
                    await fetchRoomDetail(refreshedSelectedRoom.id);
                } else if (response.data.data.length > 0) {
                    await fetchRoomDetail(response.data.data[0].id);
                } else {
                    setSelectedRoom(null);
                }
            }

            return response.data;
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not load rooms.'));
            return null;
        } finally {
            setLoadingRooms(false);
        }
    };

    const fetchRoomDetail = async (roomId) => {
        if (!roomId) {
            setSelectedRoom(null);
            return;
        }

        setLoadingRoomDetail(true);
        clearMessage();

        try {
            const response = await api.get(`/rooms/${roomId}`);
            setSelectedRoom(response.data.data);
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not load room details.'));
        } finally {
            setLoadingRoomDetail(false);
        }
    };

    const fetchBookings = async (roomId, page = 1) => {
        if (!roomId) {
            setBookings([]);
            setBookingsMeta(null);
            return;
        }

        setLoadingBookings(true);

        try {
            const response = await api.get(`/rooms/${roomId}/bookings`, {
                params: { page, per_page: 5 },
            });

            setBookings(response.data.data);
            setBookingsMeta(response.data.meta);
            setBookingsPage(response.data.meta.current_page);
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not load bookings.'));
        } finally {
            setLoadingBookings(false);
        }
    };

    const createBooking = async (payload) => {
        setSubmittingBooking(true);

        try {
            await api.post('/bookings', payload);
            setMessage('success', 'Booking created successfully.');
            updateRoomCountInList(payload.room_id, (count) => count + 1);
            const refreshedRooms = await fetchRooms(roomsMeta?.current_page ?? 1);
            const roomStillVisible = refreshedRooms?.data?.some((room) => room.id === payload.room_id) ?? true;

            if (roomStillVisible) {
                await fetchBookings(payload.room_id, bookingsPage);
                await fetchRoomDetail(payload.room_id);
            }
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not create booking.'));
            throw error;
        } finally {
            setSubmittingBooking(false);
        }
    };

    const updateBooking = async (bookingId, payload) => {
        setSubmittingBooking(true);

        try {
            await api.put(`/bookings/${bookingId}`, payload);
            setMessage('success', 'Booking updated successfully.');
            const refreshedRooms = await fetchRooms(roomsMeta?.current_page ?? 1);
            const roomStillVisible = refreshedRooms?.data?.some((room) => room.id === payload.room_id) ?? true;

            if (roomStillVisible) {
                await fetchBookings(payload.room_id, bookingsPage);
                await fetchRoomDetail(payload.room_id);
            }
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not update booking.'));
            throw error;
        } finally {
            setSubmittingBooking(false);
        }
    };

    const deleteBooking = async (bookingId) => {
        try {
            await api.delete(`/bookings/${bookingId}`);
            setMessage('success', 'Booking deleted successfully.');

            const targetPage = bookings.length === 1 && bookingsPage > 1
                ? bookingsPage - 1
                : bookingsPage;
            const selectedRoomId = selectedRoom?.id;

            if (selectedRoomId) {
                updateRoomCountInList(selectedRoomId, (count) => Math.max(0, count - 1));
            }
            const refreshedRooms = await fetchRooms(roomsMeta?.current_page ?? 1);
            const roomStillVisible = refreshedRooms?.data?.some((room) => room.id === selectedRoomId) ?? true;

            if (selectedRoomId && roomStillVisible) {
                await fetchBookings(selectedRoomId, targetPage);
                await fetchRoomDetail(selectedRoomId);
            }
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not delete booking.'));
        }
    };

    const createRoom = async (payload) => {
        setSubmittingRoom(true);

        try {
            const response = await api.post('/rooms', payload);
            const room = response.data.data;

            setMessage('success', 'Room created successfully.');
            mergeRoomIntoList(room);
            setRoomsMeta((currentMeta) => currentMeta
                ? { ...currentMeta, total: currentMeta.total + 1 }
                : currentMeta);
            await fetchRoomDetail(room.id);
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not create room.'));
            throw error;
        } finally {
            setSubmittingRoom(false);
        }
    };

    const updateRoom = async (roomId, payload) => {
        setSubmittingRoom(true);

        try {
            const response = await api.put(`/rooms/${roomId}`, payload);
            mergeRoomIntoList(response.data.data);
            setMessage('success', 'Room updated successfully.');
            await fetchRoomDetail(roomId);
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not update room.'));
            throw error;
        } finally {
            setSubmittingRoom(false);
        }
    };

    const deleteRoom = async (roomId) => {
        try {
            await api.delete(`/rooms/${roomId}`);
            setMessage('success', 'Room deleted successfully.');

            const targetPage = rooms.length === 1 && (roomsMeta?.current_page ?? 1) > 1
                ? roomsMeta.current_page - 1
                : (roomsMeta?.current_page ?? 1);

            setSelectedRoom(null);
            setRooms((currentRooms) => currentRooms.filter((room) => room.id !== roomId));
            setRoomsMeta((currentMeta) => currentMeta
                ? { ...currentMeta, total: Math.max(0, currentMeta.total - 1) }
                : currentMeta);
            await fetchRooms(targetPage);
        } catch (error) {
            setMessage('error', normalizeBookingError(error, 'Could not delete room.'));
        }
    };

    useEffect(() => {
        fetchRooms(1);
    }, [roomFilters.end_time, roomFilters.keyword, roomFilters.start_time]);

    useEffect(() => {
        if (selectedRoom) {
            fetchBookings(selectedRoom.id, 1);
        }
    }, [selectedRoom?.id]);

    const value = useMemo(() => ({
        bookings,
        bookingsMeta,
        bookingsPage,
        createRoom,
        createBooking,
        deleteRoom,
        deleteBooking,
        fetchBookings,
        fetchRoomDetail,
        fetchRooms,
        loadingBookings,
        loadingRoomDetail,
        loadingRooms,
        rooms,
        roomsMeta,
        roomFilters,
        selectedRoom,
        setRoomFilters,
        setSelectedRoom,
        submittingRoom,
        submittingBooking,
        updateRoom,
        updateBooking,
    }), [
        bookings,
        bookingsMeta,
        bookingsPage,
        loadingRoomDetail,
        loadingBookings,
        loadingRooms,
        rooms,
        roomsMeta,
        roomFilters,
        selectedRoom,
        submittingRoom,
        submittingBooking,
    ]);

    return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookingContext() {
    const context = useContext(BookingContext);

    if (!context) {
        throw new Error('useBookingContext must be used within a BookingProvider.');
    }

    return context;
}
