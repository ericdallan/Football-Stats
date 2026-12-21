import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';
import { type Article, type League, type PaginatedData } from '@/types/football';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface AdminArticlesProps {
    articles: PaginatedData<Article>;
    leagues: Pick<League, 'id' | 'name'>[];
}

const categories = ['Match Report', 'Analysis', 'Preview', 'League News', 'Transfer'];

export default function AdminArticles({ articles, leagues }: AdminArticlesProps) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Article | null>(null);

    const form = useForm({
        title: '',
        league_id: '' as string,
        category: 'Match Report',
        excerpt: '',
        content: '',
        is_published: true as boolean,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setOpen(true);
    };

    const openEdit = (article: Article) => {
        setEditing(article);
        form.setData({
            title: article.title,
            league_id: article.league_id ? String(article.league_id) : '',
            category: article.category,
            excerpt: article.excerpt,
            content: article.content,
            is_published: article.is_published,
        });
        setOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...form.data,
            league_id: form.data.league_id ? Number(form.data.league_id) : null,
        };

        if (editing) {
            router.put(`/admin/articles/${editing.id}`, payload, {
                onSuccess: () => setOpen(false),
            });
        } else {
            router.post('/admin/articles', payload, {
                onSuccess: () => {
                    form.reset();
                    setOpen(false);
                },
            });
        }
    };

    const handleDelete = (id: number) => {
        if (confirm('Delete this article?')) {
            router.delete(`/admin/articles/${id}`);
        }
    };

    return (
        <AdminLayout title="News Articles Management">
            <Head title="Manage Articles — Admin" />

            <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-base">Editorial Articles</CardTitle>
                        <CardDescription>Create, edit, and publish football news articles</CardDescription>
                    </div>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" onClick={openCreate}>
                                <Plus className="size-4" />
                                New Article
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>{editing ? 'Edit Article' : 'Create Article'}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-2">
                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                        id="title"
                                        required
                                        value={form.data.title}
                                        onChange={(e) => form.setData('title', e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Label>Category</Label>
                                        <Select
                                            value={form.data.category}
                                            onValueChange={(val) => form.setData('category', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {categories.map((cat) => (
                                                        <SelectItem key={cat} value={cat}>
                                                            {cat}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <Label>League (Optional)</Label>
                                        <Select
                                            value={form.data.league_id || 'none'}
                                            onValueChange={(val) => form.setData('league_id', val === 'none' ? '' : val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="General" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectItem value="none">General Football</SelectItem>
                                                    {leagues.map((l) => (
                                                        <SelectItem key={l.id} value={String(l.id)}>
                                                            {l.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="excerpt">Excerpt</Label>
                                    <Textarea
                                        id="excerpt"
                                        rows={2}
                                        required
                                        value={form.data.excerpt}
                                        onChange={(e) => form.setData('excerpt', e.target.value)}
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="content">Content</Label>
                                    <Textarea
                                        id="content"
                                        rows={6}
                                        required
                                        value={form.data.content}
                                        onChange={(e) => form.setData('content', e.target.value)}
                                    />
                                </div>

                                <div className="flex justify-end gap-2 pt-2">
                                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit">{editing ? 'Save Changes' : 'Publish Article'}</Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </CardHeader>

                <CardContent className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className="hidden sm:table-cell">League</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {articles.data.map((article) => (
                                <TableRow key={article.id}>
                                    <TableCell className="font-medium max-w-xs truncate">{article.title}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{article.category}</Badge>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell text-muted-foreground">
                                        {article.league?.name ?? 'General'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={article.is_published ? 'default' : 'secondary'}>
                                            {article.is_published ? 'Published' : 'Draft'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(article)}>
                                                <Pencil className="size-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(article.id)}>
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
