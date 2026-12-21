<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreArticleRequest;
use App\Models\Article;
use App\Models\League;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/articles', [
            'articles' => Article::with(['author:id,name', 'league:id,name'])
                ->orderByDesc('created_at')
                ->paginate(15),
            'leagues' => League::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(StoreArticleRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $isPublished = (bool) ($data['is_published'] ?? true);

        Article::create([
            'author_id' => $request->user()->id,
            'league_id' => $data['league_id'] ?? null,
            'title' => $data['title'],
            'slug' => Str::slug($data['title']).'-'.Str::lower(Str::random(4)),
            'category' => $data['category'],
            'excerpt' => $data['excerpt'],
            'content' => $data['content'],
            'is_published' => $isPublished,
            'published_at' => $isPublished ? now() : null,
        ]);

        return back()->with('success', 'Article created successfully.');
    }

    public function update(StoreArticleRequest $request, Article $article): RedirectResponse
    {
        $data = $request->validated();
        $isPublished = (bool) ($data['is_published'] ?? true);

        $article->update([
            'league_id' => $data['league_id'] ?? null,
            'title' => $data['title'],
            'category' => $data['category'],
            'excerpt' => $data['excerpt'],
            'content' => $data['content'],
            'is_published' => $isPublished,
            'published_at' => $isPublished ? ($article->published_at ?? now()) : null,
        ]);

        return back()->with('success', 'Article updated successfully.');
    }

    public function destroy(Article $article): RedirectResponse
    {
        $article->delete();

        return back()->with('success', 'Article deleted.');
    }
}
