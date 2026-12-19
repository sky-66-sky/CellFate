'use strict'
// 分子视图是拓扑示意，不使用真实原子坐标。所有几何体只构建一次。
function makeLens({T,root,V,lit,add,point,halo,cloud,arc,SMALL,BALL,S}){
 const group=new T.Group();root.add(group)
 const tones=[0x27c5b6,0x9e74ff,0xff855e,0xf6c060,0x3b97ec]
 const paint=tones.map(lit)
 const stars=cloud(group,1900,1.9,0x85dbff,.48,1.44)
 const make=()=>{const o=new T.Group();group.add(o);return o}
 function protein(k){
   const g=make(),shape=new T.IcosahedronGeometry(1,4),a=shape.attributes.position,p=V()
   for(let i=0;i<a.count;i++){
     p.fromBufferAttribute(a,i)
     const {x,y,z}=p
     p.multiplyScalar(.405+.064*Math.cos(6*x+2*z+k)*Math.sin(6*y+k)+.042*Math.cos(7*z-3*x)+.013*Math.sin(x*22+y*17))
     a.setXYZ(i,p.x,p.y,p.z)
   }
   shape.computeVertexNormals()
   add(g,shape,new T.MeshPhongMaterial({color:tones[k],shininess:42,emissive:tones[k],emissiveIntensity:.13,transparent:true,opacity:.4,depthWrite:false}))
   let chain=[]
   for(let i=0;i<88;i++){
     let a=i/87*Math.PI*2,u=a*(3+k),r=.265+.085*Math.sin(u*2)
     let p=V(r*Math.sin(a*2),.27*Math.cos(u),r*Math.cos(a*2))
     chain.push(p)
     if(i%3===0)point(g,.038,paint[k]).position.copy(p).multiplyScalar(1.18)
   }
   add(g,new T.TubeGeometry(new T.CatmullRomCurve3(chain),166,.027,8,false),paint[k])
   halo(g,tones[k],1.45,.44)
   return g
 }
 const proteins=[protein(0),protein(1),protein(2)]
 const phosphate=point(group,.075,paint[3]);halo(phosphate,0xffbc35,4,.98)
 const strands=make(),dna=[],links=[]
 for(let k=0;k<4;k++){
   let row=[];dna.push(row)
   for(let i=0;i<=72;i++)row.push(point(strands,.032,paint[k%2?1:0]))
   if(k%2===0)links.push(Array.from({length:37},(_,i)=>arc(strands,2,i%3?0x51f6e4:0xffc573,.75)))
 }
 const clamps=Array.from({length:4},()=>{
   const ring=new T.Group();strands.add(ring)
   for(let i=0;i<6;i++)point(ring,.088,paint[3]).position.set(0,.18*Math.cos(i*Math.PI/3),.18*Math.sin(i*Math.PI/3))
   return ring
 })
 const damage=halo(strands,0xff5221,.62,.96)
 const tetrad=make(),paths=[]
 for(let k=0;k<4;k++){
   let row=[];paths.push(row)
   for(let i=0;i<47;i++){
     const p=point(tetrad,.052,paint[k<2?2:1])
     p.position.set((i-23)*.039,(1.5-k)*.235,.014*Math.sin(i*.55+k))
     row.push(p)
   }
   point(tetrad,.064,paint[3]).position.set(-.4,(1.5-k)*.235,.032)
 }
 const crumbs=Array.from({length:80},(_,i)=>point(group,.02,paint[i%3]))
 function draw(st,timer){
   const {lens,progress:q,chapter,step,links:done,targets:spots}=st
   group.visible=['cross','CDK1','CDK2','CDK4','MPF','DNA','degrade'].includes(lens)
   if(!group.visible)return false
   stars.rotation.y=timer*.13
   strands.visible=lens==='DNA';tetrad.visible=lens==='cross'
   const degrading=lens==='degrade',bound=lens==='MPF'||chapter===2
   phosphate.visible=lens==='MPF'&&q<.85
   phosphate.position.set(.13+.6*q,.25+.38*q,.38)
   crumbs.forEach((p,i)=>{
     p.visible=degrading&&q>0
     if(p.visible){
       const a=i*2.399,r=Math.sqrt(i/80)*q*.68
       p.position.set((i%2?.65:-.65)+r*Math.sin(a),r*Math.cos(a),Math.sin(i)*r)
       p.scale.setScalar(.027*(1-q))
     }
   })
   proteins.forEach((p,i)=>{
     p.visible=!strands.visible&&!tetrad.visible&&(degrading||i<2&&(bound||i===0||q>0))
     if(!p.visible)return
     p.rotation.set(timer*.16+i,timer*.32-i,Math.sin(.6*timer+i)*.22)
     if(degrading){
       const tagged=done.includes('0'+i)
       p.position.set((i-1)*.68,i===1?.21:-.12,0)
       p.scale.setScalar(i===1?.68:.66*(tagged?.7:1)*(1-q))
       spots[i]=p.position.clone().add(V(0,-.32,.17))
     }else{
       const f=bound?1:S(q,0,.8)
       p.position.set(i===0?-.29*f:1.06-.77*f,i===0?.06:-.07,0)
       p.scale.setScalar(i===0?1.17:bound?1:.92*f)
       spots[0]=phosphate.visible?phosphate.position.clone():V(0,-.32,.38)
     }
   })
   if(strands.visible){
     const damaged=chapter===2,percent=damaged?0:step===0?0:step===1?q*.52:.52+q*.48
     clamps.forEach((ring,i)=>{
       const k=i>>1,loaded=done.includes('1'+k)
       const growth=step?1:loaded?st.growth:q
       ring.visible=!damaged&&growth>0&&percent<.99
       ring.scale.setScalar(Math.max(.01,growth))
       ring.position.set((k?.5:-.5)+(i%2?1:-1)*(.055+.445*percent),0,0)
       ring.rotation.x=(i%2?1:-1)*timer*.4
     })
     damage.visible=damaged;damage.material.opacity=.98*(1-q);damage.position.set(0,0,.15)
     for(let k=0;k<4;k++)for(let i=0;i<=72;i++){
       const p=dna[k][i],x=(i-36)/36,a=x*15+timer*.42,dir=k%2?1:-1
       const fork=S(percent-Math.abs(Math.abs(x)-.5)*2,-.04,.12)
       p.visible=!(damaged&&Math.abs(i-36)<4&&q<.6)&&(k<2||fork>0)
       p.position.set(x,.135*Math.sin(a)*dir+(k<2?1:-1)*.23*fork,.135*Math.cos(a)*dir)
       if(k>=2)p.scale.setScalar(.032*fork)
       if(k%2&&i%2===0){
         let o=links[k>>1][i>>1];o.visible=p.visible
         o.set(p.position,dna[k-1][i].position,0,0)
       }
     }
     if(spots.length===2){spots[0]=V(-.5,.06,.18);spots[1]=V(.5,.06,.18)}
     else spots[0]=V(0,damaged?0:.23,.24)
   }
   if(tetrad.visible){
     paths.forEach((row,k)=>row.forEach((p,i)=>{
       const inside=k===1||k===2,seg=S(i,28,34),d=k===1?1:-1
       p.position.y=(1.5-k)*.235-(inside?d*.235*seg*q:0)
       p.position.z=inside?.09*d*seg*Math.sin(Math.PI*q):0
     }))
     spots[0]=paths[0][39].position.clone();spots[1]=paths[2][39].position.clone()
     st.sources[0]=paths[1][30].position.clone()
   }
   return true
 }
 return {group,draw}
}
