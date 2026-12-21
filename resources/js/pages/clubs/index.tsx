import { ClubLogo, LeagueLogo } from '@/components/football/entity-avatars';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PortalLayout from '@/layouts/portal-layout';
import { type Club, type League } from '@/types/football';
import { Head, Link, router } from '@inertiajs/react';
import { MapPin, Search, Users } from 'lucide-react';
import { useState } from 'react';

interface ClubsIndexProps {
    clubs: Club[];
    leagues: League[];
    filters: {
        league: string;
        search: string;
    };
}

export default function ClubsIndex({ clubs, leagues, filters }: ClubsIndexProps) {
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (patch: Partial<ClubsIndexProps['filters']>) => {
        router.get('/clubs', { ...filters, search, ...patch }, { preserveState: true, replace: true });
    };

    return (
        <PortalLayout>
            <Head title="Clubs & Club Statistics — Footballnesia" />

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">Clubs &amp; Team Statistics</h1>
                    <p className="text-sm text-muted-foreground">
                        Explore clubs across international leagues, compare team statistics, and inspect full squad rosters.
                    </p>
                </div>

                <Card>
                    <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
                        <Select value={filters.league} onValueChange={(val) => applyFilters({ league: val })}>
                            <SelectTrigger className="w-full sm:w-56">
                                <SelectValue placeholder="All Leagues" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">All Leagues</SelectItem>
                                    {leagues.map((l) => (
                                        <SelectItem key={l.slug} value={l.slug}>
                                            {l.country?.flag_emoji} {l.name}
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
                                    placeholder="Search club, city, or manager..."
                                    className="pl-9"
                                />
                            </div>
                            <Button type="submit" variant="secondary">
                                Filter
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {clubs.map((club) => (
                        <Link key={club.id} href={`/clubs/${club.slug}`} className="group">
                            <Card className="h-full transition-colors hover:border-primary/50">
                                <CardHeader className="flex flex-row items-center gap-3 pb-3">
                                    <ClubLogo club={club} size="md" />
                                    <div className="min-w-0 flex-1">
                                        <CardTitle className="text-base truncate group-hover:text-primary transition-colors">
                                            {club.name}
                                        </CardTitle>
                                        <CardDescription className="flex items-center gap-1.5 truncate">
                                            <LeagueLogo league={club.league} size="xs" />
                                            <span className="truncate">{club.league?.name}</span>
                                        </CardDescription>
                                    </div>
                                    {club.standing && (
                                        <Badge variant="secondary" className="tabular-nums">
                                            #{club.standing.position}
                                        </Badge>
                                    )}
                                </CardHeader>
                                <CardContent className="flex flex-col gap-3 text-xs">
                                    <div className="flex items-center justify-between text-muted-foreground">
                                        <span className="flex items-center gap-1 truncate">
                                            <MapPin className="size-3.5 shrink-0" />
                                            {club.stadium_name ?? club.city}
                                        </span>
                                        <span className="flex items-center gap-1 shrink-0">
                                            <Users className="size-3.5" />
                                            {club.players_count ?? 0} players
                                        </span>
                                    </div>

                                    {club.statistic && (
                                        <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
                                            <div>
                                                <div className="font-bold tabular-nums">{club.statistic.avg_possession}%</div>
                                                <div className="text-muted-foreground">Possession</div>
                                            </div>
                                            <div>
                                                <div className="font-bold tabular-nums">{club.statistic.avg_xg}</div>
                                                <div className="text-muted-foreground">Avg xG</div>
                                            </div>
                                            <div>
                                                <div className="font-bold tabular-nums">{club.statistic.clean_sheets}</div>
                                                <div className="text-muted-foreground">Clean Sheets</div>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>
        </PortalLayout>
    );
}
