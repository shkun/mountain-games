// Company Logos. 50 brands, ten per level, best known first. Pictures are in img/.
// kind = what the company does, used to pick similar wrong answers in the harder levels.
// The questions are in data/companies.json.
(function(){
MG.define('companies',{
  key:b=>b.name,
  group:b=>b.kind,
  label:b=>[b.name],
  ask:'whose logo is this?',
  answer:b=>b.name,
  looks:2, // the logo in colour on white, or the other way round
  image:(b,look)=>'games/companies/img/'+b.id+(look==1?'-2':'')+'.svg'
});
})();
