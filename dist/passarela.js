'use strict'
;(()=>{
  const root=document.querySelector('.runway'),pin=root.querySelector('.runway-pin'),v=root.querySelector('video')
  const cues=[0,40,87,127,204,260,363,442]
  function step(){
    const distance=Math.max(1,root.offsetHeight-pin.offsetHeight)
    return Math.max(0,Math.min(7,Math.round((document.querySelector('header').offsetHeight-root.getBoundingClientRect().top)*7/distance)))
  }
  let last=0
  function sync(){
    if(v.readyState>=1&&last>0)v.currentTime=cues[last]/24
  }
  v.addEventListener('loadedmetadata',sync)
  window.addEventListener('scroll',()=>{
    if(root.offsetHeight<=pin.offsetHeight||root.getBoundingClientRect().bottom<0)return
    const now=step()
    if(now===last)return
    last=now
    if(v.readyState>=1)v.currentTime=cues[now]/24
  },{passive:true})
})()
