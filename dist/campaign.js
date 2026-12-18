'use strict'
;(()=>{
  const url = new URL(location.href)
  const sourceNames = ['instagram','tiktok','youtube','facebook','linktree','kit','direct']
  const media = ['social','organic','paid','referral','email']
  const campaigns = ['diary','beauty','home','tech','asmr','portfolio','outreach']
  let host = ''
  try { host = new URL(document.referrer).hostname } catch {}
  const referral = Object.entries({'instagram.com':'instagram','tiktok.com':'tiktok','youtube.com':'youtube','youtu.be':'youtube','facebook.com':'facebook','fb.com':'facebook','m.me':'facebook','linktr.ee':'linktree'})
    .find(([domain])=>host===domain || host.endsWith('.'+domain))?.[1]
  function tag(key,options,other){
    const value = (url.searchParams.get('utm_'+key)||'').toLowerCase()
    return options.includes(value)?value:other
  }
  const disabled = navigator.globalPrivacyControl===true || navigator.doNotTrack==='1'
  if(disabled)return
  const attribution = Object.freeze({
    source:tag('source',sourceNames,referral||'direct'),
    medium:tag('medium',media,referral?(referral==='linktree'?'referral':'social'):'unknown'),
    campaign:tag('campaign',campaigns,'none'),
    language:document.documentElement.lang==='en'?'en':'pt-BR'
  })
  window.mfCampaign = attribution
  const counted = new Set()
  function count(event){
    if(counted.has(event)||typeof fetch!=='function')return
    counted.add(event)
    fetch('/api/events',{method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'omit',referrerPolicy:'origin',keepalive:true,
      body:JSON.stringify({event,...attribution})}).catch(()=>{})
  }
  count('view')
  if(url.hash==='#brief')count('brief')
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-brief]'))count('brief')
    if(e.target.closest('.kit'))count('kit')
    if(e.target.closest('[data-reel]'))count('video')
    if(e.target.closest('.work-link'))count('portfolio')
  },true)
  window.addEventListener('hashchange',()=>{if(location.hash==='#brief')count('brief')})
})()
