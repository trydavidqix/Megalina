import * as http from "node:http"
if(process.argv[2]==="context7" && (process.env.HTTPS_PROXY || process.env.https_proxy)) http.setGlobalProxyFromEnv?.()
import {existsSync} from "node:fs"
import {fileURLToPath,pathToFileURL} from "node:url"
import {resolve} from "node:path"
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const browser = process.env.CHROME_PATH || ['/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
const servers = {
  'playwright':['@playwright/mcp/cli.js','--headless','--isolated',...(browser?['--executable-path',browser]:[])],
  'context7':['@upstash/context7-mcp/dist/index.js','--transport','stdio'],
  'chrome-devtools':['chrome-devtools-mcp/out/Default/gen/src/bin/chrome-devtools-mcp.js','--headless','--isolated','--no-usage-statistics','--no-performance-crux',...(browser?['--executablePath',browser]:[])]
}
const [bin,...args] = servers[process.argv[2]]
const entry = resolve('node_modules',bin)
process.argv=[process.execPath,entry,...args]
await import(pathToFileURL(entry).href)
