const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('Privat/ETFs/index.html','utf8');
const source=html.slice(html.indexOf('function fxPoints('),html.indexOf('function renderFx('));
const {fxPoints,fxQuote}=new Function('todayISO',source+';return {fxPoints,fxQuote}')(()=>new Date().toISOString().slice(0,10));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9, `${a} != ${b}`);
const fixture=(a,b)=>({code:'USD',status:'ok',quote_units:'foreign_per_eur',series:{'2025':[{date:'2025-11-03',price:1/a},{date:'2025-11-04',price:1/b}]}});
close(fxPoints(fixture(.80,.88),[2025]).at(-1).change,10);
close(fxPoints(fixture(.80,.72),[2025]).at(-1).change,-10);
const p=fxPoints(fixture(.8675,.87859),[2025]);close(p.at(-1).eurPerUnit,.87859);close(p.at(-1).change,(.87859/.8675-1)*100);
assert.equal(fxQuote('USD',p.at(-1).eurPerUnit,p.at(-1).change),'1 USD = 0,87859 EUR (+1,28%)');
const rawUp={series:{'2025':[{date:'2025-11-03',price:1},{date:'2025-11-04',price:1.1}]}};
close(fxPoints(rawUp,[2025]).at(-1).change,-100/11);
assert.notEqual(fxPoints(rawUp,[2025]).at(-1).change,-10);
const dates={series:{'2025':[{date:'2025-11-04',price:2},{date:'2025-11-03',price:1},{date:'2025-11-02',price:10},{date:'2025-11-08',price:10},{date:'2025-11-05',price:0},{date:'2025-11-06',price:null},{date:'2025-11-03',price:1}],'2026':[{date:'2026-01-02',price:4},{date:'2026-01-03',price:8},{date:'2026-01-05',price:2},{date:'2026-02-30',price:2},{date:'2099-01-01',price:3}]}};
assert.deepEqual(fxPoints(dates,[2025]).map(p=>p.date),['2025-11-03','2025-11-04']);
const only2026=fxPoints(dates,[2026]);assert.equal(only2026[0].date,'2026-01-02');close(only2026[0].change,0);close(only2026.at(-1).change,100);
const both=fxPoints(dates,[2026,2025]);assert.equal(both[0].date,'2025-11-03');close(both.at(-1).change,-50);
assert.deepEqual(fxPoints({...dates,quote_units:'eur_per_foreign'},[2025]),[]);
assert.deepEqual(fxPoints(dates,[]),[]);
for(const code of ['KRW','TWD'])assert.ok(fxQuote(code,.0006622516556,9.037).startsWith('1 '+code+' = 0,000662252 EUR (+9,04%)'));
console.log('PASS FX sanity A/B/C, reciprocal non-linearity, quote formatting, invalid/weekend dates, sorting, deduplication, 2025/single-year/multi-year references');


assert.ok(fxQuote('USD',1,-0.00001).endsWith('(+0,00%)'));
