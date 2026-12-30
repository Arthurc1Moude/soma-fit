// Only the hosting gateway supplies identity. No client-specified account IDs.
async function accountApi(request,env){
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'}})
 const owner=request.headers.get('oai-authenticated-user-id')
 const read=request.method==='GET'
 if(!owner)return reply({state:'guest'},read?200:401)
 const db=env.DB
 if(!db)return reply({error:'暂时无法连接数据库'},503)
 if(read){
  const row=await db.prepare('SELECT revision,payload,updated FROM soma_profiles WHERE owner_id=?').bind(owner).first()
  const email=request.headers.get('oai-authenticated-user-email')||''
  // Bound to the site identity and the current profile lifetime.
  const lifetime=row?.revision.includes('.')?row.revision.split('.')[0]:'legacy'
  const scope=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([owner,lifetime])))),v=>v.toString(16).padStart(2,'0')).join('')
  return reply(row?{state:'member',scope,email,revision:row.revision,updated:row.updated,data:JSON.parse(row.payload)}:{state:'new',email})
 }
 if(!['POST','PUT','DELETE'].includes(request.method))return reply({},405)
 if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('content-type')!=='application/json'||request.headers.get('x-soma')!=='account')return reply({},403)
 if(+request.headers.get('content-length')>1500000)return reply({},413)
 const raw=await request.text()
 if(new TextEncoder().encode(raw).length>1500000)return reply({},413)
 let body
 try{body=JSON.parse(raw)}catch{return reply({},400)}
 const tag=body?.revision
 if(request.method!=='POST'&&typeof tag!=='string')return reply({},400)
 let result
 const lifetime=request.method==='POST'?crypto.randomUUID():tag.includes('.')?tag.split('.')[0]:''
 const revision=(lifetime?lifetime+'.':'')+crypto.randomUUID(),updated=Date.now()
 if(request.method==='DELETE'){
  result=await db.prepare('DELETE FROM soma_profiles WHERE owner_id=? AND revision=?').bind(owner,tag).run()
 }else{
  const data=body?.data
  if(!Array.isArray(data?.list)||!Array.isArray(data.on)||data.on.length!==4||!Array.isArray(data.videos)||!Array.isArray(data.archive))return reply({},400)
  const payload=JSON.stringify(data)
  result=request.method==='POST'
   ? await db.prepare('INSERT INTO soma_profiles (owner_id,revision,payload,updated) VALUES(?,?,?,?) ON CONFLICT(owner_id) DO NOTHING').bind(owner,revision,payload,updated).run()
   : await db.prepare('UPDATE soma_profiles SET revision=?,payload=?,updated=? WHERE owner_id=? AND revision=?').bind(revision,payload,updated,owner,tag).run()
 }
 return result.meta.changes===1?reply({revision,updated}):reply({error:'记录已更新，请重新加载'},409)
}
