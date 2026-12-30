export const goals=[15,30,45,60,90,120,0]
const last=goals.length-1
export const goalAt=p=>goals[Math.max(0,Math.min(last,Math.round(p)))]
export function Duration({react,goal,change}){
 const h=react.createElement
 const [drag,setDrag]=react.useState(null)
 const position=drag??goals.indexOf(goal)
 const label=goal?goal+' 分钟':'自由'
 function move(p){
  setDrag(p)
  const value=goalAt(p)
  if(value!==goal)change(value)
 }
 function keys(e){
  const targets={ArrowLeft:position-1,ArrowRight:position+1,ArrowUp:position+1,ArrowDown:position-1,Home:0,End:last,PageUp:position+1,PageDown:position-1}
  if(!(e.key in targets))return
  e.preventDefault()
  setDrag(null)
  change(goalAt(targets[e.key]))
 }
 return h('div',{className:'goalSlider',style:{'--fraction':position/last}},
  h('input',{type:'range',min:0,max:last,step:0.001,value:position,'aria-label':'目标时长','aria-valuetext':label,
   onChange:e=>move(Number(e.target.value)),onKeyDown:keys,onPointerUp:()=>setDrag(null),onPointerCancel:()=>setDrag(null),onBlur:()=>setDrag(null)}),
  h('div',{className:'goalRail','aria-hidden':true},h('span',null,label)))
}
