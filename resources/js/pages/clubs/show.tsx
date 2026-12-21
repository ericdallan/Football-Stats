import { ClubLogo, LeagueLogo, PlayerAvatar } from '@/components/football/entity-avatars';
import { FixtureCard } from '@/components/football/fixture-card';
import { MiniFormationPitch } from '@/components/football/pitch-formation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PortalLayout from '@/layouts/portal-layout';
import { type Club, type Fixture, formatMarketValue } from '@/types/football';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, MapPin, UserCheck } from 'lucide-react';

interface FormationSummaryItem {
    formation: string;
    used: number;
    wins: number;
    draws: number;
    losses: number;
}

interface FormationHistoryItem {
    fixture_id: number;
    date: string | null;
    matchday: number;
    formation: string;
    is_home: boolean;
    result: 'W' | 'D' | 'L';
    score: string;
    opponent: {
        name: string;
        slug: string;
        code: string;
        logo_url: string | null;
        primary_color: string | null;
    } | null;
}

interface ClubShowProps {
    club: Club;
    fixtures: Fixture[];
    formationSummary: FormationSummaryItem[];
    formationHistory: FormationHistoryItem[];
}

export default function ClubShow({ club, fixtures, formationSummary, formationHistory }: ClubShowProps) {
    const stat = club.statistic;
    const played = stat?.matches_played || 1;

    return (
        <PortalLayout>
            <Head title={`${club.name} — Club Stats & Squad`} />

            <div className="flex flex-col gap-6">
                <div>
                    <Button asChild variant="ghost" size="sm">
                        <Link href="/clubs">
                            <ArrowLeft className="size-4" />
                            Back to Clubs
                        </Link>
                    </Button>
                </div>

                {/* Club Header */}
                <Card>
                    <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <ClubLogo club={club} size="lg" />
                            <div className="flex flex-col gap-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-2xl font-bold tracking-tight">{club.name}</h1>
                                    {club.standing && (
                                        <Badge variant="secondary" className="flex items-center gap-1.5">
                                            <LeagueLogo league={club.league} size="xs" />
                                            #{club.standing.position} in {club.league?.name}
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                    {(club.stadium_name || club.city) && (
                                        <span className="flex items-center gap-1">
                                            <MapPin className="size-3.5" />
                                            {club.stadium_name
                                                ? `${club.stadium_name}${club.city ? ` (${club.city})` : ''}`
                                                : club.city}
                                        </span>
                                    )}
                                    {club.manager_name && (
                                        <span className="flex items-center gap-1">
                                            <UserCheck className="size-3.5" />
                                            Manager: {club.manager_name}
                                        </span>
                                    )}
                                    {club.founded_year && (
                                        <span className="flex items-center gap-1">
                                            <Calendar className="size-3.5" />
                                            Est. {club.founded_year}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {club.standing && (
                            <div className="flex items-center gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
                                <div className="text-center">
                                    <div className="text-xl font-bold tabular-nums">{club.standing.points}</div>
                                    <div className="text-xs text-muted-foreground">Points</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xl font-bold tabular-nums">
                                        {club.standing.won}-{club.standing.drawn}-{club.standing.lost}
                                    </div>
                                    <div className="text-xs text-muted-foreground">W-D-L</div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Club Statistics Grid */}
                {stat && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Avg Possession</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">
                                        {stat.avg_possession > 0 ? `${stat.avg_possession}%` : '—'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Goals / Match</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">
                                        {stat.matches_played > 0 ? (stat.goals_scored / stat.matches_played).toFixed(2) : '—'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Shots / Match</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">
                                        {stat.shots_per_match > 0 ? stat.shots_per_match : '—'}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Goal Difference</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">
                                        {stat.goals_scored - stat.goals_conceded > 0
                                            ? `+${stat.goals_scored - stat.goals_conceded}`
                                            : stat.goals_scored - stat.goals_conceded}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Goals Scored</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">{stat.goals_scored}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Goals Conceded</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">{stat.goals_conceded}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Clean Sheets</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">{stat.clean_sheets}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>Discipline (Y/R)</CardDescription>
                                    <CardTitle className="text-2xl tabular-nums">
                                        {stat.yellow_cards}/{stat.red_cards}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Season Result Breakdown</CardTitle>
                                <CardDescription>{stat.matches_played} matches played</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 text-xs">
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex justify-between">
                                        <span>Wins ({stat.wins})</span>
                                        <span className="font-semibold tabular-nums">{Math.round((stat.wins / played) * 100)}%</span>
                                    </div>
                                    <Progress value={(stat.wins / played) * 100} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex justify-between">
                                        <span>Draws ({stat.draws})</span>
                                        <span className="font-semibold tabular-nums">{Math.round((stat.draws / played) * 100)}%</span>
                                    </div>
                                    <Progress value={(stat.draws / played) * 100} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex justify-between">
                                        <span>Losses ({stat.losses})</span>
                                        <span className="font-semibold tabular-nums">{Math.round((stat.losses / played) * 100)}%</span>
                                    </div>
                                    <Progress value={(stat.losses / played) * 100} />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Club Formation History */}
                {formationSummary.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Most Used Formation</CardTitle>
                                <CardDescription>Tactical setup from recent matches</CardDescription>
                            </CardHeader>
                            <CardContent className="flex items-center gap-4">
                                <MiniFormationPitch formation={formationSummary[0].formation} />
                                <div className="flex flex-col gap-2.5 flex-1 min-w-0">
                                    {formationSummary.map((item) => (
                                        <div key={item.formation} className="flex items-center justify-between gap-2 text-xs">
                                            <Badge variant="secondary" className="font-mono">
                                                {item.formation}
                                            </Badge>
                                            <span className="text-muted-foreground tabular-nums">
                                                {item.used}x ({item.wins}W-{item.draws}D-{item.losses}L)
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="lg:col-span-2">
                            <CardHeader>
                                <CardTitle className="text-base">Formation History by Match</CardTitle>
                                <CardDescription>Click any match to inspect the full Starting XI pitch lineup</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col divide-y divide-border">
                                {formationHistory.map((item) => (
                                    <Link
                                        key={item.fixture_id}
                                        href={`/matches/${item.fixture_id}`}
                                        className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary transition-colors"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <Badge
                                                variant={
                                                    item.result === 'W'
                                                        ? 'default'
                                                        : item.result === 'L'
                                                          ? 'destructive'
                                                          : 'secondary'
                                                }
                                                className="w-6 justify-center shrink-0"
                                            >
                                                {item.result}
                                            </Badge>
                                            <span className="text-xs text-muted-foreground shrink-0">
                                                W{item.matchday}
                                            </span>
                                            {item.opponent && <ClubLogo club={item.opponent} size="xs" />}
                                            <span className="font-medium truncate">
                                                {item.is_home ? 'vs' : '@'} {item.opponent?.name}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className="text-xs font-semibold tabular-nums">{item.score}</span>
                                            <Badge variant="outline" className="font-mono text-xs">
                                                {item.formation}
                                            </Badge>
                                        </div>
                                    </Link>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Squad Roster */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Squad Roster &amp; Player Profiles</CardTitle>
                        <CardDescription>Click any player to view their full profile and career statistics</CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-12">#</TableHead>
                                    <TableHead>Player</TableHead>
                                    <TableHead>Position</TableHead>
                                    <TableHead className="hidden sm:table-cell">Nationality</TableHead>
                                    <TableHead className="text-center">Apps</TableHead>
                                    <TableHead className="text-center">G</TableHead>
                                    <TableHead className="text-center">A</TableHead>
                                    <TableHead className="hidden md:table-cell text-center">Shots</TableHead>
                                    <TableHead className="hidden md:table-cell text-center">Age</TableHead>
                                    <TableHead className="text-right">Rating</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {club.players?.map((player) => (
                                    <TableRow key={player.id}>
                                        <TableCell className="font-semibold tabular-nums">
                                            {player.jersey_number > 0 ? player.jersey_number : '—'}
                                        </TableCell>
                                        <TableCell>
                                            <Link
                                                href={`/players/${player.slug}`}
                                                className="flex items-center gap-2.5 font-semibold hover:text-primary transition-colors"
                                            >
                                                <PlayerAvatar player={player} size="sm" />
                                                <span>{player.name}</span>
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{player.position}</Badge>
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell text-muted-foreground">
                                            {player.nationality}
                                        </TableCell>
                                        <TableCell className="text-center tabular-nums">
                                            {player.current_statistic && player.current_statistic.appearances > 0
                                                ? player.current_statistic.appearances
                                                : '—'}
                                        </TableCell>
                                        <TableCell className="text-center tabular-nums">
                                            {player.current_statistic && player.current_statistic.appearances > 0
                                                ? player.current_statistic.goals
                                                : '—'}
                                        </TableCell>
                                        <TableCell className="text-center tabular-nums">
                                            {player.current_statistic && player.current_statistic.appearances > 0
                                                ? player.current_statistic.assists
                                                : '—'}
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell text-center tabular-nums text-muted-foreground">
                                            {player.current_statistic && player.current_statistic.shots_total > 0
                                                ? player.current_statistic.shots_total
                                                : '—'}
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell text-center tabular-nums text-muted-foreground">
                                            {player.age > 0 ? player.age : '—'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Badge variant="secondary" className="tabular-nums font-bold">
                                                {player.current_statistic && player.current_statistic.rating > 0
                                                    ? player.current_statistic.rating.toFixed(2)
                                                    : '—'}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Recent & Upcoming Club Matches */}
                {fixtures.length > 0 && (
                    <section className="flex flex-col gap-3">
                        <h2 className="text-lg font-semibold">Recent &amp; Upcoming Matches</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {fixtures.map((fixture) => (
                                <FixtureCard key={fixture.id} fixture={fixture} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PortalLayout>
    );
}
