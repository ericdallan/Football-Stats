<?php

use App\Http\Controllers\Admin\ArticleController as AdminArticleController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\FixtureController as AdminFixtureController;
use App\Http\Controllers\Admin\SyncController as AdminSyncController;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\ClubController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LeagueController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\PlayerController;
use App\Http\Controllers\StatisticsController;
use Illuminate\Support\Facades\Route;

// Public Footballnesia Portal
Route::get('/', [HomeController::class, 'index'])->name('home');

Route::get('/matches', [MatchController::class, 'index'])->name('matches.index');
Route::get('/matches/{fixture}', [MatchController::class, 'show'])->name('matches.show');

Route::get('/leagues', [LeagueController::class, 'index'])->name('leagues.index');
Route::get('/statistics', [StatisticsController::class, 'index'])->name('statistics.index');

Route::get('/clubs', [ClubController::class, 'index'])->name('clubs.index');
Route::get('/clubs/{club:slug}', [ClubController::class, 'show'])->name('clubs.show');

Route::get('/players', [PlayerController::class, 'index'])->name('players.index');
Route::get('/players/{player:slug}', [PlayerController::class, 'show'])->name('players.show');

Route::get('/news', [ArticleController::class, 'index'])->name('news.index');
Route::get('/news/{article:slug}', [ArticleController::class, 'show'])->name('news.show');

// Authenticated Dashboard redirect to Admin (for editors/admins) or Home
Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', function () {
        if (request()->user()?->isEditor()) {
            return redirect()->route('admin.dashboard');
        }

        return redirect()->route('home');
    })->name('dashboard');
});

// Role-Protected Admin Panel
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::post('/sync', [AdminSyncController::class, 'store'])->name('sync.store');

    Route::get('/articles', [AdminArticleController::class, 'index'])->name('articles.index');
    Route::post('/articles', [AdminArticleController::class, 'store'])->name('articles.store');
    Route::put('/articles/{article}', [AdminArticleController::class, 'update'])->name('articles.update');
    Route::delete('/articles/{article}', [AdminArticleController::class, 'destroy'])->name('articles.destroy');

    Route::get('/fixtures', [AdminFixtureController::class, 'index'])->name('fixtures.index');
    Route::post('/fixtures', [AdminFixtureController::class, 'store'])->name('fixtures.store');
    Route::put('/fixtures/{fixture}', [AdminFixtureController::class, 'update'])->name('fixtures.update');
    Route::delete('/fixtures/{fixture}', [AdminFixtureController::class, 'destroy'])->name('fixtures.destroy');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
