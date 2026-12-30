const {app,protocol,net}=require('electron')
const fs=require('node:fs'),path=require('node:path')
const dir=app.isPackaged?path.join(process.resourcesPath,'web'):path.join(__dirname,'web')
const types={js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',png:'image/png',jpg:'image/jpeg'}
module.exports=home=>{
 protocol.handle('https',request=>{
  const u=new URL(request.url)
  if(u.origin===home&&request.method==='GET'){
   const name=u.pathname==='/'?'index.html':u.pathname.slice(1)
   if(/^(assets\/)?[\w.-]+\.(js|css|png|jpg|html)$/.test(name)&&fs.existsSync(path.join(dir,name))){
    return new Response(fs.readFileSync(path.join(dir,name)),{headers:{'Content-Type':types[name.split('.').pop()],'Cache-Control':'no-store'}})
   }
  }
  return net.fetch(request,{bypassCustomProtocolHandlers:true})
 })
}
