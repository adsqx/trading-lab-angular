import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

const root=resolve('dist/trading-lab/browser');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.ico':'image/x-icon'};
const server=createServer((req,res)=>{
  let path;
  try {path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));}
  catch {res.writeHead(400).end();return;}
  if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end();return;}
  let file=path;
  try {if(!statSync(file).isFile())file=resolve(root,'index.html');}
  catch {if(extname(file)){res.writeHead(404).end();return;}file=resolve(root,'index.html');}
  const stream=createReadStream(file);
  stream.on('open',()=>{res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream'});stream.pipe(res);});
  stream.on('error',()=>{if(!res.headersSent)res.writeHead(404);res.end();});
});
server.listen(4181,'127.0.0.1',()=>console.log('Trading Lab: http://127.0.0.1:4181'));
