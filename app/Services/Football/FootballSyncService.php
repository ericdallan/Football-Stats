<?php

namespace App\Services\Football;

use App\Models\SyncLog;
use App\Services\Football\Contracts\FootballDataProvider;
use Illuminate\Support\Facades\Cache;
use Throwable;

class FootballSyncService
{
    public function __construct(
        private readonly FootballDataProvider $provider
    ) {}

    public function sync(string $type = 'full', ?int $targetId = null): SyncLog
    {
        $log = SyncLog::create([
            'provider' => $this->provider->getProviderName(),
            'sync_type' => $type,
            'status' => 'running',
            'records_synced' => 0,
            'started_at' => now(),
        ]);

        try {
            $count = match ($type) {
                'fixtures' => $this->provider->syncFixtures($targetId),
                'standings' => $this->provider->syncStandings($targetId),
                'players' => $this->provider->syncPlayers($targetId),
                default => $this->provider->syncFixtures($targetId)
                    + $this->provider->syncStandings($targetId)
                    + $this->provider->syncPlayers($targetId),
            };

            $log->update([
                'status' => 'success',
                'records_synced' => $count,
                'message' => "Synced {$count} record(s) via {$this->provider->getProviderName()}.",
                'finished_at' => now(),
            ]);

            Cache::flush();
        } catch (Throwable $e) {
            $log->update([
                'status' => 'failed',
                'message' => $e->getMessage(),
                'finished_at' => now(),
            ]);
        }

        return $log->fresh();
    }
}
