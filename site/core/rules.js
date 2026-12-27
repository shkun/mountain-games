// Rules shared by every game. No page or drawing code here, so the tests can check them.
// A question is written as [level, item], both counted from 0.
var MG=window.MG||(window.MG={});
MG.rules=(function(){
  const SECONDS=[30,15],MAX_PLAYERS=6,MAX_TURNS=5,MAX_LEVEL=12; // seconds for the first and second try; turns per player and questions in a level
  const shuffle=(a,rand)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a};
  // Everyone gets the same number of questions in every level, as many as the smallest level allows, but never so many that a game drags on.
  const perLevel=(game,players)=>players*Math.max(1,Math.min(MAX_TURNS,Math.floor(Math.min.apply(null,[MAX_LEVEL].concat(game.levels.map(l=>l.items.length)))/players)));
  const totalFor=(game,players)=>perLevel(game,players)*game.levels.length;
  const levelOf=(i,per)=>Math.floor(i/per);
  // Players take turns. Whoever goes first moves on by one each level.
  const playerFor=(i,players,per)=>(i+levelOf(i,per))%players;
  // Full points on the first try, half on the second, then the answer is shown.
  const pointsFor=(points,misses)=>misses==0?points:misses==1?points/2:0;
  // Quick answers earn more: 6 out of 10 extra in the first 5 seconds, then one less every 5 seconds, down to 1.
  // It grows with the level, like the points do. Only the first try counts, so guessing fast doesn't pay.
  const bonusFor=(points,seconds)=>Math.round(points/10*Math.max(1,7-Math.max(1,Math.ceil(seconds/5))));
  // Which questions to ask, level by level, so difficulty still rises through the game. seen = when each item was last shown on
  // this TV (a counter). New ones come first, then the ones shown longest ago, so nothing repeats until a level has run out.
  // Two questions about the same thing (game.about) share a game only when there is nothing else left.
  const makeOrder=(game,players,rand,seen)=>{
    const per=perLevel(game,players),was=p=>seen&&seen[p.id]||0,used={};let order=[];
    game.levels.forEach((l,n)=>{
      const all=shuffle(l.items.map((p,i)=>i),rand).map((i,k)=>[i,was(l.items[i]),k]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]),picked=[],later=[];
      all.forEach(i=>{const a=game.about?'$'+game.about(l.items[i]):'';if(picked.length<per&&!(a&&used[a])){picked.push(i);if(a)used[a]=1}else later.push(i)});
      order=order.concat(shuffle(picked.concat(later.slice(0,per-picked.length)),rand).map(i=>[n,i]));
    });
    return order;
  };
  const isWhole=n=>typeof n=='number'&&isFinite(n)&&Math.floor(n)==n;
  const itemAt=(game,q)=>game.levels[q[0]].items[q[1]];
  // A wrong choice can also be another place from the same state or country (item.near). It is written [level, item, name].
  const labelOf=(game,q)=>q.length>2?[q[2]]:game.label(itemAt(game,q));
  const isRight=(game,q,right)=>q.length<3&&game.key(itemAt(game,q))==game.key(itemAt(game,right));
  // How many of those there are in each level: none at first, then one, two and three. The best-known one (the first) always joins.
  const NEAR=[0,0,1,2,3];
  // Level 1 has three choices that are easy to tell apart. Later levels have four, and levels 4 and 5 favour look-alikes (same group).
  const makeChoices=(game,q,rand)=>{
    const right=itemAt(game,q),level=q[0],pool=[],key=x=>game.key(itemAt(game,x)),kind=p=>game.kind?game.kind(p):0;
    game.levels.forEach((l,n)=>l.items.forEach((p,i)=>{if(game.key(p)!=game.key(right)&&kind(p)==kind(right)&&Math.abs(n-level)<=1)pool.push([n,i])}));
    const same=x=>game.group(itemAt(game,x))==game.group(right),mixed=shuffle(pool,rand);
    const near=mixed.filter(same),far=mixed.filter(x=>!same(x)),want=level==0?2:3;
    const list=level<=1?far.concat(near):level==2?mixed:near.concat(far),wrong=[];
    (right.near||[]).slice(0,1).concat(shuffle((right.near||[]).slice(1),rand)).slice(0,NEAR[level]).forEach(name=>wrong.push(q.concat(name)));
    list.forEach(x=>{if(wrong.length<want&&!wrong.some(w=>labelOf(game,w)[0]==labelOf(game,x)[0]))wrong.push(x)});
    return shuffle([q].concat(wrong),rand);
  };
  const totals=(pts,players,per)=>{const t=[];for(let p=0;p<players;p++)t.push(0);pts.forEach((x,i)=>{t[playerFor(i,players,per)]+=x});return t};
  // Everyone who shares the top score.
  const winners=t=>{const top=Math.max.apply(null,t);return t.map((x,p)=>x==top?p:-1).filter(p=>p>=0)};
  // A random game, but not the same one twice in a row.
  const pickGame=(ids,last,rand)=>{const pool=ids.length>1?ids.filter(x=>x!=last):ids;return pool[Math.floor(rand()*pool.length)]};
  // Which version of a picture to show: never the one shown last time this item came up. The first time, any of them.
  // Games with a great many versions (a multiple of 12) take a step that also changes the version's remainder by 2, 3 and 4,
  // so those games can hang a setting or a camera on it and be sure that it changes too.
  const nextLook=(last,looks,rand)=>{if(!(looks>1))return 0;if(!isWhole(last)||last<0)return Math.floor(rand()*looks);
    const step=looks%12?1+Math.floor(rand()*(looks-1)):6*Math.floor(rand()*looks/6)+(rand()<.5?1:5);return(last+step)%looks};
  // How many versions of its picture an item has: the game's own (none if it was never drawn), then any photos.
  const ownLooks=(game,p)=>p.drawn===false?0:game.looks||1;
  const looksOf=(game,p)=>ownLooks(game,p)+(p.photos?p.photos.length:0);
  // About one time in three an item with photos shows a photo, however many drawn versions there are.
  const pickLook=(game,p,last,rand)=>{const own=ownLooks(game,p),n=(p.photos||[]).length,was=isWhole(last)?last:-1;
    if(n&&(!own||(own==1&&was==0)||(!(n==1&&was==own)&&rand()<1/3)))return own+nextLook(was-own,n,rand);
    return nextLook(was<own?was:-1,own,rand)};
  const photoOf=(game,p,look)=>(p.photos||[])[look-ownLooks(game,p)]||null;
  // Checks a saved game still fits the current questions, in case the app changed since it was saved.
  const okQ=(game,q)=>Array.isArray(q)&&(q.length<3||typeof q[2]=='string')&&!!game.levels[q[0]]&&!!game.levels[q[0]].items[q[1]];
  const fits=(game,s)=>!!s&&isWhole(s.players)&&s.players>=1&&s.players<=MAX_PLAYERS&&['level','play','yes'].indexOf(s.phase)>=0
    &&Array.isArray(s.order)&&s.order.length==totalFor(game,s.players)&&s.order.every(q=>okQ(game,q))
    &&isWhole(s.i)&&s.i>=0&&s.i<s.order.length&&Array.isArray(s.miss)&&Array.isArray(s.pts)&&s.pts.length==s.i+(s.phase=='yes'?1:0)
    &&Array.isArray(s.opts)&&s.opts.every(q=>okQ(game,q))&&(s.phase=='level'||s.opts.length>=3);
  return{SECONDS,MAX_PLAYERS,shuffle,perLevel,totalFor,levelOf,playerFor,pointsFor,bonusFor,makeOrder,itemAt,labelOf,isRight,makeChoices,totals,winners,pickGame,nextLook,pickLook,looksOf,photoOf,fits};
})();
