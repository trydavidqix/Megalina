import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { readFileSync, existsSync } from 'node:fs'
const html = readFileSync('dist/pt-br.html','utf8')
function setup(t, motions = false, search='',en=false){
  const dom = new JSDOM(en?readFileSync('dist/index.html','utf8'):html,{url:'https://example.test/'+search,runScripts:'outside-only',pretendToBeVisual:true})
  const {window:w}=dom
  t.after(()=>w.close())
  const errors=[]
  w.addEventListener('error',e=>errors.push(e.message))
  t.after(()=>assert.deepEqual(errors,[]))
  const $ = sel=>w.document.querySelector(sel)
  const $$ = sel=>Array.from(w.document.querySelectorAll(sel))
  const click=sel=>{assert.ok($(sel),sel);$(sel).click()}
  w.matchMedia=()=>({matches:!motions,addEventListener(){},removeEventListener(){}})
  w.ResizeObserver=class{observe(){}disconnect(){}}
  w.scrollTo=()=>{}
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
  w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))}
  w.HTMLCanvasElement.prototype.getContext=()=>null
  w.HTMLMediaElement.prototype.play=function(){this.running=true;return Promise.resolve()}
  w.HTMLMediaElement.prototype.pause=function(){this.running=false}
  w.HTMLMediaElement.prototype.load=()=>{}
  vm.runInContext(readFileSync('dist/lib/gsap.min.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/lib/lenis.min.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/campaign.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/routes.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync(en?'dist/app-en.js':'dist/app.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/desfile.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/passarela.js','utf8'),dom.getInternalVMContext())
  return {w,$,$$,click}
}
for(const en of [true,false]){
 test('Aviso de privacidade e origem controlada '+(en?'EN':'PT-BR'),t=>{
  const {w,$}=setup(t,false,'?utm_source=instagram&utm_campaign=home&utm_medium=paid#brief',en)
  const notice=en?'privacy.html':'privacidade.html'
  assert.equal($('footer .legal-link a').getAttribute('href'),'/'+notice)
  assert.equal($('#request .notice a').getAttribute('href'),'/'+notice)
  const page=readFileSync('dist/'+notice,'utf8')
  assert.ok(page.includes('David William')&&page.includes('CNPD')&&!page.includes('@gmail'))
  assert.deepEqual({...w.mfCampaign},{source:'instagram',campaign:'home',medium:'paid',language:en?'en':'pt-BR'})
  assert.ok($('#brief').open)
  assert.equal($('.language').search,w.location.search)
 })
}
test('Campanhas descartam texto livre, respeitam GPC e não contam dois cliques iguais',t=>{
  const {w,$}=setup(t,false,'?utm_source=person%40example.com&utm_campaign=user-info')
  assert.equal(w.mfCampaign.source,'direct')
  assert.equal(w.mfCampaign.campaign,'none')
  const events=[]
  const run=optOut=>vm.runInNewContext(readFileSync('dist/campaign.js','utf8'),{
    window:{addEventListener(){}},location:w.location,URL,document:w.document,
    navigator:{globalPrivacyControl:optOut},fetch:async(url,opt)=>events.push(JSON.parse(opt.body))
  })
  run(true)
  assert.equal(events.length,0)
  run(false)
  for(let i=0;i<2;i++)$('.work-link').dispatchEvent(new w.MouseEvent('click',{bubbles:true}))
  assert.deepEqual(events.map(x=>x.event),['view','portfolio'])
  assert.ok(!JSON.stringify(events).includes('person'))
})
test('Métricas aceitam apenas rótulos predefinidos da mesma origem',()=>{
  const module={},log=[]
  vm.runInNewContext(readFileSync('api/events.js','utf8'),{module,console:{info:(...args)=>log.push(args)}})
  const body={source:'kit',campaign:'home',medium:'email',language:'en',event:'brief',extra:'private'}
  const run=(source,origin='https://example.test')=>module.exports({method:'POST',
    headers:{host:'example.test',origin,'content-type':'application/json'},body:{...body,source}},
    {status(n){return {end:()=>n}}})
  assert.equal(run('kit'),204)
  assert.equal(run('kit','https://spam.example'),403)
  assert.equal(run('email@example.test'),400)
  assert.deepEqual(log,[['MF_EVENT','brief','kit','email','home','en']])
})
test('Referências locais e rótulos',t=>{
  const {$$,$}=setup(t)
  for(const item of $$('[src],link[href],a[href],use[href]')){
    const ref=item.getAttribute('src')||item.getAttribute('href')
    if(ref.startsWith('mailto:')||ref.startsWith('https://'))continue
    const exists=ref.startsWith('#') ? !!$(ref) : existsSync('dist/'+ref)||JSON.parse(readFileSync('vercel.json')).rewrites.some(route=>route.source===ref&&existsSync('dist'+route.destination))
    assert.ok(exists,ref)
  }
  for(const b of $$('button,a'))assert.ok(b.textContent.trim()||b.getAttribute('aria-label'))
  for(const img of $$('img'))assert.ok(img.hasAttribute('alt')&&img.width&&img.height)
  for(const match of readFileSync('dist/style.css','utf8').matchAll(/url\((fonts\/[^)]+)\)/g))assert.ok(existsSync('dist/'+match[1]))
  assert.equal(new Set($$('[id]').map(i=>i.id)).size,$$('[id]').length)
})
test('Capa acessível, teclado e modo com animações',t=>{
  const {w,$,$$,click}=setup(t,true)
  const thumbs=$$('.picker button')
  assert.equal(thumbs.length,3)
  click('.picker button:nth-child(2)')
  assert.match($('.current').src,/moda.webp$/)
  thumbs[1].dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight'}))
  assert.equal(thumbs[2].getAttribute('aria-pressed'),'true')
  assert.equal(w.document.activeElement,thumbs[2])
  assert.match($('.current').src,/lifestyle.webp$/)
  click('.watch');click('#player [data-close]')
  click('.filters [data-filter=beleza]')
  assert.equal($$('.project').length,2)
  click('.filters [data-filter=ads]')
  assert.equal($$('.project').length,3)
})
test('Navegação e menu móvel',t=>{
  const {w,$,click}=setup(t)
  click('.menu')
  assert.equal($('.menu').getAttribute('aria-expanded'),'true')
  click('nav a[href="/pt-br/about"]')
  assert.equal(w.location.pathname,'/pt-br/about')
  assert.equal($('.menu').getAttribute('aria-expanded'),'false')
  click('.menu')
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}))
  assert.equal($('.menu').getAttribute('aria-expanded'),'false')
})
test('Filtros, abertura e fechamento de todos os vídeos',t=>{
  const {w,$,$$,click}=setup(t)
  assert.equal($$('.project').length,12)
  const ids=new Set()
  for(const type of ['beleza','moda','lifestyle','asmr','ads']){
    click('[data-filter='+type+']')
    assert.equal($$('.project').length,['asmr','ads'].includes(type)?3:2)
    assert.equal(new URL(w.location).searchParams.get('category'),({moda:'fashion',beleza:'beauty'})[type]||type)
    for(const card of $$('.project')){
      card.click()
      assert.ok($('#player').open)
      const id=card.dataset.reel
      ids.add(id)
      assert.ok($('#player video').src.endsWith(id+'.mp4'))
      assert.ok(existsSync('dist/assets/'+id+'.mp4'))
      click('#later')
      assert.ok(!$('#player video').src.endsWith(id+'.mp4'))
      click('#earlier')
      assert.ok($('#player video').src.endsWith(id+'.mp4'))
      click('#player [data-close]')
      assert.ok(!$('#player').open&&!$('#player video').hasAttribute('src'))
    }
  }
  assert.equal(ids.size,12)
  click('[data-filter=todos]')
  assert.equal($$('.project').length,12)
  click('.watch')
  assert.equal($('#clipCategory').textContent,'Showreel · 1 / 13')
  assert.ok($('#player video').src.endsWith('/showreel.mp4'))
  assert.ok(existsSync('dist/assets/showreel.mp4'))
})
test('Links diretos e categoria inválida',t=>{
  assert.equal(setup(t,false,'?categoria=moda#portfolio').$$('.project').length,2)
  assert.equal(setup(t,false,'?categoria=constructor#portfolio').$$('.project').length,12)
})
test('Abertura de criadora sem vitrine',t=>{
  const {$}=setup(t)
  assert.equal($('.wardrobe,#saved-open,#saved,#piece,.favorite,.garment'),null)
  assert.equal($('#runway-title').textContent,'UGC Creator')
  assert.equal($('.work-link').pathname,'/pt-br/portfolio')
})
for(const en of [true,false]){
 test('Autoplay e idioma '+(en?'EN':'PT-BR'),t=>{
  const {w,$}=setup(t,false,'',en)
  assert.equal(w.document.documentElement.lang,en?'en':'pt-BR')
  assert.equal($('.language').textContent,en?'PT-BR':'EN')
  assert.equal($('.runway button,.look-controls'),null)
  const v=$('.runway video')
  assert.ok(v.autoplay&&v.muted&&v.loop&&v.playsInline)
  assert.ok($('.project').textContent.includes(en?'Morning essence':'Essência da manhã'))
  assert.equal($('select option').textContent,en?'UGC videos':'Vídeos UGC')
 })
}
for(const en of [true,false]){
 test('Idioma dos doze vídeos e do showreel '+(en?'EN':'PT-BR'),t=>{
  const {$,$$,click}=setup(t,false,'',en)
  for(const btn of [...$$('.project'),$('.watch')]){
    btn.click()
    const file='assets/'+(en&&!['pour','gloves','reset'].includes(btn.dataset.reel)?'en/':'')+btn.dataset.reel+'.mp4'
    assert.equal($('#player video').getAttribute('src'),'/'+file)
    assert.ok(existsSync('dist/'+file))
    click('#player [data-close]')
  }
 })
}
for(const en of [true,false]){
 test('Contato e validação por idioma '+(en?'EN':'PT-BR'),async t=>{
  const {w,$,$$,click}=setup(t,false,"",en)
  for(const entry of $$('[data-brief]')){
    entry.click()
    assert.ok($('#brief').open)
    click('#brief [data-close]')
  }
  click('.top-contact')
  const brand=$('[name=marca]')
  brand.value='   '
  brand.dispatchEvent(new w.Event('input'))
  assert.equal(brand.validationMessage,en?'Please fill out this field.':'Preencha este campo.')
  brand.value='Test & Co'
  brand.dispatchEvent(new w.Event('input'))
  $('[name=contato]').value='test@example.com'
  $('[name=projeto]').value='Vídeo #1 + fotos'
  assert.equal($$('.socials a').length,8)
  assert.equal($('[href^="mailto:"]'),null)
  let sent
  w.fetch=async (url,opt)=>{sent=[url,JSON.parse(opt.body)];return {ok:false}}
  click('#request button')
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(sent[0],'/api/contact')
  assert.equal(sent[1].name,'Test & Co')
  assert.equal(brand.value,'Test & Co')
  const requests=[]
  w.fetch=async(url,opt)=>{
    requests.push([url,opt.keepalive])
    if(requests.length===2)return new Promise(()=>{})
    return {ok:true,json:async()=>({ok:true})}
  }
  click('#request button')
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(brand.value,'')
  assert.equal(requests.length,1)
  assert.equal(requests[0][1],true)
  assert.equal($('#request [role=status]').textContent,en?'Message received. Thank you!':'Mensagem recebida. Obrigada!')
 })
}

for(const en of [true,false]){
 test('Brief direto, redes e ASMR '+(en?'EN':'PT-BR'),t=>{
   const {w,$,$$,click}=setup(t,false,'?categoria=asmr#brief',en)
   assert.ok($('#brief').open)
   click('#brief [data-close]')
   assert.equal(w.location.hash,'')
   assert.equal($('.language').hash,'')
   assert.equal(w.location.search,'?category=asmr')
   assert.deepEqual($$('.duration').map(e=>e.textContent),['0:04','0:06','0:10'])
   assert.equal($('.project .caption').firstChild.textContent,en?'The first pour':'O primeiro café')
   assert.equal($$('a[href="https://www.facebook.com/megalinafox/"]').length,2)
   assert.equal($$('a[href="https://www.youtube.com/@MegalinaFox"]').length,2)
   assert.equal(JSON.parse($('script[type="application/ld+json"]').textContent).mainEntity.sameAs.length,4)
   assert.ok($('.kit')&&$('.notice'))
 })
}

test('API salva no Blob privado e recusa erro de armazenamento, origem externa e spam',async t=>{
  const module={exports:{}},saved=[]
  let offline=false
  const put=async(...args)=>{if(offline)throw Error('offline');saved.push(args)}
  const env={GMAIL_APP_PASSWORD:"mock"};const notified=[];vm.runInNewContext(readFileSync('api/contact.js','utf8'),{module,process:{env},require:key=>key==='../lib/receipt'?{confirmReceipt:async()=>{}}:key==='@vercel/functions'?{waitUntil:p=>p}:key==='../lib/inbox'?{notify:async data=>{notified.push(data);return 'mock'}}:{put},console,crypto:{randomUUID:()=> 'test'}})
  const headers={host:'example.test',origin:'https://example.test','content-type':'application/json'}
  const body={name:'Example',email:'brand@example.com',message:'ASMR',service:'Video'}
  const run=async(req={})=>{
    const res={status(n){this.code=n;return this},json(obj){return [this.code,obj.ok]}}
    return module.exports({method:'POST',headers,body,...req},res)
  }
  assert.deepEqual(await run(),[201,true])
  assert.equal(saved[0][2].access,'private')
  assert.equal(saved[0][2].ttlDays,30)
  assert.equal(JSON.parse(saved[0][1]).message,'ASMR')
  assert.deepEqual(await run({headers:{...headers,origin:'https://other.example'}}),[403,false])
  assert.deepEqual(await run({body:{...body,_honeypot:'test'}}),[400,false])
  assert.deepEqual(await run({body:{...body,email:'invalid'}}),[400,false])
  assert.deepEqual(await run({body:{...body,email:'one@example.com,two@example.com'}}),[400,false])
  offline=true
  assert.deepEqual(await run(),[503,false])
  assert.equal(saved.length,1);assert.equal(notified.length,1);assert.equal(notified[0].email,body.email)
})

for(const en of [true,false]){
 test('O link de idioma pode ser copiado após abrir e fechar o briefing '+(en?'EN':'PT-BR'),t=>{
    const {$,click}=setup(t,false,'#brief',en)
    assert.equal($('.language').hash,'#brief')
    click('#brief [data-close]')
    assert.equal($('.language').hash,'')
    click('[data-filter=asmr]')
    assert.equal($('.language').pathname,en?'/pt-br/portfolio':'/portfolio')
    assert.equal($('.language').search,'?category=asmr')
    click('nav a[data-section="servicos"]')
    assert.equal($('.language').pathname,en?'/pt-br/services':'/services')
 })
}
test('Servidor entrega ao Gmail com destinatário fixo e sem relay',async()=>{
 const module={},messages=[]
 vm.runInNewContext(readFileSync('lib/inbox.js','utf8'),{module,require:()=>({createTransport:()=>({sendMail:async m=>messages.push(m)})}),process:{env:{CONTACT_TO:'example@gmail.com',GMAIL_APP_PASSWORD:'mock'}}})
 assert.equal(await module.exports.notify({email:'brand@example.com',message:'Brief'}),'gmail')
 assert.equal(messages[0].to,'example@gmail.com')
 assert.equal(messages[0].replyTo,'brand@example.com')
})
test('Briefing organizado, texto seguro e assunto compatível com o filtro',async()=>{
 const {formatBrief}=await import('../lib/inbox.js')
 const m=formatBrief({name:'A & B',service:'Ad creatives',email:'teste@example.com',message:'Olá\n<script>',source:'direct',medium:'unknown',campaign:'none'})
 assert.match(m.subject,/Megalina Fox \| UGC — A & B/)
 assert.match(m.html,/Olá<br>&lt;script&gt;/)
 assert.match(m.html,/A &amp; B/)
 assert.doesNotMatch(m.html,/unknown|· none|<script>/)
 assert.match(m.text,/Criativos para anúncios/)
})
for(const language of ['en','pt-BR']){
 test('Confirmação automática '+language,async()=>{
  const module={},messages=[],keys=new Set()
  const put=async k=>{if(keys.has(k))throw Error('Blob already exists');keys.add(k)}
  const crypto=await import('node:crypto')
  vm.runInNewContext(readFileSync('lib/receipt.js','utf8'),{module,__dirname:'lib',require:key=>key==='node:fs'?{readFileSync}:key==='node:path'?{join:(...parts)=>parts.join('/')}:key==='node:crypto'?crypto:key==='@vercel/blob'?{put}:{createTransport:()=>({sendMail:async m=>messages.push(m)})},process:{env:{CONTACT_TO:'example@gmail.com',GMAIL_APP_PASSWORD:'mock'}}})
  const data={email:'visitor@example.com',language,message:'PRIVATE_CONTENT'}
  const send=module.exports.confirmReceipt
  assert.equal(await send(data,0),'submitted')
  assert.equal(await send(data,1000),'duplicate')
  assert.equal(await send({...data,language:language==='en'?'pt-BR':'en'},2000),'submitted')
  assert.equal(await send(data,240000),'submitted')
  assert.equal(messages.length,3)
  const m=messages[0]
  assert.equal(m.to.address,data.email)
  assert.ok(m.html.includes('cid:'+m.attachments[0].cid))
  assert.equal(m.attachments[0].content.toString('hex',0,8),'89504e470d0a1a0a')
  assert.match(m.text,/Megalina Fox/)
  assert.equal(m.replyTo,'example@gmail.com')
  assert.doesNotMatch(JSON.stringify(m),/PRIVATE_CONTENT/)
  for(const field of ['subject','text','html'])assert.match(m[field],language==='en'?/Thanks for reaching out/:/Obrigada pelo contato/)
 })
}
test('Conta própria recebe só o aviso, inclusive com pontos e aliases Gmail',async()=>{
 const module={},sent=[]
 const deps={'@vercel/blob':{put:async()=>{}},'@vercel/functions':{waitUntil:()=>{}},
  '../lib/receipt':{confirmReceipt:async()=>sent.push('receipt')},
  '../lib/inbox':{notify:async(_,self)=>sent.push(self?'self':'brief')}}
 vm.runInNewContext(readFileSync('api/contact.js','utf8'),{module,require:key=>deps[key],process:{env:{CONTACT_TO:'owner@gmail.com'}},console,crypto:{randomUUID:()=> 'test'}})
 for(const email of ['owner@gmail.com','O.Wner+en@googlemail.com','visitor+pt@gmail.com']){
  await module.exports({method:'POST',headers:{host:'example.test',origin:'https://example.test','content-type':'application/json'},body:{name:'Example',email,service:'UGC',message:'Test'}},{status(){return this},json(){}})
 }
 assert.deepEqual(sent,['self','self','brief','receipt'])
})
test('Links antigos, URLs diretas e troca de idioma',t=>{
 for(const [id,path] of Object.entries({inicio:'/',portfolio:'/portfolio',servicos:'/services',sobre:'/about'})){
  const {w,$}=setup(t,false,'?utm_source=instagram#'+id,true)
  assert.equal(w.location.pathname,path)
  assert.equal(w.location.hash,'')
  assert.equal($('.language').pathname,path==='/'?'/pt-br':'/pt-br'+path)
  assert.equal($('.language').search,'?utm_source=instagram')
  const pt=setup(t,false,$('.language').pathname.slice(1))
  assert.equal(pt.$('.language').pathname,path)
 }
})
