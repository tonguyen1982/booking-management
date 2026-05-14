<?php

namespace App\Repositories;

use App\Models\Booking;
use App\Repositories\Contracts\BookingRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class EloquentBookingRepository implements BookingRepositoryInterface
{
    /**
     * Get bookings for a room.
     *
     * @return LengthAwarePaginator<int, Booking>
     */
    public function getRoomBookings(string $roomId, int $perPage = 10): LengthAwarePaginator
    {
        return Booking::query()
            ->with('room')
            ->where('room_id', $roomId)
            ->orderBy('start_time')
            ->paginate($perPage);
    }

    /**
     * Create a booking.
     *
     * @param array<string, mixed> $data
     */
    public function create(array $data): Booking
    {
        return Booking::query()->create($data)->load('room');
    }

    /**
     * Delete a booking.
     */
    public function delete(Booking $booking): bool
    {
        return (bool) $booking->delete();
    }

    /**
     * Find a booking or fail.
     */
    public function findOrFail(string $id): Booking
    {
        return Booking::query()->with('room')->findOrFail($id);
    }

    /**
     * Determine whether the room has an overlapping booking.
     */
    public function hasOverlappingBooking(string $roomId, string $startTime, string $endTime, ?string $ignoreBookingId = null): bool
    {
        $query = Booking::query()
            ->where('room_id', $roomId)
            ->where('start_time', '<', $endTime)
            ->where('end_time', '>', $startTime);

        if ($ignoreBookingId !== null) {
            $query->whereKeyNot($ignoreBookingId);
        }

        return $query->exists();
    }

    /**
     * Update a booking.
     *
     * @param array<string, mixed> $data
     */
    public function update(Booking $booking, array $data): Booking
    {
        $booking->update($data);

        return $booking->fresh(['room']);
    }
}
