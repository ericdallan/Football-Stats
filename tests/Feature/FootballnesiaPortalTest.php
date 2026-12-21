<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Club;
use App\Models\Country;
use App\Models\Fixture;
use App\Models\League;
use App\Models\Player;
use App\Models\User;
use Database\Seeders\FootballDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FootballnesiaPortalTest extends TestCase
{
    use RefreshDatabase;

    private Fixture $fixture;

    private Club $club;

    private Player $player;

    private Article $article;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FootballDataSeeder::class);

        $country = Country::create(['name' => 'England', 'code' => 'GB', 'flag_emoji' => '🏴󠁧󠁢󠁥󠁮󠁧󠁿']);
        $league = League::create([
            'country_id' => $country->id,
            'name' => 'Premier League',
            'slug' => 'eng-1-premier-league',
            'season' => '2026/27',
        ]);
        $this->club = Club::create([
            'league_id' => $league->id,
            'name' => 'Arsenal',
            'short_name' => 'Arsenal',
            'slug' => 'arsenal-359',
            'code' => 'ARS',
        ]);
        $awayClub = Club::create([
            'league_id' => $league->id,
            'name' => 'Liverpool',
            'short_name' => 'Liverpool',
            'slug' => 'liverpool-364',
            'code' => 'LIV',
        ]);
        $this->player = Player::create([
            'club_id' => $this->club->id,
            'name' => 'Bukayo Saka',
            'slug' => 'bukayo-saka-1',
            'position' => 'FW',
            'jersey_number' => 7,
            'nationality' => 'England',
            'age' => 25,
        ]);
        $this->fixture = Fixture::create([
            'league_id' => $league->id,
            'home_club_id' => $this->club->id,
            'away_club_id' => $awayClub->id,
            'season' => '2026/27',
            'matchday' => 1,
            'kickoff_at' => now(),
            'status' => Fixture::STATUS_FINISHED,
            'home_score' => 2,
            'away_score' => 1,
        ]);

        $admin = User::where('role', User::ROLE_ADMIN)->firstOrFail();
        $this->article = Article::create([
            'author_id' => $admin->id,
            'league_id' => $league->id,
            'title' => 'Matchday Review',
            'slug' => 'matchday-review',
            'excerpt' => 'Summary of the matchday.',
            'content' => 'Full matchday report.',
            'category' => 'Match Report',
            'is_published' => true,
            'published_at' => now(),
        ]);
    }

    public function test_public_portal_pages_return_ok(): void
    {
        $this->get('/')->assertOk();
        $this->get('/matches')->assertOk();
        $this->get("/matches/{$this->fixture->id}")->assertOk();
        $this->get('/leagues')->assertOk();
        $this->get('/statistics')->assertOk();
        $this->get('/clubs')->assertOk();
        $this->get("/clubs/{$this->club->slug}")->assertOk();
        $this->get('/players')->assertOk();
        $this->get("/players/{$this->player->slug}")->assertOk();
        $this->get('/news')->assertOk();
        $this->get("/news/{$this->article->slug}")->assertOk();
    }

    public function test_admin_panel_requires_admin_or_editor_role(): void
    {
        $this->get('/admin')->assertRedirect('/login');

        $regularUser = User::where('role', User::ROLE_USER)->firstOrFail();
        $this->actingAs($regularUser)->get('/admin')->assertForbidden();

        $admin = User::where('role', User::ROLE_ADMIN)->firstOrFail();
        $this->actingAs($admin)->get('/admin')->assertOk();
        $this->actingAs($admin)->get('/admin/articles')->assertOk();
        $this->actingAs($admin)->get('/admin/fixtures')->assertOk();
    }

    public function test_admin_can_trigger_sync_and_create_article(): void
    {
        config(['football.provider' => 'local']);

        $admin = User::where('role', User::ROLE_ADMIN)->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/sync', ['type' => 'full'])
            ->assertRedirect();

        $this->assertDatabaseHas('sync_logs', [
            'provider' => 'local_seeded',
            'sync_type' => 'full',
            'status' => 'success',
        ]);

        $this->actingAs($admin)
            ->post('/admin/articles', [
                'title' => 'Champions League Quarterfinals Preview',
                'category' => 'Preview',
                'excerpt' => 'Key tactical battles to watch across Europe.',
                'content' => 'Detailed analysis of all four quarterfinal ties.',
                'is_published' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('articles', [
            'title' => 'Champions League Quarterfinals Preview',
        ]);
    }
}
