<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClubStatistic extends Model
{
    protected $fillable = [
        'club_id',
        'league_id',
        'season',
        'matches_played',
        'wins',
        'draws',
        'losses',
        'goals_scored',
        'goals_conceded',
        'clean_sheets',
        'avg_possession',
        'avg_xg',
        'shots_per_match',
        'pass_accuracy',
        'yellow_cards',
        'red_cards',
    ];

    protected function casts(): array
    {
        return [
            'avg_possession' => 'float',
            'avg_xg' => 'float',
            'shots_per_match' => 'float',
            'pass_accuracy' => 'float',
        ];
    }

    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class);
    }

    public function league(): BelongsTo
    {
        return $this->belongsTo(League::class);
    }
}
