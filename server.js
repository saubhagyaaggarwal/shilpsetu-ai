import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_BODY_BYTES = 18 * 1024 * 1024;
const API_ROUTES = new Set([
  'ai-status', 'catalog-ai', 'generate-description', 'generate-price',
  'identify-product', 'moderate-listing', 'recommendations'
]);
const MIME_TYPES = {
  '.css':'text/css; charset=utf-8','.gif':'image/gif','.html':'text/html; charset=utf-8',
  '.ico':'image/x-icon','.jpeg':'image/jpeg','.jpg':'image/jpeg','.js':'text/javascript; charset=utf-8',
  '.json':'application/json; charset=utf-8','.mp3':'audio/mpeg','.png':'image/png','.svg':'image/svg+xml',
  '.wav':'audio/wav','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'
};
function sendJson(res, status, body) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(body));
}
async function readJsonBody(req) {
  const chunks=[]; let total=0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) { const e=new Error('Request body is too large.'); e.statusCode=413; throw e; }
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { const e=new Error('Request body must contain valid JSON.'); e.statusCode=400; throw e; }
}
async function handleApi(req,res,name) {
  if (!API_ROUTES.has(name)) return sendJson(res,404,{error:'API route not found.'});
  try {
    req.body = (req.method === 'GET' || req.method === 'HEAD') ? {} : await readJsonBody(req);
    const moduleUrl = pathToFileURL(path.join(ROOT,'api',name+'.js')).href;
    const mod = await import(moduleUrl);
    await mod.default(req,res);
  } catch (error) {
    if (!res.headersSent) sendJson(res,Number(error.statusCode)||500,{error:error.statusCode ? error.message : 'The request could not be processed.'});
    else if (!res.writableEnded) res.end();
    if (!error.statusCode) console.error('[api/'+name+']',error);
  }
}
function serveStatic(req,res,pathname) {
  let decoded;
  try { decoded=decodeURIComponent(pathname); } catch { return sendJson(res,400,{error:'Invalid URL path.'}); }
  const relative = decoded === '/' ? '/index.html' : decoded;
  const filePath = path.resolve(ROOT,'.'+relative);
  if (filePath !== ROOT && !filePath.startsWith(ROOT+path.sep)) return sendJson(res,403,{error:'Forbidden.'});
  if (!existsSync(filePath) || !statSync(filePath).isFile()) return sendJson(res,404,{error:'Not found.'});
  const type=MIME_TYPES[path.extname(filePath).toLowerCase()]||'application/octet-stream';
  res.writeHead(200,{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':path.basename(filePath)==='index.html'?'no-cache':'public, max-age=3600'});
  if (req.method==='HEAD') return res.end();
  createReadStream(filePath).pipe(res);
}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url||'/', 'http://'+(req.headers.host||'localhost'));
  if (url.pathname.startsWith('/api/')) return handleApi(req,res,url.pathname.slice(5));
  if (!['GET','HEAD'].includes(req.method)) return sendJson(res,405,{error:'Method not allowed.'});
  serveStatic(req,res,url.pathname);
});
server.listen(PORT,HOST,()=>{
  console.log('SHILPSETU AI is running at http://localhost:'+PORT);
  console.log(process.env.GEMINI_API_KEY?'Gemini API key detected.':'GEMINI_API_KEY is not set; the marketplace UI is still available.');
});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>process.exit(0)));
