export const goalAt = position => position >= 60.99 ? 0 : Math.min(60,Math.max(1,Math.round(position)))

export function Duration({react,goal,change}){
 const h=react.createElement
 const [drag,setDrag]=react.useState(null)
 const position=drag??(goal||61)
 const label=goal?goal+' 分钟':'自由'
 function move(p){
  setDrag(p)
  const value=goalAt(p)
  if(value!==goal)change(value)
 }
 function keys(e){
  const targets={ArrowLeft:position-1,ArrowRight:position+1,ArrowUp:position+1,ArrowDown:position-1,Home:1,End:61,PageUp:position+5,PageDown:position-5}
  if(!(e.key in targets))return
  e.preventDefault()
  setDrag(null)
  change(goalAt(Math.round(targets[e.key])))
 }
 return h('div',{className:'goalSlider',style:{'--fraction':(position-1)/60}},
  h('input',{type:'range',min:1,max:61,step:0.01,value:position,'aria-label':'目标时长','aria-valuetext':label,
   onChange:e=>move(Number(e.target.value)),onKeyDown:keys,onPointerUp:()=>setDrag(null),onPointerCancel:()=>setDrag(null),onBlur:()=>setDrag(null)}),
  h('div',{className:'goalRail','aria-hidden':true},h('span',null,label)))
}
