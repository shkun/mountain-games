// Car Logos. Best known first. Makers of trucks and motorbikes are in here too. Pictures are in img/.
// The first level has a few logos with letters in them, to help new readers.
// The questions are in data/cars.json.
(function(){
MG.define('cars',{
  key:b=>b.name,
  group:b=>b.from,
  label:b=>[b.name],
  ask:'whose car logo is this?',
  answer:b=>b.name,
  looks:2, // the logo in colour on white, or the other way round
  image:(b,look)=>'games/cars/img/'+b.id+(look==1?'-2':'')+'.svg'
});
})();
