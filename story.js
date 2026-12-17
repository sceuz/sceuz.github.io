'use strict';
(() => {
  const block=$('.story'), sticky=$('.stick'), pic=$('#sequence');
  const slides=$$('.caption-step'), tabs=$$('.story-nav a');
  const hero=$('.hero'), carousel=$('#viewer');
  let frame=0, desired=-1, enabled=false;
  const sequence=new Map();
  const clip=x=>Math.max(0,Math.min(1,x));
  function ramp(x,a,b){
    x=clip((x-a)/(b-a));
    return x*x*(3-2*x);
  }
  function cache(i){
    if(i<0||i>127||sequence.has(i))return;
    const image=new Image();
    const url='orbit/'+String(i).padStart(3,'0')+'.webp';
    image.onload=()=>{if(desired===i)pic.src=url};
    image.src=url;
    sequence.set(i,image);
    if(sequence.size>27){
      for(const [j,old] of sequence){
        if(Math.abs(i-j)>16 && j!==desired){old.onload=null;sequence.delete(j)}
      }
    }
  }
  function showFrame(i){
    if(i===desired)return;
    const direction=i<desired?-1:1;
    desired=i;cache(i);
    const im=sequence.get(i);
    if(im.complete&&im.naturalWidth)pic.src=im.src;
    for(let k=1;k<=7;k++)cache(i+direction*k);
    cache(i-direction);
  }
  function mode(){
    enabled=!reduced.matches && matchMedia('(min-height:650px), (min-height:575px) and (min-width:901px)').matches;
    root.classList.toggle('cinema',enabled);
    if(!enabled){
      slides.forEach(el=>{el.inert=false;el.removeAttribute('aria-hidden')});
      showFrame(75);
    }
    update();
  }
  function update(){
    frame=0;
    if(reduced.matches)return;
    const vh=innerHeight, r=block.getBoundingClientRect();
    const offset=parseFloat(getComputedStyle(sticky).top)||0;
    const screenWidth=innerWidth;
    const h=hero.getBoundingClientRect();

    if(h.bottom>0){
      const f=clip((offset-h.top)/h.height);
      hero.style.setProperty('--intro-rise',(-40*f)+'px');
      hero.style.setProperty('--depth',Math.min(40,h.height*.045)*f+'px');
      hero.style.setProperty('--ring',44*f+'deg');
      hero.style.setProperty('--fade',1-ramp(f,.29,.86));
    }
    if(!enabled||r.top>vh*1.35||r.bottom<0)return;
    const x=clip((offset-r.top)/Math.max(1,r.height-sticky.offsetHeight));
    const enter=clip((vh-r.top)/(vh-offset));
    const ext=clip((vh-r.bottom)/(vh-offset));
    const f=ramp(x,.206,.4)-ramp(x,.605,.795);
    const camera=clip(.015+enter*.065+x*.91);
    const frameNo=Math.min(127,Math.round(camera*127));
    showFrame(frameNo);
    const drift=Math.min(screenWidth*.216,363);
    const shift=drift*(1-2*f);
    const scale=screenWidth>800?1.05:1;
    const sch=ramp(x,.18,.30)-ramp(x,.30,.42)+ramp(x,.58,.7)-ramp(x,.70,.82);
    const val={
      shift:shift+'px',roll:(200*x-20+20*enter)+'deg',trace:340*(1-ramp(x,.30,.62)),
      imgZoom:scale*(.90+enter*.10+sch*.16-.045*ext),
      driftX:((x-.5)*-10)+'vw',driftY:((1-enter)*120-ext*70)+'px'
    };
    for(const [k,v] of Object.entries(val))sticky.style.setProperty('--'+k,v);
    const weights=[1-ramp(x,.175,.273),ramp(x,.326,.418)*(1-ramp(x,.57,.667)),ramp(x,.723,.821)];
    const active=x<.302?0:x<.696?1:2;
    slides.forEach((s,i)=>{
      const fade=weights[i];
      s.style.setProperty('--alpha',fade);
      s.style.setProperty('--offset',(1-fade)*(x<[0,.5,1][i]?50:-50)+'px');
      const hide=i!==active||fade<.12;
      if(s.inert!==hide){s.inert=hide;s.setAttribute('aria-hidden',String(hide))}
      const t=tabs[i];
      t.style.setProperty('--pct',(100*clip((x-[0,.302,.696][i])/[.302,.394,.304][i]))+'%');
      if(i===active)t.setAttribute('aria-current','step');
      else t.removeAttribute('aria-current');
    });
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',mode);
  window.addEventListener('load',mode);
  if(reduced.addEventListener)reduced.addEventListener('change',mode);
  carousel.addEventListener('pointermove',ev=>{
    if(reduced.matches || ev.pointerType!=='mouse'||ev.buttons)return;
    const r=carousel.getBoundingClientRect();
    carousel.style.setProperty('--parallaxX',14*((ev.clientX-r.left)/r.width-.5)+'px');
    carousel.style.setProperty('--parallaxY',12*((ev.clientY-r.top)/r.height-.5)+'px');
  });
  carousel.addEventListener('pointerleave',()=>{
    carousel.style.setProperty('--parallaxX','0px');
    carousel.style.setProperty('--parallaxY','0px');
  });
  mode();
})();
