'use strict';
// Concept diagrams. Coordinates and traces are illustrative, never experimental data.
(() => {
  const TAU=Math.PI*2, {cos,sin,abs,sqrt}=Math;
  const lime='#a1ff76', jade='#4ee7a1', silver='#e4f3e7', dim='#8bad9a';
  const low='#13281f', line='#466653', trace='#5b8b6d';
  const steel=['#b8d2c4','#486558','#2b4239'], dark=['#273e33','#11241c','#10231e'];
  const green=['#aaff80','#459753','#237249'], teal=['#69ebb1','#29785f','#154f41'];
  const mix=(a,b,t)=>a+(b-a)*t;
  function smooth(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
  let c,time,theta,cp,sp,tilt,depth;
  const P=(x,y,z=0)=>[360+cp*x-sp*y,depth+tilt*(sp*x+cp*y)-z];
  function path(points,color=trace,width=1,fill=null,close=false){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}
    if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  }
  function dot([x,y],r=4,fill=lime,stroke=null,w=1){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function glow(p,r=4,col=lime){
    c.shadowBlur=18;c.shadowColor=col;dot(p,r,col);c.shadowBlur=0;
  }
  function lines(a,b,col,w){path([a,b],col,w)}
  function tag(x,y,text,col=dim,size=15){
    c.font=size+'px Plex, Consolas, monospace';c.textAlign='center';c.fillStyle=col;c.fillText(text,x,y);
  }
  function iso(points,col=trace,w=1,fill=null,seal=false){
    path(points.map(p=>P(...p)),col,w,fill,seal)
  }
  function ring(x,y,z,r,col,width=1,start=0,end=TAU){
    iso(Array.from({length:85},(_,i)=>{const a=mix(start,end,i/84);return [x+r*cos(a),y+r*sin(a),z]}),col,width);
  }
  function cuboid(x,y,z,w,d,h,kind=dark,edge='#8ed5b556'){
    const a=x-w/2,b=x+w/2,f=y-d/2,g=y+d/2,u=z+h;
    iso([[b,f,z],[b,g,z],[b,g,u],[b,f,u]],edge,1,kind[2],true);
    iso([[b,g,z],[a,g,z],[a,g,u],[b,g,u]],edge,1,kind[1],true);
    iso([[a,f,u],[b,f,u],[b,g,u],[a,g,u]],edge,1,kind[0],true);
  }
  function cylinder(x,y,z,r,h,scheme=steel){
    const p=P(x,y,z);
    c.beginPath();c.ellipse(...p,r,r*tilt,0,0,Math.PI);
    c.lineTo(p[0]-r,p[1]-h);c.ellipse(p[0],p[1]-h,r,r*tilt,0,Math.PI,0,true);
    const shade=c.createLinearGradient(p[0]-r,0,p[0]+r,0);
    shade.addColorStop(0,scheme[1]);shade.addColorStop(.24,scheme[0]);shade.addColorStop(1,scheme[2]);
    c.fillStyle=shade;c.fill();
    c.beginPath();c.ellipse(p[0],p[1]-h,r,r*tilt,0,0,TAU);c.fillStyle=scheme[0];c.fill();
    c.strokeStyle=dim;c.lineWidth=1;c.stroke();
  }
  function grid(n=6,z=0){
    for(let i=-n;i<=n;i++){
      const m=36*n,a=i*36,col=i?'#92edb125':'#83c59049';
      iso([[-m,a,z],[m,a,z]],col);iso([[a,-m,z],[a,m,z]],col);
    }
  }
  function camera(y,angle=.61,pitch=.48){theta=angle;cp=cos(angle);sp=sin(angle);depth=y;tilt=pitch}
  function joint(p,r){
    dot([p[0]+4,p[1]+4],r+2,low,'#8bbca3');
    dot(p,r,'#233c31',silver,2);dot(p,r*.65,low,lime,2);dot(p,r*.32,lime);
  }
  function arm(){
    camera(353,.36+.07*sin(time*.45),.41);grid(6);
    const phase=time%7/7,transfer=smooth((phase-.18)/.32)-smooth((phase-.68)/.31);
    const rise=smooth((phase-.1)/.13)-smooth((phase-.45)/.12)+smooth((phase-.6)/.11)-smooth((phase-.9)/.1);
    const d=213,a=mix(-.92,.69,transfer),z=78+rise*99,base=[-87,2,68];
    const hand=[base[0]+d*cos(a),base[1]+d*sin(a),z];
    for(const angle of [-.92,.69]){
      const x=base[0]+d*cos(angle),y=base[1]+d*sin(angle);
      cuboid(x,y,0,99,99,11,dark);ring(x,y,12,39,dim);ring(x,y,12,35,jade);
    }
    const cargo=phase<=.58?hand:[base[0]+d*cos(.69),base[1]+d*sin(.69),78];
    const departing=phase>.61?smooth((phase-.61)/.18):0;
    c.save();c.globalAlpha=1-departing;
    cuboid(cargo[0]+departing*94,cargo[1],cargo[2]-67,44,44,38,green);c.restore();
    if(phase>.74){c.save();c.globalAlpha=smooth((phase-.74)/.17);cuboid(base[0]+d*cos(-.92),base[1]+d*sin(-.92),11,44,44,38,green);c.restore()}
    c.setLineDash([6,7]);ring(base[0],base[1],5,d,trace,1.3,-.92,.69);
    iso([[hand[0],hand[1],0],hand],lime);c.setLineDash([]);
    cylinder(-87,2,0,74,14,dark);cylinder(-87,2,14,55,23,steel);cylinder(-87,2,37,48,8,green);cylinder(-87,2,45,38,24,dark);
    // Equal length links, elbow-up solution in the swivelling shoulder plane.
    const delta=z-base[2],dist=Math.hypot(d,delta),off=sqrt(171**2-dist**2/4);
    const reach=d*.5-off*delta/dist;
    const elbow=[base[0]+reach*cos(a),base[1]+reach*sin(a),base[2]+delta*.5+off*d/dist];
    c.lineCap='round';
    for(const [one,two] of [[base,elbow],[elbow,hand]]){
      const p=P(...one),q=P(...two);
      lines([p[0]+5,p[1]+6],[q[0]+5,q[1]+6],'#0a1d15',44);lines(p,q,'#68937a',43);lines(p,q,silver,34);
      lines(p,q,'#476356',12);lines(p,q,low,7);
    }
    joint(P(...base),27);joint(P(...elbow),24);joint(P(...hand),18);
    const pad=26+12*(smooth((phase-.57)/.05)-smooth((phase-.96)/.04));
    for(const sign of [-1,1]){
      const [x,y,z]=hand;
      iso([[x,y,z],[x+pad*sign,y,z-15],[x+pad*sign,y,z-47]],silver,7);
      cuboid(x+pad*sign,y,z-50,7,24,17,dark);
    }
    tag(126,65,'X   Y   Z',lime);
    for(let i=0;i<5;i++)dot([93+17*i,84],2.7,i<=phase*5?lime:trace);
  }
  function boards(){
    const lift=(1+sin(time*.88))*.5;
    camera(350,.55+.12*sin(time*.39),.515);
    grid(6);const w=374,d=257;
    for(const x of [-168,168])for(const y of [-110,110]){
      c.setLineDash([4,5]);iso([[x,y,3],[x,y,127]],trace);c.setLineDash([]);
    }
    for(let i=0;i<3;i++){
      const z=4+i*(10+lift*46);
      cuboid(0,0,z,w,d,9,i===2?['#174f37','#143828','#0f291e']:dark,'#83cea696');
      for(const x of [-168,168])for(const y of [-110,110]){
        cylinder(x,y,z+10,9,1,green);cylinder(x,y,z+11,5,1,dark);
      }
      for(let j=0;j<9;j++){
        for(const s of [-1,1]){
          const t=j*9-36,y=80-j*10,v=z+10;
          const nodes=[[s*51,t,v],[s*(72+j*3),t,v],[s*(92+j*3),t+s*20,v],[s*138,t+s*20,v]];
          iso(nodes,j%3===0?lime:'#56b689',1.8);
          dot(P(...nodes[3]),3.2,j%2===0?silver:jade);
          if(i===2 && j%3===1){
            const f=(time*.76+j*.3)%1;
            glow(P(s*mix(51,138,f),t+s*20*smooth((f-.4)/.36),v),2);
          }
          if(i===2) cuboid(t,s*53,v,4,15,3,steel);
        }
      }
      if(i!==2)continue;
      for(let k=0;k<8;k++)cuboid(-115+k*31,91,z+10,18,16,8,k%4===0?green:steel);
      cuboid(0,0,z+10+lift*46,98,98,20,dark,'#b3d5c1');ring(0,0,z+31+lift*46,25,trace);
      const p=P(0,0,z+32+lift*46);tag(...p,'IC',silver,13);
      for(let j=0;j<9;j++)for(const s of [-1,1]){
        cuboid(s*51,j*9-36,z+11+lift*46,14,4,5,steel);
        cuboid(j*9-36,s*51,z+11+lift*46,4,14,5,steel);
      }
    }
  }
  function radio(){
    camera(285,.6+.15*sin(time*.39),.61);grid();
    const tags=[[-165,96],[-65,-187],[163,-15],[103,158]];
    for(let i=0;i<5;i++){
      const f=(i*.2+time*.23)%1;c.globalAlpha=(1-f)*.94;
      ring(0,0,0,286*f,lime,1.8);c.globalAlpha=1;
    }
    for(const [x,y] of tags){
      const f=(time*.37+Math.hypot(x,y)*.01)%1;
      c.setLineDash([4,7]);iso([[0,0,15],[x,y,12]],trace);c.setLineDash([]);
      cuboid(x,y,0,54,34,8,dark);cuboid(x,y,8,22,17,5,steel);
      glow(P(x+17,y,11),3,lime);
      c.globalAlpha=1-f;ring(x,y,0,23+f*62,jade,2);c.globalAlpha=1;
    }
    cylinder(0,0,0,35,19,dark);cylinder(0,0,19,24,8,green);cylinder(0,0,27,6,104,steel);
    glow(P(0,0,130),8);
    for(const k of [-1,1])for(let i=0;i<3;i++){
      const [x,y]=P(0,0,130),r=24+i*17+4*sin(3*time);
      c.beginPath();c.arc(x,y,r,(k<0?Math.PI:0)-.7,(k<0?Math.PI:0)+.7);c.strokeStyle=i===0?lime:trace;c.lineWidth=2;c.stroke();
    }
  }
  function optics(){
    camera(327,.35+.12*sin(time*.5),.44);
    cuboid(0,0,-13,540,236,14,dark);
    for(let x=-250;x<=250;x+=20)for(let y=-100;y<=100;y+=20)dot(P(x,y,2),1.6,'#688575');
    const sep=91+24*sin(time*.8),focus=175+37*cos(time*.8);
    const glass=(x,r)=>{
      cuboid(x,0,1,39,83,10,steel);cylinder(x,0,12,5,90,steel);
      const p=P(x,0,123);
      for(const dx of [-5,0,5]){
        c.beginPath();c.ellipse(p[0]+dx,p[1],r*(.26+sin(theta)*.33),r,-.15,0,TAU);
        c.fillStyle='#82efc119';c.fill();c.strokeStyle=dx===5?silver:'#71c6a9';c.lineWidth=dx===5?2.5:1;c.stroke();
      }
    };
    cuboid(-218,0,1,65,56,126,dark);
    cuboid(-216,0,100,81,62,47,steel);
    cuboid(-164,0,107,24,32,31,dark);
    glass(-sep,67);glass(42,72);
    for(let i=-3;i<=3;i++){
      const q=[[-151,0,123],[-sep,0,123+i*15],[42,0,123+i*15],[focus,0,123],[240,0,123-i*9]];
      c.shadowBlur=i===0?16:6;c.shadowColor=lime;iso(q,i===0?silver:'#91ff86b3',i===0?3:1.3);c.shadowBlur=0;
      const t=(time*.58+i/7+2)%1*4,idx=Math.floor(t);
      glow(P(...q[idx].map((x,j)=>mix(x,q[idx+1][j],t-idx))),1.7);
    }
    cuboid(244,0,0,4,147,182,['#c5f7df38','#7ab7b03d','#4b9d804d']);
    glow(P(focus,0,123),5);
    c.setLineDash([6,5]);iso([[focus,0,123],[focus,0,0]],lime);c.setLineDash([]);
    ring(focus,0,0,13,lime);
  }

  function inspection(){
    camera(267,.48+.065*sin(time*.45),.51);grid();
    const x=171*sin(.88*time);
    cuboid(0,0,-12,406,284,18,steel);
    for(let i=0;i<20;i++)iso([[-197,-128+i*13,7],[197,-128+i*13,7]],'#a0b7ad');
    const flaw=[[30,-27,8],[42,-4,8],[37,2,8],[46,12,8],[41,19,8],[57,38,8]];
    iso(flaw,low,3.8);iso([[46,12,8],[61,12,8],[69,18,8]],low,2);
    iso([[x,-140,8],[x,140,8],[x,0,157]],null,0,'#52ff9665',true);
    c.shadowBlur=15;c.shadowColor=lime;iso([[x,-140,8],[x,140,8]],'#2eb657',3.3);c.shadowBlur=0;
    cuboid(x,0,158,43,78,40,dark);cuboid(x,0,195,43,78,6,steel);glow(P(x,10,158),4.6);
    if(x>24){
      iso([[15,-47,9],[83,-47,9],[83,49,9],[15,49,9]],'#122e23',2.2,null,true);
      path([P(83,-47,9),[559,145],[647,145]],lime,1.3);
      tag(601,135,'ROI',lime,15);
    }
    for(let i=0;i<18;i++)lines([186+i*20,459],[186+i*20,469],i<(x+171)/19?lime:trace,2);
  }
  function finger(remote){
    const t=.5+.5*sin(time*1.52+(remote ? .45 : 0)),b=.06+1.26*t;
    const start=remote?[319,289]:[125,295],scale=remote ? .67 : 1;
    const points=[start];
    let a=-.42-.26*t;
    for(const [i,n] of [168,135,108].entries()){
      if(i===1)a+=b;if(i===2)a+=b*.69;
      const p=points.at(-1);points.push([p[0]+scale*n*cos(a),p[1]+scale*n*sin(a)]);
    }
    for(let i=0;i<6;i++)lines([90,163+42*i],[630,163+42*i],'#bedcc31c',1);
    c.lineCap='round';
    for(let i=0;i<3;i++){
      const p=points[i],q=points[i+1];
      lines(p,q,'#425f51',57*scale);lines(p,q,'#c6d9cd',53*scale);lines(p,q,'#253c30',26*scale);lines(p,q,trace,3);
      joint(p,21*scale);
    }
    dot(points[3],12*scale,low,lime,2);
    if(remote){
      c.save();c.translate(132,288);c.rotate(-.16);
      c.fillStyle='#10231a';c.strokeStyle=silver;c.lineWidth=2;c.beginPath();c.roundRect(-42,-93,84,175,16);c.fill();c.stroke();
      for(let j=0;j<4;j++)for(const x of [-21,0,21])dot([x,-22+j*25],6,dim);
      glow([0,-61],12);c.restore();
      for(let i=0;i<4;i++){const f=(i*.25+time*.63)%1;c.globalAlpha=1-f;c.strokeStyle=lime;c.lineWidth=3;c.beginPath();c.arc(152,252,36+114*f,-.39,.93);c.stroke()}
      c.globalAlpha=1;tag(225,178,'IR',lime);
    }else{
      const [x,y]=points[1],a=-.42-.26*t;
      c.setLineDash([5,6]);lines([x,y],[x+178*cos(a),y+178*sin(a)],dim,1.5);c.setLineDash([]);
      c.beginPath();c.arc(x,y,86,a,a+b);c.strokeStyle=lime;c.lineWidth=3;c.stroke();
      tag(x+167,y-65,(b*180/Math.PI).toFixed(1)+'°',lime,34);
      for(const [x,y] of points){ring2(x,y,35)}
      for(const [x,y,s,d] of [[72,80,1,1],[648,80,-1,1],[72,460,1,-1],[648,460,-1,-1]])path([[x+25*s,y],[x,y],[x,y+25*d]],trace,2);
    }
  }
  function ring2(x,y,r){dot([x,y],r,null,'#91ff8180',1)}
  function wave(){
    const n=(x,y)=>sin(x*1.95+y*2.15+time*2)*cos(x*.32-y*.4+time*.76)+sin(x*.45-time*.74+y*.4)*.7+sin(x*2.96-time*2.3)*.65;
    for(let i=0;i<27;i++){
      const pts=[];
      for(let j=0;j<=129;j++){
        const v=n(j/3,i*.16);
        const point=[55+4.05*j+i*3.2,139+i*8.6+22*v*exp((j-65)/63)];
        pts.push(point);
      }
      c.globalAlpha=.4+i/47;
      path(pts,i%9===8?lime:jade,i%9===8?2:.72);
    }
    c.globalAlpha=1;
    for(let i=0;i<23;i++){
      const x=89+24*i, v=n(i,Math.floor(time*5)/8)>.22;
      tag(x,438,v?'1':'0',v?lime:dim,18);
      if(v)glow([x,451],1.7);
    }
    tag(129,47,'NIST',silver,17);tag(546,47,'RUNS / LONGEST RUN',dim,14);
    function exp(f){return Math.max(.11,1-f*f)}
  }
  const diagrams={factory:arm,board:boards,radio,angles:()=>finger(false),infrared:()=>finger(true),optics,quantum:wave,'ai-systems':inspection};
  const panels=$$('canvas[data-sketch]'), deck=$('#deck'), watching=new Set();
  const stopped=new WeakMap(), animated=new WeakMap();
  function paint(canvas,t){
    const w=2*Math.ceil(Math.min(1440,canvas.clientWidth*(devicePixelRatio||1))/2);
    if(w<2)return;
    if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*.75)}
    c=canvas.getContext('2d');c.save();c.setTransform(w/720,0,0,w/720,0,0);
    c.clearRect(0,0,720,540);
    c.lineCap='round';c.lineJoin='round';time=t;
    diagrams[canvas.dataset.sketch]();
    c.restore();
  }
  let frame=0,previous=0;
  function refresh(){if(!frame&&!document.hidden)frame=requestAnimationFrame(loop)}
  function loop(now){
    frame=0;
    if(document.hidden)return;
    const dt=Math.max(0,Math.min(96,now-previous));
    if(dt<30 && previous){refresh();return}
    previous=now;
    let more=false;
    for(const canvas of watching){
      const inDeck=!!canvas.closest('#deck');
      if(inDeck!==deck.open)continue;
      if(inDeck&&canvas.closest('.scene').hidden)continue;
      if(!inDeck&&canvas.closest('.case').inert)continue;
      const freeze=inDeck?deck.classList.contains('paused'):reduced.matches;
      const t=(animated.get(canvas)??1.8)+(freeze?0:dt*.001);
      if(!freeze||!stopped.has(canvas))paint(canvas,t);
      animated.set(canvas,t);
      if(freeze)stopped.set(canvas,true);
      else{stopped.delete(canvas);more=true}
    }
    if(more)refresh();
  }
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(list=>{
      for(const item of list){if(item.isIntersecting)watching.add(item.target);else watching.delete(item.target)}
      refresh();
    });
    panels.forEach(c=>io.observe(c));
  } else panels.forEach(c=>watching.add(c));
  const observer=new MutationObserver(refresh);
  observer.observe(deck,{attributeFilter:['class','open','hidden'],subtree:true});
  for(const item of $$('.case'))observer.observe(item,{attributeFilter:['inert']});
  addEventListener('resize',()=>{panels.forEach(el=>stopped.delete(el));refresh()});
  document.addEventListener('visibilitychange',refresh);
  if(reduced.addEventListener)reduced.addEventListener('change',refresh);
  refresh();
})();
