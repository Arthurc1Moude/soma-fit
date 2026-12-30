import {Animated} from "./poses.js"
export function Pose({h,name}){
 if(name&&!(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches))return h(Animated,{h,name})
 const squat=/深蹲/.test(name),lunge=/弓步|箭步/.test(name),seated=/坐姿|髋|腿弯举|内收/.test(name)
 const head=squat?35:lunge?32:30,neck=squat?22:lunge?21:19
 const path=(d,stroke,width)=>h('path',{d,fill:'none',stroke,strokeWidth:width,strokeLinecap:'round',strokeLinejoin:'round'})
 const skin='#bf8971',ink='#50444a'
 return h('svg',{viewBox:'0 0 64 72',className:'pose','aria-hidden':true},
 h('rect',{width:64,height:72,rx:12,fill:'#ede8e5'}),
 h('ellipse',{cx:32,cy:64,rx:24,ry:2.3,fill:'#dbd3cf'}),
 seated&&path('M13 25v19h22M23 44v18M13 62h26','#998d89',3),
 path(squat?'M24 42L42 41 38 60':lunge?'M30 40L16 55 6 59':seated?'M24 40L36 41 30 58':'M30 36L22 47 18 60','#827078',7),
 path(squat?'M25 42L46 40 43 60':lunge?'M30 40L49 40 49 60':seated?/外展/.test(name)?'M24 40L49 37 54 58':'M24 40L44 42 43 59':'M30 36L39 47 42 60',ink,7),
 path(squat?'M40 62h10':lunge?'M47 62h9M5 58v5':seated?/外展/.test(name)?'M53 60h7M29 60h7':'M42 61h8M30 60h7':'M16 62h7M41 62h7','#faf9f6',4),
 path('M'+head+' '+neck+'L'+(squat?24:lunge?30:seated?24:30)+' '+(squat?41:lunge||seated?39:36),'#ac736c',11),
 path('M'+head+' '+(neck-5)+'v4',skin,4),
 h('circle',{cx:head+1,cy:neck-10,r:5.4,fill:skin}),
 path('M'+(head-2)+' '+(neck-7)+'q-4 -10 6 -6','#493a38',4),
 h('circle',{cx:head-5,cy:neck-14,r:3.6,fill:'#493a38'}),
 path(squat?'M35 22L36 34 44 24':lunge?'M32 21L32 40':seated?'M30 19L30 31 38 38':'M30 20L20 31 12 23M31 20L40 31 48 23',skin,4),
 !seated&&path(squat?'M40 23h8':lunge?'M27 41h10':'M7 22h10M43 22h10',ink,5))
}
export function Records({h,rows}){
 return h('div',{className:'setSummary'},rows.map(a=>h('div',{className:'exerciseLine',key:a.id},h(Pose,{h,name:a.name}),h('div',null,h('b',null,a.name),h('small',null,a.timed?'计时':a.sets.length+' 组')),h('div',{className:'numbers'},a.timed?a.minutes+' 分钟'+(a.km?' · '+a.km+' km':''):a.sets.map((s,j)=>h('div',{key:j},h('span',null,+s.kg?s.kg+' kg':'自重'),h('span',null,s.reps+' 次')))))))
}
export function emptyRow(name,timed=false){
 return {id:crypto.randomUUID(),name,timed,minutes:'',km:'',sets:[{kg:'',reps:''}]}
}
