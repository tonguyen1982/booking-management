<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var class-string<Booking>
     */
    protected $model = Booking::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startTime = now()->addDay()->setTime(9, 0);

        return [
            'room_id' => Room::factory(),
            'user_name' => $this->faker->name(),
            'start_time' => $startTime,
            'end_time' => (clone $startTime)->addHour(),
        ];
    }
}
