<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Country extends Model
{
    protected $fillable = [
        'name',
        'code',
        'flag_emoji',
        'external_id',
    ];

    public function leagues(): HasMany
    {
        return $this->hasMany(League::class);
    }
}
