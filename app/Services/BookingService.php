<?php

namespace App\Services;

use App\Models\Booking;
use App\Repositories\Contracts\BookingRepositoryInterface;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class BookingService
{
    public function __construct(
        private readonly BookingRepositoryInterface $bookings,
    ) {
    }

    /**
     * Create a booking after validating business constraints.
     *
     * @param array<string, mixed> $data
     */
    public function create(array $data): Booking
    {
        return DB::transaction(function () use ($data): Booking {
            $roomId = (string) $data['room_id'];
            $startTime = (string) $data['start_time'];
            $endTime = (string) $data['end_time'];

            if ($this->bookings->hasOverlappingBooking($roomId, $startTime, $endTime)) {
                Log::channel('booking')->warning('Booking overlap_detected_service', [
                    'actor_id' => Auth::id(),
                    'room_id' => $roomId,
                    'payload' => $data,
                ]);

                throw ValidationException::withMessages([
                    'room_id' => ['The selected room already has an overlapping booking.'],
                ]);
            }

            $booking = $this->bookings->create($data);

            $this->writeBookingLog('created', $booking, [
                'actor_id' => Auth::id(),
                'attributes' => $booking->only([
                    'id',
                    'room_id',
                    'user_name',
                    'start_time',
                    'end_time',
                ]),
            ]);

            return $booking;
        });
    }

    /**
     * Update a booking after validating business constraints.
     *
     * @param array<string, mixed> $data
     */
    public function update(string $bookingId, array $data): Booking
    {
        return DB::transaction(function () use ($bookingId, $data): Booking {
            $roomId = (string) $data['room_id'];
            $startTime = (string) $data['start_time'];
            $endTime = (string) $data['end_time'];

            if ($this->bookings->hasOverlappingBooking($roomId, $startTime, $endTime, $bookingId)) {
                Log::channel('booking')->warning('Booking overlap_detected_service', [
                    'actor_id' => Auth::id(),
                    'booking_id' => $bookingId,
                    'room_id' => $roomId,
                    'payload' => $data,
                ]);

                throw ValidationException::withMessages([
                    'room_id' => ['The selected room already has an overlapping booking.'],
                ]);
            }

            $booking = $this->bookings->findOrFail($bookingId);
            $original = $booking->only([
                'id',
                'room_id',
                'user_name',
                'start_time',
                'end_time',
            ]);

            $updatedBooking = $this->bookings->update($booking, $data);

            $this->writeBookingLog('updated', $updatedBooking, [
                'actor_id' => Auth::id(),
                'before' => $original,
                'after' => $updatedBooking->only([
                    'id',
                    'room_id',
                    'user_name',
                    'start_time',
                    'end_time',
                ]),
            ]);

            return $updatedBooking;
        });
    }

    /**
     * Delete a booking.
     */
    public function delete(string $bookingId): void
    {
        $booking = $this->bookings->findOrFail($bookingId);
        $attributes = $booking->only([
            'id',
            'room_id',
            'user_name',
            'start_time',
            'end_time',
        ]);

        $this->bookings->delete($booking);

        $this->writeBookingLog('deleted', $booking, [
            'actor_id' => Auth::id(),
            'attributes' => $attributes,
        ]);
    }

    /**
     * Write a booking activity log entry.
     *
     * @param array<string, mixed> $context
     */
    private function writeBookingLog(string $action, Booking $booking, array $context = []): void
    {
        Log::channel('booking')->info("Booking {$action}", array_merge([
            'booking_id' => $booking->id,
            'room_id' => $booking->room_id,
        ], $context));
    }
}
