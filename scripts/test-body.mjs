import assert from 'node:assert/strict'
import {partAt,shapeY,defaultLook,bindBody,locate} from '../client/avatar.js'
import {Timeline,groupDay} from '../client/day.js'
for(const legs of [-9,0,9])for(const knee of [-5,0,5]){
 const look={...defaultLook,legs,knee}
 assert.equal(shapeY(0,look),0)
 assert.equal(shapeY(165,look),165)
 assert.equal(shapeY(84,look),84+legs)
 for(let i=1;i<=165;i++)assert(shapeY(i,look)>shapeY(i-1,look))
}
const cloud=[[0,120,10],[0,104,9],[0,89,12],[17,132,1],[22,117,1,true],[23,96,1,true],[9,73,4],[10,31,2]].map(([x,y,z,a])=>[x,y,z,partAt(y,a)])
for(const theta of [0,-.22,Math.PI/2,Math.PI])cloud.forEach(([x,y,z],i)=>assert.equal(locate(cloud,theta,2,(x*Math.cos(theta)+z*Math.sin(theta))*2,y*2,8),i))
let chosen=[],events={},marker={style:{}}
const canvas={parentElement:{querySelector:()=>marker},getBoundingClientRect:()=>({left:0,top:0,width:300,height:360}),addEventListener:(k,v)=>events[k]=v,removeEventListener:k=>delete events[k]}
const stop=bindBody(canvas,cloud,()=>0,180,index=>chosen.push(index))
const touch={clientX:168,clientY:214,pointerType:'touch'}
events.pointermove(touch)
assert.equal(marker.textContent,'大腿围')
events.pointerdown(touch);events.pointerup(touch)
events.pointerdown(touch);events.pointermove({...touch,clientX:210});events.pointerup(touch)
assert.deepEqual(chosen,[6]);stop()
assert.deepEqual(events,{})
const day='2026-02-01',entries=Array.from({length:9},(_,i)=>({k:0,id:i,time:'12:10',meal:'午餐',name:'食物'+i,v:'30',d:day}))
entries.push({k:1,time:'13:00',name:'训练',v:15,id:10},{k:4,time:'07:00',name:'腰围',v:65,id:11})
assert.deepEqual(groupDay(entries).map(a=>a.title),['运动','午餐','身体测量'])
const react={createElement:(type,props,...children)=>({type,...props,children})}
const view=JSON.stringify(Timeline({react,entries,db:{heat:true},day,measure:v=>v}))
assert(view.includes('270 kcal')&&view.includes('另有 8 项')&&view.includes('食物8'))
console.log('Proportions, rotation, gestures and timeline folding passed')
