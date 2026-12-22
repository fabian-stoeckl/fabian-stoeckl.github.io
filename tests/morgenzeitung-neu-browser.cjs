'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const [latestFixtureDay,olderFixtureDay]=JSON.parse(fs.readFileSync('Privat/Pressespiegel/data/index.json','utf8')).dates;
assert.ok(latestFixtureDay&&olderFixtureDay,'Date switching needs two indexed editions');
const fixtureArticle=(day,name)=>({
 id:createHash('sha256').update('browser-fixture-'+day+'-'+name).digest('hex').slice(0,16),
 title:'Fixture article: '+name,
 url:'https://example.org/pressespiegel/'+day+'/'+name,
 source:'Browser fixture',
 published_at:day,
 summary:'This synthetic analysis supplies stable article data for the browser checks.',
 topic:'Browser test',
 article_type:'analysis',
 evidence_level:'read'
});
const novelCases=[
 ['perspective-one','A source-based counterintuitive link between productive innovation and public policy.'],
 ['perspective-two','A documented unconventional perspective on familiar economic trade-offs and institutions.']
];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  for(const width of [390,1440]){
   const context=await browser.newContext({viewport:{width,height:900}});
   const page=await context.newPage(),errors=[];
   const issues=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>localStorage.setItem('morgenzeitung:github-token:v1','github_pat_'+'A'.repeat(42)));
   await page.route('https://api.github.com/**',async route=>{
    const req=route.request(),url=new URL(req.url());
    let response;
    if(url.pathname.endsWith('/lernmonitoring.md')&&width===390){
     await route.fulfill({status:404,json:{message:'Not Found'}});return;
    }
    if(url.pathname.includes('/contents/morgenzeitung-neu/')){
     const responseText=url.pathname.endsWith('lernmonitoring.md')?'Lernbilanz · Morgenzeitung Neu\nNoch nicht beurteilbar.':url.pathname.endsWith('begruendungsvorschlaege.json')?JSON.stringify({version:1,suggestions:['Zu juristisch für ein Randthema'],general_suggestions:['Beim Thema Klima interessieren mich Investitionssignale statt bloßer Zielvorgaben.','Bitte mehr empirische Vergleiche zu europäischen Industriemaßnahmen.']}):url.pathname.endsWith('interessen.md')?'Ich interessiere mich für gut belegte Analysen und neue wirtschaftliche Erkenntnisse.':'28.10.2026: Startbeschreibung aus früherem Feedback übernommen.';
     response={content:Buffer.from(responseText).toString('base64')};
    }else if(req.method()==='POST'&&url.pathname.endsWith('/issues')){
     const body=req.postDataJSON();
     response={...body,number:50+issues.length,html_url:'https://github.com/fabian-stoeckl/morgenzeitung-feedback/issues/'+(50+issues.length),updated_at:'2026-10-28T16:00:00Z'};
     issues.push(response);
    }else if(req.method()==='PATCH'&&/\/issues\/\d+$/.test(url.pathname)){
     const n=Number(url.pathname.split('/').at(-1)),idx=issues.findIndex(x=>x.number===n);
     const patch=req.postDataJSON();
     assert.notEqual(idx,-1,'PATCH must update an existing private Issue');
     issues[idx]={...issues[idx],...patch,updated_at:'2026-10-29T03:00:00Z'};
     response=issues[idx];
    }else if(/\/issues\/\d+$/.test(url.pathname)){
     response=issues.find(x=>x.number===Number(url.pathname.split('/').at(-1)))||{message:'not found'};
    }else if(url.pathname.endsWith('/issues')){
     response=issues;
    }else{
     response={private:true,full_name:'fabian-stoeckl/morgenzeitung-feedback'};
    }
    await route.fulfill({status:200,json:response});
   });
   await page.route(/\/Privat\/Pressespiegel\/data\/\d{4}-\d{2}-\d{2}\.json(?:\?.*)?$/,async route=>{
     const response=await route.fetch();
     const sample=await response.json();
     // Exercise positive and negative cases independently of real editorial selection.
     // Only browser-intercepted responses change; actual issue files are verified separately.
     if(sample.date===olderFixtureDay){
       sample.articles=[fixtureArticle(olderFixtureDay,'no-markers')];
       await route.fulfill({response,json:sample});
       return;
     }
     if(sample.date!==latestFixtureDay){
       await route.fulfill({response,json:sample});
       return;
     }
     sample.headlines=[{...fixtureArticle(latestFixtureDay,'headline'),region:'Österreich'}];
     sample.articles=[fixtureArticle(latestFixtureDay,'ordinary'),...novelCases.map(([name,reason])=>({
       ...fixtureArticle(latestFixtureDay,name),new_perspective:reason
     }))];
     sample.articles[0].related_article={title:'Independent follow-up',source:'Another publisher',url:'https://example.org/follow-up'};
     sample.articles[0].counterposition={
       title:'Alternative study: properly designed wealth taxes can work',
       summary:'An independent original analysis argues that carefully designed wealth taxes can fund public priorities, while noting that avoidance and administrative difficulties require concrete safeguards.',
       source:'Independent Institute',kind:'Analysis',published_at:'2024-03-01',
       url:'https://evidence.example.org/independent-analysis',evidence_level:'read'
     };
     sample.preview=false; // Synthetic real-edition correction fixture.
     sample.articles[0].correction={
       corrected_at:'2026-10-29T12:00:00+01:00',
       previous_summary:'Falsche ursprüngliche Zusammenfassung',
       note:'Eine unzutreffende Behauptung wurde berichtigt.',
       source_url:'https://example.org/evidence'
     };
     await route.fulfill({response,json:sample});
   });
   const root=(process.env.PREVIEW_URL||'http://127.0.0.1:8766')+'/Privat/Pressespiegel/';
   await page.goto(root);
   await page.waitForSelector('#feedback-section:not([hidden])');
   assert.equal(await page.locator('.value-proposition').count(),0,'Classic reader has no promotional introduction');
   assert.doesNotMatch(await page.locator('#publication-status').innerText(),/Archivierte Beispielausgabe|keine neue Recherche|kein Nachweis für das neue Lernkonzept/);
   assert.equal(await page.locator('#feedback').isVisible(),true,'Open feedback is always visible');
   await page.locator('#tab-headlines').click();
   assert.deepEqual(await page.locator('.tabs button').evaluateAll(nodes=>nodes.map(n=>n.id)),['tab-headlines','tab-articles']);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No horizontal overflow');
   const general=page.locator('#feedback');
   const freeComment='Freie eigene Begründung zur Artikelwahl.';
   assert.equal(await page.locator('#feedback-form .feedback-suggestions').count(),0);
   await general.fill(freeComment);
   await page.locator('#tab-articles').click();
   assert.equal(await page.locator('#feedback-form .feedback-suggestions').count(),0);
   assert.equal(await general.inputValue(),freeComment);
   assert.equal(await page.locator('#articles').isVisible(),true);
   const fixtureArticleCount=1+novelCases.length;
   assert.equal(await page.locator('#neues').isVisible(),true,'Neues appears only with editorial selections');
   assert.equal(await page.locator('#neues > h2').innerText(),'Neues');
   assert.equal(await page.locator('#neues article').count(),2,'Only the selected two articles appear under Neues');
   assert.equal(await page.locator('#articles article').count(),fixtureArticleCount,'No duplicated or lost article');
   assert.equal(await page.locator('#articles > .lead-grid article, #articles > .article-list article').count(),fixtureArticleCount-novelCases.length,
     'Neues items must not reappear in the ordinary article list');
   assert.equal(await page.locator('#neues article .new-perspective-rationale').count(),2);
   assert.equal(await page.locator('#neues').evaluate(el=>el.nextElementSibling.classList.contains('section-save')),true,
     'Neues must be at the END of Vertiefungen, before the shared save button');
   const firstNovelId=await page.locator('#neues article').first().getAttribute('data-article-id');
   assert.equal(await page.locator('#neues article').first().getAttribute('data-section'),'Vertiefungen');
   assert.equal(await page.locator('#articles .article-correction').count(),1);
   assert.match(await page.locator('#articles .article-correction').innerText(),/unzutreffende Behauptung wurde berichtigt/);
   assert.equal(await page.getByRole('link',{name:'Beleg zur Berichtigung'}).getAttribute('href'),'https://example.org/evidence');
   await page.locator('#articles .correction-history summary').first().click();
   assert.equal(await page.getByText('Falsche ursprüngliche Zusammenfassung').count(),1);
   assert.equal(await page.getByText('Weiterer Beitrag zum Thema:').count(),1,'Related reporting is separately marked');
   assert.equal(await page.getByRole('link',{name:'Independent follow-up'}).getAttribute('href'),'https://example.org/follow-up');
   const opposing=page.locator('#articles article').first().locator('.article-counterposition');
   assert.equal(await opposing.count(),1,'Only one counterposition is shown under its parent article');
   assert.equal(await opposing.locator('h3 a').innerText(),'Alternative study: properly designed wealth taxes can work');
   assert.equal(await opposing.locator('h3 a').getAttribute('href'),'https://evidence.example.org/independent-analysis');
   assert.match(await opposing.locator('.counterposition-summary').innerText(),/carefully designed wealth taxes/);
   assert.match(await opposing.locator('.counterposition-meta').innerText(),/Independent Institute/);
   assert.match(await opposing.locator('.counterposition-meta').innerText(),/2024/);
   assert.equal(await opposing.locator('.counterposition-claim,.counterposition-argument').count(),0,
     'No assistant-authored rebuttal paragraphs should be rendered');
   assert.equal(await opposing.evaluate(el=>el.nextElementSibling.classList.contains('ratings')),true,
     'Contrary source must appear below the article but directly before the single rating');
   assert.equal(await page.locator('#articles .article-counterposition').count(),1,
     'No detached second article or extra rating created');
   const correctedId=await page.locator('#articles article').first().getAttribute('data-article-id');
   const group=page.locator('#articles .ratings').first();
   await group.locator('input[type=radio][value="Sehr relevant"]').check();
   await page.locator('#neues article .ratings').first()
     .locator('input[type=radio][value="Teilweise relevant"]').check();
   assert.equal(await group.locator('.rating-reason').evaluate(el=>el.open),true);
   assert.equal(await group.getByText('Deine Begründung').count(),0);
   assert.equal(await group.getByText('Optionale Gründe auswählen; eigener Text bleibt separat:').count(),0);
   await group.locator('.v3-reason-choice').first().click();
   await group.locator('.personal-reason-choice').first().click();
   await page.locator('#feedback-form button[type=submit]').click();
   await page.waitForFunction(()=>document.querySelector('#feedback-status').textContent.includes('auf GitHub gespeichert.'));
   assert.equal(issues.length,1);
   assert.match(issues[0].body,/MORGENZEITUNG_NEU_FEEDBACK_V1/);
   const payload=JSON.parse(issues[0].body.slice(issues[0].body.indexOf('\n')+1));
   assert.ok(payload.ratings.length>=1&&payload.comment.includes(freeComment));
   assert.ok(payload.ratings.some(r=>r.id===correctedId),'Correction retains same article rating identity');
   assert.ok(payload.ratings.some(r=>r.id===firstNovelId&&r.section==='Vertiefungen'&&r.rating==='Teilweise relevant'),
     'Neues feedback must persist under original article ID and same Vertiefungen section');
   assert.ok(!('comment_suggestions' in payload));
   assert.ok(payload.ratings.some(r=>r.suggested_reasons?.includes('Zu juristisch für ein Randthema')));
   // A selected article template edited substantially is no longer tagged as
   // an exact template line. The authored addition remains in the issue.
   const quotedReason=await group.locator('.personal-reason-choice').first().innerText();
   const reasonField=group.locator('.rating-reason textarea');
   await reasonField.fill((await reasonField.inputValue()).replace(quotedReason,
     quotedReason+' und mit einer konkreten rechtlichen Einordnung.'));
   await page.locator('#feedback-form button[type=submit]').click();
   await page.waitForFunction(()=>document.querySelector('#feedback-status').textContent.includes('aktualisiert.'));
   const revisedRating=JSON.parse(issues[0].body.slice(issues[0].body.indexOf('\n')+1));
   assert.ok(revisedRating.ratings.find(r=>r.id===correctedId)?.reason.includes('konkreten rechtlichen Einordnung'));
   assert.ok(!revisedRating.ratings.find(r=>r.id===correctedId)?.suggested_reasons?.includes(quotedReason),
     'Edited article explanation is not saved as an exact clicked template');
   // Each entry point must persist the hidden tab as well as the visible one.
   const headline=page.locator('#headlines article').first();
   const headlineId=await headline.getAttribute('data-article-id');
   for(const [tab,selector] of [
     ['headlines','#headlines .section-save button'],
     ['articles','#articles .section-save button'],
     ['headlines','#feedback-form button[type=submit]'],
     ['articles','#feedback-form button[type=submit]']
   ]){
     const key=tab+' '+selector;
     await page.locator('#tab-headlines').click();
     await headline.locator('input[value="Sehr relevant"]').check();
     await headline.locator('.rating-reason textarea').fill('Meldung '+key);
     await page.locator('#tab-articles').click();
     await reasonField.fill('Analyse '+key);
     await general.fill(freeComment+' '+key);
     await page.locator('#tab-'+tab).click();
     const save=page.locator(selector);
     assert.equal(await save.innerText(),'Feedback speichern');
     await save.click();
     await page.waitForFunction(()=>document.querySelector('#feedback-status').textContent.includes('aktualisiert.'));
     assert.equal(issues.length,1);
     const data=JSON.parse(issues[0].body.slice(issues[0].body.indexOf('\n')+1));
     assert.equal(data.comment,freeComment+' '+key);
     assert.ok(data.ratings.some(r=>r.id===headlineId&&r.section==='Heute wichtig'&&r.rating==='Sehr relevant'&&r.reason==='Meldung '+key));
     assert.ok(data.ratings.some(r=>r.id===correctedId&&r.section==='Vertiefungen'&&r.reason==='Analyse '+key));
     assert.ok(data.ratings.some(r=>r.id===firstNovelId&&r.rating==='Teilweise relevant'));
   }
   // A short edition with no optional metadata must not render empty sections.
   await page.locator('#date').selectOption(olderFixtureDay);
   await page.waitForFunction(date=>{
     const formatted=new Intl.DateTimeFormat('de-AT',{dateStyle:'full',timeZone:'Europe/Vienna'})
       .format(new Date(date+'T12:00:00Z'));
     return document.querySelector('#edition-meta').textContent.includes(formatted)&&!document.querySelector('#neues');
   },olderFixtureDay);
   assert.equal(await page.locator('#neues').count(),0,'An edition with one unmarked article shows no Neues section');
   assert.equal(await page.locator('#articles .article-counterposition').count(),0,
     'Historical issues without counterposition metadata show no stray alternative boxes');
   await page.locator('#date').selectOption(latestFixtureDay);
   await page.waitForSelector('#neues');
   assert.equal(await page.locator('#neues article').count(),2,'Switching back restores exactly the selected items');
   assert.equal(await page.locator('#articles .article-counterposition').count(),1,
     'Returning to the latest edition re-creates just the original linked counterposition');
   await page.getByRole('link',{name:/Meine Präferenzen/}).first().click();
   await page.waitForURL(/praeferenzen.html/);
   await page.waitForSelector('#profile-text:not([hidden])');
   assert.match(await page.locator('#profile-text').innerText(),/wirtschaftliche Erkenntnisse/);
   assert.ok((await page.locator('#profile-changes').innerText()).includes('Startbeschreibung'));
   assert.equal(await page.locator('#preference-comment').isVisible(),true);
   await page.waitForFunction(()=>!document.querySelector('#learning-monitor').textContent.includes('geladen'));
   assert.match(await page.locator('#learning-monitor').innerText(),
     width===390?/Noch keine Lernbilanz vorhanden/:/Noch nicht beurteilbar/);
   assert.equal(await page.locator('#learning-monitor').isVisible(),true);

   await page.waitForSelector('#preference-comment-form .feedback-suggestions-private button');
   assert.equal(await page.locator('#preference-comment-form .feedback-suggestions-private button').count(),2,
     'Authenticated user sees private personal suggestions on preferences page');
   const prefSuggestion=await page.locator('.feedback-suggestions button').first().innerText();
   await page.locator('.feedback-suggestions button').first().click();
   const prefPrivate=page.locator('#preference-comment-form .feedback-suggestions-private button').first();
   const adaptiveText=await prefPrivate.innerText();
   await prefPrivate.click();
   const pref=page.locator('#preference-comment');
   await pref.fill((await pref.inputValue())+'\nEigenständiger Hinweis von der Präferenzseite.');
   await page.locator('#preference-comment-form button[type=submit]').click();
   await page.waitForFunction(()=>document.querySelector('#preference-comment-status').textContent.startsWith('Gespeichert.'));
   const revised=JSON.parse(issues[0].body.slice(issues[0].body.indexOf('\n')+1));
   assert.deepEqual(revised.comment_suggestions,[prefSuggestion,adaptiveText],
     'Private suggestion click is tagged but independently written line remains untagged');
   assert.ok(revised.comment.includes(freeComment));
   assert.ok(revised.comment.includes('Eigenständiger Hinweis von der Präferenzseite.'));
   await page.evaluate(async()=>{
     DirectFeedback.clearToken();
     await FeedbackSuggestions.loadPrivateSuggestions('');
   });
   assert.equal(await page.locator('#preference-comment-form .feedback-suggestions-private button').count(),0,
     'Disconnect removes all personalized template buttons');
   assert.ok(await page.locator('#preference-comment-form .feedback-suggestions > button').count()>=6,
     'Default templates and free input remain usable without a private GitHub token');
   assert.deepEqual(errors,[],'No JS page errors');
   await context.close();
  }
 }finally{await browser.close();}
 console.log('PASS: 390px and 1440px classic reader, review codes, open feedback and private description');
})().catch(err=>{console.error(err);process.exitCode=1;});
