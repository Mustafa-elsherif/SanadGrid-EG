import test from 'node:test'
import assert from 'node:assert/strict'
import {csv,decode,filterRows} from '../web/state.mjs'
test('invalid links fall back safely',()=>{
 assert.deepEqual(decode('#1-999-X',[['a',1,2],['b',1],['c',1]]),[1,0,0])
})
test('escape embedded delimiters and formulas',()=>{
 assert.equal(csv([['=A1','a"b',-1]]),'\ufeff"\'=A1","a""b","-1"')
})
test('sort without mutating source data',()=>{
 const rows=[['س',20],['س',2],['م',1]]
 assert.deepEqual(filterRows(rows,'س',1,1),[rows[1],rows[0]])
 assert.equal(rows[0][1],20)
})
