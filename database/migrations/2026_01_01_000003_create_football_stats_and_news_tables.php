<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fixtures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('league_id')->constrained()->cascadeOnDelete();
            $table->foreignId('home_club_id')->constrained('clubs')->cascadeOnDelete();
            $table->foreignId('away_club_id')->constrained('clubs')->cascadeOnDelete();
            $table->string('season')->default('2026/27');
            $table->unsignedSmallInteger('matchday')->default(1);
            $table->timestamp('kickoff_at');
            $table->string('status', 20)->default('scheduled'); // scheduled, live, finished, postponed
            $table->unsignedSmallInteger('minute')->nullable();
            $table->unsignedSmallInteger('home_score')->nullable();
            $table->unsignedSmallInteger('away_score')->nullable();
            $table->string('venue')->nullable();
            $table->unsignedTinyInteger('home_possession')->nullable();
            $table->unsignedTinyInteger('away_possession')->nullable();
            $table->unsignedTinyInteger('home_shots')->nullable();
            $table->unsignedTinyInteger('away_shots')->nullable();
            $table->unsignedTinyInteger('home_shots_on_target')->nullable();
            $table->unsignedTinyInteger('away_shots_on_target')->nullable();
            $table->decimal('home_xg', 4, 2)->nullable();
            $table->decimal('away_xg', 4, 2)->nullable();
            $table->json('events')->nullable();
            $table->string('external_id')->nullable()->unique();
            $table->timestamps();

            $table->index(['league_id', 'status', 'kickoff_at']);
            $table->index(['season', 'status']);
        });

        Schema::create('league_standings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('league_id')->constrained()->cascadeOnDelete();
            $table->foreignId('club_id')->constrained()->cascadeOnDelete();
            $table->string('season')->default('2026/27');
            $table->unsignedSmallInteger('position');
            $table->unsignedSmallInteger('played')->default(0);
            $table->unsignedSmallInteger('won')->default(0);
            $table->unsignedSmallInteger('drawn')->default(0);
            $table->unsignedSmallInteger('lost')->default(0);
            $table->unsignedSmallInteger('goals_for')->default(0);
            $table->unsignedSmallInteger('goals_against')->default(0);
            $table->smallInteger('goal_difference')->default(0);
            $table->unsignedSmallInteger('points')->default(0);
            $table->string('form', 10)->default('');
            $table->timestamps();

            $table->unique(['league_id', 'club_id', 'season']);
        });

        Schema::create('club_statistics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('club_id')->constrained()->cascadeOnDelete();
            $table->foreignId('league_id')->constrained()->cascadeOnDelete();
            $table->string('season')->default('2026/27');
            $table->unsignedSmallInteger('matches_played')->default(0);
            $table->unsignedSmallInteger('wins')->default(0);
            $table->unsignedSmallInteger('draws')->default(0);
            $table->unsignedSmallInteger('losses')->default(0);
            $table->unsignedSmallInteger('goals_scored')->default(0);
            $table->unsignedSmallInteger('goals_conceded')->default(0);
            $table->unsignedSmallInteger('clean_sheets')->default(0);
            $table->decimal('avg_possession', 5, 2)->default(50.00);
            $table->decimal('avg_xg', 4, 2)->default(1.20);
            $table->decimal('shots_per_match', 4, 2)->default(12.00);
            $table->decimal('pass_accuracy', 5, 2)->default(82.00);
            $table->unsignedSmallInteger('yellow_cards')->default(0);
            $table->unsignedSmallInteger('red_cards')->default(0);
            $table->timestamps();

            $table->unique(['club_id', 'league_id', 'season']);
        });

        Schema::create('player_statistics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('player_id')->constrained()->cascadeOnDelete();
            $table->foreignId('league_id')->constrained()->cascadeOnDelete();
            $table->string('season')->default('2026/27');
            $table->unsignedSmallInteger('appearances')->default(0);
            $table->unsignedInteger('minutes_played')->default(0);
            $table->unsignedSmallInteger('goals')->default(0);
            $table->unsignedSmallInteger('assists')->default(0);
            $table->unsignedSmallInteger('shots_total')->default(0);
            $table->unsignedSmallInteger('shots_on_target')->default(0);
            $table->decimal('pass_accuracy', 5, 2)->default(80.00);
            $table->unsignedSmallInteger('key_passes')->default(0);
            $table->unsignedSmallInteger('dribbles_completed')->default(0);
            $table->unsignedSmallInteger('tackles_won')->default(0);
            $table->unsignedSmallInteger('interceptions')->default(0);
            $table->unsignedSmallInteger('clean_sheets')->default(0);
            $table->unsignedSmallInteger('yellow_cards')->default(0);
            $table->unsignedSmallInteger('red_cards')->default(0);
            $table->decimal('rating', 4, 2)->default(6.80);
            $table->timestamps();

            $table->unique(['player_id', 'league_id', 'season']);
        });

        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('league_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt');
            $table->longText('content');
            $table->string('cover_image')->nullable();
            $table->string('category')->default('Match Report');
            $table->boolean('is_published')->default(true);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['is_published', 'published_at']);
        });

        Schema::create('sync_logs', function (Blueprint $table) {
            $table->id();
            $table->string('provider')->default('local_seeded');
            $table->string('sync_type')->default('full');
            $table->string('status')->default('success');
            $table->unsignedInteger('records_synced')->default(0);
            $table->text('message')->nullable();
            $table->timestamp('started_at');
            $table->timestamp('finished_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sync_logs');
        Schema::dropIfExists('articles');
        Schema::dropIfExists('player_statistics');
        Schema::dropIfExists('club_statistics');
        Schema::dropIfExists('league_standings');
        Schema::dropIfExists('fixtures');
    }
};
