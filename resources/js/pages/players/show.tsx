import { ClubLogo, LeagueLogo, PlayerAvatar } from '@/components/football/entity-avatars';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PortalLayout from '@/layouts/portal-layout';
import { type Player, formatMarketValue } from '@/types/football';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

interface PlayerShowProps {
    player: Player;
    teammates: Player[];
}

export default function PlayerShow({ player, teammates }: PlayerShowProps) {
    const currentStat = player.statistics?.[0];

    return (
        <PortalLayout>
            <Head title={`${player.name} — Player Profile & Statistics`} />

            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <Button asChild variant="ghost" size="sm">
                        <Link href="/players">
                            <ArrowLeft className="size-4" />
                            All Players
                        </Link>
                    </Button>
                    {player.club && (
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/clubs/${player.club.slug}`}>View {player.club.short_name} Squad</Link>
                        </Button>
                    )}
                </div>

                {/* Player Profile Header */}
                <Card>
                    <CardContent className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-start sm:items-center gap-4">
                            <PlayerAvatar player={player} size="xl" />
                            <div className="flex flex-col gap-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{player.name}</h1>
                                    <Badge>#{player.jersey_number} · {player.detailed_position ?? player.position}</Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                    <Link
                                        href={`/clubs/${player.club?.slug}`}
                                        className="flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
                                    >
                                        <ClubLogo club={player.club} size="xs" />
                                        {player.club?.name}
                                    </Link>
                                    <span>·</span>
                                    <span className="flex items-center gap-1.5">
                                        <LeagueLogo league={player.club?.league} size="xs" />
                                        {player.club?.league?.name}
                                    </span>
                                </div>
                                {player.bio && <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl pt-1">{player.bio}</p>}
                            </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-border">
                            <div className="rounded-lg border border-border px-4 py-2 text-center">
                                <div className="text-xs text-muted-foreground">Season Rating</div>
                                <div className="text-xl font-bold text-primary tabular-nums">
                                    {currentStat && currentStat.rating > 0 ? currentStat.rating.toFixed(2) : '—'}
                                </div>
                            </div>
                            {player.market_value_eur ? (
                                <div className="rounded-lg border border-border px-4 py-2 text-center">
                                    <div className="text-xs text-muted-foreground">Market Value</div>
                                    <div className="text-xl font-bold tabular-nums">
                                        {formatMarketValue(player.market_value_eur)}
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-lg border border-border px-4 py-2 text-center">
                                    <div className="text-xs text-muted-foreground">Goal Contributions</div>
                                    <div className="text-xl font-bold tabular-nums">
                                        {currentStat ? currentStat.goals + currentStat.assists : 0}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Bio + Current Season Metrics */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Biographical Profile</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col divide-y divide-border text-sm">
                            <div className="flex justify-between py-2.5">
                                <span className="text-muted-foreground">Nationality</span>
                                <span className="font-medium">{player.nationality}</span>
                            </div>
                            <div className="flex justify-between py-2.5">
                                <span className="text-muted-foreground">Age</span>
                                <span className="font-medium tabular-nums">{player.age} years</span>
                            </div>
                            <div className="flex justify-between py-2.5">
                                <span className="text-muted-foreground">Height / Weight</span>
                                <span className="font-medium tabular-nums">
                                    {player.height_cm ? `${player.height_cm} cm` : '—'} / {player.weight_kg ? `${player.weight_kg} kg` : '—'}
                                </span>
                            </div>
                            <div className="flex justify-between py-2.5">
                                <span className="text-muted-foreground">Preferred Foot</span>
                                <span className="font-medium">{player.preferred_foot}</span>
                            </div>
                            <div className="flex justify-between py-2.5">
                                <span className="text-muted-foreground">Jersey Number</span>
                                <span className="font-medium tabular-nums">#{player.jersey_number}</span>
                            </div>
                        </CardContent>
                    </Card>

                    {currentStat && (
                        <Card className="lg:col-span-2">
                            <CardHeader>
                                <CardTitle className="text-base">Season {currentStat.season} Performance Metrics</CardTitle>
                                <CardDescription>{currentStat.league?.name} · {currentStat.minutes_played} minutes played</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-5">
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    <div className="rounded-lg border border-border p-3 text-center">
                                        <div className="text-2xl font-bold tabular-nums">{currentStat.appearances}</div>
                                        <div className="text-xs text-muted-foreground">Appearances</div>
                                    </div>
                                    <div className="rounded-lg border border-border p-3 text-center">
                                        <div className="text-2xl font-bold tabular-nums">{currentStat.goals}</div>
                                        <div className="text-xs text-muted-foreground">Goals</div>
                                    </div>
                                    <div className="rounded-lg border border-border p-3 text-center">
                                        <div className="text-2xl font-bold tabular-nums">{currentStat.assists}</div>
                                        <div className="text-xs text-muted-foreground">Assists</div>
                                    </div>
                                    <div className="rounded-lg border border-border p-3 text-center">
                                        <div className="text-2xl font-bold tabular-nums">{currentStat.shots_total}</div>
                                        <div className="text-xs text-muted-foreground">Total Shots</div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 text-xs">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex justify-between">
                                            <span>Shot Accuracy ({currentStat.shots_on_target}/{currentStat.shots_total})</span>
                                            <span className="font-semibold tabular-nums">
                                                {currentStat.shots_total > 0
                                                    ? Math.round((currentStat.shots_on_target / currentStat.shots_total) * 100)
                                                    : 0}
                                                %
                                            </span>
                                        </div>
                                        <Progress
                                            value={
                                                currentStat.shots_total > 0
                                                    ? (currentStat.shots_on_target / currentStat.shots_total) * 100
                                                    : 0
                                            }
                                        />
                                    </div>
                                    {currentStat.pass_accuracy > 0 && (
                                        <div className="flex flex-col gap-1.5">
                                            <div className="flex justify-between">
                                                <span>Pass Accuracy</span>
                                                <span className="font-semibold tabular-nums">{currentStat.pass_accuracy}%</span>
                                            </div>
                                            <Progress value={currentStat.pass_accuracy} />
                                        </div>
                                    )}
                                    <div className="grid grid-cols-3 gap-2 pt-2 text-center border-t border-border">
                                        <div>
                                            <div className="font-bold tabular-nums">
                                                {currentStat.appearances > 0
                                                    ? (currentStat.goals / currentStat.appearances).toFixed(2)
                                                    : '0.00'}
                                            </div>
                                            <div className="text-muted-foreground">Goals / Match</div>
                                        </div>
                                        <div>
                                            <div className="font-bold tabular-nums">{currentStat.shots_on_target}</div>
                                            <div className="text-muted-foreground">Shots on Target</div>
                                        </div>
                                        <div>
                                            <div className="font-bold tabular-nums">
                                                {currentStat.yellow_cards} / {currentStat.red_cards}
                                            </div>
                                            <div className="text-muted-foreground">Cards (Y / R)</div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Career History Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Season-by-Season Statistics</CardTitle>
                        <CardDescription>Historical performance record</CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Season</TableHead>
                                    <TableHead>League</TableHead>
                                    <TableHead className="text-center">Apps</TableHead>
                                    <TableHead className="text-center">Mins</TableHead>
                                    <TableHead className="text-center">Goals</TableHead>
                                    <TableHead className="text-center">Assists</TableHead>
                                    <TableHead className="text-center">Pass%</TableHead>
                                    <TableHead className="text-center">Cards (Y/R)</TableHead>
                                    <TableHead className="text-right">Rating</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {player.statistics?.map((s) => (
                                    <TableRow key={s.id}>
                                        <TableCell className="font-semibold">{s.season}</TableCell>
                                        <TableCell>{s.league?.name}</TableCell>
                                        <TableCell className="text-center tabular-nums">{s.appearances}</TableCell>
                                        <TableCell className="text-center tabular-nums">{s.minutes_played}</TableCell>
                                        <TableCell className="text-center tabular-nums font-medium">{s.goals}</TableCell>
                                        <TableCell className="text-center tabular-nums font-medium">{s.assists}</TableCell>
                                        <TableCell className="text-center tabular-nums">{s.pass_accuracy}%</TableCell>
                                        <TableCell className="text-center tabular-nums">
                                            {s.yellow_cards}/{s.red_cards}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Badge variant="secondary" className="tabular-nums font-bold">
                                                {s.rating.toFixed(2)}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Club Teammates */}
                {teammates.length > 0 && (
                    <section className="flex flex-col gap-3">
                        <h2 className="text-lg font-semibold">Club Teammates</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {teammates.map((tm) => (
                                <Link key={tm.id} href={`/players/${tm.slug}`}>
                                    <Card className="hover:border-primary/50 transition-colors">
                                        <CardContent className="p-3.5 flex items-center justify-between gap-2 text-sm">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <PlayerAvatar player={tm} size="sm" />
                                                <div className="min-w-0">
                                                    <div className="font-semibold truncate">
                                                        #{tm.jersey_number} {tm.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground truncate">
                                                        {tm.detailed_position ?? tm.position} · {tm.nationality}
                                                    </div>
                                                </div>
                                            </div>
                                            <Badge variant="outline" className="tabular-nums shrink-0">
                                                {tm.current_statistic?.rating?.toFixed(2) ?? '—'}
                                            </Badge>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PortalLayout>
    );
}
