'use strict'
// 存档只包含游戏进度。不读取其他站点数据，也不包含设备信息。
const Progress=(()=>{
 const M=typeof module==='undefined'?Missions:require('./missions.js')
 const version='CellFate/1'
 const entries=()=>Array(M.chapters.length).fill(null)
 const count=arr=>arr.reduce((a,b)=>a+b,0)
 function scoresOf(raw,strict=false){
   const clean={}
   if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
     for(const [id,n] of Object.entries(raw)){
       if(/^[0-5]$/.test(id)&&Number.isInteger(n)&&n>=10&&n<=100&&n%10===0)clean[id]=n
       else if(strict)throw Error('scores')
     }
   }else if(strict)throw Error('scores')
   return clean
 }
 function load(raw){
   if(typeof raw!=='string'||raw.length>65536)throw Error('size')
   const data=JSON.parse(raw)
   if(data.format!==version||!Array.isArray(data.chapters)||data.chapters.length!==8)throw Error('format')
   const chapters=data.chapters.map((s,i)=>{
     if(s===null)return null
     const checked=M.restore(JSON.stringify(s),null)
     if(!checked||checked.chapter!==i)throw Error('chapter')
     return checked
   })
   if(!Number.isInteger(data.active)||!chapters[data.active])throw Error('active')
   const stars=chapters[data.active].stars
   if(chapters.some(x=>x&&x.stars.some((n,i)=>n>stars[i])))throw Error('stars')
   const best=Object.hasOwn(data,'rescueBest')?data.rescueBest:0
   if(!Number.isInteger(best)||best<0||best>750)throw Error('rescue')
   return {format:version,active:data.active,chapters,scores:scoresOf(data.scores,true),rescueBest:best}
 }
 function pack(active,marks,scores){
   const chapters=marks.slice()
   chapters[active.chapter]=active
   return load(JSON.stringify({format:version,active:active.chapter,chapters,scores:scoresOf(scores)}))
 }
 function merge(local,other){
   const old=local.chapters[local.active],incoming=other.chapters[other.active]
   const stars=old.stars.map((n,i)=>Math.max(n,incoming.stars[i]))
   const scores={...local.scores}
   for(const [i,n] of Object.entries(other.scores))scores[i]=Math.max(n,scores[i]||0)
   const chapters=local.chapters.map((a,i)=>{
     const b=other.chapters[i]
     if(!a&&!b)return null
     // 优先较远的步骤，再比较配对数量和本轮星级。
     const weight=s=>s?s.step*100+s.links.length*10+M.grade(s):-1
     return {...(weight(a)>=weight(b)?a:b),stars}
   })
   return {format:version,active:other.active,chapters,scores,rescueBest:Math.max(local.rescueBest||0,other.rescueBest||0)}
 }
 const summary=x=>{
   const current=x.chapters[x.active]
   return '第 '+(x.active+1)+' 关 · '+(M.cleared(current)?'已完成':'第 '+(current.step+1)+' 步')+'　'+count(current.stars)+' / 24 星　挑战 '+Object.keys(x.scores).length+' / 6　救援 '+(x.rescueBest||0)+' 分'
 }
 return {entries,pack,load,merge,summary,scoresOf}
})()
if(typeof module!=='undefined')module.exports=Progress

function progressPanel(host,{snapshot,accept}){
 const current=snapshot()
 let pending=null,serial=0
 host.innerHTML='<h2>存档管理</h2><p>换设备或改用离线版前，先导出存档，再到新入口导入。文件只含关卡进度、最佳星级、挑战成绩和救援最高分。</p>'+
 '<section class="record"><small>当前进度</small><h3 id="localSummary"></h3><div class="pair"><button class="primary" id="exportGame">导出存档</button><button class="outline" id="importGame">选择存档</button></div><input type="file" id="saveFile" accept=".json,application/json" hidden></section>'+
 '<div id="loadNotice" role="status"></div><section class="record" id="incoming" hidden><small>文件中的进度</small><p id="beforeMerge"></p><small>合并后的进度</small><h3 id="afterMerge"></h3><p>保留每关最高星级、最佳挑战成绩、救援最高分和较远的关卡步骤。确认后从所选存档的关卡继续。</p><div class="pair"><button id="mergeGame" class="primary">合并并继续</button><button id="cancelGame" class="outline">取消</button></div></section>'+
 '<p class="sub">存档保存在本机浏览器，不会自动同步。离线文件和网页可能使用不同的存储空间。沙盒条件、单次调查和群体推演不会写入存档。</p>'
 const el=id=>host.querySelector('#'+id)
 const file=el('saveFile'),notice=el('loadNotice'),incoming=el('incoming')
 el('localSummary').textContent=Progress.summary(current)
 el('exportGame').onclick=()=>{
   const url=URL.createObjectURL(new Blob([JSON.stringify(current)],{type:'application/json'}))
   const a=document.createElement('a')
   a.href=url;a.download='CellFate-save-'+Date.now()+'.json'
   a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
   notice.textContent='已生成 JSON 存档，请保留下载的文件。'
 }
 el('importGame').onclick=()=>{file.value='';file.click()}
 const cancel=()=>{serial++;pending=null;incoming.hidden=true;notice.textContent=''}
 el('cancelGame').onclick=cancel
 file.onchange=async()=>{
   cancel()
   const input=file.files[0],token=serial
   if(!input)return
   try{
     if(input.size>65536)throw Error('size')
     const other=Progress.load(await input.text())
     if(token!==serial||!incoming.isConnected)return
     pending=Progress.merge(current,other)
     el('beforeMerge').textContent=Progress.summary(other)
     el('afterMerge').textContent=Progress.summary(pending)
     incoming.hidden=false
     incoming.scrollIntoView({block:'nearest'})
   }catch{
     if(token===serial)notice.textContent='无法读取该存档，请选择从游戏导出的完整 JSON 文件。本机进度未改变。'
   }
 }
 el('mergeGame').onclick=()=>{if(pending)accept(pending)}
}
