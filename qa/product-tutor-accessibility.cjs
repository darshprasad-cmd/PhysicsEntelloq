/* Focused product accessibility regression. No prompt is submitted or AI service contacted. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.CODEX_NODE_MODULES||'C:/Users/darsh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright'));
const root=path.resolve(__dirname,'..'),output=path.join(root,'docs/product-excellence/tutor-accessibility.json');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).on('error',()=>res.writeHead(404).end()).pipe(res);});
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const browser=await chromium.launch({headless:true}),report={scope:'Local Chromium accessibility and keyboard behavior; no AI request or physical device claim.',devices:[]};try{
  for(const width of [1440,390]){
    const context=await browser.newContext({viewport:{width,height:width===390?844:1000},reducedMotion:'reduce'});await context.route(/^https?:\/\/(?!127\.0\.0\.1(?::|\/))/,r=>r.abort());
    const page=await context.newPage(),errors=[],aiRequests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/chat\/completions|generativelanguage|api\.groq|api\.openai|\/api\/(?:chat|tutor)/i.test(r.url()))aiRequests.push(r.url());});
    await page.goto('http://127.0.0.1:'+server.address().port+'/?excellence=1#science:view:home');await page.locator('.science-explore').waitFor();
    assert.equal(await page.locator('#tutor').count(),1,'Original tutor remains mounted');assert.equal(await page.getByRole('dialog',{name:'AI tutor',exact:true}).count(),0,'Closed tutor is absent from the accessibility tree');assert.equal(await page.getByRole('button',{name:'Close',exact:true}).count(),0,'Closed tutor Close is not accessible');
    await page.locator('.science-notebook-trigger').click();assert.equal(await page.getByRole('button',{name:'Close',exact:true}).count(),1,'Notebook has one unambiguous accessible Close button');
    // Native dialog close events are queued; wait for the app's focus restoration before the next deliberate keyboard action.
    await page.evaluate(()=>{window.__notebookClosed=new Promise(resolve=>document.querySelector('.science-dialog[open]').addEventListener('close',()=>resolve(true),{once:true}));});
    await page.getByRole('button',{name:'Close',exact:true}).press('Enter');await page.evaluate(()=>window.__notebookClosed);
    assert.equal(await page.evaluate(()=>document.activeElement?.classList.contains('science-notebook-trigger')),true,'Notebook close restores focus to its trigger');
    const mobile=width<=768;
    async function openTutor(){
      const trigger=mobile?'pe-explore':'tutor-fab';
      assert.ok(await page.locator('#'+trigger).isVisible(),'Visible launcher for this layout');
      await page.locator('#'+trigger).focus();
      assert.equal(await page.evaluate(()=>document.activeElement?.id),trigger,'Tutor launcher has keyboard focus');
      await page.keyboard.press('Enter');
      if(mobile){
        await page.locator('#pe-explore-sheet[open]').waitFor();
        const help=page.locator('#pe-mobile-tutor');
        assert.ok(await help.isVisible(),'More includes the mobile tutor');
        let steps=0;
        while(await page.evaluate(()=>document.activeElement?.id!=='pe-mobile-tutor')&&steps++<30)await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(()=>document.activeElement?.id),'pe-mobile-tutor','Keyboard can reach the tutor through More');
        await page.keyboard.press('Enter');
        await page.locator('#pe-explore-sheet[open]').waitFor({state:'hidden'});
      }
      await page.getByRole('dialog',{name:'AI tutor',exact:true}).waitFor();
      await page.waitForFunction(()=>document.activeElement?.id==='tu-q');
    }
    await openTutor();await page.locator('#tu-q').fill('Unsent keyboard accessibility draft');
    let tabs=0;while(await page.evaluate(()=>document.activeElement?.id!=='tu-close')&&tabs++<30)await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement?.id),'tu-close','Keyboard reaches the original close control');await page.keyboard.press('Enter');
    if(mobile)await page.waitForFunction(()=>document.activeElement?.id==='pe-explore');
    assert.equal(await page.getByRole('dialog',{name:'AI tutor',exact:true}).count(),0);await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>!!document.activeElement?.closest('#tutor')),false,'Tab does not return to closed tutor controls');assert.equal(await page.locator('#tu-q').inputValue(),'Unsent keyboard accessibility draft','Closing does not erase the draft');
    await openTutor();assert.equal(await page.getByRole('button',{name:'Close',exact:true}).count(),1);await page.getByRole('button',{name:'Close',exact:true}).press('Enter');
    if(mobile)await page.waitForFunction(()=>document.activeElement?.id==='pe-explore');
    assert.deepEqual(errors,[]);assert.deepEqual(aiRequests,[]);report.devices.push({width,closedTutorAccessible:false,notebookCloseCount:1,keyboardOpenCloseReopen:true,closedControlsExcludedFromTab:true,draftPreserved:true,errors,aiRequests});await context.close();
  }
}finally{fs.writeFileSync(output,JSON.stringify(report,null,2));await browser.close();server.close();}console.log(JSON.stringify(report,null,2));})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
