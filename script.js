'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const root = document.documentElement;
const en = () => root.lang === 'en';
const txt = (ru, eng) => en() ? eng : ru;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const remember = (key, value) => {try{ localStorage.setItem('ag-'+key,value) }catch{}};
const nav = $('#menu'), mobile = $('#mobile');
function menu(on) {
  mobile.setAttribute('aria-expanded', String(on));
  nav.classList.toggle('active', on);
}
mobile.onclick = () => menu(!nav.classList.contains('active'));
document.addEventListener('click', e => {
  if(!mobile.contains(e.target)) menu(false);
});
document.addEventListener('keydown', e => {
  if(e.key==='Escape' && nav.classList.contains('active')) {menu(false);mobile.focus()}
});
const navLinks = $$('nav a');
function trackNav(){
  const current = navLinks.filter(a=>$(a.hash).getBoundingClientRect().top<=135).pop();
  const bottom = document.documentElement.scrollHeight-window.innerHeight-window.scrollY < 3;
  for (const a of navLinks){
    if (bottom ? a.hash === '#contacts' : a===current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',trackNav,{passive:true});
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme==='dark'?'light':'dark';
  remember('theme-green',root.dataset.theme);
};
// V4.6 turntable. Only pre-rendered frames are included.
const turn=$('#turn'), hand=$('#hand'), explode=$('#explode'), cap=$('#viewer figcaption');
let step=0, exploded=false, busy=false, pointer=null;
const memory=new Map();
const src=(kind,i)=>'views/'+kind+String(i).padStart(2,'0')+'.webp';
function precache(kind,i){
  const key=src(kind,i);
  if(!memory.has(key)){
    const preload = new Image();
    preload.src=key;
    memory.set(key,preload);
  }
  return memory.get(key);
}
function neighbours(){
  const kind=exploded?'x':'h';
  for(let i=1;i<=3;i++){
    precache(kind,(step+i)%36);
    precache(kind,(step-i+36)%36);
  }
}
function controls(){
  explode.setAttribute('aria-pressed',String(exploded));
  explode.querySelector('span').textContent=exploded?txt('Собрать','Assemble'):txt('Разобрать','Explode');
  turn.setAttribute('aria-valuenow',step*10);
  turn.setAttribute('aria-valuetext',step*10+'°');
  $('#reset').title=txt('Исходный вид','Reset view');
  turn.title=txt('Потяните, чтобы повернуть кисть','Drag to rotate the hand');
  cap.textContent=exploded?txt('Кисть в разобранном виде','Exploded view'):txt('Кисть в сборе','Assembled hand');
}
function rotate(n){
  if(busy)return;
  step=(n%36+36)%36;
  const file=src(exploded?'x':'h',step);
  if(hand.getAttribute('src')!==file) hand.src=file;
  neighbours();
  controls();
}
async function setAssembly(state){
  if(busy)return;
  if(state===exploded){rotate(0);return}
  pointer=null;
  rotate(0);
  busy=true;
  const frames = Array.from({length:9},(_,i)=>precache('t',state?i+1:9-i));
  const destination=precache(state?'x':'h',0);
  try{
    if(!reduced.matches){
      await Promise.all([...frames,destination].map(i=>i.decode().catch(()=>{})));
      const start=performance.now();
      await new Promise(done=>{
        function tick(t){
          const k=Math.min(1,Math.max(0,(t-start)/510));
          const pos=Math.floor((1-Math.cos(k*Math.PI))*5);
          if(pos>0 && pos<10) hand.src=frames[pos-1].src;
          if(k<1) requestAnimationFrame(tick);
          else done();
        }
        requestAnimationFrame(tick);
      });
    }
  }finally{busy=false;exploded=state;rotate(0)}
}
turn.addEventListener('pointerdown', e=>{
  if(busy || e.button!==0 || !e.isPrimary)return;
  pointer={id:e.pointerId,x:e.clientX,step};
  turn.setPointerCapture(e.pointerId);
  neighbours();
});
turn.addEventListener('pointermove', e=>{
  if(pointer && pointer.id===e.pointerId){
    const shift=Math.round((e.clientX-pointer.x)/(turn.clientWidth/33));
    if((pointer.step+shift+3600)%36!==step)rotate(pointer.step+shift);
  }
});
for(const event of ['pointerup','lostpointercapture','pointercancel'])turn.addEventListener(event,()=>{pointer=null});
turn.onkeydown = e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home')rotate(0);
  else if(e.key==='End')rotate(35);
  else rotate(step+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1));
};
$('.prev').onclick=()=>rotate(step-1);
$('.next').onclick=()=>rotate(step+1);
explode.onclick=()=>setAssembly(!exploded);
$('#reset').onclick=()=>setAssembly(false);
$('#openHand').onclick=()=>{if(!exploded)setAssembly(true);turn.focus({preventScroll:true})};
$('#viewer').addEventListener('pointerenter',neighbours,{once:true});
explode.addEventListener('pointerenter',()=>{for(let i=1;i<=9;i++)precache('t',i)},{once:true});
// Source titles are kept in the language of publication.
const publications = $$('#papers article'), search=$('#search'), year=$('#year'), more=$('#more');
let expanded=false, kind='all';
const kindButtons=$$('.pub-kind button');
for (const b of kindButtons) b.onclick=()=>{
  kind=b.dataset.kind; expanded=false;
  kindButtons.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  displayPapers();
};
const norm=s=>s.toLowerCase().replace(/ё/g,'е').trim();
const index=publications.map(p=>norm(p.textContent));
function displayPapers(){
  const words=norm(search.value).split(/\s+/);
  const hits=publications.filter((p,i)=>(kind==="all"||p.dataset.kind===kind)&&(!year.value||p.dataset.year===year.value)&&words.every(w=>index[i].includes(w)));
  const limit=expanded?hits.length:4;
  for(const p of publications)p.hidden=!hits.includes(p)||hits.indexOf(p)>=limit;
  $('.count').textContent=hits.length?Math.min(limit,hits.length)+txt(' из ',' of ')+hits.length:txt('Ничего не найдено','No results');
  more.hidden=hits.length<=4;
  more.setAttribute('aria-expanded',String(expanded));
  more.querySelector('.icon').style.transform=expanded?'rotate(180deg)':'';
  more.querySelector('[lang=ru]').textContent=expanded?'Свернуть':'Все публикации';
  more.querySelector('[lang=en]').textContent=expanded?'Show less':'All publications';
}
more.onclick=()=>{expanded=!expanded;displayPapers();if(!expanded)$('#research').scrollIntoView()};
search.oninput=year.onchange=()=>{expanded=false;displayPapers()};
const paperLink=$('a[href="#publication-2"]');
paperLink.onclick=()=>{year.value=search.value=''; kindButtons[1].click()};
const labels=$$('[data-label]').map(el=>[el,el.getAttribute('aria-label')]);
const alt=$$('[data-alt]').map(el=>[el,el.alt]);
function language(){
  $('#lang').textContent=txt('EN','RU');
  $('#lang').setAttribute('aria-label',txt('Switch to English','Переключить на русский'));
  document.title=txt('Айзат Гарафутдинов · Инженер по робототехнике','Aizat Garafutdinov · Robotics Engineer');
  for(const [el,ru] of labels)el.setAttribute('aria-label',txt(ru,el.dataset.label));
  for(const [el,ru] of alt)el.alt=txt(ru,el.dataset.alt);
  search.placeholder=txt('Поиск по названию или автору','Search by title or author');
  year.options[0].textContent=txt('Все годы','All years');
  $$('.reel-dots a').forEach(el=>el.title=el.getAttribute('aria-label'));
  displayPapers();controls();trackNav();
}
$('#lang').onclick=()=>{root.lang=txt('en','ru');remember('language',root.lang);language()};
let noticeId;
$('#copy').onclick=async()=>{
  const address='ayzatg@yandex.ru';
  let ok=false;
  try {await navigator.clipboard.writeText(address);ok=true}catch{
    const box=document.createElement('textarea');
    box.value=address;box.className='sr';document.body.appendChild(box);box.select();
    try{ok=document.execCommand('copy')}catch{}
    box.remove();$('#copy').focus();
  }
  $('#notice').textContent=ok?txt('Адрес скопирован','Copied'):txt('Выделите адрес и скопируйте','Select and copy the address');
  clearTimeout(noticeId);
  noticeId=setTimeout(()=>{$('#notice').textContent=''},2600);
};
language();

