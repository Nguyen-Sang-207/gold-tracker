import { NextResponse } from 'next/server';

// yahoo-finance2 v3 — module-level singleton
let yf: any = null;
async function getYF() {
    if (!yf) {
        const mod = await import('yahoo-finance2');
        // v3: default export is the YahooFinance class constructor
        const YF = (mod as any).YahooFinance ?? (mod as any).default;
        yf = typeof YF === 'function' ? new YF() : YF;
    }
    return yf;
}

/**
 * Map a user-facing symbol string to a working Yahoo Finance ticker.
 * XAUEUR=X / XAGEUR=X tend to break on .chart(); use futures instead.
 */
function resolveSymbol(raw: string): string {
    const map: Record<string, string> = {
        'XAUEUR=X': 'GC=F',  // Gold futures (USD/oz) — best available
        'XAGEUR=X': 'SI=F',  // Silver futures (USD/oz)
    };
    return map[raw] ?? raw;
}

function buildPeriod(period: string): { period1: Date; interval: '1d' | '1wk' | '1mo' } {
    const now = new Date();
    const p = new Date(now);
    switch (period) {
        case '1T': p.setDate(now.getDate() - 5); return { period1: p, interval: '1d' };
        case '1W': p.setDate(now.getDate() - 7); return { period1: p, interval: '1d' };
        case '6M': p.setMonth(now.getMonth() - 6); return { period1: p, interval: '1d' };
        case '1J': p.setFullYear(now.getFullYear() - 1); return { period1: p, interval: '1wk' };
        case '5J': p.setFullYear(now.getFullYear() - 5); return { period1: p, interval: '1mo' };
        default: p.setMonth(now.getMonth() - 1); return { period1: p, interval: '1d' }; // '1M'
    }
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const rawSymbol = searchParams.get('symbol') || 'XAUEUR=X';
        const period = searchParams.get('period') || '1M';

        const yahooFinance = await getYF();
        const ticker = resolveSymbol(rawSymbol);

        // ── Quote (current price) ──────────────────────────────────────────────
        const quote = await yahooFinance.quote(ticker);
        const price = Number(quote?.regularMarketPrice ?? 0);
        const change = Number(quote?.regularMarketChange ?? 0);
        const changePercent = Number(quote?.regularMarketChangePercent ?? 0);
        const currency = String(quote?.currency ?? 'USD');
        const marketState = String(quote?.marketState ?? 'CLOSED');

        // ── Historical chart data ─────────────────────────────────────────────
        const { period1, interval } = buildPeriod(period);
        const chartResult = await yahooFinance.chart(ticker, {
            period1,
            interval,
        });

        const chartData = (chartResult?.quotes ?? [])
            .filter((q: any) => q.close != null)
            .map((q: any) => ({
                // lightweight-charts v4 needs an ISO date string
                time: (q.date instanceof Date ? q.date : new Date(q.date)).toISOString().split('T')[0],
                value: Number(q.close),
            }));

        return NextResponse.json(
            {
                quote: { symbol: ticker, price, change, changePercent, currency, marketState },
                chartData,
            },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
    } catch (error: any) {
        console.error('[/api/metals] Error:', error?.message ?? error);
        return NextResponse.json(
            { error: 'Marktdaten konnten nicht abgerufen werden.' },
            { status: 500 }
        );
    }
}
