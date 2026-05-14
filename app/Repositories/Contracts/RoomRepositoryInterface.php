<?php

namespace App\Repositories\Contracts;

use App\Models\Room;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface RoomRepositoryInterface
{
    /**
     * Get all rooms.
     *
     * @return LengthAwarePaginator<int, Room>
     */
    public function paginate(
        int $perPage = 10,
        ?string $keyword = null,
        ?string $startTime = null,
        ?string $endTime = null
    ): LengthAwarePaginator;

    /**
     * Find a room or fail.
     */
    public function findOrFail(string $id): Room;

    /**
     * Create a room.
     *
     * @param array<string, mixed> $data
     */
    public function create(array $data): Room;

    /**
     * Update a room.
     *
     * @param array<string, mixed> $data
     */
    public function update(Room $room, array $data): Room;

    /**
     * Delete a room.
     */
    public function delete(Room $room): bool;
}
