import assert from 'node:assert/strict'
import {observation,Today,Privacy,privacyGate,track} from '../client/wellness.js'
import {visualMeasures} from '../client/avatar.js'
import worker from '../dist/server/index.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const d='2026-01-03',db={list:[],on:[true,true,true,true],restDays:{}}
assert.match(observation(db,d,[4]).insight[0],/足够/)
for(const [date,hours] of [[d,8],['2026-01-02',6],['2026-01-01',7]]){
 db.list.push({k:1,d:date,v:20},{k:0,d:date,meal:'午餐',food:{category:'蔬菜'}})
 db.restDays[date]={hours,feeling:'一般'}
}
db.list.push({k:3,d:'2026-01-01',end:'2026-01-02'})
const notes=observation(db,d,[0,1,2,3,4]).insight.join('')
assert.match(notes,/7.0 小时/);assert.match(notes,/经期日/);assert.match(notes,/蔬菜/)
assert.doesNotMatch(observation(db,d,[1]).insight.join(''),/经期|睡眠|饮食/)
assert.equal(visualMeasures([85,65,90,165])[1],65)
assert.equal(visualMeasures([Infinity,-9])[0],undefined)
assert.equal(visualMeasures([85,999,90,165])[1],160)
globalThis.confirm=()=>false
assert.equal(privacyGate(3,[true,true,false,false],false),false)
const ref={current:{close(){}}},R={createElement:(type,props,...children)=>({type,props,children}),useState:v=>[v,()=>{}],useRef:()=>ref}
const render=()=>Today({react:R,db,day:d,save:v=>Object.assign(db,v)})
const all=x=>x?.type?[x,...x.children.flatMap(all)]:[]
globalThis.FormData=class{get(k){return k==='hours'?this.value():''}value(){return globalThis.hours}}
const edit=n=>{globalThis.hours=n;all(render()).find(a=>a.type==='form').props.onSubmit({preventDefault(){}})}
edit(25);assert.equal(db.restDays[d].hours,8)
edit(7.5);assert.equal(db.restDays[d].hours,7.5)
globalThis.confirm=()=>true
all(render()).find(a=>a.children.includes('删除记录')).props.onClick()
assert.equal(db.restDays[d],undefined)
edit(6);assert.equal(db.restDays[d].hours,6)
const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync('dist/drizzle/0001_feedback.sql','utf8'))
const DB={prepare:q=>sql.prepare(q),batch:qs=>qs.forEach(q=>q.run())}
DB.prepare=q=>({bind:(...args)=>({run:()=>sql.prepare(q).run(...args)})})
const post=data=>worker.fetch(new Request('https://example.org/api/feedback',{method:'POST',headers:{origin:'https://example.org','X-Soma':'feedback','Content-Type':'application/json'},body:JSON.stringify(data)}),{DB})
assert.equal((await post({event:'home'})).status,400)
assert.equal((await post({event:'home',consent:true,note:'private'})).status,400)
assert.equal((await post({consent:true,ratings:[2,3,4]})).status,200)
assert.equal((await post({consent:true,event:'body'})).status,200)
assert.equal(sql.prepare('select sum(total) n from soma_counts').get().n,4)
console.log('Observation, sleep CRUD, consent, model limits and anonymous aggregate checks passed')
