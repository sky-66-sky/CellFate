const assert=require('node:assert/strict')
const game=require('../src/missions')
const reload=s=>game.restore(JSON.stringify(s))
let s=game.fresh(),actions=0
for(let i=1;i<8;i++)assert.equal(game.start(s,i),s)
for(let i=0;i<game.chapters.length;i++){
 const stage=game.chapters[i]
 assert(game.unlocked(s,i))
 s=game.start(s,i)
 for(let j=0;j<stage.tasks.length;j++){
   const r=game.current(s)
   for(let a=0;a<r.tools.length;a++)for(let b=0;b<r.targets.length;b++){
     const test=reload(s)
     const result=game.connect(test,a,b)
     assert.equal(result==='miss',!r.pairs.includes(String(a)+b))
     if(result==='miss'){
       assert.equal(test.step,j)
       assert.equal(game.grade(test),2)
       test.hints.push(j);assert.equal(game.grade(test),1)
     }
   }
   for(const pair of [...r.pairs].reverse()){
     const result=game.connect(s,+pair[0],+pair[1])
     actions++
     if(result==='part')assert.equal(game.connect(s,+pair[0],+pair[1]),'skip')
     assert.deepEqual(reload(s),s)
     s=reload(s)
   }
   assert.equal(s.step,j+1)
 }
 assert(game.cleared(s))
 assert.equal(s.stars[i],3)
}
assert.equal(s.stars.reduce((a,b)=>a+b,0),24)
s=game.start(s,0)
s.miss=4
for(const r of game.chapters[0].tasks)game.connect(s,+r.pairs[0][0],+r.pairs[0][1])
assert.equal(s.stars[0],3)
assert.equal(game.grade(s),1)
for(const bad of ['invalid','null','{}',JSON.stringify({...s,chapter:8}),JSON.stringify({...s,step:55}),JSON.stringify({...s,links:['20']})]){
 assert.deepEqual(game.restore(bad),game.fresh())
}
console.log('PASS: 8 chapters, '+actions+' interactions, all pairings, replay, saves and invalid data')

