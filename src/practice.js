'use strict'
// 新手练习只使用临时状态，判定与第一关共用，不接触正式关卡的存档。
function practiceView(dialog,icon,beep,label){
 let trial=Missions.fresh()
 const task=Missions.current(trial)
 const tools=task.tools.map((name,i)=>'<button data-choice="'+i+'" aria-pressed="false"><i>'+[1,2,3][i]+'</i>'+name+'</button>').join('')
 const membrane=Array.from({length:34},(_,i)=>{
   const x=i*16-4,y=74+Math.pow((x-260)/56,2)
   if(Math.abs(x-260)<24)return ''
   return '<g transform="translate('+x+' '+y+')"><path d="M-3 3v13m6-13v13m-6 10v13m6-13v13" stroke="#55caba" opacity=".6" stroke-width="2" stroke-linecap="round"/><circle r="5"/><circle cy="42" r="5"/></g>'
 }).join('')
 dialog.className='practiceModal'
 dialog.innerHTML=`<div class="dialogbar"><b>新手练习</b><button aria-label="关闭" data-hub="close">${icon('close')}</button></div>
 <div class="drill">
 <div class="line"><span class="kicker">G₀ → G1</span><small>不扣星 · 不写入存档</small></div>
 <h2>哪种分子能唤醒细胞？</h2>
 <div class="membrane">
 <svg aria-hidden="true" viewBox="0 0 520 174" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
 <path fill="#103140" d="M0 116Q260 75 520 116V174H0Z"/>
 <g fill="#4baaaa">${membrane}</g>
 <path fill="none" stroke="#e9b667" stroke-width="14" stroke-linecap="round" d="M235 39Q234 59 260 59T285 39M260 60V135"/>
 <g class="response" fill="#6ff2ce"><circle cx="260" cy="37" r="14"/><circle cx="260" cy="147" r="4"/><circle cx="260" cy="160" r="3"/></g>
 </svg><small>细胞外</small><small>细胞内</small>
 <button data-bind aria-label="与膜受体配对"><span>＋ 膜受体</span></button>
 </div>
 <div class="exercise">${tools}</div>
 <div class="coach" role="status"></div>
 <div class="line"><button class="link" data-again>${icon('reset',16)}再练一次</button><button class="primary" data-hub="continue">${label}${icon('arrow',16)}</button></div>
 </div>`
 const coach=dialog.querySelector('.coach'),bind=dialog.querySelector('[data-bind]')
 const options=[...dialog.querySelectorAll('[data-choice]')]
 let choice=-1
 const prompt=(a,b)=>{coach.innerHTML='<b>'+a+'</b> '+b}
 function choose(i){
   choice=i
   options.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
   bind.classList.toggle('ready',i>=0)
   if(i===-1)prompt('第 1 步','先选一种分子。想一想，哪一种能从细胞外传递信号？')
   else prompt('第 2 步','已选「'+task.tools[i]+'」。点击金色膜受体，试试看能否配对。')
 }
 function connect(){
   if(choice===-1){prompt('先选分子','从下方三个选项中选一个，再点膜受体。');options[0].focus();return}
   if(Missions.connect(trial,choice,0)==='miss'){
     const reason=choice===1?'Cyclin B 在细胞内参与调控进入 M 期。':'p21 在细胞内抑制周期蛋白依赖性激酶。'
     beep(180);choose(-1);prompt('再试一次',reason+'请选能在细胞外起作用的分子。')
     options[0].focus()
     return
   }
   beep(790)
   dialog.classList.add('bound')
   options.forEach(b=>b.disabled=true)
   bind.disabled=true;bind.firstElementChild.textContent='✓ 已结合'
   prompt('信号传入','生长因子与膜受体结合，启动细胞内信号传递。正式关卡也可以直接拖动分子到目标上。')
   dialog.querySelector('[data-hub=continue]').focus()
 }
 options.forEach((b,i)=>b.onclick=e=>{
   choose(choice===i?-1:i);beep(440)
   if(e.detail===0&&choice>=0)bind.focus()
 })
 bind.onclick=connect
 dialog.querySelector('[data-again]').onclick=()=>{
   trial=Missions.fresh()
   dialog.classList.remove('bound')
   options.forEach(b=>b.disabled=false)
   bind.disabled=false;bind.firstElementChild.textContent='＋ 膜受体'
   choose(-1);options[0].focus()
 }
 choose(-1)
 dialog.onkeydown=e=>{
   if(!dialog.classList.contains('practiceModal')||bind.disabled||e.ctrlKey||e.altKey||e.metaKey||!['1','2','3'].includes(e.key))return
   e.preventDefault()
   options[Number(e.key)-1].click()
 }
 dialog.showModal()
 options[0].focus({preventScroll:true})
 dialog.scrollTop=0
}
