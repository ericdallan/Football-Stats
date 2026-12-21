import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { type Club, type League, type Player } from '@/types/football';
import { Shield, Trophy, User } from 'lucide-react';
import { useState } from 'react';

type EntitySize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const sizeClasses: Record<EntitySize, string> = {
    xs: 'size-5 text-[10px]',
    sm: 'size-7 text-[11px]',
    md: 'size-10 text-xs',
    lg: 'size-14 text-base',
    xl: 'size-16 sm:size-20 text-xl',
};

export function LeagueLogo({
    league,
    size = 'sm',
    className,
}: {
    league?: Pick<League, 'name' | 'logo_url' | 'country'> | null;
    size?: EntitySize;
    className?: string;
}) {
    const [imgError, setImgError] = useState(false);

    if (league?.logo_url && !imgError) {
        return (
            <span
                className={cn(
                    'inline-flex shrink-0 items-center justify-center rounded-md bg-muted/60 border border-border p-0.5 overflow-hidden',
                    sizeClasses[size],
                    className,
                )}
            >
                <img
                    src={league.logo_url}
                    alt={league.name}
                    className="size-full object-contain"
                    loading="lazy"
                    onError={() => setImgError(true)}
                />
            </span>
        );
    }

    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-md bg-muted border border-border text-muted-foreground',
                sizeClasses[size],
                className,
            )}
            title={league?.name}
        >
            {league?.country?.flag_emoji ? (
                <span className="leading-none">{league.country.flag_emoji}</span>
            ) : (
                <Trophy className="size-3.5" />
            )}
        </span>
    );
}

export function ClubLogo({
    club,
    size = 'sm',
    className,
}: {
    club?: Pick<Club, 'name' | 'code' | 'logo_url' | 'primary_color'> | null;
    size?: EntitySize;
    className?: string;
}) {
    const [imgError, setImgError] = useState(false);

    if (club?.logo_url && !imgError) {
        return (
            <span
                className={cn(
                    'inline-flex shrink-0 items-center justify-center rounded-lg bg-muted/40 border border-border p-0.5 overflow-hidden',
                    sizeClasses[size],
                    className,
                )}
            >
                <img
                    src={club.logo_url}
                    alt={club.name}
                    className="size-full object-contain"
                    loading="lazy"
                    onError={() => setImgError(true)}
                />
            </span>
        );
    }

    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-lg font-bold text-white shadow-xs',
                sizeClasses[size],
                className,
            )}
            style={{ backgroundColor: club?.primary_color ?? '#334155' }}
            title={club?.name}
        >
            {club?.code ? club.code.slice(0, 3) : <Shield className="size-3.5" />}
        </span>
    );
}

export function PlayerAvatar({
    player,
    name,
    photoUrl,
    jerseyNumber,
    accentColor,
    size = 'md',
    className,
}: {
    player?: Pick<Player, 'name' | 'photo_url' | 'jersey_number' | 'club'> | null;
    name?: string;
    photoUrl?: string | null;
    jerseyNumber?: number;
    accentColor?: string | null;
    size?: EntitySize;
    className?: string;
}) {
    const resolvedName = player?.name ?? name ?? 'Player';
    const resolvedPhoto = player?.photo_url ?? photoUrl ?? undefined;
    const resolvedColor = player?.club?.primary_color ?? accentColor ?? undefined;
    const initials = resolvedName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase())
        .join('');

    return (
        <Avatar className={cn('shrink-0 border border-border bg-muted', sizeClasses[size], className)}>
            {resolvedPhoto && <AvatarImage src={resolvedPhoto} alt={resolvedName} className="object-cover object-top" />}
            <AvatarFallback
                className="font-semibold text-white"
                style={{ backgroundColor: resolvedColor ?? '#334155' }}
            >
                {initials || (jerseyNumber ? `#${jerseyNumber}` : <User className="size-3.5" />)}
            </AvatarFallback>
        </Avatar>
    );
}
