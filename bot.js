/* Бой на крыше с электриком (план.md, «битва на крыше»). Робот, обломки, Done и Спарк сняты из 3D отдельными слоями (bot0..3.bin).
   Done ведёт вес, робот бьёт сам, Спарка двигает телефон. Дождь, искры, разряды и мокрый пол рисует телефон. Правила боя — в index.html. */
'use strict';
window.Bot=(()=>{
const FL=/*FL*/{"bot0":["aa92fb0a",4824223],"bot1":["7706c034",3818464],"bot2":["07ffe6ba",4443205],"bot3":["f5544e40",4341644],"bot4":["f8cc8ae0",2438996]}/*FL*/;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=x=>{x=cl(x);return x*x*(3-2*x)},now=()=>performance.now()/1000,rnd=(a,b)=>a+Math.random()*(b-a),PI2=6.2832;
const cv=document.querySelector('#bot'),g=cv.getContext('2d',{alpha:false}),VW=1080,HZ=1023.7,FR=112.8,SH=61,SWK=.78;
let D=null,X=null,M=null,st=null,sc=1,ox=0,oy=0,fps=60,ok={},SEQ={},T0=0,TS=1,slowT=0,shk=[],Z=1,PAN=0;
const prog=()=>st&&st.cur?(M.pos-st.cur.p0)/st.ref:0;
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);sc=cv.width/VW;ox=0;oy=cv.height*.52-985*sc}
addEventListener('resize',size);
/* ---------- КАДРЫ: лежат сжатыми, раскрываются заранее ----------
   1) сначала раскрываем то, что нужно на экране сейчас, потом ближайшее будущее, в паузах — основные движения этого этапа (RES);
   2) просьбы, которые уже не нужны, выбрасываем, очередь не копится;
   3) кадр, который на экране, не закрывается никогда: иначе герой пропадал (Дима, 02.01.2027) */
const F=new Map(),OPEN=new Map(),WQ=new Map(),GB=navigator.deviceMemory||4,MEM=GB>=4?120e6:85e6,PF={n:0,late:0,none:0,sub:0,long:0,worst:0,dec:0,decMs:0,decMax:0};
let busy=0,tick=0,tm=0,mem=0,RES=[],resKey='';
function dec(n){const f=F.get(n),t=performance.now();f.w=1;busy++;createImageBitmap(new Blob([f.d],{type:'image/avif'})).then(b=>{f.b=b;f.u=tm;if(!f.pin){OPEN.set(n,f);mem+=b.width*b.height*4}const d=performance.now()-t;PF.dec++;PF.decMs+=d;PF.decMax=Math.max(PF.decMax,d)},()=>{f.bad=(f.bad||0)+1}).finally(()=>{f.w=0;busy--;pump()})}
const held=f=>f===hero.lf||f===hero.last||f===hero.prev||f===bot.lf||f===bot.prv||PZ.some(p=>p.f===f);
function shut(){const L=[...OPEN].filter(([,f])=>tm-f.u>.5&&!held(f)).sort((a,b)=>(a[1].r>=0)-(b[1].r>=0)||(a[1].r>=0?b[1].r-a[1].r:a[1].u-b[1].u));for(const[n,f]of L){if(mem<=MEM)break;mem-=f.b.width*f.b.height*4;f.b.close&&f.b.close();f.b=null;OPEN.delete(n)}}
function pump(){while(busy<5){let b=null,bp=9;for(const[n,q]of WQ){if(tm-q.t>.12){WQ.delete(n);continue}if(q.p<bp){b=n;bp=q.p}}
    if(b){if(bp>1&&busy>3)break;WQ.delete(b);dec(b);continue}
    if(busy>2||mem>MEM*.85)break;const n=RES.find(n=>{const f=F.get(n);return f&&!f.b&&!f.w&&!(f.bad>3)});if(!n)break;dec(n)}
  if(mem>MEM)shut()}
const want=(n,p=2)=>{const f=F.get(n);if(!f)return;if(f.b){f.u=tm;return}if(f.w||f.bad>3)return;const q=WQ.get(n);if(!q||q.t<tm||p<q.p)WQ.set(n,{t:tm,p})},bm=n=>{const f=F.get(n);if(!f)return null;if(!f.b)want(n,0);else f.u=tm;return f.b?f:null};
// нужный кадр ещё не раскрыт — берём ближайший по движению, который готов (не дальше d кадров списка)
const show=(L,i,d=14)=>{const f=bm(L[i].n);if(f)return f;for(let j=1;j<=d;j++)for(const k of[i-j,i+j]){const g=L[k]&&F.get(L[k].n);if(g&&g.b){g.u=tm;return g}}return null};
// основные движения этапа: сперва редкие кадры всех движений, потом остальные, пока хватает памяти
function plan(){const s=bot.stage(),fin=st.plan-st.reps<=2,key=[s,fin,Object.keys(ok).length,!!SEQ.S].join();if(key===resKey)return;resKey=key;const o=new Set(),add=(q,k,a=0)=>{const L=SEQ[q];if(L)for(let i=a;i<L.length;i+=k)o.add(L[i].n)},h=['a0','c1','a2'][s],nx=['a1','c2'][s],p='p'+s,pk=SEQ[p]&&SEQ[p].length>60?2:1;
  add('u',3);add('s0',3);add('i'+s,2);add(p,3*pk);add(h,3);if(fin)add('f',SEQ.f&&SEQ.f.length>99?8:2);if(nx)add(nx,4);add('l'+s,3);add('r'+s,3);if(SEQ.S)add('S',5);add('b'+s,5);
  add('u',1);add('i'+s,1);add(p,pk);add(h,1);add('s0',1);add('l'+s,1);add('r'+s,1);if(fin)add('f',SEQ.f&&SEQ.f.length>99?2:1);if(nx)add(nx,1);
  for(const n of RES){const f=F.get(n);if(f)f.r=-1}RES=[...o];RES.forEach((n,i)=>{const f=F.get(n);if(f)f.r=i})}
const put=(q,f,dx=0,dy=0)=>q.drawImage(f.b,f.x+dx,f.y+dy);
const near=(L,t,k='t')=>{let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m][k]<=t?a=m:b=m}return Math.abs(L[a][k]-t)<=Math.abs(L[b][k]-t)?a:b};
/* ---------- DONE: стоит, пока датчик стоит. Молот идёт в такт с весом ---------- */
let SW=null,GX=0,GY=0;
function swing(q){if(!SW){const u=D.ufull.filter(m=>m.f>=57&&m.f<=113);let s=0;SW=u.map((m,i)=>{if(i)s+=Math.hypot(m.h[0]-u[i-1].h[0],m.h[1]-u[i-1].h[1])+1.5*(m.f-u[i-1].f);return[s,m.f]});SW.forEach(x=>x[0]/=s)}
  let i=1;while(i<SW.length-1&&SW[i][0]<q)i++;const a=SW[i-1],b=SW[i];return mix(a[1],b[1],cl((q-a[0])/(b[0]-a[0]||1)))}
const uL=()=>ok.b4?D.ufull:SEQ.u;
const hero={s:0,stop:0,f:262,mode:'rest',drop:0,kick:0,ang:0,av:0,prev:null,fade:0,
  reset(){Object.assign(this,{s:0,stop:0,pend:null,f:262,mode:'rest',drop:0,kick:0,ang:0,av:0,hurtT:0,low:0,back:false,fade:0,prev:null,last:null})},
  list(){if(this.s)return SEQ.S;if(this.f<172)return uL();const lv=Math.round(cl(this.drop)*2);return SEQ['s'+lv*2]||SEQ.s0},
  meta(){const L=this.list();return L[near(L,this.f,'f')]},
  cross(){this.prev=this.last;this.fade=1},
  go(m,weak){if(m==='warm')return; // первый повтор ведёт Спарк, Done стоит и следит
    if(m==='sup'){if(!SEQ.S)return this.go('up');this.cross();this.s=1;this.f=8;this.pend=null;this.mode='up';return}
    if(this.s){if(m==='rel'){this.weak=!!weak;this.rate=Math.max(30,(SH-this.f)/.34);this.mode='rel';return}
      if(m==='ret'||m==='rest'){if(this.mode==='up'){this.cross();this.s=0;this.f=262;this.mode='rest'}else this.pend=m;return}
      this.cross();this.s=0}
    if(m==='up'||m==='warm'){this.cross();this.f=57}
    if(this.mode==='warm'&&(m==='rest'||m==='ret')){this.cross();this.f=262;this.mode='rest';return}
    if(m==='rel')this.weak=!!weak,this.rate=Math.max(weak?10:12,(FR-Math.min(this.f,111.8))/(weak?.36:.2));
    if(m==='ret'&&this.f<112&&this.mode!=='rel')this.back=true;else if(m==='ret')this.back=false;
    if(m==='rest'&&this.f<112&&!this.back&&this.mode!=='rel'){this.cross();this.f=262}
    if(this.mode==='rel'&&(m==='ret'||m==='rest')){this.pend=m;return}this.mode=m},
  left(){return this.mode==='rel'?Math.max(0,((this.s?SH:FR)-this.f)/this.rate):null}, // через сколько секунд молот коснётся робота
  moveS(dt){
    if(this.mode==='up'){const T=mix(8,46,cl((prog()-.22)/.63));this.f+=cl((T-this.f)*(1-Math.exp(-dt*18)),0,95*dt)}
    else if(this.stop>0)this.stop-=dt;
    else if(this.mode==='rel'){const b=this.f;this.f+=this.rate*dt;if(b<SH&&this.f>=SH){this.f=SH;this.stop=.05;this.mode='hold';impact(this.weak)}}
    else if(this.mode==='hold'){this.f+=dt*(this.f<72?34:st.over?16:45);if(this.f>=84&&(this.pend||st.over)){this.f=85;this.mode='back'}else this.f=Math.min(84,this.f)}
    else{const o=st.over;this.f+=dt*(o?30:95);if(o){this.f=Math.min(135,this.f);return}
      if(this.pend==='ret'&&this.f>=105){this.cross();this.s=0;this.pend=null;this.f=172;this.mode='ret'}else if(this.f>=135){this.cross();this.s=0;this.pend=null;this.f=262;this.mode='rest'}}},
  step(dt,t){
    if(this.s)this.moveS(dt);else{
    if(this.mode==='up'){const p=prog();const T=st.cur&&st.cur.cand?57+6*cl(p/.22):swing(SWK*cl((p+Math.max(0,M.v)/st.ref*.05)/X.rel));this.f+=(T-this.f)*(1-Math.exp(-dt*22))}
    if(this.mode==='rel'){const b=this.f;this.f+=this.rate*dt;if(b<FR&&this.f>=FR)impact(this.weak);if(this.f>=113){this.f=113;this.mode='hold';if(this.pend){this.mode=this.pend;this.pend=null}}}
    else if(this.mode==='hold'){this.f=Math.min(121,this.f+dt*20);if(st.over&&bot.t>628)this.mode='rest'} // победил — возвращается в стойку
    else if(this.mode==='ret'){if(this.back){this.f-=dt*70;if(this.f<=57){this.f=262;this.back=false;this.mode='rest'}}else if(this.f<172)this.f+=dt*(st.cur&&st.cur.broke?330:62+70*this.drop); // вес брошен — решётка уходит сразу
      else if(st.cur&&st.phase==='down'){const c=st.cur,q=cl((c.posTop-M.pos)/Math.max(.05,c.amp||st.ref));this.f=Math.max(this.f,Math.min(this.f+dt*110,172+90*q))}else this.mode='rest'}
    else if(this.mode==='rest'){if(this.f>=112&&this.f<262)this.f=Math.min(this.drop>.5?244:262,this.f+dt*(this.f<172?130:this.drop>.5?150:70))}}
    let tg=0;if(st.phase==='down'&&st.cur)tg=st.cur.broke?1:cl((-M.v/Math.max(.1,st.cur.amp||st.ref)-1.7)/1.2)*.6;if(tg>.8)this.low=t;if((this.low&&t-this.low<.55&&this.mode!=='up'&&this.mode!=='rel')||(this.hurtT&&t-this.hurtT<.6))tg=1;this.drop+=(tg-this.drop)*(1-Math.exp(-dt*(tg>this.drop?11:3.2)));
    if(this.kick){this.av-=.5*this.kick;this.kick=0}this.av+=(-150*this.ang-13*this.av)*dt;this.ang+=this.av*dt;this.fade=Math.max(0,this.fade-dt*9)},
  draw(q,flip){const L=this.list(),i=near(L,this.f,'f'),m=L[i];let f=show(L,i);for(const k of this.mode==='rel'?[1,2,3,4]:[1,2,-1]){const e=L[i+k];if(e)want(e.n,1)}
    if(this.mode==='hold'||this.mode==='ret'||this.mode==='rel')for(const k of[6,9,12]){const e=L[i+k];if(e)want(e.n)}
    if(this.f>160&&!this.s){const u=uL();want(u[0].n);want(u[1].n)}
    if(!f||!f.b)f=this.lf;if(!f||!f.b){if(!flip)PF.none++;return}f.u=tm;if(!flip){if(F.get(m.n)!==f)PF.sub++;this.lf=f;this.last=f}
    q.save();q.translate(GX,GY);if(flip)q.scale(1,-1);q.rotate(this.ang);q.translate(-GX,-GY);const p=this.fade>0&&this.prev&&this.prev.b&&this.prev!==f;if(p)put(q,this.prev);if(p)q.globalAlpha*=1-this.fade;put(q,f);q.restore()}};
/* ---------- РОБОТ ----------
   i покачивается, p серия по решётке (Л на 28, П на 48, круг 28..66), l/r выход из серии, b удар сквозь опущенную решётку (12),
   a/c отлёт от молота (касание на 10), f последний повтор: молния 548, молот 607.5, колено, гаснет */
const SEQK={a:['a0','a1','a2'],c:['a0','c1','a2']};
const bot={k:'i',s:0,t:0,key:'i0',n:0,fd:0,
  reset(){Object.assign(this,{k:'i',s:0,t:0,key:'i0',rate:1,fd:0,prv:null,nextRam:0,vs:0,alt:0,bye:0,cg:.12,weak:0,lit:0})},
  stage(){return this.vs}, // повреждения появляются только от удара молота, даже если картинки докачались посреди паузы
  grow(){const s=st.stage,v=this.vs;return v<1&&s>0&&ok.b1?1:v===1&&s>1&&ok.b2?2:v},
  has(k){return!!SEQ[k]},
  go(k,key,t=0,v=12){if(!this.has(key))return false;this.prv=this.lf;this.fd=1;this.fv=v;this.k=k;this.key=key;this.t=t;this.rate=1;return true},
  idle(v=9){this.s=this.stage();while(this.s&&!this.has('i'+this.s))this.s--;this.go('i','i'+this.s,0,v)},
  // удар молота начался: робот уходит в отлёт заранее, чтобы касание пришлось ровно на кадр 10
  brace(){this.s=this.stage();this.alt^=1;const key=this.s===1?'c1':this.s===2?'a2':'a0';this.go('h',key,2,10)},
  hit(pw){const from=this.vs,s=this.vs=pw<.5?from:this.grow(),key=s>from?(from?'c2':'a1'):this.s===1?'c1':this.s===2?'a2':'a0';const was=this.key;if(this.has(key)&&key!==was){this.key=key;this.prv=null;this.fd=0}this.k='h';this.t=Math.max(10,this.t);this.s=s;this.weak=pw<.5;return s>from?from:-1},
  fall(){if(this.k==='f'){this.t=607.5;this.lit=2}else if(!this.go('f','f',607.5,30)){this.hit(1);return false}this.lit=2;return true},
  strike(){const k='b'+this.stage();this.hitDone=0;this.s=this.stage();if(!this.go('b',k,2,16)){this.go('p','p'+this.s,12,14);this.brk=1}this.rate=1.05},
  last(){return !st.over&&!!st.cur&&!st.cur.first&&st.cur.fin&&!st.cur.attacked&&(hero.mode==='up'||hero.mode==='rel')},
  step(dt){this.fd=Math.max(0,this.fd-dt*this.fv);const t0=this.t,down=st.phase==='down'&&st.cur&&!st.over,rel=hero.left();
    if(this.k!=='f'&&this.has('f')&&this.last()&&(hero.s||prog()>.25)){this.go('f','f',this.vs>1?540:546.5,this.vs>1?8:20);this.lit=1}
    
    if(this.k!=='f'){if(rel!=null&&this.k!=='h')this.brace();if(rel!=null&&this.k==='h'&&this.t<10){this.t=Math.max(this.t,cl(10-rel*30,0,9.9));return this.after(t0)}}
    const q=this.k==='f'?this.t<607.5?1:this.t<616?.3:this.t<622?.55:1:1;this.t+=dt*30*this.rate*q*(this.k==='f'?1:TS)*(down&&this.k==='h'&&this.t>20?1.9:down&&this.k==='p'&&this.t<28?1.35:1);
    if(this.k==='i'){this.t%=72;if(this.s!==this.stage())this.idle(5);if(down&&st.cur.attacked&&!st.cur.hurt&&this.nextRam){this.s=this.stage();this.go('p','p'+this.s,3,9)}}
    else if(this.k==='p'){const r=[1,.95,.86][this.s];this.rate=down?r:1.55;
      const hit=(a,s)=>t0<a&&this.t>=a&&(this.contact(s),true),out=(key,s)=>{if(!down||st.cur.hurt){this.go('o',key+this.s,1,30);return true}};
      if(hit(28,0)){if(this.brk){this.brk=0;this.idle(6);return}out('l')}else if(hit(48,1))out('r');else if(this.t>=66){this.contact(0);if(!out('l')){this.t-=38;const s=this.stage();if(s!==this.s){this.s=s;this.key='p'+s}}}}
    else if(this.k==='b'){if(!this.hitDone&&this.t>=12){this.hitDone=1;const h=this.m().h;for(let i=0;i<9;i++)ARC.push({p:bolt(h[0],h[1],GX+rnd(-45,45),GY-rnd(40,420),.16,5),w:1.6,a:1.7,t:.05+i*.03});spark(h[0],h[1],40,-1,1);zap(h[0],h[1],.5);contact(true)}}
    else if(this.k==='f'){if(!st.over){if(rel!=null)this.t=Math.max(Math.min(this.t,607.4),607.4-rel*30);else if(this.t>600){this.t=574;this.prv=this.lf;this.fd=1;this.fv=4}if(rel==null&&hero.mode!=='up')this.idle(8)}this.t=Math.min(838,this.t);
      for(const[a,f]of[[548,()=>{X.cue('climb_thunder',0,1.1);X.cue('bot_charge')}],[612,()=>X.cue('climb_thunder',0,.9)],[650,()=>X.cue('enemy_exhausted',0,.8)],[735,()=>X.cue('bot_off')],[640,()=>X.cue('bot_idle')],[668,()=>X.cue('bot_idle')],[720,()=>X.cue('bot_idle')],[788,()=>{X.cue('bot_idle');spk.ev('hop')}]])if(t0<a&&this.t>=a)f()}
    if(this.k==='h'&&this.weak&&this.t>18||(this.k!=='i'&&this.k!=='p'&&this.k!=='f'&&this.t>=this.L()[this.L().length-1].t))this.idle(this.weak?6:12);
    this.after(t0)},
  after(){},
  // кулак в решётку. Считаем только левый: выносливость врага тратится в том же темпе, что и в уличном бою
  contact(s){const h=this.m().h,x=h[s*2],y=h[s*2+1],G=hero.meta().g;if(st.cur&&st.cur.broke||this.brk){contact(true);return}spark(x,y,26,-.6,0);spark(x,y,22,-.3,1);zap(x,y,1);grid=[now(),G[0],G[1],x,y,s];spk.ev('duck');contact(false,s===1)},
  L(){return SEQ[this.key]},m(){const L=this.L();return L[near(L,this.t)]},
  frm(){const L=this.L();let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m].t<=this.t?a=m:b=m}if(L[b].t<=this.t)a=b;let j=a+1<L.length?a+1:this.k==='i'?0:a;const e=j===a?1:(j?L[j].t:72)-L[a].t,w=j===a?0:cl((this.t-L[a].t)/e);return[L[a],L[j],w,e]},
  ahead(){const L=this.L(),i=near(L,this.t),n=this.k==='i'?3:7;for(let k=1;k<=n;k++){let e=L[i+k];if(!e&&this.k==='i')e=L[(i+k)%L.length];if(!e&&this.k==='p')e=L[near(L,28)+i+k-L.length];if(e)want(e.n)}
    const s=this.stage(),pre=(k,a,b)=>{const q=SEQ[k];if(q)for(let i=a;i<b;i++)if(q[i])want(q[i].n)};
    if(this.k==='i'){if(hero.mode==='up')pre(s===1?'c1':s===2?'a2':'a0',2,8);else pre('p'+s,0,4)}
    if(this.k==='h'&&this.t<10){const n=st.stage===0?'a1':st.stage===1?'c2':0;if(n)pre(n,9,15)}
    if(this.k==='p'&&!(st.phase==='down')){pre('l'+s,0,3);pre('r'+s,0,3)}if(st.phase==='down'&&M.v<-.5*st.ref)pre('b'+s,1,6);
    if(st.reps+1>=st.plan&&hero.mode==='up'&&this.k!=='f')pre('f',1,6);if(this.k==='f'&&this.t<607)pre('f',near(SEQ.f,606.5),near(SEQ.f,606.5)+8)},
  draw(q,flip){const[a,b,w,e]=this.frm();const L=this.L(),x=F.get(a.n),ex=x&&x.b;let f=show(L,L.indexOf(a)),h=ex&&b!==a&&w>.02&&(e>1.1||this.k==='i')?bm(b.n):null;if(b!==a)want(b.n,1);if(!h&&w>.5&&b!==a){const c=bm(b.n);if(c)f=c}if(!f||!f.b)f=this.lf;if(!f||!f.b){if(!flip)PF.none++;return}f.u=tm;if(!flip){if(!ex)PF.sub++;this.lf=f}
    const y=this.gy();q.save();if(flip){q.translate(0,2*y);q.scale(1,-1)}const A=q.globalAlpha;put(q,f);if(h&&h.b){q.globalAlpha=A*w;put(q,h)}if(this.fd>0&&this.prv&&this.prv.b&&this.prv!==f){q.globalAlpha=A*this.fd;put(q,this.prv)}q.restore()},
  gy(){const f=this.m().f;return f[2]<=f[5]?f[1]:f[4]}};
/* ---------- ОБЛОМКИ: сняты с настоящим разлётом, остаются лежать до конца боя ---------- */
const PZ=[];
function breakOff(k){if(!SEQ['z'+k]||PZ.some(p=>p.k===k))return;PZ.push({k,t:0,L:SEQ['z'+k]});X.cue('bot_break',0,1)}
function pieces(q,top,dt,flip){for(const p of PZ){const L=p.L,end=p.t>=61;if(!flip&&top)p.t+=dt*30*(bot.k==='f'&&bot.t<622?.35:TS);if(top===end)continue;const i=end?L.length-1:near(L,p.t),f=show(L,i,20)||p.f;for(let j=1;j<5;j++)if(L[i+j])want(L[i+j].n);want(L[L.length-1].n);if(f&&f.b){p.f=f;put(q,f)}}}
/* ---------- СПАРК: картинок мало, плавность даёт движение слоя ---------- */
const YN=8,PN=13,KP=[[-20,370,990,1,-.5,0],[3,365,980,1,-.5,0],[20,262,770,1,-.7,-.05],[40,196,612,1,-.55,.05],[60,205,636,1,-.5,.1]],
KF=[[607,215,650,1,-.35,.16],[618,175,628,1,-.5,.05],[648,190,620,1,-.5,.1],[676,330,580,1,-.3,.22],[706,490,610,1,-.28,.34],[744,530,655,1.02,-.25,.42],[776,505,640,1.02,-.4,.38],[790,500,645,1.02,-.3,.4],[806,330,590,1,-.55,.05],[826,205,618,1,-.72,.14],[870,200,622,1,-.72,.12]];
const path=(K,t)=>{let i=0;while(i<K.length-2&&K[i+1][0]<t)i++;const a=K[i],b=K[i+1],k=ss((t-a[0])/(b[0]-a[0]));return[1,2,3,4,5].map(c=>mix(a[c],b[c],k))};
// ПЕРВЫЙ ПОВТОР (Дима, 02.01.2027): Done стоит, вес ведёт Спарка. Вверх — подлетает к роботу, наверху снимает заряд с катушки, вниз — несёт его к молоту
const SC={k:0,got:0,t:0};
const scout=()=>!!(st.cur&&st.cur.first&&st.cur.sure&&!st.cur.skip&&bot.k!=='f');
const spk={x:370,y:990,vx:0,vy:0,yaw:-.98,pt:.1,roll:0,vr:0,E:[],lid:null,la:0,yi:3,pi:6,
  reset(){Object.assign(this,{x:370,y:990,vx:0,vy:0,s:1,yaw:-.98,pt:.04,roll:-.05,vr:0,E:[],lid:null,la:0,yi:3,pi:6,po:null,pf:0,bl:now()+2,ax:0,ay:0,tr:0})},
  fly(){const c=st.cur,m=bot.m().c,d=st.phase==='down',q=d?cl((c.posTop-M.pos)/Math.max(.05,c.amp||st.ref)):0,k=d?SC.k*(1-q):st.phase==='top'?1:1-Math.exp(-2.3*Math.max(0,prog())) /* свой путь игра ещё не знает: мягкая кривая, видно при любой амплитуде */,h=hero.meta().h;if(!d)SC.k=Math.max(SC.k,k);
    const a=d?[h[0]+40,h[1]-150]:[196,614],b=[m[0]-118,m[1]-150],e=ss(k);if(!d&&k>.8&&!SC.got){SC.got=1;SC.t=tm;zap(m[0],m[1],.7);X.cue('bot_charge');this.ev('hit',.25)}
    return[mix(a[0],b[0],e),mix(a[1],b[1],e)-95*Math.sin(Math.PI*e),1,d?-.75:-.18,d?-.16:.10+.22*k]},
  // заряд: у катушки тянется к Спарку, потом едет с ним и уходит в молот
  carry(q){if(!SC.got)return;const u=tm-SC.t,m=bot.m().c,h=hero.meta().h;if(scout()&&SC.got===1){if(u<.45&&Math.random()<.8)line(q,bolt(m[0],m[1],this.X,this.Y+26,.16,5),1.5,1.7*(1-u/.45));halo(q,this.X,this.Y+22,70,'b',.9);halo(q,this.X,this.Y+22,26,'c',.9);if(Math.random()<.35)line(q,bolt(this.X,this.Y+22,this.X+rnd(-46,46),this.Y+22+rnd(-30,46),.22,4),1.1,1.3)}
    else if(SC.got===1&&!st.reps)SC.got=SC.k=0;else if(SC.got===1){SC.got=2;SC.t=tm;zap(h[0],h[1],.9);spark(h[0],h[1],26,0,1,.8);X.cue('bot_zap')}
    if(SC.got===2){const z=tm-SC.t;if(z<.3)line(q,bolt(this.X,this.Y+22,h[0],h[1],.16,5),1.7,1.8*(1-z/.3));const a=st.reps<2?.55+.15*Math.sin(tm*21):Math.max(0,.55-(SC.o=(SC.o||0)+.01));halo(q,h[0],h[1],74,'b',a);if(a>.3&&Math.random()<.10)line(q,bolt(h[0],h[1],h[0]+rnd(-44,44),h[1]+rnd(-44,44),.22,4),1.1,1.2)}},
  ev(k,a=1){this.E.push({k,a,t:now()});if(this.E.length>12)this.E.shift();if(k==='hit')this.vr+=2.2*a;if(k==='duck')this.vr+=.8*a},
  step(dt,t){const u=t-T0;let K;
    if(bot.k==='f'&&bot.t>=607.4)K=path(KF,bot.t);else if(scout())K=this.fly();else if(u<2.7)K=path(KP,-20+(u-.1)*30);
    else if(bot.k==='f')K=bot.t>593?[215,650,1,-.35,.16]:bot.t>545?[138,732,1,-.45,0]:[195,630,1,-.4,-.1];
    else if(st.phase==='down'&&st.cur&&!st.cur.first||bot.k==='p')K=[170,706,1,-.45,.08];
    else if(hero.mode==='up'||hero.mode==='rel'){const p=cl(prog());K=[mix(205,266,p),mix(628,645,p),1,-.35,.05+.13*p]}
    else if(hero.mode==='hold')K=[205,625,1,-.5,.05];else K=[196+14*Math.sin(t*.37),614+10*Math.sin(t*.29+1),1,-.58+.1*Math.sin(t*.43),.06];
    let tx=K[0]+10*Math.sin(t*1.41)+4*Math.sin(t*3.27+1),ty=K[1]+10*Math.sin(t*2.49+.5)+3*Math.sin(t*5.1),yw=K[3]-.48,pt=K[4]+.04,dx=0,dy=0,rl=-.04*Math.sin(t*1.8),spin=0,wide=0,hap=0,shut=0;
    const w=bot.k==='f'&&bot.t>607?6.5:scout()?15:u<2.7?9:5.2,ax=w*w*(tx-this.x)-2*w*this.vx,ay=w*w*(ty-this.y)-2*w*this.vy;this.vx+=ax*dt;this.vy+=ay*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.ax+=(ax-this.ax)*(1-Math.exp(-dt*9));
    const kick=(q,c)=>{const z=q/c;return z>0?z*z*Math.exp(2-2*z):0};
    for(const e of this.E){const q=(t-e.t)*30,a=e.a;
      if(e.k==='hit'){const k=kick(q,6);dx-=42*a*k;dy-=24*a*k;pt-=.26*a*k;wide+=Math.exp(-(((q-3)/9)**2))}
      if(e.k==='duck'){const k=kick(q,5);dx-=14*a*k;dy+=32*a*k;pt-=.1*a*k;shut+=.9*Math.exp(-(((q-1.5)/3.2)**2))}
      if(e.k==='break'){const k=kick(q,8);dx-=34*k;dy-=22*k;wide+=q>4&&q<32?1:0}
      if(e.k==='hop'){const k=kick(q,5);dx-=14*k;dy-=30*k;pt-=.3*k;wide+=q<12?1:0}
      if(e.k==='loop'&&q<30){const a2=PI2*ss(q/30);dx+=58*Math.sin(a2);dy-=52*(1-Math.cos(a2));rl+=.3*Math.sin(a2)}
      if(e.k==='spin'&&q<32){spin=PI2*ss(q/32);dy-=46*Math.sin(Math.PI*q/32)**2}
      if((e.k==='loop'||e.k==='spin')&&q<42)hap=1}
    this.E=this.E.filter(e=>t-e.t<1.6);if(bot.k==='f'){const T=bot.t;if(T>=548&&T<572)shut=1;if(T>535&&T<548)wide=1;if(T>786&&T<802)wide=1;if(T>818)hap=1;if(T>742&&T<775)rl+=.14*ss((T-742)/12)*(1-ss((T-766)/9))}
    this.vr+=(-60*this.roll-7*this.vr)*dt;this.roll+=this.vr*dt;
    this.pt+=(cl(pt+.00018*this.vx+.00005*this.ax,-.4,.56)-this.pt)*(1-Math.exp(-dt*12));this.yaw+=(yw-this.yaw)*(1-Math.exp(-dt*6));
    this.X=this.x+dx;this.Y=this.y+dy;this.R=this.roll*.35+rl+cl(-.00006*this.vx,-.15,.15);this.spin=spin;
    const yi=cl(Math.round((this.yaw+1.25)/.08),0,YN-1),pi=cl(Math.round((this.pt+.4)/.08),0,PN-1);
    if(Math.abs(this.yaw+1.25-.08*this.yi)>.065&&yi!==this.yi||Math.abs(this.pt+.4-.08*this.pi)>.06&&pi!==this.pi){if(this.pf<=.3&&bm('sp_'+yi+'_'+String(pi).padStart(2,'0'))){this.po=[this.yi,this.pi];this.pf=1;this.yi=yi;this.pi=pi}}
    this.pf=Math.max(0,this.pf-dt*11);
    if(t>this.bl){this.bt=t;this.bl=t+rnd(1.8,4.2)}const b=t-(this.bt||0);let L=shut>.3?'x':wide>.3?'w':hap?'h':null;if(b<.16)L=b<.04||b>.12?'b':'x';
    if(L!==this.lid){if(!L){this.la-=dt*14;if(this.la<=0)this.lid=null}else{this.lid=L;this.la=L==='b'||b<.16?1:.35}}else if(L)this.la=Math.min(1,this.la+dt*14)},
  one(q,y,p,al){const n=y+'_'+String(p).padStart(2,'0'),f=bm('sp_'+n);if(!f)return false;const s=1/D.sps,[cx,cy]=D.sc;q.save();q.globalAlpha*=al;q.rotate((this.pt+.4-.08*p)*.8);q.drawImage(f.b,f.x-cx,f.y-cy,f.b.width*s,f.b.height*s);
    if(this.lid&&this.la>0){const e=bm('s'+this.lid+'_'+n);if(e){q.globalAlpha*=this.la;q.drawImage(e.b,e.x-cx,e.y-cy,e.b.width*s,e.b.height*s)}}q.restore();return true},
  draw(q,flip){q.save();q.translate(this.X,flip?2*(GY+14)-this.Y:this.Y);if(flip)q.scale(1,-1);q.rotate(this.R);
    if(this.spin>.12&&this.spin<6.16&&F.has('so_00')){const k=this.spin/PI2*24,i=Math.floor(k)%24,j=(i+1)%24,w=k%1,s=1/D.sps,[cx,cy]=D.sc;for(const[z,o]of[[i,1],[j,w]]){const f=bm('so_'+String(z).padStart(2,'0'));if(f){q.globalAlpha=o;q.drawImage(f.b,f.x-cx,f.y-cy,f.b.width*s,f.b.height*s)}}}
    else{if(this.pf>0&&this.po)this.one(q,this.po[0],this.po[1],1);this.one(q,this.yi,this.pi,this.pf>0&&this.po?1-this.pf:1)}q.restore()},
  glow(q,t){if(this.spin>.5&&this.spin<5.6)return;const e=D.eye['sp_'+this.yi+'_'+String(this.pi).padStart(2,'0')],a=this.R+(this.pt+.4-.08*this.pi)*.8,dx=e[0]-D.sc[0],dy=e[1]-D.sc[1],x=this.X+dx*Math.cos(a)-dy*Math.sin(a),y=this.Y+dx*Math.sin(a)+dy*Math.cos(a),shut=this.lid==='x'?.25:1;
    halo(q,x,y,30,'o',.5*shut);halo(q,x+13,y+12,20,'w',.45);
    const c=bot.m().c,an=mix(Math.atan2(c[1]-y,c[0]-x),.25+this.pt,.35),L=230;q.save();q.translate(x+13,y+12);q.rotate(an);q.globalAlpha=.16;q.drawImage(BEAM,0,-44,L,88);q.restore()}};
/* ---------- СВЕТ ---------- */
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
const HL={};for(const[k,c]of[['b','72,140,255'],['o','255,150,60'],['w','255,225,180'],['c','175,215,255']])HL[k]=mk(128,128,q=>{const r=q.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++)r.addColorStop(i/10,`rgba(${c},${(Math.exp(-i/10*4.2)-Math.exp(-4.2))/(1-Math.exp(-4.2))})`);q.fillStyle=r;q.fillRect(0,0,128,128)});
const BEAM=mk(230,88,q=>{const d=q.createImageData(230,88);for(let y=0;y<88;y++)for(let x=0;x<230;x++){const r=4+x/230*36,v=Math.abs(y-44)/r,i=(y*230+x)*4;d.data[i]=255;d.data[i+1]=205;d.data[i+2]=135;d.data[i+3]=255*Math.pow(1-x/230,1.5)*Math.max(0,1-v*v)**1.5*Math.min(1,x/8)}q.putImageData(d,0,0)});
function halo(q,x,y,r,k,a){if(a<=.01)return;q.globalAlpha=Math.min(1,a);q.drawImage(HL[k],x-r,y-r,2*r,2*r);if(a>1){q.globalAlpha=Math.min(1,a-1);q.drawImage(HL[k],x-r,y-r,2*r,2*r)}q.globalAlpha=1}
const LIT=[];const zap=(x,y,a)=>LIT.push({x,y,t:now(),a,c:'c',r:150,d:.06}),glare=(x,y,a,c,r)=>LIT.push({x,y,t:now(),a,c,r,d:.07});
let grid=null;
const bolt=(x0,y0,x1,y1,ro,n=5)=>{let p=[[x0,y0],[x1,y1]];for(let i=0;i<n;i++){const o=[p[0]];for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j],k=ro*rnd(-1,1)*1.3;o.push([(a[0]+b[0])/2-(b[1]-a[1])*k,(a[1]+b[1])/2+(b[0]-a[0])*k],b)}p=o}return p};
function line(q,p,w,a){q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)q.lineTo(p[i][0],p[i][1]);for(const[k,c,o]of[[9,'70,130,255',.10],[4,'110,175,255',.28],[1,'225,240,255',.95]]){q.strokeStyle=`rgba(${c},${Math.min(1,o*a)})`;q.lineWidth=w*k;q.stroke()}}
const flash=T=>T<548?0:Math.exp(-(T-548)/2.2)+.8*(T>=553)*Math.exp(-(T-553)/2.5)+.35*(T>=560)*Math.exp(-(T-560)/5)+.5*(T>=613)*Math.exp(-(T-613)/3);
let skyS=[0,0,null];
function electric(q,t,dt){const m=bot.m(),c=m.c,p=m.p,f=bot.k==='f',T=bot.t,cg=bot.cg,N=(x,y=0)=>rnd(-x,x);
  halo(q,c[0],c[1],150+120*cg,'b',.95*Math.pow(Math.max(0,cg),1.2)*(1+.25*Math.sin(t*69)));
  const live=!f||T<800,P=k=>Math.random()<k*dt*30;
  if(live&&P(.25+1.3*cg)){const a=rnd(0,PI2),R=rnd(30,70)*(1+cg);ARC.push({p:bolt(c[0]+Math.cos(a)*R*.25,c[1]+Math.sin(a)*R*.35,c[0]+Math.cos(a)*R*.7,c[1]+Math.sin(a)*R,.16,4),w:1.2,a:1.1+cg,t:.05})}
  if(live&&P(.12+1.6*cg)){const e=m.e,h1=rnd(.1,.95),h2=rnd(.1,.95),at=h=>[mix(e[0],p[0],h)+N(8),mix(e[1],p[1],h)];ARC.push({p:bolt(...at(h1),...at(h2),.2,4),w:1.2,a:1.1+cg,t:.05})}
  const w=m.w||[];for(let i=0;i<w.length;i+=2)if(live&&P(f&&T>548?.4:.1)){ARC.push({p:bolt(w[i],w[i+1],w[i]+N(34),w[i+1]+N(34),.22,4),w:1.2,a:1.3,t:.05});if(Math.random()<.45)spark(w[i],w[i+1],rnd(5,14)|0,-.25,Math.random()<.4?1:0,.45)}
  if(grid&&t-grid[0]<.24){const k=1-(t-grid[0])/.24;if(Math.random()<.85){for(let i=0;i<3;i++)line(q,bolt(grid[3],grid[4],grid[1]+N(52),grid[2]+N(105),.14,5),1.5,1.9*k)}}
  if(f){if(m.j&&T<612&&T>=548)for(let i=0;i<2+3*flash(T);i++){const j=Math.random()*14|0,J=m.j;line(q,bolt(J[j*2],J[j*2+1],J[j*2+2],J[j*2+3],.18,5),1.4,1.5)}
    for(const[a,b,s,pw]of[[548,550.5,1,1.5],[551,552.2,2,1.5],[553,556,3,1.5],[557.5,558.5,4,.7],[560,562,5,1.5],[612,620,6,1.5]])if(T>=a&&T<b){if(skyS[0]!==s||t-skyS[1]>.045){const x=p[0]+N(170),L=[bolt(x,-420,p[0],p[1],.10,7)];for(let i=0;i<6;i++){const z=L[0][(20+Math.random()*75)|0];L.push(bolt(z[0],z[1],z[0]+N(200),z[1]+(s===6?-1:1)*rnd(60,260),.13,5))}skyS=[s,t,L]}const o=s===6?1.5*(1-(T-612)/9):pw;skyS[2].forEach((l,i)=>line(q,l,i?1.8:5,i?o*.6:o))}
    if(T>=607.5&&T<617)for(let i=0;i<5*(1-(T-607)/12);i++){const a=rnd(0,PI2),R=rnd(110,330)*(1-(T-607)/14);line(q,bolt(c[0]+Math.cos(a)*38,c[1]+Math.sin(a)*34,c[0]+Math.cos(a)*R,c[1]+Math.sin(a)*R*.9,.14,6),1.8,1.5)}}
  for(let i=ARC.length-1;i>=0;i--){const e=ARC[i];line(q,e.p,e.w,e.a);if((e.t-=dt)<=0)ARC.splice(i,1)}
  for(let i=LIT.length-1;i>=0;i--){const e=LIT[i],u=t-e.t,a=e.a*Math.exp(-u/e.d);if(a<.02)LIT.splice(i,1);else halo(q,e.x,e.y,e.r,e.c,a)}}
const ARC=[],fx=[];
function spark(x,y,n,d,blue,v=1){if(fx.length>420)return;for(let i=0;i<n;i++){const a=rnd(0,PI2),s=Math.pow(rnd(.1,1),1.3)*(blue?760:900)*v;fx.push({b:blue,x:x+rnd(-9,9),y:y+rnd(-9,9),vx:Math.cos(a)*s*.9+d*420*v,vy:Math.sin(a)*s*.85-260*v,l:blue?rnd(.07,.34):rnd(.2,.95),a:0,w:rnd(.7,1.5),g:GY+rnd(-26,70)})}}
function chips(x,y,n){for(let i=0;i<n;i++)fx.push({c:['#8f8a80','#4b4238','#c9c6bd','#5e4630'][Math.random()*4|0],x,y,vx:rnd(-260,520),vy:-rnd(150,720),l:rnd(.9,1.5),a:0,r:rnd(0,6),w:rnd(-16,16),s:rnd(3,9),g:GY+rnd(-26,60)})}
function drawFx(q,dt){for(let i=fx.length-1;i>=0;i--){const p=fx[i];p.a+=dt;if(p.a>p.l){fx.splice(i,1);continue}p.vx*=1-1.3*dt;p.vy+=(p.c?2530:1900)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>p.g&&p.vy>0){p.y=p.g;p.vy*=-.32;p.vx*=.55;if(p.w&&p.c)p.w*=.4}if(!p.c)continue;q.save();q.translate(p.x,p.y);q.rotate(p.r+=p.w*dt);q.globalAlpha=cl((p.l-p.a)*4);q.fillStyle=p.c;q.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);q.restore()}
  q.globalAlpha=1;q.globalCompositeOperation='lighter';strokes(q);}
function strokes(q,flip){q.lineCap='round';for(const p of fx){if(p.c)continue;const k=1-p.a/p.l,y=flip?2*p.g-p.y:p.y,vy=flip?-p.vy:p.vy;q.strokeStyle=p.b?`rgba(${120+110*k|0},${180+60*k|0},255,${k})`:`rgba(255,${130+110*k|0},${45+110*k*k|0},${k})`;q.lineWidth=(1.1+2*k)*p.w;q.beginPath();q.moveTo(p.x,y);q.lineTo(p.x-p.vx*.02,y-vy*.02);q.stroke()}}
/* ---------- ДОЖДЬ ---------- */
const RAIN=[[30,70,.10,1.4,2700],[24,125,.085,1.8,3600],[9,210,.07,2.4,5200]].map(([n,l,a,w,v])=>({l,a,w,v,d:Array.from({length:n},()=>[Math.random()*1200-60,Math.random()*2700])}));
function rainDraw(q,dt,fl,top,bot_){const H=bot_-top+300;for(const R of RAIN){q.strokeStyle=`rgba(185,218,238,${Math.min(.5,R.a*(1+3*fl))})`;q.lineWidth=R.w;q.beginPath();for(const p of R.d){p[1]+=R.v*dt;p[0]-=R.v*.035*dt;if(p[1]>H){p[1]-=H;p[0]=Math.random()*1200-40}const y=top-220+p[1];q.moveTo(p[0],y);q.lineTo(p[0]-R.l*.06,y+R.l)}q.stroke()}
  q.strokeStyle=`rgba(190,222,240,${.16+.3*Math.min(1,fl)})`;q.lineWidth=1.3;q.beginPath();for(let i=0;i<22;i++){const y=1165+Math.pow(Math.random(),1.25)*(bot_-1165),r=3+(y-HZ)/270*3.1,x=Math.random()*VW;q.moveTo(x+r,y);q.ellipse(x,y,r,r*.3,0,0,PI2)}q.stroke()}
/* ---------- ФОН И МОКРЫЙ ПОЛ: считает видеокарта ---------- */
const wet=(()=>{const gc=document.createElement('canvas'),rc=document.createElement('canvas'),R=rc.getContext('2d');rc.width=512;rc.height=448;let gl=null,U={},ok_=false,q=.8,slow=0,tR=null;const RY=1085;
  const VS='attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS=`precision highp float;varying vec2 p;uniform sampler2D B,R,N;uniform vec4 bg,sn,rr;uniform vec2 bs;uniform float t,F;
  vec3 L(vec3 c){return pow(c,vec3(2.2));}
  vec2 nz(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/64.).rg*4.-2.;}
  void main(){vec2 b=p*bg.xy+bg.zw,s=p*sn.xy+sn.zw;vec3 c=L(texture2D(B,clamp((b-rr.zw)/bs,.001,.999)).rgb);float sky=clamp((1000.-b.y)/500.,0.,1.);
    c=c*(1.+F*(2.2*sky+.9))+F*sky*vec3(.05,.075,.11);float fm=clamp((b.y-1128.)/30.,0.,1.);
    if(fm>0.){float am=max(b.y-1290.,0.)/600.;vec2 n=nz(s/vec2(60.,14.)+vec2(0.,t*.25)),m=nz(s/vec2(16.,5.)+17.);vec2 d=vec2((n.x*5.+m.x*(2.+2.*sin(m.y*3.+t*5.)))*(1.+3.*am),n.y*7.);
      vec2 u=(s+d-vec2(0.,rr.x))/vec2(1080.,rr.y),o=vec2(1.6,0.)/1080.;vec4 f=vec4(0.);float w=0.;for(int i=-4;i<=4;i++){float k=float(i),e=exp(-k*k*.13);f+=e*texture2D(R,u+vec2(k*.0006,k*3.6/rr.y));w+=e;}f/=w;if(u.y<0.||u.y>1.)f=vec4(0.);
      float g=dot(c,vec3(.333)),W=(.34+.30*clamp(g*9.,0.,1.)+.05*n.x)*fm*(1.-.45*min(am,1.)),ra=min(f.a*W*1.15,.85);c=c*(1.-ra*.85)+L(f.rgb/max(f.a,.01))*f.a*W;}
    gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`;
  const tex=(i,src,rep)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)};
  function init(){try{gl=gl||gc.getContext('webgl',{alpha:false,antialias:false,depth:false});if(!gl)return;const P=gl.createProgram();for(const[k,c]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(P,h)}gl.bindAttribLocation(P,0,'a');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);for(const n of['B','R','N','bg','sn','rr','bs','t','F'])U[n]=gl.getUniformLocation(P,n);
      const nc=mk(64,64,c=>{const d=c.createImageData(64,64);for(let i=0;i<d.data.length;i+=4){d.data[i]=Math.random()*256;d.data[i+1]=Math.random()*256;d.data[i+3]=255}c.putImageData(d,0,0)});
      tex(0,F.get('bg').b);tex(2,nc,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);tex(1,rc);['B','R','N'].forEach((n,i)=>gl.uniform1i(U[n],i));gl.activeTexture(gl.TEXTURE1);ok_=true}catch(e){console.warn('пол без отражений:',e.message);ok_=false}}
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();ok_=false});gc.addEventListener('webglcontextrestored',init);
  return{init,get q(){return q},get ok(){return ok_},begin(bot_){this.h=bot_-RY;R.setTransform(1,0,0,1,0,0);R.globalCompositeOperation='source-over';R.globalAlpha=1;R.clearRect(0,0,512,448);R.setTransform(512/VW,0,0,448/this.h,0,-RY*448/this.h);return R},
    draw(t,dt,fl,z,sx,sy,top,bot_,rf){const bi=F.get('bg'),H=bot_-top,zb=1+(z-1)*.72,f=(k,x,y)=>[VW/k,H/k,540-(540+x)/k,HZ+(top-HZ-y)/k];
      if(!ok_){g.drawImage(bi.b,bi.x,bi.y);g.globalAlpha=.3;g.drawImage(rc,0,RY,VW,this.h);g.globalAlpha=1;return}
      const W=Math.round(cv.width*q),h=Math.round(cv.height*q);if(gc.width!==W||gc.height!==h){gc.width=W;gc.height=h}gl.viewport(0,0,W,h);
      gl.uniform4fv(U.bg,f(zb,sx*.6,sy*.6));gl.uniform4fv(U.sn,[VW,H,0,top]);gl.uniform4fv(U.rr,[RY,this.h,bi.x,bi.y]);gl.uniform2fv(U.bs,[bi.b.width,bi.b.height]);gl.uniform1f(U.t,t%1000);gl.uniform1f(U.F,fl);
      if(rf)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,rc);gl.drawArrays(gl.TRIANGLES,0,3);g.drawImage(gc,0,top,VW,H);slow=fps<44?slow+dt:0;if(slow>2&&q>.45){q*=.75;slow=0}}}})();
/* ---------- СОБЫТИЯ: рисуем здесь, считаем и озвучиваем в index.html ---------- */
const jolt=a=>shk.push([now(),a]);
function finale(){if(!D||bot.lit===2)return;st=X.st();const c=bot.m().c,h=hero.meta().h,x=mix(h[0],c[0],.25),y=mix(h[1],c[1],hero.mode==='hold'||hero.mode==='rel'?0:1);bot.fall();
  jolt(24);glare(x,y,1.6,'c',380);glare(x,y,1.1,'w',200);spark(x,y,110,-.2,0,1.35);spark(x,y,70,-.2,1,1.2);breakOff(2);spk.ev('hit',1.7);X.cue('hit_ringing',0,1.4)}
function impact(weak){const r=X.impact(weak);if(!r)return;const c=bot.m().c,h=hero.meta().h,pw=r.pw,x=mix(h[0],c[0],.25),y=h[1];
  if(r.kill)return; // концовку уже запустила победа: finale()
  if(hero.s||bot.k==='f'){if(hero.s)hero.pend=hero.pend||'rest';bot.s=bot.stage();bot.go('h',['a0','c1','a2'][bot.s],10,20);bot.weak=1;spark(x,y,20,-.2,0);return}
  const br=bot.hit(pw);if(pw<.5){spark(x,y,14,.2,0);return}
  TS=.34;slowT=now()+.17;jolt(13*Math.min(1,pw));glare(x,y,1,'w',210);spark(x,y,Math.round((r.crit?95:70)*pw),-.15,0);spark(x,y,20,-.1,1,.8);
  if(br>=0)breakOff(br);else chips(x,y,6);
  spk.ev('hit',pw);if(br>=0||r.crit||Math.random()<.3){const k=spk.tr++%2?'spin':'loop';setTimeout(()=>{if(!st.over)spk.ev(k)},430)}}
function contact(forced,light){if(st.over&&!forced)return;const c=st.rep;
  if(forced||(c&&c.broke&&!c.hurt)){hero.drop=1;hero.hurtT=now();hero.kick=2.6;jolt(14);spk.ev('break');X.cue('bot_zap');X.hurt(c);return}
  hero.kick=.75;jolt(4.5);X.cue('bot_zap');X.block(c,light)}
/* ---------- КАДР ---------- */
function shadow(x,y,w,a){g.save();g.translate(x,y);g.scale(1,.21);g.globalAlpha=a;g.drawImage(SHD,-w,-w,2*w,2*w);g.restore()}
const SHD=mk(128,128,q=>{const r=q.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=8;i++)r.addColorStop(i/8,`rgba(2,5,8,${Math.exp(-((i/8*2.4)**2)/1)})`);q.fillStyle=r;q.fillRect(0,0,128,128)});
let lt=0,cw=0,ch=0,vis=false,rT=0,pst=null;
function frame(){requestAnimationFrame(frame);if(!D||!X||!X.on())return;if(tick%15===0)vis=cv.getClientRects().length>0;if(!vis){tick=0;return}st=X.st();if(!st)return;if(Math.abs(cv.clientWidth-cw)>1||Math.abs(cv.clientHeight-ch)>1){cw=cv.clientWidth;ch=cv.clientHeight;size()}
  const t=now(),dt=cl(t-lt||.016,.001,.05);{const g=(t-lt)*1000;if(lt&&g<3000&&X.st()===pst){PF.n++;if(g>50)PF.long++;PF.worst=Math.max(PF.worst,g)}pst=st}lt=t;tm=t;tick++;plan();fps+=(1/dt-fps)*.03;if(!T0)T0=t;if(TS<1&&t>slowT)TS=Math.min(1,TS+dt*9);
  hero.step(dt*(bot.k==='f'&&st.over&&bot.t<622?.55:1),t);bot.step(dt);bot.ahead();spk.step(dt,t);
  const f=bot.k==='f',T=bot.t,fl=f?flash(T):0;let cg=f?(T<556?mix(.42,1,ss((T-546)/8)):T<640?1-.4*ss((T-609)/31):.6*(1-ss((T-640)/150))):.12+.40*st.near+.10*(st.stage/2);if(f&&T>612&&T<800&&Math.sin(t*38)*Math.sin(t*15+1)>.35)cg*=.45;if(bot.bye)cg*=.35;bot.cg+=(cg-bot.cg)*(1-Math.exp(-dt*(f?24:4)));
  const u=t-T0;Z=1+.42*(1-ss((u-.5)/2.4))+(f?.05*ss((T-618)/70):0);const pan=f?-30*ss((T-640)/70):0;let sx=pan,sy=0;for(let i=shk.length-1;i>=0;i--){const[a,b]=shk[i],w=t-a;if(w>.7){shk.splice(i,1);continue}const k=b*Math.exp(-w*9);sx+=k*Math.sin(w*70+a);sy+=k*Math.cos(w*83+a)}
  const top=-oy/sc,bt=(cv.height-oy)/sc,cam=q=>{q.translate(540+sx,HZ+sy);q.scale(Z,Z);q.translate(-540,-HZ)};
  const rf=t-rT>=.021;if(rf){rT=t;const R=wet.begin(bt);R.save();cam(R);spk.draw(R,true);bot.draw(R,true);hero.draw(R,true);R.globalCompositeOperation='lighter';strokes(R,true);{const c=bot.m().c,y=2*bot.gy();halo(R,c[0],y-c[1],170,'b',bot.cg*.9);for(const e of LIT)halo(R,e.x,y-e.y,e.r*.8,e.c,e.a*.5*Math.exp(-(t-e.t)/e.d))}R.restore()}
  g.setTransform(sc,0,0,sc,ox,oy);g.globalAlpha=1;g.globalCompositeOperation='source-over';wet.draw(t,dt,fl,Z,sx,sy,top,bt,rf);
  g.save();cam(g);for(const p of D.gy)shadow(p[0],p[1]+2,74,.75);const m=bot.m().f;for(let i=0;i<m.length;i+=3)shadow(m[i],m[i+1]+2,i<6?80:100,.8*Math.exp(-m[i+2]*.09));
  pieces(g,false,dt);spk.draw(g);bot.draw(g);hero.draw(g);pieces(g,true,dt);
  if(fl>.03){g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(.75,fl*.6);hero.draw(g);g.globalAlpha=Math.min(.6,fl*.5);spk.draw(g);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  drawFx(g,dt);electric(g,t,dt);spk.carry(g);spk.glow(g,t);g.restore();g.globalCompositeOperation='source-over';g.globalAlpha=1;rainDraw(g,dt,fl,top,bt);
  if(hero.hurtT&&t-hero.hurtT<.6){g.setTransform(1,0,0,1,0,0);const k=1-(t-hero.hurtT)/.6,q=g.createRadialGradient(cv.width/2,cv.height*.5,cv.width*.35,cv.width/2,cv.height*.5,cv.height*.6);q.addColorStop(0,'rgba(60,120,255,0)');q.addColorStop(1,`rgba(170,60,40,${.6*k})`);g.fillStyle=q;g.fillRect(0,0,cv.width,cv.height)}
  if(!st.over)gauge();pump()}
// палочка справа: как в уличном бою
const GA={};
function gaugePos(){const n=now(),f=st.phase,p=prog();if(GA.st!==st)Object.assign(GA,{st,y:0,end:0,n:0,ph:'rest',p:0,top:0,p0:0,t:n});const dt=Math.min(.1,n-GA.t);GA.t=n;let y=f==='rest'?0:cl(p,0,1.08);
  if(f==='down'){if(GA.ph!=='down'){GA.top=GA.y;GA.p0=p}y=Math.min(GA.y,GA.top*(1-cl((GA.p0-p)/Math.max(.25,GA.p0-GA.end))))}else if(GA.ph==='down'&&Math.abs(GA.p)<.9)GA.end=GA.n++?(GA.end+GA.p)/2:GA.p*.6;
  GA.y+=(y-GA.y)*(1-Math.exp(-dt*(f==='rest'?9:25)));GA.ph=f;GA.p=p;return GA.y}
function gauge(){const d=cv.width/390,x=cv.width-17*d,h=cv.height*.17,y1=cv.height*.57,p=gaugePos();g.setTransform(1,0,0,1,0,0);g.fillStyle='#0008';g.fillRect(x,y1-h,6*d,h);g.fillStyle='#ffc549';g.fillRect(x-4*d,y1-h*X.rel-1*d,14*d,2*d);g.fillStyle=st.phase==='down'?(hero.drop>.4?'#ff7a5c':'#7fd6a0'):'#e8edf0';g.fillRect(x-3*d,y1-h*p-3*d,12*d,6*d)}
requestAnimationFrame(frame);
/* ---------- ЗАГРУЗКА: до старта нужен только bot0, остальное по порядку во время подхода (load.js) ---------- */
let loading=null,base=null;
function unpack(all){const n=new DataView(all).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,n)));for(const[name,x,y,o,len]of d.files)if(!F.has(name))F.set(name,{x,y,d:new Uint8Array(all,4+n+o,len),b:null,w:0,u:0,r:-1,pin:name==='bg'||/^s[pwhxbo]_/.test(name)});return d}
const part=async k=>{for(;;)try{const d=unpack(await getBin(k+'.bin?v='+FL[k][0],FL[k][1]));await base;Object.assign(SEQ,Object.fromEntries(Object.entries(d.seq).filter(([q])=>q!=='u')));ok['b'+k.slice(3)]=true;return}catch(e){console.warn(k,'докачивается:',e.message);await new Promise(r=>setTimeout(r,5000))}};
function load(onP=()=>{}){return loading||(loading=(async()=>{const k=FL.bot0;
  base=(async()=>{const d=unpack(await getBin('bot0.bin?v='+k[0],k[1],n=>onP(Math.min(.98,n/k[1]))));SEQ={...d.seq};GX=(d.gy[0][0]+d.gy[1][0])/2;GY=(d.gy[0][1]+d.gy[1][1])/2;
    const first=['bg',SEQ.s0[SEQ.s0.length-1].n,SEQ.u[0].n,SEQ.i0[0].n,SEQ.i0[1].n,...[...F.keys()].filter(n=>/^sp_[2-4]_0[4-7]$/.test(n))];for(const n of first){const f=F.get(n);f.w=1}await Promise.all(first.map(async n=>{const f=F.get(n);f.b=await createImageBitmap(new Blob([f.d],{type:'image/avif'}));f.w=0;if(!f.pin){OPEN.set(n,f);mem+=f.b.width*f.b.height*4}}));
    D=d;wet.init();onP(1)})();
  await base;(async()=>{for(const q of['bot1','bot3','bot2','bot4'])await part(q)})()})().catch(e=>{loading=null;throw e}))}
return{bot:true,climb:false,thief:false,vor:false,load,get ready(){return!!D},get sup(){return!!ok.b3},get fps(){return Math.round(fps)},get perf(){return{frames:PF.n,long:PF.long,worst:Math.round(PF.worst),none:PF.none,sub:PF.sub,dec:PF.dec,decMs:PF.dec?Math.round(PF.decMs/PF.dec):0,decMax:Math.round(PF.decMax),mem:Math.round(mem/1e6),gb:GB}},init(x){X=x;M=x.M},pick(){},
  reset(){if(!D)return;st=X.st();SC.k=SC.got=SC.o=0;hero.reset();bot.reset();spk.reset();PZ.length=fx.length=ARC.length=LIT.length=shk.length=0;grid=null;T0=0;TS=1;resKey='';Object.assign(PF,{n:0,late:0,none:0,sub:0,long:0,worst:0,dec:0,decMs:0,decMax:0})},
  go(m,weak){st=X.st();if(D)hero.go(m,weak)},down(t){bot.nextRam=t+.95},finale,punish(){if(D)bot.strike();else X.hurt(X.st().rep)},away(){bot.bye=1},_:{hero,bot,spk,PZ,wet,F,OPEN,get SEQ(){return SEQ},get D(){return D},frame}}
})();
