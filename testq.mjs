import { YahooFinance } from 'yahoo-finance2';
const yf = new YahooFinance();
yf.quote('XAUEUR=X')
    .then(q => console.log(JSON.stringify({ price: q.regularMarketPrice, state: q.marketState })))
    .catch(e => console.error('ERROR:', e.message, e.stack));
