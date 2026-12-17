import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {spawn} from "node:child_process"
import TOML from "@iarna/toml"
const root=fileURLToPath(new URL('../',import.meta.url))
const {mcp_servers}=TOML.parse(readFileSync(new URL('../.codex/config.toml',import.meta.url),'utf8'))
const args=[]
for(const [id,server] of Object.entries(mcp_servers)){
  for(const [key,value] of Object.entries({...server,cwd:root})){
    args.push('-c','mcp_servers.'+id+'.'+key+'='+JSON.stringify(value))
  }
}
const codex=spawn('codex',[...args,...process.argv.slice(2)],{cwd:root,stdio:'inherit'})
codex.on('error',e=>{console.error(e.message);process.exitCode=1})
codex.on('exit',code=>process.exitCode=code??1)
