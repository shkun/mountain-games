// Flags of Countries. 60 flags, twelve per level, easiest first. Pictures are in img/, named by country code.
// look = what the flag looks like, used to pick similar wrong answers in the harder levels.
// Left out on purpose: near-twins (such as Chad and Romania) and flags that changed recently.
// The questions are in data/flags.json.
(function(){
MG.define('flags',{
  key:f=>f.name,
  group:f=>f.look,
  label:f=>[f.name],
  ask:'whose flag is this?',
  answer:f=>'the flag of '+(/^(United|Netherlands)/.test(f.name)?'the ':'')+f.name,
  valid:f=>!!f.name&&!!f.look,
  image:f=>f.file||'games/flags/img/'+f.id+'.svg' // flags added by the daily refresh bring their own file
});
})();
