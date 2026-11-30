const {preview}=require('./local-preview.cjs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const mail=[];
  const server=preview({onMail:m=>mail.push(m)});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try {
    const origin=`http://127.0.0.1:${server.address().port}`;
    browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
    const p=await browser.newPage({viewport:{width:390,height:844}});
    await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    await p.goto(origin);
    await p.locator('.hero [data-open-quote]').click();
    await p.getByLabel('Window Tint',{exact:true}).check();
    await p.locator('[data-next]').click();
    await p.getByLabel('Model',{exact:true}).fill('Synthetic vehicle');
    await p.locator('[data-next]').click();
    await p.locator('[name=name]').fill('Preview test');
    await p.locator('[name=email]').fill('driver@example.invalid');
    await p.locator('[data-next]').click();
    const response=p.waitForResponse(r=>r.url()===origin+'/api/quote');
    await p.locator('[data-submit]').click();
    assert.equal((await response).status(),200);
    await p.getByText(/No appointment is reserved yet/).waitFor();
    assert.equal(mail.length,1); assert.equal(mail[0].reply_to,'driver@example.invalid');
    assert.match(mail[0].text,/Synthetic vehicle/); assert.match(mail[0].text,/SMS consent: No/);
    console.log('PASS browser → local HTTP → actual API → rendered mail → simulated receipt → acknowledgment; no outbound delivery.');
  } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
