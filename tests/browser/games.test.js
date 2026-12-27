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
