async function foodSearch(req){
 const u=new URL(req.url),q=(u.searchParams.get('q')||'').trim()
 if(req.method!=='GET'||q.length<2||q.length>65)return json({items:[]},400)
 const cache=globalThis.caches?.default
 const key=new Request(u.origin+'/api/foods?q='+encodeURIComponent(q.toLowerCase()))
 const found=await cache?.match(key).catch(()=>null)
 if(found)return found
 const url=productURL(q)
 const upstream=await fetch(url,{headers:{'User-Agent':'SomaDailyMove/1.0 (https://soma-daily-move.futurebush256.chatgpt.site)'},signal:typeof AbortSignal.timeout==="function"?AbortSignal.timeout(9000):undefined})
 if(!upstream.ok)return json({items:[]},503)
 const response=Response.json({items:products(await upstream.json())},{headers:{'Cache-Control':'public, max-age=86400'}})
 if(cache)await cache.put(key,response.clone()).catch(()=>{})
 return response
}
