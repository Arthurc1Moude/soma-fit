export const minutes=e=>Number.isFinite(e.seconds)?e.seconds/60:Number(e.v)||0
export const roundTime=v=>Number(v.toFixed(2))
export function Timeline({react,entries,open,day,db,measure,burn,kg}){
 const h=react.createElement
 const slots=['凌晨','上午','下午','晚上']
 const section=e=>e.k===3||!e.time?4:Math.min(3,Math.floor(Number(e.time.slice(0,2))/6))
 return h('section',{className:'dayList'},...[3,2,1,0,4].map(key=>{
 const rows=entries.filter(e=>section(e)===key)
 if(!rows.length)return null
 return h('section',{key},h('h3',null,slots[key]||'全天'),rows.map(e=>{
 const value=e.k===0?db.heat&&e.v?Math.round(+e.v)+' kcal':'':e.k===1?roundTime(minutes(e))+' 分钟':e.k===3?('第 '+(1+Math.round((Date.parse(day)-Date.parse(e.d))/86400000))+' 天'):e.k===2&&!db.weight?'已记录':measure(+e.v,e.name,db)
 const sub=[e.k===0&&e.name&&e.meal,e.k===1&&e.rows?.map(a=>a.name).join('、'),e.k===1&&db.heat&&kg&&'约 '+burn(e,kg)+' kcal',e.feeling,e.note].filter(Boolean).join(' · ')
 return h('button',{key:e.id,onClick:()=>open(e.k,e)},h('time',null,key===4?'全天':e.time),h('span',null,e.k===3?'经期':e.name||e.meal||'饮食',sub&&h('small',null,sub)),h('b',null,value))
 }))
 }))
}
