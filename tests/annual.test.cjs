const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('Privat/ETFs/index.html','utf8');
const source=html.slice(html.indexOf('function validPrices('),html.indexOf('function years('));
const {seriesFor,cumulative,savingsPortfolio,savingsWeights,calendarDay,monthStarts,monthLabel}=new Function(source+';return {seriesFor,cumulative,savingsPortfolio,savingsWeights,calendarDay,monthStarts,monthLabel}')();
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const p=(date,price)=>({date,price,performance:999});
const e={status:'ok',series:{2025:[p('2025-11-03',80),p('2025-12-30',100)],2026:[p('2026-01-02',110),p('2026-10-06',120)]}};
close(seriesFor(e,2026)[0].performance,10);close(seriesFor(e,2026)[1].performance,20);
close(seriesFor(e,2025)[0].performance,0);close(seriesFor(e,2025)[1].performance,25);
close(cumulative(e,[2026]).value,20);assert.equal(cumulative(e,[2026]).first,'2025-12-30');
close(cumulative(e,[2026,2025]).value,50);
const fallback={status:'ok',series:{2026:e.series[2026]}};
assert.equal(seriesFor(fallback,2026)[0].baseDate,'2026-01-02');close(seriesFor(fallback,2026)[0].performance,0);
assert.deepEqual(seriesFor(e,2027),[]);
const components=Object.keys(savingsWeights).map(ticker=>({...e,ticker}));
const portfolio=savingsPortfolio(components,[2025,2026],[2026]);
close(seriesFor(portfolio,2026)[0].performance,10);close(portfolio.total.value,20);
assert.equal(seriesFor(portfolio,2026)[0].baseDate,'2025-12-30');
assert.equal(seriesFor(portfolio,2026).length,2);
// Portfolio uses a common reference session when one component lacks the last quote.
components[0]={...components[0],series:{2025:[p('2025-11-03',80)],2026:e.series[2026]}};
const common=savingsPortfolio(components,[2026],[2026]);
assert.equal(common.total.first,'2026-01-02');close(common.total.value,(120/110-1)*100);
assert.equal(calendarDay('2028-02-29'),60);
assert.equal(calendarDay('2026-03-01'),61);assert.equal(calendarDay('2028-03-01'),61);
assert.equal(calendarDay('2026-12-31'),366);
assert.equal(monthStarts.length,12);assert.equal(new Set(monthStarts.map(monthLabel)).size,12);
assert.deepEqual(monthStarts,[1,32,61,92,122,153,183,214,245,275,306,336]);
console.log('PASS annual prior-close returns, 2025 baseline, missing basis, weighted portfolio, month boundaries and leap years');

// Fixed savings weights are reapplied independently to every calendar year.
const split=Object.keys(savingsWeights).map((ticker,i)=>({ticker,status:'ok',series:{2026:[p('2026-12-30',100)],2027:[p('2027-01-04',100),p('2027-12-30',i===0?200:100)],2028:[p('2028-01-03',i===0?200:100),p('2028-12-29',i===0?400:100)]}}));
const fixed=savingsPortfolio(split,[2027,2028],[2027,2028]);
close(seriesFor(fixed,2027).at(-1).performance,100*Object.values(savingsWeights)[0]);
close(seriesFor(fixed,2028).at(-1).performance,100*Object.values(savingsWeights)[0]);
console.log('PASS fixed annual savings weights');
