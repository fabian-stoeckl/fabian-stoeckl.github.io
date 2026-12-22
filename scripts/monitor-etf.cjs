'use strict';
const assert=require('node:assert/strict');
const DAY=86400000;
function checkData(payload,now=Date.now(),tickers=[]){
 const problems=[];
 const today=new Date(now).toISOString().slice(0,10);
 const sessionDates=(payload.xetra_session_closes||[]).filter(s=>Number.isFinite(Date.parse(s.close)));
 const completed=sessionDates.filter(s=>Date.parse(s.close)<=now).map(s=>s.date).sort();
 if(!completed.length||!sessionDates.some(s=>Date.parse(s.close)>now))problems.push('Xetra-Handelskalender fehlt oder reicht nicht in die Zukunft');
 const latest=item=>Object.values(item?.series||{}).flat().filter(p=>Number.isFinite(p.price)&&p.price>0&&typeof p.date==='string'&&p.date<=today).map(p=>p.date).sort().at(-1);
 const tol=2;
 for(const ticker of tickers){
  const item=(payload.etfs||[]).find(e=>e.ticker===ticker),last=latest(item);
  if(!last){problems.push(ticker+': keine gültigen Kurse');continue;}
  const lag=completed.filter(d=>d>last).length;
  if(lag>tol)problems.push(ticker+': '+lag+' Xetra-Sitzungen Rückstand (letzter Kurs '+last+')');
 }
 const codes=['USD','JPY','GBP','CHF','AUD','CNY','KRW','TWD'];
 const expected=new Date(now-DAY).toISOString().slice(0,10);
 for(const code of codes){
  const item=(payload.fx||[]).find(e=>e.code===code),last=latest(item);
  if(!last){problems.push(code+': keine gültigen Wechselkurse');continue;}
  const start=Date.parse(last+'T00:00:00Z'),end=Date.parse(expected+'T00:00:00Z');
  let lag=0;
  for(let t=start+DAY;t<=end&&lag<=tol;t+=DAY)if(![0,6].includes(new Date(t).getUTCDay()))lag++;
  if(lag>tol)problems.push(code+': mehr als zwei Werktage Wechselkurs-Rückstand (letzter Kurs '+last+')');
 }
 return problems;
}
async function run(){
 const {chromium}=require('playwright');
 const config=require('../Privat/ETFs/etfs.json');
 const url=process.env.ETF_MONITOR_URL||'https://www.fabian-stoeckl.com/Privat/ETFs/';
 const browser=await chromium.launch();
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
   assert.ok(response?.ok(),'ETF-Seite nicht erreichbar: '+response?.status());
   await page.waitForFunction(()=>typeof loading!=='undefined'&&!loading,{},{timeout:45000});
   const state=await page.evaluate(()=>({payload,loadError}));
   assert.ok(!state.loadError,'Kursdaten-JSON nicht erreichbar oder ungültig');
   assert.deepEqual(checkData(state.payload,Date.now(),config.map(e=>e.ticker)),[]);
   assert.ok(await page.locator('#performanceView canvas').count()>0);
   await page.locator('#forecastTab').click();
   assert.equal(await page.locator('#forecastView canvas').count(),8);
   assert.equal(await page.locator('#weightRows').count(),0);
   assert.equal(await page.locator('#forecastBreakdown').count(),0);
   assert.equal(await page.locator('#forecastEuro').getAttribute('aria-pressed'),'true');
   await page.locator('#forecastPercent').click();
   assert.ok(await page.evaluate(()=>charts.length===8&&document.documentElement.scrollWidth<=innerWidth&&charts.every(c=>
     c.options.scales.y.ticks.callback(1.25)==='1,25 %'&&
     c.options.plugins.tooltip.callbacks.label({dataset:{label:'Test'},parsed:{y:1.25999}})==='Test: +1,26 %'&&
     c.data.datasets.every(d=>d.isTarget?d.data[0].y>0&&d.data[0].y<15:!d.data.length||d.data[0].y===0)
   )));
   await page.locator('#forecastEuro').click();
   assert.ok(await page.evaluate(()=>charts.every(c=>c.options.scales.y.ticks.callback(100)===euro(100))));
   await page.locator('#longTab').click();
   const checkStack=async()=>assert.ok(await page.evaluate(()=>{
const c=Chart.getChart(document.querySelector('#longBreakdownCanvas'));
 const base=Chart.getChart(document.querySelector('#longCanvas')).data.datasets[1].data;
 const ds=c.data.datasets;
 const keys=['start','paid','growth'],mode=document.querySelector('#longMode').value,inflation=mode==='real'?Number(document.querySelector('#longInflation').value)/100:0;
 const parts=longBreakdownSeries(inflation);
 const near=(a,b)=>Math.abs(a-b)<1e-6;
 const [portfolio,plan]=Chart.getChart(document.querySelector('#returnCanvas')).data.datasets;
 const rates=returnSeries();
 if(portfolio.data.length!==25||plan.data.length!==25||!rates.every((p,i)=>portfolio.data[i].x===p.x&&near(portfolio.data[i].y,p.y)&&near(plan.data[i].y,totalAsset.rate*100)))return false;
 if(!document.querySelector('#moneyRate').innerText.includes('p.a.'))return false;
 return c.options.scales.y.stacked==='single'&&ds.length===3&&
  ds.every((d,i)=>d.data.length===26&&d.data.every((p,j)=>p.x===j&&near(p.y,parts[j][keys[i]])))&&
  parts.every((p,j)=>near(ds.reduce((n,d)=>n+d.data[j].y,0),base[j].y))&&
  parts.every((p,j)=>Math.abs(c.getDatasetMeta(2).data[j].y-c.scales.y.getPixelForValue(p.value))<.1)&&
  c.options.plugins.tooltip.callbacks.title([{parsed:{x:0}}])==='01.01.2027'&&
  c.options.plugins.tooltip.callbacks.title([{parsed:{x:25}}])==='31.12.2051'&&
  c.options.plugins.tooltip.callbacks.footer([{dataIndex:25}])==='Gesamt: '+fullEuro(parts.at(-1).value)&&
  c.options.plugins.tooltip.callbacks.label({dataset:{label:'Test'},parsed:{y:1234.56}})==='Test: '+fullEuro(1234.56)&&
  document.documentElement.scrollWidth<=innerWidth;
   }),'Gestapelte Vermögensgrafik stimmt nicht mit Modell überein');
   await checkStack();
   assert.ok(await page.locator('#longInflation').isDisabled());
    await page.locator('#longMode').selectOption('real');
   assert.equal(await page.locator('#longMode').inputValue(),'real');
   await checkStack();
   assert.equal(await page.locator('#longSummary .model-metric').count(),3);
   assert.ok((await page.locator('#longSummary .model-metric > .meta:first-of-type').allTextContents()).every(t=>t.includes(' % p.a.')));
   assert.equal(await page.locator('#longCanvas').count(),1);
   assert.equal(await page.locator('#longAtxSummary').count(),0);
   assert.equal(await page.locator('#longSavingsRows tr').count(),7);
   assert.equal(await page.locator('#longBreakdown .model-metric').count(),1);
   assert.deepEqual(await page.locator('#longInflation option:not([disabled])').evaluateAll(options=>options.map(o=>o.value)),['1.5','2','2.5']);
   await page.locator('#longInflation').selectOption('1.5');
   await checkStack();
   await page.locator('#longInflation').selectOption('2.5');
   await checkStack();
   assert.equal(await page.locator('#longBreakdown .model-big').innerText(),await page.locator('#longSummary .model-big').nth(1).innerText());
   await page.locator('#longInflation').selectOption('2');
   await checkStack();
   const verified=await page.evaluate(()=>{
    const p=longProjection(0,false,0),b=breakdown(totalAsset,2027,daysInYear(2027)),r=longProjection(0,false,.02);
    const lb=longBreakdown(.02);
    return percentTick(7.200000000000001)==='7,2 %'&&Math.abs(lb.start+lb.paid+lb.growth-lb.value)<1e-6&&p.length===26&&Math.abs(b.start+b.paid+b.growth-b.value)<1e-6&&Math.abs(p.at(-1).value/Math.pow(1.02,25)-r.at(-1).value)<1e-6&&document.documentElement.scrollWidth<=innerWidth;
   });
   assert.ok(verified,'Modellrechnung oder Layout fehlerhaft');
   assert.deepEqual(errors,[]);
   console.log('PASS Live ETF '+width+'px');
   await page.close();
  }
 }finally{await browser.close();}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exit(1)});
module.exports={checkData};
