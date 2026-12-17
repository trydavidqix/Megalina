"use strict"
;(() => {
  const looks = [
    ['Tricô manteiga',['Cardigã de mohair','Amarelo-manteiga'],['Saia de cetim','Marfim'],['Slingback de couro','Chocolate']],
    ['Verde oliva',['Jaqueta com cinto','Verde-oliva'],['Calça de alfaiataria','Café'],['Mocassim de couro','Café']],
    ['Canela plissada',['Blusa de gola alta','Preto'],['Saia midi plissada','Canela'],['Bota de cano alto','Caramelo']],
    ['Areia e vinho',['Trench coat','Areia'],['Calça reta','Off-white'],['Sapato Mary Jane','Vinho']],
    ['Vermelho cereja',['Suéter amplo','Vermelho-cereja'],['Jeans reto','Índigo'],['Sapatilha com laço','Preto']],
    ['Jeans sobre jeans',['Camisa jeans','Azul médio'],['Jeans wide leg','Azul médio'],['Tênis de couro','Branco']],
    ['Azul de inverno',['Cardigã decote V','Azul-gelo'],['Pantalona com pregas','Marfim'],['Mule de salto','Camelo']],
    ['Cetim à noite',['Jaqueta biker','Preto'],['Vestido de cetim','Bordô'],['Bota de salto','Preto']]
  ]
  const count=looks.length
  const root=$('#inicio'), panel=$('.runway-pin')
  const path=(look,item='megalina')=>'assets/passarela/'+(look+1)+'-'+item+'.webp'
  const wrap=i=>(i+count)%count
  const num=i=>String(i+1).padStart(2,'0')
  const label=i=>'Look '+num(i)+', '+looks[i][0]
  const svg=key=>'<svg aria-hidden="true"><use href="#'+key+'"/></svg>'
  const img=(i,j)=>'<img src="'+path(i,j)+'" width="460" height="640" draggable="false" alt="">'
  const ids = looks.flatMap((_,i)=>[0,1,2].map(j=>i+'-'+j))
  const itemName=id=>{
    const [look,piece]=id.split('-').map(Number)
    const [name,color]=looks[look][piece+1]
    return {look,piece,name,color}
  }
  let active=-1, motion, pending=false, geometry
  const favKey='megalina-fox:salvos:v1'
  const chosen=new Set()
  try {
    for(const id of JSON.parse(localStorage.getItem(favKey)||'[]')){
      if(ids.includes(id))chosen.add(id)
    }
  } catch { /* A seleção também funciona sem acesso ao armazenamento. */ }

  const shots=[$('.outfit')]
  const followers=[],steps=[],buttons=[]
  const preload=[]
  looks.forEach((look,i)=>{
    const alt='Megalina com '+look.slice(1).map(([name,color])=>name.toLowerCase()+' '+color.toLowerCase()).join(', ')
    if(i>0){
      const shot=new Image(490,1518)
      shot.className='outfit'
      shot.src=path(i)
      shot.draggable=false
      shot.setAttribute('aria-hidden','true')
      $('.costumes').append(shot)
      shots.push(shot)
    }
    shots[i].alt=alt
    const follower=document.createElement('button')
    follower.className='follower'
    follower.tabIndex=-1
    follower.setAttribute('aria-label','Ver '+label(i))
    follower.innerHTML=img(i)
    follower.addEventListener('click',()=>go(i))
    $('.lineup').append(follower)
    followers.push(follower)
    const step=document.createElement('button')
    step.setAttribute('aria-label','Ir para '+label(i))
    step.addEventListener('click',()=>go(i))
    $('.look-progress').append(step)
    steps.push(step)
    for(let j=0;j<3;j++){
      const part=new Image()
      part.src=path(i,j)
      preload.push(part)
    }
  })
  for(let j=0;j<3;j++){
    const row=document.createElement('div')
    row.className='garment'
    row.innerHTML='<button class="garment-info"><span class="packshot">'+img(0,j)+'</span><span class="garment-meta"><span><strong></strong><small></small></span>'+svg('plus')+'</span></button><button class="favorite">'+svg('heart')+'</button>'
    const info=row.querySelector('.garment-info')
    const fav=row.querySelector('.favorite')
    info.addEventListener('click',()=>showPiece(active+'-'+j))
    fav.addEventListener('click',()=>toggleSaved(active+'-'+j))
    buttons.push({row,info,fav,photo:row.querySelector('img')})
    $('.items').append(row)
  }

  function updateSaved(){
    buttons.forEach(({fav},j)=>{
      const id=active+'-'+j, saved=chosen.has(id)
      fav.setAttribute('aria-pressed',String(saved))
      fav.setAttribute('aria-label',(saved?'Remover dos salvos, ':'Salvar peça, ')+itemName(id).name)
    })
    $('#saved-num').textContent='('+chosen.size+')'
    $('#saved-open').setAttribute('aria-label','Peças salvas, '+chosen.size)
    $('#saved-open').classList.toggle('has-items',chosen.size>0)
  }
  function toggleSaved(id){
    if(chosen.has(id))chosen.delete(id)
    else chosen.add(id)
    try{localStorage.setItem(favKey,JSON.stringify([...chosen]))}catch{}
    updateSaved()
  }
  function change(index,animate=true){
    if(active===index)return
    const prev=active
    active=index
    const direction=prev<index?1:-1
    const moving=animate && prev!==-1 && !reduced.matches && window.gsap
    if(motion){
      motion.kill()
      gsap.set([...shots,...buttons.map(({info})=>info),$('#look-name')],{clearProps:'transform,opacity,clipPath,zIndex'})
    }
    shots.forEach((shot,i)=>{
      shot.classList.toggle('visible',index===i)
      shot.classList.remove('changing')
      shot.setAttribute('aria-hidden',String(index!==i))
      const depth=wrap(i-index)
      followers[i].dataset.depth=depth
      followers[i].setAttribute('aria-hidden',String(depth===0||depth>5))
      if(index===i)steps[i].setAttribute('aria-current','step')
      else steps[i].removeAttribute('aria-current')
    })
    buttons.forEach(({row,info,photo},j)=>{
      const [name,color]=looks[index][j+1]
      photo.src=path(index,j)
      row.querySelector('strong').textContent=name
      row.querySelector('small').textContent=color
      info.setAttribute('aria-label','Detalhes de '+name+', '+color)
    })
    $('#look-name').textContent=looks[index][0]
    $('#look-id').textContent=num(index)
    $('#look-desc').textContent='Look '+num(index)+' de '+count+'. '+shots[index].alt+'.'
    const hint=$('.scroll-hint')
    hint.querySelector('span').textContent=index===count-1?'Role para continuar':'Role para trocar o look'
    hint.setAttribute('aria-label',index===count-1?'Ver apresentação da Megalina':'Avançar para o próximo look')
    updateSaved()
    if(moving){
      // Uma única fronteira entre as fotos mantém os contornos das duas roupas separados.
      const current=shots[index], old=shots[prev]
      old.classList.add('changing')
      const wipe={p:0}
      const paint=()=>{
        const pc=wipe.p*100
        const a='inset(0 0 '+(100-pc)+'% 0)',b='inset('+pc+'% 0 0 0)'
        current.style.clipPath=direction===1?a:'inset('+(100-pc)+'% 0 0 0)'
        old.style.clipPath=direction===1?b:'inset(0 0 '+pc+'% 0)'
      }
      paint()
      motion=gsap.timeline({onComplete:()=>{
        old.classList.remove('changing')
        current.style.clipPath=old.style.clipPath=''
        motion=null
      }})
      motion.to(wipe,{p:1,duration:.52,ease:'power2.inOut',onUpdate:paint},0)
      motion.fromTo(buttons.map(({info})=>info),{opacity:0,yPercent:direction*24},{opacity:1,yPercent:0,duration:.41,stagger:.044,ease:'power2.out',clearProps:'transform,opacity'},0)
      motion.fromTo('#look-name',{opacity:0,y:direction*8},{opacity:1,y:0,duration:.37,clearProps:'transform,opacity'},.04)
    }
  }

  // A altura da seção define o percurso. Nenhum evento de roda ou toque é bloqueado.
  function measure(){
    geometry={top:root.getBoundingClientRect().top+window.scrollY-header.offsetHeight,
      distance:Math.max(1,root.offsetHeight-panel.offsetHeight)}
    sync()
  }
  function sync(){
    pending=false
    const progress=Math.min(1,Math.max(0,(window.scrollY-geometry.top)/geometry.distance))
    const index=Math.round(progress*(count-1))
    change(index,Math.abs(index-active)===1)
  }
  function go(i){
    const target=wrap(i)
    const y=geometry.top+geometry.distance*target/(count-1)
    if(lenis)lenis.scrollTo(y,{immediate:true,force:true})
    else window.scrollTo({top:y,behavior:'instant'})
    change(target)
  }
  measure()
  window.addEventListener('scroll',()=>{
    if(!pending){pending=true;requestAnimationFrame(sync)}
  },{passive:true})
  const observer=new ResizeObserver(measure)
  observer.observe(root)
  observer.observe(panel)
  window.addEventListener('resize',measure,{passive:true})
  window.addEventListener('pageshow',measure)
  $('#look-prev').onclick=()=>go(active-1)
  $('#look-next').onclick=()=>go(active+1)
  $('.scroll-hint').onclick=()=>{
    if(active!==count-1)go(active+1)
    else {
      const target=$('#criadora').getBoundingClientRect().top+scrollY-header.offsetHeight
      if(lenis)lenis.scrollTo(target)
      else window.scrollTo({top:target,behavior:'instant'})
    }
  }
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    go(active+(e.key==='ArrowRight'?1:-1))
    if(e.target.closest('.look-progress'))steps[active].focus({preventScroll:true})
  })
  // Detalhes e seleção de peças
  const savedDlg=$('#saved'),pieceDlg=$('#piece')
  function showPiece(id){
    const {look,piece,name,color}=itemName(id)
    $('#piece-code').textContent='Look '+num(look)+' · '+looks[look][0]
    $('#piece-name').textContent=name
    $('#piece-color').textContent=color
    $('.product-view').innerHTML=img(look,piece)
    const save=$('#piece-save')
    function state(){
      save.setAttribute('aria-pressed',String(chosen.has(id)))
      save.querySelector('span').textContent=chosen.has(id)?'Remover dos salvos':'Salvar peça'
    }
    state()
    save.onclick=()=>{toggleSaved(id);state()}
    openDialog(pieceDlg)
  }
  function renderSaved(){
    $('#saved-list').replaceChildren()
    $('#use-saved').hidden=!chosen.size
    $('#saved-note').textContent=chosen.size?'Selecione uma peça para voltar ao look.':'Toque no coração ao lado de uma peça para guardar suas favoritas aqui.'
    for(const id of chosen){
      const {look,piece,name,color}=itemName(id)
      const row=document.createElement('div')
      row.className='saved-row'
      row.innerHTML='<button class="saved-link">'+img(look,piece)+'<span class="saved-text"><strong>'+name+'</strong><small>Look '+num(look)+' · '+color+'</small></span></button><button class="round" aria-label="Remover '+name+'">'+svg('close')+'</button>'
      row.querySelector('.saved-link').onclick=()=>{
        savedDlg.addEventListener('close',()=>go(look),{once:true})
        savedDlg.close()
      }
      row.querySelector('.round').onclick=()=>{
        toggleSaved(id)
        renderSaved()
        ;(savedDlg.querySelector('.saved-link')||savedDlg.querySelector('[data-close]')).focus()
      }
      $('#saved-list').append(row)
    }
  }
  $('#saved-open').onclick=()=>{
    renderSaved()
    openDialog(savedDlg)
  }
  $('#use-saved').onclick=()=>{
    const field=form.elements.projeto
    const text=[...chosen].map(id=>{
      const {look,name,color}=itemName(id)
      return 'Look '+num(look)+' · '+name+' ('+color+')'
    }).filter(line=>!field.value.includes(line))
    const proposal=[field.value.trim(),...text].filter(Boolean).join('\n')
    if(proposal.length>field.maxLength){
      $('#saved-note').textContent='O briefing está cheio. Edite o texto ou reduza o número de peças.'
      return
    }
    field.value=proposal
    field.dispatchEvent(new Event('input',{bubbles:true}))
    form.hidden=false
    ready.hidden=true
    savedDlg.addEventListener('close',()=>$('.top-contact').click(),{once:true})
    savedDlg.close()
  }
})()
