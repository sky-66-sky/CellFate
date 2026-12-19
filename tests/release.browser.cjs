'use strict'
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const site=path.resolve(process.argv[2]||'site')
const http=require('node:http')
let base
const assets=['about.html','media/cell.jpg','media/meiosis.jpg','media/checkpoint.jpg']
const server=http.createServer((req,res)=>{
 const uri=req.url
 const asset=assets.find(name=>uri==='/cell-fate/'+name)
 if(asset){
   res.writeHead(200,{'Content-Type':asset.endsWith('.jpg')?'image/jpeg':'text/html; charset=utf-8'})
   res.end(fs.readFileSync(path.join(site,asset)));return
 }
 if(!['/cell-fate/','/cell-fate/CellFate.html'].includes(uri)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
 res.end(uri.endsWith('/')?web:offline)
})
const web=fs.readFileSync(path.join(site,'index.html'))
const offline=fs.readFileSync(path.join(site,'CellFate.html'))
const asFile=pathToFileURL(path.join(site,'CellFate.html')).href
const pick=(p,s)=>p.locator(s).click({timeout:6500})
const stage=(p,s)=>p.locator('#timeline').getByText(s).first().waitFor({timeout:7000})
const card=(p,i)=>pick(p,'.piece[data-drag="'+i+'"]')
const send=(p,i)=>pick(p,'[data-hit="'+i+'"]')
const openProgress=p=>pick(p,'#right [data-story="learn:20"]')
async function launch(){
 const b=await chromium.launch({executablePath:process.env.CELLFATE_BROWSER||undefined,headless:true,args:['--disable-background-networking','--no-first-run','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-component-update']})
 const requests=[],errors=[]
 try{
   await new Promise((ok,fail)=>server.on('error',fail).listen(0,'127.0.0.1',ok))
   base='http://127.0.0.1:'+server.address().port+'/cell-fate/'
   async function tab(mobile=false){
     const p=await b.newPage({hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',viewport:mobile?{width:360,height:800}:{width:1220,height:750}})
     p.on('pageerror',e=>errors.push(e.message))
     await p.route(/^https?:/,r=>{
       const url=r.request().url()
       if(url===base||url===base+'CellFate.html'||assets.some(name=>url===base+name))return r.continue()
       requests.push(url);return r.abort()
     })
     return p
   }
   const p=await tab()
   await p.goto(base+'about.html')
   const [introCopy]=await Promise.all([p.waitForEvent('download',{timeout:8500}),pick(p,'nav a[download]')])
   assert(fs.readFileSync(await introCopy.path()).equals(offline))
   await p.goto(base)
   await pick(p,'#book')
   const [copy]=await Promise.all([p.waitForEvent('download',{timeout:8500}),pick(p,'a[download]')])
   assert(fs.readFileSync(await copy.path()).equals(offline))
   await pick(p,'[data-do="close"]')
   await pick(p,'[data-do="mode:goal"]');await pick(p,'[data-do="probe:0"]');await pick(p,'[data-do="answer:0"]')
   await pick(p,'[data-do="mode:story"]')
   for(let i=0;i<3;i++){await card(p,i);await send(p,0)}
   await pick(p,'[data-story="next"]')
   await card(p,1);await send(p,0);await openProgress(p)
   const [save]=await Promise.all([p.waitForEvent('download',{timeout:8000}),pick(p,'#exportGame')])
   const data=fs.readFileSync(await save.path())
   const s=JSON.parse(data)
   assert.equal(s.active,1);assert.deepEqual(s.chapters[1].links,['10']);assert.equal(s.scores[0],100)
   const m=await tab(true);await m.goto(asFile);await pick(m,'[data-hub=continue]')
   await stage(m,'接收外界信号')
   await m.locator('.piece[data-drag="0"]').tap()
   await m.locator('[data-hit="0"]').tap()
   await stage(m,'组装 G1 期激酶')
   await openProgress(m)
   for(let bad of ['{}','abc','x'.repeat(65537),JSON.stringify({...s,active:'1'})]){
     await m.locator('#saveFile').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(bad)})
     await m.locator('#loadNotice').getByText(/本机进度未改变/).waitFor({timeout:5000})
     assert(!await m.isVisible('#mergeGame'))
   }
   async function choose(){
     await m.locator('#saveFile').setInputFiles({name:'save.json',mimeType:'application/json',buffer:data})
     await m.waitForSelector('#mergeGame',{timeout:6000})
   }
   await choose()
   assert(await m.evaluate(()=>document.querySelector('article').scrollWidth<=document.querySelector('article').clientWidth))
   await pick(m,'#cancelGame');await pick(m,'[data-do="close"]');await stage(m,'组装 G1 期激酶')
   await openProgress(m);await choose();await pick(m,'#mergeGame');await stage(m,'装载解旋酶')
   await m.reload();await pick(m,'[data-hub=continue]')
   await stage(m,'装载解旋酶')
   assert(await m.locator('[data-hit="0"]').isDisabled())
   await pick(m,'[data-do="mode:goal"]')
   assert((await m.locator('#left').innerText()).includes('最佳 100 分'))
   await pick(m,'#book')
   assert.equal(await m.locator('a[download]').count(),0)
   assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
   console.log('PASS: simulated Pages subpath, offline download, export, bad files, cancel, mobile restore, reload, challenges')
 }finally{server.close();await b.close()}
}
launch().catch(e=>{console.error(e);process.exitCode=1})
