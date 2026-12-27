// Fetches a game's questions each time a new game starts, so changes reach every TV without a new release of the app.
// Order of preference: the newest file, then the last good copy kept on this TV, then the copy shipped with the app.
var MG=window.MG||(window.MG={});
MG.data=(function(){
  const KEY='mountain-games:data:',WAIT=6000;
  const isText=(x,max)=>typeof x=='string'&&x.length>0&&x.length<=max;
  // Pictures that came with the data must be files of this app, and photos must name their maker.
  const okFile=f=>isText(f,80)&&/^pictures\/[a-z]+\/[a-z0-9]+\.(jpg|svg)$/.test(f);
  const okExtras=p=>(p.file===undefined||okFile(p.file))&&(p.near===undefined||(Array.isArray(p.near)&&p.near.length>0&&p.near.every(x=>isText(x,40)&&x!=p.city)))&&(p.photos===undefined||(Array.isArray(p.photos)&&p.photos.every(x=>x&&okFile(x.file)&&isText(x.credit,110))));
  // Refuses anything incomplete or oddly shaped. The refresh job uses the same check. Returns '' when all is well.
  function problem(d,valid){
    if(!d||!isText(d.version,40)||!Array.isArray(d.levels)||d.levels.length!=5)return 'not five levels with a version';
    const ids={};let points=0;
    for(let n=0;n<5;n++){
      const l=d.levels[n];
      if(!l||!isText(l.name,40)||!(l.points>points)||l.points%2||!Array.isArray(l.items)||l.items.length<6)return 'level '+(n+1)+' is incomplete';
      points=l.points;
      for(let i=0;i<l.items.length;i++){
        const p=l.items[i];
        if(!p||!isText(p.id,40)||!/^[A-Za-z0-9 -]+$/.test(p.id)||ids['$'+p.id]||!isText(p.clue,140)||!isText(p.fact,140)||!okExtras(p)||(valid&&!valid(p)))return 'level '+(n+1)+', item '+(i+1)+(p&&p.id?' ('+p.id+')':'')+' is not right';
        ids['$'+p.id]=1;
      }
    }
    return '';
  }
  const kept=id=>{try{return JSON.parse(localStorage.getItem(KEY+id))}catch(e){return null}};
  const keep=(id,d)=>{try{localStorage.setItem(KEY+id,JSON.stringify(d))}catch(e){}};
  function fetchNew(id,done){
    let over=false;const end=d=>{if(!over){over=true;done(d)}};
    try{
      const x=new XMLHttpRequest();x.open('GET',MG.dataUrl+id+'.json?t='+Math.floor(Date.now()/60000));x.timeout=WAIT;
      x.onload=()=>{let d=null;if(x.status==200)try{d=JSON.parse(x.responseText)}catch(e){}end(d)};x.onerror=x.ontimeout=x.onabort=()=>end(null);x.send();
    }catch(e){end(null)}
  }
  function shipped(id,done){
    if(MG.shipped)return done(MG.shipped[id]);
    const s=document.createElement('script');s.src='data/shipped.js';s.onload=()=>done(MG.shipped&&MG.shipped[id]);s.onerror=()=>{s.parentNode.removeChild(s);done(null)};document.body.appendChild(s);
  }
  // want = the version a saved game was started with, so that its questions don't change halfway through.
  function get(id,valid,want,done){
    const ok=d=>d&&!problem(d,valid)?d:null,old=ok(kept(id));
    const last=()=>shipped(id,d=>done(ok(d)));
    if(location.protocol=='file:')return last(); // opened straight from a folder, where browsers don't allow fetching
    if(want&&old&&old.version==want)return done(old);
    fetchNew(id,d=>{d=ok(d);if(d){keep(id,d);done(d)}else if(old)done(old);else last()});
  }
  return{get,problem};
})();
