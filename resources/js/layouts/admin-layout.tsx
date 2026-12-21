import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, CheckCircle2, LayoutDashboard, LogOut, Menu, Newspaper, RefreshCw } from 'lucide-react';
import { type PropsWithChildren, useState } from 'react';

interface SharedProps {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            role: string;
        };
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

const adminNav = [
    { label: 'Overview & Sync', href: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Matches & Results', href: '/admin/fixtures', icon: CalendarDays, exact: false },
    { label: 'News Articles', href: '/admin/articles', icon: Newspaper, exact: false },
];

export default function AdminLayout({ children, title }: PropsWithChildren<{ title?: string }>) {
    const { url, props } = usePage<SharedProps>();
    const [mobileOpen, setMobileOpen] = useState(false);

    const isActive = (href: string, exact: boolean) => (exact ? url === href : url.startsWith(href));

    const SidebarNav = ({ onNavigate }: { onNavigate?: () => void }) => (
        <div className="flex flex-col gap-1">
            {adminNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={cn(
                            'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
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
            <Separator className="my-3" />
            <Link
                href="/"
                onClick={onNavigate}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
                <ArrowLeft className="size-4" />
                Back to Public Site
            </Link>
            <button
                type="button"
                onClick={() => router.post('/logout')}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground text-left"
            >
                <LogOut className="size-4" />
                Sign Out
            </button>
        </div>
    );

    return (
        <div className="min-h-screen bg-background text-foreground flex">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border bg-card p-4">
                <div className="flex items-center gap-2.5 px-2 pb-4">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs">
                        FN
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-bold leading-none">Footballnesia</span>
                        <span className="text-xs text-muted-foreground">Admin Panel</span>
                    </div>
                </div>
                <Separator className="mb-4" />
                <div className="flex-1">
                    <SidebarNav />
                </div>
                <div className="mt-4 rounded-lg border border-border bg-background p-3 text-xs">
                    <div className="font-medium truncate">{props.auth.user.name}</div>
                    <div className="text-muted-foreground capitalize">{props.auth.user.role}</div>
                </div>
            </aside>

            {/* Main Area */}
            <div className="flex flex-1 flex-col min-w-0">
                <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 sm:px-6 backdrop-blur">
                    <div className="flex items-center gap-3 min-w-0">
                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild>
                                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open admin menu">
                                    <Menu className="size-4" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-64">
                                <SheetHeader>
                                    <SheetTitle>Footballnesia Admin</SheetTitle>
                                </SheetHeader>
                                <div className="mt-6">
                                    <SidebarNav onNavigate={() => setMobileOpen(false)} />
                                </div>
                            </SheetContent>
                        </Sheet>
                        <h1 className="text-base font-semibold truncate">{title ?? 'Admin Panel'}</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => router.post('/admin/sync', { type: 'full' })}
                        >
                            <RefreshCw className="size-4" />
                            <span className="hidden sm:inline">Quick Sync</span>
                        </Button>
                        <AppearanceToggleDropdown />
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto flex flex-col gap-6">
                    {props.flash?.success && (
                        <Alert>
                            <CheckCircle2 className="size-4" />
                            <AlertDescription>{props.flash.success}</AlertDescription>
                        </Alert>
                    )}
                    {props.flash?.error && (
                        <Alert variant="destructive">
                            <AlertDescription>{props.flash.error}</AlertDescription>
                        </Alert>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
