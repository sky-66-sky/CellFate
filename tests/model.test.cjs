const assert = require('node:assert/strict')
const B = require('../src/model.js')
const ref=B.defaults()
const sample=(t,edit={},mei=false)=>B.read(t,{...ref,...edit},mei)
function stats(t,m,n,dna,c){
 let s=sample(t,{},m)
 assert.deepEqual([s.num,s.dna,s.count],[n,dna,c])
}
// 计数均按尚未分开的整枚细胞。胞质分裂完成后改为每个产物。
for (let [t,n,d,c] of [[0,4,2,1],[1.5,4,3,1],[2,4,4,1],[5.4,4,4,1],[6.3,8,4,1],[7.8,8,4,1],[9,4,2,2]])stats(t,false,n,d,c)
for (let [t,n,d,c] of [[1.5,4,3,1],[5,4,4,1],[8,4,4,1],[9.3,4,4,1],[11,2,2,2],[12.7,2,2,2],[13.5,4,2,2],[16,2,1,4]])stats(t,true,n,d,c)
for(let [options,k] of [[{signal:false},0],[{damage:true},0],[{damage:true,p53:false},2],[{fork:true},1],[{cdk:false},2],[{loose:true},4],[{apc:false},5],[{stable:true},6],[{lock:true},5]]){
 let r=sample(9,options);assert.equal(r.k,k);assert(r.stop&&!r.complete)
}
assert(sample(9,{sac:false,loose:true}).bad)
assert(!sample(9,{sac:false}).bad)
assert(!sample(5.2,{sac:false,loose:true}).bad)
assert(B.values(2.7).cdk1===0 && B.values(2.7).cyclin>.3)
assert(B.values(5).cdk1>.75 && B.values(6.4).cdk1===0)
assert(B.values(9,{...ref,stable:true}).cdk1>.75)
assert(B.values(9,{...ref,apc:false}).securin>.94)
assert(B.values(9,{...ref,lock:true}).securin>.95 && B.values(9,{...ref,lock:true}).cyclin<.04)
assert(B.values(9,{...ref,damage:true}).p21>.98)
assert(B.values(9,{...ref,p53:false,damage:true}).p21===0)
for(let bits=0;bits<2**B.controls.length;bits++){
 let c=Object.fromEntries(B.controls.map(([name],i)=>[name,Boolean(bits & 1<<i)]))
 let result=B.read(12,c)
 assert.equal(result.complete,c.signal&&!c.damage&&!c.fork&&c.cdk&&(!c.loose||!c.sac)&&c.apc&&!c.lock&&!c.stable)
 for(let i=0;i<=18;i++){
  let s=B.read(i*.5,c)
  assert(s.t<=result.b.limit && s.k>=0 && s.k<9)
  for(let x of Object.values(B.values(i*.5,c)))assert(x>=0&&x<=1)
 }
}
for(let bits=0;bits<8;bits++){
 let pop={n:4,stress:0},g={ras:bits&1,rb:bits&2,p53:bits&4}
 for(let i=0;i<12;i++){
  let next=B.grow(pop,g,i===4)
  assert.equal(next.n,pop.n+next.births-next.lost)
  assert(Number.isSafeInteger(next.n)&&next.n>=0&&next.births>=0&&next.lost>=0)
  pop=next
 }
}
console.log('PASS: 2 division sequences, 1024 sandbox combinations, 8 population profiles')

for(let i=0;i<=100;i+=5){
 const p=i/100,opt={production:p}
 assert.equal(sample(9,opt).complete,p>=.6)
 assert(B.values(3.6,{...ref,...opt}).cyclin<=p+1e-9)
}
console.log('PASS: 21 Cyclin B production settings')

let growing={n:4,stress:0},control={...growing}
for(const n of [8,16,24,36,54,81,122,183,275,413,620,930]){
 const next=B.grow(growing,{ras:true,rb:true,p53:true},true)
 assert.equal(next.n,n)
 assert.equal(next.births,n-growing.n)
 assert.equal(next.lost,0)
 growing=next
 control=B.grow(control,{},true)
}
assert.equal(control.n,0)
assert.equal(B.grow({n:96,stress:0},{ras:true,rb:true},false).n,144)
assert.equal(B.grow(growing,{},true).n,799)
assert.equal(B.grow({n:12,stress:0},{},false).births,0)
console.log('PASS: density response, damage and continued growth through 930 cells')
