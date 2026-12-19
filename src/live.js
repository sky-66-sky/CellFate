'use strict'
function createLive({left,right,time,beep,note,icon,read}){
 const K=Kinetics,$=s=>document.querySelector(s)
 const el=(op,label,cls='outline')=>'<button data-live="'+op+'" class="'+cls+'">'+label+'</button>'
 const ref=()=>K.advance(K.create(),1200)
 const standard=ref()
 let run=K.create(),control=standard,mult=1,rescue=false,active=false,playing=false,paid=0,prev=0,lastDraw=-500,dirty=true
 let drill,record=0,lastSet='',axis='k'
 try{record=Math.min(750,Math.max(0,parseInt(localStorage.getItem('cf-rescue-v1'))||0))}catch{}
 const colors={b:'#58e8cc',k:'#bf9dff',a:'#ffb36c',s:'#73b9ff'}
 const names={b:'Cyclin B',k:'CDK1',a:'APC/C',s:'Securin',w:'Wee1',d:'Cdc25',check:'SAC'}
 const elapsed=()=>run.ticks*K.tick
 const fmt=n=>n===null?'未到达':n.toFixed(2)
 const toggleKeys=['damage','loose','sac','apc','lock','stable','dual']
 const knobs=['synthesis','wee','cdc']
 const formatVal=v=>typeof v==='boolean'?(v?'开':'关'):Math.round(v*100)+'%'
 const menu='<div class="pills labMenu"><button data-do="mode:lab">快速判读</button><button class="on" data-do="mode:live">动态实验</button></div>'
 function reset(cfg={}){
   run=K.create(cfg);paid=0;playing=false;prev=0;dirty=true
 }
 function begin(){
   const bank=K.incidents
   let first=Math.floor(Math.random()*3),second=3+Math.floor(Math.random()*(bank.length-3))
   if(lastSet===first+'-'+second)second=3+(second-2)%(bank.length-3)
   lastSet=first+'-'+second
   drill={ids:[first,second],index:0,mode:'ready',remaining:45,miss:0,details:[],result:'',seen:[],feedback:''}
   reset()
 }
 function interrupt(){
   let id=drill.ids[drill.index]
   const [key,v]=K.incidents[id]
   K.change(run,key,v)
   const pool=K.incidents.map((_,i)=>i).filter(i=>i!==id)
   const take=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]
   drill.choices=[take(),take()]
   drill.choices.splice(Math.floor(Math.random()*3),0,id)
   drill.seen=[];drill.mode='alert';drill.feedback=''
   beep(278);rebuild()
 }
 function endRescue(ok){
   playing=false
   drill.remaining=Math.max(0,drill.remaining);drill.mode='done'
   const pts=ok?Math.max(10,Math.round(300+drill.remaining*10-40*drill.miss)):0
   drill.result=ok?'救援成功':'救援超时'
   drill.score=pts
   if(pts>record){
     record=pts
     try{localStorage.setItem('cf-rescue-v1',String(record))}catch{}
   }
   beep(ok?820:186);rebuild()
 }
 function rescueLeft(){
   const r=drill,id=r.ids[r.index],problem=K.incidents[id]
   let html='<div class="line"><h2>细胞救援</h2><b class="gold">最佳 '+record+'</b></div>'
   html+='<div class="clock" id="remaining">'+Math.ceil(r.remaining)+' s</div>'
   html+='<div class="line sub"><span>已解除 '+r.index+' / 2</span><span>误判 '+r.miss+' 次</span></div><hr>'
   if(r.mode==='ready'){
     html+='<h2>两次突发异常</h2><p class="mechanism">一枚细胞即将进入 M 期。先排查 G2 期异常，再处理一次分裂故障。每轮会随机组合两种事件。</p><p class="mechanism">每次警报都要根据读数选择干预。误判扣 5 秒和 40 分。两个警报共用 45 秒，恢复动画期间不扣时。</p>'+el('start','开始救援 '+icon('arrow'),'primary')
   }else if(r.mode==='done'){
     html+='<h2>'+r.result+'</h2><div class="bigpoints">'+r.score+' 分</div>'
     if(!r.score&&problem)html+='<p class="mechanism">未解决的问题<br>'+problem[4]+'。'+problem[5]+'</p>'
     html+=el('replay','再来一轮','primary')
   }else if(r.mode==='alert'){
     html+='<h3 class="warn">警报 0'+(r.index+1)+'　'+(r.index?'分裂异常':'进入 M 期受阻')+'</h3><p class="mechanism">'+problem[3]+'</p>'
     html+=r.choices.map((k,j)=>'<button class="listBtn" data-live="try:'+j+'" '+(r.seen.includes(j)?'disabled':'')+'>'+'ABC'[j]+'　'+K.incidents[k][4]+'</button>').join('')
     html+='<div class="warn sub" role="status">'+r.feedback+'</div>'
   }else html+='<h3 class="accent">干预已生效</h3><p class="mechanism">'+r.details.at(-1)+'</p><p class="text">'+(r.index===2?'等待胞质分裂完成。':'继续监测下一处异常。')+'</p>'
   return html+'<div class="foot">'+el('again',r.mode==='done'?'返回救援说明':'重新抽取','link')+'</div>'
 }
 function panel(){
   left.innerHTML=rescue?rescueLeft():menu+'<div class="line"><h2>实时干预</h2>'+el('reset','恢复默认','link')+'</div>'+
     knobs.map((key,i)=>'<label class="liveKnob" for="knob-'+key+'"><span class="line">'+K.labels[key]+' <strong class="accent" id="value-'+key+'"></strong></span><input id="knob-'+key+'" data-knob="'+key+'" aria-label="'+K.labels[key]+'" type="range" value="'+Math.round(run.cfg[key]*100)+'" min="0" max="'+(i?200:150)+'" step="5"></label>').join('')+
     '<section class="toggles">'+toggleKeys.map(key=>'<button class="switch" role="switch" data-live="toggle:'+key+'" aria-checked="'+run.cfg[key]+'"><span>'+K.labels[key]+'</span><i></i></button>').join('')+'</section>'+
     '<div class="foot"><p class="sub">从 G2 开始。开启最后一项可比较分离酶受到双重抑制时的结果。</p></div>'
   if(!rescue)left.querySelectorAll('[data-knob]').forEach(e=>e.oninput=()=>{
     if(K.change(run,e.dataset.knob,+e.value/100))dirty=true
   })
 }
 function base(){
   const name=rescue?'救援监测':'动态实验'
   $('#sample').innerHTML='<i class="dot"></i>'+name+'　2n = 4'
   $('#hint').textContent=''
   time.innerHTML='<div class="line"><h3 id="current"></h3><span class="mono" id="simTime"></span></div><div class="playback"><i id="elapsed"></i></div>'+
     (rescue?'<p class="text" id="dispatch"></p>':'<div class="liveCtrl">'+el('restart',icon('reset',14)+' 同条件重跑','link')+el('play','开始','primary')+'<select id="simSpeed" aria-label="模拟速度">'+[.5,1,2,4].map(x=>'<option value="'+x+'" '+(mult===x?'selected':'')+'>'+x+' ×</option>').join('')+'</select></div>')
   if(!rescue)$('#simSpeed').onchange=e=>mult=Number(e.target.value)
   right.innerHTML='<div class="line"><h2>活性与含量</h2><small>相对值</small></div><div class="readouts">'+Object.entries(names).map(([k,n])=>'<div class="metric"><span>'+n+'</span><div><i id="bar-'+k+'" style="background:'+(colors[k]||'#8aa9c9')+'"></i></div><b id="read-'+k+'"></b></div>').join('')+'</div><hr>'+
    (rescue?'<h3>救援记录</h3><div id="journal"></div>':'<div class="line"><h3>实验对照</h3><select id="simAxis" aria-label="对照指标">'+Object.keys(colors).map(k=>'<option value="'+k+'" '+(axis===k?'selected':'')+'>'+names[k]+'</option>').join('')+'</select></div><div id="comparison"></div><div class="line sub"><span id="legend"></span><span>横轴为模拟时间</span></div><div id="milestones"></div><div class="line">'+el('save','设本轮为对照','link')+el('normal','标准对照','link')+'</div>')+
    '<hr><h3 id="why"></h3><p id="interpret" class="mechanism"></p><small id="lastAction"></small><div class="line">'+el('notes','模型说明','link')+el('learn','查阅课件知识','link')+'</div>'
   if(!rescue)$('#simAxis').onchange=e=>{axis=e.target.value;dirty=true}
 }
 function graph(){
   const xmax=Math.max(14,Math.ceil(Math.max(control.ticks,run.ticks)*K.tick/4)*4)
   let svg='<svg viewBox="0 0 260 103" role="img" aria-label="实线为本轮，虚线为对照">'
   for(let i=0;i<=2;i++)svg+='<path stroke="#314358" d="M23 '+(7+i*37)+' h230"/><text fill="#9cb5c9" font-size="10" y="'+(10+i*37)+'" x="1">'+(1-i*.5)+'</text>'
   for(let i=0;i<=4;i++)svg+='<text text-anchor="middle" fill="#9cb5c9" font-size="10" x="'+(23+i*57)+'" y="98">'+xmax*i/4+'</text>'
   for(let cur of [control,run]){
     let path=cur.trace.map((v,i)=>(i?'L':'M')+(23+228*v.x/xmax).toFixed(1)+' '+(81-74*v[axis]).toFixed(1)).join('')
     svg+='<path fill="none" d="'+path+'" stroke="'+(cur===run?colors[axis]+'" stroke-width="2.6':'#b8cad9" stroke-width="1.7" stroke-dasharray="4 4')+'"/>'
   }
   for(let e of run.log.slice(-10))svg+='<path d="M'+(23+228*e.stamp/xmax)+' 6v76" stroke="#eab879" stroke-opacity=".38" stroke-dasharray="2 3"/>'
   $('#comparison').innerHTML=svg+'</svg>'
   $('#legend').innerHTML='<span style="color:'+colors[axis]+'">━ 本轮</span> ┄ '+(control===standard?'标准':'已存')
   const points=[['进入 M 期','entry'],['姐妹分开','split']]
   $('#milestones').innerHTML=points.map(([n,k])=>'<div class="line"><span>'+n+'</span><span class="mono">'+fmt(run[k])+' / '+fmt(control[k])+'</span></div>').join('')+'<small>对照结果　'+(control.end||'运行片段')+'</small>'
 }
 function update(){
   const now=elapsed()
   $('#current').textContent=run.end||Bio.mito[Math.min(8,Math.floor(run.t))].name+'　'+(playing?'进行中':'已暂停')
   $('#simTime').textContent=now.toFixed(1)+' / '+K.limit
   $('#elapsed').style.width=Math.min(100,100*now/K.limit)+'%'
   for(let k of Object.keys(names)){
     $('#bar-'+k).style.width=run[k]*100+'%'
     $('#read-'+k).textContent=run[k].toFixed(2)
   }
   if(!rescue){
     const play=time.querySelector('[data-live=play]')
     play.innerHTML=icon(playing?'pause':'play',14)+(playing?'暂停':run.end?'重跑':run.ticks?'继续':'开始')
     for(const k of knobs){
       $('#knob-'+k).disabled=K.blocked(run,k)
       $('#value-'+k).textContent=formatVal(run.cfg[k])
     }
     for(const k of toggleKeys){
       const el=left.querySelector('[data-live="toggle:'+k+'"]')
       el.disabled=K.blocked(run,k);el.setAttribute('aria-checked',String(run.cfg[k]))
     }
     graph()
     right.querySelector('[data-live=save]').disabled=run.ticks===0
     const e=run.log.at(-1)
     $('#lastAction').textContent=e?'最近干预　'+e.stamp.toFixed(2)+'　'+K.labels[e.key]+' '+formatVal(e.value):'曲线和时间为教学示意。'
   }else{
     const r=drill
     $('#remaining').textContent=Math.max(0,Math.ceil(r.remaining))+' s'
     $('#remaining').classList.toggle('warn',r.remaining<10)
     $('#dispatch').textContent=({ready:'准备好后开始计时。',alert:'警报中，请根据检测结果选择干预。',follow:'正在观察干预后的细胞。',done:r.result+' · '+r.score+' 分'})[r.mode]
     $('#journal').innerHTML=r.details.map(x=>'<div class="box">'+x+'</div>').join('')||'<p class="mechanism">尚未解除异常。</p>'
   }
   $('#why').textContent=run.end||(rescue?'当前状态':'调控机制')
   $('#interpret').textContent=rescue&&drill.mode==='alert'?'对照警报中的线索与实时读数。选择能够解除异常原因的措施。':K.reason(run)
 }
 function rebuild(){panel();base();update();dirty=false;prev=0;lastDraw=-500}
 function pause(){playing=false;prev=0;dirty=true}
 function enter(isRescue){
   active=true;rescue=isRescue
   if(rescue)begin()
   else {reset();control=standard}
   rebuild()
 }
 function quit(){pause();active=false}
 document.addEventListener('click',e=>{
   const button=e.target.closest('[data-live]')
   if(!active||!button||button.disabled)return
   const [op,arg]=button.dataset.live.split(':')
   beep(495)
   switch(op){
     case 'toggle':K.change(run,arg,!run.cfg[arg]);break
     case 'reset':reset();rebuild();break
     case 'restart':reset(run.cfg);rebuild();break
     case 'play':
       if(run.end){reset(run.cfg);rebuild()}
       playing=!playing;prev=0;break
     case 'save':control=structuredClone(run);note('已固定对照曲线。可恢复默认后再做一轮。');break
     case 'normal':control=standard;break
     case 'notes':read(21);break
     case 'learn':read(run.entry===null?12:run.t<5?13:14);break
     case 'again':begin();rebuild();break
     case 'replay':begin();playing=true;interrupt();break
     case 'start':playing=true;interrupt();break
     case 'try':{
       const r=drill
       if(!rescue||r.mode!=='alert'||r.seen.includes(+arg))return
       const id=r.ids[r.index],correct=K.incidents[id]
       if(r.choices[+arg]!==id){
         r.remaining=Math.max(0,r.remaining-5);r.miss++;r.seen.push(+arg)
         const missed=K.incidents[r.choices[+arg]]
         r.feedback='扣 5 秒。'+missed[5]+'本次线索不支持该干预。'
         beep(152);if(!r.remaining)endRescue(false);else panel()
       }else{
         K.change(run,correct[0],K.controls()[correct[0]])
         r.details.push(correct[5]);r.mode='follow';r.index++;beep(805);rebuild()
       }
       break
     }
   }
   dirty=true
 })
 function frame(now){
   const delta=prev?Math.max(0,(now-prev)/1000):0;prev=now
   if(playing){
     if(rescue&&drill.mode==='alert'){
       drill.remaining-=delta
       if(drill.remaining<=0)endRescue(false)
     }
     if(playing&&(!rescue||drill.mode==='follow'||drill.mode==='alert')){
       // 警报时放慢模拟时间，让玩家有时间观察读数。
       paid+=Math.min(.6,delta)*(rescue?(drill.mode==='alert'?.25:1.7):mult)
       while(paid>=K.tick&&!run.end){
         paid-=K.tick;K.step(run)
         if(rescue&&drill.mode==='follow'&&drill.index===1&&run.t>=K.incidents[drill.ids[1]][2]){
           interrupt();break
         }
       }
       if(run.end){
         if(rescue)endRescue(drill.index===2&&run.end==='正常分裂')
         else{playing=false;dirty=true;beep(680)}
       }
     }
   }
   if(dirty||playing&&now-lastDraw>=100){update();dirty=false;lastDraw=now}
   const conf={...Bio.defaults(),loose:run.cfg.loose,sac:run.cfg.sac,damage:run.cfg.damage&&run.entry===null}
   return {state:Bio.read(run.t,{...Bio.defaults(),loose:run.bad,sac:!run.bad}),meiosis:false,conf,playing,flip:false}
 }
 return {enter,quit,frame,suspend(){prev=0;if(!rescue)pause()},
   record:()=>record,
   loadRecord(n){
     record=Math.max(record,n||0)
     try{localStorage.setItem('cf-rescue-v1',String(record));return true}catch{return false}
   }
 }
}
