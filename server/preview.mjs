import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const types={png:'image/png',html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',svg:'image/svg+xml',woff2:'font/woff2',txt:'text/plain'}
const port=Number(process.env.PORT||4286)
createServer(async(req,res)=>{
  try{
    let path=req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]
    if(/^\/case\/[a-z]+$/.test(path))path+=".html"
    if(!/^\/(?:case\/|og\/)?[a-zA-Z0-9-]+\.[a-z0-9]+$/.test(path))throw Error()
    const buf=await readFile(new URL('../public'+path,import.meta.url))
    res.writeHead(200,{'Content-Type':types[path.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'})
    res.end(buf)
  }catch{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
