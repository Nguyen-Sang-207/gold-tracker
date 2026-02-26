import { YahooFinance } from 'yahoo-finance2';

const yahooFinance = new YahooFinance();
async function test() {
    try {
        const gold = await yahooFinance.quote('XAUEUR=X');
        const silver = await yahooFinance.quote('XAGEUR=X');
        console.log("Gold:", gold.regularMarketPrice, gold.regularMarketChangePercent);
        console.log("Silver:", silver.regularMarketPrice, silver.regularMarketChangePercent);

        const chartSettings = { period1: '2023-01-01', interval: '1mo' };
        const chart = await yahooFinance.historical('XAUEUR=X', chartSettings);
        console.log("Chart records:", chart.length, chart[0]);
    } catch (e) {
        console.error(e);
    }
}
test();
