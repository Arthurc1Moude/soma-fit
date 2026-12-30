async function feedbackApi(req,env){
 if(req.method!=='POST'||req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('x-soma')!=='feedback'||req.headers.get('content-type')!=='application/json')return json({},403)
 const raw=await req.text()
 if(raw.length>180)return json({},400)
 let input
 try{input=JSON.parse(raw)}catch{return json({},400)}
 if(!input||input.consent!==true)return json({},400)
 let metrics=[]
 if(Object.keys(input).sort().join()==='consent,event'&&['home','move','body','cycle','trends','assistant','journal'].includes(input.event))
   metrics=['view.'+input.event]
 else if(Object.keys(input).sort().join()==='consent,ratings'&&Array.isArray(input.ratings)&&input.ratings.length===3&&input.ratings.every(x=>Number.isInteger(x)&&x>=1&&x<=5))
   metrics=input.ratings.map((v,i)=>['useful','ease','experience'][i]+'.'+v)
 else return json({},400)
 const month=new Date().toISOString().slice(0,7)
 await env.DB.batch(metrics.map(key=>env.DB.prepare('INSERT INTO soma_counts(month,metric,total) VALUES(?,?,1) ON CONFLICT(month,metric) DO UPDATE SET total=total+1').bind(month,key)))
 return json({ok:true})
}
