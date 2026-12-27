// Where Am I? Cartoon clips of 50 landmarks. The places are in data/where-am-i.json and the drawings in landmarks.js.
MG.define('where-am-i',{
  // Places without a drawing (drawn: false) have photos instead. A drawn place can have photos too, as more versions.
  valid:p=>p.drawn===false?!!(p.photos&&p.photos.length&&p.place&&p.land&&p.region&&p.see):!!(LM[p.id]&&SKY[p.sky]&&GROUND[p.ground]&&BACK[p.back]&&Array.isArray(p.props)&&p.props.length&&p.props.every(x=>PROPS[x])),
  key:p=>p.land,
  group:p=>p.region,
  label:p=>[p.place,p.land],
  ask:'where are we?',
  answer:p=>p.see,
  option:{name:'Travel by',choices:[['mix','Surprise mix']].concat(Object.keys(MODES).map(m=>[m,MODES[m]]))},
  looks:LOOKS,
  draw:(ctx,p,t,option,i,look)=>drawScene(ctx,p,MODES[option]?option:Object.keys(MODES)[(look||0)%4],t,look)
});
