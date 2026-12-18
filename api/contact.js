const {confirmReceipt}=require('../lib/receipt')
const {put}=require('@vercel/blob')
const {waitUntil}=require('@vercel/functions')
const {notify}=require('../lib/inbox')
function mailbox(email){
  const [user,domain]=email.trim().toLowerCase().split('@')
  return ['gmail.com','googlemail.com'].includes(domain)
    ? user.split('+')[0].replace(/\./g,'')+'@gmail.com'
    : email.trim().toLowerCase()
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
  if(!/^[a-zA-Z0-9.!#$%&'*+/=?^_~{}|~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(data.email))return fail(400)
  const allowed={
    source:['instagram','tiktok','youtube','facebook','linktree','kit','direct'],
    medium:['social','organic','paid','referral','email','unknown'],
    campaign:['diary','beauty','home','tech','asmr','portfolio','outreach','none'],
    language:['en','pt-BR']
  }
  for(const [key,labels] of Object.entries(allowed)){
    if(labels.includes(input[key]))data[key]=input[key]
  }
  try{
    const received=new Date().toISOString()
    await put('briefs/'+received.replace(/:/g,'-')+'-'+crypto.randomUUID()+'.json',
      JSON.stringify({received,...data}),{access:'private',contentType:'application/json',ttlDays:30})
  }catch(err){console.error('Brief storage failed',err.name);return fail(503)}
  if(data.source && data.medium && data.campaign && data.language){
    console.info('MF_EVENT','received',data.source,data.medium,data.campaign,data.language)
  }
  const owner=process.env.CONTACT_TO
  const self=owner && mailbox(owner)===mailbox(data.email)
  waitUntil(notify(data,self).then(route=>console.info('MF_INBOX smtp submitted',route))
    .catch(()=>console.error('MF_INBOX delivery failed')))
  if(!self)waitUntil(confirmReceipt(data).then(status=>console.info('MF_RECEIPT',status==='duplicate'?'duplicate':'smtp submitted',data.language||'en'))
    .catch(err=>console.error('MF_RECEIPT',err.message==='reservation'?'reservation failed':'smtp failed')))
  return res.status(201).json({ok:true})
}
