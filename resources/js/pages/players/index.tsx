import { ClubCombobox } from '@/components/football/club-combobox';
import { ClubLogo, PlayerAvatar } from '@/components/football/entity-avatars';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import PortalLayout from '@/layouts/portal-layout';
import { type Club, type League, type PaginatedData, type Player, formatMarketValue } from '@/types/football';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';

interface PlayersIndexProps {
    players: PaginatedData<Player>;
    leagues: League[];
    clubs: Pick<Club, 'id' | 'name' | 'short_name' | 'slug' | 'code' | 'logo_url' | 'primary_color' | 'league_id'>[];
    filters: {
        position: string;
        league: string;
        club: string;
        search: string;
    };
}

export default function PlayersIndex({ players, leagues, clubs, filters }: PlayersIndexProps) {
    const [search, setSearch] = useState(filters.search);

    const selectedLeague = useMemo(
        () => leagues.find((l) => l.slug === filters.league) ?? null,
        [leagues, filters.league],
    );

    const availableClubs = useMemo(() => {
        if (!selectedLeague) return clubs;
        return clubs.filter((c) => c.league_id === selectedLeague.id);
    }, [clubs, selectedLeague]);

    const applyFilters = (patch: Partial<PlayersIndexProps['filters']>) => {
        const next = { ...filters, search, ...patch };
        // Reset club selection when switching league so it stays valid for the selected league
        if (patch.league !== undefined && patch.league !== filters.league) {
            next.club = 'all';
        }
        router.get('/players', next, { preserveState: true, replace: true });
    };

    return (
        <PortalLayout>
            <Head title="Player Profiles & Statistics — Footballnesia" />

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">Player Profiles &amp; Statistics</h1>
                    <p className="text-sm text-muted-foreground">
                        Search players across clubs and leagues to inspect biographical data, season ratings, and performance metrics.
                    </p>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="p-4 flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <ToggleGroup
                                type="single"
                                value={filters.position}
                                onValueChange={(val) => val && applyFilters({ position: val })}
                                variant="outline"
                            >
                                <ToggleGroupItem value="all">All</ToggleGroupItem>
                                <ToggleGroupItem value="FW">FW</ToggleGroupItem>
                                <ToggleGroupItem value="MF">MF</ToggleGroupItem>
                                <ToggleGroupItem value="DF">DF</ToggleGroupItem>
                                <ToggleGroupItem value="GK">GK</ToggleGroupItem>
                            </ToggleGroup>

                            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                                <Select value={filters.league} onValueChange={(val) => applyFilters({ league: val })}>
                                    <SelectTrigger className="w-full sm:w-44">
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

                                <ClubCombobox
                                    clubs={availableClubs}
                                    value={filters.club}
                                    onChange={(val) => applyFilters({ club: val })}
                                    allLabel={selectedLeague ? `All ${selectedLeague.name} Clubs` : 'All Clubs'}
                                />
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilters({ search });
                            }}
                            className="flex gap-2"
                        >
                            <div className="relative flex-1">
                                <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search player name, nationality, or club..."
                                    className="pl-9"
                                />
                            </div>
                            <Button type="submit" variant="secondary">
                                Search
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Player Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {players.data.map((player) => (
                        <Link key={player.id} href={`/players/${player.slug}`} className="group">
                            <Card className="h-full transition-colors hover:border-primary/50">
                                <CardContent className="p-4 flex flex-col gap-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <PlayerAvatar player={player} size="md" />
                                            <div className="min-w-0">
                                                <div className="text-sm font-bold truncate group-hover:text-primary transition-colors">
                                                    {player.name}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate">
                                                    <ClubLogo club={player.club} size="xs" />
                                                    <span className="truncate">
                                                        {player.club?.short_name ?? player.club?.name} · #{player.jersey_number}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <Badge variant="secondary" className="tabular-nums font-bold shrink-0">
                                            {player.current_statistic && player.current_statistic.rating > 0
                                                ? player.current_statistic.rating.toFixed(2)
                                                : '—'}
                                        </Badge>
                                    </div>

                                    <div className="flex items-center justify-between text-xs">
                                        <Badge variant="outline">{player.detailed_position ?? player.position}</Badge>
                                        <span className="text-muted-foreground tabular-nums">
                                            {player.market_value_eur
                                                ? formatMarketValue(player.market_value_eur)
                                                : `${player.nationality} · ${player.age}y`}
                                        </span>
                                    </div>

                                    {player.current_statistic && (
                                        <div className="grid grid-cols-4 gap-2 border-t border-border pt-2.5 text-center text-xs">
                                            <div>
                                                <div className="font-bold tabular-nums">{player.current_statistic.appearances}</div>
                                                <div className="text-muted-foreground">Apps</div>
                                            </div>
                                            <div>
                                                <div className="font-bold tabular-nums">{player.current_statistic.goals}</div>
                                                <div className="text-muted-foreground">Goals</div>
                                            </div>
                                            <div>
                                                <div className="font-bold tabular-nums">{player.current_statistic.assists}</div>
                                                <div className="text-muted-foreground">Assists</div>
                                            </div>
                                            <div>
                                                <div className="font-bold tabular-nums">{player.current_statistic.shots_total}</div>
                                                <div className="text-muted-foreground">Shots</div>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                {players.last_page > 1 && (
                    <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-muted-foreground">
                            Page {players.current_page} of {players.last_page} ({players.total} players)
                        </span>
                        <div className="flex gap-2">
                            {players.prev_page_url && (
                                <Button asChild variant="outline" size="sm">
                                    <Link href={players.prev_page_url}>Previous</Link>
                                </Button>
                            )}
                            {players.next_page_url && (
                                <Button asChild variant="outline" size="sm">
                                    <Link href={players.next_page_url}>Next</Link>
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}
