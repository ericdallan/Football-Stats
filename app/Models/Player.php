<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Player extends Model
{
    protected $fillable = [
        'club_id',
        'name',
        'slug',
        'position',
        'detailed_position',
        'jersey_number',
        'nationality',
        'age',
        'date_of_birth',
        'height_cm',
        'weight_kg',
        'preferred_foot',
        'market_value_eur',
        'photo_url',
        'bio',
        'external_id',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'market_value_eur' => 'integer',
        ];
    }

    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class);
    }

    public function statistics(): HasMany
    {
        return $this->hasMany(PlayerStatistic::class);
    }

    public function currentStatistic(): HasOne
    {
        return $this->hasOne(PlayerStatistic::class)->latestOfMany();
    }
}
