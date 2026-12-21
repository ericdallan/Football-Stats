<?php

namespace App\Http\Controllers;

use App\Models\ClubStatistic;
use App\Models\Fixture;
use App\Models\League;
use App\Models\Player;
use App\Models\PlayerStatistic;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StatisticsController extends Controller
{
    public function index(Request $request): Response
    {
        $leagues = League::with('country')->where('is_active', true)->orderBy('name')->get();
        $leagueSlug = $request->string('league', 'all')->toString();
        $selectedLeague = $leagueSlug !== 'all'
            ? $leagues->firstWhere('slug', $leagueSlug)
            : null;

        $playerBase = PlayerStatistic::with(['player.club', 'league.country'])
            ->where('appearances', '>', 0);

        $clubBase = ClubStatistic::with(['club.league.country', 'league.country']);
        $fixtureBase = Fixture::query();

        if ($selectedLeague) {
            $playerBase->where('league_id', $selectedLeague->id);
            $clubBase->where('league_id', $selectedLeague->id);
            $fixtureBase->where('league_id', $selectedLeague->id);
        }

        $topScorers = (clone $playerBase)->orderByDesc('goals')->orderByDesc('assists')->limit(12)->get();
        $topAssists = (clone $playerBase)->orderByDesc('assists')->orderByDesc('goals')->limit(12)->get();
        $topShots = (clone $playerBase)->orderByDesc('shots_on_target')->orderByDesc('shots_total')->limit(12)->get();
        $topRated = (clone $playerBase)->where('appearances', '>=', 5)->orderByDesc('rating')->orderByDesc('goals')->limit(12)->get();
        $mostCards = (clone $playerBase)->orderByDesc('red_cards')->orderByDesc('yellow_cards')->limit(12)->get();

        $bestAttack = (clone $clubBase)->orderByDesc('goals_scored')->limit(10)->get();
        $bestDefense = (clone $clubBase)->where('matches_played', '>', 0)->orderBy('goals_conceded')->orderByDesc('clean_sheets')->limit(10)->get();
        $topPossession = (clone $clubBase)->where('avg_possession', '>', 0)->orderByDesc('avg_possession')->limit(10)->get();
        $topClubShots = (clone $clubBase)->where('shots_per_match', '>', 0)->orderByDesc('shots_per_match')->limit(10)->get();

        $finishedMatches = (clone $fixtureBase)->finished()->count();
        $totalGoals = (int) (clone $fixtureBase)->finished()->selectRaw('COALESCE(SUM(home_score + away_score), 0) as total')->value('total');

        $leagueComparisons = $leagues->map(function (League $league) {
            $finished = Fixture::where('league_id', $league->id)->finished();
            $matches = $finished->count();
            $goals = (int) (clone $finished)->selectRaw('COALESCE(SUM(home_score + away_score), 0) as total')->value('total');
            $cleanSheets = (int) ClubStatistic::where('league_id', $league->id)->sum('clean_sheets');
            $avgPoss = (float) ClubStatistic::where('league_id', $league->id)->where('avg_possession', '>', 0)->avg('avg_possession');
            $topScorer = PlayerStatistic::with('player')
                ->where('league_id', $league->id)
                ->orderByDesc('goals')
                ->first();

            return [
                'id' => $league->id,
                'name' => $league->name,
                'slug' => $league->slug,
                'logo_url' => $league->logo_url,
                'country' => $league->country,
                'matches_played' => $matches,
                'total_goals' => $goals,
                'avg_goals' => $matches > 0 ? round($goals / $matches, 2) : 0,
                'avg_possession' => round($avgPoss, 1),
                'clean_sheets' => $cleanSheets,
                'top_scorer' => $topScorer ? [
                    'name' => $topScorer->player?->name,
                    'slug' => $topScorer->player?->slug,
                    'photo_url' => $topScorer->player?->photo_url,
                    'goals' => $topScorer->goals,
                ] : null,
            ];
        });

        return Inertia::render('statistics/index', [
            'leagues' => $leagues,
            'selectedLeague' => $selectedLeague,
            'filters' => [
                'league' => $selectedLeague ? $selectedLeague->slug : 'all',
            ],
            'summary' => [
                'matches_played' => $finishedMatches,
                'total_goals' => $totalGoals,
                'avg_goals' => $finishedMatches > 0 ? round($totalGoals / $finishedMatches, 2) : 0,
                'active_players' => (clone $playerBase)->count(),
                'total_players' => $selectedLeague
                    ? Player::whereHas('club', fn ($q) => $q->where('league_id', $selectedLeague->id))->count()
                    : Player::count(),
            ],
            'playerStats' => [
                'scorers' => $topScorers,
                'assists' => $topAssists,
                'shots' => $topShots,
                'rated' => $topRated,
                'cards' => $mostCards,
            ],
            'clubStats' => [
                'attack' => $bestAttack,
                'defense' => $bestDefense,
                'possession' => $topPossession,
                'shots' => $topClubShots,
            ],
            'leagueComparisons' => $leagueComparisons,
        ]);
    }
}
