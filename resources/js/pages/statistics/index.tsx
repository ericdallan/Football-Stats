import { ClubLogo, LeagueLogo, PlayerAvatar } from '@/components/football/entity-avatars';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PortalLayout from '@/layouts/portal-layout';
import { type ClubStatistic, type Country, type League, type PlayerStatistic } from '@/types/football';
import { Head, Link, router } from '@inertiajs/react';

interface LeagueComparison {
    id: number;
    name: string;
    slug: string;
    logo_url: string | null;
    country?: Country;
    matches_played: number;
    total_goals: number;
    avg_goals: number;
    avg_possession: number;
    clean_sheets: number;
    top_scorer: {
        name: string;
        slug: string;
        photo_url: string | null;
        goals: number;
    } | null;
}

interface StatisticsIndexProps {
    leagues: League[];
    selectedLeague: League | null;
    filters: { league: string };
    summary: {
        matches_played: number;
        total_goals: number;
        avg_goals: number;
        active_players: number;
        total_players: number;
    };
    playerStats: {
        scorers: PlayerStatistic[];
        assists: PlayerStatistic[];
        shots: PlayerStatistic[];
        rated: PlayerStatistic[];
        cards: PlayerStatistic[];
    };
    clubStats: {
        attack: ClubStatistic[];
        defense: ClubStatistic[];
        possession: ClubStatistic[];
        shots: ClubStatistic[];
    };
    leagueComparisons: LeagueComparison[];
}

export default function StatisticsIndex({
    leagues,
    selectedLeague,
    filters,
    summary,
    playerStats,
    clubStats,
    leagueComparisons,
}: StatisticsIndexProps) {
    const selectLeague = (slug: string) => {
        router.get('/statistics', { league: slug }, { preserveState: true, replace: true });
    };

    const renderPlayerLeaderboard = (
        rows: PlayerStatistic[],
        metricLabel: string,
        renderMetric: (s: PlayerStatistic) => string | number,
    ) => (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-10">#</TableHead>
                        <TableHead>Player</TableHead>
                        <TableHead className="hidden sm:table-cell">Club</TableHead>
                        {!selectedLeague && <TableHead className="hidden md:table-cell">League</TableHead>}
                        <TableHead className="text-center">Apps</TableHead>
                        <TableHead className="text-right">{metricLabel}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((s, idx) => (
                        <TableRow key={s.id}>
                            <TableCell className="font-medium tabular-nums">{idx + 1}</TableCell>
                            <TableCell>
                                <Link
                                    href={`/players/${s.player?.slug}`}
                                    className="flex items-center gap-2.5 font-semibold hover:text-primary transition-colors"
                                >
                                    <PlayerAvatar player={s.player} size="sm" />
                                    <div className="min-w-0">
                                        <div className="truncate">{s.player?.name}</div>
                                        <div className="text-xs text-muted-foreground sm:hidden truncate">
                                            {s.player?.club?.short_name}
                                        </div>
                                    </div>
                                </Link>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                                <Link
                                    href={`/clubs/${s.player?.club?.slug}`}
                                    className="flex items-center gap-2 text-xs hover:text-primary"
                                >
                                    <ClubLogo club={s.player?.club} size="xs" />
                                    <span className="truncate">{s.player?.club?.short_name ?? s.player?.club?.name}</span>
                                </Link>
                            </TableCell>
                            {!selectedLeague && (
                                <TableCell className="hidden md:table-cell">
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <LeagueLogo league={s.league} size="xs" />
                                        <span className="truncate">{s.league?.name}</span>
                                    </div>
                                </TableCell>
                            )}
                            <TableCell className="text-center tabular-nums">{s.appearances}</TableCell>
                            <TableCell className="text-right">
                                <Badge variant="secondary" className="tabular-nums font-bold">
                                    {renderMetric(s)}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );

    const renderClubLeaderboard = (
        rows: ClubStatistic[],
        metricLabel: string,
        renderMetric: (s: ClubStatistic) => string | number,
    ) => (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-10">#</TableHead>
                        <TableHead>Club</TableHead>
                        {!selectedLeague && <TableHead className="hidden sm:table-cell">League</TableHead>}
                        <TableHead className="text-center">Played</TableHead>
                        <TableHead className="text-center">W-D-L</TableHead>
                        <TableHead className="text-right">{metricLabel}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((s, idx) => (
                        <TableRow key={s.id}>
                            <TableCell className="font-medium tabular-nums">{idx + 1}</TableCell>
                            <TableCell>
                                <Link
                                    href={`/clubs/${s.club?.slug}`}
                                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                                >
                                    <ClubLogo club={s.club} size="xs" />
                                    <span>{s.club?.name}</span>
                                </Link>
                            </TableCell>
                            {!selectedLeague && (
                                <TableCell className="hidden sm:table-cell">
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <LeagueLogo league={s.league} size="xs" />
                                        <span>{s.league?.name}</span>
                                    </div>
                                </TableCell>
                            )}
                            <TableCell className="text-center tabular-nums">{s.matches_played}</TableCell>
                            <TableCell className="text-center tabular-nums text-xs text-muted-foreground">
                                {s.wins}-{s.draws}-{s.losses}
                            </TableCell>
                            <TableCell className="text-right">
                                <Badge variant="secondary" className="tabular-nums font-bold">
                                    {renderMetric(s)}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );

    return (
        <PortalLayout>
            <Head title="Football Statistics Hub — All Leagues & Per League" />

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">
                        {selectedLeague ? `${selectedLeague.name} Statistics` : 'Global Football Statistics Hub'}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Compare player, club, and league statistics across all leagues or drill into a single competition.
                    </p>
                </div>

                {/* All Leagues + Individual League Filter Pills */}
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant={filters.league === 'all' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => selectLeague('all')}
                    >
                        🌍 All Leagues
                    </Button>
                    {leagues.map((league) => (
                        <Button
                            key={league.id}
                            variant={filters.league === league.slug ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => selectLeague(league.slug)}
                        >
                            <LeagueLogo league={league} size="xs" />
                            {league.name}
                        </Button>
                    ))}
                </div>

                {/* KPI Overview */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Finished Matches</CardDescription>
                            <CardTitle className="text-2xl tabular-nums">{summary.matches_played}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total Goals Scored</CardDescription>
                            <CardTitle className="text-2xl tabular-nums">{summary.total_goals}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Avg Goals / Match</CardDescription>
                            <CardTitle className="text-2xl tabular-nums">{summary.avg_goals}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Active Players (of {summary.total_players})</CardDescription>
                            <CardTitle className="text-2xl tabular-nums">{summary.active_players}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                {/* Cross-League Comparison Table (shown when All Leagues is selected) */}
                {!selectedLeague && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">League-by-League Comparison</CardTitle>
                            <CardDescription>Click any league to filter the entire Statistics Hub</CardDescription>
                        </CardHeader>
                        <CardContent className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>League</TableHead>
                                        <TableHead className="text-center">Matches</TableHead>
                                        <TableHead className="text-center">Goals</TableHead>
                                        <TableHead className="text-center">Avg / Match</TableHead>
                                        <TableHead className="hidden sm:table-cell text-center">Clean Sheets</TableHead>
                                        <TableHead className="text-right">Top Scorer</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {leagueComparisons.map((lc) => (
                                        <TableRow key={lc.id}>
                                            <TableCell>
                                                <button
                                                    type="button"
                                                    onClick={() => selectLeague(lc.slug)}
                                                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors text-left"
                                                >
                                                    <LeagueLogo league={lc} size="sm" />
                                                    <span>{lc.name}</span>
                                                </button>
                                            </TableCell>
                                            <TableCell className="text-center tabular-nums">{lc.matches_played}</TableCell>
                                            <TableCell className="text-center tabular-nums font-medium">{lc.total_goals}</TableCell>
                                            <TableCell className="text-center tabular-nums">{lc.avg_goals}</TableCell>
                                            <TableCell className="hidden sm:table-cell text-center tabular-nums">{lc.clean_sheets}</TableCell>
                                            <TableCell className="text-right">
                                                {lc.top_scorer ? (
                                                    <Link
                                                        href={`/players/${lc.top_scorer.slug}`}
                                                        className="inline-flex items-center gap-2 text-xs font-medium hover:text-primary"
                                                    >
                                                        <PlayerAvatar
                                                            name={lc.top_scorer.name}
                                                            photoUrl={lc.top_scorer.photo_url}
                                                            size="xs"
                                                        />
                                                        <span>{lc.top_scorer.name}</span>
                                                        <Badge variant="secondary" className="tabular-nums">
                                                            {lc.top_scorer.goals} G
                                                        </Badge>
                                                    </Link>
                                                ) : (
                                                    '—'
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* Player Statistics Leaderboards */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Player Statistics Leaderboards</CardTitle>
                        <CardDescription>Click any player name to open their full profile &amp; stats</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue="scorers">
                            <TabsList className="flex flex-wrap h-auto">
                                <TabsTrigger value="scorers">Top Scorers</TabsTrigger>
                                <TabsTrigger value="assists">Top Assists</TabsTrigger>
                                <TabsTrigger value="shots">Shots on Target</TabsTrigger>
                                <TabsTrigger value="rated">Highest Rated</TabsTrigger>
                                <TabsTrigger value="cards">Discipline (Cards)</TabsTrigger>
                            </TabsList>
                            <TabsContent value="scorers" className="mt-4">
                                {renderPlayerLeaderboard(playerStats.scorers, 'Goals', (s) => `${s.goals} G`)}
                            </TabsContent>
                            <TabsContent value="assists" className="mt-4">
                                {renderPlayerLeaderboard(playerStats.assists, 'Assists', (s) => `${s.assists} A`)}
                            </TabsContent>
                            <TabsContent value="shots" className="mt-4">
                                {renderPlayerLeaderboard(
                                    playerStats.shots,
                                    'On Target / Total',
                                    (s) => `${s.shots_on_target} / ${s.shots_total}`,
                                )}
                            </TabsContent>
                            <TabsContent value="rated" className="mt-4">
                                {renderPlayerLeaderboard(playerStats.rated, 'Rating', (s) => s.rating.toFixed(2))}
                            </TabsContent>
                            <TabsContent value="cards" className="mt-4">
                                {renderPlayerLeaderboard(
                                    playerStats.cards,
                                    'Y / R Cards',
                                    (s) => `${s.yellow_cards}Y · ${s.red_cards}R`,
                                )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>

                {/* Club Statistics Leaderboards */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Club Statistics Leaderboards</CardTitle>
                        <CardDescription>Team-level attacking, defensive, and possession metrics</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue="attack">
                            <TabsList className="flex flex-wrap h-auto">
                                <TabsTrigger value="attack">Best Attack</TabsTrigger>
                                <TabsTrigger value="defense">Best Defense</TabsTrigger>
                                <TabsTrigger value="possession">Possession %</TabsTrigger>
                                <TabsTrigger value="shots">Shots / Match</TabsTrigger>
                            </TabsList>
                            <TabsContent value="attack" className="mt-4">
                                {renderClubLeaderboard(clubStats.attack, 'Goals Scored', (s) => `${s.goals_scored} GF`)}
                            </TabsContent>
                            <TabsContent value="defense" className="mt-4">
                                {renderClubLeaderboard(
                                    clubStats.defense,
                                    'Conceded (CS)',
                                    (s) => `${s.goals_conceded} GA (${s.clean_sheets} CS)`,
                                )}
                            </TabsContent>
                            <TabsContent value="possession" className="mt-4">
                                {renderClubLeaderboard(clubStats.possession, 'Avg Possession', (s) => `${s.avg_possession}%`)}
                            </TabsContent>
                            <TabsContent value="shots" className="mt-4">
                                {renderClubLeaderboard(clubStats.shots, 'Shots / Match', (s) => s.shots_per_match)}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </PortalLayout>
    );
}
