// Loopback only. Production credentials are never passed into the API sandbox.
const http = require('node:http');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const types = {html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',mp4:'video/mp4',webm:'video/webm',xml:'application/xml',webmanifest:'application/manifest+json',txt:'text/plain'};

function preview({directory=path.join(root,'dist'), onMail=()=>{}, headers=true}={}) {
  const sandbox = {module:{exports:{}}, process:{env:{RESEND_API_KEY:'local-test',LEAD_TO_EMAIL:'shop@example.invalid'}}, console, AbortController,setTimeout,clearTimeout,
    fetch: async (url, options) => {
      if (url !== 'https://api.resend.com/emails') throw Error('Unexpected mail transport');
      onMail(JSON.parse(options.body));
      return {ok:true,json:async()=>({id:'local-test-receipt'})};
    }};
  vm.runInNewContext(fs.readFileSync(path.join(root,'api/quote.js'),'utf8'),sandbox);
  return http.createServer(async (req,res)=>{
    res.setHeader('X-Robots-Tag','noindex, nofollow');
    if (headers) for (const {key,value} of require('../vercel.json').headers[0].headers) res.setHeader(key,value);
    try {
      if (req.url==='/api/quote' && req.method==='POST') {
        let chunks=[], length=0;
        for await (const part of req) {
          length+=part.length;
          if (length>20480) {res.writeHead(413).end();return;}
          chunks.push(part);
        }
        req.body=JSON.parse(Buffer.concat(chunks).toString());
        res.status=n=>{res.statusCode=n;return res};
        res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))};
        await sandbox.module.exports(req,res);
        return;
      }
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const file=path.resolve(directory,'.'+(pathname==='/'?'/index.html':pathname));
      if(req.method!=='GET'||!file.startsWith(path.resolve(directory)+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
      res.setHeader('Content-Type', types[path.extname(file).slice(1)]||'application/octet-stream');
      fs.createReadStream(file).pipe(res);
    } catch { if(!res.headersSent)res.writeHead(400); res.end(); }
  });
}
module.exports={preview};
if(require.main===module) preview().listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173 — test requests only, mail simulated.'));
