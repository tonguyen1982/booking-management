<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_login_and_receive_a_token(): void
    {
        User::factory()->create([
            'email' => 'admin-test@example.com',
            'password' => 'password',
            'is_admin' => true,
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'admin-test@example.com',
            'password' => 'password',
        ]);

        $response
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'token',
                    'token_type',
                    'user' => ['id', 'name', 'email', 'is_admin'],
                ],
            ]);
    }
}
