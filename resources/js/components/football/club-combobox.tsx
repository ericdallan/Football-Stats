import { ClubLogo } from '@/components/football/entity-avatars';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { type Club } from '@/types/football';
import { Check, ChevronsUpDown, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface ClubComboboxProps {
    clubs: Pick<Club, 'id' | 'name' | 'short_name' | 'slug' | 'code' | 'logo_url' | 'primary_color' | 'league_id'>[];
    value: string;
    onChange: (slug: string) => void;
    placeholder?: string;
    allLabel?: string;
    className?: string;
}

export function ClubCombobox({
    clubs,
    value,
    onChange,
    placeholder = 'Select club...',
    allLabel = 'All Clubs',
    className,
}: ClubComboboxProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedClub = useMemo(() => clubs.find((c) => c.slug === value) ?? null, [clubs, value]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return clubs;
        return clubs.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                (c.short_name && c.short_name.toLowerCase().includes(q)) ||
                c.code.toLowerCase().includes(q),
        );
    }, [clubs, query]);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const handleSelect = (slug: string) => {
        onChange(slug);
        setOpen(false);
        setQuery('');
    };

    return (
        <div ref={containerRef} className={cn('relative w-full sm:w-56', className)}>
            <Button
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className="w-full justify-between font-normal px-3"
            >
                <span className="flex items-center gap-2 min-w-0 truncate">
                    {selectedClub ? (
                        <>
                            <ClubLogo club={selectedClub} size="xs" />
                            <span className="truncate">{selectedClub.name}</span>
                        </>
                    ) : (
                        <span className="text-muted-foreground truncate">{value === 'all' ? allLabel : placeholder}</span>
                    )}
                </span>
                <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
            </Button>

            {open && (
                <div className="absolute right-0 left-0 top-full mt-1.5 z-50 rounded-lg border border-border bg-popover text-popover-foreground shadow-lg overflow-hidden">
                    <div className="flex items-center border-b border-border px-2.5 py-2 gap-1.5">
                        <Search className="size-3.5 text-muted-foreground shrink-0" />
                        <Input
                            autoFocus
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search club..."
                            className="h-7 border-0 bg-transparent px-1 py-0 text-xs shadow-none focus-visible:ring-0"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                className="text-muted-foreground hover:text-foreground"
                                aria-label="Clear club search"
                            >
                                <X className="size-3.5" />
                            </button>
                        )}
                    </div>

                    <div className="max-h-64 overflow-y-auto p-1">
                        <button
                            type="button"
                            onClick={() => handleSelect('all')}
                            className={cn(
                                'flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs text-left transition-colors hover:bg-accent hover:text-accent-foreground',
                                value === 'all' && 'bg-accent font-medium',
                            )}
                        >
                            <span>{allLabel} ({clubs.length})</span>
                            {value === 'all' && <Check className="size-3.5" />}
                        </button>

                        {filtered.map((club) => (
                            <button
                                key={club.id}
                                type="button"
                                onClick={() => handleSelect(club.slug)}
                                className={cn(
                                    'flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs text-left transition-colors hover:bg-accent hover:text-accent-foreground',
                                    value === club.slug && 'bg-accent font-medium',
                                )}
                            >
                                <span className="flex items-center gap-2 min-w-0">
                                    <ClubLogo club={club} size="xs" />
                                    <span className="truncate">{club.name}</span>
                                </span>
                                {value === club.slug && <Check className="size-3.5 shrink-0" />}
                            </button>
                        ))}

                        {filtered.length === 0 && (
                            <div className="py-4 text-center text-xs text-muted-foreground">No clubs found.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
