// Where Am I? Cartoon clips of 50 landmarks. The places are in places.js and the drawings in landmarks.js.
MG.define('where-am-i',{
  levels:LEVELS.map(l=>({name:l.name,points:l.points,items:l.places})),
  key:p=>p.land,
  group:p=>p.region,
  label:p=>[p.place,p.land],
  ask:'where are we?',
  answer:p=>p.see,
  option:{name:'Travel by',choices:[['mix','Surprise mix']].concat(Object.keys(MODES).map(m=>[m,MODES[m]]))},
  looks:LOOKS,
  draw:(ctx,p,t,option,i,look)=>drawScene(ctx,p,MODES[option]?option:Object.keys(MODES)[i%4],t,look)
});
