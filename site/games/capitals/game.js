// Country Capitals. Nearly every country, easiest first. In the harder levels the wrong answers are other cities of the same country (near).
// Well-known countries come back in the last two levels for that, with an id like 'au 2'. The country is lit up on a map, with its name.
// The first three levels also ask it the other way round: the country of a capital (flip).
// Left out on purpose: countries whose capital is moving or shared between cities.
// The questions are in data/capitals.json.
(function(){
// Two versions of the map: close up, or farther out with more of the world around.
const shapes={},code=p=>p.id.split(' ')[0]; // 'au 2' is Australia again
const read=id=>shapes[id]||(shapes[id]=WORLD_MAP[id].split('|').map(s=>{const v=s.split(' ').map(Number),r={v,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9};for(let i=0;i<v.length;i+=2){r.x0=Math.min(r.x0,v[i]);r.x1=Math.max(r.x1,v[i]);r.y0=Math.min(r.y0,v[i+1]);r.y1=Math.max(r.y1,v[i+1])}r.size=(r.x1-r.x0)*(r.y1-r.y0)*Math.cos((r.y0+r.y1)*Math.PI/360);return r}));
function draw(ctx,p,t,option,i,look){
  // Centre on the main part of the country, leaving out far-off islands and territories.
  const own=code(p),mine=read(own),big=Math.max.apply(null,mine.map(s=>s.size)),main=mine.filter(s=>s.size>big*.3);
  const x0=Math.min.apply(null,main.map(s=>s.x0)),x1=Math.max.apply(null,main.map(s=>s.x1)),y0=Math.min.apply(null,main.map(s=>s.y0)),y1=Math.max.apply(null,main.map(s=>s.y1));
  const cx=(x0+x1)/2,cy=(y0+y1)/2,flat=Math.cos(cy*Math.PI/180),tall=Math.max(y1-y0,(x1-x0)*flat*.62);
  const span=look==1?Math.min(100,Math.max(46,tall*3)):Math.max(9,tall*1.9),k=600/span;
  const X=x=>640+(x-cx)*flat*k,Y=y=>300-(y-cy)*k;
  ctx.fillStyle=look==1?'#3f97a8':'#5fb0e6';ctx.fillRect(0,0,1280,720);ctx.lineJoin='round';ctx.lineWidth=2;ctx.strokeStyle='#3b1a50';
  const paint=(id,fill)=>{ctx.fillStyle=fill;read(id).forEach(s=>{if(X(s.x1)<0||X(s.x0)>1280||Y(s.y0)<0||Y(s.y1)>720)return;ctx.beginPath();for(let j=0;j<s.v.length;j+=2)j?ctx.lineTo(X(s.v[j]),Y(s.v[j+1])):ctx.moveTo(X(s.v[j]),Y(s.v[j+1]));ctx.closePath();ctx.fill();ctx.stroke()})};
  Object.keys(WORLD_MAP).forEach(id=>{if(id!=own)paint(id,look==1?'#f3e3b3':'#fff3d6')});paint(own,look==1?'#7a3fa8':'#ff5b45');
  const r=tall*k/2;if(r<45){ctx.strokeStyle=look==1?'#7a3fa8':'#c93420';ctx.lineWidth=7;ctx.beginPath();ctx.arc(X(cx),Y(cy),r+34,0,7);ctx.stroke()}
}
const name=p=>p.land.charAt(0).toUpperCase()+p.land.slice(1);
MG.define('capitals',{
  key:p=>p.flip?p.land:p.city,
  kind:p=>p.flip?1:0, // countries are only mixed with countries, and cities with cities
  about:p=>p.land,
  group:p=>p.region,
  label:p=>[p.flip?name(p).replace(/^The /,''):p.city],
  title:p=>p.flip?p.city:name(p),
  ask:p=>p.flip?p.city+' is the capital of which country?':'what is the capital of '+p.land+'?',
  answer:p=>p.city+', the capital of '+p.land,
  valid:p=>!!p.city&&!!WORLD_MAP[code(p)],
  still:true,
  looks:2,
  draw
});
})();
