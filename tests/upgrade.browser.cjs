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

const bank=require('../src/kinetics.js').incidents
const tap=q=>p.locator(q).first().click({timeout:6200})
const live=x=>tap('[data-live="'+x+'"]'),hub=x=>tap('[data-hub="'+x+'"]')
const wait=async (q,word)=>p.locator(q).getByText(word).first().waitFor({timeout:18000})
await ok('#landing','开始游戏')
await tap('#book');await tap('article [data-do="read:22"]')
assert.equal(await p.locator('.lessonRow').count(),16)
await tap('article [data-do="read:13"]');await ok('article','Bub3');await click('close')
await hub('map');assert.equal(await p.locator('.zone:disabled').count(),7)
await hub('stage:0');await ok('#timeline','接收外界信号')
await click('mode:home');await hub('settings')
await hub('labels');await hub('motion');await hub('close')
await hub('atlas');await ok('#atlas','图鉴');await tap('#atlas .dialogbar button');await click('mode:home')
await hub('live')
assert.equal(await p.getAttribute('#tag','aria-pressed'),'false')
await live('toggle:loose')
await p.selectOption('#simSpeed','4')
await live('play');await wait('#right','缺少稳定附着，SAC 持续抑制 APC/C。')
await live('play')
assert(await p.locator('#knob-wee').isDisabled())
await live('toggle:loose');await live('play')
await wait('#timeline','正常分裂')
await live('save');await live('reset');await ok('#legend','已存')
await p.locator('#knob-synthesis').evaluate(e=>{e.value=50;e.dispatchEvent(new Event('input'))})
await live('play');await wait('#timeline','正常分裂')
await ok('#milestones','7.05 / 4.35')
await p.selectOption('#simAxis','b');await live('normal')
await live('notes');await ok('article','反馈与降解');await click('close')
await live('reset');await live('toggle:loose');await live('toggle:sac');await live('play')
await wait('#timeline','染色体错分配');await ok('#interpret','5 与 3')
console.log('PASS: home, settings, graph comparison, timed intervention and missegregation')
await click('mode:rescue')
await live('start')
for(let i=0;i<2;i++){
 await wait('#left',new RegExp('警报 0'+(i+1)))
 const brief=await tx('#left .mechanism'),r=bank.find(it=>it[3]===brief)
 assert(r,brief)
 const picks=await p.locator('[data-live^="try:"]').allInnerTexts()
 const correct=picks.findIndex(v=>v.includes(r[4]))
 assert(correct>=0,brief)
 if(i===0){
   await live('try:'+((correct+1)%3))
   await ok('#left','扣 5 秒')
   await live('notes');await p.waitForTimeout(1400);await click('close')
 }
 await live('try:'+correct)
 await ok('#journal',r[5])
}
await wait('#left','救援成功')
assert((await tx('.bigpoints')).match(/[1-9]/))
await tap('#book');await tap('article [data-do="read:20"]')
assert((await tx('#localSummary')).includes('救援 '+(await tx('.bigpoints'))))
await click('close');await live('replay');await ok('#left','警报 01')
await click('mode:home')
for(let w of [970,760,700,390,320]){
  await size(w,740)
  for(let key of ['home','live','rescue','story','lab']){
    if(key==='live')await hub('live')
    else if(key==='home')await tap('.brand')
    else await click('mode:'+key)
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),key+' overflow at '+w)
  }
}
assert.deepEqual(errors,[])
console.log('PASS: 2 alerts, feedback, rescue, replay, 5 viewport widths')
}finally{await b.close()}})()
