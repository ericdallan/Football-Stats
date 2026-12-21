<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Football Data Provider
    |--------------------------------------------------------------------------
    | Supported: "livescore", "local", "api_football"
    | Default "livescore" connects to the free livescoreFootball API
    | (https://github.com/rezarahiminia/livescoreFootball -> worldcup26.ir).
    */
    'provider' => env('FOOTBALL_DATA_PROVIDER', 'livescore'),

    'livescore' => [
        'base_url' => env('LIVESCORE_API_BASE_URL', 'https://worldcup26.ir/get/soccer'),
        'timeout' => (int) env('LIVESCORE_API_TIMEOUT', 15),
        'leagues' => explode(',', env('LIVESCORE_LEAGUES', 'eng.1,esp.1,ita.1,ger.1,fra.1')),
        'fixtures_limit' => (int) env('LIVESCORE_FIXTURES_LIMIT', 50),
        'pool_concurrency' => (int) env('LIVESCORE_POOL_CONCURRENCY', 8),
    ],

    'api_football' => [
        'base_url' => env('FOOTBALL_API_BASE_URL', 'https://v3.football.api-sports.io'),
        'key' => env('FOOTBALL_API_KEY'),
        'timeout' => (int) env('FOOTBALL_API_TIMEOUT', 15),
    ],

    'cache_ttl' => (int) env('FOOTBALL_CACHE_TTL', 300),
];
