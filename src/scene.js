// 三维坐标中 X 为有丝分裂纺锤体长轴，Y/Z 构成赤道面。减 II 的长轴转到 Y 方向。
function makeScene(host){
 const T=THREE,C=Bio.clamp,S=Bio.smooth,V=(...a)=>new T.Vector3(...a),mix=(a,b,t)=>a+(b-a)*t
 const rnd=(()=>{let seed=19557;return ()=>((seed=seed*16807%2147483647)/2147483647)})()
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:false})
 renderer.setClearColor(0,0);host.prepend(renderer.domElement)
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,40);camera.position.z=7
 const scene=new T.Scene(),root=new T.Group();scene.add(root)
 const world=new T.Group();root.add(world)
 const add=(p,g,m,order=0)=>{let o=new T.Mesh(g,m);o.renderOrder=order;p.add(o);return o}
 const BALL=new T.SphereGeometry(1,24,16),SMALL=new T.SphereGeometry(1,10,7),white=new T.MeshBasicMaterial({color:0xffffdc})
 const lit=(color)=>new T.MeshStandardMaterial({color,roughness:.42,metalness:.11,emissive:color,emissiveIntensity:.20})
 const point=(p,r,m)=>{let o=add(p,SMALL,m);o.scale.setScalar(r);return o}
 const sun=new T.DirectionalLight(0xf8ffff,2.35);sun.position.set(-2,4,4);scene.add(sun,new T.HemisphereLight(0xd7eaff,0x3e517a,1.55))
 const back=new T.DirectionalLight(0x83f5ff,2);back.position.set(2,-2,-2);scene.add(back)
 // 使用自制径向纹理控制荧光的衰减，不加载图片或远程资源。
 function tex(power){
 const a=document.createElement('canvas');a.width=a.height=96;let c=a.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
 for(let k=0;k<=20;k++)g.addColorStop(k/20,'rgba(255,255,255,'+Math.pow(1-k/20,power)+')')
 c.fillStyle=g;c.fillRect(0,0,96,96);return new T.CanvasTexture(a)
 }
 const soft=tex(2.3),speck=tex(.72)
 function halo(p,color,size,opacity=.45){
 const o=new T.Sprite(new T.SpriteMaterial({map:soft,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}))
 o.scale.setScalar(size);p.add(o);return o
 }
 function cloud(p,n,size,col,alpha,range=1){
 let arr=[];for(let i=0;i<n;i++){let v=V(rnd()-.5,rnd()-.5,rnd()-.5);if(v.length()>.5){i--;continue}arr.push(...v.multiplyScalar(2*range).toArray())}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3))
 const o=new T.Points(g,new T.PointsMaterial({map:speck,color:col,size,sizeAttenuation:false,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}));p.add(o);return o
 }
 const vs=`uniform float uT; uniform float fur; uniform float rough;
 varying vec3 pos; varying vec3 norm; varying float fleck;
 vec3 membrane(vec3 p){
 float x=p.x;float a=abs(x);
 float r0=sqrt(max(0.,1.-x*x));
 float r1=sqrt(max(.00001,1.-pow(abs(2.*a-1.),2.)))*.757;
 float waist=mix(r0,r1,fur);
 vec3 q=vec3(x*(1.+fur*.52),p.yz*waist/max(.001,r0));
 float d=sin(dot(p,vec3(5.,2.,7.))+uT)*.5+sin(p.x*10.+p.y*6.+sin(p.z*12.+uT))*.24+cos(27.*p.y+sin(21.*p.z)+p.x*18.+uT)*.09;
 return q*(1.+rough*d);
 }
 void main(){vec3 q=membrane(position);pos=q;vec3 curved=vec3(2.*position.x-sign(position.x),position.yz*sqrt(max(.0001,1.-pow(2.*abs(position.x)-1.,2.)))/max(.0001,length(position.yz)));norm=normalMatrix*normalize(mix(normal,curved,fur));fleck=sin(q.y*33.+sin(q.x*45.))*sin(q.z*43.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`
 const fs=`uniform float gaps;uniform vec3 tint; uniform float opacity;uniform float uT;
 varying vec3 pos;varying vec3 norm;varying float fleck;
 float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){vec3 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(mix(h(a),h(a+vec3(1,0,0)),b.x),mix(h(a+vec3(0,1,0)),h(a+vec3(1,1,0)),b.x),b.y),
 mix(mix(h(a+vec3(0,0,1)),h(a+vec3(1,0,1)),b.x),mix(h(a+vec3(0,1,1)),h(a+vec3(1,1,1)),b.x),b.y),b.z);}
 void main(){
 vec3 n=normalize(norm);float d=abs(n.z);
 float a=noise(pos*5.+uT*.045);float b=noise(pos*22.+a*1.7);float k=noise(pos*72.+b*2.);float grain=noise(pos*240.);
 float rim=pow(1.-d,2.5);float edge=pow(1.-d,8.);
 float ripple=.5+.5*sin(24.*d+4.*b+a*6.);float lit=pow(abs(dot(n,normalize(vec3(-.53,.78,.18)))),5.);
 float f= .016+.095*a*a+.055*b+.06*max(0.,k-.48)+(.21+.45*b+.22*a+.15*ripple)*rim+edge*.18+.11*lit;
 f*=.70+.54*k+.22*grain;
 vec3 hue=tint*vec3(.46+.45*b,.62+.35*a,1.)+vec3(.3,.47,.55)*edge+lit*.17+fleck*.018;
 float coat=smoothstep(gaps-.09,gaps+.08,.54*b+.26*a+.20*k);
 gl_FragColor=vec4(hue,clamp(f*opacity*coat,0.,1.));}`
 // 用 x 方向的经线构造球面，胞质分裂时在中部逐渐形成收缩沟。
 const shellGeo=new T.SphereGeometry(1,92,80).rotateZ(Math.PI/2)
 function shell(p,color,s,alpha,rough=.036){
 const mat=new T.ShaderMaterial({transparent:true,side:T.FrontSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{gaps:{value:-.2},uT:{value:0},tint:{value:new T.Vector3(...color)},opacity:{value:alpha},fur:{value:0},rough:{value:rough}},vertexShader:vs,fragmentShader:fs})
 const o=add(p,shellGeo,mat,2);o.scale.setScalar(s);return o
 }
 const bodyColor=[.20,.89,.88],nucColor=[.35,.43,1.]
 const cellBodies=Array.from({length:7},(_,i)=>{
 const g=new T.Group();world.add(g)
 const outer=shell(g,bodyColor,1,.88),inner=shell(g,[.08,.66,.74],.976,.48)
 const dust=[cloud(g,1150,1.65,0x78eef7,.51,.98),cloud(g,255,3,0x81c1d8,.36,.966),cloud(g,63,6,0x18b1ab,.42,.96)]
 const shine=halo(g,0x177795,2.75,.37)
 // 收缩环位于细胞局部坐标的赤道面，减 II 随细胞长轴转向。
 const belt=add(g,new T.TorusGeometry(1,.013,8,96),new T.MeshBasicMaterial({color:0xffce81,transparent:true,opacity:.8,depthWrite:false}),3)
 belt.rotation.y=Math.PI/2
 const myosin=new T.InstancedMesh(SMALL,lit(0xf99b54),48)
 const dotMatrix=new T.Object3D()
 for(let k=0;k<48;k++){
   const a=k*Math.PI/24
   dotMatrix.position.set(0,Math.cos(a)*.985,Math.sin(a)*.985)
   dotMatrix.rotation.x=a;dotMatrix.scale.set(.014,.013,.038)
   dotMatrix.updateMatrix();myosin.setMatrixAt(k,dotMatrix.matrix)
 }
 g.add(myosin)
 return {g,outer,inner,dust,shine,belt,myosin}
 })
 const nuclei=Array.from({length:7},()=>{
 const g=new T.Group();world.add(g);let o=shell(g,nucColor,1,1,.04),gl=halo(g,0x44218e,2.5,.76),ds=cloud(g,380,2.2,0x918aff,.45)
 return {g,o,gl,ds}
 })
 const colors=[0xff6c52,0x9a72ff],mats=colors.map(lit),faint=[0x704941,0x574b7a].map(lit)
 const threadMats=[mats,faint].map(p=>[[p[0],p[1]],[p[1],p[0]]])
 // 用管面连续重建同一条染色单体，凝缩时保留拓扑，交换后改变末端的材料。
 function tube(p,segments,rings,mat){
 const g=new T.BufferGeometry(),arr=new Float32Array((segments+1)*rings*3),norm=new Float32Array(arr.length)
 let idx=[]
 for(let i=0;i<segments;i++)for(let j=0;j<rings;j++){
 let a=i*rings+j,b=i*rings+(j+1)%rings;idx.push(a,b,a+rings,b,b+rings,a+rings)}
 g.setIndex(idx);g.setAttribute('position',new T.BufferAttribute(arr,3));g.setAttribute('normal',new T.BufferAttribute(norm,3))
 const o=add(p,g,mat);o.frustumCulled=false
 const X=V(),Y=V(),D=V(),N=V()
 o.update=(path,r,seed)=>{
 X.set(1,0,0)
 for(let i=0;i<=segments;i++){
 D.subVectors(path[Math.min(i+1,segments)],path[Math.max(i-1,0)]).normalize()
 if(i===0&&Math.abs(D.x)>.93)X.set(0,1,0)
 Y.crossVectors(D,X).normalize();X.crossVectors(Y,D).normalize()
 let rad=r*(.96+.061*Math.sin(i*2.16+seed)+.045*Math.cos(i*3.6))*(i===0||i===segments?.09:i===1||i===segments-1?.81:1)
 for(let j=0;j<rings;j++){
 let a=2*Math.PI*j/rings+i*.11
 N.copy(X).multiplyScalar(Math.cos(a)).addScaledVector(Y,Math.sin(a))
 let k=(i*rings+j)*3
 N.toArray(norm,k);arr[k]=path[i].x+N.x*rad;arr[k+1]=path[i].y+N.y*rad;arr[k+2]=path[i].z+N.z*rad
 }}
 g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true
 }
 return o
 }
 const steps=66
 const chrom=Array.from({length:8},(_,i)=>{
 let f=Math.floor(i/2)%2,o=tube(world,steps,10,[mats[f],mats[1-f]])
 let dot=point(world,.018,white),aura=halo(world,colors[f],.36,.31)
 return {o,dot,aura,path:Array.from({length:steps+1},()=>V()),pivot:V(),color:f}
 })
 function arc(p,n,col,opacity){
 let a=new Float32Array((n+1)*3),g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(a,3))
 let mat=new T.LineBasicMaterial({color:col,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})
 let o=new T.Line(g,mat);o.frustumCulled=false;p.add(o)
 o.set=(A,B,dy,dz,dx=0)=>{
 for(let j=0;j<=n;j++){let t=j/n,f=4*t*(1-t);a[j*3]=mix(A.x,B.x,t)+dx*f;a[j*3+1]=mix(A.y,B.y,t)+dy*f;a[j*3+2]=mix(A.z,B.z,t)+dz*f}
 g.attributes.position.needsUpdate=true}
 return o
 }
 const poles=Array.from({length:4},()=>{
 let g=new T.Group();world.add(g)
 point(g,.033,white);halo(g,0xffd980,.27,.92);halo(g,0xff995a,.47,.46)
 const ray=Array.from({length:42},()=>{let o=arc(g,6,0xffcc84,.27+rnd()*.45),d=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(.05+rnd()*.19);o.set(V(),d,rnd()*.045-.022,rnd()*.06-.03);return o})
 return g
 })
 const fiber=Array.from({length:8},()=>Array.from({length:7},(_,j)=>arc(world,23,j===0?0xeffffd:0x67f5ea,j===0?.92:.39)))
 const spindle=Array.from({length:2},()=>Array.from({length:40},(_,j)=>arc(world,40,0x61dccc,.15+rnd()*.30)))
 const unatt=halo(world,0xff4326,.28,.99),damage=Array.from({length:6},()=>{let p=halo(world,0xff3c1a,.17,.98);p.position.set(rnd()*.44-.22,rnd()*.44-.22,.33);return p})
 // 细胞器和胞质颗粒给出景深参照。分裂时遵循所在一侧的胞质运动。
 const organMat=new T.MeshPhongMaterial({color:0x087779,transparent:true,opacity:.51,depthWrite:false,emissive:0x06424c})
 const vesicles=Array.from({length:54},(_,i)=>{
 let o=add(world,SMALL,organMat),v=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(.67+.24*rnd())
 let r=.01+.019*rnd();o.scale.set(r*(i%3?1.2:2.5),r,r);o.rotation.set(rnd()*5,rnd()*3,rnd()*6);return {o,v}
 })
 let w=1,h=1,zoom=1,ax=.06,ay=-.19,spin=false,stamp='',lastTime=0,prev=0
 const projection=(v,group=world)=>{let p=v.clone().applyMatrix4(group.matrixWorld).project(camera);return [(p.x+1)*w*.5,(1-p.y)*h*.5]}
 const labelLayer=document.createElement('div');labelLayer.className='labels';host.appendChild(labelLayer)
 const labels=Array.from({length:4},()=>{let el=document.createElement('div');el.innerHTML='<i></i><em></em><button type="button"></button>';labelLayer.appendChild(el);return el})
 function label(index,v,str,left,y){
 let el=labels[index],pt=projection(v),x=left?Math.max(5,w*.04):w-Math.max(5,w*.04),ty=h*y
 if(!str||w<320||zoom>1.34||pt[0]<0||pt[0]>w||pt[1]<0||pt[1]>h){el.hidden=true;return}
 el.hidden=false
 let sw=str.length*(w<450?10:13)+10,anchor=x+(left?sw:-sw)
 let l=Math.hypot(pt[0]-anchor,pt[1]-ty),angle=Math.atan2(pt[1]-ty,pt[0]-anchor)
 el.style.cssText='left:'+x+'px;top:'+ty+'px'
 let [a,b,d]=el.children;d.textContent=str;d.title=str.startsWith('产物 ')?'追踪产物来源':'查阅结构相关知识';d.dataset.do=str.startsWith('产物 ')?'focusProduct:'+index:'read:'+({'动粒':13,'未附着':13,'已附着动粒':13,'二价体':6,'同源成员':6,'细胞膜':5,'收缩环':5,'子细胞核':5,'子染色体':5,'纺锤丝':5,'纺锤体极':5}[str]||4);d.style.transform='translate('+(left?'0':'-100%')+',-50%)'
 a.style.cssText='left:'+(anchor-x)+'px;width:'+l+'px;transform:rotate('+angle+'rad)'
 b.style.cssText='left:'+(pt[0]-x)+'px;top:'+(pt[1]-ty)+'px'
 }
 const cp=()=>{let r=Math.min(w/(w<550?2.52:2.85),h/2.37)*zoom;camera.left=-w/2/r;camera.right=w/2/r;camera.top=h/2/r;camera.bottom=-h/2/r;camera.updateProjectionMatrix()}
 const resize=()=>{w=Math.max(1,host.clientWidth);h=Math.max(1,host.clientHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(w,h,false);cp();stamp=''}
 new ResizeObserver(resize).observe(host);resize()
 function changeZoom(d){zoom=C(zoom*d,.55,2.45);cp();stamp=''}
 const pointers=new Map();let pinch
 host.addEventListener('pointerdown',e=>{if(e.target!==renderer.domElement)return;renderer.domElement.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pinch=null})
 host.addEventListener('pointermove',e=>{
 let q=pointers.get(e.pointerId);if(!q)return
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(pointers.size===1){ay+=(e.clientX-q[0])*.008;ax=C(ax+(e.clientY-q[1])*.008,-1.52,1.52)}
 else{let [a,b]=pointers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)changeZoom(d/pinch);pinch=d}
 stamp=''
 })
 for(let evt of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(evt,e=>pointers.delete(e.pointerId))
 host.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.001))},{passive:false})
 const reset=()=>{zoom=1;ax=.06;ay=-.19;spin=false;stamp='';cp()}

 const colony=new T.Group();root.add(colony);const cloneColors=[0x47c6bb,0xffaa6d,0xff6566,0xff568c].map(lit)
 // 三层实例共享几何体和材质。扩容只影响显存分配，实际绘制数始终取本轮实验组数量。
 const shellMat=new T.MeshPhongMaterial({transparent:true,opacity:.38,depthWrite:false,shininess:70})
 const rimMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tone:{value:new T.Color()}},
   vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 n;uniform vec3 tone;void main(){gl_FragColor=vec4(tone+.22,.18+.8*pow(1.-abs(normalize(n).z),1.8));}'
 })
 const transform=new T.Matrix4()
 let layers=[],capacity=0
 function drawColony({n,level},timer){
   colony.scale.setScalar(Math.min(3.35,1.03/(.108*Math.sqrt(Math.max(1,n))+.07)))
   if(n>capacity){
     for(const layer of layers){colony.remove(layer);layer.dispose()}
     capacity=2**Math.ceil(Math.log2(n))
     layers=[shellMat,rimMat,cloneColors[level]].map((material,i)=>{
       const layer=new T.InstancedMesh(i===2?SMALL:BALL,material,capacity)
       layer.frustumCulled=false
       layer.instanceMatrix.setUsage(T.DynamicDrawUsage)
       colony.add(layer)
       return layer
     })
   }
   const tone=cloneColors[level]
   shellMat.color.copy(tone.color)
   rimMat.uniforms.tone.value.copy(tone.color)
   if(layers.length)layers[2].material=tone
   for(let i=0;i<n;i++){
     const a=i*2.39996323,r=Math.sqrt(i)*.106,x=r*Math.cos(a),y=r*Math.sin(a),z=.095*Math.sin(i*5.21)
     const scale=.089+.003*Math.cos(i+timer*3)
     transform.makeScale(scale,scale,scale).setPosition(x,y,z)
     layers[0].setMatrixAt(i,transform)
     layers[1].setMatrixAt(i,transform)
     const core=scale*.43
     transform.makeScale(core,core,core).setPosition(x+.01*Math.cos(i),y+.01*Math.sin(i),z+.01)
     layers[2].setMatrixAt(i,transform)
   }
   for(const layer of layers){layer.count=n;layer.instanceMatrix.needsUpdate=true}
 }
 const lens=makeLens({T,root,V,lit,add,point,halo,cloud,arc,SMALL,BALL,S})
 const receptor=new T.Group();world.add(receptor)
 receptor.position.set(.706,.685,.10);receptor.rotation.z=-.80
 const gold=lit(0xffc36b)
 for(let d of [-1,1]){
   const arm=point(receptor,.04,gold);arm.scale.y=.11;arm.position.x=.033*d
   point(receptor,.045,gold).position.set(.056*d,.096,0)
 }
 const signal=halo(receptor,0xffbf51,.52,.82)
 const ligand=point(receptor,.052,lit(0x60f3ca))
 const relay=Array.from({length:9},()=>halo(world,0x77ffe0,.155,.89))
 // 核孔位于核被膜表面，核膜解体时随之淡出。
 const pores=new T.InstancedMesh(new T.TorusGeometry(.024,.006,4,9),new T.MeshBasicMaterial({color:0x9fb8ff,transparent:true,opacity:.52,depthWrite:false}),92)
 const pin=new T.Object3D()
 for(let i=0;i<pores.count;i++){
   let a=i*2.4,y=(i+.5)/46-1,r=Math.sqrt(1-y*y)
   pin.position.set(r*Math.cos(a),y,r*Math.sin(a));pin.lookAt(0,0,0);pin.updateMatrix();pores.setMatrixAt(i,pin.matrix)
 }
 nuclei[0].g.add(pores)
 const seekers=Array.from({length:24},()=>arc(world,11,0x57eee4,.52))
 const heads=seekers.map(()=>point(world,.008,white))
 function draw(request,time,force=false){
 let {state:s,meiosis:m,conf:c,tag,flip,clone}=request,t=s.t
 if(!force&&time-prev<(request.playing||pointers.size||spin?15:100)&&stamp)return
 prev=time
 if(spin)ay+=(Math.min(time-lastTime,100))*.00024;lastTime=time
 let timer=time*.00038
 const st=request.story
 const plan=Segregation.get(m?request.fault||0:0,flip)
 const focus=m&&t>=14.96?request.focusProduct??-1:-1
 let key=[t,m,flip,plan.fault,focus,c.loose,c.damage,clone?.n,clone?.level,st?.lens,st?.links.join(),st?.growth].join('|')
 if(request.home){
   root.rotation.set(ax+.23*Math.sin(request.drift),ay+.36*Math.sin(request.drift*.73),-.48+.09*Math.cos(request.drift*.46),'YXZ')
   root.position.y=.024*Math.sin(request.drift)
 }else{root.rotation.set(ax,ay,0,'YXZ');root.position.y=0}
 world.visible=!clone;colony.visible=!!clone
 lens.group.visible=false
 function anchors(group){
   if(!st||st.busy)return
   root.updateMatrixWorld(true)
   st.place(st.targets.map(v=>projection(v,group)),st.sources.map(v=>projection(v,group)))
 }
 if(st&&lens.draw(st,timer)){
   world.visible=false;labelLayer.hidden=true
   anchors(lens.group);renderer.render(scene,camera);return
 }
 receptor.visible=st?.chapter===0&&st.step===0
 signal.material.opacity=.74+.22*Math.sin(timer*7)
 if(receptor.visible){
   st.targets[0]=receptor.position.clone()
   ligand.visible=st.busy
   ligand.position.set(.005,.34-.19*S(st.phase,0,.34),0)
 }
 relay.forEach((o,i)=>{
   o.visible=receptor.visible&&st.busy
   if(!o.visible)return
   const q=C((st.phase-.3-i*.032)*2.28)
   o.position.copy(receptor.position).multiplyScalar(1-.58*q)
   o.position.z+=.19*q
   o.material.opacity=Math.sin(q*Math.PI)*.92
 })
 if(clone){
 drawColony(clone,timer)
 stamp=key
 if(st){st.targets[0]=V(0,0,0);anchors(root)}
 labelLayer.hidden=true;renderer.render(scene,camera);return
 }
 let second=m&&t>=10.96,f=S(t,m?9.85:6.85,m?10.96:8.96),f2=m?S(t,13.85,14.96):0
 let u=m?(t<3?t:t<8?3+2*S(t,6.8,8):t-3):t
 if(second)u=4+(t-11)
 const bpos=(x,y=0)=>V(x,y,0)
 const sx=.76,sy=.575
 const size=1-.16*f-.13*f2;world.scale.setScalar(size)
 function body(i,pos,scale,fur,rot=0){
 let {g,outer,inner,dust,shine,belt,myosin}=cellBodies[i]
 belt.visible=myosin.visible=fur>.005&&fur<.993
 if(belt.visible){
   const width=(1-.9976*fur)*.993
   belt.scale.setScalar(width);myosin.scale.setScalar(width)
   belt.material.opacity=.95*S(fur,0,.08)
   myosin.rotation.x=timer*.37
 }
 g.visible=true;g.position.copy(pos);g.scale.setScalar(scale);g.rotation.z=rot
 for(let o of [outer,inner]){o.material.uniforms.fur.value=fur;o.material.uniforms.uT.value=timer+i}
 for(let d of dust){d.rotation.y=timer*.09;d.material.opacity=(d===dust[0]?.54:.38)*(1-fur)}
 shine.material.opacity=.39*(1-fur)
 }
 function nucleus(i,pos,scale,opacity){
 const {g,o,gl,ds}=nuclei[i];if(opacity<=0)return
 g.visible=true;g.position.copy(pos);g.scale.setScalar(scale)
 o.material.uniforms.uT.value=timer+i;o.material.uniforms.gaps.value=.93*(1-opacity)-.11
 o.material.uniforms.opacity.value=1.24*Math.sqrt(opacity);gl.material.opacity=.87*opacity;ds.material.opacity=.56*opacity
 }
 for(let {g} of [...cellBodies,...nuclei])g.visible=false
 if(f<1)body(0,V(),1,f)
 else if(f2<1)for(let a of [-1,1])body(a<0?1:2,bpos(a*sx),.75,f2,Math.PI/2)
 else for(let i=0;i<4;i++)body(i+3,bpos(i<2?-sx:sx,i%2?sy:-sy),.563,0)
 if(!second)nucleus(0,V(),.489,1-S(t,m?7.13:3.58,m?7.7:4.32))
 for(let a of [-1,1])nucleus(a<0?1:2,bpos(a*(.54+.22*f)),.38,S(t,m?10:7,m?10.78:7.92)*(m?1-S(t,11,11.8):1))
 if(second)for(let i=0;i<4;i++)nucleus(i+3,bpos(i<2?-sx:sx,(i%2?1:-1)*(.38+.195*f2)),.285,S(t,14,14.88))
 for(let {o,v} of vesicles){
 let p=v.clone();p.multiplyScalar(mix(1,.747,f));p.x=mix(v.x,(v.x<0?-sx:sx)+v.x*.48,f)
 if(second){p.y=mix(v.y*.747,(v.y<0?-sy:sy)+v.y*.33,f2);p.x-=v.x*.09*f2}
 o.position.copy(p);o.position.z+=.012*Math.cos(timer+v.x*7)
 }
 pores.material.opacity=.46*nuclei[0].o.material.uniforms.opacity.value
 for(let d of damage){d.visible=c.damage;d.material.opacity=.78+.21*Math.sin(timer*8+d.position.x*6)}
 let cond=S(t,3,m?4.94:3.92),unpack=m?S(t,14.1,15):S(t,7.1,8.14),separate=m?S(t,9,10):S(t,6,7)
 if(st?.lens==='pair')cond=1
 let divide2=S(t,13,14),paired=m?S(t,3.7,5.38):0,spread=m?S(t,6,7.8):0,met=m?S(t,6.85,8):S(t,4,5)
 let polar=S(u,2.15,4.45),half2=S(t,10,11.98)
 const dirOf=i=>plan.threads[i*2].side
 // 短同源对在终变期绕 Y 轴翻转，先前已交换的两条单体不改变编号。
 const turn=m&&flip?Math.PI*S(t,6.82,7.91):0
 const sinTurn=Math.sin(turn),cosTurn=Math.cos(turn)
 if(key!==stamp){
 for(let i=0;i<8;i++){
 const {o,dot,aura,pivot,path,color}=chrom[i],thread=plan.threads[i],{id,pair,origin,up}=thread,j=i%2?1:-1,sg=dirOf(id),arm=id<2?.139:.104
 const dim=focus>=0&&thread.cell!==focus
 o.material=threadMats[Number(dim)][color]
 let cy=[.47,-.145,.177,-.434][id],cz=[-.077,.17,-.16,.078][id]
 let x=mix([-.268,.245,-.104,.099][id],0,met),y=mix([.13,-.12,-.22,.225][id],cy,met),z=cz*(1-.5*separate)
 let angle=mix([-.65,.87,.5,-.56][id],(id%2?.11:-.11),met),tilt=(id%2?.25:-.28)
 if(m){
 const polarX=origin*(.061+.086*spread)
 x=mix(x,polarX*(pair?cosTurn:1),paired);y=mix(y,pair?-.227:.227,paired);z=mix(z,pair?polarX*sinTurn:0,paired)
 if(plan.fault===1&&!pair)y-=origin*.105*S(t,8.2,9.47)*(1-half2)
 angle*=1-paired
 if(st?.lens==='pair'){
   // 未配对时父源在左，母源在右。已选的一对先联会。
   const hit=st.links.some(k=>k[0]==pair)
   const q=hit?st.growth:st.progress
   x=mix(sg*.218,sg*.061,q)
   y=mix((pair?-.20:.20)*(sg<0?1:-1),pair?-.218:.218,q)
   if(sg>0)z+=.105*Math.sin(q*Math.PI)
   z*=1-q;angle=0
 }
 x=mix(x,sg*(.54+.22*f),separate);y*=1-.24*separate
 const slotX=plan.fault===1?(sg===1?0:pair?-.196:id===0?.196:0):(pair?-.176:.176)
 x+=slotX*half2
 if(plan.fault===2&&id===0)x+=.087*j*S(t,12.1,13.65)*(1-unpack)
 y=mix(y,0,half2);angle+=Math.PI*.5*half2
 }else x=mix(x,j*(.54+.22*f),separate)
 let along=m?divide2:separate,split=m?up*(.38+.195*f2)*divide2:0
 y+=split
 let loose=!m&&c.loose&&id===0?S(t,4,4.87):0
 x+=loose*.26*(1-separate);if(loose&&t>=6&&j===1){x-=1.08*separate+.44*f;y-=.14*separate};y-=loose*.065
 if(!m)y*=1-.36*separate;let chroma=(1-unpack)*cond,rep=S(t,1,2);o.visible=i%2===0||rep>.04
 const rot=Math.cos(angle),sn=Math.sin(angle)
 const mirror=m&&pair?mix(cosTurn,1,half2):1
 let off=(1-along)*.019*j*rep*mirror
 pivot.set(x+off*rot,y+off*sn,z)
 let widthScale=second?.87:1
 const fX=(m?sg:j)*(.54+.22*f),fY=up*(.38+.195*f2)
 for(let v=0;v<=steps;v++){
 let a=(v/steps-.5)*2,b=Math.abs(a),bend=Math.sin(b*1.95)
 let xx=(j*(.043*bend+.013*b*b)*rep*(1-along)-j*.092*b*b*along+.008*Math.sin(6*a+id))*widthScale,yy=a*arm*widthScale
 // 在粗线期让一对非姐妹的对应末端接近，随后保留异色片段。
 if(m&&thread.swapped&&!second)xx-=origin*.028*S(a,.4,.88)*S(t,4.7,5.4)*(1-S(t,5.8,6.6))
 if(m)xx*=mirror
 let q=path[v],phase=id*2.37,coil=v*14.3/steps+phase
 let base=V(.196*Math.sin(coil*(.81+id*.06)+phase)+.093*Math.sin(coil*2.31+phase)+.07*Math.cos(phase),.202*Math.cos(1.37*coil+phase)+.092*Math.cos(coil*2.14+phase)+.074*Math.sin(phase),.18*Math.sin(coil*1.52+phase)+.08*Math.cos(phase*4+coil*3))
 if(base.length()>.412)base.setLength(.412)
 base.x+=j*rep*.024
 let early=V(pivot.x+xx*rot-yy*sn,pivot.y+yy*rot+xx*sn,pivot.z+yy*tilt+.012*Math.sin(a*4+id))
 // 交叉处在同源染色体分开之前仍能保持接触。
 if(m&&thread.swapped&&v>=43&&v<=61){
   const contact=S(t,5.13,5.56)*(1-S(t,8.9,9.19))*S(v,43,52)*(1-S(v,52,61))
   early.x=mix(early.x,0,contact);early.z=mix(early.z,origin*.015,contact)
   early.y=mix(early.y,(pair?-.227:.227)+arm*.57,contact)
 }
 if(unpack){
   base.multiplyScalar(m?.51:.736);base.x+=fX
   if(m){base.y+=fY;if(plan.fault===2&&id===0)base.x+=.033*j}
   else if(c.loose&&!c.sac&&id===0&&j===1){base.x-=2*(.54+.22*f);base.y-=.056}
 }
 // 凝缩沿染色体轴逐段展开，先收拢染色质，再稳定到姐妹轴。
 const local=C(chroma+.095*Math.sin(phase+a*3.1)*4*chroma*(1-chroma))
 q.copy(base).lerp(early,local)
 const loop=.032*Math.sin(Math.PI*local)*(1-b*b)
 q.x+=loop*Math.cos(coil*3);q.z+=loop*Math.sin(coil*3)
 }
 let ex=m&&t>=5.56&&thread.swapped,cut=(ex?52:steps)*10*6
 o.geometry.clearGroups();o.geometry.addGroup(0,cut,0);if(ex)o.geometry.addGroup(cut,steps*60-cut,1)
 o.update(path,mix(.0076,.033*widthScale,chroma)*(j===1?C(rep*3):1),i)
 dot.position.copy(pivot);dot.position.z+=.032;dot.visible=cond>.84&&along<.33;dot.scale.setScalar(.015)
 aura.position.copy(pivot);aura.material.opacity=dim?0:focus>=0?.54:.22*chroma
 }
 stamp=key
 }
 let span=.682+.118*S(u,6,7),activity=S(u,3.18,4.68)*(1-S(u,6.55,7.63))
 for(let p=0;p<4;p++){
 let g=poles[p],a=p%2?1:-1
 g.visible=p<(second?4:2)&&activity>.001
 if(!g.visible)continue
 if(!second)g.position.set(a*span*polar,.58*(1-polar),0)
 else g.position.set((p<2?-sx:sx)+.35*(1-polar),a*span*.73*polar,0)
 g.scale.setScalar((second?.77:1)*activity);g.rotation.x=timer*.07
 }
 for(let k=0;k<2;k++)spindle[k].forEach((o,j)=>{
 o.visible=activity>.012&&(second||!k)
 if(!o.visible)return
 const A=poles[2*k].position,B=poles[2*k+1].position
 let a=j*2.399,r=(.22+.46*(j%9)/9)*(second?.7:1)*activity
 o.material.opacity=(.12+.15*(.5+.5*Math.sin(timer*2+j)))*activity
 o.set(A,B,second?0:r*Math.cos(a),r*Math.sin(a),second?r*Math.cos(a):0)
 })
 unatt.visible=false
 fiber.forEach((fs,i)=>{
 let id=i>>1,j=i%2,pc=second?(dirOf(id)<0?0:2):0
 let dest=chrom[i].pivot,pidx=m?(second?Number(plan.threads[i].up>0):Number(dirOf(id)>0)):j
 const slot=st?.lens==='spindle'?[1,4,3,6].indexOf(i):-1
 const loose=c.loose&&i===1||slot>=0&&!st.links.some(z=>z[1]==slot)&&!st.busy
 if(loose&&u>=4&&u<6.5){unatt.visible=true;unatt.position.copy(dest);unatt.position.z+=.04}
 let level=S(u,3.87+i*.066,4.53+i*.063)
 // 后期 A 通过两端点运动使动粒微管缩短，末期原位解聚。
 const disassembly=1-S(u,6.63,7.3)
 if(slot>=0)level=st.busy&&!st.links.some(z=>z[1]==slot)?S(st.progress,0,.77):st.links.at(-1)?.[1]==slot?st.growth:1
 fs.forEach((o,k)=>{
 o.visible=level>.01&&disassembly>.01&&!loose;if(!o.visible)return
 const A=poles[pc+pidx].position,a=k*2.39+i*.48,r=(k?.035+k*.011:.014)*(second?.68:1)
 const B=A.clone().lerp(dest,level)
 o.set(A,B,second?0:r*Math.cos(a),r*Math.sin(a),second?r*Math.cos(a):0)
 o.material.opacity=level*disassembly*(k?.38:.86)
 })
 })
 // 捕获前，微管末端以错开的周期伸长和缩短。稳定附着后由上方的纤维束接替。
 seekers.forEach((o,i)=>{
   let head=heads[i],j=i%8
   head.visible=o.visible=!second&&u>3.65&&u<5.1&&(st?.lens!=='spindle'||(!st.busy&&[1,4,3,6].includes(j)&&!st.links.some(z=>z[1]==[1,4,3,6].indexOf(j))))
   if(!o.visible)return
   if(st?.lens!=='spindle'&&u>=4.53+j*.063){o.visible=head.visible=false;return}
   const a=poles[m?Number(dirOf(j>>1)>0):j%2].position,phase=timer*6+i*2.4
   const b=a.clone().lerp(chrom[j].pivot,.46+.36*Math.sin(phase))
   b.y+=.1*Math.sin(i+phase*.61);b.z+=.09*Math.cos(i)
   o.set(a,b,.03*Math.sin(i),.06*Math.cos(i));head.position.copy(b)
   o.material.opacity=.45*(1-S(u,4.96,5.1))
 })
 if(st){
   if(st.lens==='spindle'){
     st.sources=[poles[0].position,poles[1].position]
     st.targets=[1,4,3,6].map(j=>chrom[j].pivot.clone().add(V(j%2?.133:-.133,0,.07)))
   }else if(st.lens==='pair'){
     st.sources=[chrom[0].pivot,chrom[4].pivot]
     st.targets=[chrom[6].pivot,chrom[2].pivot]
   }else if(!st.targets[0])st.targets[0]=st.chapter===5?chrom[4].pivot:V(0,0,.12)
   anchors(world)
 }
 labelLayer.hidden=!tag
 if(tag){
 root.updateMatrixWorld(true)
 if(request.tracking&&t>=14.96){
   for(const {label:name,items} of plan.cells){
     const {cell,side,up}=items[0]
     label(cell,bpos(side*sx,up*sy),'产物 '+name,side<0,up>0?.24:.76)
   }
 }else if(t<(m?7.35:3.91)){
 label(0,V(-.63,.749,0),'细胞膜',true,.22);label(1,V(.32,.32,0),'核被膜',false,.30)
 label(2,chrom[2].path[12],t<3?'染色质':m&&t>4.55?'二价体':'染色体',false,.75);label(3,V(),null,true,.75)
 }else if(u<7&&!s.complete){
 label(0,chrom[0].pivot,'染色体',true,.205);label(1,poles[second?3:1].position,'纺锤体极',false,.37)
 label(2,chrom[6].pivot,u>6.27?(m&&!second?'同源成员':'子染色体'):c.loose?'已附着动粒':'动粒',false,.759)
 if(c.loose&&u<6.1)label(1,chrom[1].pivot,'未附着',false,.29)
 const p4=m?(second?(plan.threads[4].side<0?0:2):Number(plan.threads[4].side>0)):0
 label(3,chrom[4].pivot.clone().lerp(poles[p4].position,.61),'纺锤丝',true,.68)
 }else {
 const constrict=second?f2:f
 label(0,bpos(-.69,second?.58:.14),u>7.2?'子细胞核':null,true,.26)
 label(1,V(),null,false,.24)
 const edge=second?V(.76+.43*(.75-.187*f2),-(.68+.40*f2),0):V(.75*(1+.52*f),-(.661-.006*f),0)
 label(2,edge,'细胞膜',false,.75)
 label(3,second?V(-sx,0,.75*(1-constrict)):V(0,0,1-constrict),constrict>.005&&constrict<.993?'收缩环':null,true,.66)
 }
 }
 renderer.render(scene,camera)
 }
 return {draw,reset,changeZoom,spin:()=>spin=!spin}
}

