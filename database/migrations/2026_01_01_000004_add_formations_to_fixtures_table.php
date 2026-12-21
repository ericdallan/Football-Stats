<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fixtures', function (Blueprint $table) {
            $table->string('home_formation', 24)->nullable()->after('away_xg');
            $table->string('away_formation', 24)->nullable()->after('home_formation');
            $table->json('lineups')->nullable()->after('away_formation');
        });
    }

    public function down(): void
    {
        Schema::table('fixtures', function (Blueprint $table) {
            $table->dropColumn(['home_formation', 'away_formation', 'lineups']);
        });
    }
};
