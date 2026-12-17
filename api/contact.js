module.exports=async function contact(req,res){
  const done=code=>res.status(code).json({ok:code===200})
  if(req.method!=='POST')return done(405)
  if(req.headers.origin!=='https://'+req.headers.host)return done(403)
  if(!/^application\/json\b/i.test(req.headers['content-type']||''))return done(415)
  const data=req.body
  const to=process.env.CONTACT_TO?.trim()
  if(!to)return done(503)
  if(!data||data.website)return done(400)
  for(const [key,max] of Object.entries({marca:80,contato:160,servico:64,projeto:2000})){
    const value=data[key]
    if(typeof value!=='string'||!value.trim()||value.length>max||key!=='projeto'&&/[\r\n]/.test(value))return done(400)
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contato.trim()))return done(400)
  const origin='https://'+(process.env.VERCEL_PROJECT_PRODUCTION_URL||req.headers.host)
  try{
    const response=await fetch('https://formsubmit.co/ajax/'+to,{
      method:'POST',headers:{Accept:'application/json','Content-Type':'application/json',Origin:origin,Referer:origin+'/'},
      body:JSON.stringify({name:data.marca,email:data.contato.trim(),service:data.servico,message:data.projeto,_subject:'Megalina Fox | UGC',_template:'table',_url:origin+'/',_captcha:'false'}),
      signal:AbortSignal.timeout(45000)
    })
    console.info("Provider response",response.status,response.headers.get("content-type"))
    const result=await response.json()
    if(!response.ok||String(result.success)!=='true'||/activat|confirm your/i.test(result.message)){
      console.warn('Contact provider',response.status,/activat/i.test(result.message)?'activation':'rejected')
      return done(502)
    }
    return done(200)
  }catch(err){console.warn('Contact provider unavailable',err.name,err.cause?.code);return done(502)}
}

