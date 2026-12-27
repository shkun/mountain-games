// US State Capitals. All 50 states, ten per level, easiest first. The map lights up the state being asked about.
(function(){
const Q=(state,region,city,clue,fact)=>({id:state,state,region,city,clue,fact});
const levels=[
{name:'Road tripper',points:10,items:[
Q('Massachusetts','ne','Boston','Colonists threw tea into the harbor here.','It opened the first subway in the United States, in 1897.'),
Q('Georgia','so','Atlanta','It hosted the Summer Olympics in 1996.','Its airport is one of the busiest in the world.'),
Q('Colorado','we','Denver','It is called the Mile High City.','One step of its capitol building is exactly one mile above sea level.'),
Q('Arizona','we','Phoenix','It is named after a bird that rises from the ashes.','It has more people than any other state capital.'),
Q('Hawaii','we','Honolulu','You can surf at Waikiki Beach here.','It has the only royal palace in the United States.'),
Q('Texas','so','Austin','It is known for live music, and it is not Dallas or Houston.','More than a million bats live under one of its bridges in summer.'),
Q('Utah','we','Salt Lake City','It is named after a very salty body of water nearby.','It hosted the Winter Olympics in 2002.'),
Q('Oklahoma','so','Oklahoma City','The state\'s name is a big hint!','There have been oil wells on the grounds of its capitol building.'),
Q('Indiana','mw','Indianapolis','A famous 500-mile car race happens here.','It has the largest children\'s museum in the world.'),
Q('California','we','Sacramento','It is not Los Angeles or San Francisco. It grew during the Gold Rush.','The Pony Express mail route ended here.')]},
{name:'Trail rider',points:20,items:[
Q('Tennessee','so','Nashville','It is the home of country music.','It is nicknamed Music City.'),
Q('Florida','so','Tallahassee','It is not Miami. The name has three double letters.','It is in the north of the state, close to Georgia.'),
Q('New York','ne','Albany','It is not the Big Apple. It is farther up the Hudson River.','It is one of the oldest cities from the first 13 colonies.'),
Q('Ohio','mw','Columbus','It is named after a famous explorer.','It is the biggest city in the state.'),
Q('Minnesota','mw','Saint Paul','It has a twin city called Minneapolis.','It was once called Pig\'s Eye.'),
Q('Louisiana','so','Baton Rouge','Its name is French for "red stick".','Its capitol building is the tallest in the country, with 34 floors.'),
Q('Virginia','so','Richmond','The first part of its name means having lots of money.','Thomas Jefferson helped design its capitol building.'),
Q('New Mexico','we','Santa Fe','Its name is Spanish for "holy faith".','It is the highest state capital, about 7,000 feet up.'),
Q('Alaska','we','Juneau','It sounds like "Do you know?"','No roads connect it to the rest of the state. You go by boat or plane.'),
Q('Pennsylvania','ne','Harrisburg','It is not Philadelphia. The name starts with a boy\'s name.','It stands on the Susquehanna River.')]},
{name:'Pathfinder',points:30,items:[
Q('Illinois','mw','Springfield','It is not Chicago. The first part of its name is a season.','Abraham Lincoln lived here before he became president.'),
Q('Michigan','mw','Lansing','It is not Detroit. The name starts with L.','It was once a center for building Oldsmobile cars.'),
Q('New Jersey','ne','Trenton','George Washington won a battle here after crossing the Delaware River.','A bridge here says "The World Takes" what the city makes.'),
Q('North Carolina','so','Raleigh','It is named after an English explorer called Sir Walter.','It is nicknamed the City of Oaks.'),
Q('Oregon','we','Salem','It shares its name with a Massachusetts town famous for witch trials.','A golden pioneer stands on top of its capitol building.'),
Q('Washington','we','Olympia','It sounds like the home of the Greek gods.','It is at the southern end of Puget Sound.'),
Q('Iowa','mw','Des Moines','Its name is French, and you don\'t say the letter S at the end of either word.','Its capitol building has a shiny golden dome.'),
Q('Arkansas','so','Little Rock','Its name means a small stone.','Nine brave students helped end separate schooling here in 1957.'),
Q('Idaho','we','Boise','Its name comes from a French word for "wooded".','It is nicknamed the City of Trees.'),
Q('Nebraska','mw','Lincoln','It is named after the 16th president.','The state has the only one-house legislature in the country.')]},
{name:'Frontier scout',points:40,items:[
Q('Alabama','so','Montgomery','Rosa Parks refused to give up her bus seat here.','The Wright brothers ran a flying school here in 1910.'),
Q('South Carolina','so','Columbia','Its name comes from the explorer Columbus.','Bronze stars on its capitol building mark where cannonballs hit.'),
Q('Wisconsin','mw','Madison','It is named after the fourth president.','The center of the city sits on a strip of land between two lakes.'),
Q('Kansas','mw','Topeka','Its name is said to mean "a good place to dig potatoes".','A famous court case about schools, Brown v. Board of Education, began here.'),
Q('Nevada','we','Carson City','It is not Las Vegas. It is named after an explorer called Kit.','It is close to Lake Tahoe.'),
Q('Mississippi','so','Jackson','It is named after the seventh president, Andrew.','It stands on the Pearl River.'),
Q('Maryland','so','Annapolis','The United States Naval Academy is here.','It was the nation\'s capital for a short time, in 1783 and 1784.'),
Q('Connecticut','ne','Hartford','Its name starts like the word "heart".','Mark Twain wrote some of his best-known books here.'),
Q('Rhode Island','ne','Providence','It is the capital of the smallest state.','The marble dome on its capitol building is one of the largest in the world.'),
Q('Wyoming','we','Cheyenne','It is named after a Native American people.','It holds a huge rodeo every July.')]},
{name:'State champion',points:50,items:[
Q('Kentucky','so','Frankfort','It is not Louisville. It sounds like a kind of sausage.','It is one of the smallest state capitals.'),
Q('Missouri','mw','Jefferson City','It is named after the third president.','It stands on the Missouri River, between St. Louis and Kansas City.'),
Q('Maine','ne','Augusta','It sounds like a summer month.','It is the state capital farthest to the east.'),
Q('Vermont','ne','Montpelier','It shares its name, almost, with a city in France.','It has fewer people than any other state capital.'),
Q('New Hampshire','ne','Concord','A kind of grape has the same name.','Its capitol is the oldest where lawmakers still use their original rooms.'),
Q('Delaware','ne','Dover','Famous white cliffs in England share this name.','Its state was the first to approve the Constitution, in 1787.'),
Q('West Virginia','so','Charleston','South Carolina has a famous city with the same name.','The gold dome of its capitol is taller than the one in Washington, D.C.'),
Q('North Dakota','mw','Bismarck','It is named after a German leader.','Its capitol building is a tower nicknamed the Skyscraper on the Prairie.'),
Q('South Dakota','mw','Pierre','People here say it like the word "peer".','It is one of the smallest state capitals, with about 14,000 people.'),
Q('Montana','we','Helena','It began as a gold mining camp called Last Chance Gulch.','Its main street is still called Last Chance Gulch.')]}
];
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
  levels,
  key:p=>p.city,
  group:p=>p.region,
  label:p=>[p.city],
  title:p=>p.state,
  ask:p=>'what is the capital of '+p.state+'?',
  answer:p=>p.city+', the capital of '+p.state,
  still:true,
  looks:2,
  draw
});
})();
