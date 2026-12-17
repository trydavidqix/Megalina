import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {strict as assert} from 'node:assert'
const expected = {'playwright':'browser_navigate','chrome-devtools':'list_pages',context7:'resolve-library-id'}
for (const [server,action] of Object.entries(expected)){
 const agent=new Client({name:'megalina-fox-check',version:'1.0'})
 const transport=new StdioClientTransport({command:process.execPath,env:Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(https?_proxy|no_proxy|node_extra_ca_certs|ssl_cert_file|context7_api_key|chrome_path)$/i.test(k))),args:['tools/mcp.mjs',server],stderr:'inherit'})
 try{
  await agent.connect(transport)
  const {tools}=await agent.listTools()
  assert.ok(tools.some(t=>t.name===action),JSON.stringify(tools.map(t=>t.name)))
  console.log(server, tools.length, 'ferramentas, OK')
  if(server==='context7' && process.argv.includes('--docs')){
    const response=await agent.callTool({name:action,arguments:{libraryName:'gsap',query:'How to animate with gsap.matchMedia and prefers-reduced-motion?'}},undefined,{timeout:15000})
    console.log(response.content[0]?.text.slice(0,480))
  }
 }catch(e){console.error(server,e.message);process.exitCode=1}
 finally{await agent.close()}
}
