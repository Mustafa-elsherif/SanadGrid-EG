import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {labels,places} from '../web/english.mjs'
const load = name => JSON.parse(readFileSync(new URL('../web/'+name+'.json',import.meta.url)))
test('translations preserve control order, row widths and source identifiers',()=>{
 const source=load('config')
 assert.equal(source.controls.length,labels.controls.length)
 source.controls.forEach((group,i)=>{
   assert.equal(group.length,labels.controls[i].length)
   group.forEach((value,j)=>{
     if(typeof value==='number') assert.equal(value,labels.controls[i][j])
   })
 })
 for(const item of Object.values(load('plans').cases)){
   assert.equal(item.kpi.length,labels.labels.length)
   for(const row of item.rows)assert.equal(row.length,labels.columns.length)
   for(const row of item.rows.concat(item.plot))for(const cell of row){
     if(typeof cell==='string' && /\p{Script=Arabic}/u.test(cell))assert.ok(places[cell],cell)
   }
 }
})
