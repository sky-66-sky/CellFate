const assert=require('node:assert/strict')
const M=require('../src/missions.js')
const P=require('../src/progress.js')
const local=M.fresh()
for(const i of [0,1,2])M.connect(local,i,0)
const current=M.start(local,1)
M.connect(current,1,0)
const marks=P.entries()
marks[0]=local
const source=P.pack(current,marks,{0:100,1:70})
const target=P.pack({...current,stars:[1,0,0,0,0,0,0,0],step:1,links:[]},P.entries(),{1:90,2:80})
const joint=P.merge(target,source)
assert.equal(joint.chapters[1].step,1)
assert.deepEqual(joint.chapters[1].stars,local.stars)
assert.deepEqual(joint.scores,{0:100,1:90,2:80})
assert.deepEqual(P.load(JSON.stringify(joint)),joint)
assert.deepEqual(P.merge(joint,source),joint)
assert.deepEqual(P.merge(joint,joint),joint)
assert.deepEqual(P.pack(M.fresh(),P.entries(),{}).chapters[0],M.fresh())
for(const mutate of [
  s=>s.format='other',s=>s.scores[0]=999,s=>s.active=-1,s=>s.chapters[1].links=['77'],
  s=>s.chapters[1].stars[0]=0,s=>s.chapters[1].miss=-1,s=>s.chapters[1].hints=[0,0],
  s=>s.chapters[0].step=99,s=>s.chapters[0].chapter=1,s=>s.chapters[1].stars[7]=3
]){
 const x=structuredClone(source)
 mutate(x)
 assert.throws(()=>P.load(JSON.stringify(x)))
}
console.log('PASS: merge progress and high scores, repeat import, invalid records')
