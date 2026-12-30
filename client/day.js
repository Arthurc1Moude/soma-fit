export const minutes=e=>Number.isFinite(e.seconds)?e.seconds/60:Number(e.v)||0
export const roundTime=v=>Number(v.toFixed(2))
export function groupDay(entries){
 const groups=new Map()
 for(const e of entries){
  const title=e.k===0?e.meal||'饮食':e.k===1?'运动':e.k===3?'生理周期':'身体测量'
  if(!groups.has(title))groups.set(title,[])
  groups.get(title).push(e)
 }
 return [...groups].map(([title,rows])=>({title,rows:rows.sort((a,b)=>(b.time||'').localeCompare(a.time||''))}))
 .sort((a,b)=>(b.rows[0].time||'').localeCompare(a.rows[0].time||''))
}
export function Timeline({react,entries,open,day,db,measure,burn,kg}){
 const h=react.createElement,groups=groupDay(entries)
 const render=({title,rows})=>{
  const first=rows[0],n=rows.length,limit=entries.length>6?1:2
  const period=e=>'第 '+(1+Math.round((Date.parse(day)-Date.parse(e.d))/86400000))+' 天'
  const sum=first.k===0?(db.heat&&rows.every(e=>e.v!==''&&e.v!=null)?Math.round(rows.reduce((a,e)=>a+Number(e.v),0))+' kcal':n+' 项'):
   first.k===1?roundTime(rows.reduce((a,e)=>a+minutes(e),0))+' 分钟':first.k===3?period(first):n+' 项'
  function row(e){
   const value=e.k===0?db.heat&&e.v?Math.round(+e.v)+' kcal':'':e.k===1?roundTime(minutes(e))+' 分钟':e.k===3?period(e):e.k===2&&!db.weight?'已记录':measure(+e.v,e.name,db)
   const sub=[e.k===1&&e.rows?.map(a=>a.name).join('、'),e.k===1&&db.heat&&kg&&'约 '+burn(e,kg)+' kcal',e.feeling,e.note].filter(Boolean).join(' · ')
   return h('button',{key:e.id,onClick:()=>open(e.k,e)},h('time',null,e.k===3?'全天':e.time),h('span',null,e.k===3?'经期':e.name||e.meal||'饮食',sub&&h('small',null,sub)),h('b',null,n===1&&[0,1,3].includes(e.k)?'':value))
  }

  const slots=[...new Set(rows.map(e=>e.k===3||!e.time?'全天':['凌晨','上午','下午','晚上'][Math.floor(+e.time.slice(0,2)/6)]))];const slot=slots.length>1?slots.at(-1)+' – '+slots[0]:slots[0]
  return h('section',{className:'dayGroup',key:day+title},
   h('header',null,h('strong',null,title),h('small',null,slot),h('b',null,sum)),
   rows.slice(0,limit).map(row),
   n>limit&&h('details',null,h('summary',null,h('span',null,'另有 '+(n-limit)+' 项'),h('span',null,'收起明细')),rows.slice(limit).map(row)))
 }
 return h('section',{className:'dayList grouped',key:day},groups.slice(0,4).map(render),
  groups.length>4&&h('details',{className:'earlier'},h('summary',null,h('span',null,'更早的记录 · '+(groups.length-4)+' 组'),h('span',null,'收起早前记录')),groups.slice(4).map(render)))
}
