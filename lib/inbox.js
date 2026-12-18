const nodemailer = require('nodemailer')

function formatBrief(d){
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const service=({'UGC videos':'Vídeos UGC','ASMR video':'Vídeo ASMR','Product imagery':'Fotografia de produto','Ad creatives':'Criativos para anúncios','Custom package':'Pacote personalizado','Privacy request':'Solicitação de privacidade'})[d.service]
  const kind=typeof service==='string'?service:d.service
  const meta=[d.source==='direct'?'Acesso direto':d.source,d.medium!=='unknown'&&d.medium,d.campaign!=='none'&&d.campaign,d.language==='en'?'Site em inglês':d.language==='pt-BR'?'Site em português':''].filter(Boolean).join(' · ')
  const subject='Megalina Fox | UGC — '+d.name+' · '+kind
  const text=[d.name,kind,d.email,'',d.message,'',meta].join('\n')
  const label='font: bold 11px Arial;letter-spacing:2px;color:#86523c'
  const html=`<!doctype html><html lang="pt-BR"><body style="margin:0">
  <div style="background:#f5f2ee;padding:22px 10px;font:16px/1.6 Arial,sans-serif;color:#25211f">
  <div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e6ddd6;border-radius:16px;overflow:hidden">
  <div style="background:#24211f;color:white;padding:19px 24px;font:italic 25px Georgia,serif">Megalina Fox</div>
  <div style="padding:26px 24px;overflow-wrap:anywhere;word-break:break-word">
  <div style="${label}">CONTATO PELO SITE</div>
  <h1 style="font:normal 30px/1.2 Georgia,serif;margin:10px 0 6px">${escape(d.name)}</h1>
  <div style="color:#86523c;font-weight:bold">${escape(kind)}</div>
  <a style="color:#514941" href="mailto:${escape(encodeURIComponent(d.email).replace("%40","@"))}">${escape(d.email)}</a>
  <div style="border-top:1px solid #e6ddd6;margin:22px 0 12px;padding-top:22px;${label}">MENSAGEM</div>
  <div style="margin-bottom:24px">${escape(d.message).replace(/\r?\n/g,'<br>')}</div>
  <a href="mailto:${escape(encodeURIComponent(d.email).replace("%40","@"))}" style="display:inline-block;background:#24211f;border-radius:24px;padding:11px 22px;color:white;text-decoration:none;font:bold 14px Arial">Responder por e-mail →</a>
  <div style="color:#71665f;font-size:12px;margin-top:24px">${escape(meta)}</div>
  </div></div></div></body></html>`
  return {subject,text,html}
}

async function notify(data,self=false) {
  const to = process.env.CONTACT_TO?.trim()
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g,'')
  if(pass){
    if(!to || !/^[^\s@,;<>]+@gmail\.com$/i.test(to)) throw Error('Invalid inbox')
    const transport = nodemailer.createTransport({
      service:'gmail',auth:{user:to,pass},connectionTimeout:6000,greetingTimeout:6000,socketTimeout:10000
    })
    await transport.sendMail({from:to,to,replyTo:self?undefined:data.email,...formatBrief(data),
      disableFileAccess:true,disableUrlAccess:true})
    return 'gmail'
  }
  throw Error('Gmail unavailable')
}
module.exports={notify,formatBrief}
