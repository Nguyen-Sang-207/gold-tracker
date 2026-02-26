'use client';
import { createChart, ColorType, IChartApi, ISeriesApi } from 'lightweight-charts';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, Clock, Activity } from 'lucide-react';

interface MetalContext {
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
    currency: string;
    marketState: string;
}

export const MainDashboard = () => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const [chartData, setChartData] = useState<any[]>([]);
    const [goldInfo, setGoldInfo] = useState<MetalContext | null>(null);
    const [silverInfo, setSilverInfo] = useState<MetalContext | null>(null);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('1M');

    // Chart instances
    const chartRef = useRef<IChartApi | null>(null);
    const lineSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);

    // Fetch metals data
    const fetchMetalsData = async (selectedPeriod: string) => {
        try {
            setLoading(true);
            const res = await fetch(`/api/metals?symbol=XAUEUR=X&period=${selectedPeriod}`);
            const data = await res.json();

            if (data.quote && data.chartData) {
                setGoldInfo(data.quote);
                setChartData(data.chartData);
            }

            const silvRes = await fetch(`/api/metals?symbol=XAGEUR=X&period=1T`);
            const silvData = await silvRes.json();
            if (silvData.quote) {
                setSilverInfo(silvData.quote);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMetalsData(period);
        // Refresh every minute if market open
        const interval = setInterval(() => {
            fetchMetalsData(period);
        }, 60000);
        return () => clearInterval(interval);
    }, [period]);

    // Setup chart
    useEffect(() => {
        if (!chartContainerRef.current) return;

        const handleResize = () => {
            if (chartContainerRef.current && chartRef.current) {
                chartRef.current.applyOptions({
                    width: chartContainerRef.current.clientWidth,
                });
            }
        };

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: '#9ca3af',
            },
            grid: {
                vertLines: { color: 'rgba(45, 51, 64, 0.5)' },
                horzLines: { color: 'rgba(45, 51, 64, 0.5)' },
            },
            width: chartContainerRef.current.clientWidth,
            height: 350,
            timeScale: {
                timeVisible: true,
                secondsVisible: false,
            }
        });

        const lineSeries = chart.addLineSeries({
            color: '#e2c66d',
            lineWidth: 2,
            crosshairMarkerRadius: 5,
        });

        chartRef.current = chart;
        lineSeriesRef.current = lineSeries;

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, []);

    // Update chart data
    useEffect(() => {
        if (lineSeriesRef.current && chartData.length > 0) {
            // Transform date format for lightweight-charts
            const formatted = chartData.map(d => {
                // Determine if it's daily data or intraday
                const date = new Date(d.time);
                return {
                    time: date.getTime() / 1000 as any, // lightweight-charts uses unix timestamps in seconds
                    value: d.value
                }
            });
            // Sort data by time
            formatted.sort((a, b) => a.time - b.time);

            // Deduplicate exact timestamps if necessary
            const unique = formatted.filter((v, i, a) => a.findIndex(t => (t.time === v.time)) === i);

            lineSeriesRef.current.setData(unique);
            chartRef.current?.timeScale().fitContent();
        }
    }, [chartData]);


    const formatPrice = (p: number, curr = 'EUR') => new Intl.NumberFormat('de-DE', { style: 'currency', currency: curr }).format(p);

    const goldChangeColor = goldInfo && goldInfo.change >= 0 ? 'text-green-400' : 'text-red-400';
    const silverChangeColor = silverInfo && silverInfo.change >= 0 ? 'text-green-400' : 'text-red-400';

    return (
        <>
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-4">
                <div>
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-2 flex items-center gap-3">
                        Aurum<span className="text-gradient-gold">Tracker</span>
                        {loading && <Activity size={24} className="animate-spin text-gold-400" />}
                    </h1>
                    <p className="text-gray-400">Echtzeit-Goldkurse und Marktdaten für den DACH-Raum</p>
                </div>
                <div className="flex items-center gap-3 glass-panel px-4 py-2 rounded-full text-sm font-medium">
                    <Clock size={16} className="text-gold-400" />
                    <span>Markt Status: {goldInfo ? goldInfo.marketState : 'Lädt...'}</span>
                    <span className={`w-2 h-2 rounded-full ${goldInfo?.marketState === 'REGULAR' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'} ml-2`} />
                </div>
            </header>

            {/* Top Cards Hero */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-gold-900/20 border-t border-gold-500/30">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        {goldInfo && goldInfo.change >= 0 ? <TrendingUp size={120} /> : <TrendingDown size={120} />}
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-gray-400 font-medium mb-1">Gold (XAU/EUR)</h3>
                        <div className="flex items-end gap-4 mb-4">
                            <span className="text-5xl font-bold">{goldInfo ? formatPrice(goldInfo.price) : '...'}</span>
                        </div>
                        <div className={`flex items-center gap-2 ${goldChangeColor} font-medium text-sm`}>
                            {goldInfo && goldInfo.change >= 0 ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                            <span>{goldInfo ? `${goldInfo.change > 0 ? '+' : ''}${formatPrice(goldInfo.change)} (${goldInfo.changePercent.toFixed(2)}%)` : '...'}</span>
                            <span className="text-gray-500 ml-2">Heute</span>
                        </div>
                    </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-gray-700/20 border-t border-gray-400/30">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        {silverInfo && silverInfo.change >= 0 ? <TrendingUp size={120} /> : <TrendingDown size={120} />}
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-gray-400 font-medium mb-1">Silber (XAG/EUR)</h3>
                        <div className="flex items-end gap-4 mb-4">
                            <span className="text-5xl font-bold">{silverInfo ? formatPrice(silverInfo.price) : '...'}</span>
                        </div>
                        <div className={`flex items-center gap-2 ${silverChangeColor} font-medium text-sm`}>
                            {silverInfo && silverInfo.change >= 0 ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                            <span>{silverInfo ? `${silverInfo.change > 0 ? '+' : ''}${formatPrice(silverInfo.change)} (${silverInfo.changePercent.toFixed(2)}%)` : '...'}</span>
                            <span className="text-gray-500 ml-2">Heute</span>
                        </div>
                    </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between border-t border-emerald-500/30">
                    <div>
                        <h3 className="text-gray-400 font-medium mb-4">Live Insights</h3>
                        <div className="space-y-4">
                            <div className="border-b border-panel-border pb-3">
                                <p className="font-medium text-sm line-clamp-2 text-white">Gold-Silber Ratio</p>
                                <span className="text-2xl font-bold text-gradient-gold block mt-1">
                                    {goldInfo && silverInfo ? (goldInfo.price / silverInfo.price).toFixed(2) : '...'}
                                </span>
                            </div>
                            <div className="pt-2">
                                <p className="font-medium text-sm text-gray-400">Automatische Aktualisierung aktiv. Daten direkt vom Markt.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Chart Section */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl mt-8 min-h-[450px]">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <h2 className="text-2xl font-semibold flex items-center gap-2">Historische Preisentwicklung <span className="text-gold-400 text-sm font-normal bg-gold-900/30 px-2 py-0.5 rounded">XAU/EUR</span></h2>
                    <div className="flex flex-wrap gap-2 bg-panel border-panel-border border rounded-lg p-1">
                        {['1T', '1W', '1M', '6M', '1J', '5J'].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${period === p ? 'bg-gold-500/20 text-gold-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                                {p}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="relative w-full h-[350px]">
                    {loading && chartData.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center z-10 bg-panel/50 backdrop-blur-sm rounded-xl">
                            <Activity size={32} className="animate-spin text-gold-500" />
                        </div>
                    )}
                    <div ref={chartContainerRef} className="w-full h-full rounded-xl overflow-hidden" />
                </div>
            </div>
        </>
    )
}
