import exercises from './exercises.js'
export const common={
 '臀腿':['坐姿髋外展','坐姿腿内收','哑铃高脚杯深蹲','杠铃深蹲','徒手深蹲','哑铃深蹲','哑铃弓步蹲','反向弓步蹲','保加利亚分腿蹲','罗马尼亚硬拉','杠铃硬拉','哑铃硬拉','臀推','臀桥','单腿臀桥','坐姿器械腿弯举','坐姿腿屈伸','器械腿举','站姿提踵','绳索后踢腿','相扑深蹲','史密斯深蹲','哈克深蹲','壶铃硬拉','单腿硬拉','弹力带侧步'],
 '背部':['高位下拉','反握高位下拉','宽握高位下拉','坐姿划船','坐姿绳索划船','杠铃俯身划船','单臂哑铃划船','哑铃俯身划船','引体向上','辅助引体向上','直臂下压','绳索面拉','山羊挺身'],
 '胸部':['杠铃卧推','哑铃卧推','上斜哑铃卧推','俯卧撑','跪姿俯卧撑','器械推胸','蝴蝶机夹胸','哑铃飞鸟','绳索夹胸'],
 '肩臂':['哑铃肩推','杠铃推举','坐姿哑铃推举','哑铃侧平举','哑铃前平举','俯身飞鸟','哑铃弯举','杠铃弯举','锤式弯举','绳索弯举','绳索下压','过顶臂屈伸','哑铃耸肩','反向飞鸟','集中弯举'],
 '核心':['卷腹','仰卧起坐','仰卧抬腿','平板支撑','侧平板支撑','死虫式','俄罗斯转体','登山跑','鸟狗式','悬垂举腿'],
 '有氧':['跑步','爬楼机','动感单车','划船机','跳绳','椭圆机','坡度走','游泳','拉伸']
}
const curated=Object.entries(common).flatMap(([area,names])=>names.map(name=>[name,area,'',area==='有氧'||name.includes('支撑')]))
export function findMoves(area,search){
 const term=search.trim().toLowerCase()
 return (area==='全部'?[...curated,...exercises]:area==='国际库'?exercises:curated.filter(row=>row[1]===area))
 .filter(row=>row.slice(0,3).join(' ').toLowerCase().includes(term))
}
export function Library({react:R,add,pose}){
 const h=R.createElement,[area,group]=R.useState('全部'),[term,query]=R.useState(''),[count,limit]=R.useState(10)
 const panel=R.useRef(null)
 const results=findMoves(area,term)
 return h('details',{className:'gymLibrary',ref:panel},h('summary',null,'动作库 · '+curated.length+' 个常用动作'),
 h('input',{type:'search',value:term,placeholder:'搜动作、部位、器械或英文',onKeyDown:e=>{if(e.key==='Enter')e.preventDefault()},onChange:e=>{query(e.target.value);limit(10)}}),
 h('div',{className:'recent'},['全部',...Object.keys(common),'国际库'].map(c=>h('button',{key:c,type:'button','aria-pressed':area===c,onClick:()=>{group(c);limit(10)}},c))),
 h('small',null,results.length+' 条匹配 · 国际库含 '+exercises.length+' 条 Free Exercise DB 动作。动画为动作类型示意。'),
 h('div',{className:'gymResults'},...results.slice(0,count).map(([name,focus,gear,timed],i)=>h('button',{type:'button',key:name+i,onClick:()=>{add(name,!!timed);panel.current.open=false;requestAnimationFrame(()=>panel.current.closest('.notebook')?.querySelector('article:last-of-type')?.scrollIntoView({block:'center'}))}},
 h(pose,{h,name}),h('span',null,name,h('small',null,[focus,gear,timed?'计时':'按组'].filter(Boolean).join(' · '))),h('b',null,'＋'))),
 results.length>count&&h('button',{type:'button',className:'wide',onClick:()=>limit(count+20)},'更多动作')),
 !results.length&&h('p',null,'可用「添加动作」自定义名称。'))
}
