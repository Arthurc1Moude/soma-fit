let modulePromise
export function Message({react:R,text,role}){
 const [renderer,set]=R.useState(null)
 R.useEffect(()=>{
  let active=true
  modulePromise??=import('./renderer.js')
  modulePromise.then(mod=>{if(active)set(mod)}).catch(()=>{modulePromise=null})
  return ()=>{active=false}
 },[])
 const html=R.useMemo(()=>renderer?.render(text),[renderer,text])
 return R.createElement('div',{className:'bubble '+role+(renderer?' richText':'')},renderer?R.createElement('div',{dangerouslySetInnerHTML:{__html:html}}):text)
}
