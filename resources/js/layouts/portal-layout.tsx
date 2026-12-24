import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { BarChart3, CalendarDays, ExternalLink, Home, LayoutDashboard, Menu, Newspaper, Shield, Trophy, Users } from 'lucide-react';
import { type PropsWithChildren, useState } from 'react';

interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: string;
    is_admin: boolean;
    is_editor: boolean;
}

interface SharedProps {
    auth: { user: AuthUser | null };
    flash?: { success?: string | null; error?: string | null };
    [key: string]: unknown;
}

const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Matches', href: '/matches', icon: CalendarDays },
    { label: 'Leagues', href: '/leagues', icon: Trophy },
    { label: 'Statistics', href: '/statistics', icon: BarChart3 },
    { label: 'Clubs', href: '/clubs', icon: Shield },
    { label: 'Players', href: '/players', icon: Users },
    { label: 'News', href: '/news', icon: Newspaper },
];

export default function PortalLayout({ children }: PropsWithChildren) {
    const { url, props } = usePage<SharedProps>();
    const user = props.auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);

    const isActive = (href: string) => {
        if (href === '/') return url === '/';
        return url.startsWith(href);
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            {/* Sticky Top Header */}
            <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
                    {/* Brand */}
                    <Link href="/" className="flex items-center gap-2.5 shrink-0">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
                            FN
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold tracking-tight leading-none">Footballnesia</span>
                            <span className="text-xs text-muted-foreground hidden sm:inline">Global Stats &amp; Matches</span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                        active
                                            ? 'bg-primary text-primary-foreground'
                                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                                    )}
                                >
                                    <Icon className="size-4" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2">
                        <AppearanceToggleDropdown />

                        {user ? (
                            <>
                                {user.is_editor && (
                                    <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
                                        <Link href="/admin">
                                            <LayoutDashboard className="size-4" />
                                            Admin
                                        </Link>
                                    </Button>
                                )}
                                <Button asChild size="sm" variant="ghost" className="hidden sm:inline-flex">
                                    <Link href="/settings/profile">{user.name}</Link>
                                </Button>
                            </>
                        ) : (
                            <Button asChild size="sm" className="hidden sm:inline-flex">
                                <Link href="/login">Sign In</Link>
                            </Button>
                        )}

                        {/* Mobile Menu Drawer */}
                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild>
                                <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
                                    <Menu className="size-4" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-72">
                                <SheetHeader>
                                    <SheetTitle>Footballnesia</SheetTitle>
                                </SheetHeader>
                                <div className="mt-6 flex flex-col gap-1.5">
                                    {navItems.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() => setMobileOpen(false)}
                                                className={cn(
                                                    'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                                                    isActive(item.href)
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                                                )}
                                            >
                                                <Icon className="size-4" />
                                                {item.label}
                                            </Link>
                                        );
                                    })}
                                    <Separator className="my-3" />
                                    {user ? (
                                        <>
                                            {user.is_editor && (
                                                <Button asChild variant="outline" className="justify-start">
                                                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                                                        <LayoutDashboard className="size-4" />
                                                        Admin Panel
                                                    </Link>
                                                </Button>
                                            )}
                                            <Button asChild variant="ghost" className="justify-start">
                                                <Link href="/settings/profile" onClick={() => setMobileOpen(false)}>
                                                    Profile ({user.name})
                                                </Link>
                                            </Button>
                                        </>
                                    ) : (
                                        <Button asChild>
                                            <Link href="/login" onClick={() => setMobileOpen(false)}>
                                                Sign In
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 pb-24 md:pb-10">
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-border bg-card pb-16 md:pb-0">
                <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-5 text-xs text-muted-foreground">
                    <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
                        <span>
                            © {new Date().getFullYear()} Footballnesia ·{' '}
                            <span className="font-medium text-foreground">Dev by Subagja Eric Dallan</span>
                        </span>
                        <Button asChild size="sm" variant="outline" className="h-7 gap-1.5 px-2.5 text-xs">
                            <a href="https://ericdallan.github.io/" target="_blank" rel="noopener noreferrer">
                                View Portfolio &amp; CV
                                <ExternalLink className="size-3.5" />
                            </a>
                        </Button>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/matches" className="hover:text-foreground">Matches</Link>
                        <Link href="/leagues" className="hover:text-foreground">Standings</Link>
                        <Link href="/statistics" className="hover:text-foreground">Statistics</Link>
                        <Link href="/players" className="hover:text-foreground">Players</Link>
                        <Link href="/news" className="hover:text-foreground">News</Link>
                    </div>
                </div>
            </footer>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur md:hidden">
                <div className="grid grid-cols-5 h-14">
                    {navItems.slice(0, 5).map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium',
                                    active ? 'text-primary' : 'text-muted-foreground',
                                )}
                            >
                                <Icon className="size-4" />
                                <span className="truncate">{item.label.split(' ')[0]}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}
