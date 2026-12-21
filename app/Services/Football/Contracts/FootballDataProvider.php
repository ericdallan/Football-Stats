<?php

namespace App\Services\Football\Contracts;

interface FootballDataProvider
{
    public function getProviderName(): string;

    /**
     * Sync live, upcoming, and historical fixtures.
     */
    public function syncFixtures(?int $leagueId = null): int;

    /**
     * Sync league standings and club statistics.
     */
    public function syncStandings(?int $leagueId = null): int;

    /**
     * Sync club squads, player profiles, and player statistics.
     */
    public function syncPlayers(?int $clubId = null): int;
}
