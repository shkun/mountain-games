// Remembers settings and one unfinished game in the browser. If storage is blocked, the app still works.
var MG=window.MG||(window.MG={});
MG.store=(function(){
  const SETTINGS='mountain-games:settings',GAME='mountain-games:game';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  const write=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch(e){}};
  const settings=()=>{
    const s=read(SETTINGS)||{},n=Number(s.players);
    return{players:n>=1&&n<=6?Math.floor(n):2,music:s.music!==false,sound:s.sound!==false,timer:s.timer!==false,last:typeof s.last=='string'?s.last:''};
  };
  return{settings,saveSettings:s=>write(SETTINGS,s),game:()=>read(GAME),saveGame:g=>write(GAME,g)};
})();
