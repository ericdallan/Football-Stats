import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PortalLayout from '@/layouts/portal-layout';
import { type Article, type League, type PaginatedData } from '@/types/football';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';

interface NewsIndexProps {
    articles: PaginatedData<Article>;
    leagues: Pick<League, 'id' | 'name' | 'slug'>[];
    categories: string[];
    filters: {
        category: string;
        league: string;
        search: string;
    };
}

export default function NewsIndex({ articles, leagues, categories, filters }: NewsIndexProps) {
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (patch: Partial<NewsIndexProps['filters']>) => {
        router.get('/news', { ...filters, search, ...patch }, { preserveState: true, replace: true });
    };

    return (
        <PortalLayout>
            <Head title="Football News & Analysis — Footballnesia" />

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">Football News &amp; Editorial</h1>
                    <p className="text-sm text-muted-foreground">
                        Match reports, tactical analysis, and league coverage from our editorial team.
                    </p>
                </div>

                <Card>
                    <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
                        <Select value={filters.category} onValueChange={(val) => applyFilters({ category: val })}>
                            <SelectTrigger className="w-full sm:w-44">
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat} value={cat}>
                                            {cat}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <Select value={filters.league} onValueChange={(val) => applyFilters({ league: val })}>
                            <SelectTrigger className="w-full sm:w-44">
                                <SelectValue placeholder="All Leagues" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">All Leagues</SelectItem>
                                    {leagues.map((l) => (
                                        <SelectItem key={l.slug} value={l.slug}>
                                            {l.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilters({ search });
                            }}
                            className="flex flex-1 gap-2"
                        >
                            <div className="relative flex-1">
                                <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search headlines..."
                                    className="pl-9"
                                />
                            </div>
                            <Button type="submit" variant="secondary">
                                Search
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {articles.data.map((article) => (
                        <Link key={article.id} href={`/news/${article.slug}`} className="group">
                            <Card className="h-full transition-colors hover:border-primary/50 flex flex-col">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <Badge variant="outline">{article.category}</Badge>
                                        {article.league && (
                                            <span className="text-xs text-muted-foreground">{article.league.name}</span>
                                        )}
                                    </div>
                                    <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors">
                                        {article.title}
                                    </CardTitle>
                                    <CardDescription className="line-clamp-3 pt-1">{article.excerpt}</CardDescription>
                                </CardHeader>
                                <CardContent className="mt-auto text-xs text-muted-foreground flex items-center justify-between">
                                    <span>By {article.author?.name}</span>
                                    <span>
                                        {article.published_at
                                            ? new Date(article.published_at).toLocaleDateString('en-GB', {
                                                  day: '2-digit',
                                                  month: 'short',
                                                  year: 'numeric',
                                              })
                                            : ''}
                                    </span>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>
        </PortalLayout>
    );
}
