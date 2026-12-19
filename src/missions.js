'use strict'
// 每个任务定义可操作对象、合法配对和分裂时间轴上的起止位置。
// 逻辑独立于三维渲染，鼠标、触摸和键盘操作使用相同的判定。
const Missions=(()=>{
 const task=(title,brief,hint,tools,targets,pairs,from,to,lens='',error='')=>({
   title,brief,hint,tools:tools.split('|'),targets:targets.split('|'),pairs:pairs.split(' '),from,to,lens,error
 })
 const chapters=[
 {
 name:'唤醒细胞',phase:'G₀ → G1',page:10,place:'皮肤组织 · 伤口边缘',
 intro:'伤口附近缺了一小片细胞。你负责唤醒一枚静息的成纤维细胞，让它参与修复。',
 tasks:[
 task('接收外界信号','给膜上的受体送去促分裂信号，让细胞离开静息状态。','生长因子在细胞外与受体结合，另外两种蛋白在细胞内起作用。','生长因子|Cyclin B|p21','膜受体','00',0,.24,'','这个分子不能激活膜上的生长因子受体。'),
 task('组装 G1 期激酶','信号沿 Ras–MAPK 通路传入细胞。新合成的哪种周期蛋白能与 CDK4 结合？','Cyclin D 响应生长信号，可以与 CDK4 或 CDK6 配对。','Cyclin E|Cyclin D|Cyclin B','CDK4','10',.24,.51,'CDK4','这里需要与 CDK4 配对的 G1 期周期蛋白。Cyclin E 常与 CDK2 配对，Cyclin B 常与 CDK1 配对。'),
 task('通过限制点','Cyclin D–CDK4 已参与 Rb 磷酸化。再组装一对激酶，进一步解除 Rb 对 E2F 的限制。','G1 晚期增加的 Cyclin E 与 CDK2 配对。','p21|Cyclin B|Cyclin E','CDK2','20',.51,.78,'CDK2','p21 会抑制相关 CDK，而 Cyclin B 主要参与进入 M 期。')
 ],review:'静息细胞收到外界信号后，Cyclin D–CDK4/6 和 Cyclin E–CDK2 先后参与解除 Rb 对 E2F 的限制。复制相关基因开始表达。',
 cards:[['Cyclin D','与 CDK4/6 配对，帮助传递促分裂信号。'],['Rb','可限制 E2F，阻止复制相关基因过早表达。']]
 },
 {
 name:'一次复制',phase:'G1 → S',page:10,place:'细胞核 · 复制起点',
 intro:'时间回到这一轮 G1 期的许可窗口。核内有两处复制起点需要准备，每处只能起始一次。',
 tasks:[
 task('装载解旋酶','低 CDK 活性下，ORC、Cdc6 和 Cdt1 已就位。把解旋酶核心分别送到两个起点。','同一个 MCM 工具可以用两次，两个起点各装载一次。','CDK1|MCM2–7|Securin','起点 A|起点 B','10 11',.37,.82,'DNA','复制许可需要装载 MCM 解旋酶核心。此时还不合成新的 DNA。'),
 task('启动复制叉','许可已完成。选择能参与激活已获许可起点的激酶组合。','S 期 CDK 与 DDK 协同促使起点启动。','S-CDK + DDK|Wee1|再装载 MCM','已许可起点','00',.93,1.54,'DNA','重复装载会破坏每轮只复制一次的限制。Wee1 主要参与抑制 CDK1。'),
 task('守住已启动的起点','复制叉向两侧推进。选择能防止同一段 DNA 再复制的措施。','继续延伸已有的复制叉，同时阻止再次获得许可。','重复许可|阻止再许可|提前分离','复制中的 DNA','10',1.54,2,'DNA','需要完成本轮复制，同时避免在同一周期再次装载 MCM。')
 ],review:'获得许可和启动复制发生在不同条件下。DNA 从 2C 增至 4C，染色体仍有 4 条。这里用两个起点代表许多复制起点。',
 cards:[['MCM2–7','复制解旋酶核心，先装载，后激活。'],['Cdt1','参与 MCM 装载；S 期再许可受到限制。']]
 },
 {
 name:'损伤警报',phase:'G2 检验点',page:11,place:'细胞核 · 损伤应答',
 intro:'复制刚结束，核内出现损伤信号。另一枚受损的邻近细胞还停在 G1。先帮它暂停，再回到你的 G2 细胞。',
 tasks:[
 task('暂停邻近细胞','邻近细胞的 p53 已升高。让它诱导的抑制蛋白阻止 G1/S 转换。','p53 能促进 p21 表达。p21 可以抑制 Cyclin E–CDK2。','Cyclin D|Cdc25|p21','Cyclin E–CDK2','20',.84,.88,'CDK2','还需要一个能抑制 G1/S 期激酶的蛋白。'),
 task('暂停进入 M 期','回到原来的 G2 细胞。检验点激酶应限制哪个磷酸酶，以保持 CDK1 的抑制性磷酸化？','未完成修复时应限制 Cdc25，防止它提前激活 CDK1。','限制 Cdc25|激活 Cdc25|关闭 p53','G2 检验点','00',2.29,2.67,'','过早解除抑制可能使细胞携带损伤进入 M 期。关闭 p53 也无法消除损伤。'),
 task('确认损伤解除','细胞已经暂停。把合适的处理送到红色损伤区，再检查进入 M 期的条件。','先等待修复并复查。这里假设损伤可以被修复。','绕过检验|等待修复|启动分离','损伤区','10',2.67,2.78,'DNA','检验点为修复争取时间。绕过检验并不能修好 DNA。')
 ],review:'G1 细胞可通过 p53–p21 抑制相关 CDK。G2 细胞还能通过限制 Cdc25 延迟进入 M 期。本次两处损伤均已修复。',
 cards:[['p53','损伤应答中的转录因子，可促进 p21 的表达。'],['p21','能抑制多种 Cyclin–CDK 复合物。']]
 },
 {
 name:'启动分裂',phase:'G2 → M',page:12,place:'细胞质 · MPF 组装',
 intro:'修复完成，Cyclin 的合成仍在继续。你需要组装并激活 MPF，才会看到染色质凝缩。',
 tasks:[
 task('组装 MPF','让 CDK1 与进入 M 期所需的周期蛋白结合。','M 期促进因子的经典组合是 Cyclin B 和 CDK1。','Cyclin D|Cyclin B|Securin','CDK1','10',2.78,2.84,'CDK1','Cyclin D 主要作用于 G1。Securin 负责抑制分离酶。'),
 task('移除抑制性磷酸','激活位点已经准备好，但 CDK1 仍被抑制。将合适的酶拖到标记 P 的位置。','Cdc25 去除抑制性磷酸，Wee1 的作用方向相反。','Wee1|分离酶|Cdc25','抑制位点 P','20',2.84,4.12,'MPF','Wee1 会添加抑制性磷酸基团。分离酶在后期启动时切开黏连蛋白。')
 ],review:'Cyclin B 与 CDK1 结合后仍可受到抑制。Cdc25 去掉抑制性磷酸基团后，活性 MPF 推动染色质凝缩和核被膜解体。',
 cards:[['CDK1','与 Cyclin B 形成复合物，磷酸化多种 M 期底物。'],['Cdc25','去除 CDK1 的抑制性磷酸基团。']]
 },
 {
 name:'双向附着',phase:'前中期',page:13,place:'纺锤体 · 赤道面',
 intro:'核被膜已经解体。每条染色体都只连好了一侧，四个姐妹动粒仍在等待微管。',
 tasks:[
 task('接通四个动粒','从左右两极拖出微管，补齐每条染色体缺失的一侧。参照已有的纺锤丝选择相反一极。','从上到下，缺失的微管依次来自右、左、右、左极。','左极|右极','①|②|③|④','10 01 12 03',4.99,5.45,'spindle','两个姐妹动粒应分别连接相反两极。请观察另一侧已经连好的微管。')
 ],review:'四组姐妹动粒都实现了双向附着。未附着动粒产生的抑制信号消退，SAC 对 APC/C–Cdc20 的抑制解除。',
 cards:[['Mad2','参与形成有丝分裂检验点复合物，延迟后期启动。'],['Cdc20','APC/C 的激活因子，受到纺锤体检验点调节。']]
 },
 {
 name:'解除黏连',phase:'中期 → 后期',page:14,place:'赤道面 · 后期启动',
 intro:'四组染色体整齐排列。分离酶仍受抑制，CDK1 活性也很高。找到两种应被清除的蛋白。',
 tasks:[
 task('标记两种底物','把 APC/C–Cdc20 送到两种应降解的底物上，保留切开黏连所需的酶。','标记 Securin 和 Cyclin B。分离酶还要执行下一步任务。','APC/C–Cdc20','Securin|分离酶|Cyclin B','00 02',5.46,5.98,'degrade','分离酶需要保留。先移除它的抑制因子，同时降低 CDK1 活性。'),
 task('释放姐妹染色单体','蛋白酶体已降解两种底物。将能切开剩余黏连的酶送到姐妹之间。','释放出来的分离酶可以切开黏连蛋白复合物的关键亚基。','CDK1|分离酶|Wee1','着丝粒黏连','10',5.99,9,'','CDK1 和 Wee1 是激酶，不能代替切开黏连所需的蛋白酶。')
 ],review:'Securin 降解释放分离酶，Cyclin B 降解促进退出 M 期。两个子细胞各有 4 条染色体、2C DNA。伤口边缘的这轮分裂完成了。',
 cards:[['APC/C','泛素连接酶复合物，标记特定底物以供降解。'],['Securin','抑制分离酶，防止姐妹过早分开。']]
 },
 {
 name:'同源交换',phase:'减数分裂',page:6,place:'独立支线 · 生殖细胞',
 intro:'现在接手另一枚细胞。它将经历一次复制、两次分裂。辨认两对同源染色体，追踪不同来源的片段。',
 tasks:[
 task('配对同源染色体','把父源的两条染色体分别拖到母源同源成员上。此例可用长短辨认同源关系。','同源的成员具有相同基因座。示意图中长配长，短配短。','父源 · 长|父源 · 短','母源 · 短|母源 · 长','01 10',3.82,5.29,'pair','这两条染色体不属于同一对。请核对长度。'),
 task('交换对应片段','放大第一对二价体。将父源内侧单体的末端连到母源非姐妹单体的对应位置。','应选择母源的同一基因座。这里用内侧两条单体示意一次互换。','父源片段','父源姐妹|母源对应位点','01',5.31,6.51,'cross','姐妹属于同一条复制后的染色体。这里需要同源成员之间的非姐妹交换。'),
 task('完成两次分裂','选择减 I 首先分离的对象，之后减 II 自动继续。可先切换第二对同源染色体的取向。','减 I 先分离同源染色体，减 II 再分离姐妹染色单体。','姐妹单体|同源染色体|再复制一次','减 I 两极','10',8.55,16,'','减 I 着丝粒附近的姐妹黏连仍受保护。两次分裂之间没有 S 期。')
 ],review:'同源成员在减 I 分开，姐妹在减 II 分开。本例产生四枚单倍体细胞，每枚含 2 条染色体和 1C DNA。第二对的交换由模型自动完成。',
 cards:[['黏连蛋白','维持姐妹染色单体之间的连接。'],['Shugoshin','在减 I 中参与保护着丝粒附近的黏连。']]
 },
 {
 name:'失控的邻居',phase:'组织稳态',page:16,place:'返回皮肤 · 异常细胞群',
 intro:'伤口已愈合，一群邻近细胞仍在扩增。按三份检测记录定位异常，尝试在模型中恢复生长限制。',
 tasks:[
 task('追查持续信号','外界促分裂信号已消退，RAS 仍持续处于活化状态。先纠正这条通路。','检测记录指向持续传递生长信号的 RAS。','恢复 Rb|纠正 RAS|关闭 p53','持续增殖信号','10',0,0,'clone','Rb 和 p53 参与其他限制环节，无法直接纠正持续活化的 RAS。'),
 task('恢复限制点','信号已恢复正常，E2F 却仍不受限制。哪一种蛋白能直接约束它？','Rb 可以结合并限制 E2F。','恢复 Rb|增强 CDK4|增加 Cyclin E','游离 E2F','00',0,0,'clone','增强 G1 期激酶活性会进一步削弱 Rb 对 E2F 的限制。'),
 task('重建损伤应答','出现 DNA 损伤后，p21 没有被正常诱导。检测显示 TP53 失活，选择对应的恢复操作。','恢复 p53 功能可帮助诱导 p21。','激活 RAS|抑制 p21|恢复 p53','损伤应答','20',0,0,'clone','需要恢复损伤后对增殖的限制，避免继续推动复制。')
 ],review:'三条通路恢复约束后，模型中的损伤应答使增殖暂停，清除 3 枚细胞，余下 13 枚。真实肿瘤涉及多步演化和组织环境，纠正这三项不能保证逆转癌变。伤口的故事到此结束。',
 cards:[['RAS','小 G 蛋白，持续活化时可传递异常的促增殖信号。'],['E2F','调节多种 S 期相关基因的转录因子。']]
 }]
 const fresh=()=>({chapter:0,step:0,links:[],miss:0,hints:[],stars:Array(8).fill(0),flip:false})
 const current=s=>chapters[s.chapter].tasks[s.step]
 const cleared=s=>s.step===chapters[s.chapter].tasks.length
 const grade=s=>Math.max(1,3-s.miss-s.hints.length)
 const unlocked=(s,i)=>i===0||s.stars[i-1]>0
 function start(s,i){
   if(i<0||i>=chapters.length||!unlocked(s,i))return s
   return {...fresh(),chapter:i,stars:s.stars.slice()}
 }
 function restore(raw,invalid=fresh()){
   try{
     const v=JSON.parse(raw),{stars,chapter:i,step:j}=v
     if(!Array.isArray(stars)||stars.length!==8||!stars.every((x,k)=>Number.isInteger(x)&&x>=0&&x<=3&&(!x||unlocked(v,k))))return invalid
     if(!Number.isInteger(i)||!chapters[i]||!unlocked(v,i)||!Number.isInteger(j)||j<0||j>chapters[i].tasks.length)return invalid
     if(!Number.isSafeInteger(v.miss)||v.miss<0||!Array.isArray(v.hints)||new Set(v.hints).size!==v.hints.length||!v.hints.every(x=>Number.isInteger(x)&&x>=0&&x<=j))return invalid
     if(!Array.isArray(v.links)||new Set(v.links).size!==v.links.length)return invalid
     if(cleared(v)?(!stars[i]||v.links.length):(!v.links.every(k=>current(v).pairs.includes(k))||v.links.length>=current(v).pairs.length))return invalid
     return {chapter:i,step:j,stars,links:v.links,hints:v.hints,miss:v.miss,flip:v.flip===true}
   }catch{return invalid}
 }
 function connect(s,a,b){
   const task=current(s),pair=String(a)+b
   if(!task||!Number.isInteger(a)||!Number.isInteger(b)||!task.tools[a]||!task.targets[b]||s.links.some(x=>x[1]===String(b)))return 'skip'
   if(!task.pairs.includes(pair)){s.miss++;return 'miss'}
   s.links.push(pair)
   if(s.links.length<task.pairs.length)return 'part'
   s.step++;s.links=[]
   if(!cleared(s))return 'step'
   s.stars[s.chapter]=Math.max(grade(s),s.stars[s.chapter])
   return 'win'
 }
 return {chapters,fresh,current,cleared,grade,restore,connect,start,unlocked}
})()
if(typeof module!=='undefined')module.exports=Missions

