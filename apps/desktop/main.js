const {app,BrowserWindow,shell,session,Menu}=require('electron')
const home='https://soma-daily-move.futurebush256.chatgpt.site'
function launch(){
 const win=new BrowserWindow({width:510,height:880,minWidth:350,minHeight:550,title:'Soma',icon:__dirname+'/icon.png',autoHideMenuBar:true,backgroundColor:'#f9f8f6',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webviewTag:false}})
 const open=url=>{if(/^https:\/\//.test(url))shell.openExternal(url)}
 win.webContents.setWindowOpenHandler(({url})=>{open(url);return {action:'deny'}})
 win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('https://'))e.preventDefault()})
 win.loadURL(home).catch(()=>{if(!win.isDestroyed())win.loadURL('data:text/html;charset=UTF-8,'+encodeURIComponent('<meta charset="utf-8"><p>无法连接 Soma，请检查网络。</p><a href="'+home+'">重新加载</a>'))})
}
app.whenReady().then(()=>{
 require('./offline')(home)
 session.defaultSession.setPermissionRequestHandler((wc,perm,cb)=>cb(false))
 launch()
 app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)launch()})
})
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()})
