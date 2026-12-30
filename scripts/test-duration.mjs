import assert from 'node:assert/strict'
import {goalAt,Duration} from '../client/duration.js'
let goal=0,drag=null
const react={createElement:(type,props,...children)=>({type,...props,children}),useState:()=>[drag,v=>drag=v]}
const input=()=>Duration({react,goal,change:n=>goal=n}).children[0]
assert.equal(input().value,6)
for(const [index,n] of [15,30,45,60,90,120].entries()){
 input().onChange({target:{value:String(index)}})
 input().onPointerUp()
 assert.equal(goal,n)
 assert.equal(input()['aria-valuetext'],n+' 分钟')
}
input().onChange({target:{value:'3.32'}})
assert.equal(input().value,3.32)
input().onPointerUp()
assert.equal(input().value,3)
input().onChange({target:{value:'6'}})
input().onPointerUp()
assert.equal(goal,0)
assert.equal(input()['aria-valuetext'],'自由')
for(const [key,n] of [['ArrowLeft',120],['Home',15],['ArrowRight',30],['End',0]]){
 input().onKeyDown({key,preventDefault(){}})
 assert.equal(goal,n)
}
console.log('Duration checks passed')
