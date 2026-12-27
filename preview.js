// Local preview: `node preview.js`, then open the address it prints. Nothing is published.
// Needs only Node. The app itself is plain files, so any web host can serve site/ as it is.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'site'),PORT=Number(process.env.PORT)||8080;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
  let name;try{name=decodeURIComponent(req.url.split('?')[0])}catch(e){res.writeHead(400);return res.end()}
  const file=path.join(ROOT,name.endsWith('/')?name+'index.html':name);
  if(!file.startsWith(ROOT+path.sep)){res.writeHead(404);return res.end('Not found')}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':TYPES[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data)});
});
server.on('error',e=>{console.error(e.code=='EADDRINUSE'?'Port '+PORT+' is busy. Try: PORT='+(PORT+1)+' node preview.js':e.message);process.exit(1)});
server.listen(PORT,()=>{
  console.log('On this computer:  http://localhost:'+PORT);
  Object.values(os.networkInterfaces()).forEach(l=>l.forEach(a=>{if(!a.internal&&(a.family=='IPv4'||a.family==4))console.log('On your TV:        http://'+a.address+':'+PORT+'  (same Wi-Fi)')}));
  console.log('Press Ctrl+C to stop.');
});
