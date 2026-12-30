const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)
export function mergeProfile(base,local,remote,choice){
 const conflicts=[]
 function merge(a,b,c,key,root=false){
  if(equal(b,c)||equal(a,c))return b
  if(equal(a,b))return c
  if(['list','videos','archive'].includes(key)&&[a,b,c].every(Array.isArray)){
   const id=key==='list'?v=>v?.id:v=>v?.url
   const maps=[a,b,c].map(rows=>new Map(rows.map(row=>[id(row),row])))
   if(maps.every((m,i)=>m.size===[a,b,c][i].length&&[...m.keys()].every(Boolean))){
    const ids=new Set([...maps[1].keys(),...maps[2].keys()])
    return [...ids].map(k=>merge(...maps.map(m=>m.get(k)),key==='list'?'健康记录':'视频收藏')).filter(Boolean)
   }
  }
  if(key==='on'&&[a,b,c].every(v=>Array.isArray(v)&&v.length===4))return a.map((x,i)=>merge(x,b[i],c[i],'模块设置'))
  if((root||['filter','avatar','skips','restDays'].includes(key))&&[a,b,c].every(object)){
   const out={}
   for(const field of new Set([...Object.keys(b),...Object.keys(c)])){
    if(['__proto__','constructor','prototype'].includes(field))continue
    const v=merge(a[field],b[field],c[field],field)
    if(v!==undefined)out[field]=v
   }
   return out
  }
  conflicts.push(key==='健康记录'||key==='视频收藏'?key:'个人设置')
  return choice==='remote'?c:b
 }
 const data=merge(base,local,remote,'profile',true)
 return {data,conflicts}
}
export function sameProfile(a,b){
 return a.state==='member'&&b.state==='member'&&!!a.scope&&a.scope===b.scope
}
