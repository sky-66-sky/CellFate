const {chromium}=require('playwright')
const go=async()=>chromium.launch({executablePath:process.env.CELLFATE_BROWSER||undefined,headless:true,args:['--disable-background-networking','--no-first-run','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-component-update']});

const {pathToFileURL}=require('url'),path=require('path');(async()=>{
let b=await go();try{
const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('Error:',e.message)});p.on('console',v=>{if(v.type()==='error'){errors.push(v.text());console.log(v.text().slice(0,1500))}})
await p.route(/^https?:/,r=>r.abort())
const click=async x=>p.locator(x.startsWith('#')?x:'[data-do="'+x+'"]').click({timeout:12000})
const size=(width,height)=>p.setViewportSize({width,height})
const seek=t=>p.locator('#seek').evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('input'))},t)
const open=async(f='index.html')=>p.goto(pathToFileURL(path.resolve(f)).href)

const assert=require('node:assert/strict')
await open(process.argv[2]||'index.html')
const tx=sel=>p.locator(sel).innerText()
const ok=async(sel,str)=>{const v=await tx(sel);assert(v.includes(str),sel+' '+str+' vs '+v)}

const tap=s=>p.locator(s).first().click({timeout:6500})
const track=i=>tap('#right [data-do="focusProduct:'+i+'"]')
const counts=()=>p.locator('#right .product strong').allTextContents()
const rows=[['2 条','2 条','2 条','2 条'],['3 条','3 条','1 条','1 条'],['3 条','1 条','2 条','2 条']]
const take=async name=>{
 if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],name+'.png')})
}
await size(1366,820)
await tap('[data-hub=trace]');await ok('#right','四个产物')
for(let f=0;f<=2;f++){
 await click('scenario:'+f)
 await click('products')
 assert.deepEqual(await counts(),rows[f])
 await click('flip')
 assert.deepEqual(await counts(),rows[f])
 await track(0);await ok('.traceNote',f?'＞1C':'1C')
 if(f===1){await p.waitForTimeout(400);await take('分离追踪')}
 await tap('.labels [data-do="focusProduct:2"]');await ok('.traceNote','C')
 await seek(11.7);await ok('#num',f===1?'3 / 1':'2')
 await seek(13.52);await ok('#num',f===1?'6 / 2':'4')
 await seek(16);await ok('#dna',f?'不等':'1C')
 await tap('#right [data-do="read:23"]');await ok('article','独立取向');await click('close')
}
await click('quiz')
for(let i=0;i<3;i++){
 const values=await p.locator('#predict .product strong').allTextContents()
 const answer=rows.findIndex(v=>v.join()===values.join())
 assert(answer>=0)
 await tap('[data-predict="'+answer+'"]')
 await ok('#judgment','判断正确')
 if(i===2){await ok('#judgment','3 / 3');await take('产物判读')}
 await tap('[data-predict=next]')
}
await tap('[data-predict="0"]')
await tap('[data-predict=replay]')
await ok('#current','播放中')
await click('products')
await click('mode:home');await tap('[data-hub=live]')
const live=id=>tap('[data-live="'+id+'"]')
await live('toggle:stable');await live('toggle:dual')
await p.selectOption('#simSpeed','4');await live('play')
await p.locator('#interpret').filter({hasText:'仍抑制分离酶'}).waitFor({timeout:15000})
await live('play');await ok('#current','中期');await p.waitForTimeout(200);await take('调控对照')
await live('toggle:stable');await live('play')
await p.locator('#current').filter({hasText:'正常分裂'}).waitFor({timeout:15000})
console.log('PASS: chromosome allocation, labels, quiz, replay and two-input regulation')
for(const w of [1024,720,390,320]){
 await size(w,760);await tap('.brand')
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await tap('[data-hub=trace]')
 await click('scenario:1');await track(3);await ok('.traceNote','＜1C')
 assert(await p.evaluate(()=>['body','#left','#right','#view'].every(k=>{let e=document.querySelector(k);return e.scrollWidth<=e.clientWidth+1})),String(w))
 await click('quiz');await tap('[data-predict="0"]')
 assert(await p.evaluate(()=>document.querySelector('#predict').scrollWidth<=document.querySelector('#predict').clientWidth+1))
 await tap('[data-predict=close]')
}
assert.deepEqual(errors,[])
console.log('PASS: 1024, 720, 390, 320 widths and offline resources')
}finally{await b.close()}})()
