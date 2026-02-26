'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, LineSeries } from 'lightweight-charts';
import Link from 'next/link';
import {
    ArrowUpRight,
    ArrowDownRight,
    TrendingUp,
    TrendingDown,
    Clock,
    Loader2,
    RefreshCw,
    PenLine,
    Settings,
    ChevronRight,
} from 'lucide-react';

// --- Types ---
interface QuoteData {
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
    currency: string;
    marketState: string;
}

interface ChartPoint {
    time: string;
    value: number;
}

const PERIODS = ['1T', '1W', '1M', '6M', '1J', '5J'] as const;
type Period = typeof PERIODS[number];

// --- Helper ---
function formatPrice(p: number, curr = 'EUR') {
    return new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: curr,
        minimumFractionDigits: 2,
    }).format(p);
}

// --- Price Card Component ---
function PriceCard({
    label,
    quote,
    loading,
    accent = 'gold',
}: {
    label: string;
    quote: QuoteData | null;
    loading: boolean;
    accent?: 'gold' | 'silver';
}) {
    const up = quote ? quote.change >= 0 : true;
    const borderColor =
        accent === 'gold' ? 'border-t-2 border-gold-400/40' : 'border-t-2 border-gray-400/40';

    return (
        <div
            className={`glass-panel p-5 sm:p-6 rounded-2xl relative overflow-hidden group transition-all duration-300 active:scale-[0.98] ${borderColor}`}
        >
            <div className="absolute top-0 right-0 p-4 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity duration-300 pointer-events-none">
                {up ? <TrendingUp size={90} /> : <TrendingDown size={90} />}
            </div>

            <div className="relative z-10">
                <p className="text-gray-400 text-xs sm:text-sm font-medium mb-1.5 uppercase tracking-wider">{label}</p>

                {loading || !quote ? (
                    <div className="animate-pulse space-y-3">
                        <div className="h-8 w-32 bg-white/10 rounded-lg" />
                        <div className="h-4 w-20 bg-white/10 rounded-lg" />
                    </div>
                ) : (
                    <>
                        <p className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-2.5">
                            {formatPrice(quote.price, quote.currency)}
                        </p>
                        <div
                            className={`flex items-center gap-1.5 text-xs sm:text-sm font-bold ${up ? 'text-green-400' : 'text-red-400'}`}
                        >
                            {up ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                            <span>{up ? '+' : ''}{quote.changePercent.toFixed(2)}%</span>
                            <span className="text-gray-500 font-normal ml-0.5 whitespace-nowrap">Heute</span>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

// --- Main Dashboard ---
export function MainDashboard() {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const lineSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);

    const [period, setPeriod] = useState<Period>('1M');
    const [goldQuote, setGoldQuote] = useState<QuoteData | null>(null);
    const [silverQuote, setSilverQuote] = useState<QuoteData | null>(null);
    const [chartData, setChartData] = useState<ChartPoint[]>([]);
    const [posts, setPosts] = useState<any[]>([]);
    const [loadingQuotes, setLoadingQuotes] = useState(true);
    const [loadingChart, setLoadingChart] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const fetchData = useCallback(async (p: Period) => {
        try {
            setLoadingQuotes(true);
            setLoadingChart(true);

            const goldRes = await fetch(`/api/metals?symbol=XAUEUR%3DX&period=${p}`);
            const goldData = await goldRes.json();
            if (goldData.quote) setGoldQuote(goldData.quote);
            if (goldData.chartData && goldData.chartData.length > 0) {
                setChartData(goldData.chartData);
            }

            const silvRes = await fetch(`/api/metals?symbol=XAGEUR%3DX&period=1T`);
            const silvData = await silvRes.json();
            if (silvData.quote) setSilverQuote(silvData.quote);

            const postRes = await fetch('/api/posts');
            if (postRes.ok) {
                const postData = await postRes.json();
                setPosts(postData.slice(0, 3));
            }

            setLoadingQuotes(false);
            setLoadingChart(false);
            setLastUpdated(new Date());
        } catch (err) {
            console.error('Fetch error:', err);
            setLoadingQuotes(false);
            setLoadingChart(false);
        }
    }, []);

    useEffect(() => {
        fetchData(period);
        const timer = setInterval(() => fetchData(period), 60_000);
        return () => clearInterval(timer);
    }, [period, fetchData]);

    useEffect(() => {
        if (!chartContainerRef.current) return;

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: '#9ca3af',
                fontSize: 11,
            },
            grid: {
                vertLines: { color: 'rgba(255,255,255,0.03)' },
                horzLines: { color: 'rgba(255,255,255,0.03)' },
            },
            rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.2, bottom: 0.2 } },
            timeScale: { borderVisible: false, fixLeftEdge: true, fixRightEdge: true },
            width: chartContainerRef.current.clientWidth,
            height: 350,
            handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
            handleScale: { mouseWheel: true, pinch: true, axisPressedMouseMove: true },
        });

        const lineSeries = chart.addSeries(LineSeries, {
            color: '#e2c66d',
            lineWidth: 2,
            priceLineVisible: false,
        });

        chartRef.current = chart;
        lineSeriesRef.current = lineSeries;

        const ro = new ResizeObserver(() => {
            if (chartContainerRef.current && chartRef.current) {
                chartRef.current.applyOptions({
                    width: chartContainerRef.current.clientWidth,
                });
                chartRef.current.timeScale().fitContent();
            }
        });
        ro.observe(chartContainerRef.current);

        return () => {
            ro.disconnect();
            chart.remove();
        };
    }, []);

    useEffect(() => {
        if (lineSeriesRef.current && chartData.length > 0) {
            lineSeriesRef.current.setData(chartData as any);
            chartRef.current?.timeScale().fitContent();
        }
    }, [chartData]);

    return (
        <div className="space-y-6 sm:space-y-10 pb-8">
            {/* IMPROVED MOBILE HEADER */}
            <header className="flex flex-col gap-6 lg:flex-row lg:justify-between lg:items-center">
                <div className="space-y-1">
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                        Aurum<span className="text-gradient-gold">Tracker</span>
                    </h1>
                    <p className="text-gray-400 text-xs sm:text-sm font-medium">
                        Deutsche Finanzmarktanalyse <span className="text-gold-500/50 hidden sm:inline">|</span> Echtzeit-Kurse
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 sm:gap-3">
                    <Link
                        href="/admin/new"
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold hover:bg-gold-500 hover:text-black transition-all"
                    >
                        <PenLine size={14} />
                        Beitrag
                    </Link>
                    <Link
                        href="/admin/manage"
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold hover:text-gold-400 transition-all"
                    >
                        <Settings size={14} />
                        Verwalten
                    </Link>
                    <button
                        onClick={() => fetchData(period)}
                        className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gold-400 active:bg-gold-500/10 transition-colors"
                    >
                        <RefreshCw size={16} className={loadingQuotes ? 'animate-spin' : ''} />
                    </button>
                </div>
            </header>

            {/* QUICK STATUS BAR */}
            <div className="flex items-center gap-4 bg-white/[0.02] border border-white/[0.05] p-3 rounded-2xl overflow-x-auto whitespace-nowrap no-scrollbar">
                <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-gray-400 px-2">
                    <Clock size={12} className="text-gold-400" />
                    {goldQuote?.marketState === 'REGULAR' ? 'Börse offen' : 'Börse geschlossen'}
                    <span className={`w-1.5 h-1.5 rounded-full ${goldQuote?.marketState === 'REGULAR' ? 'bg-green-500' : 'bg-amber-500'}`} />
                </div>
                <div className="h-4 w-[1px] bg-white/10 shrink-0" />
                <p className="text-[11px] sm:text-xs text-gray-500 italic">
                    Letztes Update: {lastUpdated?.toLocaleTimeString('de-DE')}
                </p>
            </div>

            {/* PRICE GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <PriceCard label="Gold (XAU/EUR)" quote={goldQuote} loading={loadingQuotes} accent="gold" />
                <PriceCard label="Silber (XAG/EUR)" quote={silverQuote} loading={loadingQuotes} accent="silver" />

                {/* NEWS COMPONENT OPTIMIZED */}
                <div className="glass-panel p-5 sm:p-6 rounded-2xl border-t-2 border-emerald-400/30 flex flex-col h-full bg-emerald-500/[0.02]">
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-gray-400 text-xs sm:text-sm font-medium uppercase tracking-wider">Top News</p>
                        <Link href="/admin/manage" className="text-[10px] text-emerald-400 hover:underline">Mehr</Link>
                    </div>
                    <div className="space-y-3.5 flex-1">
                        {posts.length > 0 ? (
                            posts.map((post) => (
                                <div key={post.id} className="group cursor-pointer">
                                    <p className="text-sm font-semibold line-clamp-1 text-white group-hover:text-gold-400 transition-colors">
                                        {post.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] text-gray-500 font-medium">{post.category}</span>
                                        <span className="text-[10px] text-gray-600">•</span>
                                        <span className="text-[10px] text-gray-600 italic">Neu</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-sm italic">News werden geladen...</p>
                        )}
                    </div>
                    <button className="text-[11px] text-emerald-400 mt-4 flex items-center gap-1 font-bold group">
                        Mehr Analysen <ChevronRight size={12} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>

            {/* CHART SECTION OPTIMIZED */}
            <div className="glass-panel p-5 sm:p-8 rounded-[2rem] bg-gradient-to-b from-white/[0.03] to-transparent">
                <div className="flex flex-col gap-6 sm:flex-row sm:justify-between sm:items-end mb-8">
                    <div className="space-y-1">
                        <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                            Markttrend
                            <span className="text-[10px] font-bold text-gold-400 bg-gold-900/30 px-2 py-0.5 rounded-md uppercase tracking-widest">XAU/EUR</span>
                        </h2>
                        <p className="text-xs sm:text-sm text-gray-500 font-medium">Historische Preisentwicklung für den deutschen Markt</p>
                    </div>

                    <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1 overflow-x-auto no-scrollbar">
                        {PERIODS.map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-3.5 py-2 rounded-lg text-[11px] font-bold transition-all duration-200 min-w-[44px] ${period === p ? 'bg-gold-500 text-black' : 'text-gray-400 hover:text-white'}`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="relative w-full h-[280px] sm:h-[400px]">
                    {loadingChart && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#0a0a0c]/80 backdrop-blur-md rounded-2xl">
                            <Loader2 size={32} className="animate-spin text-gold-500 mb-2" />
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Wird geladen...</p>
                        </div>
                    )}
                    <div ref={chartContainerRef} className="w-full h-full" />
                </div>

                <div className="mt-4 pt-4 border-t border-white/[0.05] flex justify-between items-center text-[10px] text-gray-600 font-medium uppercase tracking-widest">
                    <span>Yahoo Finance API</span>
                    <span>AurumTracker Pro v1.0</span>
                </div>
            </div>
        </div>
    );
}
