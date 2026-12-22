const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('Privat/ETFs/index.html','utf8');
const source=html.slice(html.indexOf('function pct('),html.indexOf('function clearCharts()'));
const o=new Function(source+';return {initialETFs,savingsWeights,expectedRates,assetConfig,assets,totalAsset,depositDates,yearStart,valueAt,endValue,forecastRows,daysInYear,expectedAnnualReturn};')();
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
assert.deepEqual(o.initialETFs,JSON.parse(fs.readFileSync('Privat/ETFs/etfs.json','utf8')));
assert.equal(o.assets.length,6);
assert.equal(o.assets.reduce((n,a)=>n+a.monthly,0),1000);
close(o.expectedAnnualReturn({isPortfolio:true}),7.52325);
close(o.yearStart(o.totalAsset,2027),35000);
close(o.yearStart(o.totalAsset,2028),o.endValue(o.totalAsset,2027));
close(o.valueAt(o.totalAsset,2027,3),o.assets.reduce((v,a)=>v+o.valueAt(a,2027,3),0));
assert.equal(o.depositDates(2027)[0],3); // Jan 4, Monday
assert.equal(o.depositDates(2029)[3],92); // Apr 3 after Easter Monday
const zero={start:100,monthly:100,rate:0};
assert.equal(o.valueAt(zero,2027,0),100);
assert.equal(o.valueAt(zero,2027,2),100);
assert.equal(o.valueAt(zero,2027,3),200);
assert.equal(o.endValue(zero,2027),1300);
assert.equal(o.endValue(zero,2028),2500);
assert.equal(o.daysInYear(2028),366);
const atx=o.assetConfig.at(-1);
assert.equal(atx.monthly,0);
close(o.endValue(atx,2027),650*1.06);
console.log('PASS forecast allocation, compounding, annual continuity, trading-day dates, independent ATX');
