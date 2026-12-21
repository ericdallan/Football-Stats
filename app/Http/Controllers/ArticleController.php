<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\League;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function index(Request $request): Response
    {
        $category = $request->string('category', 'all')->toString();
        $leagueSlug = $request->string('league', 'all')->toString();
        $search = trim($request->string('search', '')->toString());

        $query = Article::with(['author:id,name', 'league:id,name,slug'])
            ->published();

        if ($category !== '' && $category !== 'all') {
            $query->where('category', $category);
        }

        if ($leagueSlug !== '' && $leagueSlug !== 'all') {
            $query->whereHas('league', fn ($q) => $q->where('slug', $leagueSlug));
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        return Inertia::render('news/index', [
            'articles' => $query->orderByDesc('published_at')->paginate(12)->withQueryString(),
            'leagues' => League::orderBy('name')->get(['id', 'name', 'slug']),
            'categories' => ['Match Report', 'Analysis', 'Preview', 'League News', 'Transfer'],
            'filters' => [
                'category' => $category,
                'league' => $leagueSlug,
                'search' => $search,
            ],
        ]);
    }

    public function show(Article $article): Response
    {
        abort_unless($article->is_published, 404);

        $article->load(['author:id,name', 'league.country']);

        $related = Article::with(['author:id,name', 'league:id,name,slug'])
            ->published()
            ->where('id', '!=', $article->id)
            ->orderByDesc('published_at')
            ->limit(3)
            ->get();

        return Inertia::render('news/show', [
            'article' => $article,
            'related' => $related,
        ]);
    }
}
