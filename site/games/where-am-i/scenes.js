// What can surround each landmark. Every time a place comes up, a new scene is made from its lists: the setting, the trees,
// the people and things around it, what is close to the camera, the light and where the landmark stands in the picture.
// The landmark itself never changes, and everything listed for a place has to make sense there.
const KITS={
  city:{plants:'tree oak poplar birch maple bush topiary',things:'person family photographer kid dog cyclist bench cafe lamp fountain flowers stall kite',bank:'grass plaza'},
  med:{plants:'cypress umbrellapine olive bush poplar',things:'person family photographer dog cafe bench flowers lavender cyclist stall',bank:'grass plaza'},
  country:{plants:'tree oak poplar birch maple bush willow',things:'person fence haystack flowers rocks picnic dog cyclist kite photographer family',bank:'grass'},
  alpine:{plants:'pine birch maple bush rocks pine',things:'person tent fence flowers rocks photographer dog picnic',bank:'grass'},
  andes:{plants:'bush fern rocks tree',things:'person photographer flowers rocks family tent',bank:'grass'},
  china:{plants:'pine maple bamboo bush oak rocks',things:'person family photographer lantern flowers rocks',bank:'grass'},
  japan:{plants:'blossom pine maple bush bamboo birch',things:'person family photographer lantern bench flowers cyclist picnic',bank:'grass'},
  india:{plants:'cypress tree palm bush topiary oak',things:'person family photographer fountain flowers bench kid stall kite',bank:'grass plaza'},
  savanna:{plants:'acacia drybush rocks acacia',things:'jeep tent person photographer rocks hut',bank:'dry'},
  desert:{plants:'palm drybush rocks drybush',things:'person tent photographer jeep family rocks stall',bank:'sand'},
  southwest:{plants:'redrocks drybush pine redrocks',things:'person tent jeep photographer redrocks dog cyclist',bank:'dry'},
  jungle:{plants:'palm fern bush oak bamboo',things:'person photographer family flowers hut rocks cyclist',bank:'grass'},
  tropic:{plants:'palm fern bush palm',things:'person parasol family kid photographer flowers dog kite',bank:'sand'},
  coast:{plants:'tree bush pine rocks oak',things:'person family photographer bench dog cyclist kite kid flowers picnic',bank:'grass sand'},
  snow:{plants:'snowpine birch rocks snowpine',things:'person snowman family dog photographer lamp bench',bank:'snow'},
  ice:{plants:'iceberg rocks iceberg',things:'tent photographer iceberg',bank:'snow'},
  sea:{plants:'coral seaweed rocks coral',things:'starfish jellyfish fish turtle seaweed',bank:'sand'}
};
// place: [kit, settings, what floats on the water]. A setting is ground/background. 'river' puts the landmark on the far bank of
// a river, and 'shore' puts the camera on a bank with water in between.
const SCENES={
  paris:['city','plaza/houses grass/trees river/town grass/town','boat ducks'],newyork:['city','water/none shore/none water/islands','boat sail gull buoy'],
  giza:['desert','sand/dunes sand/palms dry/skyline'],london:['city','plaza/houses river/skyline grass/trees','boat ducks kayak'],
  sanfrancisco:['coast','water/hills shore/hills water/skyline shore/none','sail boat gull buoy kayak'],greatwall:['china','grass/hills grass/peaks grass/trees'],
  tajmahal:['india','grass/none river/trees plaza/trees','boat ducks'],sydney:['coast','water/skyline shore/skyline shore/trees','boat sail gull kayak'],
  pisa:['med','grass/hills plaza/houses grass/trees'],fuji:['japan','grass/none shore/none grass/houses shore/pines','boat ducks kayak'],
  rome:['med','plaza/hills grass/houses plaza/trees'],rio:['tropic','water/hills shore/hills water/skyline','boat sail gull kayak'],
  stonehenge:['country','grass/hills grass/fields grass/trees'],kilimanjaro:['savanna','dry/none grass/hills dry/acacias'],
  niagara:['coast','water/pines shore/pines shore/trees water/skyline','boat gull'],grandcanyon:['southwest','dry/none dry/mesas dry/pines'],
  venice:['med','water/none water/houses shore/town','gondola gull gondola boat'],moscow:['snow','snow/houses snow/pines snow/town'],
  athens:['med','dry/hills dry/houses grass/hills'],windmills:['country','grass/none river/none grass/fields shore/trees','boat ducks'],
  machupicchu:['andes','grass/peaks grass/jungle grass/hills'],easterisland:['coast','grass/sea grass/hills dry/sea'],
  petra:['desert','sand/none sand/mesas dry/dunes'],chichen:['jungle','grass/jungle dry/jungle grass/palms'],
  angkor:['jungle','water/jungle shore/jungle grass/palms','ducks boat'],reef:['sea','seabed/none seabed/reefs'],
  antarctica:['ice','snow/none water/peaks snow/peaks','iceberg boat iceberg'],hawaii:['tropic','water/none shore/none grass/jungle','sail gull kayak'],
  neuschwanstein:['alpine','grass/peaks grass/pines shore/peaks','ducks boat'],istanbul:['med','water/houses river/town plaza/houses grass/trees','boat gull sail'],
  santorini:['med','water/sea water/islands shore/sea','sail boat gull'],montsaintmichel:['country','sand/sea water/none shore/none grass/sea','sail gull boat'],
  edinburgh:['country','grass/houses plaza/town grass/hills'],barcelona:['city','plaza/houses shore/town grass/trees','ducks'],
  monumentvalley:['southwest','dry/none dry/mesas sand/hills'],matterhorn:['alpine','snow/none grass/pines shore/pines','ducks kayak'],
  halong:['tropic','water/none water/islands shore/islands','junk kayak boat gull'],yellowstone:['alpine','dry/pines snow/pines grass/peaks'],
  galapagos:['coast','sand/sea water/islands dry/sea','boat gull kayak'],cappadocia:['desert','sand/hills dry/houses sand/mesas'],
  bagan:['jungle','grass/jungle dry/hills shore/palms','boat ducks'],baobabs:['savanna','dry/none sand/hills grass/acacias'],
  causeway:['coast','water/sea grass/sea shore/sea','gull boat'],tablemountain:['coast','water/none shore/houses water/skyline','sail boat gull'],
  socotra:['desert','dry/hills sand/sea dry/mesas'],uyuni:['desert','salt/none salt/peaks salt/hills'],
  lapland:['snow','snow/none snow/pines shore/pines','iceberg'],tigersnest:['alpine','grass/peaks grass/pines grass/jungle'],
  zhangjiajie:['china','grass/jungle river/jungle grass/peaks','boat ducks'],bled:['alpine','water/none shore/none shore/pines','boat kayak ducks sail']
};
// No trees out on the salt flats, and no palms there either.
const ONLY={uyuni:{plants:'rocks',things:'jeep person photographer family tent'},easterisland:{plants:'palm bush rocks'},galapagos:{plants:'cactus bush rocks',things:'person photographer rocks'},cappadocia:{plants:'poplar drybush rocks bush'},socotra:{plants:'drybush rocks'},yellowstone:{plants:'pine birch rocks'},causeway:{plants:'bush rocks'},halong:{things:'person photographer hut family'},angkor:{plants:'palm fern bush oak'},bagan:{plants:'palm bush oak'}};
const LOOKS=12000; // how many different scenes a place can have
// Everything random about one scene, worked out from its number, so a saved game comes back to the same picture.
let lastPlan=null;
function planScene(p,look){
  if(lastPlan&&lastPlan.id==p.id&&lastPlan.look==look)return lastPlan;
  const own=SCENES[p.id]||['country',(p.ground+'/'+p.back)],kit=KITS[own[0]],only=ONLY[p.id]||{},was=seed;
  let h=0;for(let i=0;i<p.id.length;i++)h=(h*31+p.id.charCodeAt(i))%997;
  seed=h+look*1.618;
  const words=s=>s.split(' '),mix=(list,i)=>list.map((x,k)=>[rs(i+k),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  // The number picks the setting in turn, so the next one the app picks (see nextLook in rules.js) is always a different setting.
  const sets=words(own[1]),set=sets[look%sets.length].split('/'),ground=set[0],wet=ground=='water'||ground=='river';
  // Snow on the ground needs trees and people that suit it, and leaves are off the menu.
  const cold=ground=='snow'&&own[0]!='ice',plants=mix(words(cold?KITS.snow.plants:only.plants||kit.plants),10).slice(0,2+Math.floor(rs(9)*2)),things=mix(words(cold?KITS.snow.things:only.things||kit.things),30);
  const mine=mix(p.props.filter((x,i)=>p.props.indexOf(x)==i),50),afloat=words(own[2]||'boat gull');
  // In front: this place's own animals or vehicles first, then a mix. On open water only things that float or fly, or that the place is known for.
  let front=wet?mine.filter(x=>FLOATERS[x]||FLYERS[x]||(ground=='water'&&x!='tram'&&x!='kangaroo')).concat(mix(afloat,60)):mine.filter(x=>!FLOATERS[x]).concat(things.slice(0,3),plants[0]);
  while(front.length<7)front=front.concat(front);front=mix(front.slice(0,7),70);
  const light=p.sky=='sea'?'sea':p.id=='lapland'?'night':pickOf(['day','day','dawn','sunset','cold','night'],3);
  const plan={id:p.id,look,seed,ground,back:set[1],bank:pickOf(words(kit.bank),4),plants,things,front,afloat,sky:light,tone:Math.floor(rs(5)*3),
    x:(rs(1)-.5)*340,size:.84+rs(2)*.34,rise:-34+rs(6)*52,feature:cold||ground=='salt'?pickOf(['path','none','tracks'],7):pickOf(['path','stream','meadow','stripes','none'],7),
    frame:pickOf(['branch','none','bunting','branch','none'],8),sun:.1+rs(12)*.8,clouds:3+Math.floor(rs(13)*5),bend:(rs(14)-.5)*700,
    extra:light=='night'&&rs(15)<.4?'fireworks':light=='cold'&&rs(15)<.4&&!cold&&ground!='salt'?'rain':cold&&rs(15)<.5?'snowfall':light=='day'&&rs(15)<.2?'rainbow':''};
  if(own[0]=='sea'||own[0]=='ice'||own[0]=='savanna'||own[0]=='desert'||own[0]=='southwest'){plan.frame='none';if(plan.feature=='meadow'||plan.feature=='stream'||plan.feature=='stripes')plan.feature='none'}
  if(plan.frame=='bunting'&&['city','med'].indexOf(own[0])<0)plan.frame='none';if(cold||ground=='water')plan.frame='none';
  if(ground=='plaza')plan.feature='none';
  // Around the landmark's feet, left and right of it.
  plan.around=[];const n=5+Math.floor(rs(16)*5);for(let i=0;i<n;i++){const side=i%2?1:-1;plan.around.push([i%4==3?things[i%things.length]:plants[i%plants.length],side*(250+rs(80+i)*380),rs(100+i)*26,.5+rs(120+i)*.4])}
  seed=was;return lastPlan=plan;
}
