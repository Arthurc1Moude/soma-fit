export function weight(db,day){
 if(!db.on[2]||!db.weight)return 0
 return Number(db.list.filter(a=>a.k===2&&a.d<=day).sort((a,b)=>(b.d+b.time+b.created).localeCompare(a.d+a.time+a.created))[0]?.v)||0
}
export function burn(entry,kg){
 if(!(kg>0))return null
 const met=entry.met||([[/跑步|慢跑|running/i,8],[/骑行|单车|cycling/i,6],[/瑜伽|yoga/i,2.5],[/普拉提|pilates/i,3],[/拉伸|stretch/i,2.3],[/步行|散步|walk/i,3.5],[/力量|strength/i,3.5],[/有氧|cardio/i,6]].find(([pattern])=>pattern.test(entry.name))?.[1]??4)
 return Math.round((met-1)*3.5*kg/200*(entry.seconds!=null?entry.seconds/60:Number(entry.v)))
}
export function energy(db,day){
 const rows=db.list.filter(e=>e.d===day),food=rows.filter(e=>e.k===0),moves=rows.filter(e=>e.k===1)
 const kg=weight(db,day),base=+db.dailyBase||0
 const intake=food.length&&food.every(e=>e.v!==''&&e.v!=null&&Number.isFinite(+e.v))?Math.round(food.reduce((s,e)=>s+Number(e.v),0)):null
 const active=moves.length&&!kg?null:moves.reduce((s,e)=>s+burn(e,kg),0)
 const total=base&&active!=null?base+active:null
 return {intake,active,total,kg,base,net:total!=null&&intake!=null?intake-total:null}
}
export function Balance({db,day,save,react}){
 const h=react.createElement,{intake,active,total,kg,base,net}=energy(db,day)
 const [value,set]=react.useState(base||''),[msg,info]=react.useState('')
 const label=net==null?'全天热量差':net>0?'预计盈余':net<0?'预计缺口':'预计持平'
 const hint=active==null?'请先在身体测量中记录体重并开启显示':!base?'设置日常消耗后查看盈余或缺口':intake==null?'记录饮食并补全每餐热量后可估算':''
 const stat=(name,n)=>h('div',{key:name},h('small',null,name),h('strong',null,n??'—'))
 return h('section',{className:'energy'},
 h('div',{className:'enTitle'},label,h('small',null,'kcal · 估算')),
 net!=null&&h('div',{className:'enNum'},(net>0?'+':'')+net.toLocaleString('en-US')),
 (intake!=null||active!=null||total!=null)&&h('div',{className:'enStats'},stat('饮食摄入',intake),stat('运动净消耗',active),stat('全天消耗',total)),
 hint&&h('p',null,hint),
 h('details',null,h('summary',null,h('span',null,base?'日常消耗 '+base+' kcal':'设置日常消耗'),h('span',null,base?'调整与说明':'去设置')),
 h('form',{onSubmit:e=>{e.preventDefault();save({dailyBase:Number(value)||0});e.currentTarget.closest("details").open=false;info(value?'已更新，适用于全部日期':'已清除')}},
 h('label',null,'不含训练的全天消耗（kcal）',h('input',{type:'number',min:1,max:15000,placeholder:'输入数值，留空清除',value,onChange:e=>{set(e.target.value);info('')}})),
 h('button',{className:'wide',type:'submit'},'保存设置'),h('small',{role:'status'},msg)),
 h('details',null,h('summary',null,'久坐成人 · 估算参考值'),
 h('form',{onSubmit:e=>{e.preventDefault();const data=new FormData(e.target);set(Math.round(1.2*(10*Number(data.get('kg'))+6.25*Number(data.get('cm'))-5*Number(data.get('age'))+Number(data.get('sex')))));info('已填入参考值，确认后请保存')}},
 ...[['年龄（岁）','age',18,100],['身高（cm）','cm',100,250],['体重（kg）','kg',25,350]].map(([title,name,min,max])=>h('label',{key:name},title,h('input',{name,type:'number',required:true,min,max,step:name==='age'?1:0.1,defaultValue:name==='kg'&&kg?kg:''}))),
 h('label',null,'公式参数',h('select',{name:'sex',required:true,defaultValue:''},h('option',{value:''},'请选择'),h('option',{value:-161},'女性'),h('option',{value:5},'男性'))),
 h('button',{className:'wide'},'填入估算值'),h('p',null,'Mifflin–St Jeor 静息代谢 × 1.2，适用于一般久坐成人。仅保存计算结果，运动估算另取身体记录。'))),
 h('p',null,'按已记录饮食与全天预计消耗计算。全天消耗 = 日常消耗 + 运动净消耗。请勿填入含训练的总消耗。热量差 = 摄入 − 全天消耗，漏记饮食或运动会影响结果。'),
 h('p',null,'手动选择全程强度时，轻松、适中、较高分别按 2.5、4、6 MET，自动按运动名称匹配。运动按当日或此前最近体重估算。净消耗 = (MET − 1) × 3.5 × kg × 分钟 ÷ 200。步行和力量 3.5，跑步 8，骑行和有氧 6，普拉提 3，瑜伽 2.5，拉伸 2.3，未识别项目按 4。实际消耗受强度影响。')))
}
