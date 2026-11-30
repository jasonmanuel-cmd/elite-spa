// All browser traffic is isolated to the loopback origin; no submissions.
const {preview}=require('./local-preview.cjs');
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const dir=path.resolve(process.argv[2]||'dist');
const out=path.resolve(process.argv[3]||'audit/after.json');
const baseline=process.argv.includes('--baseline');
const server=preview({directory:dir,headers:!baseline});
const pages=['', 'services', 'locations'].flatMap(folder=>fs.readdirSync(path.join(dir,folder)).filter(f=>f.endsWith('.html')).map(f=>'/'+path.posix.join(folder,f)));
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
    const results={engine:browser.version(),date:new Date().toISOString(),runs:[],pages:[],issues:[]};
    const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
    await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    const page=await context.newPage();
    page.on('pageerror',e=>results.issues.push({page:page.url().replace(origin,''),error:e.message}));
    const cdp=await context.newCDPSession(page);
    await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    await page.addInitScript(()=>{
      window.sample={lcp:null,cls:0,longTaskMs:0};
      for(const [type,apply] of [
        ['largest-contentful-paint', e=>window.sample.lcp=Math.round(e.startTime)],
        ['layout-shift',e=>{if(!e.hadRecentInput)window.sample.cls+=e.value}],
        ['longtask',e=>window.sample.longTaskMs+=Math.round(e.duration)]
      ]) new PerformanceObserver(list=>list.getEntries().forEach(apply)).observe({type,buffered:true});
    });
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:200000,uploadThroughput:100000});
    for(let i=0;i<3;i++){
      await page.goto(origin+'/');
      await page.waitForTimeout(2500);
      results.runs.push(await page.evaluate(()=>{
        const res=performance.getEntriesByType('resource').filter(e=>e.name.startsWith(location.origin+'/'));
        const n=performance.getEntriesByType('navigation')[0];
        return {...window.sample, fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),ttfb:Math.round(n.responseStart-n.requestStart),requests:res.length+1,encodedBytes:res.reduce((a,r)=>a+r.encodedBodySize,n.encodedBodySize),scriptBytes:res.filter(r=>r.initiatorType==='script').reduce((a,r)=>a+r.encodedBodySize,0)};
      }));
    }
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
    for(const route of pages){
      await page.goto(origin+route);
      const info=await page.evaluate(()=>({
        title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href,
        h1:document.querySelectorAll('h1').length,overflow:document.documentElement.scrollWidth>innerWidth,ld:[...document.querySelectorAll('[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)['@type']),
        links:[...document.querySelectorAll('a[href],img[src],link[href],script[src]')].map(n=>n.href||n.src).filter(s=>s.startsWith(location.origin+'/')).map(s=>s.substring(location.origin.length)),
        ids:[...document.querySelectorAll('[id]')].map(n=>n.id)
      }));
      // Evaluate axe in an isolated browser world so the production CSP is not weakened.
      const {frameTree}=await cdp.send('Page.getFrameTree');
      const {executionContextId}=await cdp.send('Page.createIsolatedWorld',{frameId:frameTree.frame.id,worldName:'qa'});
      await cdp.send('Runtime.evaluate',{expression:fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'),contextId:executionContextId});
      const {result,exceptionDetails}=await cdp.send('Runtime.evaluate',{expression:`axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>({id:v.id,count:v.nodes.length,first:v.nodes[0].target})))`,awaitPromise:true,returnByValue:true,contextId:executionContextId});
      if(exceptionDetails)throw Error(exceptionDetails.exception?.description||exceptionDetails.text);
      results.pages.push({route,...info,violations:result.value});
    }
    for(const row of results.pages) for(const href of row.links){
      const url=new URL(href,origin); const name=url.pathname==='/'?'/index.html':url.pathname;
      const target=results.pages.find(r=>r.route===name);
      if(!fs.existsSync(path.join(dir,name)) || (target&&url.hash&&!target.ids.includes(decodeURIComponent(url.hash.slice(1))))) results.issues.push({page:row.route,href});
    }
    for(const row of results.pages){delete row.links;delete row.ids}
    fs.mkdirSync(path.dirname(out),{recursive:true}); fs.writeFileSync(out,JSON.stringify(results,null,2));
    console.log(out, results.runs,results.pages.map(r=>[r.route,r.violations.map(v=>v.id)]),results.issues);
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
