'use client';

import { useEffect, useState } from 'react';
import { Trash2, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AdminManage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const fetchPosts = async () => {
        try {
            const res = await fetch('/api/posts');
            if (res.ok) {
                const data = await res.json();
                setPosts(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Möchten Sie diesen Beitrag wirklich unwiderruflich löschen?')) return;

        setDeletingId(id);
        try {
            const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setPosts(posts.filter(p => p.id !== id));
            } else {
                const errorData = await res.json();
                alert(`Fehler: ${errorData.error || 'Serverfehler'}`);
            }
        } catch (err) {
            alert('Network/Server Fehler beim Löschen');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0c] text-white p-6 md:p-12">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="p-2 hover:bg-white/5 rounded-full transition-colors">
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="text-3xl font-bold italic">Beiträge <span className="text-gold-400">verwalten</span></h1>
                    </div>
                    <Link href="/admin/new" className="bg-gold-500 text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-gold-400 transition-colors">
                        + Neuer Beitrag
                    </Link>
                </div>

                {loading ? (
                    <div className="flex justify-center p-20">
                        <Loader2 className="animate-spin text-gold-500" size={40} />
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {posts.length === 0 ? (
                            <div className="glass-panel p-20 text-center text-gray-500 border border-dashed border-white/10">
                                Keine Beiträge gefunden.
                            </div>
                        ) : (
                            posts.map((post) => (
                                <div key={post.id} className="glass-panel p-5 rounded-2xl flex justify-between items-center group hover:border-white/20 transition-all">
                                    <div className="space-y-1">
                                        <h3 className="font-semibold text-lg line-clamp-1 mb-1">{post.title}</h3>
                                        <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[10px] sm:text-xs text-gray-500">
                                            <span className="bg-white/5 px-2 py-0.5 rounded text-gold-400 uppercase tracking-tighter font-bold">{post.category}</span>
                                            <span>{new Date(post.createdAt).toLocaleDateString('de-DE')}</span>
                                            <span className="hidden sm:inline italic opacity-50">slug: {post.slug}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleDelete(post.id)}
                                        disabled={deletingId === post.id}
                                        className="p-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all active:scale-90"
                                    >
                                        {deletingId === post.id ? <Loader2 className="animate-spin" size={20} /> : <Trash2 size={20} />}
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
