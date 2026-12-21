<?php

namespace App\Http\Controllers;

use App\Models\Club;
use App\Models\League;
use App\Models\Player;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlayerController extends Controller
{
    public function index(Request $request): Response
    {
        $position = $request->string('position', 'all')->toString();
        $leagueSlug = $request->string('league', 'all')->toString();
        $clubSlug = $request->string('club', 'all')->toString();
        $search = trim($request->string('search', '')->toString());

        $query = Player::with(['club.league.country', 'currentStatistic']);

        if (in_array($position, ['GK', 'DF', 'MF', 'FW'], true)) {
            $query->where('position', $position);
        }

        if ($leagueSlug !== '' && $leagueSlug !== 'all') {
            $query->whereHas('club.league', fn ($q) => $q->where('slug', $leagueSlug));
        }

        if ($clubSlug !== '' && $clubSlug !== 'all') {
            $query->whereHas('club', fn ($q) => $q->where('slug', $clubSlug));
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('nationality', 'like', "%{$search}%")
                    ->orWhereHas('club', fn ($c) => $c->where('name', 'like', "%{$search}%"));
            });
        }

        return Inertia::render('players/index', [
            'players' => $query->paginate(24)->withQueryString(),
            'leagues' => League::with('country')->orderBy('name')->get(),
            'clubs' => Club::orderBy('name')->get(['id', 'name', 'short_name', 'slug', 'code', 'logo_url', 'primary_color', 'league_id']),
            'filters' => [
                'position' => $position,
                'league' => $leagueSlug,
                'club' => $clubSlug,
                'search' => $search,
            ],
        ]);
    }

    public function show(Player $player): Response
    {
        $player->load([
            'club.league.country',
            'statistics' => fn ($q) => $q->with('league')->orderByDesc('season'),
        ]);

        $teammates = Player::with('currentStatistic')
            ->where('club_id', $player->club_id)
            ->where('id', '!=', $player->id)
            ->limit(6)
            ->get();

        return Inertia::render('players/show', [
            'player' => $player,
            'teammates' => $teammates,
        ]);
    }
}
