'use strict';
(() => {
  const deck=$('#deck'), stage=$('.show-stage'), orbit=$('#orbit');
  const auto=$('#automatic'), field=$('#turn'), player=$('#showPlay');
  let automatic=!reduced.matches, inView=true, frozen=false;
  const syncAuto=()=>{
    auto.setAttribute('aria-pressed',String(automatic));
    auto.title=automatic?txt('Пауза','Pause'):txt('Автопоказ','Auto play');
    if(automatic && inView && !document.hidden && !deck.open && !busy){
      orbit.play().catch(err=>{
        if(err.name!=='AbortError'){automatic=false; frozen=false; field.classList.remove('moving');auto.setAttribute('aria-pressed','false')}
      });
    }else orbit.pause();
  };
  const still=()=>{
    const time=orbit.currentTime;
    const separated=time>6.5 && time<12.83;
    const ease=(a,b)=>{const x=Math.max(0,Math.min(1,(time-a)/(b-a)));return x*x*(3-2*x)};
    const degrees=47*(ease(0,3.8)-ease(3.8,7.3))-43*(ease(3.8,9.3)-ease(9.3,16));
    exploded=separated;
    rotate(Math.round((degrees+(separated?20:0))/10));
  };
  function manual(e){
    if(!automatic && !frozen)return;
    if(e && e.type==='keydown' && !['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    if(e && e.target.closest('#automatic'))return;
    automatic=false;frozen=false;
    if(field.classList.contains('moving'))still();
    field.classList.remove('moving');
    syncAuto();
  }
  orbit.addEventListener('playing',()=>{if(automatic)field.classList.add('moving')});
  orbit.addEventListener('timeupdate',()=>{
    if(!automatic)return;
    const separated=orbit.currentTime>6.5 && orbit.currentTime<12.83;
    if(exploded!==separated){exploded=separated;controls()}
  });
  field.addEventListener('pointerdown',manual,true);
  field.addEventListener('keydown',manual,true);
  $('#viewer').addEventListener('click',e=>{if(e.target.closest('button')) manual(e)},true);
  $('#openHand').addEventListener('click',manual,true);
  auto.onclick=()=>{
    if(busy)return;
    if(automatic){automatic=false;frozen=true}
    else {
      if(!frozen)orbit.currentTime=exploded?8:0;
      automatic=true;frozen=false;
    }
    syncAuto();
  };
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncAuto()},{threshold:.03}).observe(field);
  }
  if(reduced.addEventListener)reduced.addEventListener('change',()=>{if(reduced.matches)manual()});
  syncAuto();
  const scenes=$$('.scene'), durations=scenes.map(i=>Number(i.dataset.length)), total=durations.reduce((a,b)=>a+b,0);
  let progress=0, slide=0, frame=0, running=false, before=0, resume=false;
  const markers=scenes.map((item,k)=>{
    const b=document.createElement('button');
    b.type='button';
    b.onclick=()=>go(k);
    $('.markers').append(b);
    return b;
  });
  function labels(){
    player.setAttribute('aria-pressed',String(running));
    player.title=running?txt('Пауза','Pause'):txt('Продолжить','Play');
    markers.forEach((b,k)=>{const label=Array.from(scenes[k].querySelectorAll('h2 span[lang='+root.lang+']'),t=>t.textContent).join(' '); b.title=label;b.setAttribute('aria-label',txt('Слайд ','Slide ')+(k+1)+' · '+label)});
    $('#current').textContent=String(slide+1).padStart(2,'0')+' / '+scenes.length;
    $('#screen').hidden=!deck.requestFullscreen;
    deck.classList.toggle('paused',!running);
  }
  function draw(){
    const atEnd=progress>=durations[slide];
    const elapsed=durations.slice(0,slide).reduce((a,b)=>a+b,0)+progress;
    const clock=n=>Math.floor(n/60000)+':'+String(Math.floor(n/1000)%60).padStart(2,'0');
    $('.time').textContent=clock(elapsed)+' / '+clock(total);
    markers.forEach((b,k)=>b.style.setProperty('--p',k<slide?'100%':k>slide?'0%':Math.min(100,100*progress/durations[slide])+'%'));
    if(atEnd && running){
      if(slide<scenes.length-1)go(slide+1);
      else {setPlaying(false);player.title=txt('Сначала','Replay')}
    }
  }
  function tick(now){
    if(!running||!deck.open)return;
    if(before)progress+=Math.min(200,now-before);
    before=now;draw();
    if(running)frame=requestAnimationFrame(tick);
  }
  function syncMovie(reset){
    scenes.forEach((scene,k)=>{
      const film=scene.querySelector('video');
      if(!film)return;
      if(k!==slide||!deck.open){film.pause();return}
      if(reset){
        film.preload='auto';
        const start=k===1?6.6:0;
        if(film.readyState>0)film.currentTime=start;
        else {
          film.onloadedmetadata=()=>{film.currentTime=start;film.onloadedmetadata=null};
          film.load();
        }
      }
      if(running)film.play().catch(()=>{});
      else film.pause();
    });
  }
  function setPlaying(value){
    cancelAnimationFrame(frame);
    if(value && slide===scenes.length-1 && progress>=durations[slide])go(0);
    running=value;before=0;labels();syncMovie(false);
    if(running)frame=requestAnimationFrame(tick);
  }
  function go(to){
    slide=(to+scenes.length)%scenes.length;progress=0;before=0;
    scenes.forEach((s,i)=>s.hidden=slide!==i);
    markers.forEach((b,i)=>b.setAttribute('aria-current',i===slide?'step':'false'));
    stage.scrollTop=0;syncMovie(true);labels();draw();
  }
  $('#present').onclick=()=>{
    $$(".case video").forEach(v=>v.pause());
    deck.showModal();
    root.classList.add('showing');
    syncAuto();go(0);setPlaying(!reduced.matches);
  };
  $('#prevSlide').onclick=()=>go(slide-1);
  $('#nextSlide').onclick=()=>go(slide+1);
  $('#dismiss').onclick=()=>deck.close();
  player.onclick=()=>setPlaying(!running);
  $('#screen').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();
      else await $('.theatre').requestFullscreen()}
    catch{$('#screen').hidden=true}
  };
  $('#seeResearch').onclick=()=>{deck.close();location.hash='research';$('#research').scrollIntoView()};
  deck.addEventListener('close',()=>{
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    setPlaying(false);resume=false;root.classList.remove('showing');syncAuto();
  });
  deck.addEventListener('keydown',e=>{
    if(e.code==='Space' && e.target.matches('a,button:not(#dismiss):not(#showPlay)'))return;
    if(e.key==='ArrowRight')go(slide+1);
    else if(e.key==='ArrowLeft')go(slide-1);
    else if(e.code==='Space')setPlaying(!running);
    else return;
    e.preventDefault();
  });
  let touch=null;
  stage.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5)go(slide+(dx<0?1:-1));
    touch=null;
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(deck.open){
      if(document.hidden){resume=running;setPlaying(false)}
      else if(resume){setPlaying(true);resume=false}
    }
    syncAuto();
  });
  // Scroll reveals leave content visible with scripts disabled.
  if(!reduced.matches && 'IntersectionObserver' in window){
    const show=new IntersectionObserver(entries=>{
      for(const row of entries)if(row.isIntersecting){
        row.target.classList.remove('waiting');
        show.unobserve(row.target);
      }
    },{rootMargin:'0px 0px -3% 0px'});
    $$('.feature,.timeline article,.certs,.sec-head,.lines details').forEach(el=>{
      if(el.getBoundingClientRect().top>innerHeight*.97){el.classList.add('waiting');show.observe(el)}
    });
  }
})();
