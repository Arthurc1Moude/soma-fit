import assert from 'node:assert/strict'
import fs from 'node:fs'
import {catalog,findFoods,kcalFor,total} from '../client/foods.js'
import {Meal} from '../client/meal.js'
const bundle=fs.readFileSync('client/assets/index-DxS17n8a.js','utf8')
function data(name){
 const start=bundle.indexOf(name+'=[')+name.length+1
 return JSON.parse(name==='cs'?bundle.slice(start,bundle.indexOf(',...uM',start))+']':bundle.slice(start,bundle.indexOf(']]',start)+2))
}
const cs=[...data('cs'),...data('uM')],cg=new Set(cs.map(a=>a[0])),fg=new Map()
cs.push(...data('sM').filter(a=>!cg.has(a[0])))
const local=catalog(cs,cg,fg)
for(const q of ['花生酱','peanut butter','Peanut Butter','花生醬']){
 const found=findFoods(local,q)
 assert(found.length>0)
 assert.equal(found[0].name,'花生酱')
 assert.equal(kcalFor(found[0],16,true),96)
}
assert(findFoods(local,'鸡蛋').length>0)
assert(findFoods(local,'egg').length>0)
assert(findFoods(local,'','常用').some(a=>a.name==='花生酱'))
let index=0,states=[],saved
globalThis.requestAnimationFrame=()=>{}
const react={useState(init){const n=index++;if(!(n in states))states[n]=init;return [states[n],v=>states[n]=v]},useMemo:f=>f(),useRef:()=>({}),useEffect(){},createElement:(type,props,...children)=>({type,...props,children})}
function render(){
 index=0
 return Meal({react,cs,cg,fg,entry:{id:'new',k:0,meal:'午餐',d:'2026-01-01',time:'12:30'},meals:['早餐','午餐'],db:{list:[],heat:true},batch:rows=>saved=rows})
}
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.children?[n,...nodes(n.children)]:[]
const click=t=>{
 const b=nodes(render()).find(n=>n.type==='button'&&JSON.stringify(n.children).includes(t))
 assert(b,t);b.onClick()
}
click('花生酱');click('加入并继续选');click('水煮鸡蛋')
render().onSubmit({preventDefault(){}})
assert.equal(saved.length,2)
assert.equal(new Set(saved.map(a=>a.id)).size,2)
assert.equal(total(saved),174)
assert(saved.every(a=>a.meal==='午餐'&&a.time==='12:30'))
console.log('Local search, portions and multi-food save passed')
const categoryNames=c=>findFoods(local,'',c).map(f=>f.name)
assert.deepEqual(categoryNames('乳品').slice(0,3),['全脂牛奶','酸奶','淡奶油'])
assert.deepEqual(categoryNames('豆类').slice(0,3),['豆腐（代表值）','豆浆','毛豆'])
assert.equal(categoryNames('水产')[0],'虾仁')
assert.equal(categoryNames('蛋白')[0],'水煮鸡蛋')
assert(!local.some(f=>f.category==='果蔬'))
assert(categoryNames('水果').includes('苹果'))
assert(categoryNames('蔬菜').includes('樱桃番茄［小西红柿］'))
assert(!categoryNames('水果').includes('樱桃番茄［小西红柿］'))
assert(findFoods(local,'扁豆（干）').length)
console.log('Category and familiarity checks passed')
