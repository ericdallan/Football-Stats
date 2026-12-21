<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Club;
use App\Models\Country;
use App\Models\Fixture;
use App\Models\League;
use App\Models\Player;
use App\Models\SyncLog;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $provider = (string) config('football.provider', 'livescore');

        return Inertia::render('admin/dashboard', [
            'metrics' => [
                'countries' => Country::count(),
                'leagues' => League::count(),
                'clubs' => Club::count(),
                'players' => Player::count(),
                'fixtures' => Fixture::count(),
                'live_fixtures' => Fixture::live()->count(),
                'articles' => Article::count(),
                'users' => User::count(),
            ],
            'syncLogs' => SyncLog::orderByDesc('started_at')->limit(10)->get(),
            'providerConfig' => [
                'active_provider' => $provider,
                'api_key_configured' => $provider === 'livescore' || (bool) config('football.api_football.key'),
                'base_url' => $provider === 'livescore'
                    ? (string) config('football.livescore.base_url')
                    : (string) config('football.api_football.base_url'),
            ],
        ]);
    }
}
