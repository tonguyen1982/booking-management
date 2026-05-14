<?php

namespace Database\Seeders;

use App\Models\Room;
use Illuminate\Database\Seeder;

class RoomSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $rooms = [
            ['name' => 'Focus Room A', 'capacity' => 4],
            ['name' => 'Meeting Room B', 'capacity' => 8],
            ['name' => 'Conference Room C', 'capacity' => 12],
        ];

        foreach ($rooms as $room) {
            Room::query()->updateOrCreate(
                ['name' => $room['name']],
                ['capacity' => $room['capacity']]
            );
        }
    }
}
