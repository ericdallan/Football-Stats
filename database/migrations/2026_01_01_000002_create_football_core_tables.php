<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('countries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 10)->unique();
            $table->string('flag_emoji', 16)->nullable();
            $table->string('external_id')->nullable()->unique();
            $table->timestamps();
        });

        Schema::create('leagues', function (Blueprint $table) {
            $table->id();
            $table->foreignId('country_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('season')->default('2026/27');
            $table->unsignedTinyInteger('tier')->default(1);
            $table->string('logo_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->string('external_id')->nullable()->unique();
            $table->timestamps();
        });

        Schema::create('clubs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('league_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('short_name');
            $table->string('slug')->unique();
            $table->string('code', 10);
            $table->unsignedSmallInteger('founded_year')->nullable();
            $table->string('stadium_name')->nullable();
            $table->string('city')->nullable();
            $table->string('manager_name')->nullable();
            $table->string('primary_color', 20)->nullable();
            $table->string('logo_url')->nullable();
            $table->string('external_id')->nullable()->unique();
            $table->timestamps();
        });

        Schema::create('players', function (Blueprint $table) {
            $table->id();
            $table->foreignId('club_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('position', 10); // GK, DF, MF, FW
            $table->string('detailed_position')->nullable();
            $table->unsignedTinyInteger('jersey_number')->default(0);
            $table->string('nationality');
            $table->unsignedTinyInteger('age');
            $table->date('date_of_birth')->nullable();
            $table->unsignedSmallInteger('height_cm')->nullable();
            $table->unsignedSmallInteger('weight_kg')->nullable();
            $table->string('preferred_foot', 16)->default('Right');
            $table->unsignedBigInteger('market_value_eur')->nullable();
            $table->string('photo_url')->nullable();
            $table->text('bio')->nullable();
            $table->string('external_id')->nullable()->unique();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('players');
        Schema::dropIfExists('clubs');
        Schema::dropIfExists('leagues');
        Schema::dropIfExists('countries');
    }
};
