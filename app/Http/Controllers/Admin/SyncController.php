<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Football\FootballSyncService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class SyncController extends Controller
{
    public function store(Request $request, FootballSyncService $syncService): RedirectResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:full,fixtures,standings,players'],
        ]);

        $log = $syncService->sync($validated['type']);

        if ($log->status === 'failed') {
            return back()->with('error', 'Sync failed: '.$log->message);
        }

        return back()->with('success', $log->message);
    }
}
