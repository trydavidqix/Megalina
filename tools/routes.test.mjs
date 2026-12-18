import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const local=!process.argv[2]
const origin=process.argv[2]||'http://127.0.0.1:39147'
const server=local&&spawn(process.execPath,['tools/preview.mjs'],{env:{...process.env,PORT:'39147'}})
const browser=await chromium.launch()
try{
 await Promise.all([390,1366].map(async width=>{
 const page=await browser.newPage({viewport:{width,height:820},isMobile:width<600})
 await page.route('**/api/events',route=>route.fulfill({status:204}))
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('response',r=>{if(r.status()===404)errors.push(r.url())})
 const check=async(path,id)=>{
   await page.waitForURL(origin+path,{timeout:5000})
   await page.waitForFunction(id=>Math.abs(document.getElementById(id).getBoundingClientRect().top-document.querySelector('header').offsetHeight)<6||id==='sobre'&&window.innerHeight+scrollY>=document.documentElement.scrollHeight-2&&document.getElementById(id).getBoundingClientRect().top<innerHeight/2||id==='inicio'&&window.scrollY===0,id,{timeout:4500}).catch(async()=>{throw Error(width+' '+path+' '+await page.locator('#'+id).evaluate(el=>[el.getBoundingClientRect().top,scrollY,document.documentElement.scrollHeight,innerHeight,document.querySelector('header').offsetHeight])+' '+errors)})
   assert.deepEqual(errors,[])
 }
 for(const [id,path] of [['inicio','/'],['portfolio','/portfolio'],['servicos','/services'],['sobre','/about']]){
   await page.goto(origin+'/#'+id,{waitUntil:'domcontentloaded'})
   await check(path,id)
   await page.reload({waitUntil:'domcontentloaded'})
   await check(path,id)
 }
 await page.locator('.language').click()
 await check('/pt-br/about','sobre')
 if(width<600)await page.locator('.menu').click()
 await page.locator('nav [data-section=servicos]').click()
 await check('/pt-br/services','servicos')
 await page.goBack()
 await check('/pt-br/about','sobre')
 console.log(width,'ok')
 }))
}finally{await browser.close();if(server)server.kill()}



