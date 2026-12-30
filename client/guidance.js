import courses from './courses.js'
export const coaches=['帕梅拉 · Pamela Reif','安娜 · growingannanas','Jo 姐 · growwithjo']
const handles=['PamelaRf1','growingannanas','growwithjo']
export function expand(library){
 const seen=new Set(library.map(x=>x.url))
 const counters=[0,0,0]
 for(const [id,i,min,title,low,gear,level] of courses){
  const url='https://www.youtube.com/watch?v='+id
  if(seen.has(url))continue
  seen.add(url)
  library.push({url,title:title+' · '+String(++counters[i]).padStart(2,'0'),by:coaches[i],min,gear:gear||undefined,jump:low?'无跳跃':undefined,level,archiveCourse:true})
 }
 return counters
}
export function dailyRank(items,db,day){
 const training=db.list.filter(e=>e.k===1&&e.d<=day).sort((a,b)=>(b.d+b.time).localeCompare(a.d+a.time))
 const period=db.on[3]&&db.list.some(e=>e.k===3&&e.d<=day&&day<=(e.end||e.d))
 const latest=training.find(e=>e.d===day&&e.feeling)?.feeling
 const easy=['想轻练','有不适'].includes(latest)||db.filter.energy==='有点累'
 const gentle=easy||period&&db.filter.energy!=='充沛'
 const coached=new Map(items.map(x=>[x.v.url,x.v]))
 const prior=training.filter(e=>coached.has(e.source)&&/刚好|太难/.test(e.note||'')).slice(0,25)
 for(const item of items){
  const v=item.v
  let points=0,hints=[]
  if(gentle&&v.level==='轻松'){points+=7;hints.push(easy?'结合今天的精力和体感，优先舒缓':'今天有经期记录，提供舒缓选项')}
  if(gentle&&v.jump==='无跳跃'){points+=3;hints.push('低冲击选择')}
  if(gentle&&v.level==='挑战')points-=12
  if(v.url.includes('youtube.com'))points+=1
  // Local nearest-neighbour preference from rated workouts only.
  const near=prior.map(e=>{
   const x=coached.get(e.source)
   return {sim:(v.by&&x.by===v.by?3:0)+(v.level&&x.level===v.level?2:0)+(Math.abs(x.min-v.min)<=5?1:0),good:e.note.includes('刚好')}
  }).filter(a=>a.sim>=4).sort((a,b)=>b.sim-a.sim).slice(0,3)
  if(near.length){
   const score=near.reduce((s,n)=>s+(n.good?1:-1),0)/near.length
   points+=score*3
   if(score>0)hints.push('类似课程曾反馈刚好')
  }
  item.score+=points
  item.reason=[...hints,item.reason].join(' · ')
 }
 return items.sort((a,b)=>b.score-a.score)
}
export function Channels({react:R,db,day}){
 const h=R.createElement
 const period=db.on[3]&&db.list.some(e=>e.k===3&&e.d<=day&&day<=(e.end||e.d))
 const discomfort=db.list.some(e=>e.k===1&&e.d===day&&e.feeling==='有不适')
 return h('details',{className:'guideInfo'},h('summary',null,'今日推荐依据 · YouTube 频道'),
 h('p',null,discomfort?'今天记录了不适，可先休息，不必完成训练。':period?'今天有经期记录。按自己的舒适度选择，可随时调整精力。':'根据时长、精力和训练反馈在本机排序。'),
 h('small',null,'只使用实记日期和训练反馈。课程按公开标题归类，非视频内容识别。点击频道查看最新及全部上传。'),
 ...handles.map((handle,i)=>h('a',{key:handle,href:'https://www.youtube.com/@'+handle+'/videos',target:'_blank',rel:'noreferrer'},coaches[i])))
}
