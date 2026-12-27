// Flags of Countries. 60 flags, twelve per level, easiest first. Pictures are in img/, named by country code.
// look = what the flag looks like, used to pick similar wrong answers in the harder levels.
// Left out on purpose: near-twins (such as Chad and Romania) and flags that changed recently.
(function(){
const F=(code,name,look,clue,fact)=>({id:code,name,look,clue,fact});
const levels=[
{name:'Flag spotter',points:10,items:[
F('us','United States','star','It has one star for each of its 50 states.','The 13 stripes stand for the first 13 colonies.'),
F('gb','United Kingdom','cross','London is the capital, and the flag is nicknamed the Union Jack.','The flag combines three crosses, for Saint George, Saint Andrew and Saint Patrick.'),
F('ca','Canada','badge','The leaf comes from a maple tree.','The maple leaf flag was first raised in 1965.'),
F('jp','Japan','badge','The red circle is the sun.','One name for this flag, Hinomaru, means "circle of the sun".'),
F('fr','France','upright','The Eiffel Tower is in this country.','This flag is called the Tricolore, which means three colours.'),
F('it','Italy','upright','Pizza comes from this country.','Green, white and red were first used together on a flag here in 1797.'),
F('br','Brazil','badge','This is the biggest country in South America.','The stars show the night sky over Rio de Janeiro.'),
F('in','India','stripes','The Taj Mahal is in this country.','The blue wheel in the middle has 24 spokes.'),
F('au','Australia','star','Kangaroos live here.','The stars on the right show the Southern Cross, a group of stars seen in the southern sky.'),
F('mx','Mexico','upright','Tacos come from this country.','The eagle on a cactus comes from an Aztec legend about where to build a city.'),
F('cn','China','star','Wild pandas live only in this country.','The flag has one big star and four small ones.'),
F('de','Germany','stripes','Its capital is Berlin.','People here waved black, red and gold flags as long ago as 1848.')]},
{name:'Flag waver',points:20,items:[
F('es','Spain','stripes','Flamenco dancing comes from here.','The shield has a castle, a lion and two tall pillars.'),
F('ch','Switzerland','cross','This country in the Alps is known for chocolate and watches.','It is one of only two square national flags. The other is Vatican City\'s.'),
F('se','Sweden','cross','Its capital is Stockholm.','The country celebrates its flag every year on 6 June.'),
F('gr','Greece','stripes','The first Olympic Games were held here.','The flag has nine stripes.'),
F('kr','South Korea','badge','K-pop comes from here.','The red and blue circle shows two opposites in balance.'),
F('tr','Turkey','star','Its biggest city, Istanbul, sits on two continents.','The flag shows a white crescent moon and a star.'),
F('ar','Argentina','stripes','Its capital is Buenos Aires.','The sun on the flag has a face. It is called the Sun of May.'),
F('za','South Africa','badge','Nelson Mandela was president of this country.','This flag was first flown in 1994.'),
F('eg','Egypt','stripes','The Pyramids of Giza are here.','The golden bird in the middle is the Eagle of Saladin.'),
F('jm','Jamaica','cross','Reggae music comes from this island.','This flag has no red, white or blue, which is very rare for a country.'),
F('ie','Ireland','upright','Its capital is Dublin.','The white stripe stands for peace between the green side and the orange side.'),
F('nz','New Zealand','star','Kiwi birds live here.','The four red stars show the Southern Cross.')]},
{name:'Flag fan',points:30,items:[
F('no','Norway','cross','This country is famous for deep sea valleys called fjords.','Look closely: the flags of several other countries are hiding inside this one.'),
F('fi','Finland','cross','Its capital is Helsinki, and it has more than 180,000 lakes.','The blue stands for the lakes and the white for the snow.'),
F('dk','Denmark','cross','LEGO bricks come from here.','This is one of the oldest national flags still in use.'),
F('nl','Netherlands','stripes','Look for windmills and tulips here.','The top stripe used to be orange.'),
F('be','Belgium','upright','This country is famous for waffles.','Its capital, Brussels, is home to many offices of the European Union.'),
F('pt','Portugal','upright','Its capital is Lisbon.','The yellow ball is an armillary sphere, an old tool for studying the stars.'),
F('pl','Poland','stripes','Its capital is Warsaw.','Turn this flag upside down and it looks like Indonesia\'s.'),
F('ua','Ukraine','stripes','Its capital is Kyiv.','The blue stands for the sky and the yellow for fields of wheat.'),
F('vn','Vietnam','star','Its capital is Hanoi.','The points of the star stand for groups of people, such as farmers and workers.'),
F('ke','Kenya','stripes','Many champion long-distance runners come from here.','The middle shows a Maasai shield and two spears.'),
F('cl','Chile','star','This long, thin country runs down the edge of South America.','The flag is nicknamed the Lone Star.'),
F('np','Nepal','badge','Mount Everest stands on its border.','This is the only national flag that is not a rectangle or a square.')]},
{name:'Flag expert',points:40,items:[
F('at','Austria','stripes','Mozart was born here.','This is one of the oldest flag designs in the world.'),
F('hu','Hungary','stripes','Its capital is Budapest.','The Rubik\'s Cube was invented here.'),
F('cz','Czechia','stripes','Its capital is Prague.','The blue triangle was added in 1920.'),
F('is','Iceland','cross','This island has volcanoes, glaciers and geysers.','The red stands for the fire of volcanoes and the white for snow and ice.'),
F('co','Colombia','stripes','Its capital is Bogotá.','The yellow stripe takes up half of the flag.'),
F('pe','Peru','upright','Machu Picchu is here.','Its people first grew potatoes thousands of years ago.'),
F('cu','Cuba','star','Havana is the capital of this island.','The flag was designed in 1849.'),
F('th','Thailand','stripes','Its capital is Bangkok.','The flag looks the same when it is upside down.'),
F('id','Indonesia','stripes','This country is made of thousands of islands, including Bali.','Monaco\'s flag has the same colours but is less wide.'),
F('ng','Nigeria','upright','This country has the most people in Africa.','The flag was designed by a student.'),
F('gh','Ghana','stripes','Its capital is Accra.','The black star stands for freedom in Africa.'),
F('pk','Pakistan','star','Its capital is Islamabad.','The crescent stands for progress and the star for light and knowledge.')]},
{name:'Flag master',points:50,items:[
F('ec','Ecuador','stripes','The Galápagos Islands belong to this country.','The big bird at the top of the shield is a condor.'),
F('ee','Estonia','stripes','Its capital is Tallinn.','People here simply call the flag "the blue, black and white".'),
F('lv','Latvia','stripes','Its capital is Riga.','The dark red is known as Latvian red.'),
F('lt','Lithuania','stripes','Its capital is Vilnius.','The green stripe stands for the country\'s forests.'),
F('ro','Romania','upright','Its capital is Bucharest.','Chad\'s flag looks almost exactly the same.'),
F('bg','Bulgaria','stripes','Its capital is Sofia.','This country is famous for growing roses.'),
F('sn','Senegal','upright','Its capital is Dakar.','The green star tells this flag apart from Mali\'s.'),
F('ci','Ivory Coast','upright','This country grows more cocoa than any other.','Ireland\'s flag has the same colours in the opposite order.'),
F('ml','Mali','upright','The old city of Timbuktu is here.','Guinea\'s flag has the same colours in the opposite order.'),
F('bt','Bhutan','badge','This small kingdom is high in the Himalayas.','The dragon is holding jewels in its claws.'),
F('lk','Sri Lanka','badge','This island is just south of India.','The lion on the flag is holding a sword.'),
F('uy','Uruguay','stripes','Its capital is Montevideo.','The nine stripes stand for the first nine parts of the country.')]}
];
MG.define('flags',{
  levels,
  key:f=>f.name,
  group:f=>f.look,
  label:f=>[f.name],
  ask:'whose flag is this?',
  answer:f=>'the flag of '+(/^(United|Netherlands)/.test(f.name)?'the ':'')+f.name,
  image:f=>'games/flags/img/'+f.id+'.svg'
});
})();
