// Turns, points, difficulty and answer choices, checked for every game and every number of players.
const test=require('node:test'),assert=require('node:assert'),{loadAll,seeded,plain}=require('./load');
const {R,games}=loadAll(),each=fn=>Object.keys(games).forEach(id=>{for(let n=1;n<=6;n++)fn(games[id],n,id)});
test('every player gets the same number of questions in every level',()=>each((g,n,id)=>{
  const per=R.perLevel(g,n);assert.equal(per%n,0);assert.ok(per>=n);
  g.levels.forEach((l,v)=>{const c=Array(n).fill(0);for(let i=v*per;i<(v+1)*per;i++)c[R.playerFor(i,n,per)]++;assert.ok(c.every(x=>x==per/n),id+' '+n+' players')})}));
test('nobody answers twice in a row inside a level, unless playing alone',()=>each((g,n)=>{if(n==1)return;const per=R.perLevel(g,n);for(let i=1;i<per;i++)assert.notEqual(R.playerFor(i,n,per),R.playerFor(i-1,n,per))}));
test('a different player starts each level',()=>each((g,n)=>{const per=R.perLevel(g,n);if(n>1)assert.notEqual(R.playerFor(0,n,per),R.playerFor(per,n,per))}));
test('the order climbs the levels and never repeats a question',()=>each((g,n)=>{for(let s=1;s<15;s++){const o=R.makeOrder(g,n,seeded(s)),per=R.perLevel(g,n);assert.equal(o.length,R.totalFor(g,n));assert.equal(new Set(o.map(String)).size,o.length);o.forEach((q,i)=>assert.equal(q[0],R.levelOf(i,per)))}}));
test('choices hold the answer once, with no two the same',()=>Object.values(games).forEach(g=>g.levels.forEach((l,v)=>l.items.forEach((p,i)=>{for(let s=1;s<20;s++){
  const c=R.makeChoices(g,[v,i],seeded(s*97+i)),keys=c.map(x=>g.key(R.itemAt(g,x)));
  assert.equal(c.length,v?4:3);assert.equal(keys.filter(k=>k==g.key(p)).length,1);assert.equal(new Set(keys).size,c.length)}}))));
test('harder levels offer more look-alikes than easy ones',()=>Object.values(games).forEach(g=>{
  const share=v=>{let same=0,all=0;g.levels[v].items.forEach((p,i)=>{for(let s=1;s<20;s++)R.makeChoices(g,[v,i],seeded(s*31+i)).map(x=>R.itemAt(g,x)).filter(x=>x!=p).forEach(x=>{all++;if(g.group(x)==g.group(p))same++})});return same/all};
  assert.ok(share(4)>share(0)+.3)}));
test('points: full, half, then none',()=>assert.deepEqual([0,1,2].map(m=>R.pointsFor(50,m)),[50,25,0]));
test('totals go to the right player, and ties are shared',()=>{assert.deepEqual(plain(R.totals([10,20,30,40],2,4)),[40,60]);assert.deepEqual(plain(R.winners([5,9,9])),[1,2]);assert.deepEqual(plain(R.winners([7])),[0])});
test('random never picks the same game twice in a row, and can pick every game',()=>{const seen=new Set(),r=seeded(5);let last='';for(let i=0;i<60;i++){const g=R.pickGame(['a','b','c'],last,r);assert.notEqual(g,last);seen.add(last=g)}assert.equal(seen.size,3);assert.equal(R.pickGame(['a'],'a',r),'a')});
test('a saved game is kept only if it still fits',()=>{
  const g=games.flags,s={game:'flags',players:3,phase:'level',i:0,order:plain(R.makeOrder(g,3,seeded(3))),opts:[],miss:[],pts:[]};
  assert.ok(R.fits(g,s));
  [null,{},{...s,players:9},{...s,players:2},{...s,phase:'end'},{...s,phase:'play'},{...s,i:999},{...s,pts:[10]},{...s,order:s.order.map(()=>[9,9])}].forEach(b=>assert.ok(!R.fits(g,b)));
});
test('photos count as more versions of a picture',()=>{const g={looks:4},f={file:'x'};assert.equal(R.looksOf(g,{}),4);assert.equal(R.looksOf(g,{photos:[f]}),5);assert.equal(R.photoOf(g,{photos:[f]},4),f);assert.equal(R.photoOf(g,{photos:[f]},3),null);assert.equal(R.looksOf(g,{drawn:false,photos:[f]}),1);assert.equal(R.photoOf(g,{drawn:false,photos:[f]},0),f);assert.equal(R.looksOf({},{}),1)});
test('a picture that comes up again is never the version shown last time',()=>{const r=seeded(9),seen=new Set();for(let last=0;last<4;last++)for(let i=0;i<50;i++){const n=R.nextLook(last,4,r);assert.notEqual(n,last);assert.ok(n>=0&&n<4);seen.add(n)}assert.equal(seen.size,4);assert.equal(R.nextLook(0,2,r),1);assert.equal(R.nextLook(undefined,undefined,r),0);for(let i=0;i<20;i++)assert.ok([0,1].includes(R.nextLook(undefined,2,r)))});
test('photos turn up about a third of the time, and never the same one twice in a row',()=>{const r=seeded(4),g={looks:12000},one={photos:[{file:'x'}]};let was,photos=0;for(let i=0;i<3000;i++){const n=R.pickLook(g,one,was,r);assert.notEqual(n,was);assert.ok(n>=0&&n<12001);if(R.photoOf(g,one,n))photos++;was=n}assert.ok(photos>600&&photos<1000,String(photos));
  assert.equal(R.pickLook(g,{drawn:false,photos:[{}]},0,r),0);assert.equal(R.pickLook({},{},undefined,r),0);assert.equal(R.pickLook({looks:2},{},0,r),1)});
test('speed bonus: 6, 5, 4, 3, 2, 1 across the 30 seconds, growing with the level',()=>{
  assert.deepEqual([0,.1,5,5.1,10,10.1,15,16,20,21,25,26,30].map(s=>R.bonusFor(10,s)),[6,6,6,5,5,4,4,3,3,2,2,1,1]);assert.deepEqual([10,20,30,40,50].map(p=>R.bonusFor(p,3)),[6,12,18,24,30]);
  Object.values(games).forEach(g=>g.levels.forEach(l=>{for(let s=0;s<=30;s++)assert.ok(R.bonusFor(l.points,s)>0&&R.bonusFor(l.points,s)<l.points)}))});
