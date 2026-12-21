import { LeagueLogo, PlayerAvatar } from '@/components/football/entity-avatars';
import { FixtureCard } from '@/components/football/fixture-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PortalLayout from '@/layouts/portal-layout';
import { type Article, type Fixture, type League, type PlayerStatistic } from '@/types/football';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Globe2, Newspaper, Shield, Trophy, Users } from 'lucide-react';

interface HomeProps {
    liveFixtures: Fixture[];
    upcomingFixtures: Fixture[];
    recentResults: Fixture[];
    leagues: League[];
    topPlayers: PlayerStatistic[];
    latestArticles: Article[];
    stats: {
        countries: number;
        leagues: number;
        clubs: number;
        players: number;
    };
}

export default function Home({
    liveFixtures,
    upcomingFixtures,
    recentResults,
    leagues,
    topPlayers,
    latestArticles,
    stats,
}: HomeProps) {
    return (
        <PortalLayout>
            <Head title="Footballnesia — Global Football Matches, Stats & Profiles" />

            <div className="flex flex-col gap-8">
                {/* Hero Overview */}
                <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col gap-6">
                    <div className="flex flex-col gap-3 max-w-2xl">
                        <Badge variant="secondary" className="w-fit">
                            Season 2026/27 · Multi-Country Live Hub
                        </Badge>
                        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                            Global Football Matches, Historical Results &amp; Deep Statistics
                        </h1>
                        <p className="text-sm sm:text-base text-muted-foreground">
                            Follow live fixtures across countries, explore historical match archives, compare league &amp; club metrics, and dive into individual player profiles.
                        </p>
                        <div className="flex flex-wrap gap-2.5 pt-1">
                            <Button asChild>
                                <Link href="/matches">
                                    Explore Matches &amp; History
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                            <Button asChild variant="outline">
                                <Link href="/leagues">League Standings &amp; Stats</Link>
                            </Button>
                            <Button asChild variant="outline">
                                <Link href="/players">Player Profiles</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border">
                        <div className="flex items-center gap-3">
                            <Globe2 className="size-5 text-primary shrink-0" />
                            <div>
                                <div className="text-lg font-bold tabular-nums">{stats.countries}</div>
                                <div className="text-xs text-muted-foreground">Countries</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Trophy className="size-5 text-primary shrink-0" />
                            <div>
                                <div className="text-lg font-bold tabular-nums">{stats.leagues}</div>
                                <div className="text-xs text-muted-foreground">Active Leagues</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Shield className="size-5 text-primary shrink-0" />
                            <div>
                                <div className="text-lg font-bold tabular-nums">{stats.clubs}</div>
                                <div className="text-xs text-muted-foreground">Clubs Tracked</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Users className="size-5 text-primary shrink-0" />
                            <div>
                                <div className="text-lg font-bold tabular-nums">{stats.players}</div>
                                <div className="text-xs text-muted-foreground">Player Profiles</div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Leagues Strip */}
                <section className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Featured Competitions</h2>
                        <Link href="/leagues" className="text-xs font-medium text-primary hover:underline">
                            View all tables →
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                        {leagues.map((league) => (
                            <Link key={league.id} href={`/leagues?league=${league.slug}`}>
                                <Card className="h-full transition-colors hover:border-primary/50">
                                    <CardContent className="p-4 flex flex-col gap-2">
                                        <LeagueLogo league={league} size="md" />
                                        <div className="text-sm font-semibold truncate">{league.name}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {league.country?.name} · {league.clubs_count ?? 0} clubs
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Matches Tabs (Live / Upcoming / Recent History) */}
                <section className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Match Center</h2>
                        <Link href="/matches" className="text-xs font-medium text-primary hover:underline">
                            Full schedule &amp; history →
                        </Link>
                    </div>
                    <Tabs defaultValue={liveFixtures.length > 0 ? 'live' : 'upcoming'} className="w-full">
                        <TabsList>
                            <TabsTrigger value="live">Live ({liveFixtures.length})</TabsTrigger>
                            <TabsTrigger value="upcoming">Upcoming ({upcomingFixtures.length})</TabsTrigger>
                            <TabsTrigger value="results">Past Results ({recentResults.length})</TabsTrigger>
                        </TabsList>

                        <TabsContent value="live" className="mt-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {liveFixtures.map((fixture) => (
                                    <FixtureCard key={fixture.id} fixture={fixture} />
                                ))}
                                {liveFixtures.length === 0 && (
                                    <p className="text-sm text-muted-foreground col-span-full py-6">
                                        No live matches right now. Check upcoming fixtures or past results.
                                    </p>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="upcoming" className="mt-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {upcomingFixtures.map((fixture) => (
                                    <FixtureCard key={fixture.id} fixture={fixture} />
                                ))}
                            </div>
                        </TabsContent>

                        <TabsContent value="results" className="mt-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {recentResults.map((fixture) => (
                                    <FixtureCard key={fixture.id} fixture={fixture} />
                                ))}
                            </div>
                        </TabsContent>
                    </Tabs>
                </section>

                {/* Top Players & Latest News Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Top Rated Players */}
                    <Card className="lg:col-span-1">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-base">Top Rated Players</CardTitle>
                                <CardDescription>Season 2026/27 leaders</CardDescription>
                            </div>
                            <Link href="/players" className="text-xs text-primary hover:underline">
                                All →
                            </Link>
                        </CardHeader>
                        <CardContent className="flex flex-col divide-y divide-border">
                            {topPlayers.map((stat) => (
                                <Link
                                    key={stat.id}
                                    href={`/players/${stat.player?.slug}`}
                                    className="flex items-center justify-between gap-2.5 py-3 first:pt-0 last:pb-0 hover:text-primary transition-colors"
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <PlayerAvatar player={stat.player} size="sm" />
                                        <div className="min-w-0">
                                            <div className="text-sm font-medium truncate">{stat.player?.name}</div>
                                            <div className="text-xs text-muted-foreground truncate">
                                                {stat.player?.club?.short_name} · {stat.goals}G {stat.assists}A
                                            </div>
                                        </div>
                                    </div>
                                    <Badge variant="secondary" className="tabular-nums font-bold shrink-0">
                                        {stat.rating.toFixed(2)}
                                    </Badge>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Latest Football News */}
                    <div className="lg:col-span-2 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Newspaper className="size-4 text-primary" />
                                <h2 className="text-lg font-semibold">Latest Football News</h2>
                            </div>
                            <Link href="/news" className="text-xs font-medium text-primary hover:underline">
                                All news →
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {latestArticles.map((article) => (
                                <Link key={article.id} href={`/news/${article.slug}`} className="group">
                                    <Card className="h-full transition-colors hover:border-primary/50 flex flex-col">
                                        <CardHeader className="pb-2">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Badge variant="outline">{article.category}</Badge>
                                                {article.league && (
                                                    <span className="text-xs text-muted-foreground">{article.league.name}</span>
                                                )}
                                            </div>
                                            <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors">
                                                {article.title}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="text-xs text-muted-foreground flex-1 flex flex-col justify-between gap-3">
                                            <p className="line-clamp-3">{article.excerpt}</p>
                                            <span>By {article.author?.name}</span>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
