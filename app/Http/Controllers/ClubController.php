<?php

namespace App\Http\Controllers;

use App\Models\Club;
use App\Models\Fixture;
use App\Models\League;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClubController extends Controller
{
    public function index(Request $request): Response
    {
        $leagueSlug = $request->string('league', 'all')->toString();
        $search = trim($request->string('search', '')->toString());

        $query = Club::with(['league.country', 'standing', 'statistic'])
            ->withCount('players');

        if ($leagueSlug !== '' && $leagueSlug !== 'all') {
            $query->whereHas('league', fn ($q) => $q->where('slug', $leagueSlug));
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('manager_name', 'like', "%{$search}%");
            });
        }

        return Inertia::render('clubs/index', [
            'clubs' => $query->orderBy('name')->get(),
            'leagues' => League::with('country')->orderBy('name')->get(),
            'filters' => [
                'league' => $leagueSlug,
                'search' => $search,
            ],
        ]);
    }

    public function show(Club $club): Response
    {
        $club->load([
            'league.country',
            'standing',
            'statistic',
            'players.currentStatistic',
        ]);

        $fixtures = Fixture::with(['league', 'homeClub', 'awayClub'])
            ->where(function ($q) use ($club) {
                $q->where('home_club_id', $club->id)
                    ->orWhere('away_club_id', $club->id);
            })
            ->orderByDesc('kickoff_at')
            ->limit(8)
            ->get();

        return Inertia::render('clubs/show', [
            'club' => $club,
            'fixtures' => $fixtures,
        ]);
    }
}
