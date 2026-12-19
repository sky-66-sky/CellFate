'use strict'
// G2 至胞质分裂的定性反馈模型。浓度和时间无量纲，固定步长与画面帧率分离。
const Kinetics=(()=>{
 const tick=.05,limit=48
 const clip=x=>Math.max(0,Math.min(1,x))
 const hill=(x,k,n=4)=>x**n/(x**n+k**n)
 const follow=(x,y,rate)=>clip(x+(y-x)*(1-Math.exp(-rate*tick)))
 const controls=()=>({synthesis:1,wee:1,cdc:1,damage:false,loose:false,sac:true,apc:true,stable:false,lock:false,dual:false})
 const labels={synthesis:'Cyclin B 合成',wee:'Wee1 强度',cdc:'Cdc25 强度',damage:'DNA 损伤',loose:'动粒未附着',sac:'SAC 功能',apc:'APC/C 功能',stable:'Cyclin B 不降解',lock:'Securin 不降解',dual:'CDK1 抑制分离酶'}
 function create(params={}){
   return {cfg:{...controls(),...params},ticks:0,t:2.1,b:.14,k:.012,w:.78,d:.04,a:0,s:.95,check:0,
     entry:null,split:null,end:null,bad:false,trace:[{x:0,k:.012,b:.14,a:0,s:.95}],log:[]}
 }
 function blocked(r,key){
   if(r.end)return true
   if(['damage','cdc','wee'].includes(key))return r.entry!==null
   if(key==='synthesis')return r.a>.1||r.split!==null
   if(['loose','sac'].includes(key))return r.t>=5
   if(key==='lock'||key==='dual')return r.split!==null
   if(key==='apc')return r.t>=7
   if(key==='stable')return r.b<.18&&r.split!==null
   return false
 }
 function change(r,key,v){
   if(!Object.hasOwn(labels,key)||blocked(r,key))return false
   if(typeof v!==typeof r.cfg[key]||typeof v==='number'&&(!Number.isFinite(v)||v<0||v>(key==='synthesis'?1.5:2)))return false
   if(r.cfg[key]===v)return true
   r.cfg[key]=v
   const stamp=r.ticks*tick,prev=r.log.at(-1)
   const entry={stamp,key,value:v}
   if(prev&&prev.key===key&&stamp-prev.stamp<.45)r.log.pop()
   r.log.push(entry)
   return true
 }
 function step(r){
   if(r.end)return
   const c=r.cfg,now=++r.ticks*tick
   // CDK1 激活 Cdc25 并抑制 Wee1。有效激酶活性受可用 Cyclin B 限制。
   const feedback=hill(r.k,.19)
   const checkpoint=c.damage&&r.entry===null
   const drive=hill(r.b,.56,5)
   r.d=follow(r.d,checkpoint?0:Math.min(1,c.cdc*(.035+.40*drive+.59*feedback)),2.9)
   r.w=follow(r.w,Math.min(1,c.wee*(.83-.73*feedback)),2.2)
   const inhibits=c.sac&&r.t>=4&&r.t<6&&(r.t<4.92||c.loose)
   r.check=follow(r.check,Number(inhibits),4)
   // 仅在排列后允许 APC/C 逐步活化，SAC 可维持抑制。
   r.a=follow(r.a,c.apc&&r.t>=5&&r.check<.15?1:0,2.2)
   const synthesis=r.split===null?.195*c.synthesis*(1-r.b)*(1-r.a):0
   r.b=clip(r.b+tick*(synthesis-(c.stable?0:1.9*r.a*r.b)))
   r.k=Math.min(r.b,clip(r.k+tick*(2.85*r.d*(r.b-r.k)-(1.28*r.w+(c.stable?0:1.9*r.a))*r.k)))
   r.s=clip(r.s-tick*(c.lock?0:2.1*r.a*r.s))
   if(r.entry===null){
     r.t=Math.min(2.93,r.t+tick*.45)
     if(r.k>.46&&r.t>=2.85&&!checkpoint){r.entry=now;r.t=3}
   }else if(r.split===null){
     r.t=Math.min(c.loose&&c.sac?4.98:5.85,r.t+tick*.72)
     // 在双重抑制情形下，需同时解除 Securin 和较高 CDK1 活性造成的抑制。
     if(r.t>=5.7&&r.s<.16&&r.a>.4&&(!c.dual||r.k<.22)){
       r.split=now;r.bad=c.loose&&!c.sac;r.t=6
     }
   }else{
     // 模型分别处理两条支路，稳定 Cyclin B 可使退出 M 期受阻。
     r.t=Math.min(r.k>.17||r.b>.26?6.85:9,r.t+tick*.79)
     if(r.t>=9)r.end=r.bad?'染色体错分配':'正常分裂'
   }
   if(now>=limit&&!r.end)r.end='观察窗结束'
   if(r.ticks%3===0||r.end)r.trace.push({x:now,b:r.b,k:r.k,s:r.s,a:r.a})
 }
 function advance(r,n){for(let i=0;i<n&&!r.end;i++)step(r);return r}
 function reason(r){
   if(r.t>=9)return r.bad?'未附着时越过检验点，本例出现 5 与 3 的分配。':'两枚子细胞各获 4 条染色体和 2C DNA。'
   if(r.entry===null){
     if(r.cfg.damage)return 'DNA 损伤应答限制 Cdc25，CDK1 仍受抑。'
     if(r.b<.49)return 'Cyclin B 仍在积累。合成过慢会推迟进入 M 期。'
     if(r.d<.2||r.w>.86)return 'Cdc25 活性偏低或 Wee1 抑制较强，检查两者平衡。'
     return 'CDK1 激活 Cdc25 并限制 Wee1，正反馈加速进入 M 期。'
   }
   if(r.t<4)return 'MPF 推动染色体凝缩与核被膜解体。'
   if(r.t<5)return r.cfg.loose&&r.cfg.sac?'缺少稳定附着，SAC 持续抑制 APC/C。':'微管正在捕获动粒，姐妹动粒朝向相反两极。'
   if(r.split===null){
     if(!r.cfg.apc)return 'APC/C 受抑，Securin 和 Cyclin B 难以降解。'
     if(r.cfg.lock&&r.s>=.16)return 'Securin 持续抑制分离酶，姐妹黏连未解除。'
     if(r.cfg.dual&&r.s<.16&&r.k>=.22)return 'Securin 已下降，但 CDK1 仍抑制分离酶。恢复 Cyclin B 降解后再观察。'
     if(r.cfg.loose)return '检验点失效，错误连接可能引发非整倍性。'
     return 'APC/C 促进两种底物降解，分离酶逐渐解除抑制。'
   }
   if(r.b>.26&&r.t>=6.8)return '简化支路中姐妹已经分开。Cyclin B 仍高，退出 M 期受阻。'
   return '姐妹分开，CDK1 活性下降，核被膜重建，分裂沟收紧。'
 }
 const incidents=[
  ['damage',true,2.1,'DNA 损伤信号持续，Cdc25 活性接近零。','等待修复并复查','损伤解除后，G2 检验点才允许 CDK1 被激活。'],
  ['synthesis',0,2.1,'Cyclin B 合成停止，转录读数下降。','恢复 Cyclin B 合成','恢复合成后，Cyclin B 逐渐积累。'],
  ['cdc',0,2.1,'Cyclin B 供应正常，去抑制性磷酸化的酶失活。','恢复 Cdc25','Cdc25 可以去除 CDK1 的抑制性磷酸基团。'],
  ['loose',true,4.25,'一个动粒未连接，Mad 与 Bub 信号升高。','恢复双向附着','修复连接后，SAC 抑制信号逐渐消退。'],
  ['apc',false,4.65,'Cdc20 可用，但两种底物都缺少泛素标记。','恢复 APC/C','APC/C 是两种底物共有的 E3 泛素连接酶。'],
  ['lock',true,4.82,'Securin 突变后无法被识别，Cyclin B 的降解途径完整。','恢复 Securin 降解','分离酶解除抑制后，姐妹染色单体才能分离。'],
  ['stable',true,4.85,'Cyclin B 的降解信号突变，分离酶抑制因子可正常清除。','恢复 Cyclin B 降解','降低 CDK1 活性有助于退出 M 期。这里采用简化支路。']
 ]
 return {tick,limit,labels,create,controls,step,change,advance,blocked,reason,incidents}
})()
if(typeof module!=='undefined')module.exports=Kinetics
