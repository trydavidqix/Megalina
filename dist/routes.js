'use strict'
const siteRoutes = (() => {
  const paths = {inicio:'/',portfolio:'/portfolio',servicos:'/services',sobre:'/about'}
  const categories = {beleza:'beauty',moda:'fashion',ads:'ads',asmr:'asmr',lifestyle:'lifestyle'}
  const pt = document.documentElement.lang === 'pt-BR'
  const path = (id, portuguese=pt) => portuguese ? '/pt-br'+(id==='inicio'?'':paths[id]) : paths[id]
  function current(){
    return Object.keys(paths).find(id=>path(id)===location.pathname)||'inicio'
  }
  function normalize(){
    const url=new URL(location.href)
    const legacy=url.hash.slice(1)
    if(Object.hasOwn(paths,legacy)){
      url.pathname=path(legacy)
      url.hash=''
    }else url.pathname=path(current())
    if(url.searchParams.has('categoria')){
      const type=url.searchParams.get('categoria')
      url.searchParams.delete('categoria')
      if(Object.hasOwn(categories,type))url.searchParams.set('category',categories[type])
    }
    if(url.href!==location.href)history.replaceState(null,'',url)
  }
  function category(){
    const slug=new URL(location.href).searchParams.get('category')
    return Object.keys(categories).find(key=>categories[key]===slug)||'todos'
  }
  function language(id=current()){
    document.querySelector('.language').href=path(id,!pt)+location.search+location.hash
  }
  function filter(type){
    const url=new URL(location.href)
    url.pathname=path('portfolio')
    url.hash=''
    if(type==='todos')url.searchParams.delete('category')
    else url.searchParams.set('category',categories[type])
    history.replaceState(null,'',url)
    language()
  }
  function init(scroll){
    history.scrollRestoration='manual'
    for(const a of document.querySelectorAll('a[data-section]')){
      a.addEventListener('click',event=>{
        if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
        event.preventDefault()
        if(location.pathname!==a.pathname||location.hash)history.pushState(null,'',a.pathname+location.search)
        language()
        scroll(a.dataset.section,true)
      })
    }
    function restore(){
      normalize()
      language()
      if(!location.hash)scroll(current(),false)
    }
    language()
    window.addEventListener('popstate',restore)
    window.addEventListener('hashchange',restore)
    if(current()!=='inicio'&&!location.hash){
      const initial=location.href
      scroll(current(),false)
      document.fonts?.ready.then(()=>{if(location.href===initial)scroll(current(),false)})
    }
  }
  normalize()
  return {category,filter,init,language}
})()
