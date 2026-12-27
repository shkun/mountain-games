// US State Capitals. All 50 states, easiest first, each asked both ways: the capital of a state, or the state of a capital (flip).
// The map lights up the state being asked about. The last two levels ask for
// every capital once more, and there the wrong answers are other cities of the same state (near).
// The questions are in data/states.json.
(function(){
const paths={},boxes={};
// The middle and size of a state, read from its outline, so that tiny states can get a ring around them.
const box=n=>{if(!boxes[n]){const v=US_MAP[n].match(/-?[\d.]+/g).map(Number),x=v.filter((_,i)=>i%2==0),y=v.filter((_,i)=>i%2);const a=Math.min.apply(null,x),b=Math.max.apply(null,x),c=Math.min.apply(null,y),d=Math.max.apply(null,y);boxes[n]={x:(a+b)/2,y:(c+d)/2,size:Math.max(b-a,d-c)}}return boxes[n]};
// Two versions: the whole country, or a close-up of the state and its neighbours.
function draw(ctx,p,t,option,i,look){
  ctx.fillStyle='#5fb0e6';ctx.fillRect(0,0,1280,720);
  const b=box(p.state),zoom=look==1?Math.min(4,300/b.size):.92;
  ctx.save();if(look==1){ctx.fillStyle='#3f97a8';ctx.fillRect(0,0,1280,720);ctx.translate(640,285);ctx.scale(zoom,zoom);ctx.translate(-b.x,-b.y)}else{ctx.translate(191,8);ctx.scale(zoom,zoom)}ctx.lineJoin='round';
  const paint=(n,f)=>{const s=paths[n]||(paths[n]=new Path2D(US_MAP[n]));ctx.fillStyle=f;ctx.fill(s);ctx.strokeStyle='#3b1a50';ctx.lineWidth=look==1?2.5/zoom:1.5;ctx.stroke(s)};
  Object.keys(US_MAP).forEach(n=>{if(n!=p.state)paint(n,look==1?'#f3e3b3':'#fff3d6')});paint(p.state,look==1?'#7a3fa8':'#ff5b45');
  if(look!=1&&b.size<75){ctx.strokeStyle='#c93420';ctx.lineWidth=7;ctx.beginPath();ctx.arc(b.x,b.y,b.size/2+20,0,7);ctx.stroke()}
  ctx.restore();
}
MG.define('states',{
  key:p=>p.flip?p.state:p.city,
  kind:p=>p.flip?1:0, // states are only mixed with states, and cities with cities
  about:p=>p.state,
  group:p=>p.region,
  label:p=>[p.flip?p.state:p.city],
  title:p=>p.flip?p.city:p.state,
  ask:p=>p.flip?p.city+' is the capital of which state?':'what is the capital of '+p.state+'?',
  answer:p=>p.city+', the capital of '+p.state,
  valid:p=>!!p.city&&!!US_MAP[p.state],
  still:true,
  looks:2,
  draw
});
})();
