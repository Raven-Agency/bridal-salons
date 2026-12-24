import assert from 'node:assert/strict'
import {test} from 'node:test'
import {complete,sample,compose,capacity,priceFor} from '../content/catalog.ts'
import dims from '../content/dimensions.json' with {type:'json'}
import { statSync } from 'node:fs'

test('Empty salon gives the complete illustrative edition',()=>{
 assert.deepEqual(compose({}),sample)
 for(const [name,n] of Object.entries(capacity)){
  assert.equal(sample[name].length,n)
  assert.equal(new Set(sample[name].map(r=>r.id)).size,n)
  assert.ok(sample[name].every(r=>r.status==='illustrative'))
 }
})
test('Keep all factual items; never backfill by duplicating an ID',()=>{
 for (const [name,n] of Object.entries(capacity)) {
  for (const k of [0,1,n-1,n,n+1,15]) {
   const real=Array.from({length:k},(_,i)=>({...sample[name][i%n],id:i<n?sample[name][i].id:'more-'+i,status:'verified'}))
   const final=complete(real,sample[name],n)
   assert.equal(final.length,Math.max(k,n))
   assert.deepEqual(final.slice(0,k),real)
   assert.equal(new Set(final.map(i=>i.id)).size,final.length)
  }
 }
})
test('Product, purchase and rental examples stay separate',()=>{
 const line=sample.collection[0]
 assert.match(priceFor(line),/^48\s000\s₽$/u)
 assert.match(priceFor(line,'rent'),/^16\s000\s₽ за 3 дня$/u)
 assert.equal(priceFor(sample.collection[1],'rent'),'Прокат по запросу')
 assert.equal(priceFor({...line,price:undefined}),'Уточнить стоимость')
 assert.equal(sample.collection[4].id,sample.extras[0].id)
})
test('All declared artwork exists with stable positive dimensions',()=>{
 for (const [asset,[w,h]] of Object.entries(dims)){
  assert.ok(statSync('public/art/'+asset+'.webp').size>20)
  assert.ok(w>0&&h>0)
 }
})


test('Legacy URLs map uniquely to safe canonical profile directories', async()=>{
 const {readFileSync,readdirSync}=await import('node:fs')
 const aliases=JSON.parse(readFileSync('clients/legacy-routes.json','utf8'))
 const keys=readdirSync('clients',{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name)
 for(const key of keys)assert.match(key,/^\d+-[a-z0-9]+(?:-[a-z0-9]+)*$/)
 assert.equal(new Set(keys).size,keys.length)
 assert.equal(new Set(Object.values(aliases)).size,Object.keys(aliases).length)
 for(const [old,key] of Object.entries(aliases)){
  assert.equal(old.split(' ')[0],key.split('-')[0])
  assert.ok(keys.includes(key));assert.ok(!keys.includes(old))
 }
})
