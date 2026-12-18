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
  throw Error('Gmail unavailable')
}
module.exports={notify}
