const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('Privat/ETFs/index.html','utf8');
const source=html.slice(html.indexOf('function pct('),html.indexOf('function clearCharts()'));
const o=new Function(source+';return {initialETFs,savingsWeights,expectedRates,assetConfig,assets,totalAsset,depositDates,yearStart,valueAt,endValue,forecastRows,daysInYear,expectedAnnualReturn,breakdown,modelWeights,modelElapsed,longProjection,longBreakdown};')();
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


const b=o.breakdown(o.totalAsset,2027,365);
close(b.start,35000);close(b.paid,12000);close(b.start+b.paid+b.growth,b.value);close(b.value,o.endValue(o.totalAsset,2027));
close(o.breakdown(o.totalAsset,2027,0).paid,0);
close(o.breakdown(o.totalAsset,2028,0).paid,12000);
close(o.breakdown(o.totalAsset,2027,3).paid,0);
close(o.breakdown(o.totalAsset,2027,4).paid,1000);
close(o.modelWeights(2027,0).reduce((n,x)=>n+x.weight,0),100);
close(o.modelWeights(2027,365).reduce((n,x)=>n+x.weight,0),100);
close(o.modelWeights(2027,365).reduce((n,x)=>n+x.savings,0),100);
assert.equal(o.modelElapsed(2027,'2026-12-22'),0);
assert.equal(o.modelElapsed(2027,'2028-01-01'),365);
const base=o.longProjection(0,false,0),low=o.longProjection(-.03,false,0),high=o.longProjection(.03,false,0),real=o.longProjection(0,false,.02);
assert.equal(base.length,26);assert.equal(base.at(-1).year,2052);close(base[0].value,35000);
close(base[1].value,b.value);close(base.at(-1).paid,300000);
assert.ok(low.at(-1).value<base.at(-1).value&&base.at(-1).value<high.at(-1).value);
close(real.at(-1).value,base.at(-1).value/Math.pow(1.02,25));
close(o.longProjection(0,true,0).at(-1).value,650*Math.pow(1.06,25));
console.log('PASS cumulative decomposition, model weights, 25-year scenario and inflation math');

const nominalBreakdown=o.longBreakdown(0),realBreakdown=o.longBreakdown(.02);
close(nominalBreakdown.start,35000);close(nominalBreakdown.paid,300000);close(nominalBreakdown.value,o.longProjection(0,false,0).at(-1).value);close(nominalBreakdown.start+nominalBreakdown.paid+nominalBreakdown.growth,nominalBreakdown.value);
close(realBreakdown.start,35000);assert.ok(realBreakdown.paid<300000&&realBreakdown.paid>0);close(realBreakdown.value,o.longProjection(0,false,.02).at(-1).value);close(realBreakdown.start+realBreakdown.paid+realBreakdown.growth,realBreakdown.value);
assert.ok(o.longBreakdown(.015).value>o.longBreakdown(.025).value);
console.log('PASS nominal and inflation-adjusted breakdown');
