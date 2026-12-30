import {lookupProducts} from "./products.js"
import {displayName,catalog,findFoods,translate,total,kcalFor} from './foods.js?v=13'
export function Meal({react:R,entry,db,submit,batch,remove,ai,illustration,cs,cg,fg,meals,today,error}){
 const h=R.createElement,use=R.useState,heat=db.heat,editing=db.list.some(e=>e.id===entry.id)
 const [meta,setMeta]=use({meal:entry.meal||'午餐',time:entry.time,d:entry.d})
 const [query,search]=use(''),[cat,category]=use('常用'),[count,limit]=use(24)
 const [cart,put]=use([]),[cur,select]=use(editing?entry:null),[qty,amount]=use(String(entry.quantity??1)),[grams,byGram]=use(!!entry.gramsMode)
 const [online,results]=use(null),[status,message]=use(''),[manual,setManual]=use(false)
 const ref=R.useRef(),abort=R.useRef()
 const base=R.useMemo(()=>catalog(cs,cg,fg),[cs])
 const history=R.useMemo(()=>db.list.filter(e=>e.k===0&&e.name).sort((a,b)=>b.created.localeCompare(a.created)),[db.list])
 const recent=[...new Set(history.map(e=>e.name))].slice(0,4).map(name=>history.find(e=>e.name===name))
 const items=R.useMemo(()=>findFoods(base,query,cat,history),[base,query,cat,history])
 const jump=()=>requestAnimationFrame(()=>ref.current?.closest('dialog')?.scrollTo(0,0))
 R.useEffect(()=>()=>abort.current?.abort(),[])
 const button=(label,fn,cls='',opts={})=>h('button',{type:'button',className:cls,onClick:fn,...opts},label)
 const clear=()=>{abort.current?.abort();message('');results(null);limit(24)}
 const reset=()=>{clear();search('');select(null);setManual(false);jump()}
 const pick=(food,n,mode)=>{
  abort.current?.abort()
  const gram=mode??(food.grams!=null&&food.kcal==null)
  byGram(gram);amount(String(n??(gram?food.grams:1)));setManual(false)
  select({...entry,name:food.name,food,note:'',source:food.source,v:'',estimate:food.estimate});jump()
 }
 const reuse=e=>{
  if(e.food)pick(e.food,e.quantity,e.gramsMode)
  else{select({...entry,name:e.name,note:e.note,v:heat?e.v:'',source:e.source,estimate:e.estimate});setManual(false);jump()}
 }
 const food=cur?.food,calc=food&&!manual
 const current=cur&&{...cur,...meta,...(calc?{quantity:+qty,gramsMode:grams,note:qty+' '+(grams?'克':food.unit),v:heat?String(kcalFor(food,+qty,grams)):''}:{})}
 const ok=current&&current.name.trim()&&(!calc||(+qty>0&&+qty<=10000))&&(!manual||current.v===''||Number.isFinite(+current.v)&&+current.v>=0)
 const row=()=>({...current,id:editing?entry.id:crypto.randomUUID(),created:editing?entry.created:new Date().toISOString()})
 const add=()=>{if(!ok)return;put([...cart,row()]);reset()}
 const save=e=>{
  e.preventDefault()
  if(cur&&!ok)return
  if(editing){if(cur)submit(row());return}
  const all=cur?[...cart,row()]:cart
  if(all.length)batch(all.map(a=>({...a,...meta})))
 }
 async function lookup(){
  clear();const c=new AbortController;abort.current=c;message('正在查找包装食品…')
  try{
   const timeout=setTimeout(()=>{c.abort();message('查找超时，可重试或使用本地食物库。')},16000)
   const data={items:await lookupProducts(translate(query),c.signal).finally(()=>clearTimeout(timeout))}
   if(c.signal.aborted)return
   results(data.items);message(data.items.length?'':'暂无匹配包装食品，可换品牌或英文名试试。')
  }catch{if(!c.signal.aborted)message('联网查询暂不可用，仍可搜索本地库或手动记录。')}
 }
 const list=rows=>h('div',{className:'mealList',key:cat+query},rows.map(a=>button([h('span',{key:'n'},displayName(a)),h('small',{key:'k'},(heat?Math.round(a.kcal??a.rate)+' kcal / ':'')+(a.kcal==null?'100 g':a.unit))],()=>pick(a),'',{key:a.id})))
 const update=(k,v)=>setMeta({...meta,[k]:v})
 const tab=(v,active,fn)=>button(v,fn,'',{key:v,'aria-pressed':active})
 const raw=()=>{select({...entry,name:query.trim(),source:'手动',note:'',v:'',food:undefined,estimate:undefined});setManual(true);jump()}
 const basket=cart.length>0&&h('section',{className:'basket'},h('strong',null,'本餐已选 · '+cart.length+' 项'+(heat?'　'+(cart.some(e=>!e.v)?'已知 ':'')+total(cart)+' kcal':'')),
 cart.map(a=>h('div',{key:a.id},h('span',null,a.name+' '+a.note),button('移除',()=>put(cart.filter(b=>b.id!==a.id)),'',{'aria-label':'移除'+a.name}))))
 return h('form',{ref,className:'mealForm',onSubmit:save,'data-unsaved':cart.length||undefined},
  h('div',{className:'mealTabs'},meals.map(m=>tab(m,meta.meal===m,()=>update('meal',m)))),
  h('details',null,h('summary',null,meta.d+'　'+meta.time+' · 修改时间'),h('input',{type:'date',required:true,max:today,value:meta.d,onChange:e=>update('d',e.target.value)}),h('input',{type:'time',required:true,value:meta.time,onChange:e=>update('time',e.target.value)})),
  basket,
  !cur?h(R.Fragment,null,
   h('input',{type:'search',value:query,placeholder:'搜食物或品牌，如花生酱、egg','aria-label':'搜索食物',maxLength:65,onKeyDown:e=>{if(e.key==='Enter')e.preventDefault()},onChange:e=>{clear();search(e.target.value)}}),
   !query.trim()&&recent.length>0&&h('section',null,h('h3',null,'最近吃过'),h('div',{className:'mealRecent'},recent.map(e=>button(e.name+' '+e.note,()=>reuse(e),'',{key:e.id})))),
   !query.trim()&&h('div',{className:'mealCategories'},['常用','主食','蔬菜','水果','蛋白','水产','豆类','乳品','饮品','小食','简餐','调味','酱料'].map(c=>button(c,()=>{category(c);limit(12)},'',{key:c,'data-category':c,'aria-pressed':cat===c}))),
   query.trim().length>=2&&h('div',{className:'external'},button('联网查包装食品',lookup,'',{disabled:status.startsWith('正在')}),h('small',null,'仅发送搜索词「'+translate(query)+'」至 Open Food Facts')),
   status&&h('p',{role:'status'},status),
   online?.length>0&&h('section',null,h('h3',null,'Open Food Facts · ODbL'),list(online)),
   h('h3',null,query.trim()?'本地匹配 · '+items.length:cat+'食物'),
   items.length?list(items.slice(0,count)):h('p',null,'未找到匹配，可以换英文名称或手动添加。'),
   items.length>count&&button(query.trim()?'显示更多':'更多'+cat+'与细分品种',()=>limit(count+24),'wide'),
   button(query.trim()?'手动记录「'+query.trim()+'」':'＋ 手动添加食物',raw,'wide'),
   heat&&query.trim()&&h(ai,{key:query,name:query.trim(),accept:a=>pick({name:query.trim(),unit:a.unit,kcal:a.kcal,desc:a.description+' · '+a.grams+' g',source:'Soma AI 估算',estimate:a})}),
   h('small',null,'本地含 USDA SR Legacy、Health Canada 和中国食物成分表。联网商品数据来自 ',h('a',{href:'https://world.openfoodfacts.org/data',target:'_blank',rel:'noopener noreferrer'},'Open Food Facts · ODbL'),'，请以包装为准。')
  ):h(R.Fragment,null,
    button('返回食物库',reset,'backFood'),
    manual?h('label',null,'食物名称',h('input',{required:true,value:cur.name,onChange:e=>select({...cur,name:e.target.value})})):h('h2',null,displayName(cur)),
    calc?h('section',{className:'mealPortion'},
     heat&&h('strong',null,'约 '+current.v+' kcal'),
     grams?h('p',null,heat?'每 100 克 '+food.rate+' kcal':'按克称量'):h('div',{className:'serving'},h(illustration,{kind:food.estimate?.kind||(/杯/.test(food.unit)?'drink':/饭|粥/.test(food.name)?'rice':/面/.test(food.name)?'noodle':'plate'),n:+qty}),h('small',null,heat?food.desc:food.unit)),
     food.rate!=null&&food.kcal!=null&&button(grams?'按份量':'按克数',()=>pick(food,undefined,!grams),'wide'),
     h('label',null,'份量（'+(grams?'克':food.unit)+'）',h('input',{type:'number',min:0.01,max:10000,step:'any',required:true,value:qty,onChange:e=>amount(e.target.value)})),
     h('div',{className:'mealRecent'},(grams?[...new Set([food.grams,10,15,30,50,100])]:[.5,1,1.5,2]).map(n=>tab(n+(grams?' g':food.unit),+qty===n,()=>amount(String(n))))),
     h('small',null,food.url?h('a',{href:food.url,target:'_blank',rel:'noopener noreferrer'},food.source):food.source,food.url?' · '+food.desc:'')
    ):heat&&h('label',null,'热量（kcal，可留空）',h('input',{type:'number',min:0,step:'any',value:cur.v,onChange:e=>select({...cur,v:e.target.value})})),
    !manual&&button(heat?'自填热量或只记名称':'只记名称',()=>{select({...cur,food:undefined,source:'手动',estimate:undefined,note:'',v:''});setManual(true)},'wide')
  ),
  error&&h('p',{role:'alert'},error),
  (cur||cart.length>0)&&h('div',{className:'mealFoot'},cur&&!editing&&button('加入并继续选',add,'',{disabled:!ok}),h('button',{type:'submit',disabled:!!cur&&!ok,className:'btn-primary'},editing?'保存修改':'保存本餐 · '+(cart.length+Number(!!cur))+' 项')),
  editing&&button('删除记录',remove,'wide danger'))
}
