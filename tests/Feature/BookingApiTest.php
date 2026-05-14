<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BookingApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_rooms(): void
    {
        Room::factory()->count(9)->create();
        Room::factory()->create(['name' => 'Alpha Room', 'capacity' => 6]);

        $response = $this->getJson('/api/rooms?per_page=5');

        $response
            ->assertOk()
            ->assertJsonStructure([
                'data',
                'links',
                'meta' => ['current_page', 'last_page', 'per_page', 'total'],
            ])
            ->assertJsonPath('meta.per_page', 5);
    }

    public function test_it_filters_rooms_by_keyword(): void
    {
        Room::factory()->create(['name' => 'Ocean View', 'capacity' => 10]);
        Room::factory()->create(['name' => 'Sunset Hub', 'capacity' => 8]);

        $response = $this->getJson('/api/rooms?keyword=Ocean');

        $response
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonFragment(['name' => 'Ocean View']);
    }

    public function test_it_filters_rooms_by_available_time_slot(): void
    {
        $availableRoom = Room::factory()->create(['name' => 'Available Room']);
        $bookedRoom = Room::factory()->create(['name' => 'Booked Room']);

        Booking::factory()->for($bookedRoom)->create([
            'start_time' => '2026-05-14 09:00:00',
            'end_time' => '2026-05-14 10:00:00',
        ]);

        $response = $this->getJson('/api/rooms?start_time=2026-05-14 09:15:00&end_time=2026-05-14 09:45:00');

        $response
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonFragment([
                'id' => $availableRoom->id,
                'name' => 'Available Room',
            ])
            ->assertJsonMissing([
                'id' => $bookedRoom->id,
                'name' => 'Booked Room',
            ]);
    }

    public function test_it_lists_bookings_for_a_room(): void
    {
        $room = Room::factory()->create();
        Booking::factory()->for($room)->create([
            'user_name' => 'Alice',
        ]);

        $response = $this->getJson("/api/rooms/{$room->id}/bookings");

        $response
            ->assertOk()
            ->assertJsonFragment([
                'user_name' => 'Alice',
                'room_id' => $room->id,
            ]);
    }

    public function test_admin_can_create_a_booking(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $room = Room::factory()->create();

        Sanctum::actingAs($admin);

        $payload = [
            'room_id' => $room->id,
            'user_name' => 'Alice',
            'start_time' => '2026-05-14 09:00:00',
            'end_time' => '2026-05-14 10:00:00',
        ];

        $response = $this->postJson('/api/bookings', $payload);

        $response
            ->assertCreated()
            ->assertJsonFragment([
                'room_id' => $room->id,
                'user_name' => 'Alice',
            ]);

        $this->assertDatabaseHas('bookings', [
            'room_id' => $room->id,
            'user_name' => 'Alice',
        ]);
    }

    public function test_it_prevents_overlapping_bookings(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $room = Room::factory()->create();

        Booking::factory()->for($room)->create([
            'start_time' => '2026-05-14 09:00:00',
            'end_time' => '2026-05-14 10:00:00',
        ]);

        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/bookings', [
            'room_id' => $room->id,
            'user_name' => 'Bob',
            'start_time' => '2026-05-14 09:30:00',
            'end_time' => '2026-05-14 10:30:00',
        ]);

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors('room_id');
    }

    public function test_it_rejects_when_start_time_is_after_end_time(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $room = Room::factory()->create();

        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/bookings', [
            'room_id' => $room->id,
            'user_name' => 'Charlie',
            'start_time' => '2026-05-14 11:00:00',
            'end_time' => '2026-05-14 10:00:00',
        ]);

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors('end_time');
    }

    public function test_non_admin_cannot_create_a_booking(): void
    {
        $user = User::factory()->create(['is_admin' => false]);
        $room = Room::factory()->create();

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/bookings', [
            'room_id' => $room->id,
            'user_name' => 'David',
            'start_time' => '2026-05-14 09:00:00',
            'end_time' => '2026-05-14 10:00:00',
        ]);

        $response->assertForbidden();
    }

    public function test_admin_can_delete_a_booking(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $booking = Booking::factory()->create();

        Sanctum::actingAs($admin);

        $response = $this->deleteJson("/api/bookings/{$booking->id}");

        $response->assertNoContent();
        $this->assertDatabaseMissing('bookings', ['id' => $booking->id]);
    }

    public function test_admin_can_update_a_booking(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $booking = Booking::factory()->create([
            'user_name' => 'Before Update',
            'start_time' => '2026-05-14 09:00:00',
            'end_time' => '2026-05-14 10:00:00',
        ]);

        Sanctum::actingAs($admin);

        $response = $this->putJson("/api/bookings/{$booking->id}", [
            'room_id' => $booking->room_id,
            'user_name' => 'After Update',
            'start_time' => '2026-05-14 10:30:00',
            'end_time' => '2026-05-14 11:30:00',
        ]);

        $response
            ->assertOk()
            ->assertJsonFragment([
                'id' => $booking->id,
                'user_name' => 'After Update',
            ]);

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'user_name' => 'After Update',
        ]);
    }

    public function test_admin_can_create_a_room(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/rooms', [
            'name' => 'Focus Lab',
            'capacity' => 14,
        ]);

        $response
            ->assertCreated()
            ->assertJsonFragment([
                'name' => 'Focus Lab',
                'capacity' => 14,
            ]);

        $this->assertDatabaseHas('rooms', [
            'name' => 'Focus Lab',
            'capacity' => 14,
        ]);
    }

    public function test_admin_can_update_a_room(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $room = Room::factory()->create([
            'name' => 'Old Room',
            'capacity' => 5,
        ]);

        Sanctum::actingAs($admin);

        $response = $this->putJson("/api/rooms/{$room->id}", [
            'name' => 'New Room',
            'capacity' => 9,
        ]);

        $response
            ->assertOk()
            ->assertJsonFragment([
                'id' => $room->id,
                'name' => 'New Room',
                'capacity' => 9,
            ]);

        $this->assertDatabaseHas('rooms', [
            'id' => $room->id,
            'name' => 'New Room',
            'capacity' => 9,
        ]);
    }

    public function test_admin_can_delete_a_room(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $room = Room::factory()->create();

        Sanctum::actingAs($admin);

        $response = $this->deleteJson("/api/rooms/{$room->id}");

        $response->assertNoContent();
        $this->assertDatabaseMissing('rooms', ['id' => $room->id]);
    }
}
