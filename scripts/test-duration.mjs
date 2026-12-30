import assert from 'node:assert/strict'
import {goalAt,Duration} from '../client/duration.js'
let goal=0,drag=null
const react={createElement:(type,props,...children)=>({type,...props,children}),useState:()=>[drag,v=>drag=v]}
const input=()=>Duration({react,goal,change:n=>goal=n}).children[0]
assert.equal(input().value,61)
for(let n=1;n<=60;n++){
 input().onChange({target:{value:String(n)}})
 input().onPointerUp()
 assert.equal(goal,n)
 assert.equal(input()['aria-valuetext'],n+' 分钟')
}
input().onChange({target:{value:'13.32'}})
assert.equal(input().value,13.32)
input().onPointerUp()
assert.equal(input().value,13)
input().onChange({target:{value:'61'}})
input().onPointerUp()
assert.equal(goal,0)
assert.equal(input()['aria-valuetext'],'自由')
for(const [key,n] of [['ArrowLeft',60],['Home',1],['ArrowRight',2],['End',0]]){
 input().onKeyDown({key,preventDefault(){}})
 assert.equal(goal,n)
}
console.log('Duration checks passed')
