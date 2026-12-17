import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { readFileSync, existsSync } from 'node:fs'
const html = readFileSync('dist/index.html','utf8')
function setup(t, motions = false, search=''){
  const dom = new JSDOM(html,{url:'https://example.test/'+search,runScripts:'outside-only',pretendToBeVisual:true})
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
  w.HTMLMediaElement.prototype.play=()=>Promise.resolve()
  w.HTMLMediaElement.prototype.pause=()=>{}
  w.HTMLMediaElement.prototype.load=()=>{}
  vm.runInContext(readFileSync('dist/lib/gsap.min.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/lib/lenis.min.js','utf8'),dom.getInternalVMContext())
  vm.runInContext(readFileSync('dist/app.js','utf8'),dom.getInternalVMContext())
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
      assert.ok($('video').src.endsWith(id+'.mp4'))
      assert.ok(existsSync('dist/assets/'+id+'.mp4'))
      click('#later')
      assert.ok(!$('video').src.endsWith(id+'.mp4'))
      click('#earlier')
      assert.ok($('video').src.endsWith(id+'.mp4'))
      click('#player [data-close]')
      assert.ok(!$('#player').open&&!$('video').hasAttribute('src'))
    }
  }
  assert.equal(ids.size,6)
  click('[data-filter=todos]')
  assert.equal($$('.project').length,6)
  click('.watch')
  assert.equal($('#clipCategory').textContent,'Showreel · 1 / 7')
  assert.ok($('video').src.endsWith('/showreel.mp4'))
  assert.ok(existsSync('dist/assets/showreel.mp4'))
})
test('Links diretos e categoria inválida',t=>{
  assert.equal(setup(t,false,'?categoria=moda#portfolio').$$('.project').length,2)
  assert.equal(setup(t,false,'?categoria=constructor#portfolio').$$('.project').length,6)
})
test('Validação do briefing, prévia, cópia, arquivo e edição',async t=>{
  const {w,$,click}=setup(t)
  click('.top-contact')
  assert.ok($('#brief').open)
  assert.equal($('#request').checkValidity(),false)
  $('[name=marca]').value='Marca A'
  $('[name=contato]').value='contato@example.com'
  $('[name=projeto]').value='Vídeo de produto <script> para sexta'
  $('[name=servico]').selectedIndex=1
  assert.ok($('#request').checkValidity())
  click('#request button')
  assert.equal($('#ready').hidden,false)
  const briefing=$('#ready textarea').value
  assert.match(briefing,/Imagens de produto/)
  assert.match(briefing,/<script>/)
  let clipboard,filename,bytes
  w.navigator.clipboard={writeText:async text=>{clipboard=text}}
  click('#copy')
  await Promise.resolve()
  assert.equal(clipboard,briefing)
  w.URL.createObjectURL=blob=>{bytes=blob.size;return 'blob:test'}
  w.HTMLAnchorElement.prototype.click=function(){filename=this.download}
  click('#download')
  assert.equal(filename,'briefing-megalina-fox.txt')
  assert.equal(bytes,Buffer.byteLength(briefing))
  click('#change')
  assert.equal($('#request').hidden,false)
  assert.equal($('[name=marca]').value,'Marca A')
  click('#brief [data-close]')
  assert.equal($('#brief').open,false)
})

function mockScroll({w,$},width=1440,height=900){
  const bar=width>760?72:61
  const screen=height-bar
  const total=Math.round((width>760?5.2:4.65)*screen)
  const span=total-screen
  w.innerWidth=width;w.innerHeight=height
  for(const [selector,h] of [['header',bar],['#inicio',total],['.runway-pin',screen]]){
    Object.defineProperty($(selector),'offsetHeight',{value:h,configurable:true})
  }
  $('#inicio').getBoundingClientRect=()=>({top:bar-w.scrollY,height:total})
  w.dispatchEvent(new w.Event('resize'))
  w.scrollTo=({top})=>{w.scrollY=top; w.dispatchEvent(new w.Event('scroll'))}
  return async step=>{
    w.scrollTo({top:Math.round(step*span/7)})
    await new Promise(resolve=>w.requestAnimationFrame(resolve))
  }
}
for(const [width,height] of [[1440,900],[390,844]]){
  test('Troca dos 8 looks ao descer e subir em geometria '+width+'×'+height,async t=>{
    const d=setup(t)
    const {$,$$,click}=d
    const scroll=mockScroll(d,width,height)
    assert.equal($$('.outfit').length,8)
    assert.equal($$('.look-progress button').length,8)
    for(const n of [0,1,2,3,4,5,6,7,9,7,6,5,4,3,2,1,0]){
      await scroll(n)
      const id=Math.min(n+1,8)
      assert.equal($('#look-id').textContent,'0'+id)
      assert.equal($$('.outfit.visible').length,1)
      assert.ok($('.outfit.visible').src.endsWith('/'+id+'-megalina.webp'))
      assert.ok($('.follower[data-depth="1"] img').src.endsWith('/'+(id%8+1)+'-megalina.webp'))
      assert.equal($$('.garment').length,3)
      $$('.packshot img').forEach((photo,i)=>{
        assert.ok(photo.src.endsWith('/'+id+'-'+i+'.webp'))
        assert.ok(existsSync('dist/'+photo.getAttribute('src')))
      })
    }
    click('#look-prev')
    assert.equal($('#look-id').textContent,'08')
    click('#look-next')
    assert.equal($('#look-id').textContent,'01')
    click('.follower[data-depth="2"]')
    assert.equal($('#look-id').textContent,'03')
    click('.look-progress button:nth-child(6)')
    assert.equal($('#look-id').textContent,'06')
    click('.scroll-hint')
    assert.equal($('#look-id').textContent,'07')
    $('.look-progress button:nth-child(7)').dispatchEvent(new d.w.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}))
    assert.equal($('#look-id').textContent,'06')
  })
}
test('Transições rápidas com GSAP, sem figuras residuais',async t=>{
  const d=setup(t,true)
  const scroll=mockScroll(d)
  for(const s of [1,2,3,6,7,6,5,4])await scroll(s)
  await new Promise(resolve=>setTimeout(resolve,760))
  assert.equal(d.$$('.outfit.visible').length,1)
  assert.equal(d.$$('.outfit.changing').length,0)
  assert.equal(d.$('.outfit.visible').style.clipPath,'')
  assert.equal(d.$('#look-id').textContent,'05')
})
test('Detalhes de peças, favoritos, remoção e referências no briefing',t=>{
  const d=setup(t)
  const {$,$$,w,click}=d
  mockScroll(d)
  click('#saved-open')
  assert.ok($('#saved').open && $('#use-saved').hidden)
  click('#saved [data-close]')
  click('.garment .garment-info')
  assert.equal($('#piece-name').textContent,'Cardigã de mohair')
  click('#piece-save')
  click('#piece [data-close]')
  assert.equal($('.favorite').getAttribute('aria-pressed'),'true')
  click('#look-next')
  click('.garment:nth-child(3) .favorite')
  assert.equal($('#saved-num').textContent,'(2)')
  assert.deepEqual(JSON.parse(w.localStorage.getItem('megalina-fox:salvos:v1')),['0-0','1-2'])
  click('#saved-open')
  assert.equal($$('.saved-row').length,2)
  click('.saved-link')
  assert.equal($('#look-id').textContent,'01')
  click('#saved-open')
  click('#use-saved')
  assert.ok($('#brief').open)
  assert.match($('[name=projeto]').value,/Look 01 · Cardigã de mohair/)
  assert.match($('[name=projeto]').value,/Look 02 · Mocassim de couro/)
  click('#brief [data-close]')
  click('#saved-open')
  click('.saved-row .round')
  assert.equal($('#saved-num').textContent,'(1)')
})
test('Identidade, Instagram, e-mail e rascunho para parcerias',t=>{
  const {w,$,$$,click}=setup(t)
  assert.equal(w.document.title.split(' — ')[0],'Megalina Fox')
  assert.equal($('header .wordmark').textContent,'Megalina Fox')
  assert.equal($('.cover-title').textContent,'2000s soul.Future icon.')
  assert.ok($$('.fox-ig').length>=2)
  for(const a of $$('.fox-ig')){
    assert.equal(a.href,'https://www.instagram.com/megalinafox/')
    assert.equal(a.textContent,'@megalinafox')
  }
  for(const a of $$('.fox-email')){
    assert.equal(a.href,'mailto:megaliafox@gmail.com')
    assert.equal(a.textContent,'megaliafox@gmail.com')
  }
  click('.watch')
  assert.equal($('#playing').textContent,'Megalina Fox')
  click('#player [data-close]')
  click('.top-contact')
  $('[name=marca]').value='Marca A & B'
  $('[name=contato]').value='contato+ugc@example.com'
  $('[name=projeto]').value='Gravar 3 vídeos de verão.\n#moda & #lifestyle'
  click('#request button')
  const mailto=new URL($('#compose').href)
  assert.equal(mailto.protocol,'mailto:')
  assert.equal(mailto.pathname,'megaliafox@gmail.com')
  assert.equal(mailto.searchParams.get('subject'),'Parceria com Megalina Fox — Marca A & B')
  assert.equal(mailto.searchParams.get('body'),$('#ready textarea').value)
})
