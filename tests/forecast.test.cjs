const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('Privat/ETFs/index.html','utf8');
const source=html.slice(html.indexOf('function pct('),html.indexOf('function clearCharts()'));
const o=new Function(source+';return {compareFunds,milestoneDates,goals,actualYears,periodMoneyReturn,estimateGroup,openingUnits,initialETFs,savingsWeights,expectedRates,assetConfig,assets,totalAsset,depositDates,yearStart,valueAt,endValue,forecastRows,forecastReturns,daysInYear,expectedAnnualReturn,breakdown,modelWeights,modelElapsed,longProjection,longBreakdown,longBreakdownSeries,returnSeries,moneyRate};')();
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
assert.deepEqual(o.initialETFs,JSON.parse(fs.readFileSync('Privat/ETFs/etfs.json','utf8')));
assert.equal(o.assets.length,6);
assert.equal(o.assets.reduce((n,a)=>n+a.monthly,0),1000);
close(o.expectedAnnualReturn({isPortfolio:true}),7.52325);
assert.deepEqual(Object.fromEntries(o.assetConfig.map(a=>[a.ticker,a.start])),{"SXR8.DE":12998.12,"VWCG.DE":7241.75,"DBXJ.DE":3686.57,"IS3N.DE":3316.99,"SXR1.DE":3575.13,"IUSN.DE":0,"XB4A.DE":656.35});
close(o.yearStart(o.totalAsset,2027),30818.56);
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
close(o.endValue(atx,2027),656.35*1.06);
console.log('PASS forecast allocation, compounding, annual continuity, trading-day dates, independent ATX');


const b=o.breakdown(o.totalAsset,2027,365);
close(b.start,30818.56);close(b.paid,12000);close(b.start+b.paid+b.growth,b.value);close(b.value,o.endValue(o.totalAsset,2027));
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
assert.equal(base.length,26);assert.equal(base.at(-1).year,2052);close(base[0].value,30818.56);
close(base[1].value,b.value);close(base.at(-1).paid,300000);
assert.ok(low.at(-1).value<base.at(-1).value&&base.at(-1).value<high.at(-1).value);
close(real.at(-1).value,base.at(-1).value/Math.pow(1.02,25));
close(o.longProjection(0,true,0).at(-1).value,656.35*Math.pow(1.06,25));
console.log('PASS cumulative decomposition, model weights, 25-year scenario and inflation math');

const nominalBreakdown=o.longBreakdown(0),realBreakdown=o.longBreakdown(.02);
close(nominalBreakdown.start,30818.56);close(nominalBreakdown.paid,300000);close(nominalBreakdown.value,o.longProjection(0,false,0).at(-1).value);close(nominalBreakdown.start+nominalBreakdown.paid+nominalBreakdown.growth,nominalBreakdown.value);
close(realBreakdown.start,30818.56);assert.ok(realBreakdown.paid<300000&&realBreakdown.paid>0);close(realBreakdown.value,o.longProjection(0,false,.02).at(-1).value);close(realBreakdown.start+realBreakdown.paid+realBreakdown.growth,realBreakdown.value);
assert.ok(o.longBreakdown(.015).value>o.longBreakdown(.025).value);
console.log('PASS nominal and inflation-adjusted breakdown');


for(const inflation of [0,.015,.02,.025]){
 const parts=o.longBreakdownSeries(inflation),projection=o.longProjection(0,false,inflation);
 assert.equal(parts.length,26);
 close(parts[0].start,30818.56);close(parts[0].paid,0);close(parts[0].growth,0);
 let cumulative=0;
 for(let i=0;i<parts.length;i++){
  const p=parts[i];
  assert.equal(p.elapsed,i);
  if(i)for(const d of o.depositDates(2026+i))cumulative+=1000/Math.pow(1+inflation,i-1+d/o.daysInYear(2026+i));
  close(p.paid,cumulative);close(p.start,30818.56);
  close(p.start+p.paid+p.growth,p.value);close(p.value,projection[i].value);
  assert.ok(p.growth>=0);
 }
 const {elapsed,...last}=parts.at(-1);
 assert.deepEqual(last,o.longBreakdown(inflation));
}
console.log('PASS annual stacked breakdown: 26 points, all inflation selections, matching model and end card');

const rates=o.returnSeries();
assert.equal(rates.length,25);
rates.forEach(({x,y},i)=>{
 assert.equal(x,2027+i);
 const holdings=o.assets.map(a=>i?o.endValue(a,x-1):a.start);
 close(y,100*holdings.reduce((n,v,j)=>n+v*o.assets[j].rate,0)/holdings.reduce((n,v)=>n+v,0));
});
const irr=o.moneyRate()/100;
close(o.endValue({start:30818.56,monthly:1000,rate:irr},2051),base.at(-1).nominal);
console.log('PASS returns',rates[0],rates.at(-1),irr);

for(const year of [2027,2028]){
  for(const a of o.assetConfig){
    const rows=o.forecastReturns(a,year);
    close(rows[0].y,0);
    const invested=o.yearStart(a,year)?1:1-o.depositDates(year)[0]/o.daysInYear(year);
    close(rows.at(-1).y,100*((1+a.rate)**invested-1));
    if(year===2027&&!a.start)assert.equal(rows[0].date,'2027-01-04');
  }
  const portfolio=o.forecastReturns(o.totalAsset,year);
  let base=o.yearStart(o.totalAsset,year),factor=1;
  for(const d of o.depositDates(year)){
    const after=o.valueAt(o.totalAsset,year,d);
    factor*=(after-o.totalAsset.monthly)/base;
    base=after;
  }
  close(portfolio.at(-1).y,100*(factor*o.endValue(o.totalAsset,year)/base-1));
  assert.ok(o.forecastReturns({start:0,monthly:100,rate:0},year).every(r=>r.y===0));
}

const sample=o.assetConfig.map(a=>({ticker:a.ticker,series:{2026:[{date:'2026-12-30',price:100}],2027:[{date:'2027-01-04',price:100},{date:'2027-01-05',price:110}]}}));
const est=(day,fills,group=o.assets)=>o.estimateGroup(group,sample,day,fills);
const initial=est('2026-12-30');
close(est('2027-01-05').history[1].y,est('2027-01-04').value);
close(est('2027-01-05').history.at(-1).y,est('2027-01-05').value);
close(initial.plan,30818.56);
close(initial.value,(17.201925+116.840073+34.279297+73.784736+16.444932)*100);
close(est('2027-01-04').value,initial.value+1000);
close(est('2027-01-05').value,(initial.value+1000)*1.1);
close(est('2027-01-05').plan,o.forecastRows(o.totalAsset,2027).findLast(p=>p.date==='2027-01-05').y);
close(est('2027-01-05',{'SXR8.DE/2027-01':[{date:'2027-01-05',units:3}]}).value,est('2027-01-05').value-55);
close(est('2027-01-05',{'SXR8.DE/2027-01':[]}).value,est('2027-01-05').value-385);
close(est('2027-01-05',{},[atx]).value,4.895225*110);
// A quarterly reconciliation changes earlier daily balances from the execution day.
const corrected=est('2027-01-05',{'SXR8.DE/2027-01':[{date:'2027-01-05',units:3}]});
close(corrected.history[1].y,initial.value+650);
close(corrected.history[2].y,(initial.value+650+300)*1.1);
sample[0].series[2027].pop();
assert.equal(est('2027-01-05').date,'2027-01-04');
sample[0].series[2027]=[{date:'2027-01-05',price:100}];
assert.match(est('2027-01-05').error,/Kaufkurs/);
assert.ok(o.estimateGroup(o.assets,[],'2027-01-05').error);
console.log('PASS matching dates, opening units, monthly fills, replacements, skipped orders, missing quotes, separate ATX');

// Personal money-weighted return for the measured period. End-date contributions earn zero days.
const r=o.periodMoneyReturn;
close(r(100,110,[],'2027-01-01','2027-12-31'),10);
close(r(100,210,[{date:'2027-12-31',amount:100}],'2027-01-01','2027-12-31'),10);
close(r(100,190,[{date:'2027-12-31',amount:100}],'2027-01-01','2027-12-31'),-10);
const fraction=(Date.parse('2027-12-31')-Date.parse('2027-07-01'))/86400000/365;
close(r(100,100*1.12+200*1.12**fraction,[{date:'2027-07-01',amount:200}],'2027-01-01','2027-12-31'),12);
assert.equal(r(100,110,[{date:'2027-02-01',amount:-20}],'2027-01-01','2027-12-31'),null);
assert.equal(r(100,110,[{date:'2027-02-01',amount:null}],'2027-01-01','2027-12-31'),null);
const fullSample=o.assetConfig.map(a=>({ticker:a.ticker,series:{2026:[{date:'2026-12-30',price:100}],2027:[{date:'2027-01-04',price:100},{date:'2027-01-05',price:110}]}}));
const g=o.estimateGroup(o.assets,fullSample,'2027-01-05');
const [actual]=o.actualYears(g,[2027]);
close(actual.start,30818.56);close(actual.paid,1000);close(actual.growth,actual.value-actual.start-1000);assert.equal(actual.estimated,true);
const confirmed=Object.fromEntries(o.assets.map(a=>[a.ticker+'/2027-01',[{date:'2027-01-04',units:a.monthly/100,amount:a.monthly+2}]]));
const [reconciled]=o.actualYears(o.estimateGroup(o.assets,fullSample,'2027-01-05',confirmed),[2027]);
close(reconciled.paid,1012);close(reconciled.growth,actual.growth-12);assert.equal(reconciled.estimated,false);
delete confirmed['SXR8.DE/2027-01'][0].amount;
const [unitsOnly]=o.actualYears(o.estimateGroup(o.assets,fullSample,'2027-01-05',confirmed),[2027]);
close(unitsOnly.paid,1010);assert.equal(unitsOnly.estimated,true);
confirmed['SXR8.DE/2027-01']=[];
const [skipped]=o.actualYears(o.estimateGroup(o.assets,fullSample,'2027-01-05',confirmed),[2027]);
close(skipped.paid,660);assert.equal(skipped.estimated,false);
assert.deepEqual(o.actualYears(o.estimateGroup(o.assets,fullSample,'2026-12-31'),[2027]),[]);
console.log('PASS actual annual cash flow breakdown, estimated and reconciled contributions, money-weighted returns');

{
 const prices=['EUNL.DE','SPYI.DE'].map((ticker,i)=>({ticker,series:{2026:[{date:'2026-12-30',price:100}],2027:[{date:'2027-01-04',price:110},{date:'2027-01-05',price:120+i}]}}));
 const a={date:'2027-01-05',history:[{date:'2027-01-04',y:34000},{date:'2027-01-05',y:37000}],cashFlows:[{date:'2027-01-04',amount:650},{date:'2027-01-05',amount:350,confirmed:true}]};
 const r=o.compareFunds(a,prices);
 close(r.rows[0].value,(30818.56/100+650/110)*120+350);
 close(r.rows[1].gap,37000-(30818.56/100+650/110+350/121)*121);
 assert.ok(o.compareFunds({...a,cashFlows:[{date:'2027-01-04',amount:null}]},prices).error);
 prices[1].series[2027].pop();
 const lag=o.compareFunds(a,prices);
 assert.equal(lag.date,'2027-01-04');close(lag.rows[0].value,30818.56*1.1+650);
 prices[0].series[2026]=[];assert.ok(o.compareFunds(a,prices).error);
 for(const offset of [-.03,0,.03])for(const inflation of [0,.015,.02,.025]){
   const dates=o.milestoneDates(offset,inflation), annual=o.longProjection(offset,false,inflation);
   o.goals.forEach((goal,i)=>{
     const first=annual.find(p=>p.value>=goal);
     assert.equal(dates[i]?.slice(0,4),first?String(first.year-1):undefined);
   });
 }
 console.log('PASS matching benchmark cash flows, missing prices and milestone years');
}
