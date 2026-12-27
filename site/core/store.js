// Remembers settings and one unfinished game in the browser. If storage is blocked, the app still works.
var MG=window.MG||(window.MG={});
MG.store=(function(){
  const SETTINGS='mountain-games:settings',GAME='mountain-games:game',LOOKS='mountain-games:looks',SEEN='mountain-games:seen';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  const write=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch(e){}};
  const settings=()=>{
    const s=read(SETTINGS)||{},n=Number(s.players);
    return{players:n>=1&&n<=6?Math.floor(n):2,music:s.music!==false,sound:s.sound!==false,timer:s.timer!==false,last:typeof s.last=='string'?s.last:''};
  };
  // The version of each picture shown last, by game and item.
  const look=(g,id)=>{const a=read(LOOKS);return a&&a[g]?a[g][id]:undefined};
  const saveLook=(g,id,n)=>{const a=read(LOOKS)||{};(a[g]=a[g]||{})[id]=n;write(LOOKS,a)};
  // When each item was last shown, by game: a counter that goes up by one with every question.
  const seen=g=>{const a=read(SEEN);return(a&&a.games&&a.games[g])||{}};
  const saveSeen=(g,id)=>{const a=read(SEEN)||{},n=(Number(a.n)||0)+1,games=a.games||{};(games[g]=games[g]||{})[id]=n;write(SEEN,{n,games})};
  return{seen,saveSeen,look,saveLook,settings,saveSettings:s=>write(SETTINGS,s),game:()=>read(GAME),saveGame:g=>write(GAME,g)};
})();
