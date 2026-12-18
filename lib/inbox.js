const nodemailer = require('nodemailer')

async function notify(data) {
  const to = process.env.CONTACT_TO?.trim()
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g,'')
  if(pass){
    if(!to || !/^[^\s@,;<>]+@gmail\.com$/i.test(to)) throw Error('Invalid inbox')
    const transport = nodemailer.createTransport({
      service:'gmail',auth:{user:to,pass},connectionTimeout:6000,greetingTimeout:6000,socketTimeout:10000
    })
    const text=Object.entries(data).map(([k,v])=>k+' — '+v).join('\n\n')
    await transport.sendMail({from:to,to,replyTo:data.email,subject:'Megalina Fox | UGC',text,
      disableFileAccess:true,disableUrlAccess:true})
    return 'gmail'
  }
  // Temporary route during Gmail setup. Never resend an ambiguous delivery.
  const send=()=>fetch('https://formsubmit.co/ajax/35327cf546b88273f66ae6ca7cc24f75',{
    method:'POST',signal:AbortSignal.timeout(8000),
    headers:{Accept:'application/json','Content-Type':'application/json',Origin:'https://megalina.vercel.app',Referer:'https://megalina.vercel.app/'},
    body:JSON.stringify({...data,_subject:'Megalina Fox | UGC',_template:'table',_captcha:'false',_url:'https://megalina.vercel.app/'})
  })
  let res=await send()
  if([429,503].includes(res.status)){
    const hint=res.headers.get('retry-after')
    const ms=hint?(/^\d+$/.test(hint)?Number(hint)*1000:Date.parse(hint)-Date.now()):10000
    if(Number.isFinite(ms)&&ms<=10000){
      await new Promise(resolve=>setTimeout(resolve,Math.max(3000,ms)))
      res=await send()
    }
  }
  if(!res.ok || String((await res.json()).success)!=='true')throw Error('Rejected')
  return 'relay'
}
module.exports={notify}
