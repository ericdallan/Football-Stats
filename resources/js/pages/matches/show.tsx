import { ClubLogo, LeagueLogo, PlayerAvatar } from '@/components/football/entity-avatars';
import { FixtureCard } from '@/components/football/fixture-card';
import { PitchFormation } from '@/components/football/pitch-formation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import PortalLayout from '@/layouts/portal-layout';
import { type Fixture } from '@/types/football';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, MapPin } from 'lucide-react';

interface MatchShowProps {
    fixture: Fixture;
    headToHead: Fixture[];
}

export default function MatchShow({ fixture, headToHead }: MatchShowProps) {
    const statRows = [
        { label: 'Possession %', home: fixture.home_possession ?? 50, away: fixture.away_possession ?? 50, suffix: '%' },
        { label: 'Total Shots', home: fixture.home_shots ?? 0, away: fixture.away_shots ?? 0, suffix: '' },
        { label: 'Shots on Target', home: fixture.home_shots_on_target ?? 0, away: fixture.away_shots_on_target ?? 0, suffix: '' },
        { label: 'Expected Goals (xG)', home: fixture.home_xg ?? 0, away: fixture.away_xg ?? 0, suffix: '' },
    ];

    return (
        <PortalLayout>
            <Head title={`${fixture.home_club?.short_name} vs ${fixture.away_club?.short_name} — Footballnesia`} />

            <div className="flex flex-col gap-6">
                <div>
                    <Button asChild variant="ghost" size="sm">
                        <Link href="/matches">
                            <ArrowLeft className="size-4" />
                            Back to Matches
                        </Link>
                    </Button>
                </div>

                {/* Scoreboard Card */}
                <Card>
                    <CardHeader className="text-center pb-2">
                        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                            <LeagueLogo league={fixture.league} size="xs" />
                            <span>{fixture.league?.name}</span>
                            <span>·</span>
                            <span>Matchday {fixture.matchday}</span>
                            <span>·</span>
                            <span>Season {fixture.season}</span>
                        </div>
                    </CardHeader>
                    <CardContent className="py-6 flex flex-col items-center gap-4">
                        <div className="grid grid-cols-3 items-center w-full max-w-2xl gap-4">
                            <Link href={`/clubs/${fixture.home_club?.slug}`} className="flex flex-col items-center gap-2 group">
                                <ClubLogo club={fixture.home_club} size="lg" />
                                <span className="text-sm sm:text-base font-bold text-center group-hover:text-primary">
                                    {fixture.home_club?.name}
                                </span>
                            </Link>

                            <div className="flex flex-col items-center gap-2">
                                <div className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                                    {fixture.home_score !== null && fixture.away_score !== null
                                        ? `${fixture.home_score} - ${fixture.away_score}`
                                        : 'vs'}
                                </div>
                                {fixture.status === 'live' && (
                                    <Badge variant="destructive">LIVE {fixture.minute}&apos;</Badge>
                                )}
                                {fixture.status === 'finished' && <Badge variant="secondary">Full Time</Badge>}
                                {fixture.status === 'scheduled' && (
                                    <Badge variant="outline">
                                        {new Date(fixture.kickoff_at).toLocaleString('en-GB', {
                                            day: '2-digit',
                                            month: 'short',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </Badge>
                                )}
                            </div>

                            <Link href={`/clubs/${fixture.away_club?.slug}`} className="flex flex-col items-center gap-2 group">
                                <ClubLogo club={fixture.away_club} size="lg" />
                                <span className="text-sm sm:text-base font-bold text-center group-hover:text-primary">
                                    {fixture.away_club?.name}
                                </span>
                            </Link>
                        </div>

                        {fixture.venue && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <MapPin className="size-3.5" />
                                {fixture.venue}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Match Stats & Events */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Match Statistics</CardTitle>
                            <CardDescription>Team performance breakdown</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            {statRows.map((row) => {
                                const total = Number(row.home) + Number(row.away);
                                const pct = total > 0 ? Math.round((Number(row.home) / total) * 100) : 50;
                                return (
                                    <div key={row.label} className="flex flex-col gap-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold tabular-nums">
                                                {row.home}
                                                {row.suffix}
                                            </span>
                                            <span className="text-muted-foreground">{row.label}</span>
                                            <span className="font-semibold tabular-nums">
                                                {row.away}
                                                {row.suffix}
                                            </span>
                                        </div>
                                        <Progress value={pct} />
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Match Events</CardTitle>
                            <CardDescription>Click any player name to open their full profile</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col divide-y divide-border">
                            {fixture.events && fixture.events.length > 0 ? (
                                fixture.events.map((ev, idx) => (
                                    <div key={idx} className="flex items-center justify-between py-2.5 text-sm gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <Badge variant="outline" className="tabular-nums shrink-0">
                                                {ev.minute}&apos;
                                            </Badge>
                                            <PlayerAvatar name={ev.player} photoUrl={ev.player_photo} size="xs" />
                                            {ev.player_slug ? (
                                                <Link
                                                    href={`/players/${ev.player_slug}`}
                                                    className="font-medium truncate hover:text-primary hover:underline"
                                                >
                                                    {ev.player}
                                                </Link>
                                            ) : (
                                                <span className="font-medium truncate">{ev.player}</span>
                                            )}
                                        </div>
                                        <Badge variant={ev.type === 'goal' ? 'default' : 'secondary'} className="capitalize shrink-0">
                                            {ev.type.replace('_', ' ')} ({ev.team})
                                        </Badge>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground py-4">
                                    Match events will appear once kickoff begins.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Team Formations & Starting XI Pitch View */}
                {(fixture.lineups?.home?.starters?.length || fixture.lineups?.away?.starters?.length) ? (
                    <section className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-lg font-semibold">Team Formations &amp; Starting XI</h2>
                            {(fixture.home_formation || fixture.away_formation) && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span>{fixture.home_club?.short_name}: <strong>{fixture.home_formation ?? '—'}</strong></span>
                                    <span>vs</span>
                                    <span>{fixture.away_club?.short_name}: <strong>{fixture.away_formation ?? '—'}</strong></span>
                                </div>
                            )}
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {fixture.lineups?.home && fixture.lineups.home.starters.length > 0 && (
                                <PitchFormation club={fixture.home_club} lineup={fixture.lineups.home} />
                            )}
                            {fixture.lineups?.away && fixture.lineups.away.starters.length > 0 && (
                                <PitchFormation club={fixture.away_club} lineup={fixture.lineups.away} />
                            )}
                        </div>
                    </section>
                ) : (fixture.home_club?.players?.length || fixture.away_club?.players?.length) ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {[fixture.home_club, fixture.away_club].map((club) =>
                            club ? (
                                <Card key={club.id}>
                                    <CardHeader className="flex flex-row items-center gap-2.5">
                                        <ClubLogo club={club} size="sm" />
                                        <div>
                                            <CardTitle className="text-base">{club.name} Squad</CardTitle>
                                            <CardDescription>Click any player to open profile</CardDescription>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {club.players?.slice(0, 8).map((p) => (
                                            <Link
                                                key={p.id}
                                                href={`/players/${p.slug}`}
                                                className="flex items-center gap-2.5 rounded-lg border border-border p-2 hover:border-primary/50 hover:text-primary transition-colors"
                                            >
                                                <PlayerAvatar player={p} size="sm" />
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-xs font-semibold truncate">{p.name}</div>
                                                    <div className="text-[11px] text-muted-foreground">
                                                        #{p.jersey_number} · {p.position}
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </CardContent>
                                </Card>
                            ) : null,
                        )}
                    </div>
                ) : null}

                {/* Head to Head Past History */}
                {headToHead.length > 0 && (
                    <section className="flex flex-col gap-3">
                        <h2 className="text-lg font-semibold">Head-to-Head Past History</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {headToHead.map((h2h) => (
                                <FixtureCard key={h2h.id} fixture={h2h} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PortalLayout>
    );
}
