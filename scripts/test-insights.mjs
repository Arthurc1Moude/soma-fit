import assert from 'node:assert/strict'
import {localMeal,Phases} from '../client/insights.js'
for(const [time,meal] of Object.entries({'00:00':'加餐','04:59':'加餐','05:00':'早餐','09:59':'早餐','10:00':'加餐','11:00':'午餐','13:59':'午餐','14:00':'加餐','17:00':'晚餐','20:59':'晚餐','21:00':'加餐','23:59':'加餐'}))assert.equal(localMeal(time),meal)
for(const [tz,meal] of [['Asia/Shanghai','加餐'],['America/Los_Angeles','早餐'],['Europe/Paris','晚餐']]){
 process.env.TZ=tz
 assert.equal(localMeal(new Date('2026-01-05T17:00Z').toTimeString()),meal)
}
const tree=Phases({react:{createElement:(...node)=>node},ranges:['A','B','C']})
assert.equal(tree.filter(n=>n[0]==='div').length,3)
console.log('Meal boundaries, time zones and phases passed')
