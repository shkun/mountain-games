// Puts a landmark in its surroundings and films it four ways: on foot, by bike, by drone and by train.
const MODES={walk:'Walking',bike:'Biking',drone:'Drone',train:'Train'};
const SKY={day:['#5fb0e6','#e9f5ee'],dawn:['#86bfe6','#ffe0d2'],sunset:['#f5935a','#ffe6ab'],cold:['#8fb6d2','#eef4f4'],night:['#101a40','#33407c'],sea:['#1687b8','#0c5b93']};
const GROUND={grass:['#8cc46a','#5f9d50'],sand:['#eec88a','#d9a35e'],dry:['#e6bd62','#c98f45'],plaza:['#d9cfc0','#b5a793'],snow:['#ffffff','#cfe0ee'],water:['#58a5c4','#1f6489'],salt:['#f6f4fb','#c9d3ea'],seabed:['#e6d08f','#b79a5c']};
const BACK={
  none(){},
  hills(h,dx,n){const up=.7+rs(1)*1.300,H=pickOf([['#a9cfae','#86b98a'],['#b8d29a','#98bd78'],['#a3c4c0','#84ada3']],2);for(let r=0;r<2;r++){c.fillStyle=n?['#26315f','#1d274f'][r]:H[r];c.beginPath();c.moveTo(-10,h+4);for(let x=-10;x<=1300;x+=26)c.lineTo(x,h-(46-r*22)-(34-r*10)*up*Math.sin(rs(3)*6+(x+dx*(1+r))/(150+r*50)+r));c.lineTo(1300,h+4);c.fill()}},
  dunes(h,dx){for(let r=0;r<2;r++){c.fillStyle=['#efc78d','#e4b373'][r];c.beginPath();c.moveTo(-10,h+4);for(let x=-10;x<=1300;x+=26)c.lineTo(x,h-24+r*10-18*Math.sin((x+dx*(1+r))/170+r*2));c.lineTo(1300,h+4);c.fill()}},
  peaks(h,dx){for(let i=0;i<6;i++)at(wrap(i*290-dx,1740)-230,h+3,.95,()=>peak(0,170+rs(i+20)*90,120+rs(i)*130,'#a5bccf','#8aa5bd',1))},
  jungle(h,dx){for(let r=0;r<2;r++)for(let i=0;i<30;i++){const x=wrap(i*52-dx*(1+r*.4)+r*26,1560)-120;disc(x,h-12-r*-8-rs(i+r*40)*40,30+rs(i+9)*16,r?'#4f8f4e':'#74ad6c')}},
  pines(h,dx){for(let i=0;i<30;i++)at(wrap(i*50-dx,1500)-90,h+4,.6+rs(i)*.8,PROPS.pine)},
  trees(h,dx){for(let i=0;i<22;i++)at(wrap(i*68-dx,1496)-100,h+4,.7+rs(i)*.7,()=>PROPS[['tree','oak','poplar'][Math.floor(rs(i+30)*3)]](0,i))},
  palms(h,dx){for(let i=0;i<13;i++)at(wrap(i*115+rs(i)*60-dx,1500)-110,h+4,.6+rs(i+20)*.5,()=>PROPS.palm(i))},
  acacias(h,dx){for(let i=0;i<10;i++)at(wrap(i*150+rs(i)*80-dx,1500)-110,h+4,.6+rs(i+20)*.6,PROPS.acacia)},
  houses(h,dx){const W=pickOf([['#e8c9a4','#d9a98a','#efdcbc','#c9b2a0'],['#f3ead9','#e3d3bd','#f7f1e4','#d9c7b2'],['#e6b8a0','#f0d29a','#c9d3c0','#e8a98a']],1);for(let i=0;i<20;i++){const x=wrap(i*78-dx,1560)-120,t=48+rs(i)*64,k=Math.floor(rs(i+50)*4);rect(x,h-t,70,t+4,W[k]);poly([[x-5,h-t],[x+35,h-t-14-rs(i+70)*24],[x+75,h-t]],['#a8523c','#7a5a50','#8d6a5a','#b9604a'][Math.floor(rs(i+90)*4)]);for(let a=0;a<3;a++)rect(x+11+a*19,h-t+14,9,14,'#6d5648')}},
  // Tall town houses with grey roofs and balconies.
  town(h,dx){const W=pickOf([['#efe3cc','#e4d3b5','#f5ecda'],['#e9c7ae','#f1dcc2','#dcb79c'],['#d5dbe0','#e9ecea','#c3ccd3']],2);for(let i=0;i<13;i++){const x=wrap(i*118-dx,1534)-130,t=104+rs(i)*56;rect(x,h-t,112,t+4,W[Math.floor(rs(i+40)*3)]);poly([[x-3,h-t],[x+10,h-t-30],[x+102,h-t-30],[x+115,h-t]],'#74808c');for(let a=0;a<4;a++)for(let b=0;b<Math.floor(t/34);b++){rect(x+12+a*25,h-t+10+b*34,13,18,'#5f6f80');rect(x+9+a*25,h-t+28+b*34,19,3,'#4a5561')}}},
  skyline(h,dx){for(let i=0;i<24;i++){const x=wrap(i*62-dx,1488)-90,t=50+rs(i)*150,w=40+rs(i+30)*20;rect(x,h-t,w,t+4,['#8ea3bb','#a5b6c8','#7f95b0'][Math.floor(rs(i+60)*3)]);if(rs(i+80)<.25)rect(x+w/2-2,h-t-26,4,26,'#7f95b0');for(let a=0;a<3;a++)for(let b=0;b<t/24-1;b++)rect(x+7+a*13,h-t+10+b*24,7,11,'#dff0fa')}},
  // A patchwork of far fields with a hedge or two.
  fields(h,dx){BACK.hills(h-14,dx);for(let i=0;i<9;i++){const x=wrap(i*170-dx,1530)-190;poly([[x,h+4],[x+40,h-26-rs(i)*14],[x+210,h-26-rs(i)*14],[x+190,h+4]],['#e8d06a','#a9c95e','#c9b25a','#8fbd6a','#b79ad0'][Math.floor(rs(i+20)*5)])}for(let i=0;i<12;i++)disc(wrap(i*131-dx,1530)-100,h-4,13+rs(i+50)*8,'#5f8f4c')},
  mesas(h,dx){for(let i=0;i<7;i++){const x=wrap(i*230-dx,1610)-170,w=60+rs(i)*70,t=60+rs(i+10)*90;poly([[x-w-24,h+4],[x-w,h-t*.45],[x-w,h-t],[x+w,h-t],[x+w,h-t*.45],[x+w+24,h+4]],i%2?'#d98a62':'#c9764f');rect(x-w,h-t*.72,2*w,7,'rgba(110,50,30,.22)')}},
  islands(h,dx){BACK.sea(h);for(let i=0;i<5;i++)half(wrap(i*330+rs(i)*120-dx,1650)-170,h+2,70+rs(i+10)*90,26+rs(i+20)*60,i%2?'#7faa8a':'#93b89c')},
  reefs(h,dx){for(let i=0;i<9;i++){const x=wrap(i*180-dx,1620)-150;half(x,h+4,80+rs(i)*50,40+rs(i+10)*80,i%2?'#1c6f95':'#23809f');at(x,h-20-rs(i+10)*40,.6,()=>PROPS.coral(0,i))}},
  sea(h){rect(0,h-26,1280,30,'#4f94b4');rect(0,h-26,1280,3,'#8cc3d8')}
};
// Which things belong in the sky, and which only make sense on water. Others keep to the shore.
const FLYERS={gull:1,kite:1,jellyfish:1,toucan:1,balloon:1,fish:1,turtle:1},FLOATERS={boat:1,sail:1,gondola:1,junk:1,kayak:1,ducks:1,buoy:1,iceberg:1};

function pip(x,y,s,t){at(x,y+2*Math.sin(t*3),s,()=>{c.translate(-60,-114);curve([14,72],[[18,46,40,34,62,38],[82,42,88,58,84,76],[80,94,68,102,50,102],[34,102,10,92,4,82]],'#fff');curve([22,72],[[34,58,56,58,68,72],[60,90,36,94,22,72]],'#cfe3f2');curve([58,48],[[54,22,62,8,78,8],[94,8,100,22,94,32],[88,42,80,42,80,58]],'#fff');curve([88,16],[[120,30],[116,56,92,62,84,42]],'#ff8a1f');poly([[88,16],[120,30],[86,34]],'#ffb347');disc(80,20,4.500,'#3b1a50');curve([62,11],[[66,1,84,-1,90,8]],'#2f7fc4');line([[88,8],[100,11]],5,'#1f5a91')})}

// Three tints for each time of day.
const TINTS={day:[SKY.day,['#4a9fe0','#d8eefa'],['#7cc3e8','#fdf3dc']],dawn:[SKY.dawn,['#b9a6dd','#ffdcc4'],['#9ccbe0','#ffeeb8']],sunset:[SKY.sunset,['#d9627a','#ffcf8f'],['#8a6bb0','#ffb98a']],cold:[SKY.cold,['#a9b8c4','#e4e9ea'],['#7f9fc0','#dfe8ee']],night:[SKY.night,['#1b1540','#4a3a7c'],['#0d2744','#2c5a7c']],sea:[SKY.sea,['#1a9db0','#0d5f80'],['#2a78b8','#143f80']]};
const fireworks=(t,h)=>{for(let i=0;i<5;i++){const a=wrap(t*.45+i*.21,1),x=170+i*235+40*Math.sin(Math.floor(t*.45+i*.21)*2+i),y=h*(.2+.09*(i*2%5)),n=14;for(let j=0;j<n;j++){const q=j/n*6.283,r=24+100*smooth(a*1.300);line([[x+Math.cos(q)*r*.7,y+Math.sin(q)*r*.7],[x+Math.cos(q)*r,y+Math.sin(q)*r+20*a*a]],4,['rgba(255,208,47,','rgba(255,120,110,','rgba(140,220,255,'][i%3]+(1-a)+')')}}};
const rainbow=h=>{['#ff6b5e','#ffab49','#ffe066','#8fd16f','#69b7ec','#a98be0'].forEach((f,i)=>{c.globalAlpha=.55;c.strokeStyle=f;c.lineWidth=15;c.beginPath();c.arc(640,h+70,470-i*15,Math.PI,0);c.stroke()});c.globalAlpha=1};
// Something close to the camera at the top of the picture: a leafy branch in one corner, or a string of flags.
function topFrame(plan,t){
  if(plan.frame=='branch'){const L=LEAVES[Math.floor(rs(200)*4)],left=plan.x>0;c.save();if(!left){c.translate(1280,0);c.scale(-1,1)}
    line([[-20,40],[150,62],[300,34+4*Math.sin(t)]],12,'#6a4636');line([[120,58],[210,112]],7,'#6a4636');for(let i=0;i<26;i++){const q=rs(210+i);oval(-10+q*330,18+rs(240+i)*(120-q*70)+3*Math.sin(t*1.300+i),24,13,L[i%3],rs(270+i)*3)}c.restore()}
  if(plan.frame=='bunting')for(let i=0;i<17;i++){const x=i*80,y=q=>16+46*Math.sin(q/1280*Math.PI);line([[x,y(x)],[x+80,y(x+80)]],2,'#5a4a55');poly([[x+20,y(x+20)],[x+60,y(x+60)],[x+40,y(x+40)+36+3*Math.sin(t*3+i)]],['#e8453c','#ffcb2e','#2f8fc4','#2e8b57'][i%4])}
}
function drawScene(ctx,place,mode,t,look){
  c=ctx;const plan=planScene(place,look||0);seed=plan.seed;
  const k=smooth(t/20),night=plan.sky=='night',sea=plan.sky=='sea',drone=mode=='drone';
  const cam={walk:{h:452,x:640+470*(1-k),s:.8+.28*k,v:20,bob:4*Math.sin(t*5)},bike:{h:440,x:640+190*(1-k),s:.36+.7*k,v:44,bob:2.500*Math.sin(t*9)},drone:{h:210+40*k,x:640-330*(1-k)+14*Math.sin(t*.7),s:.34+.66*k,v:24,bob:7*Math.sin(t*1.100)},train:{h:430,x:1450-830*k,s:1,v:120,bob:1.500*Math.sin(t*16)}}[mode];
  const h=cam.h+(drone?0:plan.rise),go=t*cam.v,base=drone?h+60+150*k:h+4;
  cam.x+=plan.x*k;cam.s=Math.min(cam.s*plan.size,(base-(mode=='train'?56:10))/352); // the top of the landmark always stays in the picture
  c.save();c.translate(0,cam.bob);
  // sky
  const S=TINTS[plan.sky][plan.tone],sunX=80+plan.sun*1120;rect(-20,-20,1320,h+40,grad(0,h,S[0],S[1]));
  if(night){for(let i=0;i<60;i++)disc(rs(i)*1280,rs(i+70)*h*.8,1+rs(i+9)*1.800,'rgba(255,255,255,'+(.5+.4*Math.sin(t*2+i))+')');disc(sunX,92,34,'#fff6d6');if(plan.tone)disc(sunX+14,84,30,S[0])}
  else if(sea){for(let i=0;i<5;i++)poly([[i*300-40+30*Math.sin(t*.4+i),-20],[i*300+60+30*Math.sin(t*.4+i),-20],[i*300-60,h],[i*300-260,h]],'rgba(255,255,255,.07)');for(let i=0;i<26;i++)disc(wrap(i*97,1280)+6*Math.sin(t*2+i),h-wrap(t*46+i*67,h),3+i%4*2,'rgba(255,255,255,.35)')}
  else{if(plan.sky!='cold')disc(sunX,(drone?70:110)+plan.tone*30,46,plan.sky=='sunset'?'#fff0c4':'#fff7dc');for(let i=0;i<plan.clouds;i++)cloud(wrap(i*290+rs(i+150)*180-go*.12,1740)-230,(drone?30:50)+rs(i+160)*130,.7+rs(i+170)*.9,'rgba(255,255,255,.82)')}
  if(plan.extra=='rainbow')rainbow(h);
  BACK[plan.back](h,go*.22,night);
  if(plan.extra=='fireworks')fireworks(t,h);
  // ground
  const river=plan.ground=='river',shore=plan.ground=='shore',water=plan.ground=='water',bank=GROUND[plan.bank],G=GROUND[river||shore?'water':plan.ground];
  const edge=river?base+34:h,ps=drone?.62:.98,py=(drone?base+66:h+92)+(shore?46:0)+(river?26:0);
  if(river)rect(-20,h,1320,edge-h+4,grad(h,edge,bank[0],bank[1]));
  rect(-20,edge,1320,740-edge,grad(edge,720,G[0],G[1]));
  if(river)rect(-20,edge,1320,8,plan.bank=='plaza'?'#93836f':'#7a6a48');
  if(water||river||shore||plan.ground=='salt'){c.fillStyle=plan.ground=='salt'?'rgba(150,165,200,.35)':'rgba(255,255,255,.3)';for(let i=0;i<56;i++){const y=edge+8+(712-edge)*((i*37%56)/56),q=(y-edge)/(720-edge);c.fillRect(wrap(i*211-go*(.4+q),1400)-90,y,26+70*q,1.500+2.500*q)}}
  else if(plan.ground=='plaza')for(let i=0;i<9;i++){const y=h+8+i*i*4;rect(-20,y,1320,2,'rgba(90,70,50,.14)');if(plan.tone)for(let j=0;j<16;j++)line([[wrap(j*92-go*.5,1470)-90,y],[wrap(j*92-go*.5,1470)-90-(plan.tone-1.500)*20,y+8+i*8]],1.500,'rgba(90,70,50,.12)')}
  else for(let i=0;i<34;i++){const y=h+14+(690-h)*((i*29%34)/34),q=(y-h)/(720-h);oval(wrap(i*173+rs(i)*90-go*(.4+q),1400)-60,y,16+34*q,2+5*q,'rgba(60,50,30,.08)')}
  // a path, stream or flowers on the way to the landmark
  if(!water&&!river&&!shore){const b=cam.x+plan.bend,w=drone?.6:1,way=(f,n)=>curve([cam.x-16*n,base+2],[[cam.x-30*n+plan.bend*.1,base+70,b-190*n*w,730],[b+190*n*w,730],[cam.x+70*n+plan.bend*.1,base+70,cam.x+16*n,base+2]],f);
    if(plan.feature=='path')way(plan.ground=='snow'?'#dbe6f0':'#e9d8b4',1);if(plan.feature=='stream'){way('#7a9a5a',1.150);way('#6fb7d6',1)}
    if(plan.feature=='tracks')[-1,1].forEach(q=>line([[cam.x+q*8,base+4],[b+q*90,730]],5,'rgba(120,145,180,.45)'));
    if(plan.feature=='stripes')for(let i=-7;i<8;i++)poly([[cam.x+i*60-6,base+2],[cam.x+i*60+6,base+2],[cam.x+i*210+50,730],[cam.x+i*210-50,730]],'rgba(255,255,255,.12)');
    if(plan.feature=='meadow'){const F=pickOf([['#fff','#ffcb2e'],['#e8453c','#ff8a5b'],['#8a63c9','#c7a6ee'],['#ff8fc0','#fff']],180);for(let i=0;i<90;i++){const y=h+10+(700-h)*rs(i+300),q=(y-h)/(720-h);disc(wrap(rs(i+400)*1400-go*(.4+q),1400)-60,y,1.500+4*q,F[i%2])}}}
  // landmark
  if(drone)oval(cam.x,base+4,430*cam.s,26*cam.s,'rgba(30,30,50,.12)');
  const dark=night&&place.id!='lapland';if(dark)rect(-20,-20,1320,760,'rgba(16,22,64,.36)');
  if(dark&&!sea){const g=c.createRadialGradient(cam.x,base-120*cam.s,20,cam.x,base-120*cam.s,380*cam.s);g.addColorStop(0,'rgba(255,226,150,.6)');g.addColorStop(1,'rgba(255,226,150,0)');rect(-20,-20,1320,760,g)}
  at(cam.x,base,cam.s,()=>LM[place.id](t));
  if(!water&&!shore)plan.around.forEach((q,i)=>at(cam.x+q[1]*cam.s,base+q[2]*cam.s,q[3]*cam.s*(drone?.8:1),()=>{oval(3,1,40,6,'rgba(30,30,50,.14)');PROPS[q[0]](t,i)}));
  // from the air, more trees dotted over the open ground
  if(drone&&!water&&!shore&&!river&&!sea&&plan.ground!='plaza'&&plan.ground!='salt')for(let i=0;i<14;i++){const y=base+20+rs(i+260)*(700-base);at(wrap(rs(i+280)*1500-go*.5,1500)-110,y,.32+.3*(y-h)/(720-h),()=>PROPS[plan.plants[i%plan.plants.length]](t,i))}
  if(shore){for(let i=0;i<3;i++){const n=plan.afloat[i%plan.afloat.length];at(wrap(i*520+rs(i+190)*200-go*.3,1500)-110,h+44+i*9,ps*.6,()=>PROPS[n](t,i))}
    const y=py-22;c.fillStyle=grad(y,720,bank[0],bank[1]);c.beginPath();c.moveTo(-20,740);for(let x=-20;x<=1300;x+=33)c.lineTo(x,y+9*Math.sin((x+go*.55)/(120+plan.tone*60)+plan.sun*6));c.lineTo(1300,740);c.fill()}
  // moving things in front
  for(let i=0;i<7;i++){const n=plan.front[i],x=wrap(i*236+90+rs(i+130)*110-go*(FLYERS[n]?.3:.55),1652)-190,row=Math.floor(rs(i+140)*3);
    if(FLYERS[n])at(x,py-(drone?-20:0)-30,ps*.8,()=>PROPS[n](t,i));
    else{const y=py+row*13+(drone?row*22:0);if(water&&!FLOATERS[n])oval(x+8,y+3,86*ps,13*ps,n=='penguin'?'#e9dcc0':'#d9c08a');else if(!FLOATERS[n])oval(x+4,y+2,48*ps,6*ps,'rgba(30,30,50,.14)');at(x,y,ps*(.85+rs(i+145)*.3),()=>PROPS[n](t,i))}}
  // plants close to the camera, in groups with gaps between them
  if(!water&&!river&&!drone&&mode!='bike')for(let i=0;i<4;i++){const n=['bush','flowers','rocks','fern','reeds'].filter(x=>plan.plants.concat(plan.things).indexOf(x)>=0)[i%2]||plan.plants[plan.plants.length-1];at(wrap(i*430+rs(i+220)*260-go*1.300,1760)-220,h+190,1.150+rs(i+230)*.4,()=>PROPS[n](t,i+7))}
  c.restore();
  if(!drone&&mode!='train')topFrame(plan,t);
  VIEW[mode](t,k,go,{sky:plan.sky},night);
  if(plan.extra=='rain')for(let i=0;i<70;i++){const x=wrap(i*191-t*120,1400)-60,y=wrap(i*137+t*(620+i%5*60),800)-40;line([[x,y],[x-7,y+26]],2,'rgba(235,245,255,.55)')}
  if(plan.extra=='snowfall')for(let i=0;i<60;i++)disc(wrap(i*191+30*Math.sin(t+i)-t*20,1340)-30,wrap(i*137+t*(50+i%5*16),760)-20,2+i%3,'rgba(255,255,255,.85)');
}

const VIEW={
  walk(t,k,go,p,night){
    const y=628,b=4*Math.sin(t*5),kind=Math.floor(rs(250)*4),F=pickOf([['#e6d6b8','#f6ebd3'],['#cfc6bd','#e6dfd8'],['#d9a98a','#ecc7ae'],['#c79a6a','#dcb68a']],251);rect(0,y,1280,92,night?'#7f8aa8':F[0]);rect(0,y,1280,7,night?'#a5afc9':F[1]);
    // lamp posts, a railing, bollards or nothing at the edge of the path
    if(kind==1){for(let i=0;i<12;i++)rect(wrap(i*120-go*3.200,1440)-80,572,7,58,'#4a5a68');[574,598].forEach(q=>rect(0,q,1280,5,'#5d6f7e'))}
    if(kind==2)for(let i=0;i<7;i++){const x=wrap(i*220-go*3.200,1540)-100;rect(x-9,590,18,40,'#5a4a55');disc(x,588,11,'#6d5b68')}
    for(let i=0;i<12;i++){const x=wrap(i*130-go*3.200,1560)-140;line([[x,y+8],[x-40,722]],3,'rgba(90,70,50,.25)')}line([[0,y+44],[1280,y+44]],3,'rgba(90,70,50,.2)');
    if(kind==0)for(let i=0;i<2;i++){const x=wrap(i*900+500-go*3.200,1800)-200;rect(x-6,330,12,302,'#3a4652');rect(x-26,300,52,36,'#3a4652');rect(x-19,306,38,26,night?'#ffe08a':'#fdf3cf');poly([[x-32,302],[x,278],[x+32,302]],'#2b343e')}
    at(250,690,1.150,()=>{const s=Math.sin(t*5);line([[-6,-8],[-6+14*s,16]],7,'#ff8a1f');line([[10,-8],[10-14*s,16]],7,'#ff8a1f');rect(38,-44+3*s,42,30,'#ff5b45');rect(38,-32+3*s,42,5,'#3b1a50')});pip(250,696+b*.5,1.250,t);
  },
  bike(t,k,go,p,night){
    poly([[590,560],[690,560],[1190,720],[90,720]],night?'#5d6684':'#8f8a8c');for(let i=0;i<6;i++){const q=wrap(i/6+t*.55,1),a=q*q;const y=560+160*a,w=3+11*a;poly([[640-w,y],[640+w,y],[640+w*1.300,y+6+26*a],[640-w*1.300,y+6+26*a]],'#fff4d0')}
    const s=6*Math.sin(t*2.200);c.save();c.translate(640+s,724);c.rotate(.02*Math.sin(t*2.200));
    line([[0,10],[0,-70]],18,'#2f7fc4');c.strokeStyle='#38434f';c.lineWidth=15;c.lineCap='round';c.beginPath();c.moveTo(-290,-14);c.bezierCurveTo(-240,-110,-120,-66,0,-72);c.bezierCurveTo(120,-66,240,-110,290,-14);c.stroke();line([[-300,8],[-282,-40]],28,'#ff5b45');line([[300,8],[282,-40]],28,'#ff5b45');half(-150,-84,24,24,'#ffd02f');disc(-150,-108,5,'#c99a1f');
    pip(6,-92,1.050,t);rect(-78,-128,156,66,'#c9935a');for(let i=0;i<7;i++)line([[-70+i*23,-126],[-70+i*23,-64]],3,'#a06f3c');[-110,-88].forEach(y=>line([[-76,y],[76,y]],3,'#a06f3c'));rect(-84,-134,168,11,'#a06f3c');c.restore();
  },
  drone(t,k,go,p,night){
    if(k<.55)for(let i=0;i<4;i++)cloud(240+i*290,200+i%2*190+k*640,3.200,'rgba(255,255,255,'+(.62*(1-k/.55))+')');
    for(let i=0;i<4;i++){const x=i%2?1280-60:60,y=i<2?26:-60;if(y>0){line([[i%2?1290:-10,-6],[x,y]],16,'#38434f');oval(x,y-8,120,9,'rgba(255,255,255,'+(.35+.15*Math.sin(t*40+i))+')');disc(x,y-6,12,'#ff5b45')}}
    [[40,70,1,1],[1240,70,-1,1],[40,690,1,-1],[1240,690,-1,-1]].forEach(q=>line([[q[0],q[1]+44*q[3]],[q[0],q[1]],[q[0]+44*q[2],q[1]]],5,'#fff'));
    line([[620,360],[660,360]],3,'rgba(255,255,255,.8)');line([[640,340],[640,380]],3,'rgba(255,255,255,.8)');
    rect(66,636,210,40,'rgba(20,26,50,.62)');c.fillStyle='#fff';c.font='700 24px Fredoka,Verdana,sans-serif';c.fillText((p.sky=='sea'?'Depth ':'Height ')+Math.round(120-84*k)+' m',80,664);
    disc(1126,656,9,Math.sin(t*5)>0?'#ff5b45':'#7a2f28');c.fillText('REC',1146,664);
    const x=1050+50*Math.sin(t*.9),y=170+20*Math.sin(t*1.700),f=20*Math.sin(t*9);poly([[x-26,y-50],[x-86,y-74-f],[x-4,y-30]],'#e3edf5');pip(x,y,.95,t);poly([[x-20,y-48],[x-66,y-96-f],[x+16,y-40]],'#fff');
  },
  train(t,k,go,p,night){
    for(let i=0;i<9;i++){const x=wrap(i*210-go*4,1890)-200;disc(x,650,58,night?'#26315f':'#5f8f4c');disc(x+60,664,44,night?'#1d274f':'#4d7d40')}
    const px=wrap(-go*9,2600)-200;rect(px,0,24,720,'rgba(60,60,70,.55)');
    const W='#b5412f',E='#8a2f22';c.fillStyle=W;c.beginPath();c.rect(0,0,1280,720);const a=56,b=44,r=1224,d=600,R=46;c.moveTo(a+R,b);c.quadraticCurveTo(a,b,a,b+R);c.lineTo(a,d-R);c.quadraticCurveTo(a,d,a+R,d);c.lineTo(r-R,d);c.quadraticCurveTo(r,d,r,d-R);c.lineTo(r,b+R);c.quadraticCurveTo(r,b,r-R,b);c.closePath();c.fill('evenodd');
    c.strokeStyle='#f3d9a0';c.lineWidth=9;c.beginPath();c.moveTo(a+R,b);c.lineTo(r-R,b);c.quadraticCurveTo(r,b,r,b+R);c.lineTo(r,d-R);c.quadraticCurveTo(r,d,r-R,d);c.lineTo(a+R,d);c.quadraticCurveTo(a,d,a,d-R);c.lineTo(a,b+R);c.quadraticCurveTo(a,b,a+R,b);c.stroke();
    [[a+4,1],[r-4,-1]].forEach(q=>{for(let i=0;i<4;i++)curve([q[0]+q[1]*i*26,b+4],[[q[0]+q[1]*(i*26+34),b+4],[q[0]+q[1]*(i*18+30),b+200,q[0]+q[1]*(i*9+20),d-110],[q[0]+q[1]*i*6,d-110],[q[0]+q[1]*i*20,b+200,q[0]+q[1]*i*26,b+4]],i%2?'#2f7f78':'#3a9a90')});
    rect(0,640,1280,80,E);rect(0,628,1280,16,'#d9a35e');const j=1.500*Math.sin(t*16);pip(220,634+j,1.350,t);at(1010,630+j,1,()=>{rect(-30,-44,60,44,'#fff');c.strokeStyle='#fff';c.lineWidth=8;c.beginPath();c.arc(36,-24,14,-1.500,1.500);c.stroke();rect(-30,-30,60,8,'#ff5b45');for(let i=0;i<2;i++)line([[-10+i*18,-56],[-6+i*18+4*Math.sin(t*3+i),-74]],4,'rgba(255,255,255,.6)')});
  }
};
