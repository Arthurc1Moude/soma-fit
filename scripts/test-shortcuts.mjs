import assert from 'node:assert/strict'
import {unlock} from '../client/wellness.js'
import {energy} from '../client/energy.js'
import {readFileSync} from 'node:fs'
const day='2026-01-01',db={dailyBase:1700,on:[true,true,false,false],weight:false,list:[{k:0,v:'1200',d:day},{k:4,name:'腰围',v:'72',d:day},{k:3,d:day}]}
assert.equal(energy(db,day).net,-500)
for(const n of [2,3,4]){
 assert.equal(unlock(db,n,false,()=>false),null)
 const updated={...db,...unlock(db,n,false,()=>true)}
 assert.deepEqual(updated.on,[true,true,n!==3,n===3])
 assert.equal(updated.weight,n===2)
 assert.equal(updated.list,db.list)
 assert.deepEqual(unlock(updated,n,false,()=>assert.fail()),{})
}
const s=readFileSync('client/assets/index-DxS17n8a.js','utf8')
assert(s.indexOf('g.jsx(SomaBalance,')<s.indexOf('g.jsx(Health.Today,'))
assert(s.includes('[0,1,4,2,3].map(n=>'))
assert(s.includes('[2,3,5].map(b=>g.jsx'))
assert(s.includes('Mr.map((b,T)=>g.jsxs("button",{onClick:()=>quickStart(T)'))
console.log('Balance, quick actions, Body tabs, cancellation and record retention passed')
