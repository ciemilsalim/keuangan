<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login_from_protected_routes(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
        $this->get('/transaksi')->assertRedirect('/login');
        $this->get('/progres')->assertRedirect('/login');
        $this->get('/laporan')->assertRedirect('/login');
        $this->get('/pengaturan')->assertRedirect('/login');
    }

    public function test_login_page_renders_successfully(): void
    {
        $this->get('/login')->assertStatus(200);
    }

    public function test_authenticated_user_initializes_default_project_and_views_dashboard(): void
    {
        $user = User::factory()->create(['name' => 'Andi Wijaya']);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertStatus(200);
        $this->assertDatabaseHas('project_settings', [
            'user_id' => $user->id,
        ]);
        $this->assertGreaterThanOrEqual(6, $user->projectStages()->count());
    }
}
