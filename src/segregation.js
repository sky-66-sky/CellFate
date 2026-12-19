'use strict'
// 2n = 4。按同源对、着丝粒来源、姐妹编号给八条染色单体固定编号。
// 三维轨迹、观察面板和推断题共用一份去向记录。
const Segregation=(()=>{
 const titles=['正常分离','减 I 不分离','减 II 不分离']
 const places=['A','B','C','D']
 function plan(fault=0,flip=false){
   if(![0,1,2].includes(fault))throw RangeError('不支持的分离情形')
   const threads=Array.from({length:8},(_,i)=>{
     const id=i>>1,pair=id>>1,parent=id%2,sister=i%2
     const origin=parent?1:-1
     const swapped=sister!==parent
     const side=fault===1&&!pair?-1:origin*(pair&&flip?-1:1)
     const up=fault===2&&id===0?1:sister?1:-1
     return {i,id,pair,parent,sister,origin,swapped,side,up,
       end:swapped?1-parent:parent,
       cell:(side<0?0:2)+(up>0?0:1)}
   })
   const groups=[-1,1].map(side=>threads.filter(v=>v.side===side))
   const cells=places.map((label,i)=>({label,items:threads.filter(v=>v.cell===i)}))
   return {fault,flip,threads,groups,cells}
 }
 const plans=[0,1,2].map(f=>[plan(f,false),plan(f,true)])
 const get=(fault=0,flip=false)=>plans[fault][+!!flip]
 function table(p,t){
   const products=t>=14.96
   if(t<10.96)return null
   const units=products?p.cells.map(v=>v.items):p.groups
   return units.map((items,i)=>{
     const chromosomes=products||t>=13?items.length:items.length/2
     const expected=products?2:4
     const dna=(items.length>expected?'＞':items.length<expected?'＜':'')+(products?'1C':'2C')
     return {label:products?places[i]:['L','R'][i],chromosomes,dna,items}
   })
 }
 function explain(p,t){
   if(!p.fault)return ''
   if(p.fault===1){
     if(t<8)return '本轮将模拟第一对同源染色体在减 I 不分离。'
     if(t<9)return '长同源对朝向同一极。这里假设错误连接未被纠正。'
     if(t<10.96)return '两条长同源染色体移向同一极，各自的姐妹仍连在一起。'
     if(t<13)return '减 I 后，两枚细胞分别获得 3 条和 1 条染色体。两次分裂之间不再复制。'
     if(t<14.96)return '减 II 正常分开姐妹，但无法补回减 I 时丢失的同源成员。'
     return '减 I 时两条长同源染色体同去一极。A、B 各多一条，C、D 各少一条。'
   }
   if(t<10.96)return '减 I 正常进行。减 II 时将有一枚细胞的长染色体发生分配错误。'
   if(t<13)return 'L 细胞的长染色体将发生错误分配。R 细胞仍正常分裂。'
   if(t<14.96)return 'L 细胞的两条长姐妹染色单体同向移动，另一枚细胞正常分离。'
   return '只有 L 细胞发生减 II 不分离。A 多一条，B 少一条，C、D 数目正常。'
 }
 return {titles,places,get,table,explain,plan}
})()
if(typeof module!=='undefined')module.exports=Segregation

function makeTracker({icon,btn,read,observe,beep}){
 const S=Segregation,modal=document.createElement('dialog')
 modal.id='predict';document.body.append(modal)
 const palette=['#ff907e','#b89bff']
 const origin=x=>x?'母':'父'
 const mapName=v=>(v.pair?'短':'长')+' · '+origin(v.parent)+'源'+(v.swapped?'，末端为'+origin(v.end)+'源':'，未交换')
 const pill=v=>{
   const h=v.pair?21:30
   return '<svg aria-label="'+mapName(v)+'" role="img" width="13" height="36" viewBox="0 0 13 36"><title>'+mapName(v)+'</title><path stroke="'+palette[v.parent]+'" d="M6.5 '+(18-h/2)+'v'+h+'" stroke-width="6.5" stroke-linecap="round"/><path stroke="'+palette[v.end]+'" d="M6.5 '+(18-h/2)+'v'+(h*.16)+'" stroke-width="6.5" stroke-linecap="round"/><circle cx="6.5" cy="18" r="2.1" fill="#fff5d1"/></svg>'
 }
 function productCards(p,focus=-1,test=false){
   return '<div class="fourProducts">'+p.cells.map((cell,i)=>{
     const num=cell.items.length
     const text='<span>'+cell.label+'</span><div>'+cell.items.map(pill).join('')+'</div><strong class="'+(num!==2?'warn':'accent')+'">'+num+' 条</strong>'
     return test?'<div class="product">'+text+'</div>':'<button data-do="focusProduct:'+i+'" aria-pressed="'+(i===focus)+'" class="product">'+text+'</button>'
   }).join('')+'</div>'
 }
 function scenarioButtons(p){
   return '<div class="scenario" aria-label="选择减数分裂情形">'+S.titles.map((v,i)=>btn('scenario:'+i,v,p.fault===i?'on':'')).join('')+'</div>'
 }
 function panel(s,p,focus){
   const final=s.count===4,rows=S.table(p,s.t),error=S.explain(p,s.t)
   const same=!rows||rows.every(v=>v.chromosomes===rows[0].chromosomes)
   const label=final?'四个产物':s.info.name
   const eventAt=p.fault===1?8:11
   const mechanism=p.fault===1?'减 I 时两条同源成员同向分配。减 II 仍然分开姐妹，错误的染色体数会传给四个产物。':'减 I 时同源成员已正常分离。只有一枚次级细胞在减 II 分配姐妹时出错。'
   const count=same?s.num:rows.map(v=>v.chromosomes).join(' / ')
   const dna=same?Number(s.dna.toFixed(2))+'C':'不等'
   let body='<div class="line"><span class="kicker">'+(final?'PRODUCTS':s.info.en)+'</span><small>'+s.count+' 个细胞</small></div><h1>'+label+'</h1>'
   body+='<p class="text">'+(error&&s.k>=eventAt?error:s.info.description)+'</p>'
   body+='<div class="stats"><div><small>'+(same?'染色体数 / 细胞':final?'A / B / C / D':'L / R 染色体数')+'</small><div class="num"><b id="num" class="'+(!same&&final?'unequal':'')+'">'+count+'</b></div></div><div><small>DNA / 细胞</small><div class="num"><b id="dna">'+dna+'</b></div></div></div>'
   body+='<div class="line"><h3>'+icon('dna',17)+'分离追踪</h3>'+btn('quiz','产物判读 '+icon('arrow',14),'link')+'</div>'
   body+=scenarioButtons(p)
   if(final){
     body+=productCards(p,focus)
     const cell=p.cells[focus]
     body+='<p class="sub traceNote">'+(cell?cell.label+'　'+rows[focus].dna+'　'+cell.items.map(mapName).join('；'):'点选产物追踪来源。长短代表两对染色体，异色端代表交换片段。')+'</p>'
   }else{
     body+='<p class="mechanism">'+(error?(s.k<eventAt?error:mechanism):s.info.mechanism)+'</p>'
     if(rows)body+='<div class="pair splitRow">'+rows.map(v=>'<span>'+v.label+'　'+v.chromosomes+' 条　'+v.dna+'</span>').join('')+'</div>'
   }
   body+='<div class="pair quickTrace">'+btn('tracePlay',icon('play',14)+'重看分离','outline')+btn('products','查看产物','outline')+'</div>'
   body+='<div class="line traceMore">'+btn('read:'+(s.k<3?2:final||p.fault?7:6),'查看相关知识','link')+btn('read:23','计数说明','link')+'<small>'+(p.flip?'取向 B':'取向 A')+'</small></div>'
   return body
 }
 let deck=[],round=0,right=0,solved=false
 function draw(){
   const p=deck[round]
   modal.innerHTML='<div class="dialogbar"><b>产物判读　'+(round+1)+' / 3</b><button aria-label="关闭" data-predict="close">'+icon('close')+'</button></div><div class="quizBody"><div class="line"><span class="kicker">MEIOSIS　 /　2n = 4</span><small>已答对 '+right+' 题</small></div><h2>哪一步能解释这四个产物？</h2><p class="text">A、B 来自同一枚减 I 子细胞，C、D 来自另一枚。假设至多发生一次长染色体不分离。</p>'+productCards(p,-1,true)+'<div class="answers">'+S.titles.map((v,i)=>'<button class="outline" data-predict="'+i+'">'+v+'</button>').join('')+'</div><div id="judgment" role="status"></div></div>'
 }
 function open(){
   deck=[0,1,2].map(f=>S.get(f,Math.random()<.5))
   for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
   right=round=0;solved=false;draw();modal.showModal()
 }
 modal.addEventListener('click',e=>{
   const b=e.target.closest('[data-predict]')
   if(!b)return
   const op=b.dataset.predict,p=deck[round]
   if(op==='close'){modal.close();return}
   if(op==='replay'){modal.close();observe(p);return}
   if(op==='next'){
     if(round===2){open();return}
     round++;solved=false;draw();return
   }
   if(solved||b.disabled)return
   solved=true
   const hit=Number(op)===p.fault
   right+=Number(hit);beep(hit?800:180)
   modal.querySelectorAll('.answers button').forEach((x,i)=>{x.disabled=true;x.classList.toggle('correct',i===p.fault)})
   modal.querySelector('.kicker+small').textContent='已答对 '+right+' 题'
   modal.querySelector('#judgment').innerHTML='<h3 class="'+(hit?'accent':'warn')+'">'+(hit?'判断正确':'再看一次分配规律')+(round===2?'　·　本轮 '+right+' / 3':'')+'</h3><p class="text">'+(S.explain(p,16)||'两次分离都正常。每个产物各含一长一短两条染色体。交换改变片段来源，染色体数保持不变。')+'</p><div class="pair"><button class="outline" data-predict="replay">查看三维过程</button><button class="primary" data-predict="next">'+(round===2?'再练一轮':'下一题')+'</button></div>'
   modal.querySelector('#judgment').scrollIntoView({block:'nearest'})
 })
 return {panel,open}
}
