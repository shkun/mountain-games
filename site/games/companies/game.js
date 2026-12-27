// Company Logos. 50 brands, ten per level, best known first. Pictures are in img/.
// kind = what the company does, used to pick similar wrong answers in the harder levels.
(function(){
const B=(id,name,kind,clue,fact)=>({id,name,kind,clue,fact});
const levels=[
{name:'Window shopper',points:10,items:[
B('apple','Apple','tech','It makes the iPhone, and it is also a fruit.','The bite was added so nobody would mistake the picture for a cherry.'),
B('youtube','YouTube','media','People watch videos here. The logo is a play button.','The first video on the site was filmed at a zoo.'),
B('mcdonalds','McDonald\'s','food','Happy Meals come from here.','The logo is known as the Golden Arches.'),
B('nike','Nike','sport','It makes sports shoes. The logo is called the Swoosh.','It is named after the Greek goddess of victory.'),
B('google','Google','tech','People use it to search the internet.','Its name comes from "googol", a 1 followed by 100 zeros.'),
B('starbucks','Starbucks','food','This is a coffee shop.','The woman in the logo is a siren, a kind of mermaid with two tails.'),
B('netflix','Netflix','media','People stream films and shows here.','It began by sending DVDs through the post.'),
B('amazon','Amazon','shop','It sells almost everything online, and it is also a huge river.','The arrow goes from A to Z, and it is a smile too.'),
B('spotify','Spotify','media','People listen to music with this green app.','It was started in Sweden.'),
B('playstation','PlayStation','play','This is a game console made by Sony.','Its buttons have a triangle, a circle, a cross and a square.')]},
{name:'Smart shopper',points:20,items:[
B('puma','Puma','sport','It makes sports shoes, and it is also a big cat.','Its founder was the brother of the man who started Adidas.'),
B('target','Target','shop','It is a big American shop, and you aim at one in archery.','Its mascot is a white dog called Bullseye.'),
B('xbox','Xbox','play','This is Microsoft\'s game console.','Its first name was going to be the DirectX Box.'),
B('microsoft','Microsoft','tech','Bill Gates helped start this company, which makes Windows.','It was started in 1975.'),
B('instagram','Instagram','media','People share photos here. The logo is a camera.','One of the first photos posted there showed a dog.'),
B('roblox','Roblox','play','People build and share their own games here.','The players make most of the games themselves.'),
B('android','Android','tech','This green robot runs on many phones.','Its older versions were named after sweets, such as Cupcake and Donut.'),
B('whatsapp','WhatsApp','media','It is a chat app. The logo is a telephone in a speech bubble.','Its name sounds like the question "What\'s up?"'),
B('facebook','Facebook','media','The logo is a small letter f.','It was started by college students in 2004.'),
B('duolingo','Duolingo','tech','A green owl helps you learn languages here.','The owl is called Duo.')]},
{name:'Brand spotter',points:30,items:[
B('shell','Shell','travel','This company sells petrol. You might find one on a beach.','The company\'s first owners once sold real seashells.'),
B('mastercard','Mastercard','money','People pay with this card. The logo is two circles that overlap.','The circles are red and yellow, with orange where they meet.'),
B('nintendoswitch','Nintendo Switch','play','You can play Mario on this console, at home or on the go.','The logo shows its two controllers.'),
B('tacobell','Taco Bell','food','It sells Mexican-style food, and something in its logo goes ding-dong.','It is named after its founder, Glen Bell.'),
B('snapchat','Snapchat','media','Pictures disappear in this app. The logo is a ghost.','The ghost has a name: Ghostface Chillah.'),
B('tiktok','TikTok','media','People share short videos here. It sounds like a clock.','The logo is a musical note.'),
B('airbnb','Airbnb','travel','People rent out their homes to travellers here.','It began with air beds on a living room floor.'),
B('wikipedia','Wikipedia','tech','This is a free encyclopedia that anyone can edit.','The first part of its name comes from a Hawaiian word for "quick".'),
B('twitch','Twitch','play','People watch others play video games here.','The logo is a speech bubble with two eyes.'),
B('pinterest','Pinterest','media','People save ideas on boards here. The logo is a letter P.','The P is shaped like a pin.')]},
{name:'Logo detective',points:40,items:[
B('huawei','Huawei','tech','This phone company comes from China. The logo looks like a flower.','Its logo has eight petals.'),
B('nbc','NBC','media','This American TV channel has a peacock for a logo.','The peacock showed off that its programmes were in colour.'),
B('underarmour','Under Armour','sport','It makes sports clothes. The logo is a U and an A joined together.','It was started by an American football player.'),
B('dropbox','Dropbox','tech','People keep their files here. The logo is an open box.','Its founder had the idea after leaving his memory stick at home.'),
B('steam','Steam','play','People buy computer games here. It is also what a kettle makes.','The logo shows part of a steam engine.'),
B('discord','Discord','play','Gamers chat here. The logo looks like a game controller with a face.','The little character is called Clyde.'),
B('ubisoft','Ubisoft','play','This French company makes the Just Dance games.','It was started by five brothers.'),
B('tripadvisor','Tripadvisor','travel','Travellers write reviews here. The logo is an owl.','The owl is called Ollie.'),
B('waze','Waze','travel','This app helps drivers find the way and avoid traffic.','It was started in Israel.'),
B('reebok','Reebok','sport','This company makes sports shoes and began in England.','It is named after a kind of African antelope.')]},
{name:'Logo legend',points:50,items:[
B('qantas','Qantas','travel','This is an airline. The logo is a kangaroo.','It is one of the oldest airlines in the world.'),
B('lufthansa','Lufthansa','travel','This is a German airline. The logo is a flying bird.','The bird in the logo is a crane.'),
B('atari','Atari','play','This company made one of the first famous video games, Pong.','Its name comes from the board game Go.'),
B('vodafone','Vodafone','tech','This British phone company has a logo like a quotation mark.','Its name is made from the words voice, data and phone.'),
B('bosch','Bosch','tech','This German company makes drills, dishwashers and car parts.','It was started in 1886.'),
B('johndeere','John Deere','travel','This company makes green and yellow tractors.','It is named after a blacksmith who made better ploughs.'),
B('barclays','Barclays','money','This is a British bank. The logo is an eagle.','It opened one of the first cash machines in the world, in 1967.'),
B('unilever','Unilever','shop','It makes soap, food and ice cream. The logo is a U made of tiny pictures.','Each tiny picture stands for something the company cares about or makes.'),
B('strava','Strava','sport','Runners and cyclists record their trips with this app.','Its name is Swedish for "strive".'),
B('hsbc','HSBC','money','This is a big bank that began in Hong Kong and Shanghai.','Its name is four letters long, and two of them stand for Hong Kong and Shanghai.')]}
];
MG.define('companies',{
  levels,
  key:b=>b.name,
  group:b=>b.kind,
  label:b=>[b.name],
  ask:'whose logo is this?',
  answer:b=>b.name,
  looks:2, // the logo in colour on white, or the other way round
  image:(b,look)=>'games/companies/img/'+b.id+(look==1?'-2':'')+'.svg'
});
})();
