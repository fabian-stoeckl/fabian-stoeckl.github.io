const {checkData}=require('../scripts/monitor-etf.cjs'),assert=require('node:assert/strict');
const date='2027-01-11T08:00:00Z',now=Date.parse(date);
const sessions=['2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08','2027-01-11'].map(date=>({date,close:date+'T16:30:00Z'}));
const item=date=>({series:{2027:[{date,price:100}]}});
const fx=['USD','JPY','GBP','CHF','AUD','CNY','KRW','TWD'].map(code=>({code,...item('2027-01-08')}));
const payload={xetra_session_closes:sessions,etfs:[{ticker:'X',...item('2027-01-06')}],fx};
assert.deepEqual(checkData(payload,now,['X']),[]); // Exactly two missed sessions; weekend excluded
assert.match(checkData({...payload,etfs:[{ticker:'X',...item('2027-01-05')}]},now,['X'])[0],/3 Xetra/);
assert.match(checkData({...payload,etfs:[]},now,['X'])[0],/keine gültigen Kurse/);
assert.match(checkData({...payload,xetra_session_closes:sessions.slice(0,-1)},now,['X'])[0],/kalender/);
assert.match(checkData({...payload,fx:fx.slice(1)},now,['X'])[0],/USD/);
console.log('PASS monitor freshness, tolerance, weekends, missing quotes and calendar horizon');
