// Plays the app in Chromium. Run with: npm run test:browser
const test=require('node:test'),assert=require('node:assert'),open=require('./helper')(test,8123);
test('arrows reach every button on the home page, and OK opens a game',async()=>{
  const a=await open();assert.equal(await a.focus(),'g-where-am-i');
  const ids=await a.page.evaluate(()=>[...document.querySelectorAll('#home button')].filter(b=>b.offsetParent).map(b=>b.id)),seen=new Set(['g-where-am-i']),queue=['g-where-am-i'];
  while(queue.length){const from=queue.shift();for(const k of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']){await a.page.focus('#'+from);await a.page.keyboard.press(k);const to=await a.focus();if(!seen.has(to)){seen.add(to);queue.push(to)}}}
  assert.deepEqual([...seen].sort(),ids.sort());
  await a.page.focus('#g-flags');await a.key('Enter');await a.page.waitForSelector('#go');await a.close();
});
test('OK and Back work with the key codes different TVs send',async()=>{
  const a=await open();await a.start('flags');
  for(const code of [461,10009,166,27,8]){
    const send=()=>a.page.evaluate(c=>document.dispatchEvent(new KeyboardEvent('keydown',{keyCode:c,which:c,bubbles:true,cancelable:true})),code);
    await send();assert.equal(await a.text('h2'),'Menu',String(code));await a.wait(500);await send();assert.notEqual(await a.text('h2'),'Menu',String(code));await a.wait(500);
  }
  await a.close();
});
test('a resting mouse pointer does not steal the highlight',async()=>{
  const a=await open({players:1});await a.start('states');const box=await a.page.locator('#menu').boundingBox();
  await a.page.mouse.move(box.x+20,box.y+10);await a.page.focus('#go');await a.key('Enter');await a.wait(800);assert.equal(await a.focus(),'o0');await a.close();
});
test('points, clue and second try',async()=>{
  const a=await open({players:2});await a.start('capitals');await a.key('Enter');await a.wait(1700);
  await a.answer(false);assert.match(await a.text('#talk'),/^Good try! Clue: /);await a.answer(true);assert.equal(await a.text('h2'),'+5 points for Player 1');
  await a.wait(600);await a.key('Enter');await a.wait(1700);await a.answer(true);assert.equal(await a.text('h2'),'+16 points for Player 2');await a.close();
});
test('the speed bonus drops as time passes, waits in the menu, and stops on the second try or with the timer off',async()=>{
  const a=await open({players:1});await a.start('states');await a.key('Enter');await a.wait(500);assert.equal(await a.text('#bonus'),'+6');await a.wait(6500);assert.equal(await a.text('#bonus'),'+5');
  await a.key('Escape');assert.equal(await a.page.evaluate(()=>getComputedStyle(document.getElementById('cv')).opacity),'0');await a.wait(20000);await a.key('Escape');await a.wait(200);assert.equal(await a.text('#bonus'),'+5');
  await a.answer(true);assert.equal(await a.text('h2'),'+15 points');assert.match(await a.text('#panel'),/10 \+ 5 speed bonus/);
  await a.wait(600);await a.key('Enter');await a.wait(900);await a.answer(false);await a.wait(100);assert.equal(await a.text('#bonus'),'');await a.answer(true);assert.equal(await a.text('h2'),'+5 points');await a.close();
  const b=await open({players:1,timer:false});await b.start('states');await b.key('Enter');await b.wait(900);assert.equal(await b.text('#bonus'),'');await b.answer(true);assert.equal(await b.text('h2'),'+10 points');await b.close();
});
test('the picture is large, and the duck sits at the bottom, on common TV shapes',async()=>{
  for(const [w,h] of [[1280,720],[1920,1080],[960,540],[1920,970]]){const a=await open({players:6});await a.page.setViewportSize({width:w,height:h});await a.start('where-am-i');await a.key('Enter');await a.wait(1700);
    const b=await a.page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return{pic:r('.scr').height,pip:r('.pip').bottom,clock:r('#clock'),talk:r('#talk'),tv:r('.tv').bottom,pipTop:r('.pip').top,page:document.documentElement.scrollHeight}});
    assert.ok(b.pic/h>=.7,'picture '+b.pic/h);assert.ok(b.pip/h>.96&&b.pip<=h,'duck '+b.pip/h);assert.ok(b.pipTop>=b.tv,'overlap');assert.ok(b.clock.left>=b.talk.right&&b.clock.width>80&&b.clock.top>=b.pipTop-1&&b.clock.bottom<=b.pip+1,'the timer is beside the words');assert.ok(b.page<=h+1,'scrolls '+w+'x'+h+' '+b.page);await a.close()}
});
test('the timer gives a clue, then the answer, and waits while the menu is open',async()=>{
  const a=await open({players:1});await a.start('states');await a.key('Enter');await a.wait(5000);await a.key('Escape');await a.wait(60000);await a.key('Escape');
  assert.equal(await a.text('h2'),'Question 1 of 25');await a.wait(26500);assert.match(await a.text('#talk'),/^Time's up! Clue: /);await a.wait(16500);assert.equal(await a.text('h2'),'No points this time');await a.close();
});
test('the timer can be switched off',async()=>{
  const a=await open({players:1,timer:false});await a.start('states');await a.key('Enter');await a.wait(90000);assert.equal(await a.text('h2'),'Question 1 of 25');assert.equal(await a.page.isVisible('#timer'),false);await a.close();
});
test('an unfinished game comes back after a reload, with the same question and picture',async()=>{
  const a=await open({players:3});await a.start('where-am-i');await a.key('Enter');await a.wait(1700);await a.answer(true);await a.wait(600);await a.key('Enter');await a.wait(1700);
  const before=await a.game();await a.page.reload();assert.equal(await a.focus(),'resume');await a.key('Enter');await a.page.waitForSelector('#o0');
  const after=await a.game();['i','order','opts','look','players','pts'].forEach(k=>assert.deepEqual(after[k],before[k],k));assert.equal(await a.text('h2'),'Question 2 of 45');await a.close();
});
test('a damaged saved game is cleared, not opened',async()=>{
  const a=await open(null,JSON.stringify({game:'flags',players:2,phase:'play',i:3,order:[[0,1]],opts:[],miss:[],pts:[]}));
  await a.page.click('#resume');await a.wait(100);await a.page.waitForFunction(()=>/no longer fits/.test(document.getElementById('note').textContent));assert.equal(await a.game(),null);await a.close();
});
test('music starts after a press, switches off, and stays off after a reload',async()=>{
  const a=await open(),playing=()=>a.page.evaluate(()=>MG.sound.isPlaying());assert.equal(await playing(),false);
  await a.key('ArrowDown','ArrowDown');await a.page.click('#n-3');assert.equal(await playing(),true);await a.page.click('#music');assert.equal(await playing(),false);assert.equal(await a.text('#music'),'Music: off');
  await a.page.reload();await a.page.click('#n-2');assert.equal(await playing(),false);await a.close();
});
test('a game that cannot load says so, and opens on the next try',async()=>{
  const a=await open();await a.page.route('**/cars/game.js',r=>r.abort());await a.page.click('#g-cars');await a.page.waitForFunction(()=>/didn't open/.test(document.getElementById('note').textContent));
  await a.page.unroute('**/cars/game.js');await a.start('cars');await a.close();
});
test('new questions reach the TV without a new release, but not halfway through a saved game',async()=>{
  const a=await open({players:1});await a.start('states');await a.key('Enter');await a.wait(900);const before=await a.game();
  const fs=require('fs'),d=JSON.parse(fs.readFileSync(require('path').join(__dirname,'../../site/data/states.json'),'utf8'));
  d.version='newer';d.levels.forEach(l=>{l.items=l.items.filter(p=>!p.flip)});d.levels.forEach(l=>l.items.forEach(p=>{p.city='<b>Zzz</b> '+p.city}));
  await a.page.route('**/data/states.json*',r=>r.fulfill({json:d}));
  await a.page.reload();await a.key('Enter');await a.page.waitForSelector('#o0');assert.ok(!/Zzz/.test(await a.text('#o0')));assert.deepEqual((await a.game()).order,before.order);
  await a.key('Escape');await a.page.click('#home2');await a.wait(400);await a.start('states');await a.key('Enter');assert.match(await a.text('#o0'),/^<b>Zzz<\/b> /);await a.close();
});
for(const [what,reply] of [['offline',r=>r.abort()],['sent a broken file',r=>r.fulfill({body:'{"levels":['})],['sent an incomplete file',r=>r.fulfill({json:{version:'x',levels:[]}})]])
test('questions still load when the data is '+what,async()=>{
  const a=await open({players:1});await a.page.route('**/data/*.json*',reply);await a.start('flags');assert.equal(await a.page.evaluate(()=>!!MG.shipped),true);
  await a.page.unroute('**/data/*.json*');await a.key('Escape');await a.page.click('#home2');await a.wait(400);await a.start('flags');await a.page.evaluate(()=>{delete MG.shipped});
  await a.page.route('**/data/*.json*',reply);await a.key('Escape');await a.wait(500);await a.page.click('#home2');await a.wait(400);await a.start('flags');assert.equal(await a.page.evaluate(()=>!!MG.shipped),false,'used the copy kept on the TV');await a.close();
});
test('the page opened straight from a folder works too',async()=>{
  const a=await open();await a.page.goto('file://'+require('path').join(__dirname,'../../site/index.html'));await a.start('capitals');await a.key('Enter');await a.page.waitForSelector('#o0');await a.close();
});
test('a landmark with only a photo shows the photo and its maker, and the timer waits for it',async()=>{
  const a=await open({players:1}),fs=require('fs'),d=JSON.parse(fs.readFileSync(require('path').join(__dirname,'../../site/data/where-am-i.json'),'utf8'));
  d.version='photos';d.levels[0].items=d.levels[0].items.map(p=>Object.assign({},p,{drawn:false,photos:[{file:'pictures/places/test.jpg',credit:'Photo: Ana, CC BY 4.0'}]}));let release;const held=new Promise(r=>{release=r});
  await a.page.route('**/data/where-am-i.json*',r=>r.fulfill({json:d}));await a.page.route('**/pictures/places/test.jpg',async r=>{await held;r.fulfill({path:require('path').join(__dirname,'../../site/random.svg'),contentType:'image/svg+xml'})});
  await a.start('where-am-i');await a.key('Enter');await a.wait(40000);assert.equal(await a.text('h2'),'Question 1 of 25');assert.equal(await a.page.isVisible('#cv'),false);assert.equal(await a.text('#credit'),'Photo: Ana, CC BY 4.0');
  assert.ok(!/Time/.test(await a.text('#talk')));release();await a.page.waitForFunction(()=>document.getElementById('pic').style.visibility=='visible');await a.wait(31000);assert.match(await a.text('#talk'),/^Time's up/);await a.close();
});
test('a picture that comes up again is a different version',async()=>{
  const a=await open({players:1});const looks=[];
  for(let n=0;n<2;n++){await a.start('where-am-i');await a.key('Enter');await a.wait(900);const s=await a.game();looks.push(await a.page.evaluate(()=>JSON.parse(localStorage['mountain-games:looks'])['where-am-i']));if(n==0){
    // Mark every place as seen in this version, so whichever comes next must differ from it.
    await a.page.evaluate(v=>{const all={};JSON.parse(localStorage['mountain-games:data:where-am-i']).levels.forEach(l=>l.items.forEach(p=>{all[p.id]=v}));localStorage['mountain-games:looks']=JSON.stringify({'where-am-i':all})},s.look);looks[0]=s.look;await a.key('Escape');await a.page.click('#home2');await a.wait(400)}
    else assert.notEqual(s.look,looks[0])}
  await a.close();
});
