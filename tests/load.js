// Loads the app's plain script files the way a browser would, without a page.
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=path.join(__dirname,'../site'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
// All games share one context, so a name used by two games fails here first.
function loadAll(){
  const box={Math,games:{},Path2D:class{}};box.window=box;vm.createContext(box);
  const run=f=>vm.runInContext(read(f),box,{filename:f});
  run('core/rules.js');box.location={protocol:'http:'};run('core/data.js');run('games/list.js');box.MG.define=(id,g)=>{box.games[id]=g};
  box.MG.list.forEach(g=>g.files.forEach(run));
  Object.keys(box.games).forEach(id=>Object.assign(box.games[id],vm.runInContext('('+read('data/'+id+'.json')+')',box)));
  return{MG:box.MG,R:box.MG.rules,games:box.games,box,peek:code=>vm.runInContext(code,box)};
}
const files=(d='')=>fs.readdirSync(path.join(dir,d),{withFileTypes:true}).reduce((a,e)=>a.concat(e.isDirectory()?files(path.join(d,e.name)):path.join(d,e.name)),[]);
module.exports={dir,read,seeded,loadAll,files,plain:x=>JSON.parse(JSON.stringify(x))};
