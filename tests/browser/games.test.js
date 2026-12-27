// Plays every game from start to finish, with different numbers of players.
const test=require('node:test'),assert=require('node:assert'),open=require('./helper')(test,8124);
for(const [id,players] of [['where-am-i',4],['flags',6],['capitals',1],['states',3],['cars',2],['companies',5]])test('a whole game of '+id+' with '+players+' players fits the screen and ends with a result',async()=>{
  const a=await open({players});await a.start(id);let n=0;
  for(;;){
    if(await a.page.$('#again'))break;
    if(await a.page.$('#o0')){if(players>1)await a.skip(1700);const over=await a.page.evaluate(()=>[document.documentElement.scrollHeight>innerHeight+1,document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll('#panel button')].some(b=>b.scrollWidth>b.clientWidth+1)]);assert.deepEqual(over,[false,false,false],'question '+(n+1));if(n%4==0)await a.answer(false);await a.answer(true);n++}
    await a.skip(800);await a.key('Enter');assert.ok(n<=61);
  }
  assert.equal(n%(players*5),0);assert.equal(await a.game(),null);assert.match(await a.text('h2'),/wins!|tie|Your score/);await a.close();
});
// A whole game shows only some of the questions, so every name is also tried on the smallest screen, in every button.
for(const id of ['flags','capitals','states','cars','companies'])test('every name in '+id+' fits its button',async()=>{
  const names=[].concat(...require('../../site/data/'+id+'.json').levels.map(l=>[].concat(...l.items.map(p=>[id=='flags'||id=='cars'||id=='companies'?p.name:p.flip?p.state||p.land.replace('the ',''):p.city].concat(p.near||[])))));
  const a=await open({players:6});await a.page.setViewportSize({width:960,height:540});await a.start(id);await a.key('Enter');await a.wait(1700);
  const bad=await a.page.evaluate(names=>{
    const b=document.getElementById('o0'),n=[...b.childNodes].filter(x=>x.nodeType==3&&x.textContent.trim()).pop()||b.lastElementChild;
    return names.filter(x=>{n.textContent=x;return b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1||document.documentElement.scrollHeight>innerHeight+1})},names);
  assert.deepEqual(bad,[]);await a.close();
});
