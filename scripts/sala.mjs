import {createServer} from 'node:http'
import {createReadStream,statSync,realpathSync} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const raiz=realpathSync(fileURLToPath(new URL('../dist/',import.meta.url)))
const tipos={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webm':'video/webm','.mp4':'video/mp4','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.vtt':'text/vtt; charset=utf-8','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'}
const host='127.0.0.1:4178'
createServer((req,res)=>{
 const erro=n=>res.writeHead(n).end()
 if(req.headers.host!==host||!['GET','HEAD'].includes(req.method))return erro(403)
 try{
   const nome=decodeURIComponent(new URL(req.url,`http://${host}`).pathname)
   const path=realpathSync(resolve(raiz,`.${nome==='/'?'/index.html':nome}`))
   const tipo=tipos[extname(path)]
   if(!path.startsWith(raiz+sep)||!tipo)return erro(404)
   const {size}=statSync(path)
   const range=req.headers.range
   let start=0,end=size-1
   if(range){
     const m=/^bytes=(\d*)-(\d*)$/.exec(range)
     if(!m||(!m[1]&&!m[2]))return erro(416)
     start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
     if(m[1]&&m[2])end=Math.min(end,Number(m[2]))
     if(start>end)return erro(416)
     res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
   }
   res.writeHead(range?206:200,{'Content-Type':tipo,'Accept-Ranges':'bytes','Content-Length':end-start+1,'X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':'no-cache'})
   if(req.method==='HEAD')return res.end()
   const stream=createReadStream(path,{start,end})
   stream.on('error',()=>res.destroy()).pipe(res)
   res.on('close',()=>stream.destroy())
 }catch{return erro(404)}
}).listen(4178,'127.0.0.1',()=>console.log(`Gênero e poder · http://${host}/ · Ctrl+C para encerrar`))
