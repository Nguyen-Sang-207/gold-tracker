import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // In Next.js 15, params is a Promise that must be awaited
        const { id } = await params;

        await prisma.post.delete({
            where: { id }
        });

        return NextResponse.json({ message: 'Beitrag erfolgreich gelöscht' });
    } catch (err: any) {
        console.error('Delete error:', err);
        return NextResponse.json({
            error: 'Beitrag konnte nicht gelöscht werden',
            details: err.message
        }, { status: 500 });
    }
}
