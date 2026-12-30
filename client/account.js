const GUEST='soma.local.1'
let account={state:'guest'},queue=null,sending=null,timer,status='',error='',autoOpen=false
const event='soma-sync'
const emit=()=>window.dispatchEvent(new Event(event))
export const member=()=>account.state==='member'
export const read=(demo,key)=>!demo&&member()?account.data:JSON.parse(localStorage.getItem(key)||'null')
const rememberGuest=on=>{document.cookie='soma_guest=1; Path=/; SameSite=Lax; Secure; Max-Age='+(on?31536000:0)}
async function api(method='GET',data){
 const c=new AbortController(),timeout=setTimeout(()=>c.abort(),method==='GET'?6000:15000)
 try{
  const r=await fetch('/api/account',{method,cache:'no-store',credentials:'same-origin',signal:c.signal,
   ...(method==='GET'?{}:{headers:{'Content-Type':'application/json','X-Soma':'account'},body:JSON.stringify({revision:account.revision,data})})})
  if(!r.ok)throw new Error(({401:'登录已过期',409:'其他设备已更新记录，请先导出本页数据再重新加载',413:'记录过大，请先导出备份'})[r.status]||'同步失败，请重试')
  const result=await r.json()
  if(method!=='GET'&&!result.revision)throw Error('保存未确认')
  return result
 }finally{clearTimeout(timeout)}
}
export async function boot(){
 if(navigator.onLine===false){status='离线 · 游客模式';return}
 const pending=sessionStorage.getItem('soma.enter')
 sessionStorage.removeItem('soma.enter')
 if(!pending&&document.cookie.split('; ').includes('soma_guest=1'))return
 try{
  account=await api()
  autoOpen=!!pending&&!member()
  if(account.state==='guest'){if(pending)error='登录未完成，可重试或继续使用游客模式';else rememberGuest(true)}
  if(member())status='已同步'
 }catch{account={state:'guest'};error='当前使用本机游客记录，点此重连账号'}
}
export function write(demo,key,data){
 if(demo||!member()){localStorage.setItem(key,JSON.stringify(data));return}
 account.data=data
 queue=data
 status='同步中'
 emit()
 if(!timer&&!sending)timer=setTimeout(()=>{timer=null;flush()},180)
}
async function flush(){
 clearTimeout(timer);timer=null
 if(sending)return sending
 if(!queue)return !error
 sending=(async()=>{
  while(queue){
   const data=queue
   queue=null
   try{
    const saved=await api('PUT',data)
    account.revision=saved.revision;account.updated=saved.updated
    error=''
   }catch(e){queue=queue||data;error=e.message;return false}
  }
  status='已同步'
  return true
 })()
 try{return await sending}finally{sending=null;emit()}
}
window.addEventListener('beforeunload',e=>{if(queue||sending){e.preventDefault();e.returnValue=''}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&queue)flush()})
window.addEventListener('online',()=>{if(queue)flush()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('soma-account'):null
if(channel)channel.onmessage=()=>{if(member()){queue=null;clearTimeout(timer);location.reload()}}
export async function erase(){
 if(!member()){if(confirm('清空此浏览器的游客记录和设置？无法撤销。')){localStorage.removeItem(GUEST);location.reload()}return}
 if(!confirm('永久删除 Soma 云端档案、全部健康记录和设置？本机游客数据和 ChatGPT 账号不受影响。'))return
 if(!await flush())return
 try{await api('DELETE');rememberGuest(true);channel?.postMessage('exit');location.reload()}catch(e){error=e.message;emit()}
}
function exportPending(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(account.data)],{type:'application/json'}))
 a.download='soma-unsynced.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export function Account({react:R,blank,demo}){
 const h=R.createElement,dialog=R.useRef(null),[busy,setBusy]=R.useState(false),[,refresh]=R.useState(0)
 const isMember=member(),isNew=account.state==='new'
 const guest=!isMember&&localStorage.getItem(GUEST)
 const show=()=>dialog.current?.showModal()
 R.useEffect(()=>{
  const sync=()=>refresh(n=>n+1)
  window.addEventListener(event,sync)
  if(autoOpen){autoOpen=false;show()}
  return ()=>window.removeEventListener(event,sync)
 },[])
 async function register(importLocal){
  if(busy)return
  if(importLocal&&!confirm('将此浏览器的游客记录、健康信息和设置复制到当前账号？原始游客记录仍会留在本机。'))return
  setBusy(true)
  try{
   const profile=importLocal?{...blank(),...JSON.parse(guest)}:blank()
   if(importLocal){
    for(const [idx,title,types] of [[2,'身体测量',[2,4]],[3,'经期',[3]]]){
     if(!confirm('允许将'+title+'记录及设置导入云端？取消将跳过此类。')){
      profile.on[idx]=false
      profile.list=profile.list.filter(e=>!types.includes(e.k))
      if(idx===2){delete profile.avatar;delete profile.rfm}
      else {profile.usual=0;profile.complete=false;profile.predict=false}
     }
    }
    if(profile.restDays&&!confirm('允许将睡眠和体感导入云端？'))delete profile.restDays
   }
   await api('POST',profile)
   rememberGuest(false);location.reload()
  }catch(e){error=e.message;setBusy(false);emit()}
 }
 const signIn=()=>{rememberGuest(false);sessionStorage.setItem('soma.enter','1')}
 const guestMode=()=>{rememberGuest(true);dialog.current.close();if(isNew)location.reload()}
 const btn=(label,click,primary=false)=>h('button',{type:'button',className:primary?'btn-primary primary wide':'wide',disabled:busy,onClick:click},label)
 const signout=h('a',{href:'/signout-with-chatgpt',target:'_top',onClick:e=>{
  if(queue||sending){e.preventDefault();flush().then(ok=>{if(ok){rememberGuest(true);channel?.postMessage('exit');window.open('/signout-with-chatgpt','_top')}});return}
  rememberGuest(true);channel?.postMessage('exit')
 }},'退出登录')
 const label=isMember?'我的账号':isNew?'注册':status?'离线':'登录'
 return h(R.Fragment,null,
 h('button',{type:'button',className:'accountDot','aria-label':label,'aria-haspopup':'dialog',onClick:show},
 h('svg',{width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round','aria-hidden':true},
 h('circle',{cx:12,cy:8,r:4}),h('path',{d:'M4 21a8 7 0 0 1 16 0'})),
 h('span',null,label),error&&h('i',{'aria-hidden':true})),
 error&&h('button',{type:'button',className:'syncWarning',role:'status',onClick:show},error),
 h('dialog',{ref:dialog,className:'accountSheet','aria-label':'Soma 账号',onCancel:e=>{if(busy)e.preventDefault()}},
 h('div',{className:'row'},h('h2',null,isMember?'我的账号':isNew?'创建 Soma 账号':'登录或注册'),btn('关闭',()=>dialog.current.close())),
 account.email&&h('p',null,account.email),
 error&&h('p',{role:'alert'},error),
 isMember?h(R.Fragment,null,
 h('p',null,demo?'正在使用演示库，修改只保存在本机。':(error?'未同步':status)+' · '+new Date(account.updated).toLocaleString('zh-CN')),
 h('p',null,'饮食、运动、睡眠、身体测量、经期、收藏与设置保存在该账号。其他设备登录后，刷新页面获取最新数据。聊天内容不参与同步。'),
 error&&btn('重试同步',()=>flush(),true),error&&btn('导出本页记录',exportPending),
 btn('重新加载云端记录',()=>location.reload()),signout,btn('删除云端档案',erase)):
 isNew?h(R.Fragment,null,
 h('p',null,'使用当前 ChatGPT 身份注册。创建后，健康记录、视频收藏及设置将存入 Soma 云端，可在其他设备登录使用。'),
 guest&&btn('导入游客记录并注册',()=>register(true),true),
 btn('创建空白账号',()=>register(false),!guest),btn('暂不注册，继续使用游客模式',guestMode),signout):
 h(R.Fragment,null,
 h('p',null,'离线时使用本机游客记录。联网后可使用 ChatGPT 登录。首次使用可创建 Soma 账号，自行选择是否导入这台设备上的游客记录。'),
 h('a',{className:'accountLink',href:'/signin-with-chatgpt',target:'_top',onClick:signIn},'使用 ChatGPT 登录或注册'),
 btn('继续使用游客模式',guestMode),
 h('p',null,'游客记录只保存在此浏览器。Cookie 记住游客选择，不含健康数据。清除网站数据会删除游客记录。'),
 error&&btn('重新连接',()=>{rememberGuest(false);location.reload()}))))
}
