import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PortalLayout from '@/layouts/portal-layout';
import { type Article } from '@/types/football';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

interface NewsShowProps {
    article: Article;
    related: Article[];
}

export default function NewsShow({ article, related }: NewsShowProps) {
    return (
        <PortalLayout>
            <Head title={`${article.title} — Footballnesia`} />

            <div className="flex flex-col gap-6 max-w-4xl mx-auto">
                <div>
                    <Button asChild variant="ghost" size="sm">
                        <Link href="/news">
                            <ArrowLeft className="size-4" />
                            Back to News
                        </Link>
                    </Button>
                </div>

                <article className="rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge>{article.category}</Badge>
                        {article.league && <Badge variant="outline">{article.league.name}</Badge>}
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{article.title}</h1>
                    <div className="text-xs text-muted-foreground border-b border-border pb-4">
                        By <span className="font-medium text-foreground">{article.author?.name}</span>
                        {article.published_at && (
                            <>
                                {' '}
                                ·{' '}
                                {new Date(article.published_at).toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </>
                        )}
                    </div>
                    <p className="text-base font-medium text-muted-foreground">{article.excerpt}</p>
                    <div className="flex flex-col gap-4 text-sm sm:text-base leading-relaxed">
                        {article.content.split('\n\n').map((para, idx) => (
                            <p key={idx}>{para}</p>
                        ))}
                    </div>
                </article>

                {related.length > 0 && (
                    <section className="flex flex-col gap-3">
                        <h2 className="text-lg font-semibold">More Football News</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {related.map((item) => (
                                <Link key={item.id} href={`/news/${item.slug}`} className="group">
                                    <Card className="h-full hover:border-primary/50 transition-colors">
                                        <CardHeader className="pb-2">
                                            <Badge variant="outline" className="w-fit mb-1">
                                                {item.category}
                                            </Badge>
                                            <CardTitle className="text-sm leading-snug group-hover:text-primary">
                                                {item.title}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="text-xs text-muted-foreground line-clamp-2">
                                            {item.excerpt}
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PortalLayout>
    );
}
