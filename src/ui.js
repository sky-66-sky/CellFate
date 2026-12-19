'use strict';
(()=> {
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const icons={
 rescue:'M3 12H7L10 4L14 20L17 12H21 M4 6Q12 -2 20 6M4 18Q12 26 20 18',
 gear:'M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0M10 2H14L15 5L18 6L21 6L22 10L20 12L22 14L21 18L17 18L15 19L14 22H10L9 19L6 18L3 18L2 14L4 12L2 10L3 6L6 6L9 5Z',
 map:'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
 story:'M4 21V4M4 5Q8 1 13 5T21 5V15Q17 19 12 15T4 15',
 lock:'M6 10H18Q20 10 20 12V20H4V12Q4 10 6 10M8 10V7A4 4 0 1 1 16 7V10M12 14V16',
 medal:'M6 9L2 2H9L12 7L15 2H22L18 9M19 14A7 7 0 1 1 5 14A7 7 0 1 1 19 14M9 14L11 16L15 12',
 bulb:'M9 18H15M10 21H14M9 15Q1 7 8 4Q12 1 16 4Q23 7 15 15',
 look:'M2 12Q12 -4 22 12Q12 28 2 12Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 lab:'M8 2H16M10 2V9L3 20Q3 22 5 22H19Q21 22 21 20L14 9V2M7 14H17M11 17H11.1',
 goal:'M21 12A9 9 0 1 1 12 3 M17 12A5 5 0 1 1 12 7M12 12L21 3M17 3V7H21',
 clone:'M8 5Q13 0 18 6Q24 7 21 15Q20 22 12 21Q6 23 4 17Q-1 11 8 5ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12M6 3L4 1M19 19L21 21M21 9L23 8M3 15L1 16',
 muted:'M3 9H7L12 5V19L7 15H3Z M16 10L21 15M21 10L16 15',sound:'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16M19 5Q25 12 19 19',
 full:'M3 9V3H9 M15 3H21V9M21 15V21H15 M9 21H3V15',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
 tag:'M3 3H12L21 12L12 21L3 12Z M9 8A1 1 0 1 1 7 8A1 1 0 1 1 9 8',
 orbit:'M19 8Q24 12 19 15Q14 19 6 16Q-3 12 5 8 M3 5L6 8L3 11M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
 focus:'M3 8V4H8M16 4H21V8M21 16V20H16M8 20H3V16 M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 mouse:'M5 9A7 7 0 1 1 19 9V15A7 7 0 0 1 5 15Z M12 6V10',
 reset:'M3 5V10H8 M3 10A9 9 0 1 1 4 17',
 play:'M7 4L20 12L7 20Z', pause:'M7 5H10V19H7Z M15 5H18V19H15Z',
 prev:'M6 5V19M19 5L9 12L19 19Z',next:'M18 5V19M5 5L15 12L5 19Z',
 curve:'M2 13H7L10 4L14 20L17 11H22',info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 11V17M12 7V7.3',
 arrow:'M5 12H19 M14 7L19 12L14 17',close:'M6 6L18 18 M18 6L6 18',
 dna:'M5 2C5 16 19 8 19 22 M19 2C19 16 5 8 5 22 M6 5H18 M6 19H18',
 check:'M4 12L10 18L21 6'
}
function icon(n,size=18){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="'+(['play','pause','prev','next'].includes(n)?'currentColor':'none')+'"><path d="'+icons[n]+'"/></svg>'}
const btn=(op,txt,cls='',title='')=>'<button data-do="'+op+'" class="'+cls+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+txt+'</button>'
const dot=(txt,tone='var(--mint)')=>'<span class="dotline"><i class="dot" style="--tone:'+tone+'"></i>'+txt+'</span>'
const fmt=x=>Number(x.toFixed(2)),modes={story:'故事模式',look:'分裂观察',lab:'调控沙盒',goal:'机制挑战',rescue:'限时救援',clone:'癌变推演'}
const LEFT=$('#left'),RIGHT=$('#right'),TIME=$('#timeline'),SPACE=$('#space')
$$('[data-ico]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.ico)))
let scene
try{scene=makeScene(SPACE)}catch(e){console.error(e);SPACE.innerHTML='<div class="box">三维显示需要 WebGL。请启用硬件加速或换用支持 WebGL 的浏览器。下方进度控制和知识手册仍可用。</div>';scene={draw(){},reset(){},spin(){},changeZoom(){}}}
let mode='look',t=5.35,m=false,tag=true,spin=false,flip=false,playing=false,speed=1,c=Bio.defaults(),sound=false,ac,toastID,lastKey='',frameTime=performance.now()
let fault=0,focusProduct=-1
let level=0,probes=new Set(),miss=0,solved=false,report='',scores={}
try{scores=Progress.scoresOf(JSON.parse(localStorage.getItem('cf-scores-v1')))}catch{}
function note(txt){let o=$('#toast');o.textContent=txt;o.classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>o.classList.remove('show'),2900)}
function beep(hz=590){if(!sound)return;try{ac??=new AudioContext();ac.resume();let a=ac.createOscillator(),v=ac.createGain();a.type='sine';a.frequency.value=hz;v.gain.setValueAtTime(.045,ac.currentTime);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.17);a.connect(v).connect(ac.destination);a.start();a.stop(ac.currentTime+.19)}catch{sound=false}}
const stages=()=>m?Bio.mei:Bio.mito
const seekTo=i=>m?Math.min(15.6,i+([5,9,13].includes(i)?.8:.53)):i+([6,8].includes(i)?.82:.43)
function jump(i){playing=false;t=Bio.clamp(seekTo(i),0,m?16:9);render(true)}
function posClamp(){t=Bio.clamp(t,0,m?16:Bio.barrier(c).limit)}
const cases=[
 ['停在起点','没有细胞开始新一轮 DNA 合成。先判断增殖条件是否满足。',{signal:false},['2C，核膜完整','p53 与 p21 未见明显升高','Cyclin D 低，Rb 仍限制 E2F'],['恢复促分裂信号','修复 DNA 损伤','恢复动粒附着'],0,'生长信号不足时，Rb 仍能限制 E2F，先恢复外部刺激。',10],
 ['迟迟未复制','细胞停留在 2C 附近，促分裂信号充足。',{damage:true},['2C，细胞核保持完整','损伤信号、p53、p21 均升高','Cyclin D 已表达，S 期相关 CDK 活性低'],['恢复 CDK1','关闭 p53 后放行','等待 DNA 修复'],2,'解除损伤后，p53–p21 应答可以减弱。绕开 p53 不能修复 DNA。',11],
 ['消失的凝缩','这枚细胞已有 4C DNA，却迟迟未见分裂。',{cdk:false},['核膜完整，染色质弥散','未见明显 DNA 损伤信号','Cyclin B 已积累，CDK1 活性缺失'],['补充生长信号','恢复 CDK1 功能','解除 SAC'],1,'Cyclin B 的含量不足以单独判断 MPF 活性。这里缺少进入 M 期的激酶输出。',12],
 ['最后一条连接','多条染色体已经整列，但姐妹仍然没有分开。',{loose:true},['一个姐妹动粒没有微管附着','动粒处 Mad/Bub 信号持续，MCC 高','Securin 和 Cyclin B 均维持高水平'],['恢复双向附着','关闭 SAC 直接放行','继续抑制 APC/C'],0,'SAC 正在保护细胞。只有恢复附着才能排除这次分配错误的根源。',13],
 ['两种底物','动粒已稳定附着，姐妹却仍被黏在一起。',{apc:false},['所有姐妹动粒双向附着','MCC 已下降，蛋白酶体正常','Securin 和 Cyclin B 均缺少应有的泛素标记'],['修复动粒','恢复 APC/C 功能','抑制 CDK1'],1,'两种底物都缺少标记，应优先检查共同的 E3 连接酶环节。',14],
 ['黏连未解','检查信号已经解除。究竟是什么导致姐妹仍无法分开？',{lock:true},['动粒附着正常，着丝粒黏连保留','APC/C 具备活性，Cyclin B 下降','Securin 仍然很高，分离酶活性低'],['增加 Cyclin B','抑制分离酶','恢复 Securin 降解'],2,'无法清除的 Securin 继续抑制分离酶，剩余黏连不能正常解除。',14]
]
const tests=['显微观察','检验点信号','蛋白读数']
function challenge(i){
 level=i;probes=new Set();miss=0;solved=false;report='';c={...Bio.defaults(),...cases[i][2]};t=Bio.barrier(c).limit;playing=false;lastKey=''
}
let g={ras:false,rb:false,p53:false},history=[],damageNext=false
const genes=[['ras','RAS 持续活化','增强促增殖输出'],['rb','RB1 失活','减弱生长限制'],['p53','TP53 失活','削弱典型损伤应答']]
const startCell=()=>({n:4,births:0,lost:0,stress:0})
function restart(){history=[{a:startCell(),b:startCell(),g:{...g}}];damageNext=false}
function generation(){
 if(history.length>12)return
 const {a,b}=history.at(-1)
 history.push({a:Bio.grow(a,{},damageNext),b:Bio.grow(b,g,damageNext),g:{...g},damage:damageNext});damageNext=false;beep();paint(true)
}
function switchBtn(k,name,desc,on,neg,type){return '<button data-do="'+type+':'+k+'" role="switch" aria-checked="'+on+'" title="'+desc+'" class="switch '+(neg?'danger':'')+'"><span>'+name+'</span><i></i></button>'}
function left(){
 if(mode==='look')LEFT.innerHTML='<div class="pills">'+btn('type:0','有丝分裂',!m?'on':'')+btn('type:1','减数分裂',m?'on':'')+'</div><div class="line"><h2>分裂阶段</h2><div class="counter" id="progress"></div></div><div class="steps '+(m?'meisteps':'')+'">'+stages().map((p,i)=>btn('step:'+i,'<i class="node"></i>'+p.name+'<small>'+(i<3?'间期':m?(i<8?'前期 I':i<11?'减 I':i<15?'减 II':''):'M 期')+'</small>','step')).join('')+'</div><div class="legend">'+dot('父源','var(--pink)')+dot('母源','var(--purple)')+dot('微管')+(m?btn('flip','切换独立取向 '+icon('reset',14),'link'):'')+'</div>'
 if(mode==='lab')LEFT.innerHTML='<div class="pills labMenu"><button class="on" data-do="mode:lab">快速判读</button><button data-do="mode:live">动态实验</button></div><div class="line"><h2>调控条件</h2>'+btn('clean',icon('reset',15)+' 重置','link')+'</div><div class="slider"><label for="production" class="line">Cyclin B 合成量 <b id="ratio" class="accent">'+Math.round(c.production*100)+'%</b></label><input type="range" id="production" min="0" max="100" step="5" value="'+Math.round(c.production*100)+'"></div>'+Bio.controls.map(([k,n,d,v])=>switchBtn(k,n,d,c[k],!v,'set')).join('')+'<div class="foot">'+btn('runGate','运行至检验结果 '+icon('arrow',16),'primary')+'<p class="sub" id="explain" style="margin-top:10px">试试打开「动粒未附着」，观察 SAC 的作用。</p></div>'
 if(mode==='lab')$('#production').oninput=e=>{
 c.production=Number(e.target.value)/100;$('#ratio').textContent=e.target.value+'%';playing=false;lastKey=''
 $('#explain').textContent='60% 为模拟阈值。改变条件后从 G1 重新推演到当前进度。'
 render(true)
 }
 if(mode==='goal')LEFT.innerHTML='<div class="line"><h2>机制挑战</h2><span class="counter">'+Object.keys(scores).length+' / '+cases.length+'</span></div><div class="tasks">'+cases.map((r,i)=>btn('case:'+i,'<b>'+String(i+1).padStart(2,'0')+'　'+r[0]+'</b><small>'+(scores[i]?'最佳 '+scores[i]+' 分':i===level?'调查中':'待调查')+'</small>','task '+(i===level?'on':''))).join('')+'</div><div class="foot sub">每案 100 分。首次检测免费，额外检测每次扣 10 分，误判每次扣 20 分。仅记录本机最佳成绩。</div>'
 if(mode==='clone')LEFT.innerHTML='<h2>改变细胞特性</h2><p class="sub" style="margin:10px 0">从 4 个细胞出发，逐轮与正常组对照。切换只影响后续轮次。</p>'+genes.map(([k,n,d])=>switchBtn(k,n,d,g[k],true,'gene')+'<small style="margin:5px 0">'+d+'</small>').join('')+'<hr>'+switchBtn('damage','下一轮 DNA 损伤','仅影响下一轮，两组同时受到影响',damageNext,true,'gene')+'<div class="foot">'+btn('newColony',icon('reset',15)+' 重新推演','outline')+'</div>'
}
function timeline(){
 if(mode==='clone'){
 const over=history.length>12
 TIME.innerHTML='<div class="line"><h3>第 '+(history.length-1)+' / 12 轮</h3><span class="sub">'+(over?'推演结束':damageNext?'下一轮施加损伤':'当前显示实验组')+'</span></div><div class="pair">'+btn('backRound','撤销一轮','outline')+btn(over?'newColony':'generation',over?'重置推演':'推进一轮 '+icon('next',15),'primary')+'</div>';TIME.querySelector('button').disabled=history.length===1;return
 }
 if(mode==='goal'){
 TIME.innerHTML='<div class="line"><h3>案例 0'+(level+1)+'　'+cases[level][0]+'</h3><span class="accent">'+(solved?'已解决':'待判断')+'</span></div><p class="text" style="margin-top:6px">'+cases[level][1]+'</p>';return
 }
 TIME.innerHTML='<div class="times"><span id="current"></span><span id="timeLabel"></span></div><input id="seek" type="range" min="0" max="'+stages().length+'" step=".001" aria-label="分裂进度"><div class="controls">'+btn('start',icon('reset',16)+' 从头','', '回到 G1 起点')+'<div class="row">'+btn('prev',icon('prev',18),'','上一阶段')+'<button id="play" class="play" data-do="play"></button>'+btn('next',icon('next',18),'','下一阶段')+'</div><select title="播放倍速" aria-label="播放倍速" id="speed">'+[.5,1,1.5,2,4].map(v=>'<option value="'+v+'" '+(v===speed?'selected':'')+'>'+v+' ×</option>').join('')+'</select></div>'
 $('#seek').oninput=e=>{playing=false;t=+e.target.value;posClamp();render(true)}
 $('#speed').onchange=e=>speed=+e.target.value
}
function dataCard(s){
 let {k,info,count,num,dna,stop,bad}=s
 const mm=m&&k>=3,suffix=count>1?'每枚细胞':'整枚细胞'
 return '<div class="line"><span class="kicker">'+info.en+'</span><em class="status '+(stop||bad?'warn':'')+'" style="font-style:normal">'+(stop?'阻滞':bad?'异常':s.complete?'已完成':s.stage)+'</em></div><h1>'+info.name+'</h1><p class="text">'+(stop?s.b.why:info.description)+'</p>'+
 '<div class="stats"><div><small>染色体数</small><div class="num"><b id="num">'+(bad&&count===2?'5 / 3':num)+'</b><small>条</small></div></div><div><small>DNA 含量</small><div class="num"><b id="dna">'+(bad&&count===2?'不等':fmt(dna)+'C')+'</b></div></div></div>'+
 '<div class="line sub"><span>'+(bad&&count===2?'两个产物分配不均':suffix+'计数')+'</span><span>'+count+' 个细胞</span></div>'+
 (mm?'<hr><h3>'+icon('dna')+'分离对象</h3><p class="mechanism">'+(k<=10?'第一次分裂分开同源染色体，着丝粒附近的姐妹黏连得到保护。':'第二次分裂分开姐妹染色单体。减 I 与减 II 之间没有 S 期。')+'</p>':'<hr><div class="line"><h3>'+icon('curve')+'周期调控</h3><small>相对值</small></div><div id="plot"></div><div class="keys">'+dot('Cyclin B 含量')+dot('CDK1 活性','var(--purple)')+'</div>')+
 (mode==='lab'?'<div class="rack" id="rack"></div>':'')+
 '<hr><h3 class="'+(stop||bad?'warn':'')+'">'+icon('info',17)+(stop?s.b.name:bad?'染色体错分配':'调控机制')+'</h3><p class="mechanism">'+(stop?('当前可达 '+fmt(s.dna)+'C。调整对应条件后，点播放继续，或再次运行至检验结果。'):bad?'SAC 未阻止异常分离。这里示意一条未正确附着的子染色体移向错误一极，出现 5 与 3 的分配。':info.mechanism)+'</p>'+
 btn('read:'+(stop?s.b.page:bad?13:info.page),'查看相关知识 '+icon('arrow',15),'link')
}
function graph(s){
 const max=s.b.limit,N=110,X=i=>8+244*i/9,Y=v=>97-81*v
 let out='<svg class="graph" role="img" aria-label="周期蛋白含量与激酶相对活性示意，竖线表示当前时刻" viewBox="0 0 260 121">'
 for(let y of [16,43,70,97])out+='<path d="M8 '+y+'H252" stroke="#243648" stroke-dasharray="3 4"/>'
 for(let [x,text] of [[.5,'G1'],[1.5,'S'],[2.5,'G2'],[5.95,'M']])out+='<text text-anchor="middle" y="116" x="'+X(x)+'" font-size="11" fill="#96adbf">'+text+'</text>'
 for(let x of [1,2,3])out+='<path d="M'+X(x)+' 10V97" stroke="#23354a"/>'
 out+='<path d="M'+X(s.t)+' 4V99" stroke="#b8dfed" stroke-dasharray="3 3" opacity=".65"/>'
 const profile=Array.from({length:N+1},(_,i)=>Bio.values(max*i/N,c))
 for(let [key,col] of [['cyclin','#57e4c9'],['cdk1','#b395ff']]){
 let d='';for(let i=0;i<=N;i++){let a=max*i/N,y=Y(profile[i][key]);d+=(i?'L':'M')+X(a).toFixed(1)+' '+y.toFixed(1)}
 out+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+X(s.t)+'" cy="'+(Y(Bio.values(s.t,c)[key]))+'" r="3.6" fill="'+col+'" stroke="#081525" stroke-width="1.4"/>'
 }
 return out+'</svg>'
}

function caseCard(){
 let r=cases[level]
 if(solved)return '<div class="kicker">CASE CLOSED</div><h1>判断正确</h1><div class="box accent">本次 '+points()+' 分　最佳 '+scores[level]+' 分</div><p class="mechanism">'+r[6]+'</p>'+btn('read:'+r[7],'查看机制原理 '+icon('arrow',15),'link')+'<hr>'+btn('case:'+((level+1)%cases.length),level===5?'回到第一案':'进入下一案','primary')+'<div class="pair">'+btn('case:'+level,'重新调查','outline')+'</div>'
 return '<div class="line"><h2>收集证据</h2><b class="accent">'+points()+' 分</b></div><p class="sub" style="margin:7px 0">至少检测一项，再选择最合理的干预。</p>'+tests.map((x,i)=>probes.has(i)?'<div class="box"><b class="accent">'+x+'</b><br>'+r[3][i]+'</div>':btn('probe:'+i,'＋　'+x,'listBtn')).join('')+'<hr><h3>如何恢复正常分裂？</h3><div class="tasks">'+r[4].map((x,i)=>btn('answer:'+i,'ABC'[i]+'　'+x,'listBtn')).join('')+'</div><div class="warn">'+report+'</div>'
}
const points=()=>Math.max(10,100-Math.max(0,probes.size-1)*10-miss*20)
function cloneCard(){
 let item=history.at(-1),{a,b}=item
 const peak=Math.max(...history.map(r=>Math.max(r.a.n,r.b.n)))
 const unit=10**Math.floor(Math.log10(peak/4))
 const step=Math.max(1,[1,2,2.5,5,10].map(x=>Math.ceil(x*unit)).find(v=>v*4>=peak))
 const X=i=>34+18*i,Y=n=>106-24*n/step
 let graph='<svg viewBox="0 0 260 133" class="graph" role="img" aria-label="第 '+(history.length-1)+' 轮，正常组 '+a.n+' 个，实验组 '+b.n+' 个细胞">'
 for(let i=0;i<=4;i++){
   const n=i*step,y=Y(n)
   graph+='<path d="M34 '+y+'H250" stroke="#284151"/><text text-anchor="end" x="28" y="'+(4+y)+'" font-size="10" fill="#a0b6c9">'+n+'</text>'
 }
 for(let v of [0,3,6,9,12])graph+='<text text-anchor="middle" x="'+X(v)+'" y="126" fill="#a0b6c9" font-size="10">'+v+'</text>'
 for(let [k,col] of [['a','#58e8cc'],['b','#ff976d']]){
   const line=history.map((r,i)=>(i?'L':'M')+X(i)+' '+Y(r[k].n)).join(' ')
   graph+='<path d="'+line+'" stroke-width="2.5" fill="none" stroke="'+col+'"/><circle cx="'+X(history.length-1)+'" cy="'+Y(item[k].n)+'" r="3" fill="'+col+'"/>'
 }
 const name=history.length===1?'初始群体':(item.damage&&item.g.p53)?'损伤应答减弱':b.n>a.n?'净增殖增加':b.n<a.n?'净增殖减少':'两组数量相同'
 return '<div class="kicker">CLONAL GROWTH</div><h1>'+name+'</h1><div class="stats"><div>'+dot('正常组')+'<div class="num"><b>'+a.n+'</b></div></div><div>'+dot('实验组','#ff976d')+'<div class="num"><b>'+b.n+'</b></div></div></div>'+graph+'</svg><small>纵轴为细胞数（自动缩放），横轴为观察轮次</small><hr><h3>实验组上一轮</h3><p class="mechanism">'+(history.length===1?'尚未推进。先观察正常生长，再加入变化。':('新生 '+b.births+' 个，移除 '+b.lost+' 个。'+(item.damage?(item.g.p53?'TP53 失活，模型中的损伤清除减弱。':'损伤应答使增殖暂停并清除部分细胞。'):'未施加额外损伤。')))+'</p><p class="sub">达到密度阈值后，正常组停止扩增。色调表示上一轮异常条件的数量。细胞数增加或单个突变均不足以判定癌变。</p><hr>'+btn('read:16','查看肿瘤多步演化 '+icon('arrow',15),'link')
}
function paint(refresh=false){
 if(refresh){left();timeline()}
 lastKey='';render(true)
}
let lastChart=0
const story=createStory({left:LEFT,right:RIGHT,space:SPACE,time:TIME,scene,beep,note,icon,read,reset(){scene.reset();spin=false;$('#spin').classList.remove('on');$('#spin').setAttribute('aria-pressed','false')}})
const live=createLive({left:LEFT,right:RIGHT,time:TIME,beep,note,icon,read})
const tracker=makeTracker({icon,btn,read,beep,observe(p){fault=p.fault;flip=p.flip;replayTrace()}})
function replayTrace(){
 focusProduct=-1;scene.reset();spin=false;camControls()
 t=fault===2?12.28:8.24
 playing=true;frameTime=performance.now();lastKey=''
 render(true)
}
const home=createHome({story,icon,read,setMode,beep})
const isLive=()=>mode==='live'||mode==='rescue'
function render(force=false,now=performance.now()){
 if(mode==='home'){scene.draw(home.frame(now),now,force);return}
 if(isLive()){scene.draw({...live.frame(now),tag},now,force);return}
 if(mode==='story'){scene.draw(story.frame(now),now,force);return}
 posClamp();let s=Bio.read(t,c,m),k=s.k,clone=mode==='clone'?{n:history.at(-1).b.n,level:Object.values(history.at(-1).g).filter(Boolean).length}:null
 const tracking=m&&mode==='look'
 if(!tracking||s.count!==4)focusProduct=-1
 const key=[mode,m,k,s.stop,s.complete,s.bad,s.count,solved,level,fault,flip,focusProduct].join('_')
 if(lastKey!==key){
 if(lastKey&&playing)beep(320+35*k)
 lastKey=key
 if(mode==='look'){
 $$('.step').forEach((b,i)=>{b.classList.toggle('on',k===i);b.classList.toggle('done',i<k);b.setAttribute('aria-current',i===k?'step':'false')})
 const cur=$('.step.on'),parent=$('.steps')
 if(cur&&parent.scrollWidth>parent.clientWidth)parent.scrollLeft=cur.offsetLeft-parent.clientWidth/2+cur.offsetWidth/2
 if(cur&&m&&parent.scrollHeight>parent.clientHeight){let top=cur.getBoundingClientRect().top-parent.getBoundingClientRect().top;if(top<0||top>parent.clientHeight-cur.offsetHeight)parent.scrollTop+=top-(parent.clientHeight-cur.offsetHeight)/2}
 $('#progress').innerHTML='<b>'+String(k+1).padStart(2,'0')+'</b> / '+String(stages().length).padStart(2,'0')
 }
 RIGHT.innerHTML=tracking?tracker.panel(s,Segregation.get(fault,flip),focusProduct):mode==='goal'?caseCard():clone?cloneCard():dataCard(s)
 $('#sample').innerHTML=dot(clone?'实验组　'+clone.n+' 个细胞':m?(fault?Segregation.titles[fault]:'生殖细胞　2n = 4'):'动物细胞　2n = 4')
 $('#hint').innerHTML=s.stop&&mode==='lab'?'<span class="warn">'+s.b.name+'　调整左侧条件后继续</span>':s.complete&&mode!=='goal'?'<span class="accent">本轮分裂完成</span>':icon('mouse',15)+(matchMedia('(max-width:700px)').matches?'单指旋转　双指缩放':'拖动旋转　滚轮缩放')
 force=true
 }
 if(mode==='look'||mode==='lab'){
 $('#seek').value=t;$('#seek').style.setProperty('--pos',t/stages().length*100+'%')
 $('#current').textContent=s.info.name+'　'+(playing?'播放中':s.stop?'已阻滞':s.complete?'已结束':'已暂停')
 $('#timeLabel').innerHTML='<b>'+String(k+1).padStart(2,'0')+'</b> / '+String(stages().length).padStart(2,'0')+' 阶段'
 const pl=$('#play'),label=playing?'暂停':s.complete?'重新播放':'播放'
 if(pl.title!==label){pl.title=label;pl.setAttribute('aria-label',label);pl.innerHTML=icon(playing?'pause':'play',19)}
 if($('#dna')&&!(tracking&&s.count>1))$('#dna').textContent=(s.bad&&s.count===2?'不等':fmt(s.dna)+'C')
 if(force||now-lastChart>85){
 lastChart=now
 if($('#plot'))$('#plot').innerHTML=graph(s)
 if($('#rack')){const v=Bio.values(t,c);$('#rack').innerHTML=[['p21','p21'],['SAC','sac'],['APC/C–Cdc20','apc'],['Securin','securin']].map(([name,key])=>'<div class="line">'+name+'<div class="gauge"><i style="width:'+v[key]*100+'%"></i></div></div>').join('')}
 }
 }
 scene.draw({state:s,meiosis:m,conf:c,tag,flip,clone,playing,fault,focusProduct,tracking},now,force)
}
function setMode(n){
 fault=0;flip=false;focusProduct=-1;$('#app').classList.remove('tracing')
 if(mode==='story')story.exit()
 if(mode==='home')home.exit()
 if(isLive())live.quit()
 if(n==='home'){LEFT.innerHTML=RIGHT.innerHTML=TIME.innerHTML='';$('#hint').textContent=''}
 window.scrollTo(0,0)
 playing=false;mode=n;lastKey='';scene.reset();spin=false;tag=n!=='clone'&&home.labels();m=false;c=Bio.defaults();t=n==='lab'?2.62:5.35
 if(n==='goal'){challenge(0);speed=1}
 if(n==='clone'){g={ras:false,rb:false,p53:false};restart()}
 $('#app').dataset.mode=n;$('#nav').innerHTML=Object.entries(modes).map(([k,v])=>btn('mode:'+k,icon(k,19)+v,k===(n==='live'?'lab':n)?'on':'')).join('')
 $('#tag').hidden=n==='clone';camControls()
 if(n==='story'){tag=false;story.enter();render(true)}
 else if(n==='home'){home.enter();render(true)}
 else if(isLive()){live.enter(n==='rescue');render(true)}
 else paint(true)
 LEFT.scrollTop=RIGHT.scrollTop=0
}
function camControls(){for(let [id,v] of [['tag',tag],['spin',spin]]){if(mode==='story'&&id==='tag')continue;$('#'+id).classList.toggle('on',v);$('#'+id).setAttribute('aria-pressed',String(v))}}
function play(){
 if(!['look','lab'].includes(mode))return
 if(playing)playing=false
 else if(Bio.read(t,c,m).stop)note('周期已暂停，请先解除阻滞条件。')
 else{if(t>=stages().length)t=0;frameTime=performance.now();playing=true}
 render(true)
}
const menu=['使用说明','周期概览','计数与流式图','周期与同步化','凝缩与黏连','纺锤体与胞质分裂','减数分裂','配子与分离','MPF 的发现','Cyclin 与 CDK','Rb 与复制许可','DNA 损伤','CDK1 的活化','纺锤体检验点','APC/C 的支路','增殖与癌变','肿瘤演化','异常判读','四个转换','七个参考项目','存档管理','动态模型','主题索引','计数与模型边界']
function topicGuide(){
 const rows=[
  ['细胞周期、DNA 含量与检验点',[1,2,11],'分裂观察 · G1 到 G2'],
  ['同步化与特殊细胞周期',[3],'手册阅读'],
  ['凝缩、黏连与纺锤体组装',[4],'分裂观察 · 前期'],
  ['核被膜解体、动粒与整列',[4,5,13],'故事 05 · 双向附着'],
  ['后期运动、收缩环与胞质分裂',[5,14],'故事 06 · 解除黏连'],
  ['联会、交换与前期 I 五个时期',[6],'故事 07 · 同源交换'],
  ['同源分离、减 II 与配子',[6,7],'减数分裂 · 切换独立取向'],
  ['MPF 的发现与细胞融合证据',[8],'手册阅读'],
  ['Cyclin、CDK 与抑制因子',[9,12],'故事 04 · 启动分裂'],
  ['CDK1 调控与进入 M 期',[12,21],'动态实验 · 比较 Wee1 与 Cdc25'],
  ['APC/C、两种底物与 SAC',[13,14],'限时救援 · 第二次警报'],
  ['Rb、E2F 与复制许可',[9,10],'故事 01–02 · 唤醒与复制'],
  ['损伤检验点与外界因素',[11,18],'故事 03 · 损伤警报'],
  ['癌细胞的特征',[15],'癌变推演 · 密度限制'],
  ['癌基因、抑癌基因与多步演化',[11,16],'故事 08 · 失控的邻居'],
  ['肿瘤干细胞、治疗概述与 p53',[15,16,11],'手册阅读']
 ]
 return '<h2>主题索引</h2><p>选择感兴趣的主题，点击绿色链接阅读相关内容。每个主题下方都列出了对应的游戏任务。图中分子、时间和干预结果均为示意。</p>'+
  [rows.slice(0,7),rows.slice(7)].map((part,k)=>'<h3>'+(k?'细胞增殖调控与癌细胞':'细胞周期与细胞分裂')+'</h3>'+
    part.map(([title,sections,game])=>'<div class="lessonRow"><div><b>'+title+'</b><small>'+game+'</small><div>'+sections.map(j=>btn('read:'+j,menu[j],'link')).join('')+'</div></div></div>').join('')
   ).join('')+'<aside>索引反映主题对应关系。经典实验、特殊细胞周期、治疗概述等内容以阅读为主。完整的假设和简化见「动态模型」。</aside>'
}
function read(i){
 if(isLive())live.suspend()
 playing=false;render(true)
 const dlg=$('#manual'),content=$('#reader')
 if(!dlg.open){content.innerHTML='<div id="contents">'+menu.map((v,k)=>btn('read:'+k,(k&&k<20?String(k).padStart(2,'0')+'　':'')+v,'listBtn')).join('')+'</div><article></article>';dlg.showModal()}
 $$ ('#contents button').forEach((b,j)=>b.classList.toggle('on',j===i))
 $('#contents .on').scrollIntoView({block:'nearest',inline:'nearest'})
 const article=$('article')
 if(i===23){
   article.innerHTML='<h2>怎么核对画面与读数？</h2><p>本例使用两对同源染色体，2n = 4。长、短各一对，红色表示父源，紫色表示母源。按着丝粒计数，1C 表示一套未复制的单倍体基因组的 DNA 含量。</p><h3>先确定计数范围</h3><div class="scroll"><table><tr><th>时相</th><th>每个细胞染色体数</th><th>DNA</th></tr><tr><td>G1</td><td>4</td><td>2C</td></tr><tr><td>复制结束至有丝分裂中期</td><td>4</td><td>4C</td></tr><tr><td>有丝分裂后期，胞质未分开</td><td>8</td><td>4C</td></tr><tr><td>正常减 I 结束后</td><td>2</td><td>2C</td></tr><tr><td>正常减 II 后期，胞质未分开</td><td>4</td><td>2C</td></tr><tr><td>正常减 II 结束后</td><td>2</td><td>1C</td></tr></table></div><p>两次减数分裂之间没有新的 S 期。交叉互换改变片段来源，独立取向改变整条同源染色体的去向。这里每对安排一次非姐妹交换。分裂产物的短线是染色体来源示意，为了阅读，已将去凝缩后的染色质画成直杆。</p><h3>为什么会出现 3、3、1、1 或 3、1、2、2？</h3><p>本例只改变一对长染色体的分配。减 I 同源不分离会影响四个产物。仅一枚细胞在减 II 发生姐妹不分离时，另外两个产物的数目正常。A、B 来自 L 细胞，C、D 来自 R 细胞。编号跟随细胞，旋转视角不会重新编号。</p><p>异常时只表示 DNA 多于或少于正常值。长短不提供真实碱基对数，不能把“多一条”直接换算为“多半个 C”。演示假定异常未及时纠正，两个分裂周期均完成，未模拟产物存活率。</p><h3>比较两种调控假设</h3><p>快速判读和救援将 Securin 降解与 Cyclin B 降解的主要作用分开显示。在动态实验中开启「Cyclin B 不降解」观察姐妹分离，再恢复默认，同时开启「Cyclin B 不降解」和「CDK1 抑制分离酶」重跑。后一种情形要求 Securin 与 CDK1 活性同时下降。脊椎动物存在这两种抑制途径，具体贡献随细胞环境而变。</p><aside>延伸阅读见 <a href="https://www.ncbi.nlm.nih.gov/books/NBK26840/" target="_blank" rel="noopener noreferrer">减数分裂机制</a>、<a href="https://www.ncbi.nlm.nih.gov/books/NBK557691/" target="_blank" rel="noopener noreferrer">染色体异常</a>、<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3035131/" target="_blank" rel="noopener noreferrer">分离酶的双重调控</a>。</aside>'
   article.scrollTop=0;return
 }
 if(i===22){article.innerHTML=topicGuide();article.scrollTop=0;return}
 if(i===21){
   article.innerHTML='<h2>动态实验与救援</h2><p>从完成复制的 G2 细胞出发。开始后调低 Cyclin B 合成或 Cdc25 强度，观察 CDK1 曲线。用「设本轮为对照」固定模拟片段或整轮结果，再恢复默认并重新开始。虚线为对照，实线为当前条件，竖线表示干预。里程碑按本轮和对照顺序显示。</p><h3>为什么有些开关会锁定？</h3><p>动态模式只影响当前及未来状态。进入 M 期后锁定 G2 调节，进入中期时锁定动粒和 SAC 条件。若想从 G2 起应用当前设置，选择「同条件重跑」。快速判读则会重算整轮，适合观察 G1 和 S 期问题。</p><h3>反馈与降解</h3><p>Cyclin B 增加可用的激酶复合物。Cdc25 促进 CDK1 活化，Wee1 加强抑制。活性 CDK1 又能增强 Cdc25 并减弱 Wee1。稳定附着后，SAC 抑制信号下降，APC/C 促进 Securin 和 Cyclin B 降解。分别观察两条支路时，模型允许姐妹先分开、退出 M 期受阻。开启「CDK1 抑制分离酶」后，CDK1 活性也要低于 0.22，姐妹才会分开。该阈值仅用于对照两种模型假设。</p><h3>时间与阈值</h3><p>每步 0.05 个模拟时间单位。用 CDK1 活性高于 0.46、Securin 低于 0.16 等条件近似阶段转换。图表各量分别归一化至 0–1，滑块百分数为相对默认输入。48 单位观测结束仍未分裂，只表示这一时段内未完成。以上参数均为模拟设定，无实测单位。</p><h3>限时救援</h3><p>两次异常共享 45 秒答题时间。警报期间模拟减速。每次误判再扣 5 秒和 40 分，两次干预均奏效后观察分裂。打开手册或切入后台会暂停倒计时，退出模式结束本轮。救援最高分随存档一起导出。</p><aside>可复习手册第 12–14 节。</aside>'
   article.scrollTop=0;return
 }
 if(i===20){
   progressPanel(article,{
     snapshot:()=>({...story.snapshot(scores),rescueBest:live.record()}),
     accept:data=>{
       let persisted=story.apply(data)
       persisted=live.loadRecord(data.rescueBest)&&persisted
       scores=data.scores
       try{localStorage.setItem('cf-scores-v1',JSON.stringify(scores))}catch{persisted=false}
       dlg.close();setMode('story')
       note(persisted?'存档已合并，已保留最佳成绩。':'进度已载入，但无法完整保存。关闭前请再导出一次。')
     }
   })
   article.scrollTop=0
   return
 }
 article.innerHTML=i?chapters[i-1]:'<h2>从一枚细胞开始</h2><p>第一次玩可以先选主页的「新手练习」，试着把分子与膜受体配对。练习不扣星，也不改动存档。「开始游戏」会带你进入第一关。有进度后可继续游戏，也可在关卡地图回到已解锁的关卡。点击左上角 Cell Fate 标志返回主页。动态实验和限时救援的读数、计时与对照规则见「动态模型」。</p><h3>故事模式</h3><p>依次完成八关。将工具拖到发光的目标上，或先点击工具，再点目标。也可以用 Tab 选中按钮并按回车。分子任务可点「细胞」切换尺度。每关初始三星，每次误操作或首次查看某一步提示扣一星，最低一星。重玩可提高最佳成绩。图鉴与成就随通关解锁，进度自动保存在本浏览器。</p><p>前六关围绕伤口修复。第二关回看 G1 期复制许可，第三关对照两枚细胞的损伤应答。第七关单独观察生殖细胞，第八关回到组织。分子构型、复制起点数、信号先后和分组干预是机制示意，不表示真实空间比例或医疗方案。</p><h3>分裂观察</h3><p>切换到减数分裂，可选择正常分离、减 I 不分离或减 II 不分离。点击「查看产物」，选中 A–D 追踪各条染色体来源。点「产物判读」练习判断异常发生在哪一次分裂。</p><p>Cell Fate 用定性模型展示细胞分裂。分裂观察从中期开始，点「从头」可以从 G1 期观看。选阶段、拖动进度条或使用方向键前后切换，空格键播放或暂停。拖动模型旋转，滚轮或双指缩放。</p><h3>快速判读 · 一次只改变一个条件</h3><p>在调控沙盒的「快速判读」中打开「动粒未附着」，运行到检验结果。比较恢复附着与关闭 SAC 的两种结果。开关表示整轮条件，改变它会从 G1 重新计算到当前时刻。拖动 Cyclin B 合成量滑块，观察它对形成活性 MPF 的影响。60% 是演示设定，不是真实细胞的固定阈值。先发生的阻滞优先。</p><h3>机制挑战与癌变推演</h3><p>挑战中先观察读数，再选能解除病因的干预。推演中一轮表示一个观察窗口。两组均从 4 个细胞出发，正常组在密度阈值 12 以上停止净增长。促分裂改变可放宽限制。模拟损伤时，简化模型采用暂停增殖及移除部分细胞来表示完整应答。TP53 缺失仅削弱这里示范的应答。</p><h3>模型边界</h3><p>以 2n = 4 为例，红橙、紫色表示父源和母源，亮点表示动粒。阶段等长便于观察，曲线和活性条均为示意，数值没有实验单位。图中只绘出当前条件下可以到达的部分。减数分裂前的间期简化为常规三段，独立取向可以切换。三维形态、分裂沟和细胞器运动经过简化，计数以右侧为准。推演不代表临床风险或真实生长率。</p><h3>学习资料</h3><p>手册的 19 节内容涵盖细胞周期、分裂调控、异常增殖与案例分析。正文、游戏和模型均可离线使用，外部参考链接需联网。三维渲染使用 Three.js r160（MIT）。</p>'+btn('read:1','阅读第一节 '+icon('arrow',15),'link')
 if(!i){
   const toolbar=document.createElement('div')
   toolbar.className='manualTools'
   toolbar.innerHTML=btn('read:22','主题索引 '+icon('book',15),'link')+btn('read:20','存档管理 '+icon('arrow',15),'link')+btn('read:21','动态模型 '+icon('curve',15),'link')+btn('read:23','计数说明 '+icon('dna',15),'link')
   if(document.querySelector('meta[name="cellfate-web"]')){
     toolbar.insertAdjacentHTML('beforeend',location.protocol==='file:'?'<a href="./CellFate.html">打开离线版</a>':'<a href="./CellFate.html" download="CellFate.html">下载离线版</a>')
   }
   article.querySelector('h2').after(toolbar)
 }
 article.scrollTop=0
}
function action(code){
 let [op,arg]=code.split(':'),n=Number(arg)
 switch(op){
 case 'mode':if(mode!==arg)setMode(arg);return
 case 'type':if(m===!!n)return;m=!!n;flip=false;fault=0;focusProduct=-1;$('#app').classList.toggle('tracing',m);playing=false;t=m?5.77:5.35;scene.reset();spin=false;camControls();paint(true);return
 case 'step':jump(n);return
 case 'flip':flip=!flip;if(t<7)t=8.4;note('短同源对朝向已翻转，交换片段保持原有来源。');break
 case 'quiz':playing=false;render(true);tracker.open();return
 case 'scenario':
   if(n===fault)return
   fault=n;focusProduct=-1;playing=false
   if(t<14.96)t=fault===2?12.54:8.48
   break
 case 'tracePlay':replayTrace();return
 case 'products':playing=false;t=16;focusProduct=-1;scene.reset();spin=false;camControls();break
 case 'focusProduct':focusProduct=focusProduct===n?-1:n;break
 case 'start':t=0;playing=false;break
 case 'prev':jump(Math.max(0,Math.min(stages().length-1,Math.floor(t))-1));return
 case 'next':if(Bio.read(t,c,m).stop){note('请先解除当前检验点的阻滞');return}t=Math.floor(t)>=stages().length-1?stages().length:seekTo(Math.floor(t)+1);playing=false;break
 case 'play':play();return
 case 'clean':c=Bio.defaults();t=0;playing=false;paint(true);return
 case 'set':c[arg]=!c[arg];playing=false;lastKey='';LEFT.querySelector('[data-do="set:'+arg+'"]').setAttribute('aria-checked',String(c[arg]));$('#explain').textContent=Bio.controls.find(v=>v[0]===arg)[2];break
 case 'runGate':t=Bio.barrier(c).limit;playing=false;break
 case 'case':challenge(n);paint(true);RIGHT.scrollTop=0;return
 case 'probe':if(!probes.has(n))probes.add(n);report='';lastKey='';break
 case 'answer':
 if(!probes.size){report='请先检测一项证据。';lastKey='';break}
 if(n!==cases[level][5]){miss++;report='这项干预未能解除根因，请重新检查证据。';lastKey='';beep(190);break}
 solved=true;c=Bio.defaults();playing=true;frameTime=performance.now();scores[level]=Math.max(scores[level]||0,points())
 try{localStorage.setItem('cf-scores-v1',JSON.stringify(scores))}catch{}
 beep(870);paint(true);return
 case 'gene':if(arg==='damage')damageNext=!damageNext;else g[arg]=!g[arg];paint(true);return
 case 'generation':generation();return
 case 'newColony':g={ras:false,rb:false,p53:false};restart();paint(true);return
 case 'backRound':if(history.length>1){const old=history.pop();g={...old.g};damageNext=old.damage}paint(true);return
 case 'read':read(n);return
 case 'close':$('#manual').close();return
 }
 render(true)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled){beep(490);action(b.dataset.do)}})
$('#book').onclick=()=>read(0)
$('#tag').onclick=()=>{if(mode==='story'){story.toggle();return}tag=!tag;camControls();render(true)}
$('#spin').onclick=()=>{spin=scene.spin();camControls()}
$('#resetCam').onclick=()=>{scene.reset();spin=false;camControls();render(true)}
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('当前浏览器暂不支持全屏。')}}
// 本地合成的短乐句，默认静音，页面失去可见性时停止。
let phrase=0,interval,musicBus
function soundtrack(){
 clearInterval(interval)
 if(musicBus){musicBus.disconnect();musicBus=null}
 if(!sound||!ac||document.hidden)return
 musicBus=ac.createGain();musicBus.gain.value=.016;musicBus.connect(ac.destination)
 const chords=[[50,57,62,66,69],[47,54,59,62,66],[43,50,59,62,69],[45,52,57,61,64]]
 function bar(){
   let notes=chords[phrase++%chords.length]
   for(let [i,n] of notes.entries()){
     let osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+i*.54
     osc.frequency.value=440*2**((n-69)/12)
     gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.72,t+.4)
     gain.gain.exponentialRampToValueAtTime(.001,t+4.6)
     osc.connect(gain).connect(musicBus);osc.start(t);osc.stop(t+4.8)
   }
 }
 bar();interval=setInterval(bar,4320)
}
$('#audio').onclick=()=>{sound=!sound;beep();soundtrack();$('#audio').innerHTML=icon(sound?'sound':'muted');$('#audio').title=sound?'关闭音乐和音效':'开启音乐和音效';$('#audio').setAttribute('aria-label',$('#audio').title)}
document.onkeydown=e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select')||!['look','lab'].includes(mode))return
 if(e.code==='Space'&&(!e.target.matches('button')||e.target.closest('.steps,#timeline'))){e.preventDefault();play()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();action(e.code==='ArrowLeft'?'prev':'next')}
}
$('#manual').addEventListener('close',()=>{if(isLive())live.suspend()})
document.addEventListener('visibilitychange',()=>{soundtrack();if(isLive())live.suspend();if(document.hidden){playing=false;frameTime=performance.now()}})
function animate(now){
 if(document.hidden){frameTime=now;requestAnimationFrame(animate);return}
 let dt=Math.min(.095,(now-frameTime)/1000);frameTime=now
 if(playing){
 t+=dt*speed/(mode==='goal'?.78:3.8);posClamp()
 const state=Bio.read(t,c,m)
 if(state.stop||state.complete){playing=false;beep(state.stop?255:820);render(true,now)}
 else render(false,now)
 }else if(!document.querySelector('dialog[open]'))render(false,now)
 requestAnimationFrame(animate)
}
setMode('home')
// 介绍页仅能打开以下入口，不从链接读取玩家数据。
const entry=location.hash.slice(1)
if(['practice','trace','live','continue'].includes(entry))$('#landing [data-hub="'+entry+'"]').click()
else if(entry==='topics'||entry==='course')read(22)
requestAnimationFrame(animate)
})()

