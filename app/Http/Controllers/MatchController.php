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

        // Fetch & cache real match events + formations/lineups on-demand for past/live matches
        if (
            ($fixture->events === null || $fixture->lineups === null)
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

        // Resolve player slug & photo for match events AND lineup starters/subs
        $clubPlayers = collect($fixture->homeClub?->players ?? [])
            ->merge($fixture->awayClub?->players ?? []);
        $byExtId = $clubPlayers->whereNotNull('external_id')->keyBy('external_id');
        $byName = $clubPlayers->keyBy(fn (Player $p) => strtolower($p->name));

        $resolvePlayer = function (?string $extId, ?string $name) use ($byExtId, $byName): ?Player {
            $nameKey = strtolower((string) $name);

            return ($extId ? $byExtId->get($extId) : null)
                ?? ($nameKey !== '' ? $byName->get($nameKey) : null)
                ?? ($extId ? Player::where('external_id', $extId)->first() : null)
                ?? ($name ? Player::where('name', $name)->first() : null);
        };

        $enrichedEvents = collect($fixture->events ?? [])->map(function (array $ev) use ($resolvePlayer) {
            $matched = $resolvePlayer(
                isset($ev['player_external_id']) ? (string) $ev['player_external_id'] : null,
                $ev['player'] ?? null
            );

            return [
                ...$ev,
                'player_slug' => $matched?->slug,
                'player_photo' => $matched?->photo_url,
            ];
        })->all();

        $fixture->setAttribute('events', $enrichedEvents);

        if (is_array($fixture->lineups)) {
            $enrichedLineups = [];
            foreach (['home', 'away'] as $side) {
                $sideData = $fixture->lineups[$side] ?? null;
                if (! is_array($sideData)) {
                    $enrichedLineups[$side] = null;
                    continue;
                }
                foreach (['starters', 'subs'] as $group) {
                    $sideData[$group] = collect($sideData[$group] ?? [])->map(function (array $p) use ($resolvePlayer) {
                        $matched = $resolvePlayer(
                            isset($p['external_id']) ? (string) $p['external_id'] : null,
                            $p['name'] ?? null
                        );

                        return [
                            ...$p,
                            'slug' => $matched?->slug,
                            'photo_url' => $matched?->photo_url ?? (
                                ! empty($p['external_id'])
                                    ? "https://a.espncdn.com/combiner/i?img=/i/headshots/soccer/players/full/{$p['external_id']}.png&w=160&h=160"
                                    : null
                            ),
                        ];
                    })->all();
                }
                $enrichedLineups[$side] = $sideData;
            }
            $fixture->setAttribute('lineups', $enrichedLineups);
        }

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
