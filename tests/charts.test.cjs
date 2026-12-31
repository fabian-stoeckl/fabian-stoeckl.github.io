const { chromium } = require('playwright');
const fs = require('fs');
const assert = require('assert');
(async () => {
  const html = fs.readFileSync('Privat/ETFs/index.html','utf8');
  // Deterministic two-year fixture, independent of today's market data.
  const config=JSON.parse(fs.readFileSync('Privat/ETFs/etfs.json','utf8'));
  const series=(i)=>Object.fromEntries([2026,2027,2028].map(y=>[y,
    (y===2026?['2026-12-30']:y===2027?['2027-01-04','2027-05-04','2027-12-30']:['2028-01-03','2028-06-30'])
      .map((date,j)=>({date,price:100+i*10+(y-2026)*10+j}))]));
  const data={years:[2026,2027,2028],generated_at:'2028-06-30T16:00:00Z',etfs:config.map((e,i)=>({...e,status:'ok',series:series(i),lag_sessions:0})),fx:['USD','JPY','GBP'].map((code,i)=>({code,name:code,status:'ok',series:series(i)}))};
  const chart = fs.readFileSync('node_modules/chart.js/dist/chart.umd.js','utf8');
  // Keep the ETF's design tokens synchronized with the actual Pressespiegel.
  const pressCSS=fs.readFileSync('Privat/Pressespiegel/style.css','utf8');
  const pressToken=name=>{
    const match=pressCSS.match(new RegExp('--'+name+':(#[0-9a-fA-F]{3,8})'));
    assert(match,'Missing Pressespiegel token '+name);
    return match[1];
  };
  fs.mkdirSync('artifacts/screenshots',{recursive:true});

  const browser = await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
  for (const width of [320,390,550,768,1024,1440]) {
    const page = await browser.newPage({viewport:{width,height:900}});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const url = route.request().url();
      if(url.includes('chart.umd'))return route.fulfill({contentType:'application/javascript',body:chart});
      if(url.includes('etf_data.json'))return route.fulfill({contentType:'application/json',body:JSON.stringify(data)});
      return route.fulfill({contentType:'text/html',body:html});
    });
    await page.clock.setFixedTime(new Date('2028-06-30T16:00:00Z'));
    await page.goto('https://chart-test.invalid/');
    await page.waitForFunction(()=>!loading);
    await page.waitForSelector('.year-key');
    assert.equal(await page.locator('#performanceView section').first().getAttribute('aria-labelledby'),'portfolioTitle');
    await page.waitForTimeout(800);
    const theme=await page.evaluate(()=>{
      const css=getComputedStyle(document.documentElement);
      const property=k=>css.getPropertyValue(k).trim();
      return {
        bg:property('--bg'),card:property('--card'),
        text:property('--text'),muted:property('--muted'),
        line:property('--line'),accent:property('--accent'),link:property('--link'),
        body:getComputedStyle(document.body).backgroundColor,
        cardBackground:getComputedStyle(document.querySelector('.card')).backgroundColor
      };
    });
    assert.equal(theme.bg,pressToken('paper'));
    assert.equal(theme.text,pressToken('ink'));
    assert.equal(theme.muted,pressToken('muted'));
    assert.equal(theme.line,pressToken('line'));
    assert.equal(theme.accent,pressToken('accent'));
    assert.equal(theme.link,pressToken('blue'));
    assert.equal(theme.body,'rgb(244, 239, 231)');
    assert.equal(theme.cardBackground,'rgb(255, 250, 244)');
    if(width===390||width===1440){
      await page.screenshot({path:'artifacts/screenshots/etf-warm-'+width+'.png',fullPage:true});
    }
    assert.deepEqual(errors,[], 'Chart runtime errors');
    assert.equal(await page.locator('#performanceView canvas').count(),9);
    const issues = await page.evaluate(()=>{
      const issues=[];
      const tickValues=[7.200000000000001,-0.000000000001,-2.6999999999999997,0,9.25];
      const labels=['7,2 %','0 %','-2,7 %','0 %','9,25 %'];
      for(const chart of charts){
        if(tickValues.some((v,i)=>chart.options.scales.y.ticks.callback(v)!==labels[i]))issues.push('unformatted percentage axis');
        if(chart.scales.y.ticks.some(t=>! /^-?[0-9.]+(?:,[0-9]{1,2})? %$/.test(t.label)))issues.push('invalid percentage tick label');
        if(new Set(chart.scales.y.ticks.map(t=>t.label)).size!==chart.scales.y.ticks.length)issues.push('duplicate percentage labels');
        if(chart!==Chart.getChart(document.querySelector('.fx-card canvas'))){
          const label=chart.options.plugins.tooltip.callbacks.label({dataset:{label:'2027'},parsed:{y:7.200000000000001}});
          if(label!=='2027: +7,20 %')issues.push('unformatted performance tooltip');
        }
      }
      if(document.documentElement.scrollWidth>innerWidth)issues.push('horizontal overflow');
      for(const canvas of document.querySelectorAll('#performanceView canvas')){
        const c=Chart.getChart(canvas);
        if(!c||!Number.isFinite(c.scales.y.min)||!Number.isFinite(c.scales.y.max))issues.push('broken chart');
        const expected=c.data.datasets.find(d=>d.isExpected);
        if(expected&&!Number.isFinite(c.scales.y.getPixelForValue(expected.data[0].y)))issues.push('invalid forecast');
      }
      for(const card of document.querySelectorAll('#performanceView .card')){
        const rect=e=>e.getBoundingClientRect();
        const h=rect(card.querySelector('.head')),l=rect(card.querySelector('.year-legend')),c=rect(card.querySelector('.chart'));
        if(h.bottom>l.top||l.bottom>c.top)issues.push('overlapping sections');
        const title=rect(card.querySelector('.head>div')),totalElement=card.querySelector('.total');
        if(!totalElement)continue;
        const total=rect(totalElement);
        if(Math.min(title.right,total.right)>Math.max(title.left,total.left)&&Math.min(title.bottom,total.bottom)>Math.max(title.top,total.top))issues.push('overlapping header');
      }
      const fxChart=Chart.getChart(document.querySelector('.fx-card canvas'));
      const fxButtons=[...document.querySelectorAll('.fx-card .year-key')];
      fxChart.data.datasets.forEach((dataset,i)=>{
        const code=payload.fx.find(f=>f.name===dataset.label)?.code;
        const source=payload.fx.find(f=>f.code===code);
        if(!source){issues.push('missing source currency');return}
        const raw=selected().flatMap(year=>source.series[String(year)]||[]).filter(p=>Number.isFinite(p.price)&&p.price>0&&new Date(p.date+'T00:00:00Z').getUTCDay()!==0&&new Date(p.date+'T00:00:00Z').getUTCDay()!==6).sort((a,b)=>a.date.localeCompare(b.date));
        if(dataset.data[0].date!==raw[0].date)issues.push('wrong reference date');
        for(const point of dataset.data){
          const original=raw.find(p=>p.date===point.date);
          if(!original||Math.abs(point.rate*original.price-1)>1e-9||Math.abs(point.y-(raw[0].price/original.price-1)*100)>1e-8)issues.push('FX orientation mismatch');
        }
        const last=dataset.data.at(-1);
        const tooltip=fxChart.options.plugins.tooltip.callbacks.label({datasetIndex:i,raw:last,parsed:{y:last.y},dataset});
        const quote=fxQuote(code,last.rate,last.y);
        if(tooltip!==quote||!tooltip.startsWith('1 '+code+' = ')||tooltip.includes(code+'/EUR'))issues.push('ambiguous tooltip');
        if(!fxButtons[i].textContent.includes(quote))issues.push('card/tooltip mismatch');
      });
      return issues;
    });
    assert.deepEqual(issues,[],width+'px layout and FX convention');
    const currencyButton=page.locator('.fx-card .year-key').first();
    await currencyButton.click();
    assert.equal(await currencyButton.getAttribute('aria-pressed'),'false');
    await currencyButton.click();
    await page.locator('.year-key').first().click();
    await page.waitForTimeout(100);
    assert.deepEqual(errors,[]);
    await page.locator('#from').evaluate(e=>{e.value=e.max;e.dispatchEvent(new Event('input'))});
    await page.waitForTimeout(500);
    assert.equal(await page.locator('.card:not(.fx-card) .year-key').count(),8);
    assert.deepEqual(errors,[]);
    await page.locator('#from').evaluate(e=>{e.value=0;e.dispatchEvent(new Event('input'))});
    const menuPositions=()=>page.evaluate(()=>['#performanceTab','.settings','#yearControls'].map(selector=>{
      const {x,y,width,height}=document.querySelector(selector).getBoundingClientRect();
      return [x+scrollX,y+scrollY,width,height];
    }));
    const positions=await menuPositions();
    assert.equal(await page.locator('#performanceOptions').isVisible(),true);
    assert.equal(await page.locator('.settings :is(button,select):visible').count(),0);
    assert.ok(await page.locator('#forecastEuro').isDisabled());
    assert.ok(await page.locator('#longMode').isDisabled());
    await page.locator('#forecastTab').click();
    assert.equal(await page.locator('#performanceOptions').isVisible(),false);
    assert.deepEqual(await menuPositions(),positions);
    assert.ok(await page.locator('#forecastEuro').isEnabled());
    assert.equal(await page.locator('.settings button:visible').count(),2);
    assert.equal(await page.locator('.settings select:visible').count(),0);
    assert.equal(await page.locator('#forecastView canvas').count(),8);
    assert.equal(await page.locator('nav.view-switch button').count(),3);
    assert.match(await page.locator('#forecastPortfolioGrid').innerText(),/Kaufkurs/);
    assert.equal(await page.locator('#forecastView section').first().getAttribute('aria-labelledby'),'forecastPortfolioTitle');
    assert.equal(await page.locator('#forecastPortfolioGrid .target-gap').count(),0);
    await page.locator('.actual-details summary').click();
    assert.match(await page.locator('.actual-details').innerText(),/Kaufkurs/);
    await page.locator('.actual-details summary').click();
    assert.equal(await page.locator('#forecastExtraGrid .estimate').count(),1);
    assert.equal(await page.locator('.estimate details').count(),0);
    assert.ok(await page.evaluate(()=>charts.at(-1).data.datasets.at(-1).isEstimate));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'forecast overflow');
    assert.deepEqual(await page.evaluate(()=>{
      const issues=[];
      if(document.documentElement.scrollWidth>innerWidth)issues.push('forecast overflow');
      if(selected().join(',')!=='2027,2028')issues.push('year selection');
      for(const chart of charts){
        for(const [i,d] of chart.data.datasets.entries()){
          if(!d.isTarget){
            const line=chart.getDatasetMeta(i).dataset;
            if(line.options.borderDash?.length||line.segments.some(seg=>seg.style?.borderDash?.length))issues.push('dashed forecast');
          }
          if(!d.isTarget&&!d.isEstimate){
            if(d.data.at(-1)?.date!==d.label+'-12-31')issues.push('missing year end');
          }
          if(chart.options.plugins.tooltip.callbacks.label({dataset:d,parsed:{y:1234.560000000001}})!==d.label+': '+fullEuro(1234.56))issues.push('unformatted forecast tooltip');
          if(chart.options.scales.y.ticks.callback(1234.560000000001)!==euro(1235))issues.push('unformatted forecast axis');
          if(d.isTarget&&(d.clip!==false||chart.width-chart.getDatasetMeta(i).data[0].x<7))issues.push('clipped target');
        }
      }
      return issues;
    }),[]);
    assert.ok(await page.evaluate(()=>{
      const rows=charts[6].data.datasets[0].data;
      return depositDates(2027).every(day=>{
        const date=asDate(Date.UTC(2027,0,1)+day*DAY);
        const [before,after]=rows.filter(r=>r.date===date);
        return Math.abs(after.y-before.y-1000)<1e-8;
      });
    }));
    await page.locator('#forecastGrid .year-key').first().click();
    assert.equal(await page.locator('#forecastGrid .year-key').first().getAttribute('aria-pressed'),'false');
    if(width===390||width===1440)await page.screenshot({path:'artifacts/screenshots/etf-prognose-'+width+'.png',fullPage:true});
    assert.equal(await page.locator('#forecastBreakdown').count(),0);
    assert.doesNotMatch(await page.locator('#status').innerText(),/Beispielrechnung mit fiktiven Startwerten/);
    assert.equal(await page.locator('#forecastStartNote').count(),0);
    assert.equal(await page.locator('#weightRows').count(),0);
    assert.equal(await page.locator('#forecastEuro').getAttribute('aria-pressed'),'true');
   await page.locator('#forecastPercent').click();
   assert.ok(await page.evaluate(()=>charts.length===8&&document.documentElement.scrollWidth<=innerWidth&&charts.every(c=>
     c.options.scales.y.ticks.callback(1.25)==='1,25 %'&&
     c.options.plugins.tooltip.callbacks.label({dataset:{label:'Test'},parsed:{y:1.25999}})==='Test: +1,26 %'&&
     c.data.datasets.every(d=>d.isTarget?d.data[0].y>0&&d.data[0].y<15:d.data[0].y===0&&d.data.at(-1).date===d.label+'-12-31')
   )));
   await page.locator('#forecastEuro').click();
   assert.ok(await page.evaluate(()=>charts.every(c=>c.options.scales.y.ticks.callback(100)===euro(100))));
   await page.locator('#longTab').click();
    assert.equal(await page.locator('#performanceOptions').isVisible(),false);
    assert.equal(await page.locator('#milestones .mile-row b').last().textContent(),'02/2051');
    assert.equal(await page.locator('#longSummary .model-metric').count(),3);
    assert.deepEqual(await page.locator('#longSummary .model-metric > .meta:first-of-type').allTextContents(),['4,52 % p.a. · Durchschnittliche Renditeannahme gemäß Sparplan','7,52 % p.a. · Durchschnittliche Renditeannahme gemäß Sparplan','10,52 % p.a. · Durchschnittliche Renditeannahme gemäß Sparplan']);
    assert.deepEqual(await page.evaluate(()=>{
      const c=Chart.getChart(document.querySelector('#longCanvas'));
      return [c.options.scales.y.ticks.callback(1234.560000000001)===euro(1235),c.options.plugins.tooltip.callbacks.label({dataset:{label:'Basis'},parsed:{y:1234.560000000001}})==='Basis: '+fullEuro(1234.56),c.options.scales.x.ticks.callback(2052)==='2051'&&c.options.plugins.tooltip.callbacks.title([{parsed:{x:2052}}])==='31.12.2051'];
    }),[true,true,true]);
    assert.equal(await page.locator('#longAtxSummary').count(),0);
    assert.deepEqual(await menuPositions(),positions);
    assert.ok(await page.locator('#from').isDisabled());
    assert.ok(await page.locator('#to').isDisabled());
    assert.ok(await page.locator('#forecastPercent').isDisabled());
    assert.ok(await page.locator('#longMode').isEnabled());
    assert.ok(await page.locator('#longMode').isVisible());
    assert.ok(await page.locator('#longInflation').isHidden());
    assert.equal(await page.locator('.settings button:visible').count(),0);
    assert.equal(await page.locator('#longInflation').isEnabled(),false);
    assert.equal(await page.locator('#longInflation').inputValue(),'2');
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
    }),'stacked chart mismatch');
    await checkStack();
    const nominal=await page.locator('#longSummary .model-big').nth(1).innerText();
    assert.ok(await page.locator('#longInflation').isDisabled());
    await page.locator('#longMode').selectOption('real');
    assert.equal(await page.locator('#milestones .mile-row b').last().textContent(),'–');
    assert.equal(await page.locator('#longMode').inputValue(),'real');
    assert.equal(await page.locator('#longInflation').isEnabled(),true);
    assert.ok(await page.locator('#longInflation').isVisible());
    assert.deepEqual(await menuPositions(),positions);
    assert.notEqual(await page.locator('#longSummary .model-big').nth(1).innerText(),nominal);
    assert.deepEqual(await page.locator('#longInflation option:not([disabled])').evaluateAll(options=>options.map(o=>[o.value,o.textContent])),[['1.5','1,5 %'],['2','2,0 %'],['2.5','2,5 %']]);
    assert.equal(await page.locator('#longInflation').evaluate(o=>o.value),'2');
    assert.equal(await page.locator('#longSavingsRows tr').count(),7);
    assert.equal(await page.locator('#longBreakdown .model-metric').count(),1);
    const realValues=[];
    for(const choice of ['1.5','2','2.5']){
      await page.locator('#longInflation').selectOption(choice);
      const value=await page.locator('#longSummary .model-big').nth(1).innerText();
      assert.equal(value,await page.evaluate(()=>euro(longProjection(0,false,Number(document.getElementById('longInflation').value)/100).at(-1).value)));
      assert.equal(await page.locator('#longBreakdown .model-big').innerText(),value);
      await checkStack();
      realValues.push(Number(value.replace(/[^0-9]/g,'')));
    }
    assert.ok(realValues[0]>realValues[1]&&realValues[1]>realValues[2]);
    await page.locator('#longInflation').selectOption('2');
    await page.locator('#longMode').selectOption('nominal');
    assert.equal(await page.locator('#longSummary .model-big').nth(1).innerText(),nominal);
    assert.equal(await page.locator('#longBreakdown .model-big').innerText(),nominal);
    await checkStack();
    await page.locator('#longMode').selectOption('real');
    await checkStack();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if(width===390||width===1440)await page.screenshot({path:'artifacts/screenshots/etf-langfrist-'+width+'.png',fullPage:true});
    await page.locator('#performanceTab').click();
    assert.equal(await page.locator('#performanceOptions').isVisible(),true);
    assert.equal(await page.locator('#performanceView canvas').count(),9);
    assert.deepEqual(errors,[]);
    console.log('PASS '+width+'px: 9 real charts, no overlaps, year toggle and range selection');
    await page.close();
  }
  // Before the reset: no 2025/2026 or fake course curves, projection still works.
  const before=await browser.newPage({viewport:{width:390,height:844}});
  await before.clock.setFixedTime(new Date('2026-12-22T13:00:00Z'));
  await before.route('**/*',route=>{
    const url=route.request().url();
    if(url.includes('chart.umd'))return route.fulfill({contentType:'application/javascript',body:chart});
    if(url.includes('etf_data.json'))return route.fulfill({status:503,body:'Unavailable'});
    return route.fulfill({contentType:'text/html',body:html});
  });
  await before.goto('https://chart-test.invalid/');
  await before.waitForFunction(()=>typeof loading!=='undefined'&&!loading);
  assert.ok(await before.locator('#yearControls').isHidden());
  assert.equal(await before.locator('#toLabel').innerText(),'2027');
  await before.locator('#forecastTab').click();
  assert.equal(await before.locator('#forecastView canvas').count(),8);
  assert.ok(await before.evaluate(()=>charts.every(c=>c.data.datasets[0].data.at(-1).date==='2027-12-31'&&c.getDatasetMeta(0).dataset.segments.every(s=>!s.style?.borderDash?.length)&&c.data.datasets[1].data.length===1)));
  assert.doesNotMatch(await before.locator('#status').innerText(),/Beispielrechnung mit fiktiven Startwerten/);
  assert.doesNotMatch(await before.locator('#forecastView').innerText(),/Noch nicht begonnen/);
  await before.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
  await before.evaluate(()=>renderForecast());
  assert.equal(await before.locator('#forecastGrid .year-range').count(),12);
  assert.ok(await before.evaluate(()=>[...document.querySelectorAll('#forecastView article')].every(card=>
    card.querySelector('.total-label').textContent==='Geschätzter Ist-Wert' &&
    card.querySelector('.total-value').textContent===card.querySelector('.year-range strong').textContent)));
  assert.match(await before.locator('#forecastGrid .total-value').first().innerText(),/12.998,12/);
  assert.ok(await before.evaluate(()=>[...document.querySelectorAll('#forecastView article')].every(card=>{
    const amounts=card.innerText.match(/€\s*[\d.,]+/g);
    return amounts?.length===(card.closest('#forecastExtraGrid')?3:4) && amounts.every(amount=>/,\d{2}$/.test(amount.trim()));
  })), 'Forecast amounts must include cents');
  assert.equal(await before.locator('.estimate').count(),0);
  let requests=0;
  before.on('request',r=>{if(r.url().includes('etf_data.json'))requests++});
  await before.goto('https://chart-test.invalid/?demo=1');
  await before.waitForFunction(()=>typeof loading!=='undefined'&&!loading);
  // Legacy preview URLs must load the regular feed and respect the real date.
  assert.doesNotMatch(await before.locator('#status').innerText(),/Vorschau/);
  assert.equal(await before.locator('#toLabel').innerText(),'2027');
  assert.equal(requests,1);
  assert.equal(await before.locator('#status a').count(),0);
  await before.locator('#forecastTab').click();
  assert.ok(await before.evaluate(()=>charts.every(c=>c.data.datasets[0].data.at(-1).date==='2027-12-31'&&c.getDatasetMeta(0).dataset.segments.every(s=>!s.style?.borderDash?.length))));
  await before.close();
  // Valid simulated data: all modeled executions through June, plus common closing quote.
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:900}});
    const today='2027-06-30';
    const validData={...data,years:[2026,2027],generated_at:today+'T16:00:00Z',etfs:config.map((e,i)=>({
      ...e,status:'ok',lag_sessions:0,series:{2026:[{date:'2026-12-30',price:100+i}],2027:[]}
    }))};
    await page.clock.setFixedTime(new Date(today+'T16:00:00Z'));
    await page.route('**/*',route=>{
      const url=route.request().url();
      if(url.includes('chart.umd'))return route.fulfill({contentType:'application/javascript',body:chart});
      if(url.includes('etf_data.json'))return route.fulfill({contentType:'application/json',body:JSON.stringify(validData)});
      return route.fulfill({contentType:'text/html',body:html});
    });
    const dates=['2027-01-04','2027-02-02','2027-03-02','2027-04-02','2027-05-03','2027-06-02',today];
    validData.benchmarks=['EUNL.DE','SPYI.DE'].map(ticker=>({ticker,series:{2026:[{date:'2026-12-30',price:100}],2027:dates.map(date=>({date,price:100}))}}));
    validData.etfs.forEach((e,i)=>{
      e.series[2026][0].price=[755.62,61.98,107.55,44.955,217.4,8.0,134.08][i];
      e.series[2027]=dates.map((date,j)=>({date,price:e.series[2026][0].price*(1.015+.009*j)}));
    });
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('https://chart-test.invalid/');
    await page.waitForFunction(()=>!loading);
    await page.locator('#forecastTab').click();
    assert.equal(await page.locator('#forecastPortfolioGrid .target-gap').count(),1);
    assert.ok(await page.evaluate(()=>{
      const g=estimateGroup(assets,payload.etfs,todayISO()),gap=document.querySelector('.target-gap');
      return !g.error&&gap.textContent.includes(fullEuro(Math.abs(Math.round((g.value-g.plan)*100)/100)))&&gap.textContent.includes(g.value>g.plan?'über Soll':'unter Soll');
    }));
    await page.locator('.comparison summary').click();
    assert.equal(await page.locator('.compare-row').count(),3);
    assert.match(await page.locator('.comparison').innerText(),/36.818,56/);
    await page.locator('.comparison summary').click();
    assert.equal(await page.locator('.actual-details').getAttribute('open'),null);
    await page.locator('.actual-details summary').click();
    assert.match(await page.locator('.actual-details').innerText(),/Quartalsabgleich ausstehend/);
    assert.match(await page.locator('.actual-details').innerText(),/6.000,00/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(width===390||width===1440){
      await page.locator('#forecastPortfolioGrid .card').screenshot({path:'artifacts/screenshots/etf-overview-expanded-'+width+'.png'});
      await page.locator('.actual-details summary').click();
      await page.evaluate(()=>scrollTo(0,0));
      await page.screenshot({path:'artifacts/screenshots/etf-overview-'+width+'.png'});
    }
    await page.locator('#forecastPercent').click();
    assert.equal(await page.locator('#forecastPortfolioGrid .target-gap').count(),0);
    assert.equal(await page.locator('.actual-details').count(),1);
    assert.deepEqual(errors,[]);
    console.log('PASS '+width+'px portfolio first, real-value gap and expandable yearly breakdown');
    await page.close();
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
