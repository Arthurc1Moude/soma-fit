import {lookupProducts} from './products.js'
export function nutrients(data){
 return (data.foods||[]).flatMap(f=>{
  const energy=[1008,2048,2047].map(id=>f.foodNutrients?.find(n=>n.nutrientId===id&&n.unitName?.toUpperCase()==='KCAL')).find(Boolean)
  if(!energy||!Number.isFinite(energy.value)||energy.value<0||energy.value>950||!Number.isInteger(f.fdcId)||!f.description)return []
  return [{id:'u'+f.fdcId,name:f.description,unit:'克',grams:100,rate:energy.value,source:'USDA FoodData Central',desc:f.dataType,url:'https://fdc.nal.usda.gov/food-details/'+f.fdcId+'/nutrients'}]
 })
}
const cache=new Map()
async function ingredients(query,signal){
 if(cache.has(query))return cache.get(query)
 const url=new URL('https://api.nal.usda.gov/fdc/v1/foods/search')
 url.search=new URLSearchParams({api_key:'DEMO_KEY',query,pageSize:'12',dataType:'Foundation,SR Legacy,Survey (FNDDS)'})
 const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error()
 const items=nutrients(await r.json())
 if(cache.size>=60)cache.delete(cache.keys().next().value)
 cache.set(query,items)
 return items
}
export function autoSearch(term,local,show,notice,controller,delay=700){
 const {signal}=controller
 let timeout
 const timer=setTimeout(async()=>{
  if(signal.aborted)return
  notice('正在联网查找…')
  const seen=new Set(local.map(x=>x.id)),rows=[]
  let success=0
  const jobs=[lookupProducts(term,signal)]
  if(/[a-z]/i.test(term))jobs.push(ingredients(term,signal))
  timeout=setTimeout(()=>{if(!signal.aborted){notice(rows.length?'':'联网较慢，可先使用本地食物库。');controller.abort()}},12000)
  await Promise.allSettled(jobs.map(async job=>{
   const items=await job
   if(signal.aborted)return
   success++
   for(const item of items)if(!seen.has(item.id)){seen.add(item.id);rows.push(item)}
   if(rows.length){show([...rows]);notice('')}
  }))
  clearTimeout(timeout)
  if(!signal.aborted&&!rows.length)notice(success?(local.length?'':'未找到更多联网结果。'):'联网暂不可用，可继续使用本地食物库。')
 },delay)
 signal.addEventListener('abort',()=>{clearTimeout(timer);clearTimeout(timeout)},{once:true})
}
