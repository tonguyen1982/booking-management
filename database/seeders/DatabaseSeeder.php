<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(RoomSeeder::class);

        User::query()->updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'is_admin' => true,
                'password' => 'password',
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'viewer@example.com'],
            [
                'name' => 'Room Viewer',
                'is_admin' => false,
                'password' => 'password',
            ]
        );
    }
}
