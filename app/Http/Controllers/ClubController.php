<?php

namespace App\Http\Controllers;

use App\Models\Club;
use App\Models\Fixture;
use App\Models\League;
use App\Services\Football\LivescoreFootballProvider;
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

    public function show(Club $club, LivescoreFootballProvider $livescoreProvider): Response
    {
        $club->load([
            'league.country',
            'standing',
            'statistic',
            'players.currentStatistic',
        ]);

        $recentFinished = Fixture::with(['league', 'homeClub', 'awayClub'])
            ->finished()
            ->where(function ($q) use ($club) {
                $q->where('home_club_id', $club->id)
                    ->orWhere('away_club_id', $club->id);
            })
            ->orderByDesc('kickoff_at')
            ->limit(6)
            ->get();

        // Lazily hydrate up to 3 recent finished matches to populate real Club Formation History
        if (config('football.provider') === 'livescore') {
            $hydrated = 0;
            foreach ($recentFinished as $f) {
                if ($hydrated >= 3) {
                    break;
                }
                if ($f->home_formation === null && $f->away_formation === null && $f->external_id) {
                    try {
                        $livescoreProvider->syncFixtureDetails($f);
                        $f->refresh();
                        $hydrated++;
                    } catch (\Throwable) {
                        break;
                    }
                }
            }
        }

        // Build Club Formation History & Usage Summary
        $formationCounts = [];
        $formationTimeline = [];

        foreach ($recentFinished as $f) {
            $isHome = $f->home_club_id === $club->id;
            $formation = $isHome ? $f->home_formation : $f->away_formation;
            if (! $formation) {
                continue;
            }

            $myScore = (int) ($isHome ? $f->home_score : $f->away_score);
            $oppScore = (int) ($isHome ? $f->away_score : $f->home_score);
            $result = $myScore > $oppScore ? 'W' : ($myScore < $oppScore ? 'L' : 'D');

            if (! isset($formationCounts[$formation])) {
                $formationCounts[$formation] = ['formation' => $formation, 'used' => 0, 'wins' => 0, 'draws' => 0, 'losses' => 0];
            }
            $formationCounts[$formation]['used']++;
            if ($result === 'W') {
                $formationCounts[$formation]['wins']++;
            } elseif ($result === 'D') {
                $formationCounts[$formation]['draws']++;
            } else {
                $formationCounts[$formation]['losses']++;
            }

            $opponent = $isHome ? $f->awayClub : $f->homeClub;
            $formationTimeline[] = [
                'fixture_id' => $f->id,
                'date' => $f->kickoff_at?->toIso8601String(),
                'matchday' => $f->matchday,
                'formation' => $formation,
                'is_home' => $isHome,
                'result' => $result,
                'score' => "{$f->home_score} - {$f->away_score}",
                'opponent' => $opponent ? [
                    'name' => $opponent->short_name ?? $opponent->name,
                    'slug' => $opponent->slug,
                    'code' => $opponent->code,
                    'logo_url' => $opponent->logo_url,
                    'primary_color' => $opponent->primary_color,
                ] : null,
            ];
        }

        usort($formationCounts, fn ($a, $b) => $b['used'] <=> $a['used']);

        $fixtures = Fixture::with(['league.country', 'homeClub', 'awayClub'])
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
            'formationSummary' => array_values($formationCounts),
            'formationHistory' => $formationTimeline,
        ]);
    }
}
