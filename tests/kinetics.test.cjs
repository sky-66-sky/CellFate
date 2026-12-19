'use strict'
const assert=require('node:assert/strict')
const K=require('../src/kinetics')
function finish(params){
 const r=K.create(params)
 let prev=0
 while(!r.end){
   K.step(r)
   for(const k of ['k','b','w','d','a','s','check'])assert(r[k]>=0&&r[k]<=1)
   assert(r.k<=r.b)
   assert(r.t>=prev&&r.t<=9)
   prev=r.t
 }
 return r
}
const standard=finish({})
assert.equal(standard.end,'正常分裂')
assert(standard.entry<standard.split)
assert(finish({synthesis:.5}).entry>standard.entry)
assert(finish({wee:2}).entry>standard.entry)
assert(finish({wee:0}).entry<standard.entry)
assert(finish({cdc:2}).entry<standard.entry)
for(let opt of [{cdc:0},{synthesis:0},{damage:true}])assert.equal(finish(opt).entry,null)
for(let opt of [{apc:false},{lock:true},{loose:true}])assert.equal(finish(opt).split,null)
assert.equal(finish({stable:true}).t,6.85)
assert.equal(finish({loose:true,sac:false}).end,'染色体错分配')
assert.equal(finish({sac:false}).bad,false)
const q=K.advance(K.create({damage:true}),160),early=structuredClone(q.trace)
assert(K.change(q,'damage',false))
K.advance(q,1200)
assert.equal(q.end,'正常分裂')
assert(q.entry>8)
assert.deepEqual(early,q.trace.slice(0,early.length))
assert(!K.change(q,'damage',true))
for(let i=0;i<3;i++)for(let j=3;j<7;j++){
 const s=K.create()
 for(const id of [i,j]){
   const [key,value,at,symptom,action,explanation]=K.incidents[id]
   assert([symptom,action,explanation].every(x=>typeof x==='string'&&x.length>2))
   while(s.t<at&&!s.end)K.step(s)
   assert(K.change(s,key,value))
   K.advance(s,160)
   assert(!s.end)
   assert(K.change(s,key,K.controls()[key]),key)
 }
 K.advance(s,1100)
 assert.equal(s.end,'正常分裂','incidents '+i+' / '+j)
}
for(let bits=0;bits<64;bits++){
 const opts={}
 ;['loose','sac','damage','apc','stable','lock'].forEach((k,i)=>opts[k]=!!(bits&(1<<i)))
 const s=finish(opts)
 assert.equal(s.end!=='观察窗结束',!opts.damage&&(!opts.loose||!opts.sac)&&opts.apc&&!opts.lock&&!opts.stable)
}
console.log('PASS: live feedback, state history, 64 switch combinations, 12 sequential rescue pairs')

