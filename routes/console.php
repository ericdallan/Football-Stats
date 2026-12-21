<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Local / VPS Scheduler (when running `php artisan schedule:work`)
Schedule::command('football:sync fixtures')->everyFifteenMinutes()->withoutOverlapping();
Schedule::command('football:sync standings')->hourly()->withoutOverlapping();
Schedule::command('football:sync players')->dailyAt('04:00')->withoutOverlapping();
