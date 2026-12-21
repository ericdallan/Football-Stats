import { FixtureCard } from '@/components/football/fixture-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import PortalLayout from '@/layouts/portal-layout';
import { type Country, type Fixture, type League, type PaginatedData } from '@/types/football';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';

interface MatchesIndexProps {
    fixtures: PaginatedData<Fixture>;
    countries: Country[];
    leagues: League[];
    availableWeeks: number[];
    seasons: string[];
    filters: {
        status: string;
        country: string;
        league: string;
        week: string;
        season: string;
        search: string;
    };
}

export default function MatchesIndex({
    fixtures,
    countries,
    leagues,
    availableWeeks,
    seasons,
    filters,
}: MatchesIndexProps) {
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (patch: Partial<MatchesIndexProps['filters']>) => {
        const next = { ...filters, search, ...patch };
        if (patch.league !== undefined && patch.league !== filters.league) {
            next.week = 'all';
        }
        router.get('/matches', next, { preserveState: true, replace: true });
    };

    const currentWeekIdx = filters.week !== 'all' ? availableWeeks.indexOf(Number(filters.week)) : -1;

    return (
        <PortalLayout>
            <Head title="Matches & Past Results — Footballnesia" />

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">Matches &amp; Historical Results</h1>
                    <p className="text-sm text-muted-foreground">
                        Browse matches week by week (Week 1 to last week), live scores, upcoming fixtures, and archived past results.
                    </p>
                </div>

                {/* Filter Bar */}
                <Card>
                    <CardContent className="p-4 flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <ToggleGroup
                                type="single"
                                value={filters.status}
                                onValueChange={(val) => val && applyFilters({ status: val })}
                                variant="outline"
                            >
                                <ToggleGroupItem value="all">All</ToggleGroupItem>
                                <ToggleGroupItem value="live">Live</ToggleGroupItem>
                                <ToggleGroupItem value="scheduled">Upcoming</ToggleGroupItem>
                                <ToggleGroupItem value="finished">Past Results</ToggleGroupItem>
                            </ToggleGroup>

                            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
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

                                {/* Week / Matchday Selector */}
                                <div className="flex items-center gap-1 w-full sm:w-auto">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        disabled={currentWeekIdx <= 0}
                                        onClick={() =>
                                            currentWeekIdx > 0 &&
                                            applyFilters({ week: String(availableWeeks[currentWeekIdx - 1]) })
                                        }
                                        aria-label="Previous week"
                                    >
                                        <ChevronLeft className="size-4" />
                                    </Button>

                                    <Select value={filters.week} onValueChange={(val) => applyFilters({ week: val })}>
                                        <SelectTrigger className="flex-1 sm:w-36">
                                            <SelectValue placeholder="All Weeks" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="all">All Weeks</SelectItem>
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
                                            availableWeeks.length === 0 ||
                                            (currentWeekIdx !== -1 && currentWeekIdx >= availableWeeks.length - 1)
                                        }
                                        onClick={() => {
                                            const nextWeek =
                                                currentWeekIdx === -1
                                                    ? availableWeeks[0]
                                                    : availableWeeks[currentWeekIdx + 1];
                                            if (nextWeek !== undefined) {
                                                applyFilters({ week: String(nextWeek) });
                                            }
                                        }}
                                        aria-label="Next week"
                                    >
                                        <ChevronRight className="size-4" />
                                    </Button>
                                </div>

                                <Select value={filters.country} onValueChange={(val) => applyFilters({ country: val })}>
                                    <SelectTrigger className="w-full sm:w-40">
                                        <SelectValue placeholder="All Countries" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="all">All Countries</SelectItem>
                                            {countries.map((c) => (
                                                <SelectItem key={c.code} value={c.code}>
                                                    {c.flag_emoji} {c.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>

                                {seasons.length > 1 && (
                                    <Select value={filters.season} onValueChange={(val) => applyFilters({ season: val })}>
                                        <SelectTrigger className="w-full sm:w-32">
                                            <SelectValue placeholder="All Seasons" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="all">All Seasons</SelectItem>
                                                {seasons.map((s) => (
                                                    <SelectItem key={s} value={s}>
                                                        {s}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                )}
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
                                    placeholder="Search club or league..."
                                    className="pl-9"
                                />
                            </div>
                            <Button type="submit" variant="secondary">
                                Filter
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Fixtures Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {fixtures.data.map((fixture) => (
                        <FixtureCard key={fixture.id} fixture={fixture} />
                    ))}
                </div>

                {fixtures.data.length === 0 && (
                    <Card>
                        <CardContent className="py-12 text-center text-sm text-muted-foreground">
                            No fixtures matched your filters. Try resetting league, week, or status filters.
                        </CardContent>
                    </Card>
                )}

                {/* Pagination */}
                {fixtures.last_page > 1 && (
                    <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-muted-foreground">
                            Page {fixtures.current_page} of {fixtures.last_page} ({fixtures.total} total)
                        </span>
                        <div className="flex gap-2">
                            {fixtures.prev_page_url && (
                                <Button asChild variant="outline" size="sm">
                                    <Link href={fixtures.prev_page_url}>Previous</Link>
                                </Button>
                            )}
                            {fixtures.next_page_url && (
                                <Button asChild variant="outline" size="sm">
                                    <Link href={fixtures.next_page_url}>Next</Link>
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </PortalLayout>
    );
}
