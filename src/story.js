'use strict'
function createStory({left,right,space,time,beep,icon,read,reset}){
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
 const M=Missions,key='cf-campaign-v2',stages=M.chapters
 let state=M.fresh(),saved=true,active=false,anim=null,drag=null,selection=-1,peek=false,joined=-1000,hover=null,ignoreClick=0
 const marks=Progress.entries()
 try{
   state=M.restore(localStorage.getItem(key))
   for(let i=0;i<marks.length;i++){
     const b=M.restore(localStorage.getItem(key+'-'+i),null)
     if(b&&b.chapter===i&&b.stars.every((n,k)=>n<=state.stars[k]))marks[i]=b
   }
 }catch{saved=false}
 const layer=document.createElement('div'),atlas=document.createElement('dialog')
 layer.id='mission';space.append(layer);atlas.id='atlas';document.body.append(atlas)
 const task=()=>M.current(state),stage=()=>stages[state.chapter],win=()=>M.cleared(state)
 const ready=()=>active&&!win()&&!anim&&!peek,type=()=>task()?.lens
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const B=(op,s,c='',attrs='')=>'<button class="'+c+'" data-story="'+op+'" '+attrs+'>'+s+'</button>'
 const two=k=>('0'+(k+1)).slice(-2)
 const total=()=>state.stars.reduce((a,b)=>a+b,0)
 const stars=k=>'<span class="rating" aria-label="'+k+' 星">'+'★'.repeat(k)+'<i>'+'★'.repeat(3-k)+'</i></span>'
 function save(all=false){
   marks[state.chapter]=state
   try{
     localStorage.setItem(key,JSON.stringify(state))
     marks.forEach((record,i)=>{
       if(record&&(all===true||i===state.chapter))localStorage.setItem(key+'-'+i,JSON.stringify(record))
     })
     saved=true
   }catch{saved=false}
 }
 const snapshot=scores=>Progress.pack(state,marks,scores)
 function apply(data){
   state=data.chapters[data.active]
   data.chapters.forEach((record,i)=>marks[i]=record)
   save(true)
   return saved
 }
 function glyph(k){
   const col=['#50efd4','#bb98ff','#ff9179','#ffd07f','#72b6ff'][k%5]
   let beads=''
   for(let i=0;i<18;i++){
     const a=i*2.4+k,r=3.1*Math.sqrt(i)
     beads+='<circle cx="'+(21+r*Math.cos(a))+'" cy="'+(21+r*Math.sin(a))+'" r="'+(3.35+Math.cos(a*3))+'" fill="'+col+'" opacity="'+(.4+.5*(i%4)/3)+'" stroke="#ddfaff" stroke-width=".4"/>'
   }
   return '<svg width="40" height="40" viewBox="0 0 42 42" aria-hidden="true">'+beads+'<path d="M10 22 Q9 9 19 17 T33 22 Q25 36 17 26 T26 10" stroke="white" opacity=".85" stroke-width="1.5" fill="none"/></svg>'
 }
 function gallery(){
   const s=state.stars,summary=[
     ['首次唤醒','通过第一关',s[0]],['精准调控','任一关获得三星',s.includes(3)],
     ['双向附着','第五关获得三星',s[4]===3],['两次分裂','完成生殖细胞支线',s[6]],
     ['守护组织','完成第八关',s[7]],['完美周期','累计获得 24 星',total()===24]]
   const badges=summary.map(([n,d,y])=>'<div class="'+(y?'got':'')+'">'+icon(y?'medal':'lock',22)+'<span><b>'+n+'</b><small>'+d+'</small></span></div>').join('')
   const cards=stages.map((r,i)=>r.cards.map(([name,detail],k)=>s[i]?B('learn:'+r.page,glyph(k+i)+'<span><b>'+name+'</b><small>'+detail+'</small></span>','entry'):'<div class="entry dim">'+icon('lock')+'第 '+(i+1)+' 关解锁</div>').join('')).join('')
   atlas.innerHTML='<div class="dialogbar"><b>探索记录　'+total()+' / 24 ★</b>'+B('close',icon('close'),'','aria-label="关闭"')+'</div><div class="shelf"><h2>成就　'+summary.filter(x=>x[2]).length+' / 6</h2><div class="badgeGrid">'+badges+'</div><h2>蛋白质图鉴　'+s.filter(Boolean).length*2+' / 16</h2><div class="cardGrid">'+cards+'</div></div>'
   atlas.showModal()
 }
 function rail(){
   const i=state.chapter
   const route=stages.map((r,j)=>{
     const locked=!M.unlocked(state,j)
     return B('level:'+j,'<em>'+two(j)+'</em><span>'+r.name+'<small>'+r.phase+'</small></span>'+(locked?icon('lock',15):state.stars[j]?stars(state.stars[j]):icon('arrow',15)),'stop '+(j===i?'on':'')+(state.stars[j]?' passed':''),(locked?'disabled':'')+(j===i?' aria-current="step"':''))
   }).join('')
   left.innerHTML='<div class="line"><h2>故事进度</h2><b class="gold">★ '+total()+' <small>/ 24</small></b></div><div class="storyMeter">'+state.stars.map((x,j)=>'<i class="'+(x?'full':j===i?'here':'')+'"></i>').join('')+'</div><div class="route">'+route+'</div><div class="prizes">'+B('atlas',icon('medal')+'图鉴与成就 <small>'+state.stars.filter(Boolean).length*2+'/16</small>','outline')+'</div>'
   const cur=left.querySelector('.stop.on'),parent=cur.parentElement
   if(parent.scrollWidth>parent.clientWidth)parent.scrollLeft=cur.offsetLeft-parent.clientWidth/2
 }
 function brief(){
   const c=stage(),r=task(),hinted=state.hints.includes(state.step)
   let s='<div class="line"><b class="kicker">CHAPTER '+two(state.chapter)+'</b><span class="status">'+c.phase+'</span></div><h1>'+c.name+'</h1>'
   if(win()){
     s+='<div class="result">'+stars(M.grade(state))+'<h2>'+(state.chapter===7?'故事通关':'本关完成')+'</h2><small>误操作 '+state.miss+' 次　提示 '+state.hints.length+' 次　最佳 '+state.stars[state.chapter]+' 星</small></div><h3>'+icon('book')+'机制复盘</h3><p class="mechanism">'+c.review+'</p><div class="box">图鉴已收录　'+c.cards.map(x=>x[0]).join(' · ')+'</div>'
     const next=state.chapter===7?'查看通关记录':'下一关　'+stages[state.chapter+1]?.name
     time.innerHTML='<div class="victory"><div><small>第 '+(state.chapter+1)+' 关完成</small>'+stars(M.grade(state))+'</div>'+B(state.chapter===7?'atlas':'next',next+icon('arrow'),'primary')+'</div>'
   }else{
     const list=c.tasks.map((x,i)=>'<div class="objective '+(i===state.step?'now':i<state.step?'done':'')+'"><i>'+(i<state.step?icon('check',14):i+1)+'</i>'+x.title+'</div>').join('')
     s+='<p class="text">'+c.intro+'</p><hr><h3>'+icon('goal')+'本关任务 <small>'+state.step+' / '+c.tasks.length+'</small></h3><div class="objectives">'+list+'</div><p class="mechanism">'+r.brief+'</p>'
     s+=hinted?'<div class="box hintText">'+r.hint+'</div>':B('hint',icon('bulb',16)+'查看提示'+(M.grade(state)>1?'　−1 星':''),'link')
     if(state.chapter===6&&state.step===2)s+='<div class="pair">'+B('flip','切换独立取向　'+(state.flip?'B':'A'),'outline')+'</div>'
   }
   right.innerHTML=s+'<hr><div class="line">'+B('learn:'+c.page,icon('book',16)+'相关知识','link')+B('retry',icon('reset',15)+'重玩本关','link')+'</div><div class="sub save line"><span>'+(saved?'本机自动保存':'无法自动保存')+'</span>'+B('learn:20','存档管理','link')+'</div>'
 }
 function say(txt,wrong=false){
   const el=$('#reply');if(!el)return
   el.classList.toggle('warn',wrong)
   if(!txt&&state.chapter===0&&state.step===0){
     el.textContent=selection<0?'① 先选一种分子，再点金色膜受体。配错扣 1 星。':'② 已选 '+task().tools[selection]+'，点金色膜受体。再点分子可取消。'
     return
   }
   el.textContent=txt||(selection>=0?'已选 '+task().tools[selection]+'，点选发光目标':'拖到发光目标，或先点选工具，再点目标')
 }
 function pieceIcon(i){
   if(type()==='spindle')return '<span style="transform:scaleX('+(i?-1:1)+')">'+icon('arrow',23)+'</span>'
   if(type()==='pair'||type()==='cross')return '<svg width="33" height="36" viewBox="0 0 32 40" aria-hidden="true"><g transform="translate(16,20) scale('+(i?.68:1)+')" fill="none" stroke="#ff846d" stroke-linecap="round" stroke-width="6"><path d="M-7 -13 Q3 0 -7 13M7 -13 Q-3 0 7 13"/></g></svg>'
   return glyph(state.chapter+i)
 }
 function tools(){
   const r=task()
   const parts=r.tools.map((v,i)=>B('tool:'+i,pieceIcon(i)+'<span>'+v+'</span>','piece','data-drag="'+i+'" aria-pressed="false"')).join('')
   time.innerHTML='<div class="line"><h3>'+r.title+'</h3><small id="parts">'+(r.pairs.length>1?state.links.length+' / '+r.pairs.length:'步骤 '+(state.step+1)+' / '+stage().tasks.length)+'</small></div><div class="pieces">'+parts+'</div><div id="reply" aria-live="polite"></div>'
   say('')
 }
 function pins(){
   layer.innerHTML='';layer.classList.remove('aim')
   if(!ready())return
   let r=task(),src=[]
   if(type()==='spindle'||type()==='pair')src=r.tools
   if(type()==='cross')src=['父源']
   layer.innerHTML=r.targets.map((x,i)=>{
     const paired=state.links.some(k=>k[1]==i)
     return B('target:'+i,'<i>'+(paired?icon('check',15):'＋')+'</i><span>'+x+'</span>','target '+(paired?'linked':''),'data-hit="'+i+'" '+(paired?'disabled':''))
   }).join('')+src.map((x,i)=>B('tool:'+i,x,'source','data-drag="'+i+'"')).join('')
   layer.dataset.kind=type();place([],[])
 }
 function place(targets,sources){
   if(!ready())return
   const w=space.clientWidth,h=space.clientHeight,placed=[]
   const move=(el,v,x,y)=>{
     let a=v?.[0]??x*w,b=v?.[1]??y*h
     const rw=el.offsetWidth/2,rh=el.offsetHeight/2
     a=Bio.clamp(a,rw+4,w-rw-4);b=Bio.clamp(b,rh+4,h-rh-4)
     function clear(Y){return Y>=rh&&Y<=h-rh&&placed.every(o=>Math.abs(a-o.a)>=rw+o.rw+4||Math.abs(Y-o.b)>=rh+o.rh+4)}
     for(let k=0;k<10;k++){
       let d=Math.ceil(k/2)*(2*rh+6)*(k%2?1:-1)
       if(clear(b+d)){b+=d;break}
     }
     placed.push({a,b,rw,rh})
     el.style.left=a+'px';el.style.top=b+'px'
   }
   layer.querySelectorAll('.target').forEach((el,i)=>{
     let p=targets[i],n=task().targets.length
     if(p&&type()==='pair')p=[p[0]+65,p[1]]
     if(p&&type()==='cross')p=[p[0]+16,p[1]]
     if(p&&type()==='spindle')p=[p[0]+(i%2?-13:13),p[1]]
     move(el,p,n===1?.5:(i+1)/(n+1),.48)
   })
   layer.querySelectorAll('.source').forEach((el,i)=>{
     let p=sources[i]
     if(p&&type()==='pair')p=[p[0]-62,p[1]]
     if(p&&type()==='cross')p=[p[0]-80,p[1]]
     move(el,p,i?.87:.13,.3)
   })
 }
 function paint(){
   selection=-1;peek=false;reset()
   rail();brief();if(!win())tools()
   pins();$('#hint').innerHTML=''
   $('#sample').innerHTML='<i class="dot"></i>'+stage().place
   $('#tag').hidden=win()||!['MPF','CDK1','CDK2','CDK4','cross','DNA','degrade'].includes(type())
   $('#tag').innerHTML=icon('focus',15)+'细胞';$('#tag').title='切换观察尺度'
   $('#tag').classList.remove('on');$('#tag').setAttribute('aria-pressed','false')
   right.scrollTop=0;$('#app').classList.toggle('finished',win())
 }
 function select(i){
   if(!ready())return
   selection=i
   $$('[data-drag]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.drag===i)))
   layer.classList.toggle('aim',i>=0);say('')
 }
 function hit(i){
   if(!ready())return
   if(selection<0){say('先选择下方的工具，再点这里。');return}
   const prev={...state,links:state.links.slice()},r=task(),tool=selection,result=M.connect(state,selection,i)
   save()
   if(result==='skip')return
   if(result==='miss'){
     beep(168);select(-1);say(r.error,true)
     $('#parts').textContent='本关 '+M.grade(state)+' 星'
     const el=layer.querySelector('[data-hit="'+i+'"]')
     if(!reduced.matches)el.animate([{marginLeft:'-6px'},{marginLeft:'6px'},{marginLeft:0}],{duration:240})
     return
   }
   beep(720)
   if(result==='part'){
     joined=performance.now()
     select(-1);pins()
     $('#parts').textContent=state.links.length+' / '+r.pairs.length
     say(type()==='spindle'?'这一对已双向附着，继续补齐缺失连接。':type()==='degrade'?'底物已标记，还需要标记另一种。':'配对成功，继续完成剩余目标。')
     return
   }
   const duration=reduced.matches?0:Math.max(1450,Math.min(5700,(r.to-r.from)*805))
   anim={prev,r,start:performance.now(),duration,tool}
   layer.innerHTML='';$('#tag').hidden=true
   time.innerHTML='<div class="line"><h3 class="accent">'+icon('check')+r.title+' · 完成</h3>'+B('skip','跳过动画 '+icon('next',14),'link')+'</div><div class="playback"><i></i></div><div id="outcome"></div>'
   right.querySelectorAll('button').forEach(x=>x.disabled=true)
 }
 function finish(){
   anim=null
   if(win()){beep(880);setTimeout(()=>{if(active)beep(1108)},170)}
   paint()
 }
 function event(code){
   const [op,arg]=code.split(':'),i=+arg
   if(op==='close'){atlas.close();return}
   if(op==='atlas'){gallery();return}
   if(op==='learn'){atlas.close();read(i);return}
   if(op==='skip'){if(anim)finish();return}
   if(op==='tool'){select(selection===i?-1:i);return}
   if(op==='target'){hit(i);return}
   if(op==='level'&&i===state.chapter)return
   if(op==='level'||op==='next'||op==='retry'){
     const j=op==='level'?i:state.chapter+Number(op==='next')
     if(!M.unlocked(state,j))return
     const next=M.start(state,j)
     if(op==='level'){
       const bookmark=marks[j]
       if(bookmark&&!M.cleared(bookmark))Object.assign(next,{step:bookmark.step,links:bookmark.links.slice(),miss:bookmark.miss,hints:bookmark.hints.slice(),flip:bookmark.flip})
     }
     state=next;anim=null;joined=-1000;save();paint();return
   }
   if(!ready())return
   if(op==='hint'&&!state.hints.includes(state.step)){state.hints.push(state.step);save();brief();say(task().hint);$('#parts').textContent='本关 '+M.grade(state)+' 星'}
   if(op==='flip'){state.flip=!state.flip;save();brief()}
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-story]')
   if(!active||!b||b.disabled)return
   if(e.detail>0&&performance.now()<ignoreClick&&b.matches('[data-drag],[data-hit]'))return
   if(peek&&b.matches('[data-drag],[data-story="hint"]'))toggle()
   beep(470);event(b.dataset.story)
   if(e.detail===0&&selection>=0&&b.matches('[data-drag]')){
     layer.querySelector('.target:not(:disabled)')?.focus()
   }
 })
 function clearDrag(){
   if(!drag)return
   drag.line.remove();drag.ghost.remove();drag=null
   hover?.classList.remove('over');hover=null
 }
 document.addEventListener('pointerdown',e=>{
   const b=e.target.closest('[data-drag]')
   if(!b||!ready()||e.button!==0||drag)return
   let rect=b.getBoundingClientRect()
   let line=document.createElement('div'),ghost=document.createElement('div')
   line.className='tether';ghost.className='cargo';ghost.textContent=task().tools[+b.dataset.drag]
   ghost.hidden=line.hidden=true
   document.body.append(line,ghost)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:rect.x+rect.width/2,b:rect.y+rect.height/2,i:+b.dataset.drag,line,ghost,moved:false}
   b.setPointerCapture(e.pointerId)
 })
 function nearest(x,y){
   let best=null,d=Infinity
   for(const el of layer.querySelectorAll('[data-hit]:not(:disabled)')){
     let r=el.getBoundingClientRect(),v=Math.hypot(x-r.x-r.width/2,y-r.y-r.height/2)
     if(v<d&&x>=r.x-13&&x<=r.right+13&&y>=r.y-12&&y<=r.bottom+12){d=v;best=el}
   }
   return best
 }
 document.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return
   const {line,ghost,x,y,a,b}=drag,X=e.clientX,Y=e.clientY
   if(!drag.moved&&Math.hypot(X-x,Y-y)<6)return
   if(!drag.moved)select(drag.i)
   drag.moved=true;line.hidden=ghost.hidden=false
   line.style.cssText='left:'+a+'px;top:'+b+'px;width:'+Math.hypot(X-a,Y-b)+'px;transform:rotate('+Math.atan2(Y-b,X-a)+'rad)'
   ghost.style.cssText='left:'+X+'px;top:'+Y+'px'
   hover?.classList.remove('over');hover=nearest(X,Y);hover?.classList.add('over')
 })
 document.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(drag.moved){
     ignoreClick=performance.now()+220
     const dest=nearest(e.clientX,e.clientY)
     if(dest)hit(+dest.dataset.hit)
     else say('松开的位置没有目标。也可以直接点选目标。')
   }
   clearDrag()
 })
 document.addEventListener('pointercancel',clearDrag)
 window.addEventListener('blur',clearDrag)
 function toggle(){
   if(!active||win()||anim)return
   peek=!peek;reset();selection=-1;pins()
   $('#tag').innerHTML=icon('focus',15)+(peek?'分子':'细胞')
   $('#tag').setAttribute('aria-pressed',String(peek))
   $$('[data-drag]').forEach(x=>x.setAttribute('aria-pressed','false'))
   say(peek?'正在观察细胞。点「分子」或任一工具返回操作。':'')
 }
 function frame(now){
   if(anim&&now>=anim.start+anim.duration)finish()
   const s=anim?.prev||state,c=stages[s.chapter],r=anim?.r||task()
   const q=anim?Bio.clamp((now-anim.start)/anim.duration):0
   const progress=Bio.smooth(q,0,.50)
   let lens=peek?'':r?.lens||''
   let macro=['CDK4','CDK2','MPF','CDK1','DNA','degrade','cross'].includes(lens)
   const u=macro?Bio.smooth(q,.5,1):q
   let t=r?r.from+(r.to-r.from)*u:c.tasks.at(-1).to
   if(q>=.5&&macro)lens=''
   const conf=Bio.defaults()
   if(s.chapter===2&&s.step<3&&!(s.step===2&&anim&&q>=.5))conf.damage=true
   let m=s.chapter===6
   const bio=Bio.read(t,conf,m)
   const corrected=s.step+Number(q>.5)
   const clone=s.chapter===7?{n:corrected===3?Bio.grow({n:16,stress:0},{},true).n:16,level:Math.max(0,3-corrected)}:null
   if(anim){
     $('.playback i').style.width=q*100+'%'
     $('#outcome').textContent=macro&&q<.5?({DNA:s.chapter===2?'修复损伤片段':'更新复制状态',MPF:'去除抑制性磷酸基团',cross:'非姐妹单体交换对应片段',degrade:'已标记的底物由蛋白酶体降解'}[r.lens]||r.tools[anim.tool]+' 与 '+r.lens+' 结合'):clone?'恢复组织中的生长限制':bio.info.name+'　·　'+bio.num+' 条染色体　·　'+Number(bio.dna.toFixed(1))+'C DNA'
   }
   return {state:bio,meiosis:m,conf,tag:false,flip:s.flip,clone,playing:!!anim,story:{
     chapter:s.chapter,step:s.step,lens,phase:q,links:s.links,growth:reduced.matches?1:Bio.smooth(now-joined,0,420),targets:new Array(r?.targets.length||0),sources:[],busy:!!anim||peek||!r,progress,place
   }}
 }
 function enter(){active=true;anim=null;joined=-1000;paint()}
 function exit(){
   active=false;anim=null;clearDrag();layer.innerHTML=''
   $('#tag').innerHTML=icon('tag')+'标注';$('#tag').title='结构标注'
   $('#app').classList.remove('finished')
 }
 return {enter,exit,frame,toggle,snapshot,apply}
}


