import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AdminLayout from '@/layouts/admin-layout';
import { type SyncLog } from '@/types/football';
import { Head, router } from '@inertiajs/react';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface AdminDashboardProps {
    metrics: {
        countries: number;
        leagues: number;
        clubs: number;
        players: number;
        fixtures: number;
        live_fixtures: number;
        articles: number;
        users: number;
    };
    syncLogs: SyncLog[];
    providerConfig: {
        active_provider: string;
        api_key_configured: boolean;
        base_url: string;
    };
}

export default function AdminDashboard({ metrics, syncLogs, providerConfig }: AdminDashboardProps) {
    const [syncingType, setSyncingType] = useState<string | null>(null);

    const triggerSync = (type: 'full' | 'fixtures' | 'standings' | 'players') => {
        setSyncingType(type);
        router.post(
            '/admin/sync',
            { type },
            {
                preserveScroll: true,
                onFinish: () => setSyncingType(null),
            },
        );
    };

    const kpis = [
        { label: 'Countries & Leagues', value: `${metrics.countries} / ${metrics.leagues}` },
        { label: 'Clubs Tracked', value: metrics.clubs },
        { label: 'Player Profiles', value: metrics.players },
        { label: 'Matches (Live)', value: `${metrics.fixtures} (${metrics.live_fixtures})` },
        { label: 'News Articles', value: metrics.articles },
        { label: 'Registered Users', value: metrics.users },
    ];

    return (
        <AdminLayout title="Overview & Football Data Sync">
            <Head title="Admin Dashboard — Footballnesia" />

            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {kpis.map((kpi) => (
                    <Card key={kpi.label}>
                        <CardHeader className="p-4">
                            <CardDescription className="text-xs">{kpi.label}</CardDescription>
                            <CardTitle className="text-xl tabular-nums">{kpi.value}</CardTitle>
                        </CardHeader>
                    </Card>
                ))}
            </div>

            {/* Data Sync Center */}
            <Card>
                <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <CardTitle className="text-base">Football Data Sync Center</CardTitle>
                            <CardDescription>
                                Active provider:{' '}
                                <span className="font-mono font-medium text-foreground">{providerConfig.active_provider}</span>
                                {' '}· Endpoint: <span className="font-mono text-foreground">{providerConfig.base_url}</span>
                            </CardDescription>
                        </div>
                        <Badge variant={providerConfig.api_key_configured ? 'default' : 'secondary'}>
                            {providerConfig.active_provider === 'livescore'
                                ? 'GitHub livescoreFootball Connected'
                                : providerConfig.api_key_configured
                                  ? 'API Connected'
                                  : 'Local Seeded Mode'}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                    {(['full', 'fixtures', 'standings', 'players'] as const).map((type) => (
                        <Button
                            key={type}
                            variant={type === 'full' ? 'default' : 'outline'}
                            size="sm"
                            disabled={syncingType !== null}
                            onClick={() => triggerSync(type)}
                        >
                            <RefreshCw className={`size-4 ${syncingType === type ? 'animate-spin' : ''}`} />
                            Sync {type.charAt(0).toUpperCase() + type.slice(1)}
                        </Button>
                    ))}
                </CardContent>
            </Card>

            {/* Sync History Logs */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Recent Sync Activity</CardTitle>
                    <CardDescription>Audit trail of background and manual data fetches</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Provider</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-center">Records</TableHead>
                                <TableHead>Message</TableHead>
                                <TableHead className="text-right">Timestamp</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {syncLogs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell className="font-mono text-xs">{log.provider}</TableCell>
                                    <TableCell className="capitalize">{log.sync_type}</TableCell>
                                    <TableCell>
                                        <Badge variant={log.status === 'success' ? 'default' : log.status === 'failed' ? 'destructive' : 'secondary'}>
                                            {log.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-center tabular-nums">{log.records_synced}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground max-w-sm truncate">{log.message}</TableCell>
                                    <TableCell className="text-right text-xs text-muted-foreground whitespace-nowrap">
                                        {new Date(log.started_at).toLocaleString('en-GB')}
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
