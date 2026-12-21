<?php

namespace App\Http\Requests\Admin;

use App\Models\Fixture;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFixtureRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isEditor();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'league_id' => ['required', 'exists:leagues,id'],
            'home_club_id' => ['required', 'exists:clubs,id', 'different:away_club_id'],
            'away_club_id' => ['required', 'exists:clubs,id'],
            'season' => ['required', 'string', 'max:20'],
            'matchday' => ['required', 'integer', 'min:1', 'max:60'],
            'kickoff_at' => ['required', 'date'],
            'status' => ['required', Rule::in([
                Fixture::STATUS_SCHEDULED,
                Fixture::STATUS_LIVE,
                Fixture::STATUS_FINISHED,
                Fixture::STATUS_POSTPONED,
            ])],
            'minute' => ['nullable', 'integer', 'min:0', 'max:130'],
            'home_score' => ['nullable', 'integer', 'min:0', 'max:30'],
            'away_score' => ['nullable', 'integer', 'min:0', 'max:30'],
            'venue' => ['nullable', 'string', 'max:255'],
        ];
    }
}
