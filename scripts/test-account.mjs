import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('dist/drizzle/0000_accounts.sql','utf8'))
const DB={prepare:sql=>({bind:(...args)=>({first:()=>db.prepare(sql).get(...args),run:()=>({meta:db.prepare(sql).run(...args)})})})}
const origin='https://example.org'
const call=(id,method='GET',data,revision,source=origin)=>worker.fetch(new Request(origin+'/api/account',{method,headers:{origin:source,'Content-Type':'application/json','X-Soma':'account',...(id?{'oai-authenticated-user-id':id}:{})},body:method==='GET'?undefined:JSON.stringify({data,revision})}),{DB})
const profile={list:[],videos:[],archive:[],on:[true,true,true,true]}
assert.equal((await (await call()).json()).state,'guest')
assert.equal((await call(null,'POST',profile)).status,401)
assert.equal((await call('a','POST',profile,null,'https://other.org')).status,403)
const {revision}=await (await call('a','POST',profile)).json()
assert.ok(revision)
assert.equal((await call('a','POST',profile)).status,409)
assert.equal((await (await call('b')).json()).state,'new')
assert.equal((await call('b','PUT',profile,revision)).status,409)
assert.equal((await call('b','DELETE',null,revision)).status,409)
const result=await (await call('a','PUT',{...profile,list:[1]},revision)).json()
assert.deepEqual((await (await call('a')).json()).data.list,[1])
assert.equal((await call('a','PUT',profile,revision)).status,409)
assert.equal((await call('a','DELETE',null,result.revision)).status,200)
assert.equal((await (await call('a')).json()).state,'new')
console.log('Account checks passed')
