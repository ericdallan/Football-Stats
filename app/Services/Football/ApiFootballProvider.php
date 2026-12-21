<?php

namespace App\Services\Football;

use App\Models\Club;
use App\Models\Fixture;
use App\Models\League;
use App\Services\Football\Contracts\FootballDataProvider;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class ApiFootballProvider implements FootballDataProvider
{
    public function getProviderName(): string
    {
        return 'api_football';
    }

    public function syncFixtures(?int $leagueId = null): int
    {
        $league = $leagueId ? League::find($leagueId) : League::first();
        if (! $league || ! $league->external_id) {
            return 0;
        }

        $response = $this->client()->get('/fixtures', [
            'league' => $league->external_id,
            'season' => (int) substr($league->season, 0, 4),
        ]);

        if ($response->failed()) {
            throw new RuntimeException('API-Football fixtures request failed: '.$response->status());
        }

        $items = $response->json('response', []);
        $synced = 0;

        foreach ($items as $item) {
            $homeClub = Club::where('external_id', (string) ($item['teams']['home']['id'] ?? ''))->first();
            $awayClub = Club::where('external_id', (string) ($item['teams']['away']['id'] ?? ''))->first();
            if (! $homeClub || ! $awayClub) {
                continue;
            }

            $shortStatus = $item['fixture']['status']['short'] ?? 'NS';
            $status = match (true) {
                in_array($shortStatus, ['1H', 'HT', '2H', 'ET', 'P', 'LIVE'], true) => Fixture::STATUS_LIVE,
                in_array($shortStatus, ['FT', 'AET', 'PEN'], true) => Fixture::STATUS_FINISHED,
                in_array($shortStatus, ['PST', 'CANC', 'ABD'], true) => Fixture::STATUS_POSTPONED,
                default => Fixture::STATUS_SCHEDULED,
            };

            Fixture::updateOrCreate(
                ['external_id' => (string) $item['fixture']['id']],
                [
                    'league_id' => $league->id,
                    'home_club_id' => $homeClub->id,
                    'away_club_id' => $awayClub->id,
                    'season' => $league->season,
                    'kickoff_at' => $item['fixture']['date'],
                    'status' => $status,
                    'minute' => $item['fixture']['status']['elapsed'],
                    'home_score' => $item['goals']['home'],
                    'away_score' => $item['goals']['away'],
                    'venue' => $item['fixture']['venue']['name'] ?? $homeClub->stadium_name,
                ]
            );
            $synced++;
        }

        return $synced;
    }

    public function syncStandings(?int $leagueId = null): int
    {
        // Ready for API-Football /standings endpoint integration when FOOTBALL_API_KEY is provided
        return 0;
    }

    public function syncPlayers(?int $clubId = null): int
    {
        // Ready for API-Football /players endpoint integration when FOOTBALL_API_KEY is provided
        return 0;
    }

    private function client()
    {
        $key = config('football.api_football.key');
        if (! $key) {
            throw new RuntimeException('FOOTBALL_API_KEY is not configured in .env.');
        }

        return Http::baseUrl(config('football.api_football.base_url'))
            ->timeout(config('football.api_football.timeout', 15))
            ->withHeaders(['x-apisports-key' => $key]);
    }
}
