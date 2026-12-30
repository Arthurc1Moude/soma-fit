export const defaultLook={legs:0,arms:0,knee:0,skin:'#d6ad94',hair:'#473531',top:'#976e68',bottom:'#51484d'}
export const partNames=['胸围','腰围','臀围','肩宽','上臂围','前臂围','大腿围','小腿围']
export function shapeY(y,p,arm=false){
 const hips=84+Number(p.legs),knee=46*hips/84+Number(p.knee)
 const joint=y<46?y*knee/46:y<84?knee+(y-46)*(hips-knee)/38:y<137?hips+(y-84)*(137-hips)/53:y
 return joint-(arm?Number(p.arms)*Math.min(1,Math.max(0,(131-y)/60)):0)
}
export function partAt(y,arm){
 if(arm)return y>126?3:y>104?4:5
 return y>138?-1:y>128?3:y>112?0:y>96?1:y>81?2:y>46?6:7
}
// Project mesh samples using the same orthographic rotation as the renderer.
export function locate(cloud,angle,scale,x,y,radius){
 const sin=Math.sin(angle),cos=Math.cos(angle)
 let best=Infinity,part=-1
 for(const [px,py,pz,i] of cloud){
  const dy=py*scale-y
  if(Math.abs(dy)>radius)continue
  const dx=(px*cos+pz*sin)*scale-x
  const d=dx*dx+dy*dy
  if(d>radius*radius)continue
  const score=d-(pz*cos-px*sin)*scale*.52
  if(score<best){best=score;part=i}
 }
 return part
}
export function bindBody(canvas,points,angle,worldHeight,pick){
 let start=null
 const marker=canvas.parentElement.querySelector('.bodyMarker')
 function hide(){marker.hidden=true}
 function hover(e){
  const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
  const index=locate(points,angle(),rect.height/worldHeight,x-rect.width/2,rect.height-y,e.pointerType==='touch'?17:10)
  if(index<0){hide();return -1}
  marker.hidden=false;marker.style.left=x+'px';marker.style.top=y+'px'
  marker.textContent=partNames[index]
  return index
 }
 function down(e){start=[e.clientX,e.clientY];hover(e)}
 function move(e){
  if(start&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)start=false
  if(start===false)hide();else hover(e)
 }
 function up(e){
  const part=start&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)<=5?hover(e):-1
  start=null;hide()
  if(part>=0)pick(part)
 }
 const cancel=()=>{start=null;hide()}
 const handlers={pointerdown:down,pointermove:move,pointerleave:hide,pointercancel:cancel,pointerup:up}
 for(const [event,fn] of Object.entries(handlers))canvas.addEventListener(event,fn)
 return ()=>{cancel();for(const [event,fn] of Object.entries(handlers))canvas.removeEventListener(event,fn)}
}
export function Customize({react,look,save}){
 const h=react.createElement,p={...defaultLook,...look}
 const patch=(name,value)=>save({avatar:{...p,[name]:value}})
 return h('details',{className:'appearance'},h('summary',null,'自定义人像'),
 h('p',null,'只调整外观，身高和测量记录保持不变。'),
 ...[['legs','腿长',9],['knee','膝部高度',5],['arms','臂长',7]].map(([key,title,range])=>
 h('label',{key},h('span',null,title,h('b',null,p[key]===0?'默认':(p[key]>0?'+':'')+p[key])),h('input',{type:'range',min:-range,max:range,step:1,value:p[key],onChange:e=>patch(key,+e.target.value)}))),
 h('div',{className:'skinSet'},['#f4d9c4','#e8c3a9','#d6ad94','#b78060','#915a41','#673d30','#452922'].map((s,i)=>h('button',{type:'button',key:s,style:{background:s},'aria-label':'肤色 '+(i+1),'aria-pressed':p.skin===s,onClick:()=>patch('skin',s)}))),
 h('div',{className:'palette'},[['skin','肤色'],['hair','发色'],['top','上衣'],['bottom','下装']].map(([key,label])=>h('label',{key},label,h('input',{type:'color',value:p[key],onChange:e=>patch(key,e.target.value)})))),
 h('button',{className:'wide',type:'button',onClick:()=>save({avatar:{...defaultLook}})},'恢复默认外观'))
}
// Keep source measurements unchanged. Bound only the illustrative mesh to
// avoid inverted shoulders or self-intersection from unit or entry errors.
export function visualMeasures(values){
 const height=Number(values[3])
 const h=Number.isFinite(height)&&height>0?Math.max(110,Math.min(220,height)):165
 return [[50,165],[38,160],[55,180],null,[26,59],[14,61],[12,48],[27,98],[17,66]].map((range,i)=>{
  if(!range)return h
  const n=Number(values[i])*165/h
  if(!Number.isFinite(n)||n<=0)return undefined
  return Math.max(range[0],Math.min(range[1],n))*h/165
 })
}
