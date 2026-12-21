<?php

namespace App\Console\Commands;

use App\Services\Football\FootballSyncService;
use Illuminate\Console\Command;

class SyncFootballCommand extends Command
{
    protected $signature = 'football:sync {type=full : full|fixtures|standings|players}';

    protected $description = 'Sync live matches, past results, standings, clubs, and player profiles from the configured Football API';

    public function handle(FootballSyncService $syncService): int
    {
        $type = (string) $this->argument('type');
        $this->info("Starting football data sync ({$type})...");

        $log = $syncService->sync($type);

        if ($log->status === 'failed') {
            $this->error("Sync failed: {$log->message}");

            return self::FAILURE;
        }

        $this->info("Done! {$log->message}");

        return self::SUCCESS;
    }
}
