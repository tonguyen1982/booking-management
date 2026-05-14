<?php

namespace App\Services;

use App\Models\Room;
use App\Repositories\Contracts\BookingRepositoryInterface;
use App\Repositories\Contracts\RoomRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class RoomService
{
    public function __construct(
        private readonly RoomRepositoryInterface $rooms,
        private readonly BookingRepositoryInterface $bookings,
    ) {
    }

    /**
     * Get all rooms.
     */
    public function listRooms(
        int $perPage = 10,
        ?string $keyword = null,
        ?string $startTime = null,
        ?string $endTime = null
    ): LengthAwarePaginator
    {
        return $this->rooms->paginate($perPage, $keyword, $startTime, $endTime);
    }

    /**
     * Get all bookings for a room.
     */
    public function listRoomBookings(string $roomId, int $perPage = 10): LengthAwarePaginator
    {
        $this->rooms->findOrFail($roomId);

        return $this->bookings->getRoomBookings($roomId, $perPage);
    }

    /**
     * Get a room detail.
     */
    public function getRoom(string $roomId): Room
    {
        return $this->rooms->findOrFail($roomId);
    }

    /**
     * Create a room.
     *
     * @param array<string, mixed> $data
     */
    public function createRoom(array $data): Room
    {
        $room = $this->rooms->create($data);

        Log::channel('booking')->info('Room created', [
            'actor_id' => Auth::id(),
            'room_id' => $room->id,
            'attributes' => $room->only(['id', 'name', 'capacity']),
        ]);

        return $room;
    }

    /**
     * Update a room.
     *
     * @param array<string, mixed> $data
     */
    public function updateRoom(string $roomId, array $data): Room
    {
        $room = $this->rooms->findOrFail($roomId);
        $before = $room->only(['id', 'name', 'capacity']);
        $updatedRoom = $this->rooms->update($room, $data);

        Log::channel('booking')->info('Room updated', [
            'actor_id' => Auth::id(),
            'room_id' => $updatedRoom->id,
            'before' => $before,
            'after' => $updatedRoom->only(['id', 'name', 'capacity']),
        ]);

        return $updatedRoom;
    }

    /**
     * Delete a room.
     */
    public function deleteRoom(string $roomId): void
    {
        $room = $this->rooms->findOrFail($roomId);
        $snapshot = $room->only(['id', 'name', 'capacity']);

        $this->rooms->delete($room);

        Log::channel('booking')->info('Room deleted', [
            'actor_id' => Auth::id(),
            'room_id' => $snapshot['id'],
            'attributes' => $snapshot,
        ]);
    }
}
