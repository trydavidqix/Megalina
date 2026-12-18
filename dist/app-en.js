"use strict"
const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const projects = [
  {"id": "essence", "title": "Morning essence", "type": "ads", "format": "Concept", "img": "essence", "desc": "A morning skincare concept with a close look at the bottle, texture and application.", "duration": "0:15"},
  {"id": "case", "title": "Listen for the click", "type": "ads", "format": "Concept", "img": "case", "desc": "A phone case snaps into place before the phone meets the keys.", "duration": "0:15"},
  {"id": "handbag", "title": "By the door", "type": "ads", "format": "Concept", "img": "handbag", "desc": "A burgundy shoulder bag holds gloves and lip balm for the day.", "duration": "0:16"},
  { id:'rotina', title:'Skincare routine', type:'beleza', format:'Demo', img:'pele', desc:'Megalina shows the texture of Flora moisturizer and applies it to her face.' },
  {"id": "pour", "title": "The first pour", "type": "asmr", "format": "No talking", "img": "pour", "desc": "Coffee pours into a white cup by a city window.", "duration": "0:04"},
  { id:'estilo', title:'Outfit of the day', type:'moda', format:'Styling', img:'look', desc:'A brown blazer with jeans, a leather bag and sunglasses.' },
  {"id": "gloves", "title": "Winter gloves", "type": "asmr", "format": "No talking", "img": "gloves", "desc": "A pair of gloves goes into a leather bag. The clasp snaps shut.", "duration": "0:06"},
  { id:'pausa', title:'Coffee break', type:'lifestyle', format:'Minivlog', img:'cafe', desc:'A sunny café table and Megalina enjoying an iced coffee outside.' },
  {"id": "reset", "title": "Phone reset", "type": "asmr", "format": "No talking", "img": "reset", "desc": "A phone comes out of its box, gets a wipe and a case.", "duration": "0:10"},
  { id:'aroma', title:'Before heading out', type:'beleza', format:'Perfume', img:'perfume', desc:'Megalina shows the Ambre bottle and sprays the fragrance on her neck.' },
  { id:'detalhes', title:'My favorite pair', type:'moda', format:'Accessories', img:'joias', desc:'Gold hoop earrings paired with a blazer.' },
  { id:'diario', title:'A slow morning', type:'lifestyle', format:'Minivlog', img:'manha', desc:'A notebook on the bed, a moment at the mirror and a walk to the café.' }
]
const runwayFilm={id:'desfile/completo',title:'Megalina Fox',format:'ASMR · UGC',desc:'Coffee, skincare and everyday rituals.'}
const showreel = { id:'showreel', title:'Megalina Fox', format:'Showreel', img:'retrato', desc:'Highlights from my beauty, fashion and lifestyle shoots, featuring skincare, a blazer outfit, coffee and fragrance.' }
const label = {ads:'Ads', asmr:'ASMR', todos:'All', beleza:'Beauty', moda:'Fashion', lifestyle:'Lifestyle'}
let lenis
function smoothSetup(){
  lenis?.destroy()
  lenis = undefined
  if(!reduced.matches && window.Lenis){
    lenis = new Lenis({autoRaf:true,lerp:.135,smoothWheel:true,anchors:false})
  }
}
smoothSetup()
reduced.addEventListener('change',smoothSetup)
const menu = $('.menu')
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'Close menu':'Open menu')
  $('nav').classList.toggle('expanded',open)
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{ if(!e.target.closest('.menu')) toggleMenu(false) })
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('nav').classList.contains('expanded')){toggleMenu(false);menu.focus()}
})
const links = $$('nav a')
const sections=links.map(a=>$(a.hash))
const header=$('header')
let activeSection=''
function indicateSection(){
  const top = header.offsetHeight + Math.min(innerHeight*.3,210)
  const section=sections.findLast(s=>s.getBoundingClientRect().top<=top) || sections[0]
  if(section.id===activeSection)return
  activeSection=section.id
  links.forEach(a=>a.hash==='#'+activeSection ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
}
window.addEventListener('scroll',indicateSection,{passive:true})
indicateSection()
for(const link of $$('a[href^="#"]')){
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
    event.preventDefault()
    const dest=$(link.hash)
    const scrollTop=Math.max(0,window.scrollY+dest.getBoundingClientRect().top-header.offsetHeight)
    if(location.hash!==link.hash)history.pushState(null,'',link.hash)
    keepSection()
    if(lenis)lenis.scrollTo(scrollTop,{duration:.9})
    else window.scrollTo({top:scrollTop,behavior:'instant'})
    dest.setAttribute('tabindex','-1')
    dest.focus({preventScroll:true})
  })
}

// Ensaio de capa
const frames=$$('.portrait'), thumbs=$$('.picker button')
let cover=0, startX=null, started=performance.now()
function showFrame(index){
  if(index===cover)return
  cover=(index+frames.length)%frames.length
  frames.forEach((frame,i)=>{
    const selected=i===cover
    frame.setAttribute('aria-hidden',String(!selected))
    thumbs[i].setAttribute('aria-pressed',String(selected))
    frame.classList.toggle('current',selected)
    if(window.gsap && !reduced.matches){
      gsap.to(frame,{opacity:selected?1:0,scale:selected?1:1.04,duration:.52,ease:'power2.out',overwrite:true})
    }else frame.removeAttribute('style')
  })
  started=performance.now()
}
thumbs.forEach((btn,i)=>{
  btn.onclick=()=>showFrame(i)
  btn.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    showFrame(i+(e.key==='ArrowRight'?1:-1))
    thumbs[cover].focus()
  }
})
const scene=$('.scene')
scene.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||e.button!==0)return
  startX=e.clientX
  scene.setPointerCapture(e.pointerId)
})
scene.addEventListener('pointercancel',()=>startX=null)
scene.addEventListener('pointerup',e=>{
  if(startX!==null && Math.abs(e.clientX-startX)>45)showFrame(cover+(startX>e.clientX?1:-1))
  startX=null
})
const clock=$('.timecode')
const pad=n=>String(n).padStart(2,'0')
function filmClock(){
  const seconds=reduced.matches?0:Math.min(4,Math.floor((performance.now()-started)/1000))
  clock.textContent='00:00:'+pad(seconds)
}
setInterval(filmClock,1000)
if(window.gsap && !reduced.matches){
  gsap.from('.intro-content > *',{opacity:0,y:15,duration:.66,ease:'power3.out',stagger:.07,clearProps:'transform,opacity'})
  gsap.from('.viewfinder',{opacity:0,duration:.8,delay:.28,clearProps:'opacity'})
}

// Portfolio
const track=$('.track'), prev=$('.prev'), next=$('.next')
const filters=$$('.filters button')
let displayed=projects
function trackButtons(){
  prev.disabled=track.scrollLeft<2
  next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2
}
function render(type='todos',animate=false){
  if(!Object.hasOwn(label,type))type='todos'
  displayed=projects.filter(p=>type==='todos'||p.type===type)
  filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===type)))
  track.innerHTML=displayed.map(p=>`<button class="project" data-reel="${p.id}" aria-label="Watch ${p.title}, ${label[p.type]}">
    <img width="504" height="758" loading="lazy" src="assets/${p.img}.webp" alt="" draggable="false">
    <span class="small-play"><svg aria-hidden="true"><use href="#play"/></svg></span>
    <span class="duration">${p.duration||'0:08'}</span>
    <span class="caption">${p.title}<small>${label[p.type]} · ${p.format}</small></span></button>`).join('')
  track.scrollLeft=0
  trackButtons()
  $('#galleryStatus').textContent=displayed.length+' videos in '+label[type]
  if(animate&&window.gsap&&!reduced.matches)gsap.from(track.children,{opacity:.2,y:12,duration:.4,stagger:.04,ease:'power2.out',clearProps:'opacity,transform'})
}
function fromURL(){render(new URL(location.href).searchParams.get('categoria')||'todos')}
fromURL()
window.addEventListener('popstate',fromURL)
filters.forEach(btn=>btn.onclick=()=>{
  const type=btn.dataset.filter
  if(btn.getAttribute('aria-pressed')==='true')return
  const url=new URL(location.href)
  if(type==='todos')url.searchParams.delete('categoria')
  else url.searchParams.set('categoria',type)
  url.hash='portfolio'
  history.replaceState(null,'',url)
  keepSection()
  render(type,true)
})
function moveTrack(sign){
  if(track.children.length<2)return
  const step = track.children[1].offsetLeft-track.children[0].offsetLeft
  track.scrollBy({left:step*sign,behavior:reduced.matches?'instant':'smooth'})
}
prev.onclick=()=>moveTrack(-1)
next.onclick=()=>moveTrack(1)
track.addEventListener('scroll',trackButtons,{passive:true})
new ResizeObserver(trackButtons).observe(track)
let drag=null, ignoreClick=false
track.addEventListener('pointerdown',ev=>{
  ignoreClick=false
  if(ev.pointerType!=='mouse'||ev.button!==0)return
  drag={x:ev.clientX,scroll:track.scrollLeft}
})
track.addEventListener('pointermove',ev=>{
  if(!drag||ev.buttons!==1)return
  const distance=ev.clientX-drag.x
  if(!ignoreClick&&Math.abs(distance)<5)return
  ignoreClick=true
  track.setPointerCapture(ev.pointerId)
  track.classList.add('dragging')
  track.scrollLeft=drag.scroll-distance
})
function endDrag(){drag=null;track.classList.remove('dragging')}
window.addEventListener('pointerup',endDrag)
window.addEventListener('pointercancel',endDrag)

// Diálogos
const player=$('#player'), video=$('#player video'), brief=$('#brief')
function openDialog(dialog){
  lenis?.stop()
  dialog.showModal()
  if(window.gsap&&!reduced.matches)gsap.fromTo(dialog,{opacity:.45,y:12},{opacity:1,y:0,duration:.25,ease:'power2.out',clearProps:'transform,opacity'})
}
for (const modal of $$('dialog')){
  modal.addEventListener('click',e=>{
    if(e.target.closest('[data-close]'))return modal.close()
    if(e.target!==modal)return
    const box=modal.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close()
  })
  modal.addEventListener('close',()=>lenis?.start())
}
let playlist, current
function playAt(i){
  current=(i+playlist.length)%playlist.length
  const item=playlist[current]
  $('#playing').textContent=item.title
  const full=item===runwayFilm
  player.classList.toggle('runway-film',full)
  $('#clipCategory').textContent=full?item.format:item.format+' · '+(current+1)+' / '+playlist.length
  $('#description').textContent=full||item.type==='asmr'?item.desc:item.desc+' Photo montage with instrumental music and no dialogue.'
  video.poster=full?'assets/desfile/1.jpg':'assets/'+item.img+'.webp'
  video.src=(full||item.type==='asmr'?'assets/':'assets/en/')+item.id+'.mp4'
  video.play().catch(()=>{})
}
document.addEventListener('click',e=>{
  const opener=e.target.closest('[data-reel]')
  if(!opener)return
  if(opener.closest('.track')&&ignoreClick&&e.detail){ignoreClick=false;return}
  const id=opener.dataset.reel
  playlist=id===runwayFilm.id?[runwayFilm]:id==='showreel'?[showreel,...projects]:displayed
  openDialog(player)
  playAt(playlist.findIndex(p=>p.id===id))
})
$('#earlier').onclick=()=>playAt(current-1)
$('#later').onclick=()=>playAt(current+1)
player.onkeydown=e=>{
  if(e.target===video||playlist.length===1)return
  if(e.key==='ArrowLeft')playAt(current-1)
  if(e.key==='ArrowRight')playAt(current+1)
}
player.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}

$$('[data-brief]').forEach(btn=>btn.onclick=()=>{
  toggleMenu(false)
  openDialog(brief)
  brief.scrollTop=0
})

function openBriefURL(){
  if(location.hash==='#brief'&&!brief.open){
    if(player.open)player.close()
    toggleMenu(false)
    openDialog(brief)
    brief.scrollTop=0
  }
}
brief.addEventListener('close',()=>{
  if(location.hash==='#brief')history.replaceState(null,'',location.pathname+location.search)
  keepSection()
})
window.addEventListener('hashchange',openBriefURL)
openBriefURL()
const form=$('#request'), statusText=$('#request [role=status]'), send=$('#request button')
for(const el of [form.elements.marca,form.elements.projeto]){
  el.addEventListener('input',()=>el.setCustomValidity(!el.value.trim()?'Please fill out this field.':''))
}
form.addEventListener('input',()=>{if(!send.disabled)statusText.textContent=''})
async function notifyInbox(body){
  const sendCopy=()=>fetch('https://formsubmit.co/ajax/35327cf546b88273f66ae6ca7cc24f75',{method:'POST',keepalive:true,
    headers:{Accept:'application/json','Content-Type':'application/json'},body})
  const response=await sendCopy()
  // Only retry an explicit temporary rejection, never an ambiguous timeout.
  if(response.status!==429&&response.status!==503)return
  const hint=response.headers?.get('Retry-After')
  const delay=hint ? (/^\d+$/.test(hint)?Number(hint)*1000:Date.parse(hint)-Date.now()) : 10000
  if(!Number.isFinite(delay)||delay>120000)return
  await new Promise(resolve=>setTimeout(resolve,Math.max(3000,delay)))
  await sendCopy()
}
form.addEventListener('submit',async e=>{
  e.preventDefault()
  if(send.disabled||!form.reportValidity())return
  const data=Object.fromEntries(new FormData(form))
  const body=JSON.stringify({...window.mfCampaign,name:data.marca.trim(),email:data.contato.trim(),service:data.servico,message:data.projeto.trim(),
    _subject:'Megalina Fox | UGC',_template:'table',_honeypot:data.website,_captcha:'false',_url:location.origin+'/'})
  send.disabled=true
  statusText.textContent='Sending…'
  const controls=[...form.elements].filter(el=>el!==send)
  controls.forEach(el=>el.disabled=true)
  try{
    const response=await fetch('/api/contact',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body})
    const result=await response.json()
    if(!response.ok||!result.ok)throw Error()
    // Never block a confirmed private receipt on a third-party email.
    if(result.browserRelay)notifyInbox(body).catch(()=>{})
    form.reset()
    statusText.textContent='Message received. Thank you!'
  }catch{
    statusText.textContent='Could not confirm delivery. Try again or contact me on Instagram.'
  }finally{
    controls.forEach(el=>el.disabled=false)
    send.disabled=false
  }
})
const languageLink=$('.language')
function keepSection(){languageLink.hash=location.hash;languageLink.search=location.search}
keepSection()
window.addEventListener('hashchange',keepSection)
window.addEventListener('popstate',keepSection)
languageLink.addEventListener('click',keepSection)
