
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
    delivery:{title:'Why did deliveries decline in December?',steps:['Validate scope','Run SQL','Verify facts'],label:'DELIVERY PERFORMANCE',value:'−7.0 pp',detail:'93% in November → 86% in December. East accounts for 60 of the 70 additional late deliveries.',bars:[['NOV',93],['DEC',86]]},
    policy:{title:'Does East Hub exceed the sort capacity guideline?',steps:['Filter policy versions','Retrieve evidence','Cite exact clause'],label:'CAPACITY POLICY CHECK',value:'120%',detail:'120 measured against 100 available on 15 December. The synthetic WH-003 v1 §4 escalation threshold is 110%.',bars:null},
    purchase:{title:'Prepare a simulated SGD 2,500 purchase.',steps:['Check quote requirement','Pause for manager','Record approved receipt'],label:'SIMULATED APPROVAL',value:'Human review',detail:'The proposal pauses for an eligible manager. The MCP tool rechecks scope, expiry and the saved approval before recording a simulated receipt.',bars:null}
  };
  const buttons=[...document.querySelectorAll('.experience-choice')],flow=[...document.querySelectorAll('.demo-flow span')];
  const replay=document.querySelector('#demo-replay'),win=document.querySelector('.demo-window'),bars=document.querySelector('.demo-bars');
  let selected='delivery',timers=[];
  function stop(){timers.forEach(clearTimeout);timers=[];flow.forEach(node=>node.classList.remove('is-running'));}
  function show(key,animate){
    const data=scenarios[key];if(!data)return;stop();selected=key;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demo===key)));
    document.querySelector('#demo-title').textContent=data.title;
    document.querySelector('#demo-result-label').textContent=data.label;
    document.querySelector('#demo-value').textContent=data.value;
    document.querySelector('#demo-detail').textContent=data.detail;
    bars.hidden=!data.bars;
    if(data.bars){['a','b'].forEach((id,i)=>{document.querySelector('#demo-bar-label-'+id).textContent=data.bars[i][0];document.querySelector('#demo-bar-'+id).style.setProperty('--bar',data.bars[i][1]+'%');});}
    flow.forEach((node,i)=>{node.textContent='0'+(i+1)+' · '+data.steps[i]});
    win.classList.remove('demo-updated');
    if(animate&&!disabled()){
      void win.offsetWidth;win.classList.add('demo-updated');
      flow.forEach((node,i)=>timers.push(setTimeout(()=>{if(disabled())return;flow.forEach(n=>n.classList.remove('is-running'));node.classList.add('is-running');},i*360)));
      timers.push(setTimeout(()=>flow.forEach(n=>n.classList.remove('is-running')),1200));
    }
  }
  buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.demo,true)));
  replay.hidden=false;replay.addEventListener('click',()=>show(selected,true));
  pause.addEventListener('click',stop);
  show('delivery',false);
})();
