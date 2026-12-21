<?php

namespace App\Http\Controllers;

use App\Models\Country;
use App\Models\Fixture;
use App\Models\League;
use App\Models\Player;
use App\Services\Football\LivescoreFootballProvider;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MatchController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status', 'all')->toString();
        $countryCode = $request->string('country', 'all')->toString();
        $leagueSlug = $request->string('league', 'all')->toString();
        $week = $request->string('week', 'all')->toString();
        $season = $request->string('season', 'all')->toString();
        $search = trim($request->string('search', '')->toString());

        $query = Fixture::with(['league.country', 'homeClub', 'awayClub']);

        if (in_array($status, [Fixture::STATUS_LIVE, Fixture::STATUS_SCHEDULED, Fixture::STATUS_FINISHED], true)) {
            $query->where('status', $status);
        }

        if ($countryCode !== '' && $countryCode !== 'all') {
            $query->whereHas('league.country', fn ($q) => $q->where('code', $countryCode));
        }

        if ($leagueSlug !== '' && $leagueSlug !== 'all') {
            $query->whereHas('league', fn ($q) => $q->where('slug', $leagueSlug));
        }

        if ($week !== '' && $week !== 'all' && ctype_digit($week)) {
            $query->where('matchday', (int) $week);
        }

        if ($season !== '' && $season !== 'all') {
            $query->where('season', $season);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->whereHas('homeClub', fn ($c) => $c->where('name', 'like', "%{$search}%")->orWhere('short_name', 'like', "%{$search}%"))
                    ->orWhereHas('awayClub', fn ($c) => $c->where('name', 'like', "%{$search}%")->orWhere('short_name', 'like', "%{$search}%"))
                    ->orWhereHas('league', fn ($l) => $l->where('name', 'like', "%{$search}%"));
            });
        }

        if ($status === Fixture::STATUS_SCHEDULED || ($week !== '' && $week !== 'all')) {
            $query->orderBy('kickoff_at', 'asc');
        } elseif ($status === Fixture::STATUS_FINISHED) {
            $query->orderByDesc('kickoff_at');
        } else {
            $query->orderByRaw("CASE status WHEN 'live' THEN 1 WHEN 'finished' THEN 2 ELSE 3 END")
                ->orderByRaw("CASE WHEN status = 'scheduled' THEN kickoff_at END ASC")
                ->orderByDesc('kickoff_at');
        }

        $fixtures = $query
            ->paginate(18)
            ->withQueryString();

        $weeksQuery = Fixture::select('matchday')->distinct()->orderBy('matchday');
        if ($leagueSlug !== '' && $leagueSlug !== 'all') {
            $weeksQuery->whereHas('league', fn ($q) => $q->where('slug', $leagueSlug));
        }

        return Inertia::render('matches/index', [
            'fixtures' => $fixtures,
            'countries' => Country::orderBy('name')->get(),
            'leagues' => League::with('country')->where('is_active', true)->orderBy('name')->get(),
            'availableWeeks' => $weeksQuery->pluck('matchday')->values(),
            'seasons' => Fixture::select('season')->distinct()->orderByDesc('season')->pluck('season'),
            'filters' => [
                'status' => $status,
                'country' => $countryCode,
                'league' => $leagueSlug,
                'week' => $week,
                'season' => $season,
                'search' => $search,
            ],
        ]);
    }

    public function show(Fixture $fixture, LivescoreFootballProvider $livescoreProvider): Response
    {
        $fixture->load([
            'league.country',
            'homeClub.statistic',
            'homeClub.players.currentStatistic',
            'awayClub.statistic',
            'awayClub.players.currentStatistic',
        ]);

        // Fetch & cache real match events (goals, cards, subs) on-demand for past/live matches
        if (
            $fixture->events === null
            && $fixture->status !== Fixture::STATUS_SCHEDULED
            && $fixture->external_id
            && config('football.provider') === 'livescore'
        ) {
            try {
                $livescoreProvider->syncFixtureDetails($fixture);
                $fixture->refresh();
                $fixture->load([
                    'league.country',
                    'homeClub.statistic',
                    'homeClub.players.currentStatistic',
                    'awayClub.statistic',
                    'awayClub.players.currentStatistic',
                ]);
            } catch (\Throwable) {
                // Gracefully fall back if upstream summary is temporarily unavailable
            }
        }

        // Resolve player slug & photo for every match event so every player name links to /players/{slug}
        $clubPlayers = collect($fixture->homeClub?->players ?? [])
            ->merge($fixture->awayClub?->players ?? []);
        $byExtId = $clubPlayers->whereNotNull('external_id')->keyBy('external_id');
        $byName = $clubPlayers->keyBy(fn (Player $p) => strtolower($p->name));

        $enrichedEvents = collect($fixture->events ?? [])->map(function (array $ev) use ($byExtId, $byName) {
            $extId = $ev['player_external_id'] ?? null;
            $nameKey = strtolower((string) ($ev['player'] ?? ''));

            $matched = ($extId ? $byExtId->get((string) $extId) : null)
                ?? $byName->get($nameKey)
                ?? ($extId ? Player::where('external_id', (string) $extId)->first() : null)
                ?? Player::where('name', $ev['player'] ?? '')->first();

            return [
                ...$ev,
                'player_slug' => $matched?->slug,
                'player_photo' => $matched?->photo_url,
            ];
        })->all();

        $fixture->setAttribute('events', $enrichedEvents);

        $headToHead = Fixture::with(['homeClub', 'awayClub', 'league'])
            ->finished()
            ->where('id', '!=', $fixture->id)
            ->where(function ($q) use ($fixture) {
                $q->where(function ($inner) use ($fixture) {
                    $inner->where('home_club_id', $fixture->home_club_id)
                        ->where('away_club_id', $fixture->away_club_id);
                })->orWhere(function ($inner) use ($fixture) {
                    $inner->where('home_club_id', $fixture->away_club_id)
                        ->where('away_club_id', $fixture->home_club_id);
                });
            })
            ->orderByDesc('kickoff_at')
            ->limit(5)
            ->get();

        return Inertia::render('matches/show', [
            'fixture' => $fixture,
            'headToHead' => $headToHead,
        ]);
    }
}
