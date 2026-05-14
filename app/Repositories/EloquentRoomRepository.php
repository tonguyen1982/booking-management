<?php

namespace App\Repositories;

use App\Models\Room;
use App\Repositories\Contracts\RoomRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class EloquentRoomRepository implements RoomRepositoryInterface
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
    ): LengthAwarePaginator
    {
        return Room::query()
            ->withCount('bookings')
            ->when($keyword, function ($query, $keyword): void {
                $query->where('name', 'like', "%{$keyword}%");
            })
            ->when($startTime && $endTime, function ($query) use ($startTime, $endTime): void {
                $query->whereDoesntHave('bookings', function ($bookingQuery) use ($startTime, $endTime): void {
                    $bookingQuery
                        ->where('start_time', '<', $endTime)
                        ->where('end_time', '>', $startTime);
                });
            })
            ->orderBy('name')
            ->paginate($perPage);
    }

    /**
     * Find a room or fail.
     */
    public function findOrFail(string $id): Room
    {
        return Room::query()
            ->withCount('bookings')
            ->with(['bookings' => fn ($query) => $query->latest('start_time')->limit(5)])
            ->findOrFail($id);
    }

    /**
     * Create a room.
     *
     * @param array<string, mixed> $data
     */
    public function create(array $data): Room
    {
        return Room::query()->create($data)->fresh(['bookings'])->loadCount('bookings');
    }

    /**
     * Update a room.
     *
     * @param array<string, mixed> $data
     */
    public function update(Room $room, array $data): Room
    {
        $room->update($data);

        return $room->fresh(['bookings'])->loadCount('bookings');
    }

    /**
     * Delete a room.
     */
    public function delete(Room $room): bool
    {
        return (bool) $room->delete();
    }
}
