import {minutes,roundTime} from './day.js?v=16'
const labels=['饮食','活动','身体测量','生理周期','睡眠与体感']
const verbs=['记饮食','记运动','记围度','记经期','记睡眠']
const index=[4,0,1,3,2]
const valid=n=>Number.isFinite(n)&&n>0&&n<=24
const sleepText=n=>Math.floor(n*60/60)+' 小时'+(Math.round(n*60)%60?' '+Math.round(n*60)%60+' 分':'')
const shift=(day,n)=>new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length
export function observation(db,day,include){
 const rows=db.list.filter(a=>include.includes(a.k===4?2:a.k))
 const dates=Array.from({length:28},(_,n)=>shift(day,-n))
 const days=dates.map(d=>{
  const entries=rows.filter(a=>a.d===d)
  const sleep=include.includes(4)?db.restDays?.[d]:null
  const food=entries.filter(a=>a.k===0),moves=entries.filter(a=>a.k===1)
  const measured=entries.filter(a=>a.k===4||a.k===2&&db.weight)
  const period=rows.find(a=>a.k===3&&a.d<=d&&d<=(a.end||a.d))
  return {d,sleep:valid(sleep?.hours)?sleep:null,food,meals:new Set(food.map(a=>a.meal).filter(Boolean)).size,
   activity:moves.length?roundTime(moves.reduce((s,r)=>s+Math.max(0,minutes(r)),0)):null,measured,period}
 })
 const now=days[0],week=days.slice(0,7)
 const paired=days.filter(a=>a.sleep&&a.activity>0)
 const periodSleep=days.filter(a=>a.sleep&&a.period)
 const mealDays=week.filter(a=>a.meals&&a.activity>0)
 const measured=week.filter(a=>a.measured.length&&a.sleep)
 const insight=[]
 if(paired.length>=3)insight.push('近 28 天有 '+paired.length+' 天同时记录睡眠和运动。这些天平均睡眠 '+mean(paired.map(a=>a.sleep.hours)).toFixed(1)+' 小时，平均运动 '+roundTime(mean(paired.map(a=>a.activity)))+' 分钟。')
 if(periodSleep.length>=2)insight.push('近 28 天有 '+periodSleep.length+' 个已标记的经期日记录了睡眠，平均 '+mean(periodSleep.map(a=>a.sleep.hours)).toFixed(1)+' 小时。')
 if(mealDays.length>=2)insight.push('过去一周有 '+mealDays.length+' 天同时记录饮食和运动，其中 '+mealDays.filter(a=>a.meals>=3).length+' 天标记了至少三种餐次。')
 if(measured.length>=2)insight.push('过去一周有 '+measured.length+' 天同时记录了身体测量和睡眠，可在日历按日期回看。')
 const today=[now.sleep&&('睡眠 '+sleepText(now.sleep.hours)),now.sleep?.feeling&&('醒来感觉'+now.sleep.feeling),now.food.length&&('饮食 '+now.food.length+' 项'),now.activity>0&&('运动 '+now.activity+' 分钟'),now.period&&'已标记经期',now.measured.length&&('身体测量 '+now.measured.length+' 项')].filter(Boolean)
 const groups=[...new Set(now.food.map(a=>a.food?.category).filter(c=>c&&!['国际','常用','精选','其他'].includes(c)))]
 if(groups.length)insight.push('已记录的食物包括'+groups.join('、')+'。分类只反映已选食物，不能判断营养是否充足。')
 if(!insight.length)insight.push(today.length?today.join('，')+'。':'还没有足够记录。'+(include.includes(4)?'可先记下昨晚睡了多久，以及醒来时的感受。':'从下方选择今天想记录的项目。'))
 return {now,insight}
}
async function send(payload){
 const r=await fetch('/api/feedback',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json','X-Soma':'feedback'},body:JSON.stringify({...payload,consent:true})})
 if(!r.ok||!(await r.json()).ok)throw Error()
}
export function track(page,demo){
 if(!demo&&localStorage.getItem('soma.metrics')==='yes')send({event:['home','body','cycle','move','trends','assistant'][page]}).catch(()=>{})
}
export function Feedback({react:R,demo}){
 const h=R.createElement,[status,set]=R.useState(''),[stats,toggle]=R.useState(()=>localStorage.getItem('soma.metrics')==='yes')
 if(demo)return h('small',null,'演示数据不参与反馈或统计。')
 return h('details',{className:'pulse'},h('summary',null,'产品反馈与匿名统计'),
 h('p',null,'自愿提交三项评分。仅按月累计各分值次数，不写入账号、记录或设备标识。服务器处理请求时仍可能接触网络地址。'),
 h('form',{onSubmit:async e=>{e.preventDefault();const data=new FormData(e.currentTarget);set('提交中');try{await send({ratings:[0,1,2].map(i=>+data.get(String(i)))});set('感谢反馈，评分已提交')}catch{set('提交失败，请联网后重试')}}},
 ...['功能实用性','操作容易程度','整体体验'].map((label,i)=>h('fieldset',{key:i},h('legend',null,label),[1,2,3,4,5].map(n=>h('label',{key:n},h('input',{type:'radio',name:String(i),required:true,value:n}),n)))),
 h('small',null,'1 分最低，5 分最高'),h('button',{className:'wide',disabled:status==='提交中'||status.includes('感谢')},'同意并匿名提交'),h('p',{role:'status'},status)),
 h('label',{className:'opt'},h('input',{type:'checkbox',checked:stats,onChange:e=>{const on=e.target.checked;localStorage.setItem('soma.metrics',on?'yes':'no');toggle(on)}}),'允许此浏览器匿名统计页面访问次数'),
 h('p',null,'默认关闭。开启后只发送打开的功能页类别（含经期等页面），不发送页面内容。关闭后停止发送。'))
}
export function privacyGate(n,on,cloud){
 if(n<2||on[n])return true
 return confirm('允许 Soma 使用'+labels[n]+'数据，用于记录、历史对比和本机观察？'+(cloud?'记录将保存至你的云端账号。':'记录保存在当前浏览器。')+'可在设置中停用，停用后保留历史，也可以单独删除。不会自动分享给 Mina。')
}
export function Privacy({react:R,db,save,demo,cloud,reset}){
 const h=R.createElement
 return h('div',{className:'privacyBox'},h('h3',null,'存储与授权'),
 h('p',null,cloud?'个人记录和设置保存在 Soma 云端数据库，用于跨设备同步。':'游客及演示记录分别保存在本浏览器，清除站点数据会丢失。'),
 h('p',null,'上方身体测量与生理周期分别授权。关闭模块会暂停使用，历史仍随档案保存。睡眠按醒来日期记录。观察在此设备计算，Mina 不会自动读取记录。'),
 h('label',{className:'opt'},h('input',{type:'checkbox',checked:db.restEnabled!==false,onChange:e=>save({restEnabled:e.target.checked})}),'睡眠与体感'),
 [2,3,4].map(n=>h('button',{key:n,type:'button',onClick:()=>{
 if(!confirm('永久删除全部'+labels[n]+'记录？此操作无法撤销。'))return
 const patch=n===4?{restDays:{}}:{list:db.list.filter(a=>n===2?![2,4].includes(a.k):a.k!==3)}
 if(n===2)Object.assign(patch,{avatar:undefined})
 if(n===3)Object.assign(patch,{usual:0,complete:false,predict:false})
 save(patch);reset()
 }},'删除'+labels[n]+'记录')),
 h(Feedback,{react:R,demo}))
}
export function Today({react:R,db,save,day,demo,open,phase,settings,history,visit}){
 const h=R.createElement,ref=R.useRef(null),[msg,set]=R.useState('')
 const enabled=index.filter(i=>i===4?db.restEnabled!==false:db.on[i])
 const shown=enabled.filter(i=>!db.unfocused?.includes(i))
 const {now,insight}=observation(db,day,shown)
 const previous=db.restDays?.[day]
 const nights=Object.entries(db.restDays||{}).filter(([d,v])=>d<=day&&valid(v.hours)).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7)
 const titles=[now.food.length?now.meals+' 类餐次 · '+now.food.length+' 项':'暂无记录',now.activity==null?'暂无记录':now.activity+' 分钟',now.measured.length?now.measured.length+' 项测量':'暂无记录',now.period?'经期 · 已记录':phase?'估算 · '+phase:'暂无标记',now.sleep?sleepText(now.sleep.hours)+(now.sleep.feeling?' · '+now.sleep.feeling:''):'暂无记录']
 const kcal=now.food.length&&now.food.every(a=>a.v!==''&&a.v!=null&&Number.isFinite(+a.v))?Math.round(now.food.reduce((n,a)=>n+Number(a.v),0)):null
 const saveSleep=value=>{
 const restDays={...db.restDays}
 if(value)restDays[day]=value;else delete restDays[day]
 save({restDays});ref.current.close();set(value?'已记录睡眠':'已删除睡眠')
 }
 const element=(i)=>h('div',{className:'signal',key:i},
 h('button',{type:'button',onClick:()=>i===4?ref.current.showModal():history(i)},h('small',null,labels[i]),h('b',null,titles[i]),i===0&&db.heat&&kcal!=null&&h('small',null,'已记 '+kcal+' kcal')),
 h('button',{className:'recordOne',type:'button','aria-label':verbs[i],onClick:()=>i===4?ref.current.showModal():open(i===2?4:i)},i===4&&previous?'编辑':'＋'))
 return h('section',{className:'well'},
 h('section',{className:'dailyNote'},h('h2',null,demo?'Daily Insight · 演示':'Daily Insight'),
 h('p',null,shown.length?insight[0]:'选择关注指标后，查看基于记录的观察。'),
 insight.length>1&&h('details',null,h('summary',null,'更多观察 · '+(insight.length-1)),...insight.slice(1).map(s=>h('p',{key:s},s))),
 h('small',null,'仅统计已记录的日期，不推断因果或作医学判断。')),
 h('details',{className:'customize'},h('summary',null,'关注指标 · '+shown.length),h('p',null,'选择首页展示和观察使用的项目，历史记录不变。'),
 ...enabled.map(i=>h('label',{key:i,className:'opt'},h('input',{type:'checkbox',checked:shown.includes(i),onChange:e=>save({unfocused:e.target.checked?(db.unfocused||[]).filter(x=>x!==i):[...(db.unfocused||[]),i]})}),labels[i])),
 h('button',{type:'button',onClick:settings},'管理模块与授权')),
 h('div',{className:'signals'},...shown.map(element)),msg&&h('small',{role:'status'},msg),
 !enabled.length&&h('button',{className:'wide',onClick:settings},'开启记录模块'),
 shown.includes(4)&&nights.length>0&&h('details',{className:'sleepHistory'},h('summary',null,'最近 '+nights.length+' 次睡眠 · 平均 '+mean(nights.map(([,v])=>v.hours)).toFixed(1)+' 小时'),
 ...nights.map(([d,v])=>h('button',{key:d,type:'button',onClick:()=>{if(day!==d)visit(d);else ref.current.showModal()}},d+'　'+sleepText(v.hours)+' '+(v.feeling||'')))),
 h('dialog',{ref,className:'sleepDialog','aria-label':'睡眠与体感'},
 h('form',{key:JSON.stringify(previous),onSubmit:e=>{e.preventDefault();const form=new FormData(e.currentTarget),hours=Number(form.get('hours'));if(valid(hours))saveSleep({hours,feeling:form.get('feeling')})}},
 h('h2',null,'睡眠与体感'),h('p',null,'醒来日期 · '+day),
 h('label',null,'实际睡眠时长（小时）',h('input',{name:'hours',type:'number',inputMode:'decimal',min:0.1,max:24,step:0.1,placeholder:'例如 7.5',required:true,defaultValue:previous?.hours})),
 h('label',null,'醒来时的感觉',h('select',{name:'feeling',defaultValue:previous?.feeling||''},['','精神充足','一般','疲惫','不舒服'].map(t=>h('option',{key:t,value:t},t||'暂不填写')))),
 h('button',{className:'wide primary btn-primary'},'保存'),h('button',{type:'button',onClick:()=>{ref.current.close();ref.current.querySelector('form').reset()}},'取消'),
 previous&&h('button',{type:'button',onClick:()=>confirm('删除这天的睡眠与体感？')&&saveSleep(null)},'删除记录'))))
}

export function unlock(db,kind,cloud,ask=confirm){
 const group=kind===4?2:kind
 const showWeight=kind===2&&!db.weight
 if(db.on[group]&&!showWeight)return {}
 const name=group===3?'生理周期':group===2?'身体测量':labels[group]
 const message=[!db.on[group]?'开启'+name+'，用于记录和查看历史。':'',showWeight?'同时恢复体重显示。':'',cloud?'数据随账号保存在 Soma 云端。':'记录保存在当前浏览器。','可在设置中关闭。'].join('')
 if(!ask(message))return null
 return {on:db.on.map((enabled,i)=>i===group||enabled),...(showWeight?{weight:true}:{}),consentVersion:1}
}
