import usda from './usda.js'
const chinese={
 172470:'花生酱',172469:'颗粒花生酱',172458:'低脂花生酱',174266:'含盐花生酱',168588:'杏仁酱',168604:'芝麻酱',168000:'巧克力榛子酱',168597:'腰果酱',171009:'蛋黄酱',172454:'自制鹰嘴豆泥',174289:'鹰嘴豆泥',169640:'蜂蜜',169661:'枫糖浆',171413:'橄榄油',173410:'有盐黄油',170554:'奇亚籽',169414:'亚麻籽',170187:'核桃仁',169426:'盐焗开心果',171705:'牛油果',168917:'熟藜麦',168872:'燕麦麸皮',170894:'无脂希腊酸奶',173420:'菲达奶酪'
}
const portions={172470:16,172469:16,172458:16,174266:16,168588:16,168604:15,168000:15,168597:16,171009:15,172454:30,174289:30,169640:15,169661:15,171413:10,173410:10,170554:10,169414:10,170187:25,169426:25}
const dict={'花生醬':'peanut butter','花生酱':'peanut butter','花生':'peanut','芝麻酱':'tahini','杏仁':'almond','鸡胸':'chicken breast','牛奶':'milk','酸奶':'yogurt','希腊酸奶':'greek yogurt','米饭':'rice cooked','巧克力':'chocolate','蛋白粉':'protein powder','麦片':'cereal','燕麦':'oats','牛肉':'beef','鸡蛋':'egg','黄油':'butter','奶酪':'cheese','芝士':'cheese','面包':'bread','香蕉':'banana','苹果':'apple','蓝莓':'blueberry','三文鱼':'salmon','牛油果':'avocado','豆腐':'tofu','豆浆':'soymilk','红薯':'sweet potato','土豆':'potato','意面':'pasta','沙拉':'salad','鸡肉':'chicken','虾':'shrimp','坚果':'nuts','咖啡':'coffee','饼干':'cookies','冰淇淋':'ice cream','豆类':'beans','藜麦':'quinoa','菠菜':'spinach','橙汁':'orange juice','金枪鱼':'tuna','培根':'bacon','蛋糕':'cake','奶油':'cream','胡萝卜':'carrots','西兰花':'broccoli','玉米':'corn','核桃':'walnuts','酱油':'soy sauce','蘑菇':'mushrooms','草莓':'strawberries'}
export const translate=q=>dict[q.trim()]||q.trim()
const normal=s=>s.toLowerCase().replace(/[，,（）()]/g,' ').trim()
const categories=['主食','蛋白','主食','果蔬','饮品','饮品','主食','简餐','简餐','主食','果蔬','果蔬']
const extra=usda.map(([desc,kcal,id])=>({name:chinese[id]||desc,keywords:normal(desc),category:'国际',rate:kcal,grams:portions[id]||100,unit:'克',source:'USDA SR Legacy · '+id,desc,url:'https://fdc.nal.usda.gov/food-details/'+id+'/nutrients',id:'u'+id}))
const featured=[172470,172469,172458,174266,168588,168604,168000,168597,171009,172454,174289,169640,169661,171413,173410]
export function catalog(cs,cg,fg){
 const basic=cs.map(([name,alias,unit,kcal,desc,cat],i)=>{
 const match=desc.match(/([\d.]+)\s*kcal\/100\s*g/i)
 return {id:'s'+i,name,unit,kcal,desc,keywords:normal(name+' '+alias),category:cat||categories[i],source:fg.has(name)?'示例配方':cg.has(name)?'Health Canada 2008':'中国食物成分表第 6 版',rate:match?+match[1]:undefined,grams:match?Number(desc.match(/([\d.]+)\s*g/)?.[1]||100):undefined}
 })
 return [...basic,...featured.map(id=>({...extra.find(f=>f.id==='u'+id),category:'酱料'})),...extra.filter(f=>chinese[f.id]&&!featured.includes(+f.id.slice(1))).map(f=>({...f,category:({171705:'果蔬',168917:'主食',168872:'主食',170894:'乳品',173420:'乳品'})[f.id]||'小食'}))]
}
export function findFoods(base,query,category,history=[]){
 const q=normal(query)
 if(!q){
  if(category==='常用'){
   const counts=new Map()
   for(const e of history)counts.set(e.name,(counts.get(e.name)||0)+1)
   const picks=['白米饭','水煮鸡蛋','花生酱','牛奶','香蕉','全麦面包','鸡胸脯肉','无脂希腊酸奶','牛油果','燕麦粥','豆腐','苹果']
   return [...new Set([...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)).concat(picks))].map(name=>base.find(f=>f.name===name)).filter(Boolean).slice(0,12)
  }
  return base.filter(f=>f.category===category)
 }
 const words=normal(translate(query)).split(/\s+/)
 const local=base.filter(f=>normal(f.name).includes(q)||f.keywords.includes(q)||words.every(w=>f.keywords.includes(w)))
 const seen=new Set(local.map(f=>f.id))
 const rows=[...local,...extra.filter(f=>!seen.has(f.id)&&words.every(w=>f.keywords.includes(w)))]
 const rank=f=>normal(f.name)===q?0:f.name.startsWith(q)||f.id==='u172470'&&words.join(' ')==='peanut butter'?1:f.keywords.startsWith(words.join(' '))?2:3
 return rows.sort((a,b)=>rank(a)-rank(b))
}
export const kcalFor=(item,qty,grams)=>Math.round(grams?item.rate*qty/100:item.kcal*qty)
export const total=rows=>Math.round(rows.reduce((sum,row)=>sum+Number(row.v||0),0))
