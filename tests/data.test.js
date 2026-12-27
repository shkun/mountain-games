// Checks the question files, the check the app runs on them, and the refresh script (with made-up answers, no internet).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),{loadAll,plain}=require('./load'),D=require('../scripts/data'),F=require('../scripts/refresh');
const {MG,games}=loadAll();
test('every game has a question file that passes the check the app runs',()=>{assert.deepEqual(D.ids(),MG.list.map(g=>g.id).sort());D.ids().forEach(id=>assert.equal(MG.data.problem(D.load(id),games[id].valid),'',id))});
test('versions and the shipped copy are up to date (if not: npm run data)',()=>{D.ids().forEach(id=>assert.equal(D.load(id).version,D.versionOf(D.load(id)),id));assert.equal(fs.readFileSync(path.join(D.dir,'shipped.js'),'utf8'),D.shipped())});
test('the app refuses damaged data',()=>{
  const bad=[d=>{d.levels.pop()},d=>{d.version=''},d=>{d.levels[2].items.length=5},d=>{d.levels[1].points=5},d=>{d.levels[0].items[1].id=d.levels[0].items[0].id},d=>{delete d.levels[4].items[0].clue},d=>{d.levels[0].items[0].id='../x'},d=>{d.levels[3].items[0].id='zz'},d=>{d.levels[3].items[0].fact='x'.repeat(500)},d=>{d.levels[0].items[0].photos=[{file:'pictures/places/a.jpg'}]},d=>{d.levels[0].items[0].photos=[{file:'https://example.com/a.jpg',credit:'x'}]}];
  bad.forEach((f,i)=>{const d=D.load('capitals');f(d);assert.notEqual(MG.data.problem(d,games.capitals.valid),'',String(i))});[null,{},[],'x',{version:'1',levels:[null,1,2,3,4]}].forEach(d=>assert.notEqual(MG.data.problem(d),''));
});

// The refresh is tested on a fixed copy of the questions, so these tests keep passing as the real ones change every day.
const start=id=>JSON.parse(fs.readFileSync(path.join(__dirname,'start',id+'.json'),'utf8'));
// A small made-up copy of the sources, in the shape the real ones answer in.
const second=[...start('capitals').levels.flatMap(l=>l.items).map(p=>({cca2:p.id.toUpperCase(),name:{common:p.land.replace(/^the /,''),official:'-'},capital:[p.city],region:'Europe'}))];
for(let i=0;i<110;i++)second.push({cca2:'Q'+String.fromCharCode(65+i%26)+Math.floor(i/26),name:{common:'Land '+String.fromCharCode(65+i%26,97+Math.floor(i/26)),official:'-'},capital:['Town '+String.fromCharCode(65+i%26,97+Math.floor(i/26))],region:'Asia'});
second.push({cca2:'MA',name:{common:'Morocco',official:'-'},capital:['Rabat'],region:'Africa'},{cca2:'KZ',name:{common:'Kazakhstan',official:'-'},capital:['Astana'],region:'Asia'},{cca2:'TD',name:{common:'Chad',official:'-'},capital:["N'Djamena"],region:'Africa'});
second.push({cca2:'IL',name:{common:'Israel',official:'-'},capital:['Jerusalem'],region:'Asia'},{cca2:'PS',name:{common:'Palestine',official:'-'},capital:['Ramallah'],region:'Asia'});
const jpg=Buffer.concat([Buffer.from([0xff,0xd8]),Buffer.alloc(20000)]),svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"/>');
const site=(q,name,land,code,o)=>Object.assign({l:'http://www.wikidata.org/entity/'+q,name,title:name,land,code,known:'90',photo:'http://commons.wikimedia.org/wiki/Special:FilePath/'+name.replace(/ /g,'%20')+'.jpg'},o);
function fake(change){const f={
  rows:second.map((s,i)=>({code:s.cca2,name:s.name.common,capital:s.capital[0],known:String(300-i),people:'37000000',cityPeople:'577827',flag:'http://commons.wikimedia.org/wiki/Special:FilePath/Flag%20'+s.cca2+'.svg'})),
  stateRows:start('states').levels.flatMap(l=>l.items).map(p=>({name:p.state,capital:p.city})),
  siteRows:[site('Q1','Alhambra','Spain','ES'),site('Q2','Auschwitz concentration camp','Poland','PL'),site('Q3','Silly Name','Spain','ES',{title:'Real Name'}),site('Q4','Ksar of Ait','Morocco','MA'),site('Q5','Tower of London','Spain','ES'),site('Q6','Dome of the Rock','Palestine','PS')],
  drawnRows:[site('Q243','Eiffel Tower','France','FR'),site('Q9','Big Ben','United States','US')],
  licence:'CC BY-SA 4.0'};if(change)change(f);
  return{countries:async()=>f.rows,states:async()=>f.stateRows,sites:async()=>f.siteRows,named:async()=>f.drawnRows,fileName:u=>decodeURIComponent(u.split('/').pop()),
    info:async n=>({url:n,small:n,page:'https://commons.wikimedia.org/wiki/File:x',licence:f.licence,maker:'Ana <b>',mime:/svg$/.test(n)?'image/svg+xml':'image/jpeg'}),download:async u=>/svg$/.test(u)?svg:jpg}}
const go=async(change)=>{const log=[],out=await F.run(fake(change),second,{say:x=>log.push(x),load:start});return Object.assign(out,{log})},find=(d,fn)=>d.levels.flatMap(l=>l.items).find(fn);
test('refresh: adds a few new questions a day, and all of them pass the check',async()=>{
  const o=await go();Object.keys(o.all).forEach(id=>assert.equal(MG.data.problem(o.all[id],games[id].valid),'',id));
  const count=id=>o.log.filter(x=>x.startsWith('NEW      '+id)).length;assert.equal(count('flags'),3);assert.ok(count('where-am-i')<=3);assert.ok(count('capitals')<=3);
  assert.deepEqual(o.all.states,start('states'))});
test('refresh: a new landmark has a photo, its maker, and a clue that hides the name',async()=>{const p=find((await go()).all['where-am-i'],p=>p.place=='Alhambra')||{};assert.equal(p.drawn,false);assert.equal(p.photos[0].file,'pictures/places/'+p.id+'.jpg');assert.match(p.photos[0].credit,/^Photo: Ana .*CC BY-SA 4\.0$/);assert.ok(!p.clue.includes('Alhambra'))});
test('refresh: a drawn landmark gets a photo as another version, only when the country matches',async()=>{const d=(await go()).all['where-am-i'];assert.ok((find(d,p=>p.id=='paris').photos||[]).length);assert.ok(!(find(d,p=>p.id=='london').photos||[]).length)});
test('refresh: leaves out places of mourning, doubtful names, look-alike flags and unfree pictures',async()=>{
  let o=await go();assert.ok(!/Auschwitz|Silly|Tower of London|Dome of the Rock/.test(JSON.stringify(o.all)));assert.ok(!find(o.all.flags,p=>p.id=='td'));
  o=await go(f=>{f.licence='Fair use'});assert.equal(o.files.length,0);assert.ok(!o.log.some(x=>/^NEW      (flags|where)/.test(x)))});
test('refresh: a name or capital that the second source does not confirm is never added',async()=>{const o=await go(f=>{f.rows.forEach(r=>{if(r.code=='KZ')r.name='Rude Word';if(r.code=='MA')r.capital='Joke City'})});assert.ok(!/Rude Word|Joke City/.test(JSON.stringify(o.all)))});
test('refresh: a changed capital needs both sources, or is kept and reported',async()=>{
  const o=await go(f=>{f.rows.find(r=>r.code=='PE').capital='Joke City'});assert.equal(find(o.all.capitals,p=>p.id=='pe').city,'Lima');assert.ok(o.log.some(x=>x.startsWith('LOOK AT  Peru')));
  const d=F.checkCapitals(start('capitals'),{pe:{all:['Cusco'],city:'Cusco',ok:true}},p=>p.land);assert.deepEqual(d.changes,['Peru: Lima is now Cusco']);const p=find(d.next,p=>p.id=='pe');assert.equal(p.clue,'The name has 5 letters and starts with C.')});
test('refresh: a broken source stops the run before anything is saved',async()=>{await assert.rejects(go(f=>{f.rows=f.rows.slice(0,20)}),/looks broken/)});
test('refresh: running it again the next day does not repeat anything',async()=>{const o=await go(),ids=o.all.flags.levels.flatMap(l=>l.items).map(p=>p.id);assert.equal(new Set(ids).size,ids.length)});
test('refresh: only safe flag files and real photos',()=>{assert.ok(F.isFlag(svg));['<svg viewBox="0 0 1 1"><script/></svg>','<svg viewBox="0 0 1 1" onload="x"/>','<html></html>','<svg/>'].forEach(s=>assert.ok(!F.isFlag(Buffer.from(s)),s));assert.ok(F.isPhoto(jpg));assert.ok(!F.isPhoto(Buffer.alloc(20000)));assert.deepEqual([577827,37000000,1200000,8400,950].map(F.about),['580,000','37 million','one million','8,000','950'])});
test('refresh: a credit names the maker cleanly, and never cuts a word in half',()=>{const c=m=>F.credit({maker:m,licence:'CC BY-SA 3.0',mime:'image/jpeg'});
  assert.equal(c('No machine-readable author provided. Roybb95~commonswiki assumed (based on copyright claims).'),'Photo: Roybb95, CC BY-SA 3.0');assert.equal(c('Ana'),'Photo: Ana, CC BY-SA 3.0');assert.match(c('Somebody with a very long name and many collaborators assisting'),/^Photo: Somebody with a very long name and many…, CC/);assert.equal(c(''),null)});
test('refresh: a disputed capital is not used as a clue, and new landmarks claim no continent',async()=>{const o=await go(f=>{f.rows.find(r=>r.code=='IL').known='999'});
  assert.equal(find(o.all.flags,p=>p.id=='il').clue,'The name has 6 letters and starts with I.');o.all['where-am-i'].levels.flatMap(l=>l.items).filter(p=>p.drawn===false).forEach(p=>assert.match(p.clue,/^The name has/))});
test('refresh: a little-known place with a famous name does not lend its photo',async()=>{const o=await go(f=>{f.drawnRows=f.drawnRows.map(r=>Object.assign({},r,{known:'4'}))});assert.ok(!o.log.some(x=>x.startsWith('PHOTO')));const n=await go(f=>{f.drawnRows=f.drawnRows.map(r=>Object.assign({},r,{known:'90'}))});assert.ok(n.log.some(x=>x.startsWith('PHOTO    paris')))});
