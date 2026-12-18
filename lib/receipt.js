const signature=require('node:fs').readFileSync(require('node:path').join(__dirname,'signature.png'))
const {createHash}=require('node:crypto')
const {put}=require('@vercel/blob')
const nodemailer=require('nodemailer')

function receipt(language){
  const pt=language==='pt-BR'
  const subject=pt?'Obrigada pelo contato! | Megalina Fox':'Thanks for reaching out! | Megalina Fox'
  const title=pt?'Obrigada pelo contato!':'Thanks for reaching out!'
  const intro=pt?'Recebi sua mensagem pelo site. Vou ler tudo com atenção e responder assim que puder.':'I received your message through my website. I’ll read it carefully and get back to you as soon as I can.'
  const note=pt?'Se quiser acrescentar algum detalhe, é só responder a este e-mail.':'If you’d like to add anything, just reply to this email.'
  const sign=pt?'Até breve,':'Talk soon,'
  const footer=pt?'Confirmação automática · megalina.vercel.app':'Automatic confirmation · megalina.vercel.app'
  const text=[title,intro,note,sign+'\nMegalina Fox',footer].join('\n\n')
  const html=`<!doctype html><html lang="${pt?'pt-BR':'en'}"><body style="margin:0;background:#f5f2ee;padding:24px 12px">
  <div style="max-width:540px;margin:auto;background:#fff;border:1px solid #e6ddd6;border-radius:16px;overflow:hidden;font:16px/1.6 Arial,sans-serif;color:#25211f">
  <div style="background:#24211f;color:white;padding:19px 24px;font:italic 25px Georgia,serif">Megalina Fox</div>
  <div style="padding:26px 24px"><h1 style="font:normal 30px/1.2 Georgia,serif;margin:0 0 22px">${title}</h1>
  <p>${intro}</p><p>${note}</p><p style="margin:26px 0 0">${sign}<img src="cid:signature@megalina.vercel.app" alt="Megalina Fox" width="172" style="display:block;width:172px;max-width:100%;height:auto;margin-top:8px;font:italic 24px Georgia,serif;color:#332823"></p>
  <div style="border-top:1px solid #e6ddd6;margin-top:24px;padding-top:14px;color:#71665f;font-size:12px">${footer}</div></div></div></body></html>`
  return {subject,text,html,attachments:[{filename:'Megalina-Fox.png',content:signature,contentType:'image/png',cid:'signature@megalina.vercel.app',contentDisposition:'inline'}]}
}

// Reserve one confirmation per mailbox and language per UTC minute. Never echo visitor content.
async function confirmReceipt({email,language},now=Date.now()){
  const from=process.env.CONTACT_TO?.trim()
  const pass=process.env.GMAIL_APP_PASSWORD?.replace(/\s/g,'')
  if(!from||!pass)throw Error('Missing configuration')
  const [user,domain]=email.toLowerCase().split('@')
  const mailbox=['gmail.com','googlemail.com'].includes(domain)
    ? user.split('+')[0].replace(/\./g,'')+'@gmail.com' : email.toLowerCase()
  const key=createHash('sha256').update(mailbox).digest('hex')
  const locale=language==='pt-BR'?'pt-BR':'en'
  try{
    await put('receipts/minute/'+Math.floor(now/60000)+'/'+locale+'/'+key,'1',
      {access:'private',addRandomSuffix:false,allowOverwrite:false,ttlDays:1})
  }catch(error){
    if(/already exists|already in use/i.test(error.message))return 'duplicate'
    throw Error('reservation')
  }
  const transport=nodemailer.createTransport({service:'gmail',auth:{user:from,pass},connectionTimeout:6000,greetingTimeout:6000,socketTimeout:10000})
  await transport.sendMail({from:{name:'Megalina Fox',address:from},to:{address:email},replyTo:from,
    headers:{'Auto-Submitted':'auto-replied','X-Auto-Response-Suppress':'All'},
    ...receipt(language),disableFileAccess:true,disableUrlAccess:true})
  return 'submitted'
}
module.exports={receipt,confirmReceipt}
