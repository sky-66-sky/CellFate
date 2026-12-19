// 本模型只描述先后顺序和定性响应。t 以模拟阶段为单位，不能换算为实验时间。
const Bio = (() => {
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), smooth=(x,a,b)=>{let k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 const phase=(name,en,description,mechanism,page)=>({name,en,description,mechanism,page})
 const mito=[
 phase('G1 期','G1 PHASE','细胞生长，合成进入复制期所需的蛋白质。核内的染色质仍较松散。','促分裂信号通过 Cyclin D–CDK4/6 参与解除 Rb 对 E2F 的约束，随后 Cyclin E–CDK2 促进进入 S 期。',10),
 phase('S 期','SYNTHESIS','DNA 从 2C 增加到 4C。每条染色体形成两条姐妹染色单体，染色体数保持不变。','获得许可的复制起点依次启动。活跃的 CDK 与许可因子调控共同限制重复复制。',10),
 phase('G2 期','G2 PHASE','S 期的 DNA 复制已经完成。细胞检查复制状态，并为组装纺锤体做准备。','Cyclin B 逐渐积累，CDK1 仍可受到抑制。Cdc25 去除抑制性磷酸基团后，激酶活性迅速升高。',12),
 phase('前期','PROPHASE','染色质逐渐凝缩，姐妹染色单体变得清晰。两个中心体向相反方向移动。','Cyclin B–CDK1 促进凝缩蛋白等底物磷酸化，推动细胞进入分裂状态。',4),
 phase('前中期','PROMETAPHASE','核被膜解体。纺锤体微管开始捕获动粒，染色体逐渐移向中央。','未附着动粒招募 Mad、Bub 等蛋白，促进形成 MCC，暂时抑制 APC/C–Cdc20。',13),
 phase('中期','METAPHASE','染色体排列在赤道面上，姐妹动粒分别与来自两极的纺锤体微管相连。','所有动粒稳定附着后，纺锤体组装检验点（SAC）的抑制信号减弱，APC/C–Cdc20 得以激活。',13),
 phase('后期','ANAPHASE','姐妹染色单体分开，成为独立的子染色体。它们移向两极，两极间距也随之增大。','APC/C 促进 Securin 降解，释放分离酶的活性，切开剩余黏连。Cyclin B 降解使 CDK1 活性下降。',14),
 phase('末期','TELOPHASE','两组染色体到达两极，逐渐去凝缩。核膜围绕每组染色体重新形成。','CDK1 活性降低，磷酸酶促进底物去磷酸化，核纤层重新组装。赤道区已开始内陷。',5),
 phase('胞质分裂','CYTOKINESIS','收缩环继续收紧，细胞间的胞质桥最终断开，形成两个子细胞。','肌动蛋白与肌球蛋白 II 组成的收缩环推动分裂沟内陷。分裂后，较低的 CDK 活性允许新一轮复制许可。',5)]
 const mei=[...mito.slice(0,3).map((x,i)=>phase(['减数分裂前 G1','减数分裂前 S','分裂前准备'][i],x.en,['一个二倍体生殖细胞含两对同源染色体。两种颜色表示同源成员的不同来源。','每条染色体复制一次，形成两条姐妹染色单体。两次减数分裂之间不会再次复制。','染色体已经复制，整枚细胞有 4 条染色体和 8 条染色单体。'][i],'此处简化展示减数分裂前的间期，具体间隙期长短因生物而异。',6)),
 ...['细线期','偶线期','粗线期','双线期','终变期'].map((n,i)=>phase(n,['LEPTOTENE','ZYGOTENE','PACHYTENE','DIPLOTENE','DIAKINESIS'][i],['染色体轴开始形成。已经复制的同源染色体逐渐凝缩。','同源染色体逐段联会，每个二价体包含四条染色单体。','同源染色体充分联会，非姐妹染色单体之间的重组可形成交换。','联会复合体解体，同源染色体开始分开，交叉处仍相连。','二价体进一步凝缩，细胞准备组装第一次分裂的纺锤体。'][i],'前期 I 的第 '+(i+1)+' 个时期。示意每对同源染色体各发生一次交换，异色末端表示交换片段。',6)),
 phase('中期 I','METAPHASE I','二价体排列在赤道面，同一条染色体的姐妹动粒协同朝向同一极。','同源成员分别朝向两极。不同二价体可独立取向，改变配子的染色体组合。',7),
 phase('后期 I','ANAPHASE I','同源染色体分离，姐妹染色单体仍一起移向同一极。','臂部黏连解除，着丝粒附近的黏连受到 Shugoshin 等保护。',6),
 phase('末期 I','TELOPHASE I','第一次分裂形成两个单倍体细胞，每条染色体仍含两条姐妹染色单体。','每个产物有 n 条染色体和 2C DNA。分裂间期没有新的 S 期。',6),
 phase('前期 II','PROPHASE II','两枚细胞各自准备新的纺锤体。没有新的同源联会或 DNA 复制。','即将分开的对象是姐妹染色单体。交换后两条姐妹携带的信息可能不同。',6),
 phase('中期 II','METAPHASE II','每个细胞内的染色体单独排列在赤道面上，姐妹动粒朝向两极。','检查的是姐妹动粒的双向附着，与中期 I 的二价体取向不同。',6),
 phase('后期 II','ANAPHASE II','着丝粒附近的黏连解除，姐妹染色单体分离并移向各自的纺锤体极。','分离酶切开剩余黏连，姐妹各自成为独立的染色体。',6),
 phase('末期 II','TELOPHASE II','染色体到达两极，核膜重建，两个细胞分别完成胞质分裂。','两次核分裂只伴随一轮 DNA 复制，四组染色体各自含 1C DNA。',6),
 phase('四个产物','HAPLOID CELLS','一个二倍体细胞形成四个单倍体产物，均含两条染色体。','这里以精子发生的等分方式为例。卵子发生时胞质分配不均，会产生极体。',7)]
 const controls=[
 ['signal','促分裂信号','撤去信号后，限制点前的细胞难以推进。',true],
 ['damage','DNA 损伤','引起损伤应答，关闭表示损伤已解除。',false],
 ['p53','p53 功能','促进损伤后的 p21 表达。',true],
 ['fork','复制叉受阻','限制 S 期的复制推进。',false],
 ['cdk','CDK1 功能','推动 G2 向 M 期转换。',true],
 ['loose','动粒未附着','使一条染色体缺少一侧连接。',false],
 ['sac','SAC 功能','存在未附着动粒时延迟后期。',true],
 ['apc','APC/C 功能','参与标记 Securin 和 Cyclin B。',true],
 ['lock','Securin 不降解','使分离酶继续受到抑制。',false],
 ['stable','Cyclin B 不降解','维持较高的分裂期激酶活性。',false]]
 const defaults=()=>({production:1,...Object.fromEntries(controls.map(([k,,,v])=>[k,v]))})
 // 合成比例为示意参数，60% 仅是本模型的情景切换点。
 const sufficient=c=>(c.production??1)>=.6
 // 每个情景从 G1 重新演算。最早的未满足条件决定可达上界，拖动进度条也不能越过。
 function barrier(c){
 const gates=[
 [!c.signal,.72,'缺少促分裂信号','Rb 仍然限制 E2F，细胞不能正常越过限制点。恢复促分裂信号后再观察。',10],
 [c.damage&&c.p53,.88,'G1/S 暂停','p53–p21 应答抑制相关 CDK。损伤解除后才能安全地继续复制。',11],
 [c.fork,1.54,'复制叉受阻','ATR–CHK1 应答限制复制推进。此时 DNA 量介于 2C 与 4C 之间。',11],
 [c.damage,2.76,'G2/M 暂停','即使缺失 p53，其他损伤应答仍可限制 Cdc25，使 CDK1 保持低活性。',11],
 [!sufficient(c),2.86,'Cyclin B 积累不足','合成量低于本模型设定的 60% 阈值，难以形成足量的活性 MPF。这一阈值不代表真实细胞的测量结果。',12],
 [!c.cdk,2.89,'CDK1 未激活','Cyclin B 已积累，缺少 CDK1 活性仍无法正常进入分裂期。',12],
 [c.loose&&c.sac,4.94,'等待动粒附着','未附着动粒维持 MCC 信号，抑制 APC/C–Cdc20。恢复附着比关闭 SAC 更安全。',13],
 [!c.apc,5.8,'底物降解受阻','APC/C 失活，Securin 和 Cyclin B 都不能正常降解，姐妹保持黏连。',14],
 [c.lock,5.96,'姐妹仍被黏连','Securin 持续抑制分离酶。即使 Cyclin B 下降，姐妹也无法正常分开。',14],
 [c.stable,6.78,'退出 M 期受阻','持续的 CDK1 活性妨碍核膜重建。此处简化为姐妹已经分开，真实细胞中分离酶也可能受抑。',14]]
 const g=gates.find(x=>x[0]);return g?{limit:g[1],name:g[2],why:g[3],page:g[4]}:{limit:9}
 }
 function read(t,c=defaults(),m=false){
 const b=m?{limit:16}:barrier(c);t=clamp(t,0,b.limit)
 const k=Math.min(Math.floor(t),m?15:8),stop=!!b.name&&t>=b.limit-.0001,bad=!m&&c.loose&&!c.sac&&t>=6
 let info=(m?mei:mito)[k]
 if(!m&&c.loose&&!c.sac&&k===5)info={...info,name:'附着异常',description:'一条染色体缺少正确连接，其他染色体已整列。',mechanism:'SAC 功能缺失，未附着的动粒未能有效抑制后期启动。'}
 if(!m&&c.stable&&k===6)info={...info,mechanism:'Cyclin B 未按时降解，CDK1 活性保持较高，正常退出分裂期受阻。'}
 if(bad&&k===8)info={...info,description:'胞质分裂继续进行。两个子细胞得到的遗传物质不等，出现非整倍性。'}
 const separated=t>=(m?10.96:8.96),last=m&&t>=14.96
 const count=last?4:separated?2:1
 const dna=last?1:separated?2:2+2*clamp(t-1)
 const num=last?2:m?(k>=13?4:separated?2:4):k>=6&&!separated?8:4
 return {t,k,info,b,stop,bad,count,dna,num,complete:t>=b.limit&&!b.name,stage:m?['间期','间期','间期',...Array(5).fill('前期 I'),...Array(3).fill('减 I'),...Array(4).fill('减 II'),'完成'][k]:(k<3?'间期':'M 期')}
 }
 function values(t,c=defaults()){
 const b=barrier(c);t=Math.min(t,b.limit)
 const decay=(c.loose&&c.sac)||!c.apc?0:smooth(t,5.56,5.99)
 const cyclin=(c.production??1)*(.76*smooth(t,1.04,3.60)+.24*smooth(t,2.68,5.58))*(1-(c.stable?0:decay)),cdk1=(sufficient(c)&&c.cdk&&!c.damage)?smooth(t,2.89,3.13)*cyclin*.89:0
 return {cyclin,cdk1,securin:smooth(t,.8,2.35)*(1-(c.lock?0:decay)),p21:c.damage&&c.p53?smooth(t,.1,.65):0,sac:c.sac?smooth(t,3.8,4.2)*(1-(c.loose?0:smooth(t,4.8,5.15))):0,apc:c.apc&&!(c.loose&&c.sac)?smooth(t,5.15,5.7):0}
 }
 // 一代是一次模拟观察窗口。净增量取决于增殖、密度约束、损伤淘汰三个不同过程。
 function grow(prev,g,damage){
 const {ras,rb,p53}=g,stim=prev.n>0&&prev.n<12
 const divide=damage&&!p53 ? 0 : (stim ? .47 : 0)+(ras ? .30 : 0)+(rb ? .20 : 0)
 const births=Math.round(prev.n*divide*(prev.n>=24&&!rb ? .14 : 1))
 const lost=damage&&!p53?Math.ceil(prev.n*.14):0
 return {n:prev.n+births-lost,births,lost,damage,stress:prev.stress+(damage&&p53?1:0)}
 }
 return {mito,mei,clamp,smooth,controls,defaults,barrier,values,read,grow}
})()
if(typeof module!=='undefined')module.exports=Bio

