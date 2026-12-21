<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Club extends Model
{
    protected $fillable = [
        'league_id',
        'name',
        'short_name',
        'slug',
        'code',
        'founded_year',
        'stadium_name',
        'city',
        'manager_name',
        'primary_color',
        'logo_url',
        'external_id',
    ];

    public function league(): BelongsTo
    {
        return $this->belongsTo(League::class);
    }

    public function players(): HasMany
    {
        return $this->hasMany(Player::class)->orderBy('jersey_number');
    }

    public function homeFixtures(): HasMany
    {
        return $this->hasMany(Fixture::class, 'home_club_id');
    }

    public function awayFixtures(): HasMany
    {
        return $this->hasMany(Fixture::class, 'away_club_id');
    }

    public function standing(): HasOne
    {
        return $this->hasOne(LeagueStanding::class)->latestOfMany();
    }

    public function statistic(): HasOne
    {
        return $this->hasOne(ClubStatistic::class)->latestOfMany();
    }
}
