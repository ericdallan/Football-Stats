<?php

namespace App\Jobs;

use App\Services\Football\FootballSyncService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SyncFootballDataJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public readonly string $syncType = 'full',
        public readonly ?int $targetId = null,
    ) {}

    public function handle(FootballSyncService $syncService): void
    {
        $syncService->sync($this->syncType, $this->targetId);
    }
}
