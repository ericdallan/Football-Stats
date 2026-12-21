<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class FootballDataSeeder extends Seeder
{
    public function run(): void
    {
        // Seed only authentication accounts (no dummy football data).
        // All football leagues, clubs, players, fixtures, and standings come from the livescoreFootball API.
        User::updateOrCreate(
            ['email' => 'admin@footballnesia.test'],
            [
                'name' => 'Footballnesia Admin',
                'role' => User::ROLE_ADMIN,
                'phone' => '081234567890',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'editor@footballnesia.test'],
            [
                'name' => 'Footballnesia Editor',
                'role' => User::ROLE_EDITOR,
                'phone' => '087725113689',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'user@footballnesia.test'],
            [
                'name' => 'Football Fan',
                'role' => User::ROLE_USER,
                'phone' => '085321520581',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );
    }
}
