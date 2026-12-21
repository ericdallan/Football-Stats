<?php

namespace App\Providers;

use App\Services\Football\ApiFootballProvider;
use App\Services\Football\Contracts\FootballDataProvider;
use App\Services\Football\LivescoreFootballProvider;
use App\Services\Football\LocalSeededProvider;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(FootballDataProvider::class, function () {
            return match (config('football.provider')) {
                'livescore' => new LivescoreFootballProvider(),
                'api_football' => config('football.api_football.key')
                    ? new ApiFootballProvider()
                    : new LocalSeededProvider(),
                default => new LocalSeededProvider(),
            };
        });
    }

    public function boot(): void
    {
        if ($this->app->isProduction()) {
            URL::forceScheme('https');
        }
    }
}
