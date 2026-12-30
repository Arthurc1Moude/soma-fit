export function datePair(days,start,end,rows,metric){
 const unique=[...new Set(days)].sort()
 const newer=unique.includes(end)?end:unique.at(-1)
 const prior=unique.filter(d=>d<newer)
 const old=unique.includes(start)?start:prior.filter(d=>rows.some(r=>r.d===d&&r.name===metric)).at(-1)||prior.at(-1)||newer
 return [old,newer].sort()
}
export function CycleKey({react:R}){
 const h=R.createElement
 return h('span',{className:'cycleKey'},...['易孕窗口','可能排卵','可能黄体','窗口外'].map((c,i)=>h('span',{key:c},h('i',{className:c}),['易孕窗口','预计排卵期','预计黄体期','窗口外'][i])),h('small',null,'日期为估算，不能用于避孕。'))
}
