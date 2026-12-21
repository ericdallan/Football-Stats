<?php

namespace App\Http\Controllers;

use App\Models\Fixture;
use App\Models\League;
use App\Models\PlayerStatistic;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LeagueController extends Controller
{
    public function index(Request $request): Response
    {
        $leagues = League::with('country')->where('is_active', true)->get();
        $selectedSlug = $request->string('league', $leagues->first()?->slug ?? '')->toString();

        $selectedLeague = League::with([
            'country',
            'standings.club',
            'clubStatistics.club',
        ])->where('slug', $selectedSlug)->first() ?? $leagues->first();

        $topScorers = collect();
        $topAssists = collect();
        $weekFixtures = collect();
        $availableWeeks = collect();
        $selectedWeek = null;
        $leagueSummary = [
            'matches_played' => 0,
            'avg_goals' => 0,
            'avg_possession' => 50,
            'clean_sheets' => 0,
        ];

        if ($selectedLeague) {
            $topScorers = PlayerStatistic::with(['player.club'])
                ->where('league_id', $selectedLeague->id)
                ->where('season', $selectedLeague->season)
                ->orderByDesc('goals')
                ->orderByDesc('assists')
                ->limit(8)
                ->get();

            $topAssists = PlayerStatistic::with(['player.club'])
                ->where('league_id', $selectedLeague->id)
                ->where('season', $selectedLeague->season)
                ->orderByDesc('assists')
                ->orderByDesc('goals')
                ->limit(8)
                ->get();

            $availableWeeks = Fixture::where('league_id', $selectedLeague->id)
                ->select('matchday')
                ->distinct()
                ->orderBy('matchday')
                ->pluck('matchday')
                ->values();

            $requestedWeek = $request->integer('week', 0);
            if ($requestedWeek > 0 && $availableWeeks->contains($requestedWeek)) {
                $selectedWeek = $requestedWeek;
            } else {
                // Default to latest finished week or first available week
                $latestFinishedWeek = Fixture::where('league_id', $selectedLeague->id)
                    ->finished()
                    ->max('matchday');
                $selectedWeek = $latestFinishedWeek ?: $availableWeeks->first();
            }

            if ($selectedWeek) {
                $weekFixtures = Fixture::with(['league.country', 'homeClub', 'awayClub'])
                    ->where('league_id', $selectedLeague->id)
                    ->where('matchday', $selectedWeek)
                    ->orderBy('kickoff_at')
                    ->get();
            }

            $totalMatches = $selectedLeague->standings->sum('played') / 2;
            $totalGoals = $selectedLeague->standings->sum('goals_for');
            $possAvg = $selectedLeague->clubStatistics->where('avg_possession', '>', 0)->avg('avg_possession');
            $leagueSummary = [
                'matches_played' => (int) $totalMatches,
                'avg_goals' => $totalMatches > 0 ? round($totalGoals / $totalMatches, 2) : 0,
                'avg_possession' => $possAvg ? round((float) $possAvg, 1) : 50.0,
                'clean_sheets' => (int) $selectedLeague->clubStatistics->sum('clean_sheets'),
            ];
        }

        return Inertia::render('leagues/index', [
            'leagues' => $leagues,
            'selectedLeague' => $selectedLeague,
            'topScorers' => $topScorers,
            'topAssists' => $topAssists,
            'weekFixtures' => $weekFixtures,
            'availableWeeks' => $availableWeeks,
            'selectedWeek' => $selectedWeek,
            'leagueSummary' => $leagueSummary,
        ]);
    }
}
