import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plans,replay} from '../web/balance.mjs'
test('all feasible schedules appear exactly once',()=>{
 assert.equal(new Set(plans.map(p=>p.join(''))).size,280)
 for(const p of plans){
  assert.equal(p.filter(x=>x===1).length,3)
  assert.equal(p.filter(x=>x===2).length,1)
 }
})
test('reject missing or malformed radiation records',()=>{
 for(const input of [[],Array(8).fill(-1),Array(8).fill(NaN)])assert.throws(()=>replay(input,plans[0]))
})
for(const name of ['Aswan','Asyut'])test(name+' | independently check all decisions and water conservation',()=>{
 const records=JSON.parse(readFileSync('web/'+name+'.json'))
 assert.equal(records.length,name==='Aswan'?313:276)
 for(const [day,actual,,,,ids] of records){
   const costs=plans.map(plan=>{
     const r=replay(actual,plan)
     assert.ok(r.frames.every(f=>f.charge>=0&&f.charge<=2&&f.water>=0&&f.water<=24))
     const pumped=r.frames.reduce((sum,f)=>sum+f.pump,0)
     assert.ok(Math.abs(r.water+pumped+r.spill-43)<1e-8)
     return r.loss
   })
   assert.ok(Math.abs(costs[ids[5]]-Math.min(...costs))<1e-7,day)
 }
})
