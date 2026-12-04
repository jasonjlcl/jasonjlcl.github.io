
'use strict';
(() => {
  const root=document.documentElement;
  const hero=document.querySelector('.hero');
  const canvas=document.querySelector('.particle-field');
  const pause=document.querySelector('.motion-control');
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(!hero||!canvas||!pause)return;
  let userPaused=preference.matches;
  const disabled=()=>userPaused||preference.matches;
  let ctx=null;
  try{ctx=canvas.getContext('2d');}catch(e){}
  let w=1,h=1,dpr=1,particles=[],frame=0,visible=true,last=0,elapsed=0;
  const pointer={x:0,y:0,active:false};
  function seeded(i,j){const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x);}
  function resize(){
    const b=canvas.getBoundingClientRect();
    w=Math.max(1,b.width);h=Math.max(1,b.height);dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=w<680?92:240;
    particles=Array.from({length:count},(_,i)=>({a:seeded(i,1)*Math.PI*2,r:Math.sqrt(seeded(i,2)),speed:.10+seeded(i,3)*.16,phase:seeded(i,4)*Math.PI*2,size:.65+seeded(i,5)*1.5,tint:seeded(i,6)}));
    draw(elapsed);
  }
  function draw(time){
    if(!ctx)return;
    ctx.clearRect(0,0,w,h);
    const cx=w*(w<680?.53:.72),cy=h*(w<680?.26:.48),radius=Math.min(w*.58,h*.75);
    for(const p of particles){
      const a=p.a+time*p.speed*(p.r<.48?1:-1);
      const wave=Math.sin(a*3+p.phase+time*.32)*radius*.09;
      const r=radius*(.22+p.r*.78)+wave;
      let x=cx+Math.cos(a)*r*1.18,y=cy+Math.sin(a)*r*.83;
      if(pointer.active&&!disabled()){
        const dx=x-pointer.x,dy=y-pointer.y,dist=Math.hypot(dx,dy)||1;
        if(dist<120){const f=(1-dist/120)*29;x+=dx/dist*f;y+=dy/dist*f;}
      }
      const alpha=(.20+.42*(1-p.r))*(x<w*.34?.55:1);
      ctx.fillStyle=p.tint<.5?'rgba(147,239,199,'+alpha+')':p.tint<.78?'rgba(113,196,231,'+alpha+')':'rgba(172,154,248,'+alpha+')';
      ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.fill();
    }
  }
  function tick(now){
    frame=0;
    if(disabled()||!visible||document.hidden)return;
    elapsed+=last?Math.min(.05,(now-last)/1000):0;last=now;
    draw(elapsed);
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    root.classList.toggle('motion-paused',userPaused||preference.matches);
    pause.setAttribute('aria-pressed',String(disabled()));
    pause.textContent=disabled()?'Resume motion':'Pause motion';
    pause.disabled=preference.matches;
    if(preference.matches)pause.textContent='Reduced motion enabled';
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
    if(ctx){draw(elapsed);if(!disabled()&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
    window.dispatchEvent(new Event('scroll'));
  }
  pause.hidden=false;pause.addEventListener('click',()=>{userPaused=!userPaused;sync();});
  function preferenceChanged(){userPaused=preference.matches;sync();}
  if(preference.addEventListener)preference.addEventListener('change',preferenceChanged);
  else if(preference.addListener)preference.addListener(preferenceChanged);
  hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||disabled())return;const b=canvas.getBoundingClientRect();pointer.x=e.clientX-b.left;pointer.y=e.clientY-b.top;pointer.active=true;},{passive:true});
  hero.addEventListener('pointerleave',()=>{pointer.active=false;});
  if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync();},{threshold:0}).observe(hero);
  document.addEventListener('visibilitychange',sync);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize,{passive:true});
  resize();sync();
  document.querySelectorAll('.project-card').forEach(card=>card.addEventListener('pointermove',event=>{
    if(disabled()||event.pointerType!=='mouse')return;
    const r=card.getBoundingClientRect();card.style.setProperty('--glow-x',(event.clientX-r.left)+'px');card.style.setProperty('--glow-y',(event.clientY-r.top)+'px');
  },{passive:true}));
  const scenarios={
    delivery:{
      title:'Why were more deliveries late in December?',
      steps:['Check which records it can access','Compare delivery records','Find where delays increased'],
      label:'What the AI found',value:'7 percentage points lower',
      detail:'On-time deliveries fell from 93% in November to 86% in December. East Hub accounted for 60 of the 70 additional late deliveries.',
      benefit:'Managers know which delivery hub to investigate first instead of manually checking every location.',
      source:'November: 930 of 1,000 deliveries on time. December: 860 of 1,000. Source: fictional shipment records in the OpsPilot case study.',
      chartLabel:'On-time delivery rates',bars:[['November',93,'93%'],['December',86,'86%']]
    },
    policy:{
      title:'Is East Hub handling more work than it should?',
      steps:['Check the recorded workload','Find the relevant company rule','Compare workload with the warning limit'],
      label:'What the AI found',value:'20% over normal capacity',
      detail:'On 15 December, East Hub had a workload of 120 against a normal capacity of 100. Company rules require the issue to be raised with management when workload exceeds 110% of normal capacity. At 120%, the warning limit has been exceeded.',
      benefit:'Managers can spot overloaded facilities and take action while checking the actual company rule, rather than guessing.',
      source:'Warehouse capacity policy WH-003, version 1, section 4. Normal capacity: 100; recorded workload: 120; warning limit: 110% of normal capacity. This is a fictional policy and a single dated observation.',
      chartLabel:'Workload versus policy warning limit (scale to 150%)',bars:[['Warning limit',110/150*100,'110%'],['Actual workload',120/150*100,'120%']]
    },
    purchase:{
      title:'Can we purchase SGD 2,500 worth of cartons?',
      steps:['Check the purchase and quotation rules','Ask an authorized manager to approve','Record the outcome after approval'],
      label:'What the AI found',value:'Approval required',
      detail:'The AI checks whether the purchase meets company rules, including the quotation requirement. It then prepares the request and waits for an authorized manager. A simulated purchase receipt is recorded only after the approval is verified.',
      benefit:'Staff save time preparing requests, while managers retain control over spending. The decision is recorded for accountability.',
      source:'Fictional East Hub purchase of SGD 2,500 from Anchor Cartons. The documented example supplies quotation Q-DEMO-001 and uses an eligible manager to approve before recording one simulated receipt.',
      chartLabel:'',bars:null
    }
  };
  const buttons=[...document.querySelectorAll('.experience-choice')],flow=[...document.querySelectorAll('.demo-flow span')];
  const replay=document.querySelector('#demo-replay'),win=document.querySelector('.demo-window'),bars=document.querySelector('.demo-bars');
  let selected='delivery',timers=[];
  function stop(){timers.forEach(clearTimeout);timers=[];flow.forEach(node=>node.closest('li').classList.remove('is-running'));}
  function show(key,animate){
    const data=scenarios[key];if(!data)return;stop();selected=key;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demo===key)));
    document.querySelector('#demo-title').textContent=data.title;
    document.querySelector('#demo-result-label').textContent=data.label;
    document.querySelector('#demo-value').textContent=data.value;
    document.querySelector('#demo-detail').textContent=data.detail;
    document.querySelector('#demo-benefit').textContent=data.benefit;
    document.querySelector('#demo-source').textContent=data.source;
    bars.hidden=!data.bars;
    bars.setAttribute('aria-label',data.chartLabel||'Comparison');
    if(data.bars){['a','b'].forEach((id,i)=>{document.querySelector('#demo-bar-label-'+id).textContent=data.bars[i][0];document.querySelector('#demo-bar-'+id).style.setProperty('--bar',data.bars[i][1]+'%');document.querySelector('#demo-bar-value-'+id).textContent=data.bars[i][2];});}
    flow.forEach((node,i)=>{node.textContent=data.steps[i]});
    win.classList.remove('demo-updated');
    if(animate&&!disabled()){
      void win.offsetWidth;win.classList.add('demo-updated');
      flow.forEach((node,i)=>timers.push(setTimeout(()=>{if(disabled())return;flow.forEach(n=>n.closest('li').classList.remove('is-running'));node.closest('li').classList.add('is-running');},i*650)));
      timers.push(setTimeout(()=>flow.forEach(n=>n.closest('li').classList.remove('is-running')),2100));
    }
  }
  buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.demo,true)));
  replay.hidden=false;replay.addEventListener('click',()=>show(selected,true));
  pause.addEventListener('click',stop);
  show('delivery',false);
})();
