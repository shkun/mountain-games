// Pulls new questions and pictures from open sources. Run: npm run refresh (add -- --check to change nothing).
// Each run checks the capitals, adds a few new countries and landmarks, and adds photos of places that only had a drawing.
// Anyone can edit Wikidata, so nothing is taken from it alone: countries must match a second source, and landmarks must match
// the title of their English Wikipedia article. Clues and facts are built here from checked values, never copied as free text.
const fs=require('fs'),path=require('path'),{load,save}=require('./data'),{loadAll}=require('../tests/load');
const SITE=path.join(__dirname,'../site'),NEW_PER_RUN=3,PLACES_PER_RUN=20,PHOTOS_PER_RUN=10,MAX_PLACES=300,MAX_CHANGES=3;
// Flags that look the same as one already here, or are in dispute. Capitals that are in dispute, shared or moving. Landmarks where the country itself may be in dispute.
const NO_FLAG=['td','mc','lu','af'],NO_CAPITAL=['il','ps','za','bo','lk','id','nl','gq','gw','st'],NO_PLACE=['il','ps'];
// Places whose photo shows little to go by.
const DULL=['wq180773','wq200200','wq133575','wq193325'];
// Places of mourning are not for a children's quiz.
const NOT_FOR_KIDS=/camp|genocide|memorial|prison|slave|slavery|atomic|nuclear|\bwar\b|battle|massacre|cemetery|tomb of|Robben|Gor[ée]e|penal|convict/i;
const NAME=/^\p{L}[\p{L} .,'’()-]{1,39}$/u;
const plain=s=>String(s).normalize('NFD').replace(/[^A-Za-z0-9]/g,'').toLowerCase();
const copy=d=>JSON.parse(JSON.stringify(d)),items=d=>[].concat(...d.levels.map(l=>l.items));
const about=n=>n>=2e6?Math.round(n/1e6)+' million':n>=1e6?'one million':n>=1e5?Math.round(n/1e4)*10+',000':n>=1000?Math.round(n/1000)+',000':String(n);
const spell=w=>'The name has '+w.replace(/[^\p{L}]/gu,'').length+' letters and starts with '+w[0]+'.';
const withThe=n=>/^the /i.test(n)?'the '+n.slice(4):/(Islands|Republic|Emirates|States|Kingdom)$|^(Philippines|Maldives|Seychelles|Comoros|Netherlands|Democratic Republic|Republic of)/.test(n)?'the '+n:n;
// One entry per country, with every value seen for it. A country is trusted only when the second source has the same name and capital.
function gather(rows,second){
  const by={};
  rows.forEach(r=>{const id=r.code.toLowerCase(),c=by[id]||(by[id]={id,name:r.name,capitals:new Set(),known:+r.known||0,people:0,cityPeople:0,flag:''});c.capitals.add(r.capital);c.people=Math.max(c.people,+r.people||0);c.cityPeople=Math.max(c.cityPeople,+r.cityPeople||0);c.flag=c.flag||r.flag||''});
  return Object.values(by).map(c=>{const s=second.find(x=>x.cca2.toLowerCase()==c.id),names=s?[s.name.common,s.name.official].map(plain):[],caps=s?(s.capital||[]).map(plain):[],city=[...c.capitals][0];
    return Object.assign(c,{city,nameOk:NAME.test(c.name)&&names.some(n=>n==plain(c.name)||'the'+n==plain(c.name)),cityOk:c.capitals.size==1&&NAME.test(city)&&caps.length==1&&caps[0]==plain(city)})});
}
// Checks answers already in a game. They change only when both sources agree on the new one. Otherwise a person should look.
function checkCapitals(data,found,place){
  const next=copy(data),changes=[],unclear=[];
  items(next).forEach(p=>{const f=found[p.id.replace(/ [23]$/,'')];
    if(f&&f.all.some(c=>plain(c)==plain(p.city)))return;
    if(!f||!f.ok){unclear.push(place(p)+': '+(f?'the sources disagree ('+f.all.join(', ')+')':'nothing found')+', kept '+p.city);return}
    changes.push(place(p)+': '+p.city+' is now '+f.city);p.fact='The capital used to be '+p.city+'.';p.city=f.city;if(!p.flip)p.clue=spell(p.city)});
  // A place can be asked about in more than one way, but is reported once.
  return{next,changes:[...new Set(changes)],unclear:[...new Set(unclear)]};
}
// Better-known things go into easier levels. New ones never join the first level, which is for the youngest players.
const levelFor=(known,all)=>{const s=all.slice().sort((a,b)=>b-a);return 2+Math.min(2,Math.floor(s.filter(x=>x>known).length/s.length*3))};
const newest=(list,have)=>list.filter(c=>!have.has(c.id)).sort((a,b)=>b.known-a.known||(a.id<b.id?-1:1));
function newFlags(data,found){
  const have=new Set(items(data).map(p=>p.id)),all=found.map(c=>c.known);
  return newest(found.filter(c=>c.nameOk&&c.cityOk&&c.flag&&c.people&&NO_FLAG.indexOf(c.id)<0&&!plain(c.city).includes(plain(c.name))),have)
    .map(c=>({level:levelFor(c.known,all),flag:c.flag,item:{id:c.id,name:c.name.replace(/^the /i,''),look:'other',clue:NO_CAPITAL.indexOf(c.id)<0?'Its capital is '+c.city+'.':spell(c.name.replace(/^the /i,'')),fact:'About '+about(c.people)+' people live in this country.',file:'pictures/flags/'+c.id+'.svg'}}));
}
function newCapitals(data,found,mapped){
  const have=new Set(items(data).map(p=>p.id)),used=new Set(items(data).map(p=>plain(p.city))),all=found.map(c=>c.known);
  const region=c=>{const s=c.second;return s=='Europe'?'eu':s=='Asia'?'as':s=='Africa'?'af':s=='Oceania'?'oc':'am'};
  return newest(found.filter(c=>c.nameOk&&c.cityOk&&mapped(c.id)&&NO_CAPITAL.indexOf(c.id)<0&&(c.cityPeople||c.people)&&!used.has(plain(c.city))&&!plain(c.city).includes(plain(c.name.replace(/^the /i,'')))),have)
    .map(c=>({level:levelFor(c.known,all),item:{id:c.id,land:withThe(c.name),region:region(c),city:c.city,clue:spell(c.city),fact:c.cityPeople?'About '+about(c.cityPeople)+' people live in this city.':'About '+about(c.people)+' people live in this country.'}}));
}
const trusted=r=>NAME.test(r.name)&&plain(r.title.replace(/\s*\(.*\)$/,''))==plain(r.name)&&!NOT_FOR_KIDS.test(r.name);
const LANDS={'United States':'USA',"People's Republic of China":'China'};
const landOf=r=>LANDS[r.land]||r.land.replace(/^the /i,'');
// Clues don't name a continent: Lake Baikal is in Asia, though its country counts as European.
function newPlaces(data,rows,continentOf){
  const by={};rows.filter(r=>trusted(r)&&NAME.test(landOf(r))).forEach(r=>{const id='w'+r.l.split('/').pop().toLowerCase();(by[id]=by[id]||{id,rows:[],lands:new Set(),known:+r.known}).rows.push(r);by[id].lands.add(r.land)});
  const names=new Set([].concat(...items(data).map(p=>[plain(p.place),plain(p.see.replace(/^the /,''))]))),have=new Set(items(data).map(p=>p.id));
  const already=n=>[...names].some(x=>n==x||(x.length>=5&&n.includes(x))); // so no Tower of London beside London
  if(items(data).filter(p=>p.drawn===false).length>=MAX_PLACES)return[];
  return newest(Object.values(by).filter(x=>x.lands.size==1&&DULL.indexOf(x.id)<0&&NO_PLACE.indexOf(x.rows[0].code.toLowerCase())<0&&!already(plain(x.rows[0].name))&&!plain(x.rows[0].name).includes(plain(landOf(x.rows[0])))&&continentOf(x.rows[0].code)),have)
    .map(x=>{const r=x.rows[0],where=continentOf(r.code);return{photo:r.photo,item:{id:x.id,place:r.name,land:landOf(r),region:where.id,see:r.name,clue:spell(r.name),fact:/^(19[78]|199|20)\d/.test(r.since||'')?'It joined the World Heritage list in '+r.since.slice(0,4)+', so the whole world helps look after it.':'This is a World Heritage Site, a place the whole world wants to look after.',drawn:false,photos:[]}}});
}
const CONTINENTS={Europe:['eu','Europe'],Asia:['as','Asia'],Africa:['af','Africa'],Oceania:['oc','Oceania'],'North America':['na','North America'],'South America':['sa','South America']};
// A little-known place can share its name with the famous one, as a hill in Alsace does with Mont Saint-Michel, so only well-known ones count.
const FAMOUS=30; // Wikipedia languages
function photosForDrawn(data,rows){
  const same=(a,b)=>a==b||(b=='United Kingdom'&&/^(England|Scotland|Wales|Northern Ireland)$/.test(a));
  return items(data).filter(p=>p.drawn!==false&&p.sky!='sea'&&!(p.photos||[]).length).map(p=>{
    const r=rows.filter(r=>plain(r.name)==plain(p.see.replace(/^the /,''))&&trusted(r)&&+r.known>=FAMOUS&&same(p.land,landOf(r))).sort((a,b)=>b.known-a.known)[0];return r?{id:p.id,photo:r.photo}:null}).filter(Boolean);
}
// Only free licences, and always with the maker's name.
const LICENCE=/^(CC0|Public domain|CC BY(-SA)? [1-4]\.0)/i;
const maker=m=>{const s=m.replace(/^No machine-readable author provided\.\s*/i,'').replace(/~commonswiki/g,'').replace(/\s+assumed\b.*$/i,'').trim();return s.length<=50?s:s.slice(0,50).replace(/[\s,;:.(]*\S*$/,'')+'…'};
function credit(i){if(!i||!LICENCE.test(i.licence)||i.mime!='image/jpeg')return null;const free=/^(CC0|Public)/i.test(i.licence);if(!i.maker&&!free)return null;return'Photo: '+(maker(i.maker||'')||'unknown')+', '+i.licence}
const isPhoto=b=>b.length>10000&&b.length<900000&&b[0]==0xff&&b[1]==0xd8;
const isFlag=b=>{const s=b.toString('utf8');return b.length<200000&&/<svg[\s>]/.test(s)&&/viewBox=|<svg[^>]*\swidth=/.test(s)&&!/<script|<foreignObject|\son\w+=|<image[^>]+href="http/i.test(s)};
function write(file,b){const f=path.join(SITE,file);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)}

async function run(src,second,opts){
  const say=opts.say||console.log,files=[],{games,peek,MG}=loadAll(),map=peek('WORLD_MAP'),all={};['flags','capitals','states','where-am-i'].forEach(id=>{all[id]=(opts.load||load)(id)});
  const where=code=>{const s=second.find(x=>x.cca2.toLowerCase()==code.toLowerCase());if(!s)return null;const n=CONTINENTS[s.region=='Americas'?(s.subregion=='South America'?s.subregion:'North America'):s.region];return n?{id:n[0],name:n[1]}:null};
  const found=gather(await src.countries(),second);found.forEach(c=>{const s=second.find(x=>x.cca2.toLowerCase()==c.id);c.second=s&&s.region});
  if(found.length<150)throw new Error('Only '+found.length+' countries came back, so the source looks broken. Nothing was saved.');
  // 1. Answers already here.
  const capitals={},stateRows=await src.states(),byState={};found.forEach(c=>{capitals[c.id]={all:[...c.capitals],city:c.city,ok:c.cityOk}});
  stateRows.forEach(r=>{(byState[r.name]=byState[r.name]||{all:[],ok:false}).all.push(r.capital)}); // no second source, so a change here is only reported
  const a=checkCapitals(all.capitals,capitals,p=>p.land),b=checkCapitals(all.states,byState,p=>p.state);
  all.capitals=a.next;all.states=b.next;a.changes.concat(b.changes).forEach(x=>say('CHANGED  '+x));a.unclear.concat(b.unclear).forEach(x=>say('LOOK AT  '+x));
  if(a.changes.length+b.changes.length>MAX_CHANGES)throw new Error('Too many answers changed at once, which is more likely a mistake at the source. Nothing was saved.');
  const add=(id,x)=>{all[id].levels[x.level].items.push(x.item);say('NEW      '+id+': '+games[id].label(x.item).join(', '))};
  // One bad picture shouldn't stop the rest.
  const attempt=async(what,fn)=>{try{return await fn()}catch(e){say('SKIPPED  '+what+': '+e.message);return false}};
  // 2. New countries.
  let n=0;for(const x of newFlags(all.flags,found)){if(n==NEW_PER_RUN)break;const good=await attempt(x.item.name,async()=>{const i=await src.info(src.fileName(x.flag)),svg=i&&i.mime=='image/svg+xml'&&LICENCE.test(i.licence)?await src.download(i.url):null;if(!svg||!isFlag(svg))throw new Error('the picture is not usable');files.push([x.item.file,svg]);return true});if(good){add('flags',x);n++}}
  newCapitals(all.capitals,found,id=>!!map[id]).slice(0,NEW_PER_RUN).forEach(x=>add('capitals',x));
  // 3. Photos: first for new landmarks, then as another picture of the ones that are drawn.
  const photo=async(id,url)=>{const i=await src.info(src.fileName(url)),c=credit(i);if(!c)throw new Error('the licence or file type does not fit');const jpg=await src.download(i.small);if(!isPhoto(jpg))throw new Error('the photo is not usable');const file='pictures/places/'+id+'.jpg';files.push([file,jpg]);return{file,credit:c,source:i.page}};
  n=0;for(const x of newPlaces(all['where-am-i'],await src.sites(),where)){if(n==PLACES_PER_RUN)break;const p=await attempt(x.item.place,()=>photo(x.item.id,x.photo));if(p){x.item.photos=[p];x.level=1+Math.floor(n*4/PLACES_PER_RUN);add('where-am-i',x);n++}}
  const drawn=items(all['where-am-i']).filter(p=>p.drawn!==false&&!(p.photos||[]).length).map(p=>p.see.replace(/^the /,''));
  n=0;for(const x of drawn.length?photosForDrawn(all['where-am-i'],await src.named(drawn)):[]){if(n==PHOTOS_PER_RUN)break;const p=await attempt(x.id,()=>photo(x.id,x.photo));if(p){items(all['where-am-i']).find(i=>i.id==x.id).photos=[p];say('PHOTO    '+x.id);n++}}
  // 4. The same check the app runs. Files are written only when everything passes.
  Object.keys(all).forEach(id=>{const e=MG.data.problem(all[id],games[id].valid);if(e)throw new Error(id+': '+e+'. Nothing was saved.')});
  if(opts.save){files.forEach(f=>write(f[0],f[1]));save(all);say('Saved.')}
  return{all,files};
}
module.exports={run,gather,checkCapitals,newFlags,newCapitals,newPlaces,photosForDrawn,credit,isFlag,isPhoto,about};
if(require.main===module)run(require('./sources'),require('world-countries'),{save:!process.argv.includes('--check')}).catch(e=>{console.error(e.message);process.exit(1)});
