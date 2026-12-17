'use strict';
(() => {
  const section=$('.reel'), film=$('.film'), pages=$$('.case'), anchors=$$('.reel-anchor'), links=$$('.reel-dots a');
  const deck=$('#deck'), count=$('#reel-count'), range=pages.length-1, prev=$('#reel-prev'), next=$('#reel-next');
  const media=pages.map(node=>node.querySelector('video'));
  const photographs=pages.map(el=>el.querySelector('img'));
  const fit=matchMedia('(min-width:801px) and (min-height:570px), (min-width:355px) and (min-height:690px)');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  let pinned=false, frame=0, focus=0, lastActive=-1, lastPin=false;
  const showing=new Set();
  function activeMedia(i,visible) {
    const player=media[i];
    if(!player)return;
    const playNow=visible&&!document.hidden&&!deck.open&&!reduced.matches;
    if(!playNow){
      if(showing.delete(i)||!visible||deck.open||document.hidden)player.pause();
    }else if(!showing.has(i)){
      showing.add(i);
      player.play().catch(()=>{ /* Native controls are always available. */ });
    }
  }
  function update(){
    frame=0;
    const r=section.getBoundingClientRect(), h=film.offsetHeight, view=innerHeight;
    const offset=parseFloat(getComputedStyle(film).top)||0;
    const pos=clamp((offset-r.top)/Math.max(1,r.height-h))*range;
    const near=r.top<view*1.25&&r.bottom>-view*.3;
    const live=r.top<view*.52&&r.bottom>view*.52;
    focus=Math.round(pos);
    if(!near && pinned && lastActive===focus && lastPin===pinned && !showing.size)return;
    if(pinned){
      film.style.setProperty('--mesh',Math.round(-50*(pos/3%1))+'px');
      count.textContent=String(focus+1).padStart(2,'0');
    }
    pages.forEach((card,i)=>{
      const distance=pos-i, abs=Math.abs(distance);
      const here=!pinned||focus===i;
      card.inert=!here;
      if(pinned){
        const level=1-.28*ease((abs-.22)/.28);
        card.classList.toggle('lit',here);
        if(here){
          const inFrame=Math.min(1,Math.max(-1,distance));
          card.style.setProperty('--level',level.toFixed(3));
          card.style.setProperty('--lift',(-Math.pow(inFrame,3)*245-inFrame*12).toFixed(2)+'px');
          card.style.setProperty('--liftArt',(-inFrame*86).toFixed(2)+'px');
          card.style.setProperty('--yaw',(-inFrame*17).toFixed(2)+'deg');
          card.style.setProperty('--zoom',String(1-.17*abs*abs+.063*inFrame));
        }
        if(abs<1.6 && photographs[i])photographs[i].loading='eager';
        if(here) links[i].setAttribute('aria-current','step');
        else links[i].removeAttribute('aria-current');
        links[i].style.setProperty('--played',(100*clamp(distance+.5))+'%');
        activeMedia(i,live&&here);
      }else if(media[i]){
        const v=media[i].getBoundingClientRect();
        activeMedia(i,v.bottom>v.height*.42 && v.top<view-.42*v.height);
      }
    });
    lastActive=focus;lastPin=pinned;
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  function mode(){
    pinned=fit.matches&&!reduced.matches;
    root.classList.toggle('pinned',pinned);
    for(const [i,page] of pages.entries()){
      const id=page.dataset.key;
      anchors[i].removeAttribute('id');page.removeAttribute('id');
      (pinned?anchors[i]:page).id=id;
    }
    if(pinned && pages.some(card=>{const a=card.querySelector('.case-info').offsetHeight,b=card.querySelector('figure').offsetHeight;return (innerWidth<=800?a+b+(innerHeight<=755?15:26):Math.max(a,b))>card.offsetHeight+1})){
      pinned=false;root.classList.remove('pinned');
      pages.forEach((p,i)=>{anchors[i].removeAttribute('id');p.id=p.dataset.key});
    }
    update();
  }
  function jump(dir){
    const target=focus+dir;
    (target<0?$('#trials'):target>range?$('#experience'):anchors[target]).scrollIntoView({block:'start'});
  }
  prev.onclick=()=>jump(-1);
  next.onclick=()=>jump(1);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',mode);
  addEventListener('load',mode);
  document.fonts.ready.then(mode);
  $('#lang').addEventListener('click',mode);
  new MutationObserver(schedule).observe(deck,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',schedule);
  if(reduced.addEventListener)reduced.addEventListener('change',mode);
  mode();
})();
