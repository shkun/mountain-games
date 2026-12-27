// Checks the answers against Wikidata and updates the data files. Run: node scripts/refresh.js (add --check to change nothing).
// It keeps the hand-written clues and facts. When an answer changes, its old clue and fact no longer fit, so plain ones replace them.
// Anyone can edit Wikidata, so the results are meant to be read by a person before they are published.
const {load,save}=require('./data');
const ENDPOINT='https://query.wikidata.org/sparql',MAX_CHANGES=3;
const COUNTRIES=codes=>'SELECT ?code ?name ?capital WHERE { VALUES ?code { '+codes.map(c=>'"'+c.toUpperCase()+'"').join(' ')+' } ?c wdt:P297 ?code; wdt:P36 ?k. ?c rdfs:label ?name. ?k rdfs:label ?capital. FILTER(LANG(?name)="en" && LANG(?capital)="en") }';
const STATES='SELECT ?name ?capital WHERE { ?s wdt:P31 wd:Q35657; wdt:P36 ?k. ?s rdfs:label ?name. ?k rdfs:label ?capital. FILTER(LANG(?name)="en" && LANG(?capital)="en") }';
async function ask(query){
  const r=await fetch(ENDPOINT+'?format=json&query='+encodeURIComponent(query),{headers:{'User-Agent':'mountain-games-refresh/1.0',Accept:'application/sparql-results+json'},signal:AbortSignal.timeout(60000)});
  if(!r.ok)throw new Error('Wikidata answered '+r.status);
  return (await r.json()).results.bindings.map(b=>Object.fromEntries(Object.entries(b).map(([k,v])=>[k,v.value])));
}
// Accents, capitals and punctuation don't count as a change.
const plain=s=>s.normalize('NFD').replace(/[^A-Za-z0-9]/g,'').toLowerCase();
// Returns new data plus lists of what changed and what a person should look at. Never touches the data it was given.
function compare(data,rows,keyOf,place){
  const next=JSON.parse(JSON.stringify(data)),changes=[],unclear=[];
  next.levels.forEach(l=>l.items.forEach(p=>{
    const found=[...new Set(rows.filter(r=>keyOf(r)==p.id).map(r=>r.capital))];
    if(found.some(c=>plain(c)==plain(p.city)))return;
    if(found.length!=1){unclear.push(place(p)+': '+(found.length?'several capitals listed ('+found.join(', ')+')':'nothing found')+', kept '+p.city);return}
    changes.push(place(p)+': '+p.city+' is now '+found[0]);
    const old=p.city;p.city=found[0];p.clue='The name has '+p.city.replace(/[^\p{L}]/gu,'').length+' letters and starts with '+p.city[0]+'.';p.fact='The capital used to be '+old+'.';
  }));
  return{next,changes,unclear};
}
async function main(){
  const check=process.argv.includes('--check'),capitals=load('capitals'),states=load('states');
  const codes=[].concat(...capitals.levels.map(l=>l.items.map(p=>p.id)));
  const a=compare(capitals,await ask(COUNTRIES(codes)),r=>r.code.toLowerCase(),p=>p.land),b=compare(states,await ask(STATES),r=>r.name,p=>p.state);
  const changes=a.changes.concat(b.changes),unclear=a.unclear.concat(b.unclear);
  changes.forEach(x=>console.log('CHANGED  '+x));unclear.forEach(x=>console.log('LOOK AT  '+x));
  if(changes.length>MAX_CHANGES)throw new Error(changes.length+' answers changed at once, which is more likely a mistake at the source. Nothing was saved.');
  if(unclear.length>20)throw new Error('Too many answers could not be checked. Nothing was saved.');
  if(!changes.length)return console.log('Every answer that could be checked is up to date.');
  if(!check){save({capitals:a.next,states:b.next});console.log('Saved.')}
}
module.exports={compare};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exit(1)});
