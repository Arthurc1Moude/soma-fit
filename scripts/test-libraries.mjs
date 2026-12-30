import assert from 'node:assert/strict'
import {catalog,findFoods,kcalFor} from '../client/foods.js'
import {datePair} from '../client/comparison.js'
import {angle,countRep} from '../client/counter.js'
import {expand,dailyRank} from '../client/guidance.js'
import {findMoves} from '../client/gym.js'
import {Animated} from '../client/poses.js'
import fs from 'node:fs'
import vm from 'node:vm'
const foods=catalog([],new Set(),new Map())
for(const [q,n] of [['一个肉包子',212],['斑斓糕',174],['一块斑兰糕',174],['一份斑兰糕',174]]){
 const match=findFoods(foods,q,'常用')[0]
 assert.equal(kcalFor(match,1,false),n)
 assert.equal(kcalFor(match,match.grams,true),n)
}
const days=['2026-12-30','2026-12-28']
assert.deepEqual(datePair(days,...days,[],'腰围'),days.toReversed())
assert.deepEqual(datePair(days,'','',[],'体重'),days.toReversed())
const source=fs.readFileSync('client/assets/index-DxS17n8a.js','utf8')
const q=source.slice(source.indexOf('function qR('),source.indexOf('function WR('))
const h=(tag,props)=>({tag,...props})
const env={datePair,g:{jsx:h,jsxs:h},ke:{useState:v=>[v,()=>{}],useEffect:()=>{}},Ni:['腰围'],bS:['腰围'],ES:0,kg:0,SomaShape:{Customize:0},TS:0,Vo:()=>'kg',xl:n=>Number(n.toFixed(2)),rows:days.map((d,i)=>({k:2,d,name:'体重',v:[59.2,60][i]}))}
const rendered=vm.runInNewContext(q+';qR({list:rows,db:{weight:true}})',env)
assert(JSON.stringify(rendered).includes('−0.8 kg'))
const vids=[]
const added=expand(vids)
assert(added.every(n=>n>0))
assert.equal(new Set(vids.map(a=>a.url)).size,vids.length)
assert(vids.every(v=>/^https:\/\/www.youtube.com\/watch\?v=[\w-]{11}$/.test(v.url)))
const ranked=dailyRank(['挑战','轻松'].map(level=>({v:{level,url:'test'},score:0,reason:''})),{on:[true,true,true,true],filter:{energy:'一般'},list:[{k:3,d:days[0]}]},days[0])
assert.equal(ranked[0].v.level,'轻松')
assert.equal(findMoves('国际库','').length,897)
assert(findMoves('全部','哑铃').length>40)
const state={frames:0,phase:0,total:0}
for(const v of [170,85,169,160,105,170])for(let i=0;i<4;i++)countRep(state,v,false)
assert.equal(state.total,2)
assert.equal(angle({x:0,y:1},{x:0,y:0},{x:1,y:0}),90)
const animated=findMoves('全部','').slice(0,-897).filter(([name])=>Animated({h,name}).tag==='svg')
console.log('Tests passed. Video index',added,'animated common exercises',animated.length)
const library=vm.runInNewContext(source.slice(source.indexOf('const sf=[')+9,source.indexOf(';const biliId=')))
console.log('Added to existing courses',expand(library),'total',library.length)
console.log('Author totals', ['帕梅拉','安娜','Jo 姐'].map(name=>library.filter(x=>x.by.includes(name)).length))
console.log('Total common moves',findMoves('全部','').length-897)
