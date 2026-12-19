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
await click('mode:look');await p.setViewportSize({width:1220,height:735});await ok('#current','中期');await ok('#dna','4C')
await click('#tag');await click('#tag');await click('#spin');await click('#resetCam')
await p.mouse.move(600,355);await p.mouse.down();await p.mouse.move(700,430,{steps:5});await p.mouse.up();await p.mouse.wheel(0,-120);await click('#resetCam')
await click('#right .link');await ok('#reader article','Bub3');await click('close')
await click('start');await ok('#dna','2C');await p.selectOption('#speed','4')
await click('#play');await p.waitForFunction(()=>document.querySelector('#seek').value>0);await click('#play')
console.log('Playback OK',await tx('#current'))
await seek(6.3);await ok('#num','8');await seek(9);await ok('#num','4');await ok('#dna','2C')
await click('type:1');await click('flip');await seek(11);await ok('#num','2');await ok('#dna','2C')
await seek(16);await ok('#right','4 个细胞');await ok('#dna','1C');console.log('Mitosis and meiosis OK')
await click('mode:lab')
await click('set:damage');await click('runGate');await ok('#right','G1/S 暂停')
await click('set:p53');await click('runGate');await ok('#right','G2/M 暂停');await click('clean')
await p.locator('#production').evaluate(el=>{el.value=40;el.dispatchEvent(new Event('input'))});await click('runGate');await ok('#right','Cyclin B 积累不足')
await click('clean');await click('set:loose');await click('runGate');await ok('#right','等待动粒附着')
await click('set:sac');await click('runGate');await ok('#right','5 / 3');await ok('#right','染色体错分配');console.log('Gates OK')
await click('mode:goal');await click('answer:0');await ok('#right','请先检测')
await click('probe:2');await click('answer:1');await ok('#right','80 分')
for(let i=0;i<6;i++){
 await click('#left [data-do="case:'+i+'"]');await click('probe:1');await click('answer:'+([0,2,1,0,1,2][i]))
 await ok('#right','判断正确')
}
await ok('#left','6 / 6')
await p.reload();await click('mode:goal');await ok('#left','6 / 6');console.log('All cases and scores OK')
await click('mode:clone');await click('gene:ras');await click('gene:p53');await click('gene:damage')
await click('generation');await ok('#right','损伤应答减弱')
await click('backRound');await ok('#timeline','第 0 / 12')
await click('gene:rb');for(let i=0;i<12;i++)await click('generation')
await ok('#timeline','推演结束');console.log('Colony done')
await click('#timeline [data-do="newColony"]');await ok('#right','初始群体')
await size(390,844);await click('mode:look');await click('type:1');await click('step:14')
await ok('#right','末期 II');await click('#book');await click('#reader [data-do="read:19"]');await ok('article','STEM Calculators');await click('close')
await size(320,640)
for (let mode of ['lab','goal','clone','look']){
 await click('mode:'+mode);let width=await p.evaluate(()=>document.body.scrollWidth);assert(width<=320,mode+' width '+width)
}
assert.deepEqual(errors,[]);console.log('Mobile + errors OK')
}finally{await b.close()}})()
