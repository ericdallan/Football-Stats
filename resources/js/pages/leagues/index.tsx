import { ClubLogo, LeagueLogo, PlayerAvatar } from '@/components/football/entity-avatars';
import { FixtureCard } from '@/components/football/fixture-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PortalLayout from '@/layouts/portal-layout';
import { type Fixture, type League, type PlayerStatistic } from '@/types/football';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface LeaguesIndexProps {
    leagues: League[];
    selectedLeague: League | null;
    topScorers: PlayerStatistic[];
    topAssists: PlayerStatistic[];
    weekFixtures: Fixture[];
    availableWeeks: number[];
    selectedWeek: number | null;
    leagueSummary: {
        matches_played: number;
        avg_goals: number;
        avg_possession: number;
        clean_sheets: number;
    };
}

export default function LeaguesIndex({
    leagues,
    selectedLeague,
    topScorers,
    topAssists,
    weekFixtures,
    availableWeeks,
    selectedWeek,
    leagueSummary,
}: LeaguesIndexProps) {
    const currentWeekIdx = selectedWeek !== null ? availableWeeks.indexOf(selectedWeek) : -1;

    const selectWeek = (weekNum: number) => {
        if (!selectedLeague) return;
        router.get(
            '/leagues',
            { league: selectedLeague.slug, week: weekNum },
            { preserveState: true, preserveScroll: true },
        );
    };
    return (
        <PortalLayout>
            <Head title="League Statistics & Standings — Footballnesia" />

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">League Statistics &amp; Standings</h1>
                    <p className="text-sm text-muted-foreground">
                        Compare league tables, average goals, club form, and top individual performers across countries.
                    </p>
                </div>

                {/* League Selector Pills */}
                <div className="flex flex-wrap gap-2">
                    {leagues.map((league) => (
                        <Button
                            key={league.id}
                            variant={selectedLeague?.id === league.id ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => router.get('/leagues', { league: league.slug }, { preserveState: true })}
                        >
                            <LeagueLogo league={league} size="xs" />
                            {league.name}
                        </Button>
                    ))}
                </div>

                {selectedLeague && (
                    <>
                        {/* League KPI Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Matches Played</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">{leagueSummary.matches_played}</CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-muted-foreground">
                                    Season {selectedLeague.season}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Avg Goals / Match</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">{leagueSummary.avg_goals}</CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-muted-foreground">
                                    Across top clubs
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Avg Possession</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">{leagueSummary.avg_possession}%</CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-muted-foreground">
                                    League tactical index
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Total Clean Sheets</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">{leagueSummary.clean_sheets}</CardTitle>
                                </CardHeader>
                                <CardContent className="text-xs text-muted-foreground">
                                    Defensive shutouts
                                </CardContent>
                            </Card>
                        </div>

                        {/* Standings + Player Leaders */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <Card className="lg:col-span-2">
                                <CardHeader>
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <LeagueLogo league={selectedLeague} size="sm" />
                                        {selectedLeague.name} Standings
                                    </CardTitle>
                                    <CardDescription>Click any club to inspect full club statistics &amp; squad</CardDescription>
                                </CardHeader>
                                <CardContent className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-10">#</TableHead>
                                                <TableHead>Club</TableHead>
                                                <TableHead className="text-center">P</TableHead>
                                                <TableHead className="text-center">W</TableHead>
                                                <TableHead className="text-center">D</TableHead>
                                                <TableHead className="text-center">L</TableHead>
                                                <TableHead className="text-center">GD</TableHead>
                                                <TableHead className="text-right">Pts</TableHead>
                                                <TableHead className="hidden sm:table-cell">Form</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {selectedLeague.standings?.map((row) => (
                                                <TableRow key={row.id}>
                                                    <TableCell className="font-medium tabular-nums">{row.position}</TableCell>
                                                    <TableCell>
                                                        <Link
                                                            href={`/clubs/${row.club?.slug}`}
                                                            className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                                                        >
                                                            <ClubLogo club={row.club} size="xs" />
                                                            <span>{row.club?.name}</span>
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="text-center tabular-nums">{row.played}</TableCell>
                                                    <TableCell className="text-center tabular-nums">{row.won}</TableCell>
                                                    <TableCell className="text-center tabular-nums">{row.drawn}</TableCell>
                                                    <TableCell className="text-center tabular-nums">{row.lost}</TableCell>
                                                    <TableCell className="text-center tabular-nums">
                                                        {row.goal_difference > 0 ? `+${row.goal_difference}` : row.goal_difference}
                                                    </TableCell>
                                                    <TableCell className="text-right font-bold tabular-nums">{row.points}</TableCell>
                                                    <TableCell className="hidden sm:table-cell">
                                                        <div className="flex gap-1">
                                                            {row.form.split('').map((f, idx) => (
                                                                <Badge
                                                                    key={idx}
                                                                    variant={f === 'W' ? 'default' : f === 'L' ? 'destructive' : 'secondary'}
                                                                    className="px-1.5 py-0 text-[10px]"
                                                                >
                                                                    {f}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>

                            {/* Top Scorers & Top Assists */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">League Leaders</CardTitle>
                                    <CardDescription>Top individual contributors</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Tabs defaultValue="scorers">
                                        <TabsList className="w-full">
                                            <TabsTrigger value="scorers" className="flex-1">Goals</TabsTrigger>
                                            <TabsTrigger value="assists" className="flex-1">Assists</TabsTrigger>
                                        </TabsList>
                                        <TabsContent value="scorers" className="mt-3 flex flex-col divide-y divide-border">
                                            {topScorers.map((stat, idx) => (
                                                <Link
                                                    key={stat.id}
                                                    href={`/players/${stat.player?.slug}`}
                                                    className="flex items-center justify-between gap-2 py-2.5 text-sm hover:text-primary"
                                                >
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <PlayerAvatar player={stat.player} size="sm" />
                                                        <div className="min-w-0">
                                                            <div className="font-medium truncate">
                                                                {idx + 1}. {stat.player?.name}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {stat.player?.club?.short_name}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Badge variant="secondary" className="tabular-nums font-bold shrink-0">
                                                        {stat.goals} G
                                                    </Badge>
                                                </Link>
                                            ))}
                                        </TabsContent>
                                        <TabsContent value="assists" className="mt-3 flex flex-col divide-y divide-border">
                                            {topAssists.map((stat, idx) => (
                                                <Link
                                                    key={stat.id}
                                                    href={`/players/${stat.player?.slug}`}
                                                    className="flex items-center justify-between gap-2 py-2.5 text-sm hover:text-primary"
                                                >
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <PlayerAvatar player={stat.player} size="sm" />
                                                        <div className="min-w-0">
                                                            <div className="font-medium truncate">
                                                                {idx + 1}. {stat.player?.name}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {stat.player?.club?.short_name}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Badge variant="secondary" className="tabular-nums font-bold shrink-0">
                                                        {stat.assists} A
                                                    </Badge>
                                                </Link>
                                            ))}
                                        </TabsContent>
                                    </Tabs>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Week-by-Week League Matches (Week 1 to Last Week) */}
                        {availableWeeks.length > 0 && (
                            <section className="flex flex-col gap-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-semibold">
                                            {selectedLeague.name} — Week {selectedWeek} Matches
                                        </h2>
                                        <p className="text-xs text-muted-foreground">
                                            Browse every matchday from Week {availableWeeks[0]} to Week{' '}
                                            {availableWeeks[availableWeeks.length - 1]}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            disabled={currentWeekIdx <= 0}
                                            onClick={() =>
                                                currentWeekIdx > 0 && selectWeek(availableWeeks[currentWeekIdx - 1])
                                            }
                                            aria-label="Previous week"
                                        >
                                            <ChevronLeft className="size-4" />
                                        </Button>

                                        <Select
                                            value={selectedWeek ? String(selectedWeek) : ''}
                                            onValueChange={(val) => selectWeek(Number(val))}
                                        >
                                            <SelectTrigger className="w-36">
                                                <SelectValue placeholder="Select Week" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {availableWeeks.map((w) => (
                                                        <SelectItem key={w} value={String(w)}>
                                                            Week {w}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            disabled={
                                                currentWeekIdx === -1 || currentWeekIdx >= availableWeeks.length - 1
                                            }
                                            onClick={() =>
                                                currentWeekIdx < availableWeeks.length - 1 &&
                                                selectWeek(availableWeeks[currentWeekIdx + 1])
                                            }
                                            aria-label="Next week"
                                        >
                                            <ChevronRight className="size-4" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {weekFixtures.map((fixture) => (
                                        <FixtureCard key={fixture.id} fixture={fixture} />
                                    ))}
                                </div>
                            </section>
                        )}
                    </>
                )}
            </div>
        </PortalLayout>
    );
}
