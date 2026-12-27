// Every game on the home page, in order. To add a game, add its files to games/ and one entry here.
// files load only when the game is picked, so more games don't slow down the home page.
var MG=window.MG||(window.MG={});
// Where the questions come from. Point this at another address to serve them from a cloud service later.
MG.dataUrl='data/';
MG.list=[
  {id:'where-am-i',name:'Where Am I?',blurb:'Name the famous place',tile:'games/where-am-i/tile.svg',files:['games/where-am-i/art.js','games/where-am-i/landmarks.js','games/where-am-i/scenes.js','games/where-am-i/travel.js','games/where-am-i/game.js']},
  {id:'flags',name:'Flags of Countries',blurb:'Match the flag to its country',tile:'games/flags/tile.svg',files:['games/flags/game.js']},
  {id:'capitals',name:'Country Capitals',blurb:'Name the capital city',tile:'games/capitals/tile.svg',files:['games/capitals/map.js','games/capitals/game.js']},
  {id:'states',name:'US State Capitals',blurb:'Name the capital of the state',tile:'games/states/tile.svg',files:['games/states/map.js','games/states/game.js']},
  {id:'cars',name:'Car Logos',blurb:'Match the logo to the car',tile:'games/cars/tile.svg',files:['games/cars/game.js']},
  {id:'companies',name:'Company Logos',blurb:'Match logo and company',tile:'games/companies/tile.svg',files:['games/companies/game.js']}
];
