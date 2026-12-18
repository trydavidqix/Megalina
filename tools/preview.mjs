import http from 'node:http'
import {fileURLToPath} from 'node:url'
import sirv from 'sirv'
const port=Number(process.env.PORT||3000)
const dist=fileURLToPath(new URL('../dist',import.meta.url))
const serve=sirv(dist,{dev:true,etag:true})
const routes=JSON.parse((await import('node:fs')).readFileSync(new URL('../vercel.json',import.meta.url))).rewrites
http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost')
  const route=routes.find(item=>item.source===url.pathname)
  if(route)req.url=route.destination+url.search
  serve(req,res)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
