"use strict"
const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const projects = [
  { id:'rotina', title:'Rotina de pele', type:'beleza', format:'Demonstração', img:'pele', desc:'Megalina apresenta o hidratante Flora, mostra a textura e aplica o creme no rosto.' },
  { id:'estilo', title:'Look do dia', type:'moda', format:'Styling', img:'look', desc:'Blazer marrom com jeans, detalhes da bolsa de couro e óculos escuros.' },
  { id:'pausa', title:'Pausa pro café', type:'lifestyle', format:'Minivlog', img:'cafe', desc:'Uma mesa de café ao sol e Megalina tomando um café gelado na rua.' },
  { id:'aroma', title:'Antes de sair', type:'beleza', format:'Perfume', img:'perfume', desc:'Megalina mostra o frasco de perfume Ambre e borrifa a fragrância no pescoço.' },
  { id:'detalhes', title:'Meu par favorito', type:'moda', format:'Acessórios', img:'joias', desc:'Detalhes de brincos de argola dourados e de um look com blazer.' },
  { id:'diario', title:'Manhã sem pressa', type:'lifestyle', format:'Minivlog', img:'manha', desc:'Um caderno na cama, uma pausa no espelho e a saída para o café.' }
]
const showreel = { id:'showreel', title:'Megalina Fox', format:'Showreel', img:'retrato', desc:'Seleção de fotos de beleza, moda e lifestyle. Megalina apresenta o hidratante, monta o look de blazer, toma café e experimenta um perfume.' }
const label = {todos:'Todos', beleza:'Beleza', moda:'Moda', lifestyle:'Lifestyle'}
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
  menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')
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

// Portfólio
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
  track.innerHTML=displayed.map(p=>`<button class="project" data-reel="${p.id}" aria-label="Assistir a ${p.title}, ${label[p.type]}">
    <img width="504" height="758" loading="lazy" src="assets/${p.img}.webp" alt="" draggable="false">
    <span class="small-play"><svg aria-hidden="true"><use href="#play"/></svg></span>
    <span class="duration">0:08</span>
    <span class="caption">${p.title}<small>${label[p.type]} · ${p.format}</small></span></button>`).join('')
  track.scrollLeft=0
  trackButtons()
  $('#galleryStatus').textContent=displayed.length+' vídeos na categoria '+label[type]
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
  render(type,true)
})
function moveTrack(sign){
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
const player=$('#player'), video=$('video'), brief=$('#brief')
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
  $('#clipCategory').textContent=item.format+' · '+(current+1)+' / '+playlist.length
  $('#description').textContent=item.desc+' Montagem de fotos com trilha instrumental, sem falas.'
  video.poster='assets/'+item.img+'.webp'
  video.src='assets/'+item.id+'.mp4'
  video.play().catch(()=>{})
}
document.addEventListener('click',e=>{
  const opener=e.target.closest('[data-reel]')
  if(!opener)return
  if(opener.closest('.track')&&ignoreClick&&e.detail){ignoreClick=false;return}
  const id=opener.dataset.reel
  playlist=id==='showreel'?[showreel,...projects]:displayed
  openDialog(player)
  playAt(playlist.findIndex(p=>p.id===id))
})
$('#earlier').onclick=()=>playAt(current-1)
$('#later').onclick=()=>playAt(current+1)
player.onkeydown=e=>{
  if(e.target===video)return
  if(e.key==='ArrowLeft')playAt(current-1)
  if(e.key==='ArrowRight')playAt(current+1)
}
player.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}

// A mensagem só é aberta no cliente de e-mail após o clique do visitante.
const form=$('#request'), ready=$('#ready'), result=$('#ready textarea'), feedback=$('.copy-status')
$$('[data-brief]').forEach(btn=>btn.onclick=()=>{
  toggleMenu(false)
  openDialog(brief)
  brief.scrollTop=0
})
form.addEventListener('submit',e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(form))
  const marca=data.marca.trim()
  const subject='Parceria com Megalina Fox — '+marca
  result.value=['Olá, Megalina!', '', 'Proposta de parceria de '+marca, 'Contato: '+data.contato.trim(), 'Serviço: '+data.servico, '', data.projeto.trim()].join('\n')
  const mailto=$('#request .fox-email').getAttribute('href')
  $('#compose').href=mailto+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(result.value)
  form.hidden=true
  ready.hidden=false
  feedback.textContent=''
  brief.scrollTop=0
  $('#compose').focus({preventScroll:true})
})
for(const el of [form.elements.marca,form.elements.projeto]){
  el.addEventListener('input',()=>el.setCustomValidity(!el.value.trim()?'Preencha este campo.':''))
}
$('#change').onclick=()=>{
  ready.hidden=true
  form.hidden=false
  form.elements.marca.focus()
}
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(result.value)
    feedback.textContent='Briefing copiado.'
  }catch{
    result.focus();result.select()
    feedback.textContent='O texto está selecionado. Use a opção Copiar do seu dispositivo.'
  }
}
$('#download').onclick=()=>{
  const file=URL.createObjectURL(new Blob([result.value],{type:'text/plain;charset=utf-8'}))
  const link=document.createElement('a')
  link.download='briefing-megalina-fox.txt'
  link.href=file
  link.click()
  setTimeout(()=>URL.revokeObjectURL(file),2000)
}
