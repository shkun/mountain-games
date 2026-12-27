// The home page and the screens every game shares. Works with a TV remote: arrows move, OK picks, Back opens the menu, 1 to 4 pick an answer.
(function(){
const MG=window.MG,R=MG.rules,$=i=>document.getElementById(i),ctx=$('cv').getContext('2d');
const COLORS=['#c93420','#1c68a8','#2a7a3a','#7a3fa8','#a3500a','#0f6f70'],PLUM='#3b1a50';
const games={},set=MG.store.settings();
let S=null,game=null,paused=false,loading='',homeNote='',bannerUntil=0,t=0,last=0,lockUntil=0,ready=true,shown='';
MG.define=(id,g)=>{games[id]=g};
const entry=id=>MG.list.filter(g=>g.id==id)[0];

// Loads a game's files the first time it is picked, in order.
function load(id,done){
  if(games[id])return done(true);
  const files=entry(id).files;let n=0;
  (function step(){
    if(n==files.length)return done(!!games[id]);
    if(document.querySelector('script[src="'+files[n]+'"]')){n++;return step()}
    const s=document.createElement('script');s.src=files[n];
    s.onload=()=>{n++;step()};s.onerror=()=>{s.parentNode.removeChild(s);done(false)};document.body.appendChild(s);
  })();
}

const per=()=>R.perLevel(game,S.players),count=()=>S.order.length,level=()=>R.levelOf(S.i,per()),turn=()=>R.playerFor(S.i,S.players,per());
const item=()=>R.itemAt(game,S.order[S.i]),totals=()=>R.totals(S.pts,S.players,per()),solo=()=>S.players==1;
const name=p=>'Player '+(p+1),tones=MG.sound.tones;
const save=()=>MG.store.saveGame(S.phase=='end'?null:S),saveSet=()=>MG.store.saveSettings(set);
function fresh(id){const g=game;return{game:id,data:g.version,players:set.players,phase:'level',i:0,order:R.makeOrder(g,set.players,Math.random,MG.store.seen(id)),opts:[],miss:[],pts:[],left:R.SECONDS[0],option:g.option?g.option.choices[0][0]:''}}

const btn=(id,html,cls,off)=>'<button id="'+id+'" class="'+(cls||'')+'"'+(off?' disabled':'')+'>'+html+'</button>';
// Questions come from data files, so their words are never treated as page code.
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const label=q=>{const l=R.labelOf(game,q);return esc(l[0])+(l[1]?'<small>'+esc(l[1])+'</small>':'')};
const asking=()=>typeof game.ask=='function'?game.ask(item()):game.ask;
// The name on the picture: what is being asked about, if the game has one, and then the answer.
const sign=()=>{const about=game.title?game.title(item()):'';return S.phase=='play'?esc(about):S.phase=='yes'?label(S.order[S.i]).replace(/small>/g,'span>')+(about?'<span>'+esc(about)+'</span>':''):''};
const optionName=()=>game.option.choices.filter(c=>c[0]==S.option)[0][1];
const optionBtn=()=>game.option?btn('option',game.option.name+': '+optionName()):'';
const sum=(l,p)=>S.pts.reduce((a,x,i)=>a+(R.levelOf(i,per())==l&&R.playerFor(i,S.players,per())==p?x:0),0);

function showHome(focus){
  $('play').hidden=true;$('home').hidden=false;document.body.className='athome';
  const s=MG.store.game(),e=s&&entry(s.game);
  $('note').textContent=loading?'Opening '+entry(loading).name+'...':homeNote||'Pick a game with the arrows, then press OK.';
  $('resume').hidden=!e;if(e)$('resume').innerHTML='Keep playing '+e.name+'<small>Question '+(s.i+1)+' of '+s.order.length+', '+(s.players==1?'1 player':s.players+' players')+'</small>';
  $('tiles').innerHTML=MG.list.map(g=>'<div class="cell"><button class="tile" id="g-'+g.id+'"><img src="'+g.tile+'" alt=""><b>'+g.name+'</b><small>'+g.blurb+'</small></button></div>').join('')
    +'<div class="cell"><button class="tile" id="random"><img src="random.svg" alt=""><b>Random game</b><small>Let Pip pick for you</small></button></div>';
  let h='';for(let n=1;n<=R.MAX_PLAYERS;n++)h+='<button id="n-'+n+'" class="num'+(set.players==n?' on':'')+'" aria-pressed="'+(set.players==n)+'" aria-label="'+n+(n==1?' player':' players')+'">'+n+'</button>';
  $('nums').innerHTML=h;$('music').innerHTML='Music: '+(set.music?'on':'off');$('music').setAttribute('aria-pressed',set.music);
  const el=(focus&&$(focus))||(e?$('resume'):$('g-'+MG.list[0].id));el.focus();
}

const WIN=list=>list.length==1?name(list[0])+' wins!':list.length==S.players?"It's a tie!":list.slice(0,-1).map(name).join(', ')+' and '+name(list[list.length-1])+' tie!';
function show(focus){
  $('home').hidden=true;$('play').hidden=false;$('play').className=paused?'paused':''; // the picture hides in the menu, so pausing gives no extra time to look
  document.body.className='';
  const f=paused?'menu':S.phase,on=S.phase!='end',tt=totals(),many=S.players>3;
  $('scores').className=many?'many':'';
  $('scores').innerHTML=tt.map((x,p)=>'<div class="who"'+(on&&turn()==p?' data-now style="background:'+COLORS[p]+';color:#fff"':'')+'><span>'+(solo()?'Score':many?'P'+(p+1):name(p))+'</span> <b>'+x+'</b></div>').join('');
  const words=sign();$('sign').hidden=!words||paused;$('sign').innerHTML=words?'<div>'+words+'</div>':'';
  $('bird').setAttribute('class',(S.phase=='yes'&&S.pts[S.i]>0)||S.phase=='end'?'yay':'');
  const bars='<div class="lv">'+game.levels.map((l,n)=>'<i><u style="width:'+Math.min(100,Math.max(0,(S.pts.length-n*per())/per()*100))+'%"></u></i>').join('')+'</div>';
  let h='',say='';
  if(f=='level'){
    const l=game.levels[level()];
    say=level()?'Level '+(level()+1)+'! These are getting trickier.':solo()?"Hi, I'm Pip! Let's see how many you know.":"Hi, I'm Pip! Take turns with the remote. "+name(turn())+' goes first.';
    h='<h2>Level '+(level()+1)+' of '+game.levels.length+': '+esc(l.name)+'</h2>'+bars+'<p class="sub">'+l.points+' points for the first try, '+l.points/2+' for the second.'+(set.timer?' Up to '+R.bonusFor(l.points,0)+' more for a fast answer!':'')+'</p>'+btn('go',level()?'Next level':"Let's go!",'go')+(level()?'':optionBtn())+btn('menu','Menu','quiet');
  }else if(f=='play'){
    const m=S.miss;say=m.length?(m[m.length-1]<0?"Time's up! Clue: ":'Good try! Clue: ')+item().clue:solo()?asking().charAt(0).toUpperCase()+asking().slice(1):name(turn())+', '+asking();
    h='<h2>Question '+(S.i+1)+' of '+count()+'</h2>'+S.opts.map((o,k)=>btn('o'+k,label(o),'',m.indexOf(k)>=0)).join('')+btn('menu','Menu','quiet');
  }else if(f=='yes'){
    const p=S.pts[S.i];say=(p?'Yes! You found ':'It was ')+game.answer(item())+'. '+item().fact;
    h='<h2>'+(p?'+'+p+' points'+(solo()?'':' for '+name(turn())):'No points this time')+'</h2>'+(S.bonus?'<p class="sub">'+(p-S.bonus)+' + '+S.bonus+' speed bonus</p>':'')+bars+btn('next',S.i==count()-1?(solo()?'See your score':'See who won'):'Next','go')+btn('menu','Menu','quiet');
  }else if(f=='end'){
    const w=R.winners(tt);say=solo()?'You scored '+tt[0]+' points. Well played!':w.length==1?WIN(w)+' Well played, everyone.':'What a close game! Well played, everyone.';
    h='<h2>'+(solo()?'Your score':WIN(w))+'</h2><table><tr><th>Level</th>'+tt.map((x,p)=>'<th>'+(solo()?'Points':'P'+(p+1))+'</th>').join('')+'</tr>'+game.levels.map((l,n)=>'<tr><td>'+(many?n+1:esc(l.name))+'</td>'+tt.map((x,p)=>'<td>'+sum(n,p)+'</td>').join('')+'</tr>').join('')+'</table>'+btn('again','Play again','go')+btn('home2','All games');
  }else{
    say='Taking a break. Your game is saved on this screen.';
    h='<h2>Menu</h2>'+btn('back','Keep playing','go')+optionBtn()+btn('m-music','Music: '+(set.music?'on':'off'))+btn('m-sound','Sound effects: '+(set.sound?'on':'off'))+btn('m-timer','Timer: '+(set.timer?'on':'off'))+btn('home2','All games','quiet');
  }
  $('talk').textContent=say;$('panel').innerHTML=h;picture();
  const el=(focus&&$(focus))||$('panel').querySelector('.go')||$('panel').querySelector('button:not([disabled])');if(el)el.focus();
}
// Games show either a drawing on the canvas or a picture file. The clock waits until the picture has arrived.
const onQuestion=()=>S.phase=='play'||S.phase=='yes';
const photoNow=()=>onQuestion()?R.photoOf(game,item(),S.look||0):null;
function picture(){
  const im=$('pic'),photo=photoNow(),src=photo?photo.file:game.image&&onQuestion()?game.image(item(),S.look||0):'';
  $('cv').hidden=!game.draw||!!photo;$('pics').className=photo?'photo':'';$('credit').textContent=photo?photo.credit:'';$('pics').hidden=!src;if(!src){ready=true;shown='';return}
  if(src==shown)return;
  shown=src;ready=false;im.style.visibility='hidden';
  im.onload=()=>{ready=true;im.style.visibility='visible'};
  im.onerror=()=>{$('talk').textContent='The picture is taking a while. Check the internet connection.';setTimeout(()=>{if(shown==src)im.src=src+'?again='+Date.now()},2500)};
  im.src=src;
  const n=S.order[S.i+1];if(n){const p=R.itemAt(game,n);if(game.image)for(let v=0;v<(game.looks||1);v++)new Image().src=game.image(p,v);(p.photos||[]).forEach(x=>{new Image().src=x.file})} // fetch the next one early
}
function banner(html,color,ms){const b=$('banner');b.innerHTML=html;b.style.background=color;b.hidden=false;bannerUntil=Date.now()+ms}
const hideBanner=()=>{$('banner').hidden=true};
function levelUp(){S.phase='level';t=0;banner('Level '+(level()+1)+'<small>'+esc(game.levels[level()].name)+'</small>',PLUM,1e9);if(S.i)save();show()}
function ask(){S.phase='play';S.miss=[];MG.store.saveSeen(S.game,item().id);const many=R.looksOf(game,item());S.look=R.pickLook(game,item(),MG.store.look(S.game,item().id),Math.random);if(many>1)MG.store.saveLook(S.game,item().id,S.look);S.left=R.SECONDS[0];S.opts=R.makeChoices(game,S.order[S.i],Math.random);t=0;lockUntil=Date.now()+700;if(solo())hideBanner();else banner(name(turn())+"<small>It's your turn!</small>",COLORS[turn()],1500);save();show()}
function reveal(wait){S.phase='yes';t=Math.max(t,17);lockUntil=Date.now()+wait;save();show()}
// The speed bonus for answering right now. None on the second try, or with the timer off.
const bonusNow=()=>S.phase=='play'&&set.timer&&!S.miss.length?R.bonusFor(game.levels[level()].points,R.SECONDS[0]-S.left):0;
function pick(k){
  if(S.phase!='play'||!S.opts[k]||S.miss.indexOf(k)>=0)return;
  if(R.isRight(game,S.opts[k],S.order[S.i])){S.bonus=bonusNow();S.pts.push(R.pointsFor(game.levels[level()].points,S.miss.length)+S.bonus);tones([523,659,784,1047])}
  else if(missed(k))return;
  reveal(500);
}
// A wrong pick, or running out of time (k = -1). Returns true if the player still has a second try.
function missed(k){S.miss.push(k);tones([330,262]);if(S.miss.length<2){S.left=R.SECONDS[1];lockUntil=Date.now()+(k<0?700:0);save();show();return true}S.bonus=0;S.pts.push(0);return false}
// The bar shrinks from full to empty and turns red for the last few seconds. It waits during the menu and the turn banner.
function drawTimer(d){
  const b=$('timer'),on=S.phase=='play'&&set.timer;
  if(on&&!paused&&ready&&$('banner').hidden){S.left=Math.max(0,S.left-Math.min(1,d/1000));if(!S.left){if(!missed(-1))reveal(700);return drawTimer(0)}}
  const part=on?S.left/R.SECONDS[S.miss.length?1:0]*100:0;
  $('clock').className=on?'on':'';b.className=on?(S.left<=6?'on low':'on'):'';b.firstChild.style.width=part+'%';b.setAttribute('aria-valuenow',Math.round(part));
  const extra=bonusNow(),x=$('bonus'),words=extra?'+'+extra:'';if(x.textContent!=words)x.textContent=words;
}
function open(id,saved){
  if(loading)return;
  full();loading=id;homeNote='';showHome(document.activeElement&&document.activeElement.id);
  load(id,found=>found?MG.data.get(id,games[id].valid,saved&&saved.data,begin):begin(null));
  function begin(data){
    loading='';
    if(!data){homeNote="That game didn't open. Check the internet connection and try again.";return showHome('g-'+id)}
    game=Object.assign({},games[id],data);
    if(saved&&(saved.data!=data.version||!R.fits(game,saved))){MG.store.saveGame(null);homeNote='That saved game no longer fits, so please start a new one.';return showHome('g-'+id)}
    set.last=id;saveSet();remote.guard();paused=false;shown='';last=0;lockUntil=Date.now()+300;
    S=saved||fresh(id);
    if(game.option&&!game.option.choices.some(c=>c[0]==S.option))S.option=game.option.choices[0][0];
    if(S.phase=='level')levelUp();else{t=S.phase=='yes'?17:0;hideBanner();show()}
  }
}
function leave(){const id=S&&S.game;S=null;paused=false;hideBanner();showHome(MG.store.game()?'resume':'g-'+id)}
function press(id){
  if(Date.now()<lockUntil)return;
  MG.sound.wake();
  if(id=='random')open(R.pickGame(MG.list.map(g=>g.id),set.last,Math.random));
  else if(id.slice(0,2)=='g-')open(id.slice(2));
  else if(id=='resume')open(MG.store.game().game,MG.store.game());
  else if(id.slice(0,2)=='n-'){set.players=+id.slice(2);saveSet();showHome(id)}
  else if(id=='music'||id=='m-music'){set.music=!set.music;saveSet();MG.sound.setMusic(set.music);S?show(id):showHome(id)}
  else if(id=='m-sound'){set.sound=!set.sound;saveSet();MG.sound.setEffects(set.sound);show(id);tones([660])}
  else if(id=='m-timer'){set.timer=!set.timer;saveSet();show(id)}
  else if(id=='option'){const c=game.option.choices.map(x=>x[0]);S.option=c[(c.indexOf(S.option)+1)%c.length];show(id)}
  else if(/^o\d$/.test(id))pick(+id.slice(1));
  else if(id=='go')ask();
  else if(id=='next'){if(S.i==count()-1){S.phase='end';save();tones([523,659,784,1047,1319]);banner(solo()?totals()[0]+' points!':WIN(R.winners(totals())),PLUM,1e9);show()}else{S.i++;S.i%per()?ask():levelUp()}}
  else if(id=='menu'){paused=true;show()}
  else if(id=='back'){paused=false;last=0;if(S.phase!='level'||S.i)save();show()}
  else if(id=='again'){S=fresh(S.game);levelUp()}
  else if(id=='home2')leave();
}
// Fills the screen where the TV browser allows it.
function full(){const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;if(f&&!document.fullscreenElement&&!document.webkitFullscreenElement)try{const r=f.call(e);if(r&&r.catch)r.catch(()=>{})}catch(x){}}

const remote=MG.remote({
  root:()=>S?$('panel'):$('home'),press,
  back(){if(!S)return false;lockUntil=0;press(paused?'back':S.phase=='end'?'home2':'menu');return true},
  digit(n){if(S){const b=S.phase=='play'&&!paused&&$('o'+(n-1));if(b&&!b.disabled)press(b.id)}else if($('n-'+n))press('n-'+n)}
});

// Draws canvas games. If the TV can't keep up, the picture is drawn at a lower size instead of stuttering.
const SIZES=[[1280,720],[960,540],[640,360]];let size=0,slow=0,frames=0,drawn='';
function frame(now){
  requestAnimationFrame(frame);if(!S){last=0;return}
  const d=last?now-last:33;if(last&&d<30)return;last=now;
  if(!$('banner').hidden&&Date.now()>bannerUntil)hideBanner();
  drawTimer(d);
  if(paused||!game.draw||photoNow()||S.phase=='level'||S.phase=='end')return;
  if($('banner').hidden)t+=Math.min(.1,d/1000)*1.15;
  if(game.still){const now=S.game+S.order[S.i]+'/'+S.look;if(now==drawn)return;drawn=now}else drawn=''; // a still picture is drawn once
  const s=SIZES[size],begun=performance.now();
  ctx.setTransform(s[0]/1280,0,0,s[1]/720,0,0);game.draw(ctx,item(),t,S.option,S.i,S.look||0);
  if(game.still)return;
  frames++;if(performance.now()-begun>28||d>70)slow++;
  if(frames==45){if(slow>22&&size<2){size++;$('cv').width=SIZES[size][0];$('cv').height=SIZES[size][1]}frames=slow=0}
}
// The clock is saved when the page closes, so coming back doesn't refill it.
window.addEventListener('pagehide',()=>{if(S&&(S.phase!='level'||S.i))save()});
MG.sound.setEffects(set.sound);MG.sound.setMusic(set.music);
showHome();requestAnimationFrame(frame);window.gameReady=true;
})();
