<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Club;
use App\Models\Country;
use App\Models\Fixture;
use App\Models\League;
use App\Models\Player;
use App\Models\PlayerStatistic;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $liveFixtures = Fixture::with(['league.country', 'homeClub', 'awayClub'])
            ->live()
            ->orderBy('kickoff_at')
            ->limit(6)
            ->get();

        $upcomingFixtures = Fixture::with(['league.country', 'homeClub', 'awayClub'])
            ->scheduled()
            ->orderBy('kickoff_at')
            ->limit(6)
            ->get();

        $recentResults = Fixture::with(['league.country', 'homeClub', 'awayClub'])
            ->finished()
            ->orderByDesc('kickoff_at')
            ->limit(6)
            ->get();

        $leagues = League::with('country')
            ->withCount('clubs')
            ->where('is_active', true)
            ->get();

        $topPlayers = PlayerStatistic::with(['player.club', 'league'])
            ->where('season', '2026/27')
            ->orderByDesc('rating')
            ->limit(6)
            ->get();

        $latestArticles = Article::with(['author:id,name', 'league:id,name,slug'])
            ->published()
            ->orderByDesc('published_at')
            ->limit(4)
            ->get();

        return Inertia::render('home', [
            'liveFixtures' => $liveFixtures,
            'upcomingFixtures' => $upcomingFixtures,
            'recentResults' => $recentResults,
            'leagues' => $leagues,
            'topPlayers' => $topPlayers,
            'latestArticles' => $latestArticles,
            'stats' => [
                'countries' => Country::count(),
                'leagues' => League::count(),
                'clubs' => Club::count(),
                'players' => Player::count(),
            ],
        ]);
    }
}
