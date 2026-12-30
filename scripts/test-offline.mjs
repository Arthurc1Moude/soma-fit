import worker from '../dist/server/index.js'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const origin='https://soma-daily-move.futurebush256.chatgpt.site'
const request=path=>new Request(origin+path)
const script=await (await worker.fetch(request('/sw.js'),{})).text()
const events={},stored=new Map()
const cache={addAll:async requests=>{for(const req of requests){const r=await worker.fetch(req,{});assert.equal(r.status,200);stored.set(new URL(req.url).pathname,r)}},match:path=>stored.get(path)}
runInNewContext(script,{URL,location:{origin},self:{addEventListener:(event,fn)=>events[event]=fn,skipWaiting:async()=>{}},caches:{open:()=>cache},Request:class extends Request{constructor(url,opts){super(origin+url,opts)}},fetch:async()=>{throw Error('offline')}})
await events.install({waitUntil:p=>p})
for(const path of ['/','/usda.js','/assets/index-DxS17n8a.js?v=23','/renderer.js','/avatar.js']){
 const prefix=[...stored.keys()].find(k=>k.endsWith('/avatar.js')).slice(0,-10)
 const req=request(path==='/'?path:prefix+path)
 if(path==='/')Object.defineProperty(req,'mode',{value:'navigate'})
 let pending
 events.fetch({request:req,respondWith:p=>pending=p})
 assert.equal((await pending).status,200)
}
for(const path of ['/api/account','/api/foods','/signin-with-chatgpt','/api/chat'])events.fetch({request:request(path),respondWith:()=>assert.fail(path)})
console.log('Offline cache checks passed',stored.size)
