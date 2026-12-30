import {Counter} from "./counter.js"
import {Library} from "./gym.js"
import {Pose,Records,emptyRow} from "./sets.js"
import {burn,weight} from "./energy.js?v=10"
export const line=a=>a.timed?a.minutes+' 分钟'+(a.km?' · '+a.km+' km':''):a.sets.map(s=>(+s.kg?s.kg+' kg':'自重')+' × '+s.reps).join(' / ')
export function validLog(rows=[]){
 return rows.every(a=>a.name.trim()&&(a.timed?+a.minutes>0&&+a.minutes<=1440&&+a.km>=0:a.sets.length&&a.sets.every(s=>+s.kg>=0&&+s.reps>0&&Number.isInteger(+s.reps))))
}
export function Notebook({react,db,entry,update,home,start,manual,edit,elapsed}){
 const h=react.createElement
 const [query,search]=react.useState('')
 const btn=(text,onClick,cls='',props={})=>h('button',{type:'button',className:cls,onClick,...props},text)
 const history=db.list.filter(e=>e.k===1&&e.rows?.length&&e.id!==entry?.id&&(!entry?.d||e.d<=entry.d)).sort((a,b)=>(b.d+b.time+b.created).localeCompare(a.d+a.time+a.created))
 if(home){
  const matches=history.filter(e=>e.rows.some(a=>a.name.includes(query.trim())))
  return h('section',{className:'notebook homeLog'},
   h('div',{className:'logIntro'},h('h2',null,'自由训练'),h('p',null,'边练边记每一组，也可以只计时。'),
   btn('开始训练',()=>start('自由训练'),'btn-primary primary'),btn('补记训练',manual,'wide')),
   history.length>0&&h('section',{className:'diary'},h('h2',null,'训练日志'),
    h('input',{type:'search',value:query,placeholder:'查找练过的动作','aria-label':'按动作查找',onChange:e=>search(e.target.value)}),
    matches.length===0&&h('p',null,'没有找到这个动作'),
    ...[matches.slice(0,1),matches.slice(1)].map((group,pos)=>{
     const views=group.map((e,index)=>{
     const view=h('article',{className:'workoutCard'},h('div',{className:'logHead'},h('strong',null,e.name),h('small',null,e.d)),
      h('p',null,e.rows.length+' 个动作 · '+e.rows.reduce((sum,a)=>sum+(a.timed?0:a.sets.length),0)+' 组 · '+Number((e.seconds!=null?e.seconds/60:+e.v).toFixed(2))+' 分钟'+(e.feeling?' · '+e.feeling:'')),
      h(Records,{h,rows:e.rows.filter(a=>a.name.includes(query.trim()))}),
      h('div',{className:'pairActions'},btn('查看与编辑',()=>edit(e)),btn('再练一次',()=>start(e.name,e.rows.map(a=>emptyRow(a.name,a.timed)),e.met)) ))
     return pos===0?h('div',{key:e.id},view):h('details',{key:e.id},h('summary',null,e.d+' · '+e.name),view)
     })
     return pos===0?views:group.length?h('details',{key:'older'},h('summary',null,'更早的训练 · '+group.length+' 次'),views):null
    })))
 }
 const rows=entry.rows||[],put=rows=>update({...entry,rows})
 const patch=(id,data)=>put(rows.map(a=>a.id===id?{...a,...data}:a))
 const newRow=(name='')=>put([...rows,emptyRow(name)])
 const left=Math.max(0,(entry.restEnd||0)-elapsed)
 const rest=secs=>update({...entry,restEnd:secs?elapsed+secs:0})
 const recent=history.flatMap(e=>e.rows)
 const sameDay=entry.d||new Date(entry.start||Date.now()).toLocaleDateString('sv-SE')
 const period=db.on?.[3]&&db.list.some(e=>e.k===3&&e.d<=sameDay&&sameDay<=(e.end||sameDay))
 const names=[...new Set(history.flatMap(e=>e.rows.map(a=>a.name)))].slice(0,8)
 const num=(label,value,change,placeholder)=>h('input',{type:'text',inputMode:label==='次数'?'numeric':'decimal','aria-label':label,value,placeholder,onChange:e=>{const v=e.target.value.replace('。','.');if((label==='次数'?/^\d{0,5}$/:/^\d{0,5}(\.\d{0,2})?$/).test(v))change(v)}})
 return h('section',{className:'notebook'},
  entry.d&&db.heat&&+entry.v>0&&weight(db,entry.d)>0&&h('p',null,'预计净消耗 '+burn({...entry,seconds:undefined},weight(db,entry.d))+' kcal'),
  h('div',{className:'logHead'},h('h2',null,'训练日志'),h('small',null,rows.length+' 个动作')),
  elapsed!=null&&entry.state!=='done'&&h('div',{className:'restBar'},
    h('strong',null,entry.restEnd?(left?('休息 '+left+' 秒'):'休息结束'):'组间休息'),
    entry.restEnd?btn(left?'跳过':'完成',()=>rest(0)):[30,60,90].map(n=>btn(n+' 秒',()=>rest(n),'',{key:n}))),
  h('details',{className:'logPrefs'},h('summary',null,'训练感受与强度'+(entry.feeling?' · '+entry.feeling:'')),
  period&&h('p',null,'当天有经期记录，按自己的感受选择节奏。'),
  h('div',{className:'recent'},['精力充足','状态平稳','想轻练','有不适'].map(n=>btn(n,()=>update({...entry,feeling:entry.feeling===n?'':n}),'',{key:n,'aria-pressed':entry.feeling===n}))),
  db.heat&&h('div',{className:'load'},h('small',null,'全程平均强度 · 用于估算热量'),
   h('div',null,[[0,'自动'],[2.5,'轻松'],[4,'适中'],[6,'较高']].map(([met,label])=>btn(label,()=>update({...entry,met}),'',{key:label,'aria-pressed':(entry.met||0)===met}))))),
  rows.map(a=>{
   const old=history.find(e=>e.rows.some(b=>b.name.trim()===a.name.trim()&&b.timed===a.timed))
   const last=old?.rows.find(b=>b.name.trim()===a.name.trim()&&b.timed===a.timed)
   const patchSet=(idx,data)=>patch(a.id,{sets:a.sets.map((s,j)=>idx===j?{...s,...data}:s)})
   return h('article',{key:a.id},
    h('div',{className:'logHead'},h(Pose,{h,name:a.name}),h('input',{value:a.name,placeholder:'输入动作，如坐姿髋外展','aria-label':'动作名称',maxLength:60,onChange:e=>patch(a.id,{name:e.target.value})}),
    btn('移除',()=>{if(confirm('移除这个动作和它的记录？'))put(rows.filter(b=>a.id!==b.id))})),
    h('div',{className:'kind'},[false,true].map(timed=>btn(timed?'时长':'按组',()=>patch(a.id,{timed}),'',{key:String(timed),'aria-pressed':a.timed===timed}))),
    !a.timed&&/深蹲|squat|^(?:哑铃|杠铃|锤式|绳索|集中)弯举|biceps curl|hammer curl/i.test(a.name)&&h(Counter,{key:a.name,react,curl:/弯举|curl/i.test(a.name),apply:n=>{if(a.sets.at(-1).reps&&!confirm('覆盖最后一组次数？'))return false;patchSet(a.sets.length-1,{reps:String(n)});return true}}),
    last&&h('div',{className:'previous'},h('p',null,'上次 '+old.d+(a.timed?' · '+line(last):' · '+last.sets.length+' 组')),btn('沿用上次',()=>{if((a.timed?a.minutes||a.km:a.sets.some(s=>s.kg||s.reps))&&!confirm('用上次数据替换当前输入？'))return;patch(a.id,a.timed?{minutes:last.minutes,km:last.km}:{sets:last.sets.map(s=>({...s}))})})),
    a.timed?h('div',{className:'duration'},h('label',null,'分钟',num('分钟',a.minutes,minutes=>patch(a.id,{minutes}),'必填')),h('label',null,'公里',num('公里',a.km,km=>patch(a.id,{km}),'可选'))):
    h('div',null,h('div',{className:'setRow'},'组',h('span',null,'重量 kg'),h('span',null,'次数')),
     a.sets.map((s,j)=>h('div',{key:j},last?.sets[j]&&h('small',{className:'lastSet'},'上次 · '+(+last.sets[j].kg?last.sets[j].kg+' kg':'自重')+' × '+last.sets[j].reps+' 次'),h('div',{className:'setRow'},j+1,num('重量',s.kg,kg=>patchSet(j,{kg}),'自重'),num('次数',s.reps,reps=>patchSet(j,{reps}),'必填'),btn('−',()=>patch(a.id,{sets:a.sets.filter((_,n)=>j!==n)}),'',{disabled:a.sets.length===1,'aria-label':'删除第'+(j+1)+'组'})))),
     btn('＋ 下一组',()=>patch(a.id,{sets:[...a.sets,{...a.sets.at(-1)}]}),'wide')))
  }),
  h(Library,{react,pose:Pose,add:(name,timed)=>put([...rows,emptyRow(name,timed)])}),btn('＋ 添加动作',()=>newRow(),'wide addMove'),
  h('div',{className:'recent'},[...new Set([...names,'坐姿髋外展','哑铃高脚杯深蹲','哑铃弓步蹲','坐姿器械腿弯举','坐姿腿内收','臀推','跑步','拉伸'])].map(name=>btn(name,()=>put([...rows,emptyRow(name,recent.find(a=>a.name===name)?.timed??['跑步','拉伸'].includes(name))]),'',{key:name}))),
  !validLog(rows)&&h('p',{role:'status'},'请补全动作名和次数或分钟，重量留空表示自重。'),
  h('small',null,db.heat?'动作明细不重复计时。热量按整场有效时长估算。':'动作明细不重复计时。'))
}
