// Shared by the scripts that change the questions. Run directly (npm run data) after editing a file in site/data/ by hand.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),dir=path.join(__dirname,'../site/data');
const ids=()=>fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).sort();
const load=id=>JSON.parse(fs.readFileSync(path.join(dir,id+'.json'),'utf8'));
const versionOf=d=>crypto.createHash('sha256').update(JSON.stringify(d.levels)).digest('hex').slice(0,12);
// One question per line, so a change is easy to review.
const format=d=>'{"version":'+JSON.stringify(versionOf(d))+',"levels":[\n'+d.levels.map(l=>'{"name":'+JSON.stringify(l.name)+',"points":'+l.points+',"items":[\n'+l.items.map(p=>JSON.stringify(p)).join(',\n')+'\n]}').join(',\n')+'\n]}\n';
// The copy shipped with the app, for when the data can't be fetched.
const shipped=()=>'// Made by npm run data. Do not edit: change the .json files instead.\nvar MG=window.MG||(window.MG={});\nMG.shipped={\n'+ids().map(id=>JSON.stringify(id)+':'+fs.readFileSync(path.join(dir,id+'.json'),'utf8').trim()).join(',\n')+'\n};\n';
function save(all){Object.keys(all).forEach(id=>fs.writeFileSync(path.join(dir,id+'.json'),format(all[id])));fs.writeFileSync(path.join(dir,'shipped.js'),shipped())}
module.exports={ids,load,save,versionOf,format,shipped,dir};
if(require.main===module){const all={};ids().forEach(id=>{all[id]=load(id)});save(all);console.log('Updated '+ids().length+' files.')}
