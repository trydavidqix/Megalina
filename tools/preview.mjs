import http from 'node:http'
import {fileURLToPath} from 'node:url'
import sirv from 'sirv'
const port=Number(process.env.PORT||3000)
const dist=fileURLToPath(new URL('../dist',import.meta.url))
const serve=sirv(dist,{dev:true,etag:true})
http.createServer(serve).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
