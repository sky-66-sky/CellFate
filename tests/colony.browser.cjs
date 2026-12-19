'use strict'
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CELLFATE_BROWSER||undefined,args:['--disable-background-networking','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:820}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',v=>{if(v.type()==='error')errors.push(v.text())})
  await p.route(/^https?:/,r=>r.abort())
  await p.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawElementsInstanced
    gl.drawElementsInstanced=function(...args){
      window.lastCells=args[4]
      return draw.apply(this,args)
    }
  })
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href)
  const click=x=>p.locator('[data-do="'+x+'"]').click({timeout:7000})
  const screenshot=async name=>{if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],name+'.png')})}
  await click('mode:clone')
  for(const key of ['ras','rb','p53'])await click('gene:'+key)
  const check=async n=>{
    const data=await p.evaluate(()=>{
      const graph=document.querySelector('.graph')
      return {
       drawn:window.lastCells,
       stats:[...document.querySelectorAll('#right .stats b')].map(el=>+el.textContent),
       top:+graph.querySelectorAll('text')[4].textContent,
       y:+graph.querySelectorAll('circle')[1].getAttribute('cy'),
       text:document.querySelector('#right').innerText
      }
    })
    assert.equal(data.drawn,n)
    assert.equal(data.stats[1],n)
    assert(!data.text.includes('上限'))
    assert(data.top>=n && Math.abs(data.y-(106-96*n/data.top))<.01)
    return data
  }
  for(const n of [8,16,24,36,54,81,122,183,275,413,620,930]){
    await click('gene:damage');await click('generation')
    const data=await check(n)
    if(n===122){assert.deepEqual(data.stats,[0,122]);assert(data.text.includes('新生 41 个'));await screenshot('round7')}
  }
  await screenshot('round12')
  await click('backRound');await check(620)
  assert.equal(await p.locator('[data-do="gene:damage"]').getAttribute('aria-checked'),'true')
  await click('gene:p53');await click('generation')
  assert((await check(533)).top>=620)
  await click('backRound')
  await p.locator('#left [data-do="newColony"]').click()
  await check(4)
  await p.locator('#book').click()
  for(let i=0;i<24;i++){
    await p.locator('#contents [data-do="read:'+i+'"]').click()
    const text=await p.locator('article').innerText()
    assert(!/页码|\d\s*页|上限\s*96/.test(text),'manual '+i)
    if(i===22){
      assert.equal(await p.locator('.lessonRow').count(),16)
      await screenshot('index')
    }
  }
  assert.deepEqual(errors,[])
  console.log('PASS: 24 manual entries, 16 topics, 12 rounds up to 930 rendered cells, chart bounds, undo, decline and reset')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

