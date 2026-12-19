'use strict'
const assert=require('node:assert/strict')
const S=require('../src/segregation')
const B=require('../src/model')
const K=require('../src/kinetics')
const expected=[[2,2,2,2],[3,3,1,1],[3,1,2,2]]
const first=[[2,2],[3,1],[2,2]]
for(let f=0;f<3;f++)for(let flip of [false,true]){
 const p=S.get(f,flip)
 const rows=t=>S.table(p,t)
 assert.equal(rows(10.95),null)
 assert.deepEqual(rows(10.96).map(x=>x.chromosomes),first[f])
 assert.deepEqual(rows(12.99).map(x=>x.chromosomes),first[f])
 assert.deepEqual(rows(13).map(x=>x.chromosomes),first[f].map(n=>n*2))
 assert.deepEqual(rows(14.96).map(x=>x.chromosomes),expected[f])
 assert.deepEqual(rows(16).map(x=>x.chromosomes),expected[f])
 assert.deepEqual(rows(16).map(x=>x.dna),expected[f].map(n=>n===1?'＜1C':n===3?'＞1C':'1C'))
 const ids=rows(16).flatMap(x=>x.items.map(a=>a.i)).sort()
 assert.deepEqual(ids,[0,1,2,3,4,5,6,7])
 for(const a of p.threads){
   assert.equal(a.parent,a.id%2)
   const twin=p.threads[a.i^1]
   assert.equal(twin.side,a.side)
   assert.notEqual(twin.end,a.end)
   assert.equal(twin.up===a.up,f===2&&a.id===0)
   const other=S.get(f,!flip).threads[a.i]
   assert.equal(a.swapped,other.swapped)
   assert.equal(a.end,other.end)
   assert.equal(a.up,other.up)
   assert.equal(a.side===other.side,a.pair===0)
 }
 for(const row of rows(16))assert.equal(row.items.filter(x=>x.pair===1).length,1)
 for(let j=1096;j<=1600;j++){
   const t=j/100,s=B.read(t,B.defaults(),true),r=rows(t)
   assert.equal(s.count,r.length)
   if(!f)for(const x of r){
     assert.equal(x.chromosomes,s.num)
     assert.equal(x.dna,s.dna+'C')
   }
   assert.equal(r.flatMap(x=>x.items).length,8)
 }
}
const stable=K.advance(K.create({stable:true}),1200)
const dual=K.advance(K.create({dual:true,stable:true}),1200)
assert.equal(stable.t,6.85);assert(stable.split)
assert.equal(dual.t,5.85);assert.equal(dual.split,null)
assert(dual.k>.22&&dual.s<.16)
const release=K.advance(K.create({dual:true,stable:true}),300)
assert.equal(release.split,null);assert(K.change(release,'stable',false))
assert.equal(K.advance(release,1100).end,'正常分裂')
assert.equal(K.advance(K.create({dual:true}),1100).end,'正常分裂')
console.log('PASS: 6 orientation/fault scenarios, 3030 samples, product identities, DNA and dual inhibition')

