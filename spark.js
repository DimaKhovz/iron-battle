/* СПАРК — один на все бои (02.01.2027, «чтобы он был более плавнее»).
   Снят из 3D сеткой ракурсов: 15 поворотов × 25 наклонов, оборот 72 кадра. Между соседними ракурсами картинка плавно перетекает,
   положение, наклон и покачивание считает телефон на каждом кадре. Куда лететь, решает сцена (fight.js, bot.js).
   Съёмка и упаковка: анимации/spark/сетка/ */
'use strict';
window.mkSpark=({floor,enemy,hammer,home,cue,busy=()=>false,spark=()=>{},flash=null})=>{
// floor() — линия воды/пола для отражения; enemy() и hammer() — точки на экране; home — где висит на плече
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=x=>{x=cl(x);return x*x*(3-2*x)},rnd=(a,b)=>a+Math.random()*(b-a),PI2=6.2832,now=()=>performance.now()/1000;
const NY=15,NP=25,ST=.04,Y0=-1.25,P0=-.40,z2=n=>String(n).padStart(2,'0'),nm=(y,p)=>'sp_'+z2(y)+'_'+z2(p),sharp=w=>ss((w-.22)/.56);
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
const dot=c=>mk(128,128,q=>{const r=q.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++)r.addColorStop(i/10,`rgba(${c},${(Math.exp(-i/10*4.2)-Math.exp(-4.2))/(1-Math.exp(-4.2))})`);q.fillStyle=r;q.fillRect(0,0,128,128)});
const OR=dot('255,150,60'),WH=dot('255,225,180'),BL=dot('72,140,255'),CY=dot('175,215,255');
const BEAM=mk(230,88,q=>{const d=q.createImageData(230,88);for(let y=0;y<88;y++)for(let x=0;x<230;x++){const r=4+x/230*36,v=Math.abs(y-44)/r,i=(y*230+x)*4;d.data[i]=255;d.data[i+1]=205;d.data[i+2]=135;d.data[i+3]=255*Math.pow(1-x/230,1.5)*Math.max(0,1-v*v)**1.5*Math.min(1,x/8)}q.putImageData(d,0,0)});
const halo=(q,im,x,y,r,a)=>{if(a<=.01)return;q.globalAlpha=Math.min(1,a);q.drawImage(im,x-r,y-r,2*r,2*r);q.globalAlpha=1};
const kick=(q,c)=>{const z=q/c;return z>0?z*z*Math.exp(2-2*z):0};
/* кадры лежат сжатыми, раскрываются по мере надобности; то, что на экране, не закрывается никогда */
const F=new Map(),OPEN=new Set(),Q=[];let I=null,LID=null,act=0,CUR=()=>[];
function pump(){while(act<3&&Q.length){const n=Q.shift(),f=F.get(n);f.q=0;if(f.b||f.w||f.bad>3)continue;f.w=1;act++;createImageBitmap(new Blob([f.d],{type:'image/avif'})).then(b=>{f.b=b;f.u=now();if(n==='lids')LID=b;else OPEN.add(n);if(OPEN.size>130)trim()},()=>{f.bad=(f.bad||0)+1}).finally(()=>{f.w=0;act--;pump()})}}
function trim(){const keep=new Set(CUR()),t=now();for(const n of[...OPEN].sort((a,b)=>F.get(a).u-F.get(b).u)){if(OPEN.size<=110)break;const f=F.get(n);if(keep.has(n)||t-f.u<.5)continue;f.b.close();f.b=null;OPEN.delete(n)}}
const ask=(n,first)=>{const f=F.get(n);if(!f||f.b||f.w||f.q)return;f.q=1;first?Q.unshift(n):Q.push(n);pump()},peek=n=>{const f=F.get(n);return f&&f.b?f:null},get=n=>{const f=F.get(n);if(!f)return null;f.u=now();if(!f.b){ask(n,1);return null}return f};
const bolt=(x0,y0,x1,y1,ro,n=5)=>{let p=[[x0,y0],[x1,y1]];for(let i=0;i<n;i++){const o=[p[0]];for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j],k=ro*rnd(-1,1)*1.3;o.push([(a[0]+b[0])/2-(b[1]-a[1])*k,(a[1]+b[1])/2+(b[0]-a[0])*k],b)}p=o}return p};
function line(q,p,w,a){q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)q.lineTo(p[i][0],p[i][1]);for(const[k,c,o]of[[9,'70,130,255',.10],[4,'110,175,255',.28],[1,'225,240,255',.95]]){q.strokeStyle=`rgba(${c},${Math.min(1,o*a)})`;q.lineWidth=w*k;q.stroke()}}
const S={x:0,y:0,X:0,Y:0,R:0,vx:0,vy:0,ax:0,yaw:-.98,pt:.04,roll:0,vr:0,E:[],lid:null,la:0,bl:0,bt:0,spin:0,tr:0,C:[],SC:{k:0,got:0,t:0,o:0},st:null,M:null,
  add(name,x,y,d){F.set(name,{x,y,d,b:null,u:0})},info(i){I=i},lids(l){I.lids=l;ask('lids')},
  // раскрыть спокойную позу до первого кадра
  async warm(){const L=[...F.keys()].filter(n=>/^sp_0[3-6]_1[1-4]$/.test(n));await Promise.all(L.map(async n=>{const f=F.get(n);if(f.b)return;f.w=1;try{f.b=await createImageBitmap(new Blob([f.d],{type:'image/avif'}));f.u=now();OPEN.add(n)}finally{f.w=0}}))},
  put(x,y){Object.assign(this,{x,y,X:x,Y:y,R:0,vx:0,vy:0,ax:0,yaw:-.98,pt:.04,roll:-.05,vr:0,E:[],lid:null,la:0,bl:now()+2,bt:0,spin:0,tr:0});Object.assign(this.SC,{k:0,got:0,t:0,o:0})},
  /* ПЕРВЫЙ ПОВТОР (Дима, 02.01.2027): Done стоит, вес ведёт Спарка. Вверх — подлетает к врагу, наверху снимает с него заряд, вниз — несёт заряд к молоту */
  scout(){const c=this.st&&this.st.cur;return!!(c&&c.first&&c.sure&&!c.skip&&!busy())},
  fly(){const SC=this.SC,st=this.st,M=this.M,c=st.cur,m=enemy(),h=hammer(),d=st.phase==='down',q=d?cl((c.posTop-M.pos)/Math.max(.05,c.amp||st.ref)):0,k=d?SC.k*(1-q):st.phase==='top'?1:1-Math.exp(-2.3*Math.max(0,(M.pos-c.p0)/st.ref)) /* свой путь игра ещё не знает: мягкая кривая, видно при любой амплитуде */;if(!d)SC.k=Math.max(SC.k,k);
    const a=d?[h[0]+40,h[1]-150]:home,b=[m[0]-118,m[1]-150],e=ss(k);if(!d&&k>.8&&!SC.got){SC.got=1;SC.t=now();this.zap(m[0],m[1],.7);cue('grab');this.ev('hit',.25)}
    return[mix(a[0],b[0],e),mix(a[1],b[1],e)-95*Math.sin(Math.PI*e),1,d?-.75:-.18,d?-.16:.10+.22*k]},
  zap(x,y,a){if(flash)flash(x,y,a);else this.fl={x,y,a,t:now()}},
  // заряд: у врага тянется к Спарку, потом едет с ним и уходит в молот. Рисуется в режиме сложения света
  carry(q){const SC=this.SC,st=this.st,t=now();if(this.fl){const e=this.fl,k=Math.exp(-(t-e.t)/.06);if(k<.02)this.fl=null;else halo(q,CY,e.x,e.y,150,e.a*k)}if(!SC.got)return;const u=t-SC.t,m=enemy(),h=hammer(),x=this.X,y=this.Y+22;
    if(this.scout()&&SC.got===1){if(u<.45&&Math.random()<.8)line(q,bolt(m[0],m[1],x,y+4,.16,5),1.5,1.7*(1-u/.45));halo(q,BL,x,y,70,.9);halo(q,CY,x,y,26,.9);if(Math.random()<.35)line(q,bolt(x,y,x+rnd(-46,46),y+rnd(-30,46),.22,4),1.1,1.3)}
    else if(SC.got===1&&!st.reps)SC.got=SC.k=0;else if(SC.got===1){SC.got=2;SC.t=t;this.zap(h[0],h[1],.9);spark(h[0],h[1]);cue('give')}
    if(SC.got===2){const z=t-SC.t;if(z<.3)line(q,bolt(x,y,h[0],h[1],.16,5),1.7,1.8*(1-z/.3));const a=st.reps<2?.55+.15*Math.sin(t*21):Math.max(0,.55-(SC.o+=.01));halo(q,BL,h[0],h[1],74,a);if(a>.3&&Math.random()<.10)line(q,bolt(h[0],h[1],h[0]+rnd(-44,44),h[1]+rnd(-44,44),.22,4),1.1,1.2)}},
  ev(k,a=1,dl=0){this.E.push({k,a,t:now()+dl});if(this.E.length>12)this.E.shift();if(k==='spin')for(let i=0;i<10;i++)ask('so_'+z2(i));if(k==='hit')this.vr+=2.2*a;if(k==='duck')this.vr+=.8*a},
  // K=[x, y, _, поворот, наклон] — куда лететь; w — насколько послушно
  move(K,w,t,dt,{shut=0,wide=0,hap=0,tilt=0}={}){
    const tx=K[0]+10*Math.sin(t*1.41)+4*Math.sin(t*3.27+1),ty=K[1]+10*Math.sin(t*2.49+.5)+3*Math.sin(t*5.1),yw=K[3]-.48;let pt=K[4]+.04,dx=0,dy=0,rl=tilt-.04*Math.sin(t*1.8),spin=0;
    const ax=w*w*(tx-this.x)-2*w*this.vx,ay=w*w*(ty-this.y)-2*w*this.vy;this.vx+=ax*dt;this.vy+=ay*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.ax+=(ax-this.ax)*(1-Math.exp(-dt*9));
    for(const e of this.E){const q=(t-e.t)*30,a=e.a;if(q<0)continue;
      if(e.k==='hit'){const k=kick(q,6);dx-=42*a*k;dy-=24*a*k;pt-=.26*a*k;wide+=Math.exp(-(((q-3)/9)**2))}
      if(e.k==='duck'){const k=kick(q,5);dx-=14*a*k;dy+=32*a*k;pt-=.1*a*k;shut+=.9*Math.exp(-(((q-1.5)/3.2)**2))}
      if(e.k==='break'){const k=kick(q,8);dx-=34*k;dy-=22*k;wide+=q>4&&q<32?1:0}
      if(e.k==='hop'){const k=kick(q,5);dx-=14*k;dy-=30*k;pt-=.3*k;wide+=q<12?1:0}
      if(e.k==='loop'&&q<30){const a2=PI2*ss(q/30);dx+=58*Math.sin(a2);dy-=52*(1-Math.cos(a2));rl+=.3*Math.sin(a2)}
      if(e.k==='spin'&&q<32){spin=PI2*ss(q/32);dy-=46*Math.sin(Math.PI*q/32)**2}
      if((e.k==='loop'||e.k==='spin')&&q<42)hap=1}
    this.E=this.E.filter(e=>t-e.t<1.6);
    this.vr+=(-60*this.roll-7*this.vr)*dt;this.roll+=this.vr*dt;
    this.pt+=(cl(pt+.00018*this.vx+.00005*this.ax,-.4,.56)-this.pt)*(1-Math.exp(-dt*12));this.yaw+=(cl(yw,Y0,Y0+ST*(NY-1))-this.yaw)*(1-Math.exp(-dt*6));
    this.X=this.x+dx;this.Y=this.y+dy;this.R=this.roll*.35+rl+cl(-.00006*this.vx,-.15,.15);this.spin=spin;this.cells();
    if(t>this.bl){this.bt=t;this.bl=t+rnd(1.8,4.2)}const b=t-(this.bt||0);let L=shut>.3?'x':wide>.3?'w':hap?'h':null;if(b<.16)L=b<.04||b>.12?'b':'x';
    if(L!==this.lid){if(!L){this.la-=dt*14;if(this.la<=0)this.lid=null}else{this.lid=L;this.la=L==='b'||b<.16?1:.35}}else if(L)this.la=Math.min(1,this.la+dt*14)},
  // четыре соседних ракурса и их доли. Пока густая сетка не докачалась, берём ближайший готовый
  cells(){const y=cl((this.yaw-Y0)/ST,0,NY-1),p=cl((this.pt-P0)/ST,0,NP-1),y0=Math.min(NY-2,y|0),p0=Math.min(NP-2,p|0),a=sharp(y-y0),b=sharp(p-p0),W=new Map();
    for(const[i,k,w]of[[y0,p0,(1-a)*(1-b)],[y0+1,p0,a*(1-b)],[y0,p0+1,(1-a)*b],[y0+1,p0+1,a*b]]){if(w<.015)continue;const c=this.ready(i,k);if(c)W.set(c,(W.get(c)||0)+w)}
    if(W.size)this.C=[...W].sort((a,b)=>b[1]-a[1]);
    if(!Q.length&&act<2)for(const[i,k]of[[0,-1],[0,2],[1,-1],[1,2],[-1,0],[2,0],[-1,1],[2,1]])ask(nm(y0+i,p0+k))},
  ready(y,p){if(get(nm(y,p)))return y*100+p;let best=null,bd=99;for(let r=1;r<=4&&!best;r++)for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++){if(Math.max(Math.abs(i),Math.abs(k))!==r)continue;const Y=y+i,P=p+k,d=i*i+k*k;if(Y<0||P<0||Y>=NY||P>=NP||d>=bd)continue;if(peek(nm(Y,P))){best=Y*100+P;bd=d}}return best},
  one(q,c,al){const y=c/100|0,p=c%100,f=peek(nm(y,p)),s=1/I.sps,[cx,cy]=I.sc;if(!f)return;f.u=now();q.save();q.globalAlpha*=al;q.rotate((this.pt-P0-ST*p)*.8);q.drawImage(f.b,f.x-cx,f.y-cy,f.b.width*s,f.b.height*s);
    if(LID&&this.lid&&this.la>0){const Y=2*Math.round(y/2),P=2*Math.round(p/2),e=I.lids['s'+this.lid+'_'+z2(Y)+'_'+z2(P)];if(e){const a=I.eye[y*NP+p],b=I.eye[Y*NP+P];q.globalAlpha*=this.la;q.drawImage(LID,e[0],e[1],e[2],e[3],e[4]-cx+a[0]-b[0],e[5]-cy+a[1]-b[1],e[2]*s,e[3]*s)}}q.restore()},
  draw(q,flip){if(!I)return;q.save();q.translate(this.X,flip?2*floor()-this.Y:this.Y);if(flip)q.scale(1,-1);q.rotate(this.R);let ok=false;
    if(this.spin>.06&&this.spin<6.22){const k=this.spin/PI2*72,i=Math.floor(k)%72,w=sharp(k%1),s=1/I.sps,[cx,cy]=I.sc,A=q.globalAlpha;for(let z=2;z<12;z++)ask('so_'+z2((i+z)%72));let a=get('so_'+z2(i)),b=get('so_'+z2((i+1)%72));for(let z=1;!a&&z<9;z++)a=peek('so_'+z2((i+72-z)%72))||peek('so_'+z2((i+z)%72));
      if(a){ok=true;for(const[f,o]of[[a,1],[b,w]])if(f&&o>.01){q.globalAlpha=A*o;q.drawImage(f.b,f.x-cx,f.y-cy,f.b.width*s,f.b.height*s)}}}
    if(!ok){let sum=0;for(const[c,w]of this.C){if(!peek(nm(c/100|0,c%100)))continue;sum+=w;this.one(q,c,w/sum)}}q.restore()},
  // глаз, лампа и луч: рисуются в режиме сложения света; aim — точка, куда смотрит луч
  glow(q,aim){if(!I||this.spin>.5&&this.spin<5.6||!this.C.length)return;const c=this.C[0][0],p=c%100,e=I.eye[(c/100|0)*NP+p],a=this.R+(this.pt-P0-ST*p)*.8,dx=e[0]-I.sc[0],dy=e[1]-I.sc[1],x=this.X+dx*Math.cos(a)-dy*Math.sin(a),y=this.Y+dx*Math.sin(a)+dy*Math.cos(a),o=this.lid==='x'?.25:1;
    halo(q,OR,x,y,30,.5*o);halo(q,WH,x+13,y+12,20,.45);const an=mix(Math.atan2(aim[1]-y,aim[0]-x),.25+this.pt,.35);q.save();q.translate(x+13,y+12);q.rotate(an);q.globalAlpha=.16;q.drawImage(BEAM,0,-44,230,88);q.restore()}};
CUR=()=>S.C.map(([c])=>nm(c/100|0,c%100));
return S};
