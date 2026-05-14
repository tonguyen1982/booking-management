<?php

namespace App\Repositories\Contracts;

use App\Models\Booking;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface BookingRepositoryInterface
{
    /**
     * Get bookings for a room.
     *
     * @return LengthAwarePaginator<int, Booking>
     */
    public function getRoomBookings(string $roomId, int $perPage = 10): LengthAwarePaginator;

    /**
     * Create a booking.
     *
     * @param array<string, mixed> $data
     */
    public function create(array $data): Booking;

    /**
     * Delete a booking.
     */
    public function delete(Booking $booking): bool;

    /**
     * Find a booking or fail.
     */
    public function findOrFail(string $id): Booking;

    /**
     * Determine whether the room has an overlapping booking.
     */
    public function hasOverlappingBooking(string $roomId, string $startTime, string $endTime, ?string $ignoreBookingId = null): bool;

    /**
     * Update a booking.
     *
     * @param array<string, mixed> $data
     */
    public function update(Booking $booking, array $data): Booking;
}
