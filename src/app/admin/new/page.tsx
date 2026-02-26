'use client';

import React, { useState } from 'react';
import { Save, Image, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NewPostPage() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [category, setCategory] = useState('Marktbericht');
    const [isSaving, setIsSaving] = useState(false);
    const router = useRouter();

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !content) return alert('Bitte Titel und Inhalt ausfüllen.');

        setIsSaving(true);
        try {
            const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
            const res = await fetch('/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content, excerpt, category, slug }),
            });

            if (res.ok) {
                alert('Beitrag erfolgreich gespeichert!');
                router.push('/');
            } else {
                const err = await res.json();
                alert('Fehler: ' + err.error);
            }
        } catch (err) {
            console.error(err);
            alert('Speichervorgang fehlgeschlagen.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f1115] text-[#f3f4f6] p-4 sm:p-12 font-sans">
            <div className="max-w-4xl mx-auto">
                <header className="flex justify-between items-center mb-10">
                    <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft size={18} /> Zurück zur Startseite
                    </Link>
                    <div className="flex gap-4">
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 bg-gold-500 hover:bg-gold-600 disabled:opacity-50 text-black px-6 py-2.5 rounded-full font-bold transition-all shadow-lg shadow-gold-900/10"
                        >
                            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                            Veröffentlichen
                        </button>
                    </div>
                </header>

                <form onSubmit={handleSave} className="space-y-8 glass-panel p-8 sm:p-10 rounded-3xl border border-white/5">
                    <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="text-gold-400" size={20} />
                        <h1 className="text-2xl font-bold font-serif italic text-gradient-gold">Neuen Beitrag verfassen</h1>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest pl-1">Haupttitel</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="z.B. Goldpreis auf neuem Allzeithoch..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-xl font-bold focus:border-gold-500/50 outline-none transition-all placeholder:text-gray-700"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest pl-1">Kategorie</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-gold-500/50"
                            >
                                <option className="bg-[#1a1d24]" value="Marktbericht">Marktbericht</option>
                                <option className="bg-[#1a1d24]" value="Analyse">Analyse</option>
                                <option className="bg-[#1a1d24]" value="Eilmeldung">Eilmeldung</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest pl-1">Zusammenfassung (Short Excerpt)</label>
                            <input
                                type="text"
                                value={excerpt}
                                onChange={(e) => setExcerpt(e.target.value)}
                                placeholder="Kurzer Einleitungssatz cho SEO..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-gold-500/50"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest pl-1">Inhalt (Content)</label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Schreiben Sie hier Ihre Analyse..."
                            rows={15}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-gold-500/50 transition-all font-sans text-lg line-height-loose"
                            required
                        />
                    </div>
                </form>
            </div>
        </div>
    );
}
