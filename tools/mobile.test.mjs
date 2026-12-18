import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const origin=process.argv[2]||'http://127.0.0.1:39148'
const server=!process.argv[2]&&spawn(process.execPath,['tools/preview.mjs'],{env:{...process.env,PORT:'39148'}})
const b=await chromium.launch({channel:'msedge'})
const errors=[]
async function run(width,height,lang){
 const p=await b.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900})
 p.setDefaultTimeout(7500)
 const en=lang==='en'
 const click=sel=>p.locator(sel).first().click()
 const id=width+'x'+height+' '+lang
 try{
 await p.route('**/api/events',r=>r.fulfill({status:204}))
 let calls=0
 await p.route('**/api/contact',r=>{
  const data=r.request().postDataJSON()
  if(data.language!==lang)errors.push(id+' wrong form language')
  calls++
  return r.fulfill({status:calls===1?503:201,json:{ok:calls>1}})
 })
 p.on('pageerror',err=>errors.push(id+' '+err.message))
 p.on('response',r=>{if(r.status()===404)errors.push(id+' '+r.url())})
 await p.goto(origin+(en?'/':'/pt-br'),{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>document.querySelector('.take').currentTime>0)
 const checks=await p.evaluate(async()=>{
  await document.fonts.ready
  const get=sel=>document.querySelector(sel).getBoundingClientRect()
  const issues=[]
  if(document.documentElement.scrollWidth>innerWidth)issues.push('horizontal scroll')
  if(get('.wordmark').right>get('.bar-actions').left)issues.push('header')
  if(get('.work-link').right>innerWidth||get('.work-link').bottom>innerHeight)issues.push('hero')
  if(get('nav').width&&get('nav').right>get('.bar-actions').left)issues.push('nav')
  return issues
 })
 if(checks.length)errors.push(id+' '+checks)
 if(server&&[320,390,844].includes(width)) await p.screenshot({path:'../.work/home'+width+'.jpg'})
 await click('.top-contact')
 await click('#request button')
 assert.equal(calls,0)
 for(const [name,value] of Object.entries({marca:'QA',contato:'qa@example.com',projeto:'Testing'}))await p.locator('[name='+name+']').fill(value)
 await click('#request button')
 await p.locator('[data-state=error]').waitFor()
 await click('#request button')
 await p.locator('[data-state=ok]').waitFor()
 assert.equal(calls,2)
 assert.ok(await p.locator('[data-state=ok]').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
 if(server&&width===320)await p.screenshot({path:'../.work/thanks.jpg'})
 await click('.received button')
 await click('.top-contact')
 assert.ok(await p.locator('#request [name=marca]').isVisible())
 await click('#brief [data-close]')
 await click('.work-link')
 await p.waitForFunction(()=>Math.abs(document.querySelector('#portfolio').getBoundingClientRect().top-document.querySelector('header').offsetHeight)<5)
 for(const key of ['ads','beleza','asmr','moda','lifestyle','todos'])await click('[data-filter='+key+']')
 await click('.project')
 await p.waitForFunction(()=>document.querySelector('#player video').currentTime>0)
 if(server&&width===844)await p.screenshot({path:'../.work/player.jpg'})
 const size=await p.locator('#player').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
 if(size.some(n=>n>2))errors.push(id+' player overflow '+size)
 await click('#later')
 await click('#earlier')
 await click('#player [data-close]')
 for(const el of await p.locator('summary').all())await el.click()
 await click('.watch')
 await p.waitForFunction(()=>document.querySelector('#player video').currentTime>0)
 await click('#player [data-close]')
 console.log(id,'checked')
 }catch(e){errors.push(id+' '+e.message.slice(0,200)+' '+e.stack.split('at run')[1]?.slice(0,68))}
 finally{await p.close()}
}
try{
 for(const batch of [[[320,568,'pt-BR'],[390,844,'en'],[844,390,'pt-BR']],[[360,740,'en'],[430,932,'pt-BR'],[768,1024,'en']],[[1024,768,'pt-BR'],[1366,800,'en'],[1920,1080,'pt-BR']]])await Promise.all(batch.map(args=>run(...args)))
 console.log(errors)
 if(errors.length)process.exitCode=1
}finally{await b.close();if(server)server.kill()}
