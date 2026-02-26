import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const posts = await prisma.post.findMany({
            orderBy: { createdAt: 'desc' },
            where: { published: true }
        });
        return NextResponse.json(posts);
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Beiträge konnten nicht geladen werden' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, content, excerpt, category, slug } = body;

        if (!title || !content || !slug) {
            return NextResponse.json({ error: 'Pflichtfelder fehlen' }, { status: 400 });
        }

        const post = await prisma.post.create({
            data: {
                title,
                content,
                excerpt: excerpt || '',
                category: category || 'Marktbericht',
                slug: slug || title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
            }
        });

        console.log('Successfully created post:', post.id);
        return NextResponse.json(post);
    } catch (err: any) {
        console.error('CRITICAL API ERROR [/api/posts]:', err);
        if (err.code === 'P2002') {
            return NextResponse.json({ error: 'Ein Beitrag mit diesem Titel existiert bereits' }, { status: 400 });
        }
        return NextResponse.json({
            error: 'Interner Serverfehler',
            details: err.message,
            stack: err.stack
        }, { status: 500 });
    }
}
