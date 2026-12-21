<?php

namespace App\Services\Football;

use App\Models\Club;
use App\Models\Fixture;
use App\Models\League;
use App\Models\LeagueStanding;
use App\Models\Player;
use App\Services\Football\Contracts\FootballDataProvider;
use Illuminate\Support\Facades\DB;

class LocalSeededProvider implements FootballDataProvider
{
    public function getProviderName(): string
    {
        return 'local_seeded';
    }

    public function syncFixtures(?int $leagueId = null): int
    {
        $query = Fixture::query()->where('status', Fixture::STATUS_LIVE);
        if ($leagueId) {
            $query->where('league_id', $leagueId);
        }

        $updated = 0;
        foreach ($query->get() as $fixture) {
            $nextMinute = min(90, ($fixture->minute ?? 1) + random_int(1, 5));
            $fixture->minute = $nextMinute;

            if ($nextMinute >= 90) {
                $fixture->status = Fixture::STATUS_FINISHED;
            } elseif (random_int(1, 6) === 1) {
                if (random_int(0, 1) === 0) {
                    $fixture->home_score = ($fixture->home_score ?? 0) + 1;
                    $fixture->home_shots = ($fixture->home_shots ?? 10) + 1;
                } else {
                    $fixture->away_score = ($fixture->away_score ?? 0) + 1;
                    $fixture->away_shots = ($fixture->away_shots ?? 8) + 1;
                }
            }

            $fixture->save();
            $updated++;
        }

        return $updated > 0 ? $updated : Fixture::count();
    }

    public function syncStandings(?int $leagueId = null): int
    {
        $leagues = $leagueId ? League::where('id', $leagueId)->get() : League::all();
        $count = 0;

        foreach ($leagues as $league) {
            $standings = LeagueStanding::where('league_id', $league->id)
                ->orderByDesc('points')
                ->orderByDesc('goal_difference')
                ->get();

            DB::transaction(function () use ($standings, &$count) {
                foreach ($standings as $idx => $standing) {
                    $standing->update(['position' => $idx + 1]);
                    $count++;
                }
            });
        }

        return $count;
    }

    public function syncPlayers(?int $clubId = null): int
    {
        $query = Player::with('currentStatistic');
        if ($clubId) {
            $query->where('club_id', $clubId);
        }

        return $query->count();
    }
}
