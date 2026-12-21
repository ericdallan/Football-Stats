import { ClubLogo, LeagueLogo } from '@/components/football/entity-avatars';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { type Fixture } from '@/types/football';
import { Link } from '@inertiajs/react';

export function FixtureCard({ fixture }: { fixture: Fixture }) {
    const kickoff = new Date(fixture.kickoff_at);
    const formattedDate = kickoff.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
    const formattedTime = kickoff.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
    });

    const statusBadge = () => {
        if (fixture.status === 'live') {
            return <Badge variant="destructive">LIVE {fixture.minute ?? 0}&apos;</Badge>;
        }
        if (fixture.status === 'finished') {
            return <Badge variant="secondary">FT</Badge>;
        }
        return <Badge variant="outline">{formattedTime}</Badge>;
    };

    return (
        <Link href={`/matches/${fixture.id}`} className="block group">
            <Card className="transition-colors hover:border-primary/50">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 pt-4 px-4">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
                        <LeagueLogo league={fixture.league} size="xs" />
                        <span className="font-medium truncate">{fixture.league?.name}</span>
                        <span>·</span>
                        <span className="shrink-0">{formattedDate}</span>
                    </div>
                    {statusBadge()}
                </CardHeader>
                <CardContent className="px-4 pb-4 pt-1 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            <ClubLogo club={fixture.home_club} size="sm" />
                            <span className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                                {fixture.home_club?.short_name ?? fixture.home_club?.name}
                            </span>
                        </div>

                        <div className="rounded-md border border-border bg-muted/50 px-3 py-1 text-sm font-bold tabular-nums shrink-0">
                            {fixture.home_score !== null && fixture.away_score !== null
                                ? `${fixture.home_score} - ${fixture.away_score}`
                                : 'vs'}
                        </div>

                        <div className="flex items-center justify-end gap-2 flex-1 min-w-0">
                            <span className="text-sm font-semibold truncate text-right group-hover:text-primary transition-colors">
                                {fixture.away_club?.short_name ?? fixture.away_club?.name}
                            </span>
                            <ClubLogo club={fixture.away_club} size="sm" />
                        </div>
                    </div>

                    {fixture.home_possession !== null && (
                        <div className="flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
                            <span>Possession: {fixture.home_possession}% - {fixture.away_possession}%</span>
                            <span>Shots: {fixture.home_shots ?? 0} - {fixture.away_shots ?? 0}</span>
                        </div>
                    )}
                </CardContent>
            </Card>
        </Link>
    );
}
