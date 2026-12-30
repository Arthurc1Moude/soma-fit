import {breakfast} from "./breakfast.js"
import usda from './usda.js'
const chinese={170859:"淡奶油",
 172470:'花生酱',172469:'颗粒花生酱',172458:'低脂花生酱',174266:'含盐花生酱',168588:'杏仁酱',168604:'芝麻酱',168000:'巧克力榛子酱',168597:'腰果酱',171009:'蛋黄酱',172454:'自制鹰嘴豆泥',174289:'鹰嘴豆泥',169640:'蜂蜜',169661:'枫糖浆',171413:'橄榄油',173410:'有盐黄油',170554:'奇亚籽',169414:'亚麻籽',170187:'核桃仁',169426:'盐焗开心果',171705:'牛油果',168917:'熟藜麦',168872:'燕麦麸皮',170894:'无脂希腊酸奶',173420:'菲达奶酪'
}
const portions={170859:15,172470:16,172469:16,172458:16,174266:16,168588:16,168604:15,168000:15,168597:16,171009:15,172454:30,174289:30,169640:15,169661:15,171413:10,173410:10,170554:10,169414:10,170187:25,169426:25}
const dict={'花生醬':'peanut butter','花生酱':'peanut butter','花生':'peanut','芝麻酱':'tahini','杏仁':'almond','鸡胸':'chicken breast','牛奶':'milk','酸奶':'yogurt','希腊酸奶':'greek yogurt','米饭':'rice cooked','巧克力':'chocolate','蛋白粉':'protein powder','麦片':'cereal','燕麦':'oats','牛肉':'beef','鸡蛋':'egg','黄油':'butter','奶酪':'cheese','芝士':'cheese','面包':'bread','香蕉':'banana','苹果':'apple','蓝莓':'blueberry','三文鱼':'salmon','牛油果':'avocado','豆腐':'tofu','豆浆':'soymilk','红薯':'sweet potato','土豆':'potato','意面':'pasta','沙拉':'salad','鸡肉':'chicken','虾':'shrimp','坚果':'nuts','咖啡':'coffee','饼干':'cookies','冰淇淋':'ice cream','豆类':'beans','藜麦':'quinoa','菠菜':'spinach','橙汁':'orange juice','金枪鱼':'tuna','培根':'bacon','蛋糕':'cake','奶油':'cream','胡萝卜':'carrots','西兰花':'broccoli','玉米':'corn','核桃':'walnuts','酱油':'soy sauce','蘑菇':'mushrooms','草莓':'strawberries'}
export const translate=q=>dict[q.trim()]||q.trim()
const normal=s=>s.toLowerCase().replace(/[，,（）()]/g,' ').trim()
const categories=['主食','蛋白','主食','果蔬','饮品','饮品','主食','简餐','简餐','主食','果蔬','果蔬']
const extra=usda.map(([desc,kcal,id])=>({name:chinese[id]||desc,keywords:normal(desc),category:'国际',rate:kcal,grams:portions[id]||100,unit:'克',source:'USDA SR Legacy · '+id,desc,url:'https://fdc.nal.usda.gov/food-details/'+id+'/nutrients',id:'u'+id}))
const featured=[172470,172469,172458,174266,168588,168604,168000,168597,171009,172454,174289,169640,169661,171413,173410]
const fruits=new Set(["香蕉","苹果","无糖苹果泥","牛油果","黑莓","蓝莓","樱桃","小橘子","无花果","红西柚","葡萄","猕猴桃","荔枝","芒果","哈密瓜","蜜瓜","西瓜","油桃","橙子","木瓜","桃子","梨","菠萝","草莓","苹果（代表值）","伏苹果","国光苹果","旱苹果","红富士苹果","红香蕉苹果","红星苹果","红玉苹果","红元帅苹果","黄香蕉苹果","黄元帅苹果","金元帅苹果","青香蕉苹果","秋里蒙苹果","香玉苹果","印度苹果","祝光苹果","倭锦苹果","苹果（罐头）","梨（代表值）","梨（巴梨）","长把梨","冬果梨","鹅黄梨","红肖梨","锦丰梨","京白梨","库尔勒香梨","莱阳梨","马蹄黄梨","明月梨","木梨","苹果梨","软梨","苏梅梨","苏木梨","酥梨","酸梨","香梨","雪花梨","雪梨","鸭广梨","鸭梨","早酥梨","紫酥梨","鳄梨","冬果梨（罐头）","梨（糖水罐头）","红果［山里红，大山楂］","红果（干）","海棠果［楸子］","海棠（罐头）","沙果","吊蛋","面蛋","酸刺","蛇果","橙","福橘","橘柑子［宽皮桂］","橘（金橘）［金枣］","芦橘","蜜橘","三湖红橘","橘（四川红橘）","小叶橘","早橘","橘饼","柚［文旦］","柠檬","葡萄柚［西柚］","白粉桃","高山白桃","旱久保桃","桃（黄桃）","金红桃","桃（久保桃）","蒲桃","庆丰桃","晚桃（黄）","五月鲜桃","早桃（黄）","蜜桃","桃（糖水罐头）","李子","李子杏","梅［青梅］","杏","杏（罐头）","布朗","西梅","枣（鲜）","枣（干）","枣（干，大）","枣（金丝小枣）","乐陵枣","密云小枣","黑枣（无核）［乌枣］","黑枣（有核）","酒枣","蜜枣［椰枣］","冬枣","小枣（干）","酸枣","樱桃（野，白刺）","葡萄（代表值）","红玫瑰葡萄","葡萄（巨峰）","葡萄（马奶子）","葡萄（玫瑰香）","紫葡萄","葡萄干","石榴（代表值）","石榴（红粉皮）","石榴（玛瑙）","石榴（青皮）","柿","荷柿","磨盘柿","柿饼","桑葚（代表值）","桑葚（白）","桑葚（红）","桑葚（干）","醋栗［灯笼果］","黑醋栗［黑加仑］","沙棘","中华猕猴桃［毛叶猕猴桃］","草莓［洋莓，凤阳草莓］","红提子葡萄","无花果（干）","芭蕉［甘蕉，板蕉，牙蕉］","菠萝［凤梨，地菠萝］","菠萝蜜［木菠萝］","刺梨［茨梨，木梨子］","番石榴［鸡矢果，番桃］","桂圆","桂圆（干）","桂圆肉","黄皮果","芒果［抹猛果，望果］","木瓜［番木瓜］","人参果","杨梅［树梅，山杨梅］","杨桃","椰子","枇杷","橄榄（白榄）","余柑子［油柑子］","红毛丹","火龙果［仙蜜果、红龙果］","荔枝（干）","榴莲","芒果（大头）","酸木瓜","蒲桃［香果、水石榴］","山竹","香蕉（红皮）","香蕉［甘蕉］","白金瓜","白兰瓜","黄河蜜瓜","金塔寺瓜","灵蜜瓜","麻醉瓜","甜瓜［香瓜］","西瓜（京欣一号）","西瓜（郑州三号）","西瓜（忠于6号，黑皮）","子瓜","小西瓜［地雷瓜］"])
const familiar={
 主食:'白米饭 面条（富强粉，煮） 馒头（代表值） 全麦面包 白吐司 燕麦粥 糙米饭 烤红薯 水煮土豆 米粉 荞麦面 意大利面 原味贝果 鸡蛋面',
 蔬菜:'番茄［西红柿］ 黄瓜（鲜）［胡瓜］ 水煮西兰花 生菜［叶用莴苣］ 菠菜（鲜）［赤根菜］ 胡萝卜 大白菜（代表值） 小白菜［青菜］ 娃娃菜 甜玉米粒 茄子（代表值） 洋葱（鲜）［葱头］ 油麦菜 杏鲍菇 冬瓜 西葫芦 彩椒 丝瓜',
 水果:'苹果 香蕉 橙子 草莓 西瓜 葡萄 蓝莓 梨 芒果 猕猴桃 牛油果 桃子 菠萝 樱桃 小橘子 火龙果［仙蜜果、红龙果］ 柠檬 荔枝 哈密瓜',
 豆类:'豆腐（代表值） 豆浆 毛豆 黄豆 腐竹 豆腐干（代表值） 豆腐脑［老豆腐］ 千张［百页］ 鹰嘴豆 豌豆（煮） 嫩豆腐 无糖豆浆 硬豆腐 豆腐丝 豆浆（甜）',
 乳品:'全脂牛奶 酸奶 淡奶油 奶酪［干酪］ 黄油 低脂牛奶 脱脂牛奶 无脂希腊酸奶 全脂奶粉 奶油 酸奶（低脂） 巧克力牛奶',
 蛋白:'水煮鸡蛋 鸡胸脯肉 煎鸡蛋 牛肉（代表值，fat9g） 鸡腿 猪肉（瘦） 菲力牛排 猪肉（里脊） 炖瘦牛肉 水波蛋 牛肉（里脊肉）［牛柳］ 牛肉（后腱）',
 水产:'虾仁 烤三文鱼 鲈鱼［鲈花］ 草鱼 带鱼［白带鱼、刀鱼］ 鳕鱼（烤） 鱿鱼（鲜，中国枪乌贼）［枪乌贼］ 章鱼［八爪鱼］ 白米虾［水虾米］ 烟熏三文鱼 墨鱼圈 海参',
 饮品:'黑咖啡 拿铁 橙汁 苹果汁 菠萝汁 原味豆奶 巧克力豆奶 速溶黑咖啡 咖啡星冰乐',
 小食:'杏仁 核桃 盐焗腰果 南瓜籽 奇亚籽 核桃仁 盐焗开心果 蔓越莓干 杏干 椰枣 无花果干 巧克力杏仁',
 简餐:'番茄炒蛋 蛋炒饭 鲜肉水饺 牛油果吐司 鸡肉炒饭 鸡肉炒面 鸡胸肉沙拉 芝士披萨 馄饨汤 鸡汤拉面 西兰花炒牛肉 牛肉沙拉',
 调味:'橄榄油 花生油 菜籽油 芝麻油［香油］ 玉米油 椰子油 葵花子油 豆油 色拉油 辣椒油',
 酱料:'花生酱 芝麻酱 蛋黄酱 蜂蜜 杏仁酱 巧克力榛子酱 鹰嘴豆泥 腰果酱 枫糖浆 颗粒花生酱 低脂花生酱 含盐花生酱'
}
const ranks=Object.fromEntries(Object.entries(familiar).map(([key,s])=>[key,new Map(s.split(' ').map((name,i)=>[name,i]))]))
function classify(f){
 let c=f.category
 if(c==='果蔬')c=fruits.has(f.name)?'水果':'蔬菜'
 if(/^(全脂|低脂|脱脂|半脱脂|巧克力)牛奶$/.test(f.name)||f.name==='淡奶油')c='乳品'
 if(['硬豆腐','嫩豆腐','毛豆','鹰嘴豆','水煮扁豆','无糖豆浆'].includes(f.name))c='豆类'
 if(['烤三文鱼','烟熏三文鱼'].includes(f.name))c='水产'
 if(f.name==='菠萝蜜')c='水果'
 return {...f,category:c}
}
function priority(f){
 return ranks[f.category]?.get(f.name)??(40+f.name.length+(/干|脱水|罐头|工业|粉|代表值/.test(f.name)?30:0))
}
const labels={'全脂牛奶':'牛奶（全脂）','淡奶油':'奶油（淡奶油）','奶油':'奶油（高脂）','豆腐（代表值）':'豆腐','豆腐干（代表值）':'豆腐干','黄瓜（鲜）［胡瓜］':'黄瓜','番茄［西红柿］':'番茄','生菜［叶用莴苣］':'生菜','菠菜（鲜）［赤根菜］':'菠菜','大白菜（代表值）':'大白菜','小白菜［青菜］':'小白菜','面条（富强粉，煮）':'面条（煮熟）','馒头（代表值）':'馒头','鸡胸脯肉':'鸡胸肉','牛肉（代表值，fat9g）':'牛肉','奶酪［干酪］':'奶酪'}
export const displayName=f=>labels[f.name]||f.name
export function catalog(cs,cg,fg){
 const basic=cs.map(([name,alias,unit,kcal,desc,cat],i)=>{
 const match=desc.match(/([\d.]+)\s*kcal\/100\s*g/i)
 return {id:'s'+i,name,unit,kcal,desc,keywords:normal(name+' '+alias),category:cat||categories[i],source:fg.has(name)?'示例配方':cg.has(name)?'Health Canada 2008':'中国食物成分表第 6 版',rate:match?+match[1]:undefined,grams:match?Number(desc.match(/([\d.]+)\s*g/)?.[1]||100):undefined}
 })
 const regional=breakfast.map(([name,alias,grams,rate,unit,category="主食"],i)=>({id:"regional"+i,name,keywords:normal(name+" "+alias),unit,grams,rate,category,kcal:Math.round(grams*rate/100),source:"常见配方估算",desc:"每"+unit+"约 "+grams+" g · "+rate+" kcal/100 g · 配方估算"})).filter(a=>!basic.some(b=>a.name===b.name))
 return [...basic,...regional,...featured.map(id=>({...extra.find(f=>f.id==='u'+id),category:'酱料'})),...extra.filter(f=>chinese[f.id.slice(1)]&&!featured.includes(+f.id.slice(1))).map(f=>({...f,category:({171705:'果蔬',168917:'主食',168872:'主食',170894:'乳品',173420:'乳品'})[f.id.slice(1)]||'小食'}))].map(classify)
}
export function findFoods(base,query,category,history=[]){
 const q=normal(query).replace(/^(?:一|1)(?:个|個|只|块|份|碗|杯)(?=.)/,"")
 if(!q){
  if(category==='常用'){
   const counts=new Map()
   for(const e of history)counts.set(e.name,(counts.get(e.name)||0)+1)
   const picks=['白米饭','水煮鸡蛋','花生酱','全脂牛奶','香蕉','全麦面包','鸡胸脯肉','无脂希腊酸奶','牛油果','燕麦粥','豆腐（代表值）','苹果']
   return [...new Set([...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)).concat(picks))].map(name=>base.find(f=>f.name===name)).filter(Boolean).slice(0,12)
  }
  return base.filter(f=>f.category===category).sort((a,b)=>priority(a)-priority(b))
 }
 const words=normal(translate(query)).split(/\s+/)
 const local=base.filter(f=>normal(displayName(f)).includes(q)||normal(f.name).includes(q)||f.keywords.includes(q)||words.every(w=>f.keywords.includes(w)))
 const seen=new Set(local.map(f=>f.id))
 const rows=[...local,...extra.filter(f=>!seen.has(f.id)&&words.every(w=>f.keywords.includes(w)))]
 const rank=f=>normal(displayName(f))===q||normal(f.name)===q?0:f.name.startsWith(q)||f.id==='u172470'&&words.join(' ')==='peanut butter'?1:f.keywords.startsWith(words.join(' '))?2:3
 return rows.sort((a,b)=>rank(a)-rank(b)||priority(a)-priority(b))
}
export const kcalFor=(item,qty,grams)=>Math.round(grams?item.rate*qty/100:item.kcal*qty)
export const total=rows=>Math.round(rows.reduce((sum,row)=>sum+Number(row.v||0),0))
