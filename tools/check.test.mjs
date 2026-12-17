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
  vm.runInContext(readFileSync(en?'dist/app-en.js':'dist/app.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/desfile.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/passarela.js','utf8'),dom.getInternalVMContext())
  return {w,$,$$,click}
}
test('Referências locais e rótulos',t=>{
  const {$$,$}=setup(t)
  for(const item of $$('[src],link[href],a[href],use[href]')){
    const ref=item.getAttribute('src')||item.getAttribute('href')
    if(ref.startsWith('mailto:')||ref.startsWith('https://'))continue
    const exists=ref.startsWith('#') ? !!$(ref) : existsSync('dist/'+ref)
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
  click('.filters button:nth-child(2)')
  assert.equal($$('.project').length,2)
})
test('Navegação e menu móvel',t=>{
  const {w,$,click}=setup(t)
  click('.menu')
  assert.equal($('.menu').getAttribute('aria-expanded'),'true')
  click('nav a[href="#sobre"]')
  assert.equal(w.location.hash,'#sobre')
  assert.equal($('.menu').getAttribute('aria-expanded'),'false')
  click('.menu')
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}))
  assert.equal($('.menu').getAttribute('aria-expanded'),'false')
})
test('Filtros, abertura e fechamento de todos os vídeos',t=>{
  const {w,$,$$,click}=setup(t)
  assert.equal($$('.project').length,6)
  const ids=new Set()
  for(const type of ['beleza','moda','lifestyle']){
    click('[data-filter='+type+']')
    assert.equal($$('.project').length,2)
    assert.equal(new URL(w.location).searchParams.get('categoria'),type)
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
  assert.equal(ids.size,6)
  click('[data-filter=todos]')
  assert.equal($$('.project').length,6)
  click('.watch')
  assert.equal($('#clipCategory').textContent,'Showreel · 1 / 7')
  assert.ok($('#player video').src.endsWith('/showreel.mp4'))
  assert.ok(existsSync('dist/assets/showreel.mp4'))
})
test('Links diretos e categoria inválida',t=>{
  assert.equal(setup(t,false,'?categoria=moda#portfolio').$$('.project').length,2)
  assert.equal(setup(t,false,'?categoria=constructor#portfolio').$$('.project').length,6)
})
test('Abertura de criadora sem vitrine',t=>{
  const {$}=setup(t)
  assert.equal($('.wardrobe,#saved-open,#saved,#piece,.favorite,.garment'),null)
  assert.equal($('#runway-title').textContent,'UGC Creator')
  assert.equal($('.work-link').hash,'#portfolio')
})
for(const en of [true,false]){
 test('Autoplay e idioma '+(en?'EN':'PT-BR'),t=>{
  const {w,$}=setup(t,false,'',en)
  assert.equal(w.document.documentElement.lang,en?'en':'pt-BR')
  assert.equal($('.language').textContent,en?'PT-BR':'EN')
  assert.equal($('.runway button,.look-controls'),null)
  const v=$('.runway video')
  assert.ok(v.autoplay&&v.muted&&v.loop&&v.playsInline)
  assert.ok($('.project').textContent.includes(en?'Skincare routine':'Rotina de pele'))
  assert.equal($('select option').textContent,en?'UGC videos':'Vídeos UGC')
 })
}
for(const en of [true,false]){
 test('Idioma dos seis vídeos e do showreel '+(en?'EN':'PT-BR'),t=>{
  const {$,$$,click}=setup(t,false,'',en)
  for(const btn of [...$$('.project'),$('.watch')]){
    btn.click()
    const file='assets/'+(en?'en/':'')+btn.dataset.reel+'.mp4'
    assert.equal($('#player video').getAttribute('src'),file)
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
  assert.equal($$('.socials a').length,4)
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
  assert.equal(requests.length,2)
  assert.equal(requests[1][1],true)
  assert.equal($('#request [role=status]').textContent,en?'Message received. Thank you!':'Mensagem recebida. Obrigada!')
 })
}
