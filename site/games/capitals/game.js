// Country Capitals. 50 countries, ten per level, easiest first. The flag and the country's name are on screen.
// Left out on purpose: countries whose capital is moving or shared between cities. Flag pictures come from the flags game.
(function(){
const C=(id,land,region,city,clue,fact)=>({id,land,region,city,clue,fact});
const levels=[
{name:'Day tripper',points:10,items:[
C('fr','France','eu','Paris','You can climb the Eiffel Tower here.','The river Seine runs right through the city.'),
C('gb','the United Kingdom','eu','London','Big Ben rings in this city.','Its Underground, opened in 1863, was the first underground railway in the world.'),
C('us','the United States','am','Washington, D.C.','It is named after the first president.','The president lives here, in the White House.'),
C('it','Italy','eu','Rome','Gladiators fought in the Colosseum here.','People throw coins into the Trevi Fountain here for luck.'),
C('jp','Japan','as','Tokyo','It is one of the biggest cities in the world.','This city used to be called Edo.'),
C('cn','China','as','Beijing','The Forbidden City is a palace here.','It has hosted both the Summer and the Winter Olympics.'),
C('es','Spain','eu','Madrid','A famous football team called Real plays here.','It sits almost exactly in the middle of the country.'),
C('eg','Egypt','af','Cairo','The Pyramids are just outside this city.','The river Nile flows through it.'),
C('gr','Greece','eu','Athens','It shares its name with the goddess Athena.','The first modern Olympic Games were held here in 1896.'),
C('de','Germany','eu','Berlin','A famous wall once split this city in two.','The wall came down in 1989.')]},
{name:'Backpacker',points:20,items:[
C('in','India','as','New Delhi','The first word of its name is the opposite of old.','It became the capital in 1931.'),
C('ie','Ireland','eu','Dublin','The river Liffey runs through this city.','Its name comes from words meaning "black pool".'),
C('kr','South Korea','as','Seoul','It sounds like the word "soul".','It hosted the Summer Olympics in 1988.'),
C('ar','Argentina','am','Buenos Aires','Its name means "good airs" or "fair winds" in Spanish.','The tango grew up in this city.'),
C('se','Sweden','eu','Stockholm','Nobel Prizes are handed out here.','The city is built on 14 islands.'),
C('th','Thailand','as','Bangkok','Three-wheeled taxis called tuk-tuks zoom around this city.','Its full name in Thai is one of the longest place names in the world.'),
C('pt','Portugal','eu','Lisbon','Yellow trams climb the steep hills here.','It is older than Rome, according to many historians.'),
C('cu','Cuba','am','Havana','This city is known for its colourful old American cars.','Its old town is a World Heritage Site.'),
C('ca','Canada','am','Ottawa','It is not Toronto! The name starts with O.','In cold winters, people skate for miles along its frozen canal.'),
C('no','Norway','eu','Oslo','It has only four letters, and it starts and ends with the same one.','The Nobel Peace Prize is handed out here.')]},
{name:'Navigator',points:30,items:[
C('au','Australia','oc','Canberra','It is not Sydney! The name starts with C.','It was built as a new capital because Sydney and Melbourne both wanted the job.'),
C('br','Brazil','am','Brasília','Its name sounds a lot like the country\'s.','Seen from above, the city is shaped a bit like an aeroplane.'),
C('dk','Denmark','eu','Copenhagen','A statue of the Little Mermaid sits by the water here.','Tivoli Gardens, one of the oldest theme parks in the world, is here.'),
C('pl','Poland','eu','Warsaw','Its name sounds like "war" and "saw".','Its old town was rebuilt almost brick by brick after the Second World War.'),
C('at','Austria','eu','Vienna','Mozart and Beethoven both lived in this city.','It is home to one of the oldest zoos in the world.'),
C('be','Belgium','eu','Brussels','A small green vegetable is named after this city.','The Atomium here looks like a giant iron crystal.'),
C('nl','the Netherlands','eu','Amsterdam','This city has more than 100 kilometres of canals.','It has more bicycles than people.'),
C('ke','Kenya','af','Nairobi','This African city has a national park with lions right beside it.','Its name comes from Maasai words for "cool water".'),
C('pe','Peru','am','Lima','A kind of bean has the same name.','It sits by the Pacific Ocean, and it hardly ever rains there.'),
C('ua','Ukraine','eu','Kyiv','It stands on the river Dnipro.','One of its metro stations is among the deepest in the world.')]},
{name:'Trailblazer',points:40,items:[
C('ch','Switzerland','eu','Bern','It is not Zurich or Geneva. Bears are its symbol.','The famous scientist Einstein worked in an office here.'),
C('tr','Turkey','as','Ankara','It is not Istanbul! The name starts and ends with A.','Fluffy Angora cats and rabbits are named after this city\'s old name.'),
C('nz','New Zealand','oc','Wellington','Some people call rubber boots by nearly the same name.','It is the southernmost capital of any independent country.'),
C('fi','Finland','eu','Helsinki','You can take a ferry from here to Tallinn.','It hosted the Summer Olympics in 1952.'),
C('hu','Hungary','eu','Budapest','Its name joins two towns on either side of the Danube.','It is famous for its warm baths fed by hot springs.'),
C('cz','Czechia','eu','Prague','It has a medieval clock with moving figures.','That clock has been running since 1410.'),
C('vn','Vietnam','as','Hanoi','It is in the north of the country, on the Red River.','Its name means "inside the river".'),
C('cl','Chile','am','Santiago','From this city you can see the snowy Andes mountains.','Its name is Spanish for Saint James.'),
C('jm','Jamaica','am','Kingston','Its name sounds like a place for a king.','Reggae star Bob Marley lived in this city.'),
C('is','Iceland','eu','Reykjavik','Its name means "smoky bay".','It is the northernmost capital of any independent country.')]},
{name:'World explorer',points:50,items:[
C('co','Colombia','am','Bogotá','It is high in the Andes, and its name ends with a strong "ta".','Every Sunday, many of its main streets close to cars so people can cycle.'),
C('ec','Ecuador','am','Quito','This mountain city is very close to the equator.','It was one of the first two cities to be named a World Heritage Site.'),
C('np','Nepal','as','Kathmandu','Many climbers stop here on their way to Everest.','Its old squares are full of temples and palaces.'),
C('pk','Pakistan','as','Islamabad','It was built in the 1960s to be the new capital.','Karachi was the capital before it.'),
C('ng','Nigeria','af','Abuja','It is not Lagos! The name starts with A.','It took over from Lagos as the capital in 1991.'),
C('gh','Ghana','af','Accra','This city is on the Gulf of Guinea, on the west coast of Africa.','Its Black Star Gate celebrates independence, won in 1957.'),
C('ro','Romania','eu','Bucharest','It is easy to mix up with Budapest.','Its Palace of the Parliament is one of the heaviest buildings in the world.'),
C('bg','Bulgaria','eu','Sofia','It is also a girl\'s name.','A mountain called Vitosha rises right beside the city.'),
C('ee','Estonia','eu','Tallinn','Its old town has walls and towers from the Middle Ages.','It is just across the sea from Helsinki.'),
C('uy','Uruguay','am','Montevideo','Its name starts like the word "mountain".','The first football World Cup was held here in 1930.')]}
];
MG.define('capitals',{
  levels,
  key:p=>p.city,
  group:p=>p.region,
  label:p=>[p.city],
  title:p=>p.land.charAt(0).toUpperCase()+p.land.slice(1),
  ask:p=>'what is the capital of '+p.land+'?',
  answer:p=>p.city+', the capital of '+p.land,
  image:p=>'games/flags/img/'+p.id+'.svg'
});
})();
