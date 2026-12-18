"use strict"
const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const english=document.documentElement.lang==='en'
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
  menu.setAttribute('aria-label',open?(english?'Close menu':'Fechar menu'):(english?'Open menu':'Abrir menu'))
  $('nav').classList.toggle('expanded',open)
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{ if(!e.target.closest('.menu')) toggleMenu(false) })
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('nav').classList.contains('expanded')){toggleMenu(false);menu.focus()}
})
const links = $$('nav a')
const sections=links.map(a=>document.getElementById(a.dataset.section))
const header=$('header')
let activeSection=''
function indicateSection(){
  const top = header.offsetHeight + Math.min(innerHeight*.3,210)
  const section=sections.findLast(s=>s.getBoundingClientRect().top<=top) || sections[0]
  if(section.id===activeSection)return
  activeSection=section.id
  if(!location.hash)siteRoutes.language(activeSection)
  links.forEach(a=>a.dataset.section===activeSection ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
}
window.addEventListener('scroll',indicateSection,{passive:true})
indicateSection()
function scrollSection(id,animate){
  const dest=document.getElementById(id)
  const top=id==='inicio'?0:Math.max(0,window.scrollY+dest.getBoundingClientRect().top-header.offsetHeight)
  lenis?.resize()
  if(lenis)lenis.scrollTo(top,{duration:.72,immediate:!animate})
  else window.scrollTo({top,behavior:'instant'})
  if(animate){
    dest.setAttribute('tabindex','-1')
    dest.focus({preventScroll:true})
  }
}

// Ensaio de capa
const frames=$$('.portrait'), thumbs=$$('.picker button')
let cover=0, startX=null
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
  $('.timecode').textContent='0'+(cover+1)+' / 03'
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
  track.innerHTML=displayed.map(p=>`<button class="project" data-reel="${p.id}" aria-label="${english?'Watch':'Assistir'} ${p.title}, ${label[p.type]}">
    <img width="504" height="758" loading="lazy" src="/assets/${p.img}.webp" alt="" draggable="false">
    <span class="small-play"><svg aria-hidden="true"><use href="#play"/></svg></span>
    <span class="duration">${p.duration||'0:08'}</span>
    <span class="caption">${p.title}<small>${label[p.type]} · ${p.format}</small></span></button>`).join('')
  track.scrollLeft=0
  trackButtons()
  $('#galleryStatus').textContent=displayed.length+(english?' videos in ':' vídeos na categoria ')+label[type]
  if(animate&&window.gsap&&!reduced.matches)gsap.from(track.children,{opacity:.2,y:12,duration:.4,stagger:.04,ease:'power2.out',clearProps:'opacity,transform'})
}
function fromURL(){render(siteRoutes.category())}
fromURL()
window.addEventListener('popstate',fromURL)
filters.forEach(btn=>btn.onclick=()=>{
  const type=btn.dataset.filter
  if(btn.getAttribute('aria-pressed')==='true')return
  siteRoutes.filter(type)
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
  if(dialog===brief&&!send.disabled){
    form.classList.remove('sent')
    form.querySelector('.received').hidden=true
    statusText.textContent=''
    delete statusText.dataset.state
  }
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
  modal.addEventListener('close',()=>{if(!$('dialog[open]'))lenis?.start()})
}
let playlist, current
function playAt(i){
  current=(i+playlist.length)%playlist.length
  const item=playlist[current]
  $('#playing').textContent=item.title
  const full=item===runwayFilm
  player.classList.toggle('runway-film',full)
  $('#clipCategory').textContent=full?item.format:item.format+' · '+(current+1)+' / '+playlist.length
  $('#description').textContent=item.desc
  video.poster=full?'/assets/desfile/1.jpg':'/assets/'+item.img+'.webp'
  video.src=(!english||full||item.type==='asmr'?'/assets/':'/assets/en/')+item.id+'.mp4'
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
  siteRoutes.language()
})
window.addEventListener('hashchange',openBriefURL)
const form=$('#request'), statusText=$('#request [role=status]'), send=$('#request button')
for(const el of [form.elements.marca,form.elements.projeto]){
  el.addEventListener('input',()=>el.setCustomValidity(!el.value.trim()?(english?'Please fill out this field.':'Preencha este campo.'):''))
}
form.addEventListener('input',()=>{if(!send.disabled)statusText.textContent=''})
form.addEventListener('submit',async e=>{
  e.preventDefault()
  if(send.disabled||!form.reportValidity())return
  const data=Object.fromEntries(new FormData(form))
  const body=JSON.stringify({...window.mfCampaign,language:document.documentElement.lang,name:data.marca.trim(),email:data.contato.trim(),service:data.servico,message:data.projeto.trim(),
    _honeypot:data.website})
  delete statusText.dataset.state
  send.disabled=true
  statusText.textContent=english?'Sending…':'Enviando…'
  const controls=[...form.elements].filter(el=>el!==send)
  controls.forEach(el=>el.disabled=true)
  try{
    const response=await fetch('/api/contact',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body})
    const result=await response.json()
    if(!response.ok||!result.ok)throw Error()
    form.reset()
    statusText.textContent=english?'Message received. Thank you!':'Mensagem recebida. Obrigada!'
    statusText.dataset.state='ok'
    form.classList.add('sent')
    form.querySelector('.received').hidden=false
    brief.scrollTop=0
  }catch{
    statusText.textContent=english?'Could not confirm delivery. Try again or contact me on Instagram.':'Não foi possível confirmar o envio. Tente novamente ou fale comigo pelo Instagram.'
    statusText.dataset.state='error'
  }finally{
    controls.forEach(el=>el.disabled=false)
    send.disabled=false
    if(brief.open){
      statusText.focus({preventScroll:true})
      statusText.scrollIntoView?.({block:'nearest'})
    }
  }
})
siteRoutes.init(scrollSection)
openBriefURL()
