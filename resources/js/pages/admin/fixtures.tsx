import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AdminLayout from '@/layouts/admin-layout';
import { type Club, type Fixture, type League, type PaginatedData } from '@/types/football';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface AdminFixturesProps {
    fixtures: PaginatedData<Fixture>;
    leagues: League[];
    clubs: Pick<Club, 'id' | 'name' | 'short_name' | 'league_id'>[];
}

export default function AdminFixtures({ fixtures, leagues, clubs }: AdminFixturesProps) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Fixture | null>(null);

    const form = useForm({
        league_id: leagues[0] ? String(leagues[0].id) : '',
        home_club_id: '',
        away_club_id: '',
        season: '2026/27',
        matchday: '20',
        kickoff_at: new Date().toISOString().slice(0, 16),
        status: 'scheduled',
        minute: '',
        home_score: '',
        away_score: '',
        venue: '',
    });

    const filteredClubs = clubs.filter((c) => !form.data.league_id || String(c.league_id) === form.data.league_id);

    const openCreate = () => {
        setEditing(null);
        const defaultLeagueId = leagues[0] ? String(leagues[0].id) : '';
        const leagueClubs = clubs.filter((c) => String(c.league_id) === defaultLeagueId);
        form.setData({
            league_id: defaultLeagueId,
            home_club_id: leagueClubs[0] ? String(leagueClubs[0].id) : '',
            away_club_id: leagueClubs[1] ? String(leagueClubs[1].id) : '',
            season: '2026/27',
            matchday: '20',
            kickoff_at: new Date().toISOString().slice(0, 16),
            status: 'scheduled',
            minute: '',
            home_score: '',
            away_score: '',
            venue: '',
        });
        setOpen(true);
    };

    const openEdit = (f: Fixture) => {
        setEditing(f);
        form.setData({
            league_id: String(f.league_id),
            home_club_id: String(f.home_club_id),
            away_club_id: String(f.away_club_id),
            season: f.season,
            matchday: String(f.matchday),
            kickoff_at: f.kickoff_at.slice(0, 16),
            status: f.status,
            minute: f.minute !== null ? String(f.minute) : '',
            home_score: f.home_score !== null ? String(f.home_score) : '',
            away_score: f.away_score !== null ? String(f.away_score) : '',
            venue: f.venue ?? '',
        });
        setOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            league_id: Number(form.data.league_id),
            home_club_id: Number(form.data.home_club_id),
            away_club_id: Number(form.data.away_club_id),
            season: form.data.season,
            matchday: Number(form.data.matchday),
            kickoff_at: form.data.kickoff_at,
            status: form.data.status,
            minute: form.data.minute !== '' ? Number(form.data.minute) : null,
            home_score: form.data.home_score !== '' ? Number(form.data.home_score) : null,
            away_score: form.data.away_score !== '' ? Number(form.data.away_score) : null,
            venue: form.data.venue || null,
        };

        if (editing) {
            router.put(`/admin/fixtures/${editing.id}`, payload, {
                onSuccess: () => setOpen(false),
            });
        } else {
            router.post('/admin/fixtures', payload, {
                onSuccess: () => setOpen(false),
            });
        }
    };

    const handleDelete = (id: number) => {
        if (confirm('Delete this fixture?')) {
            router.delete(`/admin/fixtures/${id}`);
        }
    };

    return (
        <AdminLayout title="Matches & Historical Results Management">
            <Head title="Manage Matches — Admin" />

            <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-base">Fixtures &amp; Past Results</CardTitle>
                        <CardDescription>Schedule new matches, update live scores, or archive past results</CardDescription>
                    </div>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" onClick={openCreate}>
                                <Plus className="size-4" />
                                Add Fixture
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>{editing ? 'Update Fixture' : 'Create Fixture'}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-2">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Label>League</Label>
                                        <Select
                                            value={form.data.league_id}
                                            onValueChange={(val) => {
                                                const lc = clubs.filter((c) => String(c.league_id) === val);
                                                form.setData({
                                                    ...form.data,
                                                    league_id: val,
                                                    home_club_id: lc[0] ? String(lc[0].id) : '',
                                                    away_club_id: lc[1] ? String(lc[1].id) : '',
                                                });
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {leagues.map((l) => (
                                                        <SelectItem key={l.id} value={String(l.id)}>
                                                            {l.country?.flag_emoji} {l.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <Label>Status</Label>
                                        <Select value={form.data.status} onValueChange={(val) => form.setData('status', val)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectItem value="scheduled">Scheduled</SelectItem>
                                                    <SelectItem value="live">Live</SelectItem>
                                                    <SelectItem value="finished">Finished (Past Result)</SelectItem>
                                                    <SelectItem value="postponed">Postponed</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Label>Home Club</Label>
                                        <Select
                                            value={form.data.home_club_id}
                                            onValueChange={(val) => form.setData('home_club_id', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {filteredClubs.map((c) => (
                                                        <SelectItem key={c.id} value={String(c.id)}>
                                                            {c.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label>Away Club</Label>
                                        <Select
                                            value={form.data.away_club_id}
                                            onValueChange={(val) => form.setData('away_club_id', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {filteredClubs.map((c) => (
                                                        <SelectItem key={c.id} value={String(c.id)}>
                                                            {c.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="home_score">Home Score</Label>
                                        <Input
                                            id="home_score"
                                            type="number"
                                            min={0}
                                            value={form.data.home_score}
                                            onChange={(e) => form.setData('home_score', e.target.value)}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="away_score">Away Score</Label>
                                        <Input
                                            id="away_score"
                                            type="number"
                                            min={0}
                                            value={form.data.away_score}
                                            onChange={(e) => form.setData('away_score', e.target.value)}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="minute">Minute</Label>
                                        <Input
                                            id="minute"
                                            type="number"
                                            min={0}
                                            max={120}
                                            value={form.data.minute}
                                            onChange={(e) => form.setData('minute', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="season">Season</Label>
                                        <Input
                                            id="season"
                                            value={form.data.season}
                                            onChange={(e) => form.setData('season', e.target.value)}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="matchday">Matchday</Label>
                                        <Input
                                            id="matchday"
                                            type="number"
                                            value={form.data.matchday}
                                            onChange={(e) => form.setData('matchday', e.target.value)}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="kickoff_at">Kickoff</Label>
                                        <Input
                                            id="kickoff_at"
                                            type="datetime-local"
                                            value={form.data.kickoff_at}
                                            onChange={(e) => form.setData('kickoff_at', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-2">
                                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit">{editing ? 'Save Fixture' : 'Create Fixture'}</Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </CardHeader>

                <CardContent className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>League</TableHead>
                                <TableHead>Matchup</TableHead>
                                <TableHead className="text-center">Score</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="hidden sm:table-cell">Season</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {fixtures.data.map((f) => (
                                <TableRow key={f.id}>
                                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                        {f.league?.country?.flag_emoji} {f.league?.name}
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {f.home_club?.short_name} vs {f.away_club?.short_name}
                                    </TableCell>
                                    <TableCell className="text-center font-bold tabular-nums">
                                        {f.home_score !== null && f.away_score !== null ? `${f.home_score} - ${f.away_score}` : '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={f.status === 'live' ? 'destructive' : f.status === 'finished' ? 'secondary' : 'outline'}>
                                            {f.status === 'live' ? `LIVE ${f.minute ?? 0}'` : f.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">{f.season}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(f)}>
                                                <Pencil className="size-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(f.id)}>
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </AdminLayout>
    );
}
