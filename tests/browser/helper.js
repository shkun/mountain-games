// Starts the preview server and Chromium for the browser tests, with the keys a TV remote sends.
const assert=require('node:assert'),{spawn}=require('child_process'),path=require('path'),{chromium}=require('playwright');
module.exports=(test,PORT)=>{
const URL='http://localhost:'+PORT+'/';let server,browser;
test.before(async()=>{
  server=spawn(process.execPath,[path.join(__dirname,'../../preview.js')],{env:Object.assign({},process.env,{PORT:String(PORT)})});
  await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('exit',()=>no(new Error('preview.js stopped')))});
  browser=await chromium.launch();
});
test.after(async()=>{if(browser)await browser.close();if(server)server.kill()});
// Opens the app on a fake clock, so waiting for the timer takes no real time.
async function open(settings,saved){
  const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.clock.install();
  await page.addInitScript(([s,g])=>{if(!sessionStorage.started){sessionStorage.started=1;if(s)localStorage['mountain-games:settings']=JSON.stringify(s);if(g)localStorage['mountain-games:game']=g}},[settings,saved]);
  await page.goto(URL);
  const app={page,errors,
    wait:ms=>page.clock.runFor(ms),
    skip:async ms=>{await page.clock.fastForward(ms);await page.clock.runFor(40)}, // like wait, but without drawing every frame
    async key(...keys){for(const k of keys){await page.keyboard.press(k);await page.clock.runFor(60)}},
    focus:()=>page.evaluate(()=>document.activeElement.id),
    text:s=>page.textContent(s),
    game:()=>page.evaluate(()=>JSON.parse(localStorage['mountain-games:game']||'null')),
    async start(id){await page.click('#g-'+id);await page.waitForSelector('#go');await app.wait(400)},
    async answer(right){const s=await app.game(),k=s.opts.findIndex(o=>String(o)==String(s.order[s.i]));await app.skip(800);await app.key(String((right?k:(k+1)%s.opts.length)+1))},
    async close(){assert.deepEqual(errors,[]);await context.close()}};
  return app;
}
return open;
};
