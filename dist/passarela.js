'use strict'
;(()=>{
  const root=document.querySelector('.runway'),pin=root.querySelector('.runway-pin'),v=root.querySelector('video')
  const cues=[0, 60, 126, 169, 254, 320, 399, 485]
  function step(){
    const distance=Math.max(1,root.offsetHeight-pin.offsetHeight)
    return Math.max(0,Math.min(7,Math.round((document.querySelector('header').offsetHeight-root.getBoundingClientRect().top)*7/distance)))
  }
  let last=step()
  window.addEventListener('scroll',()=>{
    const now=step()
    if(now===last)return
    last=now
    if(v.readyState>=1)v.currentTime=cues[now]/24
  },{passive:true})
})()
