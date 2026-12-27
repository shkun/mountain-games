// Every game on the home page, in order. To add a game, add its files to games/ and one entry here.
// files load only when the game is picked, so more games don't slow down the home page.
var MG=window.MG||(window.MG={});
MG.list=[
  {id:'where-am-i',name:'Where Am I?',blurb:'Name the place from its landmark',tile:'games/where-am-i/tile.svg',files:['games/where-am-i/art.js','games/where-am-i/landmarks.js','games/where-am-i/places.js','games/where-am-i/travel.js','games/where-am-i/game.js']},
  {id:'flags',name:'Flags of Countries',blurb:'Match the flag to its country',tile:'games/flags/tile.svg',files:['games/flags/game.js']}
];
