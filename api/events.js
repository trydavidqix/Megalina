// Log allowlisted labels only. No body, URL, contact data or visitor identifier.
const fields={
  event:['view','brief','kit','video','portfolio'],
  source:['instagram','tiktok','youtube','facebook','linktree','kit','direct'],
  medium:['social','organic','paid','referral','email','unknown'],
  campaign:['diary','beauty','home','tech','asmr','portfolio','outreach','none'],
  language:['en','pt-BR']
}
module.exports=function events(req,res){
  if(req.method!=='POST')return res.status(405).end()
  if(req.headers.origin!=='https://'+req.headers.host)return res.status(403).end()
  if(!/^application\/json\b/i.test(req.headers['content-type']||''))return res.status(415).end()
  const labels=[]
  for(const [key,allowed] of Object.entries(fields)){
    if(!allowed.includes(req.body?.[key]))return res.status(400).end()
    labels.push(req.body[key])
  }
  console.info('MF_EVENT',...labels)
  return res.status(204).end()
}
