/* Current launch, privacy and subject roster. External services stay blocked. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.CODEX_NODE_MODULES||'C:/Users/darsh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright'));
const root=path.resolve(__dirname,'..'),out=process.env.HEALTH_OUTPUT||path.join(root,'qa/results/platform-health');fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname.replace(/^\/$/,'/index.html')));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).on('error',()=>res.writeHead(404).end()).pipe(res);});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});const report={scope:'Isolated Chrome/Chromium browser profiles; no AI calls, sign-in or camera.',cases:[]};
 try{
  for(const excellence of ['0','1'])for(const width of [1440,768,390,320]){
   const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});await context.route(/^https?:\/\/(?!127\.0\.0\.1(?::|\/))/,r=>r.abort());
   const page=await context.newPage(),requests=[],errors=[];page.setDefaultTimeout(15000);page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/?excellence='+excellence,{waitUntil:'load'});
   const skip=page.getByRole('button',{name:'Skip for now',exact:true});if(await skip.isVisible())await skip.click();await page.locator('#lnd').waitFor();
   const press=page.locator('#pe-press');await press.scrollIntoViewIfNeeded();
   assert.equal(await press.locator('article').count(),2);
   assert.deepEqual(await press.locator('time').evaluateAll(nodes=>nodes.map(n=>n.dateTime)),['2026-09-29','2026-12-20']);
   assert.equal(await press.getByRole('link',{name:'Read the CEO Magazine profile'}).getAttribute('href'),'https://www.theceo.in/industry/education/entelloq-networks');
   assert.equal(await press.getByRole('link',{name:'Read the South Asian Herald article'}).getAttribute('href'),'https://southasianherald.com/the-ai-tutor-has-entered-the-classroom/');
   assert.equal(requests.some(u=>/assets\/press\/|clarity\.ms|clarity\.microsoft/.test(u)),false,'No clipping or external analytics request on launch');
   const fit=await press.evaluate(el=>({left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right,width:innerWidth,overflow:el.scrollWidth-el.clientWidth}));assert.ok(fit.left>=-1&&fit.right<=fit.width+1&&fit.overflow<=1,JSON.stringify(fit));
   for(const a of await press.locator('a').all()){await a.focus();assert.equal(await a.evaluate(el=>document.activeElement===el),true);const box=await a.boundingBox();assert.ok(box.height>=44,'Press links remain touch accessible');}
   await press.screenshot({path:path.join(out,'press-'+excellence+'-'+width+'.png')});
   const clip=await context.request.get(base+'/assets/press/south-asian-herald-2026-12-17-23.jpg');assert.equal(clip.status(),200);assert.match(clip.headers()['content-type'],/image\/jpeg/);
   await page.locator('#lnd [data-enter="learn"]').first().click();await page.locator('#lnd').waitFor({state:'detached'});
   await page.locator('#eqx-fab').click();await page.waitForFunction(()=>document.activeElement?.classList.contains('eqx-item'));
   assert.deepEqual(await page.locator('#eqx-list .eqx-item b').allTextContents(),['Entelloq Networks','Physics Entelloq','Biology Entelloq']);
   assert.doesNotMatch(await page.locator('#eqx-panel').innerText(),/\bquant\b|trading/i);
   await page.keyboard.press('Escape');await page.waitForFunction(()=>document.activeElement?.id==='eqx-fab');assert.equal(await page.locator('#eqx-fab').getAttribute('aria-expanded'),'false');
   assert.equal(await page.evaluate(()=>window.PEQ_track.enabled()),false);assert.equal(await page.evaluate(()=>window.PEQ_track.loaded()),false);
   assert.deepEqual(errors,[]);assert.equal(requests.some(u=>/clarity\.ms|clarity\.microsoft/.test(u)),false);
   report.cases.push({width,excellence,pressCards:2,printClippingAvailable:true,noMediaOnStartup:true,keyboardLinks:true,twoScienceSubjects:true,escapeReturnsFocus:true,analyticsDisabled:true,fit,errors});await context.close();
  }
 }finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();await new Promise(r=>server.close(r));}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
