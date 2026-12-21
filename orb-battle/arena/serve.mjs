import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=path.dirname(fileURLToPath(import.meta.url))
http.createServer((req,res)=>{
 const url=req.url.split('?')[0].slice(1)||'index.html'
 const local=/^(?:(?:index|watch)\.html|cloud\/(?:studio|supabase)\.mjs|themes\.css|fonts\/[a-z0-9-]+\.woff2|source\/[a-z]+\.mjs|renders\/[a-z0-9-]+\.mp4)$/.test(url)
 if(!local&&!/^(?:cast\/renders\/[a-z0-9-]+\.png|(?:maw-halo|sword-duplicator|vampire-spikey)\/(?:watch\.html|renders\/battle-[0-9]+(?:-fx)?\.mp4))$/.test(url)){res.writeHead(404);return res.end()}
 const file=path.join(root,local?'':'..',url)
 if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
 const size=fs.statSync(file).size,range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/),start=+(range?.[1]||0),end=Math.min(size-1,+(range?.[2]||size-1))
 if(start>end){res.writeHead(416);return res.end()}
 let headers={'Content-Type':({'.css':'text/css; charset=utf-8','.woff2':'font/woff2','.png':'image/png','.mp4':'video/mp4','.html':'text/html; charset=utf-8','.mjs':'text/javascript'})[path.extname(file)],'Cache-Control':url.endsWith('.png')?'max-age=600':'no-store','Accept-Ranges':'bytes','Content-Length':end-start+1}
 if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
 res.writeHead(range?206:200,headers)
 if(req.method==='HEAD')return res.end()
 const stream=fs.createReadStream(file,{start,end});res.on('close',()=>stream.destroy());stream.pipe(res)
}).listen(Number(process.env.PORT || 8748),'127.0.0.1')
