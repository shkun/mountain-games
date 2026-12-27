// Checks the question files, the check the app runs on them, and the refresh script (with made-up answers, no internet).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),{loadAll,plain}=require('./load'),D=require('../scripts/data'),{compare}=require('../scripts/refresh');
const {MG,games}=loadAll();
test('every game has a question file that passes the check the app runs',()=>{assert.deepEqual(D.ids(),MG.list.map(g=>g.id).sort());D.ids().forEach(id=>assert.equal(MG.data.problem(D.load(id),games[id].valid),'',id))});
test('versions and the shipped copy are up to date (if not: npm run data)',()=>{D.ids().forEach(id=>assert.equal(D.load(id).version,D.versionOf(D.load(id)),id));assert.equal(fs.readFileSync(path.join(D.dir,'shipped.js'),'utf8'),D.shipped())});
test('the app refuses damaged data',()=>{
  const bad=[d=>{d.levels.pop()},d=>{d.version=''},d=>{d.levels[2].items.length=5},d=>{d.levels[1].points=5},d=>{d.levels[0].items[1].id=d.levels[0].items[0].id},d=>{delete d.levels[4].items[0].clue},d=>{d.levels[0].items[0].id='../x'},d=>{d.levels[3].items[0].id='zz'},d=>{d.levels[3].items[0].fact='x'.repeat(500)}];
  bad.forEach((f,i)=>{const d=D.load('capitals');f(d);assert.notEqual(MG.data.problem(d,games.capitals.valid),'',String(i))});[null,{},[],'x',{version:'1',levels:[null,1,2,3,4]}].forEach(d=>assert.notEqual(MG.data.problem(d),''));
});
const rows=d=>[].concat(...d.levels.map(l=>l.items.map(p=>({code:p.id.toUpperCase(),capital:p.city})))),run=(d,r)=>compare(d,r,x=>x.code.toLowerCase(),p=>p.land);
test('refresh: no change when the answers match, whatever the accents',()=>{const d=D.load('capitals'),r=rows(d);r.find(x=>x.code=='IS').capital='Reykjav\u00edk';const o=run(d,r);assert.deepEqual([o.changes,o.unclear],[[],[]]);assert.deepEqual(o.next,d)});
test('refresh: a new capital replaces the answer and its clue, and still passes the check',()=>{
  const d=D.load('capitals'),r=rows(d);r.find(x=>x.code=='PE').capital='Cusco';const o=run(d,r),p=[].concat(...o.next.levels.map(l=>l.items)).find(x=>x.id=='pe');
  assert.deepEqual(o.changes,['Peru: Lima is now Cusco']);assert.equal(p.city,'Cusco');assert.equal(p.clue,'The name has 5 letters and starts with C.');assert.equal(MG.data.problem(o.next,games.capitals.valid),'');assert.notEqual(D.versionOf(o.next),D.versionOf(d));assert.ok(JSON.stringify(d).includes('Lima'))});
test('refresh: missing or conflicting answers are kept and reported',()=>{const d=D.load('capitals'),r=rows(d).filter(x=>x.code!='CH'&&x.code!='FR').concat({code:'FR',capital:'A'},{code:'FR',capital:'B'}),o=run(d,r);assert.equal(o.changes.length,0);assert.equal(o.unclear.length,2);assert.deepEqual(plain(o.next),d)});
