// Talks to the open sources: Wikidata for facts, Wikimedia Commons for pictures. Nothing here decides what goes into the games.
const AGENT={'User-Agent':'mountain-games-refresh/1.0 (daily data refresh)'};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// Wikimedia asks for a gentle pace, so its picture servers get one request at a time, a moment apart.
let lastPicture=0;
async function get(url,accept){
  if(/wikimedia\.org\//.test(url)){const wait=lastPicture+1500-Date.now();if(wait>0)await pause(wait);lastPicture=Date.now()}
  for(let n=1;;n++){
    let r=null,why='';try{r=await fetch(url,{headers:Object.assign({Accept:accept||'*/*'},AGENT),signal:AbortSignal.timeout(90000)});if(r.ok)return r;why='answered '+r.status}catch(e){why=e.message+(e.cause?' ('+(e.cause.code||e.cause.message)+')':'')}
    if(n==3||(r&&r.status<500&&r.status!=429))throw new Error(new URL(url).host+' '+why);
    await pause(Math.min(60,(r&&+r.headers.get('retry-after'))||5*n)*1000);
  }
}
async function ask(query){
  const r=await get('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(query),'application/sparql-results+json');
  return (await r.json()).results.bindings.map(b=>Object.fromEntries(Object.entries(b).map(([k,v])=>[k,v.value])));
}
const en=(v,l)=>'?'+v+' rdfs:label ?'+l+'. FILTER(LANG(?'+l+')="en") ';
// Every independent country today: code, name, capital, flag picture, how many people, and how well known (number of Wikipedias).
const countries=()=>ask('SELECT ?code ?name ?capital ?flag ?people ?cityPeople ?continent ?known WHERE { VALUES ?kind { wd:Q3624078 wd:Q6256 } ?c wdt:P31 ?kind; wdt:P297 ?code; wdt:P36 ?k; wikibase:sitelinks ?known. FILTER NOT EXISTS { ?c wdt:P576 ?gone } OPTIONAL { ?c wdt:P41 ?flag } OPTIONAL { ?c wdt:P1082 ?people } OPTIONAL { ?k wdt:P1082 ?cityPeople } OPTIONAL { ?c wdt:P30 ?t. ?t rdfs:label ?continent. FILTER(LANG(?continent)="en") } '+en('c','name')+en('k','capital')+'}');
const states=()=>ask('SELECT ?name ?capital WHERE { ?s wdt:P31 wd:Q35657; wdt:P36 ?k. '+en('s','name')+en('k','capital')+'}');
const PLACE='wdt:P18 ?photo; wdt:P17 ?c; wikibase:sitelinks ?known. ?a schema:about ?l; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?title. ?c wdt:P297 ?code. '+en('c','land');
// Well-known World Heritage Sites with a photo. Not whole towns (anything with a population): a street view gives too little to go on.
// Each must have its number on UNESCO's list, because places are sometimes marked as World Heritage by mistake.
// The list first and the details after, in parts, because asking for both at once is too slow for the source.
async function sites(){
  const ids=(await ask('SELECT DISTINCT ?l ?known WHERE { ?l wdt:P1435 wd:Q9259; wdt:P757 ?unesco; wikibase:sitelinks ?known. FILTER(?known > 50) FILTER NOT EXISTS { ?l wdt:P1082 ?people } }')).map(r=>'wd:'+r.l.split('/').pop());
  let rows=[];for(let i=0;i<ids.length;i+=100)rows=rows.concat(await ask('SELECT ?l ?name ?title ?photo ?land ?code ?known ?since WHERE { VALUES ?l { '+ids.slice(i,i+100).join(' ')+' } ?l '+PLACE+en('l','name')+'OPTIONAL { ?l p:P1435 ?s. ?s ps:P1435 wd:Q9259; pq:P580 ?since } }'));
  return rows;
}
// Photos of the landmarks that already have a drawing, looked up by name, a few at a time for the same reason.
async function named(names){
  let rows=[];for(let i=0;i<names.length;i+=8)rows=rows.concat(await ask('SELECT ?l ?name ?title ?photo ?land ?code ?known WHERE { VALUES ?name { '+names.slice(i,i+8).map(n=>JSON.stringify(n)+'@en').join(' ')+' } ?l rdfs:label ?name; '+PLACE+'}'));
  return rows;
}
const fileName=url=>decodeURIComponent(url.split('/').pop()).replace(/_/g,' ');
// A picture's address, licence and maker, at a size that suits a TV.
async function info(file){
  const r=await get('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url%7Cmime%7Cextmetadata&iiurlwidth=960&titles='+encodeURIComponent('File:'+file));
  const p=Object.values((await r.json()).query.pages)[0],i=p.imageinfo&&p.imageinfo[0];if(!i)return null;
  const m=i.extmetadata||{},text=k=>m[k]?String(m[k].value).replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim():'';
  return{url:i.url,small:i.thumburl||i.url,mime:i.mime,page:i.descriptionurl,licence:text('LicenseShortName'),maker:text('Artist')};
}
const download=async url=>Buffer.from(await (await get(url)).arrayBuffer());
module.exports={countries,states,sites,named,info,download,fileName};
