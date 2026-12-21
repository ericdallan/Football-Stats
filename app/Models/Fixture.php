<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Fixture extends Model
{
    public const STATUS_SCHEDULED = 'scheduled';
    public const STATUS_LIVE = 'live';
    public const STATUS_FINISHED = 'finished';
    public const STATUS_POSTPONED = 'postponed';

    protected $fillable = [
        'league_id',
        'home_club_id',
        'away_club_id',
        'season',
        'matchday',
        'kickoff_at',
        'status',
        'minute',
        'home_score',
        'away_score',
        'venue',
        'home_possession',
        'away_possession',
        'home_shots',
        'away_shots',
        'home_shots_on_target',
        'away_shots_on_target',
        'home_xg',
        'away_xg',
        'home_formation',
        'away_formation',
        'lineups',
        'events',
        'external_id',
    ];

    protected function casts(): array
    {
        return [
            'kickoff_at' => 'datetime',
            'home_xg' => 'float',
            'away_xg' => 'float',
            'lineups' => 'array',
            'events' => 'array',
        ];
    }

    public function league(): BelongsTo
    {
        return $this->belongsTo(League::class);
    }

    public function homeClub(): BelongsTo
    {
        return $this->belongsTo(Club::class, 'home_club_id');
    }

    public function awayClub(): BelongsTo
    {
        return $this->belongsTo(Club::class, 'away_club_id');
    }

    public function scopeLive(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_LIVE);
    }

    public function scopeFinished(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_FINISHED);
    }

    public function scopeScheduled(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_SCHEDULED);
    }
}
