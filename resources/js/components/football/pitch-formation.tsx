import { ClubLogo, PlayerAvatar } from '@/components/football/entity-avatars';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { type Club, type LineupPlayer, type TeamLineup } from '@/types/football';
import { Link } from '@inertiajs/react';

function parseFormationRows(formation: string | null, starters: LineupPlayer[]): LineupPlayer[][] {
    if (starters.length === 0) return [];

    // Parse strings like "4-2-3-1" or "4-3-3" -> [1, 4, 2, 3, 1]
    const counts = (formation ?? '')
        .split('-')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => !Number.isNaN(n) && n > 0);

    const rowCounts = counts.length >= 2 && counts.reduce((a, b) => a + b, 0) === starters.length - 1
        ? [1, ...counts]
        : [1, 4, 3, 3];

    const rows: LineupPlayer[][] = [];
    let cursor = 0;

    for (const count of rowCounts) {
        if (cursor >= starters.length) break;
        rows.push(starters.slice(cursor, cursor + count));
        cursor += count;
    }

    if (cursor < starters.length) {
        rows.push(starters.slice(cursor));
    }

    return rows;
}

export function PitchFormation({
    club,
    lineup,
}: {
    club?: Club | null;
    lineup: TeamLineup;
}) {
    const rows = parseFormationRows(lineup.formation, lineup.starters);
    const accent = club?.primary_color ?? '#16a34a';

    return (
        <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                    <ClubLogo club={club} size="sm" />
                    <div className="min-w-0">
                        <CardTitle className="text-base truncate">{club?.name ?? 'Team'} XI</CardTitle>
                        <CardDescription>Click any player to open their profile</CardDescription>
                    </div>
                </div>
                {lineup.formation && (
                    <Badge variant="secondary" className="font-mono text-xs shrink-0">
                        {lineup.formation}
                    </Badge>
                )}
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
                {/* Visual Soccer Pitch */}
                <div className="relative rounded-xl border border-emerald-700/40 bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-900 p-4 sm:p-5 text-white overflow-hidden">
                    {/* Pitch Markings */}
                    <div className="pointer-events-none absolute inset-3 rounded-lg border border-white/20" />
                    <div className="pointer-events-none absolute left-3 right-3 top-1/2 h-px bg-white/20" />
                    <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-16 rounded-full border border-white/20" />

                    {/* Formation Rows (GK at top, Attack at bottom) */}
                    <div className="relative z-10 flex flex-col justify-between gap-4 min-h-[320px] py-1">
                        {rows.map((row, rIdx) => (
                            <div key={rIdx} className="flex items-center justify-around gap-1.5">
                                {row.map((player, pIdx) => {
                                    const content = (
                                        <div className="flex flex-col items-center gap-1 group max-w-[74px]">
                                            <div className="relative">
                                                <PlayerAvatar
                                                    name={player.name}
                                                    photoUrl={player.photo_url}
                                                    accentColor={accent}
                                                    size="sm"
                                                    className="border-2 border-white/80 shadow-md transition-transform group-hover:scale-110"
                                                />
                                                {player.jersey && (
                                                    <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-slate-950 text-[9px] font-bold text-white border border-white/40 tabular-nums">
                                                        {player.jersey}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-white truncate max-w-full leading-tight group-hover:bg-primary">
                                                {player.short_name}
                                            </span>
                                        </div>
                                    );

                                    return player.slug ? (
                                        <Link key={pIdx} href={`/players/${player.slug}`}>
                                            {content}
                                        </Link>
                                    ) : (
                                        <div key={pIdx}>{content}</div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Substitutes */}
                {lineup.subs.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <div className="text-xs font-semibold text-muted-foreground">Substitutes ({lineup.subs.length})</div>
                        <div className="flex flex-wrap gap-1.5">
                            {lineup.subs.map((sub, idx) => {
                                const badge = (
                                    <Badge
                                        variant={sub.subbed_in ? 'default' : 'outline'}
                                        className="gap-1.5 py-1 px-2 text-xs font-normal hover:border-primary"
                                    >
                                        <span className="font-mono text-[10px] opacity-75">#{sub.jersey || '—'}</span>
                                        <span>{sub.short_name}</span>
                                    </Badge>
                                );
                                return sub.slug ? (
                                    <Link key={idx} href={`/players/${sub.slug}`}>
                                        {badge}
                                    </Link>
                                ) : (
                                    <span key={idx}>{badge}</span>
                                );
                            })}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export function MiniFormationPitch({ formation }: { formation: string }) {
    const counts = formation
        .split('-')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => !Number.isNaN(n) && n > 0);
    const rows = counts.length >= 2 ? [1, ...counts] : [1, 4, 3, 3];

    return (
        <div className="relative rounded-lg border border-emerald-700/40 bg-gradient-to-b from-emerald-900 to-emerald-800 p-2.5 w-28 h-36 flex flex-col justify-between shrink-0">
            <div className="pointer-events-none absolute inset-1.5 rounded border border-white/20" />
            <div className="pointer-events-none absolute left-1.5 right-1.5 top-1/2 h-px bg-white/20" />
            {rows.map((count, rIdx) => (
                <div key={rIdx} className="relative z-10 flex items-center justify-around">
                    {Array.from({ length: count }).map((_, dIdx) => (
                        <span
                            key={dIdx}
                            className="size-2.5 rounded-full bg-white shadow-xs border border-emerald-950/40"
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}
