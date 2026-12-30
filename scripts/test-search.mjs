import {autoSearch} from '../client/search.js'
import {strict as assert} from 'node:assert'
import {setTimeout as wait} from 'node:timers/promises'
const requests=[],shown=[]
globalThis.fetch=async url=>{
 const q=url.searchParams.get('query')||url.searchParams.get('search_terms')
 requests.push(q)
 if(q==='slow')await wait(60)
 if(q==='bad')throw Error()
 return Response.json({products:[{code:'1234567',product_name:q,nutriments:{'energy-kcal_100g':42}}],foods:[{fdcId:123,description:q,foodNutrients:[{nutrientId:1008,unitName:'KCAL',value:63}]}]})
}
let status=''
function run(q){
 const c=new AbortController()
 autoSearch(q,[],list=>shown.push(list),msg=>status=msg,c,5)
 return c
}
run('typing').abort()
const old=run('slow')
await wait(20)
old.abort()
run('apple')
await wait(90)
assert(!requests.includes('typing'))
assert.equal(shown.at(-1).length,2)
assert(shown.flat().every(x=>x.name==='apple'))
run('bad')
await wait(30)
assert(status.includes('本地食物库'))
console.log('Automatic search, cancellation and fallback passed')
