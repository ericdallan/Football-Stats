<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_authenticated_users_are_redirected_by_role()
    {
        $member = User::factory()->create(['role' => User::ROLE_USER]);
        $this->actingAs($member)->get('/dashboard')->assertRedirect(route('home'));

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $this->actingAs($admin)->get('/dashboard')->assertRedirect(route('admin.dashboard'));
    }
}
