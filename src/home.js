'use strict'
function createHome({story,icon,read,setMode,beep}){
 const $=s=>document.querySelector(s)
 const home=document.createElement('div')
 home.id='landing';$('#app').append(home)
 const dialog=document.createElement('dialog')
 dialog.id='navigator';document.body.append(dialog)
 const system=matchMedia('(prefers-reduced-motion: reduce)')
 let active=false,motion=!system.matches,showLabels=true,angle=0,last=0
 try{const cfg=JSON.parse(localStorage.getItem('cf-options-v1'));if(cfg){motion=cfg.motion!==false;showLabels=cfg.showLabels!==false}}catch{}
 const B=(op,title,cls='')=>'<button class="'+cls+'" data-hub="'+op+'">'+title+'</button>'
 const route=[
   ['live','动态实验','干预 CDK1，对比两轮曲线','curve','#57e6cf'],
   ['rescue','限时救援','45 秒内识别两次异常','rescue','#ff9478'],
   ['atlas','蛋白质图鉴','收集分子卡片和成就','medal','#ba9dff']
 ]
 function curves(k){
   let layers=''
   for(let j=0;j<11;j++){
     const d=k===0?'M0 '+(65+j)+' Q38 '+(65-j*2)+' 50 '+(19+j*3)+' T103 33 T170 '+(10+j*4):
       k===1?'M0 '+(43+j)+'H40L57 '+(6+j*2)+' L73 '+(78-j)+' L92 '+(24+j)+' L104 '+(43+j)+' H160':
       'M8 '+(12+5*j)+' C60 '+(10+6*j)+' 81 '+(91-8*j)+' 143 '+(26+j*3)
     layers+='<path d="'+d+'" opacity="'+(.12+.056*j)+'"/>'
   }
   return '<svg class="wave" aria-hidden="true" viewBox="0 0 148 85" stroke="currentColor" stroke-width=".95" fill="none">'+layers+'</svg>'
 }
 const snapshot=()=>story.snapshot({})
 function enter(){
   active=true;last=0
   const s=snapshot(),cur=s.chapters[s.active],n=cur.stars.filter(Boolean).length,all=n===8
   const has=cur.step||cur.links.length||cur.miss||cur.hints.length||n
   home.innerHTML='<div class="heroCopy"><div class="pretitle"><i></i>CELL BIOLOGY　 /　CELL CYCLE</div>'+
    '<h1>细胞<span>命运</span></h1><p>从一枚静息细胞出发，调节周期蛋白，连接纺锤丝。<br>每一次干预，都可能改变分裂的结局。</p>'+
    '<div class="heroBtns">'+B('continue',icon('play',17)+(has?'继续游戏':'开始游戏'),'primary')+B('map',icon('map',19)+'关卡地图','outline')+B('practice',icon('mouse',17)+'新手练习','link')+'</div>'+
    '<div class="missionProgress"><div class="line"><span>'+(all?'八关已通关':(has?'当前':'起点')+'　0'+(cur.chapter+1)+'　'+Missions.chapters[cur.chapter].name)+'</span><span class="gold">★ '+cur.stars.reduce((a,b)=>a+b,0)+' / 24</span></div>'+
    '<div class="storyMeter">'+cur.stars.map((v,i)=>'<i class="'+(v?'full':cur.chapter===i?'here':'')+'"></i>').join('')+'</div></div></div>'+
    '<div class="orbit"><i></i><i></i><i></i><small>2n = 4　 ·　有丝分裂中期</small></div>'+
    '<div class="portals">'+route.map(([op,name,copy,image,color],k)=>'<button data-hub="'+op+'" style="--tone:'+color+'">'+curves(k)+'<i>'+icon(image,25)+'</i><span><b>'+name+'</b><small>'+copy+'</small></span>'+icon('arrow',19)+'</button>').join('')+'</div>'+
    '<div class="landingFoot"><span>Cell Fate　/　v1.0.1</span>'+B('trace',icon('dna',16)+'分离追踪','link')+B('save','存档管理','link')+B('settings',icon('gear',16)+'游戏设置','link')+'</div>'
   if(document.querySelector('meta[name="cellfate-web"]')){
     const version=home.querySelector('.landingFoot span')
     version.className='webVersion'
     version.innerHTML='<a href="./about.html" aria-label="作品介绍与离线版">作品介绍<small>　/　v1.0.1</small></a>'
   }
   document.body.classList.toggle('quiet',!motion)
 }
 function modal(title,body,cls){
   dialog.onkeydown=null
   dialog.className=cls
   dialog.innerHTML='<div class="dialogbar"><b>'+title+'</b><button aria-label="关闭" data-hub="close">'+icon('close')+'</button></div>'+body
   dialog.showModal();dialog.scrollTop=0
 }
 function map(){
   const x=snapshot(),s=x.chapters[x.active]
   let nodes=Missions.chapters.map((stage,i)=>{
     const completed=s.stars[i],isHere=i===x.active,locked=!Missions.unlocked(s,i)
     return '<button data-hub="stage:'+i+'" class="zone '+(isHere?'here ':'')+(completed?'complete':'')+'" '+(locked?'disabled':'')+' style="--c:'+['#61e8d0','#7acafa','#ffaa92','#cda2ff','#62defc','#83ebb4','#c9a5ff','#ffae84'][i]+'"><strong>0'+(i+1)+'</strong><i>'+icon(locked?'lock':['story','dna','rescue','curve','goal','lab','dna','clone'][i],28)+'</i><b>'+stage.name+'</b><small>'+stage.phase+'</small><span>'+(completed?'★'.repeat(completed)+'☆'.repeat(3-completed):isHere?'当前进度':locked?'未解锁':'可进入')+'</span></button>'
   }).join('')
   modal('关卡地图　·　'+s.stars.filter(Boolean).length+' / 8','<div class="mapBody"><div class="zones"><svg class="routeLine" viewBox="0 0 800 380" preserveAspectRatio="none" aria-hidden="true"><path d="M100 79 H700 C804 79 804 267 700 267 H100" stroke="#57bdc3" stroke-opacity=".52" stroke-dasharray="4 6" stroke-width="2" fill="none"/></svg>'+nodes+'</div><p class="sub">沿连线逐关解锁。前六关跟随一枚体细胞，第七关切换到生殖细胞，最后回到组织。</p></div>','mapModal')
 }
 function settings(){
   const sound=$('#audio').title.startsWith('关闭')
   modal('游戏设置','<div class="options">'+[['motion','主页动态效果',motion],['labels','观察与实验默认显示标注',showLabels],['audio','音乐和音效',sound]].map(([id,name,v])=>'<button class="switch" role="switch" aria-checked="'+v+'" data-hub="'+id+'"><span>'+name+'</span><i></i></button>').join('')+'<p class="sub">音乐每次启动默认关闭。故事过场也可以使用系统的减少动态效果设置跳过。</p>'+B('help','操作与模型说明 '+icon('arrow'),'link')+'</div>','settingsModal')
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-hub]')
   if(!b||b.disabled)return
   const [op,item]=b.dataset.hub.split(':')
   if(op==='audio'||op==='motion'||op==='labels'){
     if(op==='audio')$('#audio').click()
     if(op==='motion')motion=!motion
     if(op==='labels')showLabels=!showLabels
     document.body.classList.toggle('quiet',!motion)
     b.setAttribute('aria-checked',String(op==='audio'?$('#audio').title.startsWith('关闭'):op==='motion'?motion:showLabels))
     try{localStorage.setItem('cf-options-v1',JSON.stringify({motion,showLabels}))}catch{}
     return
   }
   dialog.close()
   beep(455)
   if(op==='close')return
   if(op==='practice')return practiceView(dialog,icon,beep,home.querySelector('[data-hub=continue]').textContent)
   if(op==='map')return map()
   if(op==='settings')return settings()
   if(op==='save'||op==='help')return read(op==='save'?20:0)
   if(op==='trace'){
     setMode('look')
     $('#left [data-do="type:1"]').click()
     $('#right [data-do="products"]').click()
     return
   }
   if(op==='continue'||op==='atlas'||op==='stage'){
     setMode('story')
     if(op==='atlas')$('#left [data-story="atlas"]').click()
     if(op==='stage')$('#left [data-story="level:'+item+'"]').click()
     return
   }
   if(['live','rescue'].includes(op))setMode(op)
 })
 function frame(now){
   if(motion&&last)angle+=Math.min(60,now-last)*.00048
   last=now
   return {state:Bio.read(5.35),conf:Bio.defaults(),home:true,drift:angle,playing:motion,tag:false}
 }
 return {enter,frame,exit(){active=false;home.innerHTML=''},labels:()=>showLabels}
}
