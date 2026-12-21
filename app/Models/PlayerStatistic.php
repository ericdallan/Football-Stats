<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlayerStatistic extends Model
{
    protected $fillable = [
        'player_id',
        'league_id',
        'season',
        'appearances',
        'minutes_played',
        'goals',
        'assists',
        'shots_total',
        'shots_on_target',
        'pass_accuracy',
        'key_passes',
        'dribbles_completed',
        'tackles_won',
        'interceptions',
        'clean_sheets',
        'yellow_cards',
        'red_cards',
        'rating',
    ];

    protected function casts(): array
    {
        return [
            'pass_accuracy' => 'float',
            'rating' => 'float',
        ];
    }

    public function player(): BelongsTo
    {
        return $this->belongsTo(Player::class);
    }

    public function league(): BelongsTo
    {
        return $this->belongsTo(League::class);
    }
}
