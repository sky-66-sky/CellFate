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
const resume=()=>p.locator('[data-hub=continue]').click({timeout:6500})
await resume()
const tx=sel=>p.locator(sel).innerText()
const ok=async(sel,str)=>{const v=await tx(sel);assert(v.includes(str),sel+' '+str+' vs '+v)}

const tap=async q=>p.locator(q).click({timeout:6000})
const dest=i=>'[data-hit="'+i+'"]',src=i=>'.piece[data-drag="'+i+'"]',cmd=v=>'[data-story="'+v+'"]'
const dr=async(a,b)=>{await p.locator(a).dragTo(p.locator(b),{timeout:6000});await p.waitForTimeout(300)}
const routes=['00 10 20','1011 00 10','20 00 10','10 20','10011203','0002 10','0110 01 10','10 00 20']
const next=async()=>p.locator(cmd('next')).click({timeout:8000})
const act=async(a,b)=>{await tap(src(a));await tap(dest(b))}
const found=async selector=>p.locator(selector).waitFor({state:'visible',timeout:9000})
await p.emulateMedia({reducedMotion:'reduce'})
await size(1230,740)
await ok('#right','唤醒细胞')
assert(await p.locator(cmd('level:1')).isDisabled())
await act(1,0);await ok('#reply','不能');await tap(cmd('hint'));await tap(cmd('retry'))
for(let i=0;i<routes.length;i++){
 let j=0
 for(let row of routes[i].split(' ')){
   await found(src(0))
   if(i===0&&j===1){await p.reload();await resume();await ok('#timeline','组装 G1');await tap('#tag');await tap('#tag')}
   if(i===6&&j===2)await tap(cmd('flip'))
   
   for(let k=0;k<row.length;k+=2){
     let a=row[k],b=row[k+1]
     if(!k&&((i===0&&j===0)||i===4||i===6&&j<2))await dr(i?'.source[data-drag="'+a+'"]':src(a),dest(b))
     else await act(a,b)
     if(i===4&&k===0){await p.reload();await resume();assert(await p.locator(dest(0)).isDisabled())}
   }
   j++
 }
 await found('.result')
 await ok('.result','最佳 3 星')
 console.log('Complete',i+1)
 if(i!==7)await next()
}
await ok('#right','故事通关');await tap('#left '+cmd('atlas'));await ok('#atlas','16 / 16');await ok('#atlas','6 / 6')
await tap(cmd('close'));await p.reload();await resume();await ok('#right','故事通关')
await size(320,640)
for(let i of [4,5,6]){
  await tap(cmd('level:'+i))
  assert(await p.evaluate(()=>document.body.scrollWidth<=320))
}
await act(0,1);await act(1,0);await found(src(0))
await act(0,1);await found(cmd('flip'))
assert.deepEqual(errors,[])
console.log('Mobile and book passed')
}finally{await b.close()}})()
