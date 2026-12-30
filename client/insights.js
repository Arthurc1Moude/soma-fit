export function localMeal(time=new Date().toTimeString().slice(0,5)){
 const hour=Number(time.split(':')[0])
 if(hour>=5&&hour<10)return '早餐'
 if(hour>=11&&hour<14)return '午餐'
 if(hour>=17&&hour<21)return '晚餐'
 return '加餐'
}
export function Phases({react,demo,ranges}){
 const h=react.createElement
 return h('section',{className:'phaseList'},
 h('h3',null,demo?'演示 · 阶段估算':'阶段估算'),
 ...['易孕窗口','可能排卵期','可能黄体期后段'].map((label,i)=>h('div',{key:label},h('span',null,label),h('b',null,ranges[i]))),
 h('p',null,'易孕窗口包含可能排卵期。日期仅供参考，不能用于避孕。'))
}
