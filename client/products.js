// Open Food Facts product search. No meal, account, or health fields forwarded.
export function products(data){
 const result=[]
 for(const p of data.products||[]){
  const name=String(p.product_name_zh||p.product_name||p.product_name_en||'').trim()
  const rate=p.nutriments?.['energy-kcal_100g']
  if(!name||rate==null||rate===''||!Number.isFinite(+rate)||+rate<0||+rate>950||!/^\d{4,18}$/.test(p.code))continue
  const brand=String(p.brands||'').slice(0,55)
  result.push({name:(name+(brand?' · '+brand:'')).slice(0,150),rate:+rate,grams:100,unit:'克',id:'off'+p.code,source:'Open Food Facts',desc:'包装标示参考值 · 请核对商品标签',url:'https://world.openfoodfacts.org/product/'+p.code})
 }
 return result
}
export function productURL(q){
 const url=new URL('https://world.openfoodfacts.org/cgi/search.pl')
 url.search=new URLSearchParams({search_terms:q,search_simple:'1',action:'process',json:'1',page_size:'24',fields:'code,product_name_zh,product_name,product_name_en,brands,nutriments'})
 return url
}
export async function lookupProducts(q,signal){
 const key='soma-off-'+q.toLowerCase()
 try{const old=JSON.parse(sessionStorage.getItem(key));if(old&&Date.now()-old.time<3600000)return old.items}catch{}
 const options={signal,credentials:'omit',referrerPolicy:'no-referrer'}
 let items
 try{
  const res=await fetch(productURL(q),options)
  if(!res.ok)throw Error()
  items=products(await res.json())
 }catch(error){
  if(signal.aborted)throw error
  const r=await fetch('/api/foods?q='+encodeURIComponent(q),{signal})
  if(!r.ok)throw Error()
  items=(await r.json()).items
 }
 try{sessionStorage.setItem(key,JSON.stringify({time:Date.now(),items}))}catch{}
 return items
}
