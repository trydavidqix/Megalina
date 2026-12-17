const {put}=require('@vercel/blob')
const {waitUntil}=require('@vercel/functions')
const endpoint='https://formsubmit.co/ajax/35327cf546b88273f66ae6ca7cc24f75'

async function notify(data,origin){
  try{
    const response=await fetch(endpoint,{
      method:'POST',headers:{Accept:'application/json',Origin:origin,Referer:origin+'/'},
      body:new URLSearchParams({...data,_subject:'Megalina Fox | UGC',_template:'table',_captcha:'false',_url:origin+'/'}),
      signal:AbortSignal.timeout(130000)
    })
    if(response.status===403){console.warn('Provider declined server request');return 'browser'}
    const result=await response.json()
    console.info(String(result.success)==='true'?'Notification accepted':'Notification pending')
  }catch{console.warn('Notification unconfirmed')}
}
module.exports=async function contact(req,res){
  const fail=status=>res.status(status).json({ok:false})
  if(req.method!=='POST')return fail(405)
  const origin='https://'+req.headers.host
  if(req.headers.origin!==origin)return fail(403)
  if(!/^application\/json\b/i.test(req.headers['content-type']||''))return fail(415)
  const input=req.body
  if(!input||input._honeypot)return fail(400)
  const data={}
  for(const [key,max] of Object.entries({name:80,email:160,service:64,message:2000})){
    const value=input[key]
    if(typeof value!=='string'||!value.trim()||value.length>max||key!=='message'&&/[\r\n]/.test(value))return fail(400)
    data[key]=value.trim()
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))return fail(400)
  try{
    const received=new Date().toISOString()
    await put('briefs/'+received.replace(/:/g,'-')+'-'+crypto.randomUUID()+'.json',
      JSON.stringify({received,...data}),{access:'private',contentType:'application/json',ttlDays:30})
  }catch(err){console.error('Brief storage failed',err.name);return fail(503)}
  const task=notify(data,origin)
  waitUntil(task)
  const delivery=await Promise.race([task,new Promise(resolve=>setTimeout(resolve,900))])
  return res.status(201).json({ok:true,browser:delivery==='browser'})
}
