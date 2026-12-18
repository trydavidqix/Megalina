'use strict'
;(()=>{
  const stage=document.querySelector('.stage'), video=stage.querySelector('video')
  const ctx=stage.querySelector('canvas').getContext('2d',{alpha:false})
  video.muted=true
  video.autoplay=true
  let visible=stage.getBoundingClientRect().bottom>=0, frame
  function tint(){
    if(!ctx||video.readyState<2)return
    if(!ctx.canvas.offsetWidth){frame=undefined;return}
    const h=video.videoHeight
    ctx.drawImage(video,4,0,9,h,0,0,32,144)
    ctx.drawImage(video,video.videoWidth-13,0,9,h,32,0,32,144)
    ctx.canvas.classList.add("painted")
    if(!video.paused)frame=video.requestVideoFrameCallback?.(tint)
  }
  video.addEventListener('playing',()=>{video.cancelVideoFrameCallback?.(frame);tint()})
  window.addEventListener('resize',()=>{if(frame==null&&!video.paused)tint()})
  function resume(){
    if(document.hidden||!visible||document.querySelector('dialog[open]'))video.pause()
    else video.play()?.catch(()=>{})
  }
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(stage)
  document.addEventListener('visibilitychange',resume)
  document.addEventListener('pointerdown',resume,{once:true})
  window.addEventListener('pageshow',resume)
  video.addEventListener('canplay',()=>{if(video.paused)resume()})
  const observer=new MutationObserver(resume)
  document.querySelectorAll('dialog').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['open']}))
  resume()
})()
