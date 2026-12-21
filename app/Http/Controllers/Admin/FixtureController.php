<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreFixtureRequest;
use App\Models\Club;
use App\Models\Fixture;
use App\Models\League;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class FixtureController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/fixtures', [
            'fixtures' => Fixture::with(['league.country', 'homeClub', 'awayClub'])
                ->orderByDesc('kickoff_at')
                ->paginate(15),
            'leagues' => League::with('country')->orderBy('name')->get(),
            'clubs' => Club::orderBy('name')->get(['id', 'name', 'short_name', 'league_id']),
        ]);
    }

    public function store(StoreFixtureRequest $request): RedirectResponse
    {
        Fixture::create($request->validated());

        return back()->with('success', 'Fixture created successfully.');
    }

    public function update(StoreFixtureRequest $request, Fixture $fixture): RedirectResponse
    {
        $fixture->update($request->validated());

        return back()->with('success', 'Fixture updated successfully.');
    }

    public function destroy(Fixture $fixture): RedirectResponse
    {
        $fixture->delete();

        return back()->with('success', 'Fixture deleted.');
    }
}
