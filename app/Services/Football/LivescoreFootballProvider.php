<?php

namespace App\Services\Football;

use App\Models\Club;
use App\Models\ClubStatistic;
use App\Models\Country;
use App\Models\Fixture;
use App\Models\League;
use App\Models\LeagueStanding;
use App\Models\Player;
use App\Models\PlayerStatistic;
use App\Services\Football\Contracts\FootballDataProvider;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class LivescoreFootballProvider implements FootballDataProvider
{
    private const COUNTRY_FLAGS = [
        'England' => ['code' => 'GB', 'flag' => '🏴󠁧󠁢󠁥󠁮󠁧󠁿'],
        'Spain' => ['code' => 'ES', 'flag' => '🇪🇸'],
        'Italy' => ['code' => 'IT', 'flag' => '🇮🇹'],
        'Germany' => ['code' => 'DE', 'flag' => '🇩🇪'],
        'France' => ['code' => 'FR', 'flag' => '🇫🇷'],
        'Netherlands' => ['code' => 'NL', 'flag' => '🇳🇱'],
        'Portugal' => ['code' => 'PT', 'flag' => '🇵🇹'],
        'Brazil' => ['code' => 'BR', 'flag' => '🇧🇷'],
        'Argentina' => ['code' => 'AR', 'flag' => '🇦🇷'],
        'United States' => ['code' => 'US', 'flag' => '🇺🇸'],
        'Japan' => ['code' => 'JP', 'flag' => '🇯🇵'],
        'Saudi Arabia' => ['code' => 'SA', 'flag' => '🇸🇦'],
        'Turkey' => ['code' => 'TR', 'flag' => '🇹🇷'],
        'Scotland' => ['code' => 'SCO', 'flag' => '🏴󠁧󠁢󠁳󠁣󠁴󠁿'],
        'Indonesia' => ['code' => 'ID', 'flag' => '🇮🇩'],
        'Mexico' => ['code' => 'MX', 'flag' => '🇲🇽'],
    ];

    public function getProviderName(): string
    {
        return 'livescore_github_api';
    }

    /**
     * Fetch & cache real match keyEvents (goals, cards, subs) from /events/{eventId} on demand.
     */
    public function syncFixtureDetails(Fixture $fixture): bool
    {
        $fixture->loadMissing(['league', 'homeClub', 'awayClub']);
        $leagueSlug = $fixture->league?->external_id;
        if (! $leagueSlug || ! $fixture->external_id) {
            return false;
        }

        $response = $this->client()->get("/{$leagueSlug}/events/{$fixture->external_id}");
        if ($response->failed()) {
            return false;
        }

        $keyEvents = $response->json('keyEvents', []);
        $mappedEvents = [];

        foreach ($keyEvents as $ev) {
            $typeText = (string) ($ev['type']['text'] ?? 'Event');
            $type = match (true) {
                ! empty($ev['ownGoal']) => 'own_goal',
                ! empty($ev['penaltyKick']) && ! empty($ev['scoringPlay']) => 'penalty_goal',
                ! empty($ev['scoringPlay']) => 'goal',
                ! empty($ev['redCard']) => 'red_card',
                ! empty($ev['yellowCard']) => 'yellow_card',
                stripos($typeText, 'sub') !== false => 'substitution',
                default => Str::snake(strtolower($typeText)),
            };

            $clockDisplay = (string) ($ev['clock']['displayValue'] ?? '');
            preg_match('/(\d+)/', $clockDisplay, $m);
            $minute = isset($m[1]) ? (int) $m[1] : (int) round(((int) ($ev['clock']['value'] ?? 0)) / 60);

            $teamExtId = (string) ($ev['team']['id'] ?? '');
            $side = $teamExtId !== '' && $teamExtId === (string) $fixture->awayClub?->external_id ? 'away' : 'home';

            $athlete = $ev['athletesInvolved'][0] ?? null;
            $playerName = $athlete['fullName'] ?? $athlete['displayName'] ?? $typeText;
            $playerExtId = isset($athlete['id']) ? (string) $athlete['id'] : null;

            $mappedEvents[] = [
                'minute' => $minute,
                'display_clock' => $clockDisplay ?: "{$minute}'",
                'type' => $type,
                'label' => $typeText,
                'team' => $side,
                'player' => $playerName,
                'player_external_id' => $playerExtId,
            ];
        }

        // Parse team formations and Starting XI + Substitutes lineups
        $rosters = $response->json('rosters', []);
        $homeFormation = null;
        $awayFormation = null;
        $lineups = ['home' => null, 'away' => null];

        foreach ($rosters as $idx => $rosterGroup) {
            $teamExtId = (string) ($rosterGroup['team']['id'] ?? '');
            $side = $teamExtId !== '' && $teamExtId === (string) $fixture->awayClub?->external_id
                ? 'away'
                : ($teamExtId !== '' && $teamExtId === (string) $fixture->homeClub?->external_id
                    ? 'home'
                    : ($idx === 0 ? 'home' : 'away'));

            $formation = ! empty($rosterGroup['formation']) ? (string) $rosterGroup['formation'] : null;
            if ($side === 'home') {
                $homeFormation = $formation;
            } else {
                $awayFormation = $formation;
            }

            $starters = [];
            $subs = [];
            foreach ($rosterGroup['roster'] ?? [] as $entry) {
                $athlete = $entry['athlete'] ?? [];
                $name = $athlete['fullName'] ?? $athlete['displayName'] ?? null;
                if (! $name) {
                    continue;
                }
                $playerItem = [
                    'name' => $name,
                    'short_name' => $athlete['shortName'] ?? $name,
                    'external_id' => isset($athlete['id']) ? (string) $athlete['id'] : null,
                    'jersey' => (string) ($entry['jersey'] ?? ''),
                    'position' => (string) ($entry['position']['abbreviation'] ?? ''),
                    'formation_place' => (int) ($entry['formationPlace'] ?? 99),
                    'subbed_in' => (bool) ($entry['subbedIn'] ?? false),
                    'subbed_out' => (bool) ($entry['subbedOut'] ?? false),
                ];

                if (! empty($entry['starter'])) {
                    $starters[] = $playerItem;
                } else {
                    $subs[] = $playerItem;
                }
            }

            usort($starters, fn ($a, $b) => $a['formation_place'] <=> $b['formation_place']);

            $lineups[$side] = [
                'formation' => $formation,
                'starters' => $starters,
                'subs' => $subs,
            ];
        }

        $fixture->update([
            'events' => $mappedEvents,
            'home_formation' => $homeFormation,
            'away_formation' => $awayFormation,
            'lineups' => $lineups,
        ]);

        return true;
    }

    public function syncFixtures(?int $leagueId = null): int
    {
        $leagues = $this->ensureTargetLeagues($leagueId);
        $limit = 200;
        $synced = 0;

        foreach ($leagues as $league) {
            if (! $league->external_id) {
                continue;
            }

            $eventIndex = 0;
            for ($page = 1; $page <= 5; $page++) {
                $response = $this->client()->get("/{$league->external_id}/fixtures", [
                    'status' => 'all',
                    'limit' => $limit,
                    'page' => $page,
                ]);

                if ($response->failed()) {
                    break;
                }

                $events = $response->json('events', []);
                if (empty($events)) {
                    break;
                }

                foreach ($events as $event) {
                    $eventIndex++;
                    $comp = $event['competitions'][0] ?? null;
                    if (! $comp || empty($comp['competitors'])) {
                        continue;
                    }

                    $homeComp = collect($comp['competitors'])->firstWhere('homeAway', 'home');
                    $awayComp = collect($comp['competitors'])->firstWhere('homeAway', 'away');
                    if (! $homeComp || ! $awayComp) {
                        continue;
                    }

                    $homeClub = $this->upsertClubFromTeam($league, $homeComp['team'] ?? []);
                    $awayClub = $this->upsertClubFromTeam($league, $awayComp['team'] ?? []);
                    if (! $homeClub || ! $awayClub) {
                        continue;
                    }

                    $state = $event['status']['type']['state'] ?? 'pre';
                    $status = match ($state) {
                        'in' => Fixture::STATUS_LIVE,
                        'post' => Fixture::STATUS_FINISHED,
                        default => Fixture::STATUS_SCHEDULED,
                    };

                    $homeStats = $this->mapStats($homeComp['statistics'] ?? []);
                    $awayStats = $this->mapStats($awayComp['statistics'] ?? []);

                    $displayClock = (string) ($event['status']['displayClock'] ?? '');
                    preg_match('/(\d+)/', $displayClock, $m);
                    $minute = isset($m[1]) ? (int) $m[1] : ($status === Fixture::STATUS_FINISHED ? 90 : null);

                    $seasonYear = (int) ($event['season']['year'] ?? 2026);
                    $seasonLabel = $seasonYear.'/'.substr((string) ($seasonYear + 1), -2);

                    Fixture::updateOrCreate(
                        ['external_id' => (string) $event['id']],
                        [
                            'league_id' => $league->id,
                            'home_club_id' => $homeClub->id,
                            'away_club_id' => $awayClub->id,
                            'season' => $seasonLabel,
                            'matchday' => max(1, (int) ceil($eventIndex / 10)),
                            'kickoff_at' => Carbon::parse($event['date']),
                            'status' => $status,
                            'minute' => $minute,
                            'home_score' => $status === Fixture::STATUS_SCHEDULED ? null : (int) ($homeComp['score'] ?? 0),
                            'away_score' => $status === Fixture::STATUS_SCHEDULED ? null : (int) ($awayComp['score'] ?? 0),
                            'venue' => $comp['venue']['fullName'] ?? $homeClub->stadium_name,
                            'home_possession' => isset($homeStats['possessionPct']) ? (int) round((float) $homeStats['possessionPct']) : null,
                            'away_possession' => isset($awayStats['possessionPct']) ? (int) round((float) $awayStats['possessionPct']) : null,
                            'home_shots' => isset($homeStats['totalShots']) ? (int) $homeStats['totalShots'] : null,
                            'away_shots' => isset($awayStats['totalShots']) ? (int) $awayStats['totalShots'] : null,
                            'home_shots_on_target' => isset($homeStats['shotsOnTarget']) ? (int) $homeStats['shotsOnTarget'] : null,
                            'away_shots_on_target' => isset($awayStats['shotsOnTarget']) ? (int) $awayStats['shotsOnTarget'] : null,
                        ]
                    );

                    $synced++;
                }

                if (count($events) < $limit) {
                    break;
                }
            }
        }

        return $synced;
    }

    public function syncStandings(?int $leagueId = null): int
    {
        $leagues = $this->ensureTargetLeagues($leagueId);
        $synced = 0;

        foreach ($leagues as $league) {
            if (! $league->external_id) {
                continue;
            }

            $response = $this->client()->get("/{$league->external_id}/standings");
            if ($response->failed()) {
                continue;
            }

            $entries = $response->json('children.0.standings.entries', []);
            foreach ($entries as $idx => $entry) {
                $club = $this->upsertClubFromTeam($league, $entry['team'] ?? []);
                if (! $club) {
                    continue;
                }

                $stats = $this->mapStats($entry['stats'] ?? []);
                $played = (int) ($stats['gamesPlayed'] ?? 0);
                $won = (int) ($stats['wins'] ?? 0);
                $drawn = (int) ($stats['ties'] ?? 0);
                $lost = (int) ($stats['losses'] ?? 0);
                $gf = (int) ($stats['pointsFor'] ?? 0);
                $ga = (int) ($stats['pointsAgainst'] ?? 0);
                $gd = (int) ($stats['pointDifferential'] ?? ($gf - $ga));
                $pts = (int) ($stats['points'] ?? ($won * 3 + $drawn));
                $rank = (int) ($entry['rank'] ?? $stats['rank'] ?? ($idx + 1));

                LeagueStanding::updateOrCreate(
                    [
                        'league_id' => $league->id,
                        'club_id' => $club->id,
                        'season' => $league->season,
                    ],
                    [
                        'position' => $rank,
                        'played' => $played,
                        'won' => $won,
                        'drawn' => $drawn,
                        'lost' => $lost,
                        'goals_for' => $gf,
                        'goals_against' => $ga,
                        'goal_difference' => $gd,
                        'points' => $pts,
                        'form' => '',
                    ]
                );

                // Compute real club statistics from synced fixtures + standings
                $clubFixtures = Fixture::where('league_id', $league->id)
                    ->where('status', Fixture::STATUS_FINISHED)
                    ->where(fn ($q) => $q->where('home_club_id', $club->id)->orWhere('away_club_id', $club->id))
                    ->get();

                $possessions = [];
                $shots = [];
                $cleanSheets = 0;

                foreach ($clubFixtures as $f) {
                    $isHome = $f->home_club_id === $club->id;
                    $conceded = $isHome ? $f->away_score : $f->home_score;
                    if ($conceded === 0) {
                        $cleanSheets++;
                    }
                    $poss = $isHome ? $f->home_possession : $f->away_possession;
                    if ($poss !== null) {
                        $possessions[] = $poss;
                    }
                    $sh = $isHome ? $f->home_shots : $f->away_shots;
                    if ($sh !== null) {
                        $shots[] = $sh;
                    }
                }

                ClubStatistic::updateOrCreate(
                    [
                        'club_id' => $club->id,
                        'league_id' => $league->id,
                        'season' => $league->season,
                    ],
                    [
                        'matches_played' => $played,
                        'wins' => $won,
                        'draws' => $drawn,
                        'losses' => $lost,
                        'goals_scored' => $gf,
                        'goals_conceded' => $ga,
                        'clean_sheets' => $cleanSheets,
                        'avg_possession' => count($possessions) > 0 ? round(array_sum($possessions) / count($possessions), 1) : 0,
                        'avg_xg' => $played > 0 ? round($gf / $played, 2) : 0,
                        'shots_per_match' => count($shots) > 0 ? round(array_sum($shots) / count($shots), 1) : 0,
                        'pass_accuracy' => 0,
                    ]
                );

                $synced++;
            }
        }

        return $synced;
    }

    public function syncPlayers(?int $clubId = null): int
    {
        $leagues = $this->ensureTargetLeagues();
        $baseUrl = rtrim((string) config('football.livescore.base_url', 'https://worldcup26.ir/get/soccer'), '/');
        $timeout = (int) config('football.livescore.timeout', 15);
        $concurrency = max(1, (int) config('football.livescore.pool_concurrency', 8));
        $synced = 0;

        foreach ($leagues as $league) {
            if (! $league->external_id) {
                continue;
            }

            // Ensure all clubs in the league are fetched first
            if (! $clubId) {
                $clubsResponse = $this->client()->get("/{$league->external_id}/clubs");
                if ($clubsResponse->successful()) {
                    foreach ($clubsResponse->json('clubs', []) as $team) {
                        $this->upsertClubFromTeam($league, $team);
                    }
                }
            }

            $clubsQuery = Club::where('league_id', $league->id)->whereNotNull('external_id');
            if ($clubId) {
                $clubsQuery->where('id', $clubId);
            }

            $clubs = $clubsQuery->get();

            // Fetch ALL clubs' full rosters in concurrent batches
            foreach ($clubs->chunk($concurrency) as $batch) {
                $responses = Http::pool(function (Pool $pool) use ($batch, $baseUrl, $league, $timeout) {
                    foreach ($batch as $club) {
                        $pool->as((string) $club->id)
                            ->timeout($timeout)
                            ->acceptJson()
                            ->get("{$baseUrl}/{$league->external_id}/clubs/{$club->external_id}");
                    }
                });

                foreach ($batch as $club) {
                    $response = $responses[(string) $club->id] ?? null;
                    if (! ($response instanceof Response) || $response->failed()) {
                        continue;
                    }

                    $coach = $response->json('coach.0');
                    if ($coach) {
                        $coachName = trim(($coach['firstName'] ?? '').' '.($coach['lastName'] ?? ''));
                        if ($coachName !== '') {
                            $club->update(['manager_name' => $coachName]);
                        }
                    }

                    // Sync EVERY player in the club's full roster (no limit)
                    $roster = $response->json('roster', []);
                    $maxApps = 0;
                    $missingStatsCount = 0;
                    foreach ($roster as $rItem) {
                        $rStats = $this->extractPlayerStats($rItem['statistics'] ?? []);
                        $a = (int) ($rStats['appearances'] ?? 0);
                        if ($a > $maxApps) {
                            $maxApps = $a;
                        }
                        if (empty($rStats)) {
                            $missingStatsCount++;
                        }
                    }

                    // Automatic fallback to public ESPN Soccer roster API when worldcup26.ir has null/cup-only stats
                    $espnById = [];
                    if ($maxApps <= 2 || $missingStatsCount > 3) {
                        $espnResp = Http::timeout($timeout)
                            ->acceptJson()
                            ->get("https://site.api.espn.com/apis/site/v2/sports/soccer/{$league->external_id}/teams/{$club->external_id}/roster");
                        if ($espnResp->successful()) {
                            foreach ($espnResp->json('athletes', []) as $ath) {
                                if (isset($ath['id'])) {
                                    $espnById[(string) $ath['id']] = $ath;
                                }
                            }
                            if (empty($roster) && ! empty($espnById)) {
                                $roster = array_values($espnById);
                            }
                        }
                    }

                    foreach ($roster as $item) {
                        $fullName = $item['fullName'] ?? $item['displayName'] ?? null;
                        $extId = isset($item['id']) ? (string) $item['id'] : null;
                        if (! $fullName || ! $extId) {
                            continue;
                        }

                        $posAbbr = strtoupper((string) ($item['position']['abbreviation'] ?? 'M'));
                        $pos = match ($posAbbr) {
                            'G', 'GK' => 'GK',
                            'D', 'DF' => 'DF',
                            'F', 'FW', 'ST' => 'FW',
                            default => 'MF',
                        };

                        $espnAthlete = $espnById[$extId] ?? null;
                        $photoUrl = $item['headshot']['href']
                            ?? $espnAthlete['headshot']['href']
                            ?? "https://a.espncdn.com/combiner/i?img=/i/headshots/soccer/players/full/{$extId}.png&w=160&h=160";

                        $player = Player::updateOrCreate(
                            ['external_id' => $extId],
                            [
                                'club_id' => $club->id,
                                'name' => $fullName,
                                'slug' => Str::slug($fullName.'-'.$extId),
                                'position' => $pos,
                                'detailed_position' => $item['position']['displayName'] ?? $pos,
                                'jersey_number' => (int) ($item['jersey'] ?? $espnAthlete['jersey'] ?? 0),
                                'nationality' => $item['citizenship'] ?? $espnAthlete['citizenship'] ?? $league->country?->name ?? 'Unknown',
                                'age' => (int) ($item['age'] ?? $espnAthlete['age'] ?? 0),
                                'date_of_birth' => ! empty($item['dateOfBirth']) ? Carbon::parse($item['dateOfBirth'])->format('Y-m-d') : null,
                                'height_cm' => $this->parseHeightCm($item['displayHeight'] ?? $espnAthlete['displayHeight'] ?? null),
                                'weight_kg' => $this->parseWeightKg($item['displayWeight'] ?? $espnAthlete['displayWeight'] ?? null),
                                'preferred_foot' => 'Right',
                                'photo_url' => $photoUrl,
                                'bio' => "{$fullName} is a ".($item['position']['displayName'] ?? $pos)." for {$club->name} in {$league->name}.",
                            ]
                        );

                        // Prefer richer season stats between worldcup26.ir and ESPN fallback
                        $primaryStats = $this->extractPlayerStats($item['statistics'] ?? []);
                        $fallbackStats = $espnAthlete ? $this->extractPlayerStats($espnAthlete['statistics'] ?? []) : [];
                        $realStats = ((int) ($fallbackStats['appearances'] ?? 0) > (int) ($primaryStats['appearances'] ?? 0))
                            ? $fallbackStats
                            : $primaryStats;

                        $apps = (int) ($realStats['appearances'] ?? 0);
                        $goals = (int) ($realStats['totalGoals'] ?? 0);
                        $assists = (int) ($realStats['goalAssists'] ?? 0);
                        $shotsTotal = (int) ($realStats['totalShots'] ?? 0);
                        $shotsOnTarget = (int) ($realStats['shotsOnTarget'] ?? 0);
                        $yellowCards = (int) ($realStats['yellowCards'] ?? 0);
                        $redCards = (int) ($realStats['redCards'] ?? 0);

                        $rating = $apps > 0
                            ? round(min(9.9, max(6.0, 6.5 + (($goals * 0.25 + $assists * 0.18) / max(1, $apps)) * 3.0)), 2)
                            : 0.0;

                        PlayerStatistic::updateOrCreate(
                            [
                                'player_id' => $player->id,
                                'league_id' => $league->id,
                                'season' => $league->season,
                            ],
                            [
                                'appearances' => $apps,
                                'minutes_played' => $apps * 75,
                                'goals' => $goals,
                                'assists' => $assists,
                                'shots_total' => $shotsTotal,
                                'shots_on_target' => $shotsOnTarget,
                                'pass_accuracy' => 0,
                                'key_passes' => 0,
                                'dribbles_completed' => 0,
                                'tackles_won' => 0,
                                'interceptions' => 0,
                                'yellow_cards' => $yellowCards,
                                'red_cards' => $redCards,
                                'rating' => $rating,
                            ]
                        );

                        $synced++;
                    }
                }
            }
        }

        return $synced;
    }

    /**
     * @param  array<string, mixed>  $statistics
     * @return array<string, float|int>
     */
    private function extractPlayerStats(array $statistics): array
    {
        $result = [];
        $categories = $statistics['splits']['categories'] ?? [];
        if (! is_array($categories)) {
            return $result;
        }

        foreach ($categories as $category) {
            foreach ($category['stats'] ?? [] as $stat) {
                if (isset($stat['name']) && isset($stat['value'])) {
                    $result[$stat['name']] = is_numeric($stat['value']) ? (float) $stat['value'] : 0;
                }
            }
        }

        return $result;
    }

    /**
     * @return \Illuminate\Support\Collection<int, League>
     */
    private function ensureTargetLeagues(?int $leagueId = null)
    {
        if ($leagueId) {
            return League::with('country')->where('id', $leagueId)->get();
        }

        $targetSlugs = array_filter(array_map('trim', config('football.livescore.leagues', [])));
        $response = $this->client()->get('/leagues', ['kind' => 'club', 'available' => 'true']);

        if ($response->successful()) {
            foreach ($response->json('leagues', []) as $item) {
                $extSlug = $item['slug'] ?? null;
                if (! $extSlug || ! in_array($extSlug, $targetSlugs, true)) {
                    continue;
                }

                $countryName = $item['country'] ?? 'International';
                $meta = self::COUNTRY_FLAGS[$countryName] ?? [
                    'code' => strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $countryName), 0, 3) ?: 'INT'),
                    'flag' => '🌍',
                ];

                $country = Country::updateOrCreate(
                    ['code' => $meta['code']],
                    ['name' => $countryName, 'flag_emoji' => $meta['flag']]
                );

                $seasonYear = (int) ($item['season']['year'] ?? 2026);
                $seasonLabel = $seasonYear.'/'.substr((string) ($seasonYear + 1), -2);
                $logoUrl = ! empty($item['logo'])
                    ? $item['logo']
                    : (! empty($item['id']) ? "https://a.espncdn.com/i/leaguelogos/soccer/500/{$item['id']}.png" : null);

                League::updateOrCreate(
                    ['external_id' => $extSlug],
                    [
                        'country_id' => $country->id,
                        'name' => $item['abbreviation'] ?: $item['name'],
                        'slug' => Str::slug($extSlug.'-'.($item['abbreviation'] ?: $item['name'])),
                        'season' => $seasonLabel,
                        'tier' => 1,
                        'logo_url' => $logoUrl,
                        'is_active' => true,
                    ]
                );
            }
        }

        return League::with('country')
            ->whereIn('external_id', $targetSlugs)
            ->get();
    }

    /**
     * @param  array<string, mixed>  $team
     */
    private function upsertClubFromTeam(League $league, array $team): ?Club
    {
        $extId = isset($team['id']) ? (string) $team['id'] : null;
        $name = $team['displayName'] ?? $team['name'] ?? null;
        if (! $extId || ! $name) {
            return null;
        }

        $color = ! empty($team['color']) ? '#'.ltrim((string) $team['color'], '#') : '#334155';
        $logoUrl = ! empty($team['logo']) ? (string) $team['logo'] : null;
        if (! $logoUrl && ! empty($team['logos'][0]['href'])) {
            $logoUrl = (string) $team['logos'][0]['href'];
        }

        return Club::updateOrCreate(
            ['external_id' => $extId],
            [
                'league_id' => $league->id,
                'name' => $name,
                'short_name' => $team['shortDisplayName'] ?? $name,
                'slug' => Str::slug($name.'-'.$extId),
                'code' => strtoupper(substr((string) ($team['abbreviation'] ?? $name), 0, 4)),
                'city' => $team['city'] ?? $league->country?->name,
                'primary_color' => $color,
                'logo_url' => $logoUrl,
            ]
        );
    }

    /**
     * @param  array<int, array<string, mixed>>  $stats
     * @return array<string, string|null>
     */
    private function mapStats(array $stats): array
    {
        $mapped = [];
        foreach ($stats as $s) {
            if (isset($s['name'])) {
                $mapped[$s['name']] = $s['displayValue'] ?? null;
            }
        }

        return $mapped;
    }

    private function parseHeightCm(?string $displayHeight): ?int
    {
        if (! $displayHeight) {
            return null;
        }
        if (preg_match('/(\d+)\'\s*(\d+)/', $displayHeight, $m)) {
            return (int) round(((int) $m[1] * 30.48) + ((int) $m[2] * 2.54));
        }

        return null;
    }

    private function parseWeightKg(?string $displayWeight): ?int
    {
        if (! $displayWeight) {
            return null;
        }
        if (preg_match('/(\d+)\s*lbs/i', $displayWeight, $m)) {
            return (int) round((int) $m[1] * 0.453592);
        }

        return null;
    }

    private function client()
    {
        return Http::baseUrl((string) config('football.livescore.base_url', 'https://worldcup26.ir/get/soccer'))
            ->timeout((int) config('football.livescore.timeout', 15))
            ->acceptJson();
    }
}
