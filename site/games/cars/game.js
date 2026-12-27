// Car Logos. 40 makers, eight per level, best known first. Pictures are in img/.
// The first level has a few logos with letters in them, to help new readers.
(function(){
const B=(id,name,from,clue,fact)=>({id,name,from,clue,fact});
const levels=[
{name:'Learner driver',points:10,items:[
B('toyota','Toyota','as','This Japanese company makes the Corolla.','It grew out of a company that made weaving looms.'),
B('bmw','BMW','eu','Its name is three letters long, and it comes from Germany.','The blue and white in this logo are the colours of Bavaria.'),
B('ford','Ford','us','Henry started this company, and it makes the Mustang.','Its Model T was one of the first cars that many families could afford.'),
B('jeep','Jeep','us','These cars are made for bumpy, muddy roads.','They were first built for soldiers in the Second World War.'),
B('tesla','Tesla','us','This company is famous for electric cars.','It is named after the inventor Nikola, who worked on electricity.'),
B('honda','Honda','as','The logo is the first letter of its name.','This company also makes motorbikes, and it once built a walking robot called ASIMO.'),
B('mini','MINI','eu','Its name means very small.','The first ones, in 1959, were only about 3 metres long.'),
B('volkswagen','Volkswagen','eu','The logo is a V on top of a W.','Its name is German for "people\'s car".')]},
{name:'City driver',points:20,items:[
B('audi','Audi','eu','Count the rings. There are four.','The four rings stand for four car makers that joined together.'),
B('mercedes','Mercedes-Benz','eu','Its star has three points.','The points stand for land, sea and air.'),
B('ferrari','Ferrari','eu','This Italian company is famous for fast red cars.','The prancing horse first belonged to an Italian fighter pilot.'),
B('hyundai','Hyundai','as','This company comes from South Korea.','The slanted H can also be seen as two people shaking hands.'),
B('chevrolet','Chevrolet','us','People call this logo the bow tie, and the nickname is Chevy.','It was started in 1911 by a racing driver called Louis.'),
B('mazda','Mazda','as','This Japanese company makes the MX-5, a small open-top car.','Its logo looks like a pair of wings inside a ring.'),
B('subaru','Subaru','as','The logo is a group of stars.','Its name is the Japanese word for a star cluster, the Pleiades.'),
B('lamborghini','Lamborghini','eu','The logo is a charging bull.','This company also made tractors before it made sports cars.')]},
{name:'Road ranger',points:30,items:[
B('mitsubishi','Mitsubishi','as','The logo is made of three diamonds.','Its name means "three diamonds" in Japanese.'),
B('suzuki','Suzuki','as','This Japanese company also makes motorbikes. Its logo is an S.','It started out making weaving looms in 1909.'),
B('renault','Renault','eu','This French company has a diamond for a logo.','Three brothers helped start it in 1899.'),
B('citroen','Citroën','eu','The logo is two arrows pointing up. It comes from France.','The arrows show the teeth of a special kind of gear.'),
B('opel','Opel','eu','The logo is a flash of lightning.','This German company made sewing machines and bicycles first.'),
B('cadillac','Cadillac','us','American presidents ride in one of these.','It is named after the French explorer who founded Detroit.'),
B('rollsroyce','Rolls-Royce','eu','The logo is two letters, one on top of the other. Its cars are very grand.','A small statue called the Spirit of Ecstasy stands on the front of its cars.'),
B('bentley','Bentley','eu','Look for a B between two wings.','This British company won the 24-hour race at Le Mans five times between 1924 and 1930.')]},
{name:'Rally racer',points:40,items:[
B('skoda','Škoda','eu','The logo is an arrow with wings. It comes from Czechia.','The company began in 1895 by making bicycles.'),
B('seat','SEAT','eu','This company comes from Spain. You also sit on one!','Many of its cars are named after places in Spain, such as Ibiza and León.'),
B('maserati','Maserati','eu','The logo is a trident, a spear with three points.','The trident comes from a statue of Neptune in Bologna, Italy.'),
B('infiniti','Infiniti','as','The logo looks like a road going on for ever.','This is the luxury brand of Nissan.'),
B('acura','Acura','as','The logo looks a little like the letter A.','This is the luxury brand of Honda.'),
B('vauxhall','Vauxhall','eu','The logo is a griffin, part lion and part eagle.','Its cars are sold in the United Kingdom.'),
B('smart','Smart','eu','Its name means clever, and its cars are tiny.','Its first car was only 2.5 metres long.'),
B('mg','MG','eu','The logo is two letters inside a shape with eight sides.','The letters stand for Morris Garages, a car shop in Oxford.')]},
{name:'Grand champion',points:50,items:[
B('bugatti','Bugatti','eu','This company makes some of the fastest cars in the world. Look for a backwards E and a B.','The letters are those of its founder, Ettore.'),
B('polestar','Polestar','eu','This Swedish electric car company is named after a star.','It began as a racing team.'),
B('lada','Lada','eu','The logo is an old sailing boat.','This company comes from Russia.'),
B('tata','Tata','as','This company comes from India.','It also owns Jaguar and Land Rover.'),
B('dsautomobiles','DS','eu','This French company\'s name is two letters long.','Said in French, its name sounds like the word for "goddess".'),
B('lucid','Lucid','us','This American electric car company has a very simple logo. It is an L.','Its name means clear and bright.'),
B('scania','Scania','eu','This Swedish company makes big trucks and buses.','The griffin comes from the coat of arms of a region in Sweden.'),
B('dacia','Dacia','eu','This company comes from Romania.','It shares its name with an ancient land where Romania is today.')]}
];
MG.define('cars',{
  levels,
  key:b=>b.name,
  group:b=>b.from,
  label:b=>[b.name],
  ask:'whose car logo is this?',
  answer:b=>b.name,
  looks:2, // the logo in colour on white, or the other way round
  image:(b,look)=>'games/cars/img/'+b.id+(look==1?'-2':'')+'.svg'
});
})();
