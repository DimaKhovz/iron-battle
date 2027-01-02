/* Бой: картинки, снятые из 3D-сцен (fight.bin), кадр выбирается по положению веса. Правила боя — в index.html. */
'use strict';
window.Fight=(()=>{
const FL={"flow_u":["4a1c614c",712778],"spark_u":["fbf1f455",1814450],"b0":["a30256c4",3520815],"b1":["ba3ab396",2862415],"g0":["eab3caea",1502135],"g1":["2bceefe0",3695737],"super":["362d69d5",3750322],"v0":["82502bd1",1861083],"v1":["e41b78bd",5206804]};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=x=>{x=cl(x);return x*x*(3-2*x)},now=()=>performance.now()/1000,rnd=(a,b)=>a+Math.random()*(b-a);
let D=null,X=null,M=null,st=null;
const prog=()=>st&&st.cur?(M.see-st.cur.p0)/st.ref:0;
const IM={};const cv=document.querySelector('#fight'),g=cv.getContext('2d',{alpha:false});let VW=1092,VH=2366;let sc=1,ox=0,oy=0,shake=0,fps=60,GY=0;
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);sc=Math.max(cv.width/VW,cv.height/VH);if(cv.width/VW<sc)sc=cv.width/VW;ox=(cv.width-VW*sc)/2;oy=cv.height*.53-1290*sc}
addEventListener('resize',size);
const put=(im,x,y,q)=>im&&im.complete&&im.naturalWidth&&(q||g).drawImage(im,x+im.ox,y+im.oy);
const near=(L,f)=>{let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m].f<=f?a=m:b=m}return Math.abs(L[a].f-f)<Math.abs(L[b].f-f)?a:b};
// супер-удар снизу (план 9.17): s=1 — кадры из super.bin, удар на кадре 61, пауза наверху до 84, возврат до 136
const SH=61;
const SM=mkSmooth(),FR=mkFrames((navigator.deviceMemory||4)>=4?44:26); // плавный Done (smooth.js): кадры между снятыми
// молот идёт в такт с рукой (просьба Димы 27.12): сколько пути прошёл вес, столько же своего пути прошёл молот.
// Последнюю пятую часть пути молот пролетает сам, за время срыва: рука наверху тормозит, и привязанный до конца молот касался бы врага вяло
const SWK=.78;let SW=null;
function swing(q){if(!SW){const u=D.all.u.filter(m=>m.f>=57&&m.f<=113);let s=0;SW=u.map((m,i)=>{if(i)s+=Math.hypot(m.h[0]-u[i-1].h[0],m.h[1]-u[i-1].h[1])+1.5*(m.f-u[i-1].f);return[s,m.f]});SW.forEach(x=>x[0]/=s)}
  let i=1;while(i<SW.length-1&&SW[i][0]<q)i++;const a=SW[i-1],b=SW[i];return mix(a[1],b[1],cl((q-a[0])/(b[0]-a[0]||1)))}
const hero={s:0,stop:0,f:262,lv:0,mode:'rest',drop:0,kick:0,ang:0,av:0,prev:null,fade:0,t:0,
  reset(){Object.assign(this,{s:0,lv:0,vf:0,stop:0,pend:null,f:262,mode:'rest',drop:0,kick:0,ang:0,av:0,hurtT:0,low:0})},
  idx(f){return near(D.heroBy.u,f)},lv:0,
  list(){if(this.s)return D.su;if(this.f<172)return D.heroBy.u;return D.heroBy['s'+this.lv]},
  // два соседних снятых кадра и доля пути между ними
  pair(f=this.f){const L=this.list();let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m].f<=f?a=m:b=m}if(L[b].f<=f)a=b;return[L[a],L[b],a===b?0:cl((f-L[a].f)/(L[b].f-L[a].f)),a]},
  // где сейчас молот (h), решётка (g) и тело (e)
  at(){const[a,b,w]=this.pair();if(w<.01)return a;const l=k=>[mix(a[k][0],b[k][0],w),mix(a[k][1],b[k][1],w)];return{n:a.n,f:this.f,h:l('h'),g:l('g'),e:l('e')}},
  meta(){const L=this.list();return L[near(L,this.f)]},
  go(m,weak){if(m==='warm')return; // первый повтор ведёт Спарк, Done стоит и следит (Дима, 02.01.2027)
    if(m==='sup'){this.cross();this.s=1;this.f=8;this.pend=null;this.mode='up';return}
    if(this.s){if(m==='rel'){this.weak=!!weak;this.rate=Math.max(30,(SH-this.f)/.34);this.mode='rel';return}
      if(m==='ret'||m==='rest'){if(this.mode==='up'){this.cross();this.s=0;this.f=262;this.mode='rest'}else this.pend=m;return}
      this.cross();this.s=0}
    if(m==='up'){this.cross();this.f=57}if(m==='rel')this.weak=!!weak,this.rate=Math.max(weak?10:12,(112.8-Math.min(this.f,111.8))/(weak?.36:.2));if(m==='ret'&&this.f<112&&this.mode!=='rel'){this.back=true}else if(m==='ret'){this.back=false;if(this.mode==='rel')this.pend=true}if(m==='rest'&&this.f<112&&!this.back&&this.mode!=='rel'){this.cross();this.f=262}if(this.mode==='rel'&&(m==='ret'||m==='rest')){this.pend=m;return}this.mode=m},
  cross(){this.prev=this.last;this.fade=1},
  step(dt,t){const f0=this.f,s0=this.s;this.move(dt,t);this.wet(f0,this.f);
    if(!this.s&&this.f>=172){const k=cl(this.drop)*4,lv=Math.min(this.f>255?3:4,Math.abs(k-this.lv)>.6?Math.round(k):this.lv);if(lv!==this.lv){if(f0>=172&&!s0)this.cross();this.lv=lv}}else this.lv=0;
    const d=this.s===s0?cl((this.f-f0)/dt,-150,150):0;this.vf=Math.abs(this.f-f0)>12?0:(this.vf||0)+(d-(this.vf||0))*.35;this.ahead()},
  // кадры, которые понадобятся в ближайшую десятую секунды, раскрываем заранее
  ahead(){if(!SM.ok)return;FR.tick();const q=(n,pin)=>{const i=IM[n],m=IM['m'+n];i&&FR.need(n,i.src_,pin);m&&FR.need('m'+n,m.src_,pin)},[a,b,,i]=this.pair(),L=this.list();q(a.n);q(b.n);
    for(let k=1;k<=5;k++){const[c,d]=this.pair(this.f+this.vf*.022*k);q(c.n);q(d.n)}const s=this.vf<-5?-1:1;for(const k of[1,2,3,-1]){const e=L[i+1+k*s];if(e)q(e.n)}
    if(!this.pin||this.pin!==D.heroBy){this.pin=D.heroBy;const u=D.heroBy.u,z=D.heroBy.s0;for(const e of[u[0],u[1],u[2],z[0],z[1],z[z.length-1]])q(e.n,1)}
    if(this.s?this.f>80:this.f>110&&this.f<172){const z=D.heroBy.s0;q(z[2].n);q(z[3].n)}if(D.su&&st&&st.cur&&st.cur.cand)for(let k=5;k<9;k++)q(D.su[k].n)},
  // построить кадр на видеокарте. Нужная картинка ещё не раскрыта — берём ближайшую раскрытую; нет ни одной — «нет», и рисуем снятый кадр как раньше
  smooth(){if(!SM.ok)return false;let[a,b,w,i]=this.pair();if(w<.004)b=a;else if(w>.996)a=b;const c=D.mCrop,x0=c[0]-D.heroCrop[0];
    const g1=m=>{const i=IM[m.n],r=IM['m'+m.n],x=FR.get(m.n),y=x&&FR.get('m'+m.n);return y&&i&&r?[{n:m.n,b:x,x:i.ox,y:i.oy},{n:'m'+m.n,b:y,x:x0+r.ox*2,y:c[1]+r.oy*2}]:null};
    let A=g1(a),B=a===b?A:g1(b);if(!A||!B){A=A||B;if(!A){const L=this.list();for(let k=1;k<=12&&!A;k++)for(const e of[L[i-k],L[i+k]])if(!A&&e)A=g1(e)}if(!A)return false;B=A}
    if(A!==B&&!SM.can(a.n,b.n))A=B=w<.5?A:B;return SM.draw(A[0],B[0],w,A[1],B[1])},
  go(m,weak){if(m==='warm')return; // первый повтор ведёт Спарк, Done стоит и следит (Дима, 02.01.2027)
    if(m==='sup'){this.cross();this.s=1;this.f=8;this.pend=null;this.mode='up';return}
    if(this.s){if(m==='rel'){this.weak=!!weak;this.rate=Math.max(30,(SH-this.f)/.34);this.mode='rel';return}
      if(m==='ret'||m==='rest'){if(this.mode==='up'){this.cross();this.s=0;this.f=262;this.mode='rest'}else this.pend=m;return}
      this.cross();this.s=0}
    if(m==='up'){this.cross();this.f=57}if(m==='rel')this.weak=!!weak,this.rate=Math.max(weak?10:12,(112.8-Math.min(this.f,111.8))/(weak?.36:.2));if(m==='ret'&&this.f<112&&this.mode!=='rel'){this.back=true}else if(m==='ret'){this.back=false;if(this.mode==='rel')this.pend=true}if(m==='rest'&&this.f<112&&!this.back&&this.mode!=='rel'){this.cross();this.f=262}if(this.mode==='rel'&&(m==='ret'||m==='rest')){this.pend=m;return}this.mode=m},
  cross(){this.prev=this.last;this.fade=1},
  moveS(dt){this.trem=0;
    if(this.mode==='up'){const T=mix(8,46,cl((prog()-.22)/.63));this.f+=cl((T-this.f)*(1-Math.exp(-dt*18)),0,95*dt)}
    else if(this.stop>0)this.stop-=dt; // молот на миг «вязнет» в корпусе
    else if(this.mode==='rel'){const b=this.f;this.f+=this.rate*dt;if(b<SH&&this.f>=SH){this.f=SH;this.stop=.07;this.mode='hold';impact(this.weak)}}
    else if(this.mode==='hold'){this.f+=dt*(this.f<72?34:st&&st.over?16:45);if(this.f>=84&&(this.pend||!st||st.over)){this.f=85;this.mode='back'}else this.f=Math.min(84,this.f)}
    else{const o=!st||st.over;this.f+=dt*(o?32:95);if(!o&&this.pend==='ret'&&this.f>=105){this.cross();this.s=0;this.pend=null;this.f=172;this.mode='ret'}else if(this.f>=136){this.cross();this.s=0;this.pend=null;this.f=262;this.mode='rest'}}},
  move(dt,t){
    if(this.s)this.moveS(dt);else{
    if(this.mode==='up'){const p=prog(),k=X.rel;const T=st.cur&&st.cur.cand?57+6*cl(p/.22):swing(SWK*cl((p+Math.max(0,M.v)/st.ref*.05)/k));this.f+=(T-this.f)*(1-Math.exp(-dt*22));this.trem=(M.v<.12&&p>.15)?1:0}
    else this.trem=0;
    if(this.mode==='rel'){const b=this.f;this.f+=this.rate*dt;const hf=foe===guard?111.5:112.8;if(b<hf&&this.f>=hf)impact(this.weak);if(this.f>=113){this.f=113;this.mode='hold';if(this.pend){this.mode=this.pend===true?'ret':this.pend;this.pend=null}}}
    else if(this.mode==='hold'){this.f=Math.min(121,this.f+dt*20);this.trem=st&&st.phase==='top'?.6:0}
    else if(this.mode==='ret'){if(this.back){this.f-=dt*70;if(this.f<=57){this.f=262;this.back=false;this.mode='rest'}}else if(this.f<172)this.f+=dt*(62+70*this.drop);else if(st&&st.cur&&st.phase==='down'){const c=st.cur,q=cl((c.posTop-M.see)/Math.max(.05,c.amp||st.ref));this.f=Math.max(this.f,Math.min(this.f+dt*110,172+90*q))}else this.mode='rest'}
    else if(this.mode==='rest'){if(this.f>=112&&this.f<262)this.f=Math.min(this.drop>.5?244:262,this.f+dt*(this.f<172?130:this.drop>.5?150:70))}}
    // щит проседает, если вес идёт вниз слишком быстро; падает совсем, только когда правила в index.html решили, что вес брошен
    let tg=0;if(st&&st.phase==='down'&&st.cur)tg=st.cur.broke?1:cl((-M.v/Math.max(.1,st.cur.amp||st.ref)-1.7)/1.2)*.6;if(tg>.8)this.low=t;if((this.low&&t-this.low<.55&&this.mode!=='up'&&this.mode!=='rel')||(this.hurtT&&t-this.hurtT<.6))tg=1;this.drop+=(tg-this.drop)*(1-Math.exp(-dt*(tg>this.drop?11:3.2)));
    if(this.kick){this.av-=.55*this.kick;this.kick=0}this.av+=(-150*this.ang-13*this.av)*dt;this.ang+=this.av*dt;this.fade=Math.max(0,this.fade-dt*9)},
  // отражение снято отдельной камерой «из-под воды», поэтому стопы сходятся со своим отражением
  mirror(R){this.sm=this.smooth();const m=this.meta(),c=D.mCrop,one=(n,al)=>{const im=IM['m'+n],bm=FR.get('m'+n);if(!im)return;R.save();R.globalAlpha=al;R.translate(300,GY);R.rotate(-this.ang);R.translate(-300,-GY);R.drawImage(bm||im,c[0]+im.ox*2,c[1]+im.oy*2,(bm||im).width*2,(bm||im).height*2);R.restore()},cur=al=>{if(!this.sm)return one(m.n,al);const r=SM.mir;R.save();R.globalAlpha=al;R.translate(300,GY);R.rotate(-this.ang);R.translate(-300,-GY);R.drawImage(SM.cv,0,SM.area[3],r.w/2,r.h/2,r.x+r.dx,r.y,r.w,r.h);R.restore()};if(this.fade>0&&this.last&&this.prev&&this.prev!==m){one(this.prev.n,this.fade);cur(1-this.fade)}else cur(1)},
  // нога встала, упор при ударе: всплеск там, где стопа
  wet(a,b){if(b<=a||b-a>12)return;for(const e of this.s?D.suSteps:D.steps)if(a<e.f&&b>=e.f&&now()-(e.t||-9)>.5){e.t=now();splash(e.x,e.y,e.k,e.n)}},
  draw(t){const m=this.meta(),im=this.sm?0:IM[m.n],c=D.heroCrop;this.last=m;const br=1+.0025*Math.sin(t*1.9),j=this.trem?this.trem*1.6:0,jx=j*Math.sin(t*71),jy=j*Math.sin(t*57);
    const one=(im,al)=>{g.save();g.globalAlpha=al;g.translate(300+jx,GY+jy);g.rotate(this.ang);g.scale(1,br);g.translate(-300,-GY);if(im===0){const A=SM.area;g.drawImage(SM.cv,0,0,A[2],A[3],c[0]+A[0],c[1]+A[1],A[2],A[3])}else{const bm=FR.get(im.nm);bm?g.drawImage(bm,c[0]+im.ox,c[1]+im.oy):put(im,c[0],c[1])}g.restore()};
    if(this.fade>0&&this.prev&&this.prev!==m){one(IM[this.prev.n],1);one(im,1-this.fade)}else one(im,1);const L=this.sm?null:this.s?D.su:this.f<172?D.heroBy.u:null;if(L){const i=near(L,this.f);for(const k of[1,2,4]){const q=L[i+k];if(q)IM[q.n].decode?.().catch(()=>{})}}}};
const guard={x:0,y:0,mode:'h',t0:0,ht:0,sx:0,sy:0,q:1,nv:0,fd:0,prv:null,
  // кадр по времени движения: в быстрых местах до 60 к/с, в медленных соседние кадры плавно перетекают
  fr(k,u){const s=k==='f'?2:st&&ok.g1?st.stage:0,T=D.gt[s+k],n=T.length,lp=k==='h';if(lp)u=((u%1.2)+1.2)%1.2;let a=0,b=n;while(b-a>1){const m=a+b>>1;T[m]<=u?a=m:b=m}const j=a+1<n?a+1:lp?0:a,gap=j===a?0:(j?T[j]:1.2)-T[a],w=gap?cl((u-T[a])/gap):0;return gap>.02?[k,s,a,j,w]:[k,s,w>.5?j:a,j,0]},
  nm:(k,s,i)=>`g${s}_${k}_${String(i).padStart(2,'0')}`,
  warm(k,s,i,n){const T=D.gt[s+k];if(T)for(let q=i;q<Math.min(T.length,i+n);q++)IM[this.nm(k,s,q)]?.decode?.().catch(()=>{})},
  reset(){Object.assign(this,{mode:'h',t0:now(),x:0,y:0,nextRam:0,rage:0,smk:0,ramT:0,ht:now(),sx:0,sy:0,q:1,nv:Math.random()*3|0,fd:0,prv:null,sp:null,pre:0,wk:''})},
  nudge(){this.mode='n';this.t0=now()},strikeNow(){this.mode='r';this.t0=now();this.q=.42/.26;this.hitDone=false;this.force=true},
  hit(p){this.mode='x';this.t0=now();this.p=p;this.sx=this.x;this.sy=this.y;this.v=this.nv;this.nv=(this.v+1+(Math.random()*2|0))%3},
  fly(){this.mode='k';this.t0=now()+.07;this.sx=this.x;this.sy=this.y;this.fi=0;this.gnd=0},
  fall(){if(!ok.g1)return this.leave();this.mode='f';this.t0=now();this.sx=this.x;this.sy=this.y},leave(){this.mode='l';this.t0=now()},
  step(dt,t){const s=st?st.stage:0,u=t-this.t0;let x=Math.sin(t*1.1+1)*8,y=Math.sin(t*2.6)*11;if(s===2){x+=26*Math.sin(t*1.7)*Math.sin(t*.9);y+=34+16*Math.sin(t*3.4)*Math.sin(t*1.3)}if(hero.s&&this.mode==='h'&&hero.mode!=='back'){const k=ss((hero.f-36)/20);x=mix(x,-62,k);y=mix(y,-8,k)}const bx=x,by=y;let sp=this.fr('h',t-this.ht);const home=()=>{this.mode='h';this.ht=t;sp=this.fr('h',0)};
    if(hero.mode==='rel'&&!this.pre){this.pre=1;if(hero.s)for(let i=0;i<8;i++)IM['gf_0'+i]?.decode?.().catch(()=>{});this.warm('x'+this.nv,s,0,5);if(s<2)this.warm('x'+this.nv,s+1,0,5);if(s===2)this.warm('f',2,0,5)}else if(hero.mode!=='rel')this.pre=0;
    if(this.mode==='h'&&st&&!st.over&&st.phase==='down'&&st.cur.attacked&&t>=this.nextRam-.42&&this.nextRam){this.mode='r';this.t0=t;this.q=1;this.hitDone=false}
    if(this.mode==='r'){let u=(t-this.t0)*this.q;if(u>.42)u=.42+(t-this.t0-.42/this.q);const G=hero.at().g,T=D.tip[s],tx=G[0]-(D.gAnchor[0]+T[0]),ty=G[1]-(D.gAnchor[1]+T[1]);const over=hero.drop>.62?-70:0;
      if(u<.28){const k=ss(u/.28);x=mix(bx,58,k);y=mix(by,-14,k);sp=this.fr('r',u)}else if(u<.42){const k=((u-.28)/.14)**1.7;x=mix(58,tx+over,k);y=mix(-14,ty,k);sp=this.fr('r',u)}
      else{if(!this.hitDone){this.hitDone=true;const f=this.force;this.force=false;if(f)hero.drop=1;contact(f)}const k=ss((u-.42)/.42);x=mix(tx+over+20*Math.sin(cl((u-.42)/.2)*Math.PI),bx,k);y=mix(ty,by,k);sp=this.fr('r',u);if(k>=1){home();this.nextRam=t+[.28,.42,.85][s]+.42}}}
    else if(this.mode==='n'){const k=Math.exp(-u*5)*Math.sin(cl(u*6,0,3.1));x=bx+30*k;y=by+16*k;if(u>.9)this.mode='h'}
    else if(this.mode==='x'){const k=ss((u-.22)/1.0),e=1-Math.exp(-u*9),p=this.p;const d=[[72,95],[70,20],[40,190]][this.v];const z=Math.exp(-u*9);x=mix(this.sx*z+d[0]*e*p,bx,k);y=mix(this.sy*z+d[1]*e*p,by,k)-26*Math.sin(u*15)*Math.exp(-u*3);if(u<.95)sp=this.fr('x'+this.v,u);else if(u-dt<.95){this.ht=t;sp=this.fr('h',0)}if(k>=1)this.mode='h'}
    else if(this.mode==='l'){const k=u*u;x=bx+420*k;y=by-190*k}
    else if(this.mode==='f'){const FT=D.gt['2f'],li=w=>{let i=0;while(i<FT.length-1&&FT[i+1]<=w)i++;const j=Math.min(i+1,FT.length-1);return j===i?D.low[i]:mix(D.low[i],D.low[j],cl((w-FT[i])/(FT[j]-FT[i])))},low=li(u),z0=1.22,PP=278;let z;const v0=.6,tG=.36;if(u<tG)z=mix(z0,li(.36),(u/tG)**2);else{const w=u-tG;z=low+(w<.3?1.5*w-4.9*w*w:w<.42?.6*(w-.3)-4.9*(w-.3)**2:0);if(!this.gnd){this.gnd=true;shake=12;splash(D.gAnchor[0]+20,GY+8,1,40);splash(D.gAnchor[0]+110,GY+12,1,34);sparks(D.gAnchor[0]+60,GY-10,34,0);for(let q=0;q<9;q++)puff(D.gAnchor[0]+60+rnd(-110,110),GY-rnd(0,20),rnd(-60,60),-30,.95,'120,128,135',.5,60)}}x=12*(1-Math.exp(-u*14))+8*cl(u/.36)+6*(1-Math.exp(-Math.max(0,u-.36)*3));y=(z0-Math.max(z,low))*PP;x+=this.sx*Math.exp(-u*9);y+=this.sy*Math.exp(-u*9)*(u<tG?1-(u/tG)**2:0);sp=this.fr('f',u)}
    else if(this.mode==='k'){const F=D.fly,w=Math.max(0,t-this.t0),q=Math.min(F.path.length-1.001,w*120),i=q|0,A=F.path[i],B=F.path[i+1],z=Math.exp(-w*9);
      x=mix(A[0],B[0],q-i)-F.anchor[0]+this.sx*z;y=mix(A[1],B[1],q-i)-F.anchor[1]+this.sy*z;if(t<this.t0){x+=rnd(-4,4);y+=rnd(-4,4)}
      let n=this.fi;while(n<F.ft.length-1&&(F.ft[n]+F.ft[n+1])/2<=w)n++;this.fi=n;for(const j of[1,2,3,5])IM['gf_'+String(n+j).padStart(2,'0')]?.decode?.().catch(()=>{});
      const X0=D.gAnchor[0]+x;if(w>.5&&w<F.land-.62&&Math.random()<dt*22)sparks(X0+rnd(-60,60),D.gAnchor[1]+y+40,5,0);
      if(!this.gnd&&w>=F.land){this.gnd=1;shake=30;for(const[a,b,k,m]of[[-120,6,1,60],[0,16,1,70],[120,8,1,60]])splash(X0+a,GY+b,k,m);sparks(X0,GY-14,60,0);for(let q=0;q<16;q++)puff(X0+rnd(-150,150),GY-rnd(0,24),rnd(-130,130),-40,1.1,'120,128,135',.5,70);spk.ev('hop',1,.25);X.land&&X.land()}
      else if(this.gnd===1&&w>=F.land+.36){this.gnd=2;shake=Math.max(shake,9);splash(X0-70,GY+8,.6,18);splash(X0+80,GY+12,.6,18)}}
    if(this.mode!=='f'&&this.mode!=='k')this.gnd=false;this.x=x;this.y=y;
    if(this.sp&&this.sp[0]!==sp[0]){this.prv=this.nm(...this.sp);this.fd=1;this.fv=sp[0]==='h'||sp[0]==='r'?10:22}this.fd=Math.max(0,this.fd-dt*(this.fv||10));this.sp=sp;const wk=sp[0]+sp[1]+sp[2];if(wk!==this.wk){this.wk=wk;this.warm(sp[0],sp[1],sp[2]+1,4)}this.smk-=dt;if(s>0&&this.smk<0){this.smk=s===2?.07:.2;const f=this.mode==='f'||this.mode==='k';puff(D.gAnchor[0]+x+rnd(-14,14)+(f?20:18),D.gAnchor[1]+y-(f?20:78),rnd(-8,14),s===2?-120:-90,s===2?1.7:1.1,'40,42,48',s===2?.5:.3,s===2?34:20);if(s===2&&Math.random()<.05)sparks(D.gAnchor[0]+x-40,D.gAnchor[1]+y-20,8,-.6)}},
  lay(k,x,y,q){put(IM[this.nm(k[0],k[1],k[2])],x,y,q);if(k[4]>.02){q.globalAlpha=k[4];put(IM[this.nm(k[0],k[1],k[3])],x,y,q)}if(this.fd>0&&this.prv){q.globalAlpha=this.fd;put(IM[this.prv],x,y,q)}q.globalAlpha=1},
  flyPut(q){const F=D.fly,o=F.off[this.fi];put(IM['gf_'+String(this.fi).padStart(2,'0')],F.anchor[0]+this.x+o[0],F.anchor[1]+this.y+o[1],q)},
  mirror(R){const k=this.sp;if(!k)return;const c=D.gCrop;if(this.mode==='k'){R.save();R.translate(0,2*GY+6);R.scale(1,-1);this.flyPut(R);R.restore();return}R.save();R.translate(this.x,2*GY+6-this.y);R.scale(1,-1);this.lay(k,c[0],c[1],R);R.restore()},
  draw(){const k=this.sp;if(!k)return;const c=D.gCrop;    const h=cl(1-(GY-(D.gAnchor[1]+this.y)-120)/420,.12,1);shadow(D.gAnchor[0]+this.x,GY+6,150,.42*h);if(this.mode==='k')this.flyPut(g);else this.lay(k,c[0]+this.x,c[1]+this.y,g)}};
/* ---------- ВОРИШКА (второй враг): кадры из vor.bin. k: h стоит, a шажок-прыжок, t бросает банку, x получил молотом, w удирает вправо (победа), f удирает в туман, s бьёт мешком ---------- */
const junk=[];let blackT=0,clinkT=0;
function toss(k,x,y,vx,vy,g){{const L=junk.filter(p=>!p.out);if(L.length>17)L[0].out=1}junk.push({k,x,y,vx,vy,g:g||GY+(Math.random()<.35?rnd(-22,0):rnd(0,120)),a:rnd(0,12),w:rnd(14,34)*(Math.random()<.5?-1:1),r:rnd(0,6.28),b:0,q:0,s:Math.random()*2|0})}
// сколько секунд вес ещё будет опускаться: путь идёт плавной волной, по пройденной доле и времени видно остаток
const downLeft=t=>{const c=st.cur,q=cl((c.posTop-M.see)/Math.max(.05,c.amp||st.ref),.02,.98),el=t-c.tDown;return el*(Math.PI/Math.acos(1-2*q)-1)};
const thief={by:null,k:'h',l:0,u:0,q:1,bx:0,x:0,y:0,nextRam:0,can:null,sp:null,prv:null,fd:0,
  BK(){return D.V.back[0]-D.V.fwd[0]},
  reset(){Object.assign(this,{by:null,k:'h',l:0,u:0,q:1,bx:this.BK(),rx:0,x:this.BK(),y:0,nextRam:0,can:null,held:false,sp:null,prv:null,fd:0,jig:9,wk:'',gone:false})},
  go(k,q=1,u=0,f=11){if(this.sp){this.prv=this.sp;this.px=this.x;this.fd=1;this.fv=f}this.k=k;this.q=q;this.u=u;this.warm(k,u)},
  L(k,l){return D.V.f[l+k]},
  warm(k,u){const L=this.L(k,this.l);if(!L)return;let i=0;while(i<L.length-1&&L[i].t<u)i++;for(let j=i;j<Math.min(L.length,i+5);j++)IM[L[j].n]?.decode?.().catch(()=>{})},
  fr(){const L=this.L(this.k,this.l),lp=this.k==='h';let u=this.u;if(lp)u%=2.4;let i=0;while(i<L.length-1&&L[i+1].t<=u)i++;const j=i+1<L.length?i+1:lp?0:i,g=j===i?0:(j?L[j].t:2.4)-L[i].t,w=g?cl((u-L[i].t)/g):0;return g>.04?[L[i],L[j],w]:[w>.5?L[j]:L[i],null,0]},
  end(){const L=this.L(this.k,this.l);return this.u>=L[L.length-1].t+.03},
  // удар молота: мешок худеет вместе с запасом врага, из него вылетает хлам
  lose(n,pw){const a=this.sp?this.sp[0].s:[800,1200],K=D.V.kinds;for(let i=0;i<n;i++)toss(K[Math.random()*K.length|0],a[0]+this.x+rnd(-30,30),a[1]+rnd(-10,20),rnd(-430,330)*pw,-rnd(700,1250)*Math.sqrt(pw))},
  hit(p){this.lose(p>1.1?4:2+(Math.random()<.4),cl(p,.7,1.15));this.l=ok.v1?Math.min(4,Math.floor(st.near*5)):0;this.rx=this.bx;this.bx=this.BK();this.held=false;this.go('x',1,0,30);X.cue('vor_burst',.06);if(p>1||Math.random()<.6)X.cue('vor_ouch',.12)},
  fall(){this.lose(3,1);if(!ok.v1)return this.leave();this.l=4;this.rx=this.bx;this.bx=0;this.held=false;this.go('w',1,0,30);X.cue('vor_burst',.06);X.cue('vor_ouch',.12);X.cue('vor_scared',1.45);X.cue('vor_jump',1.48);X.cue('vor_runwin',1.76)},
  fly(){this.fall()},nudge(){this.jig=0;X.cue('vor_ouch',.05)},
  leave(){this.l=this.l<3?1:3;this.rx=this.bx-this.BK();this.bx=0;this.go('f');X.cue('vor_jump',.05);X.cue('vor_giggle',.5);X.cue('vor_runfog',.45)},
  // вес брошен: быстрый бросок мимо щита в грудь. Подход брошен, а Done потрёпан: удар мешком
  strikeNow(){if(st.ended){this.l=this.l<3?1:3;this.rx=this.bx-this.BK();this.bx=0;this.go('s');this.slam=false;X.cue('vor_jump',.38);return}
    if(this.can){const c=this.can;c.miss=true;c.fx=c.x;c.fy=c.y;c.t0=now();c.t1=Math.max(c.t1,c.t0+.14);return}
    this.miss=true;this.held=true;if(this.k==='t'&&this.u>.6&&this.u<.84){this.q=1.6;return}this.go('t',1.6,.70,20)},
  throwCan(t,T){const h=D.V.hand;this.held=false;this.can={t0:t,t1:t+T,fx:h[0]+this.x,fy:h[1],x:h[0]+this.x,y:h[1],miss:this.miss,a:0,by:this.by};this.miss=false},
  flight(dt,t){const c=this.can;if(!c)return;const m=hero.at(),G=m.g,tx=c.miss?m.e[0]+14:G[0]+16,ty=c.miss?m.e[1]+104:G[1]-10,T=c.t1-c.t0,k=cl((t-c.t0)/T);c.x=mix(c.fx,tx,k);c.y=mix(c.fy,ty,k)-1373*T*T*k*(1-k);c.a+=dt*28;
    if(k>=1){this.can=null;if(st.over&&!c.miss)return;if(c.miss){hero.drop=1;contact(true);toss('can',tx+8,ty,rnd(60,190),-rnd(120,260))}else{contact(false,c.by);toss('can',tx+10,ty,rnd(180,420),-rnd(260,480))}this.nextRam=t+[1.15,1.28,1.6][st.stage]}},
  step(dt,t){this.u+=dt*this.q;this.jig+=dt;const down=st.phase==='down'&&st.cur&&!st.over,BK=this.BK(),TC=1.24/1.3;
    const near=(hero.mode==='up'&&st.cur&&!st.cur.first&&prog()>.10)||hero.mode==='rel'; // герой замахнулся: подскакивает ближе, под молот
    if(this.k==='x'&&this.u>=1.6||this.k==='a'&&this.end()||this.k==='t'&&this.end()){if(this.k==='a')this.bx=this.hx1;this.go('h',1,0,this.k==='a'?14:8)}
    const free=this.k==='h'||(this.k==='x'&&this.u>.62)||(this.k==='t'&&this.u>1.05&&!this.can);
    if(free&&down&&st.cur.attacked&&!st.cur.hurt&&this.nextRam&&t>=this.nextRam-TC&&(this.by!==st.cur||downLeft(t)>.7)){this.by=st.cur;this.miss=false;this.held=false;this.go('t',1.3);X.cue('vor_rummage',.2)}
    else if(free&&!st.over){const to=near?0:BK;if(Math.abs(this.bx-to)>2&&(near||this.k==='h')){this.hx0=this.bx;const d=to-this.bx;this.hx1=Math.abs(d)<100?to:this.bx+d/2;this.go('a',near?hero.mode==='rel'?2.4:1.45:1.1,0,14)}}
    let x=this.bx;
    if(this.k==='a'){if(hero.mode==='rel')this.q=2.4;x=mix(this.hx0,this.hx1,ss((this.u-.07)/.22));if(this.end())this.bx=this.hx1}
    if(this.k==='t'){if(this.u<.84&&!this.miss&&!down)this.q=2; // вес уже внизу: начатый замах не бросаем, а доводим быстрее (Дима, 01.01)
      if(this.u>=.84&&!this.can&&(this.held||this.u-dt*this.q<.84)){this.throwCan(t,this.miss?.17:.40/1.3)}}
    this.flight(dt,t);
    if('xwfs'.includes(this.k)){x=(this.k==='x'?0:this.bx)+this.rx*Math.exp(-this.u*9)}
    if(this.k==='s'&&!this.slam&&this.u>=.70){this.slam=true;blackT=t;hero.drop=1;hero.hurtT=t;hero.kick=4;shake=26;for(let i=0;i<3;i++)this.lose(1,.8)}
    if(this.jig<.8)x+=22*Math.exp(-this.jig*5)*Math.sin(this.jig*17);
    this.x=x;this.sp=this.fr();this.fd=Math.max(0,this.fd-dt*this.fv);
    const wk=this.sp[0].n;if(wk!==this.wk){this.wk=wk;this.warm(this.k,this.u);if(hero.mode==='rel')for(const l of[this.l,Math.min(4,this.l+1)])for(let i=0;i<4;i++)IM[D.V.f[l+'x'][i].n]?.decode?.().catch(()=>{})}
    if(this.k==='x'&&this.u-dt<.46&&this.u>=.46||this.k==='w'&&this.u-dt<.46&&this.u>=.46){const a=this.sp[0].a;splash(a[0]+x-20,a[1]+4,.5,14);splash(a[0]+x+24,a[1]+6,.5,14)}
    if((this.k==='a'&&this.u-dt*this.q<.27&&this.u>=.27)||(this.k==='w'&&this.u>1.8&&Math.random()<dt*8&&this.sp[0].a[0]<1120)||(this.k==='f'&&this.u>.5&&this.u<1.3&&Math.random()<dt*6)){const a=this.sp[0].a;splash(a[0]+x+rnd(-24,24),a[1]+4,.35,8)}},
  al(){return this.k==='f'?1-ss((this.u-.9)/1.7):1},
  lay(R,al){const [a,b,w]=this.sp,x=this.x;const p=(s,o,xx)=>{if(o>.004){R.globalAlpha=o;put(IM[s.n],xx,0,R)}};
    const f=this.fd>0&&this.prv?this.fd:0;p(a,al,x);if(b&&w>.02)p(b,al*w,x);if(f){p(this.prv[0],al*f,this.k==='h'||this.k==='a'||this.k==='t'?x:this.px)}R.globalAlpha=1},
  mirror(R){if(!this.sp)return;const al=this.al();if(al>.004){R.save();R.translate(0,2*this.sp[0].a[1]+4);R.scale(1,-1);this.lay(R,al);R.restore()}
    for(const p of junk)if(p.y<p.g-6){R.save();R.translate(p.x,2*p.g-p.y);R.scale(1,-1);jput(R,p.k,p.a,0);R.restore()}},
  draw(){if(!this.sp)return;const al=this.al(),a=this.sp[0].a;if(al>.004){shadow(a[0]+this.x,a[1]+3,118,.5*al);this.lay(g,al)}}};
const jput=(R,k,a,rest,s)=>{const n='q_'+k+'_'+String(rest?12+s:((a|0)%12+12)%12).padStart(2,'0'),im=IM[n],c=D.V.q[n];if(im)R.drawImage(im,im.ox-c[0],im.oy-c[1])};
function drawJunk(dt){for(let i=junk.length-1;i>=0;i--)if(junk[i].out>2)junk.splice(i,1);junk.sort((a,b)=>a.g-b.g);for(const p of junk){if(p.out)p.out+=dt*1.4;if(p.q<1){p.vy+=2746*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;p.r+=p.w*.05*dt;const f=p.g-8;
      if(p.y>f&&p.vy>0){p.y=f;if(!p.b){splash(p.x,p.g,.3,7);if(now()-clinkT>.16){clinkT=now();X.cue('vor_ground',0,p.k==='can'||p.k==='canr'?.8:.45)}}p.b++;p.vy*=-.34;p.vx*=.55;p.w*=.5;if(p.vy>-90)p.q=1}}
    if(p.x<-60||p.x>VW+60)continue;shadow(p.x,p.g+2,22,.4*cl(1-(p.g-p.y)/400));g.save();if(p.out)g.globalAlpha=cl(2-p.out);g.translate(p.x,p.q?p.g:p.y);if(p.q)jput(g,p.k,0,1,p.s);else{g.rotate(p.r);jput(g,p.k,p.a,0)}g.restore()}
  const c=foe===thief&&thief.can;if(c){g.save();g.translate(c.x,c.y);jput(g,'can',c.a,0);g.restore()}}
let foe=guard;
function shadow(x,y,r,a){g.save();g.translate(x,y);g.scale(1,.13);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(4,8,12,${a})`);q.addColorStop(1,'rgba(4,8,12,0)');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore()}
// Спарк — общий для всех боёв (spark.js). Здесь только куда ему лететь. В первом повторе он подлетает к врагу, снимает заряд и несёт его к молоту
const target=()=>{if(foe===guard)return[D.gAnchor[0]+guard.x-72,D.gAnchor[1]+guard.y-22];const s=thief.sp?thief.sp[0].s:[756,1294];return[s[0]+thief.x,s[1]]};
const spk=mkSpark({floor:()=>GY,enemy:target,hammer:()=>hero.at().h,home:[233,898],busy:()=>!!(st&&st.over),spark:(x,y)=>sparks(x,y,22,0),cue:k=>{X.cue(k==='grab'?'bot_charge':'bot_zap');if(k==='grab')foe.nudge()}});
function spkStep(dt,t){spk.st=st;spk.M=M;const e=hero.at().e[0]-28,sc=spk.scout();let K;
  if(sc)K=spk.fly();else if(st.phase==='down'&&st.cur&&!st.cur.first&&!st.over)K=[e-34,858,1,-.45,.10] /* выше поднятой решётки */;
  else if(hero.mode==='up'||hero.mode==='rel'){const p=cl(prog());K=[e+mix(4,30,p),mix(896,846,p),1,-.35,.05+.13*p]}
  else if(hero.mode==='hold')K=[e+6,862,1,-.5,.05];else K=[e+14*Math.sin(t*.37),898+10*Math.sin(t*.29+1),1,-.58+.1*Math.sin(t*.43),.06];
  spk.move(K,sc?15:5.2,t,dt)}
/* ---------- ВОДА: отражения рисуем в маленький холст, рябь и круги считает видеокарта ---------- */
const water=(()=>{const WY=1500,WW=1140,WH=890,HZ=1315,FO=2223,rc=document.createElement('canvas'),R=rc.getContext('2d'),gc=document.createElement('canvas');rc.width=WW/2;rc.height=WH/2;
  let gl=null,U={},ok=false,q=1,slow=0,rg=[],next=0,tR;
  const VS='attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS=`precision highp float;varying vec2 p;uniform sampler2D B,M,R,N;uniform float t;uniform vec4 A[24];uniform vec3 C[24];
  vec3 L(vec3 c){return pow(c,vec3(2.2));}
  vec2 nz(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/64.).rg*2.-1.;}
  void main(){vec2 m=texture2D(M,p).rg;if(m.r<.004){gl_FragColor=vec4(0.);return;}
    vec2 px=vec2(p.x*${WW}.-24.,p.y*${WH}.+${WY}.);float D=${FO}.*.95/(px.y-${HZ}.),la=(px.x-546.)*D/${FO}.;vec2 s=vec2(0.);
    vec2 a=nz(px/vec2(70.,9.)),b=nz(px/vec2(26.,4.5)+17.);float w=t*6.283;
    s.y+=.0044*(a.x*cos(w*.8)+a.y*sin(w*.8))+.0028*(b.x*cos(w*1.7)+b.y*sin(w*1.7));s.x+=.0022*(a.y*cos(w*.7)-a.x*sin(w*.7));
    for(int i=0;i<24;i++){vec4 g=A[i];vec3 c=C[i];if(g.w<=0.)continue;vec2 d=vec2(la,D)-g.xy;float r=length(d),Q=c.x*g.z+.02;if(r>Q+3.*c.z)continue;float k=g.z/c.y,e=(r-Q*.72)/(.3*Q+c.z);
      s+=d/max(r,.01)*exp(-e*e)*sin((r-Q)*6.283/c.z)*g.w*pow(max(1.-k,0.),1.5)*min(1.,g.z*12.);}
    float lo=clamp(7.95-D,0.,9.)+.03;vec2 o=vec2(1./${WW}.,1./${WH}.);
    vec3 c=L(texture2D(B,p+o*${FO}.*.35*s).rgb);c*=1.+clamp(s.y*9.,-.45,.9);c+=clamp(s.y-.012,0.,.05)*1.6*vec3(.5,.8,1.);
    vec2 h=p+o*${FO}.*vec2(s.x*lo*.15,2.*s.y*lo*.125);float z=1.5+clamp((px.y-1600.)/90.,0.,7.);vec4 f=vec4(0.);
    f+=texture2D(R,h)*.3+(texture2D(R,h+o*vec2(z*.5,z))+texture2D(R,h-o*vec2(z*.5,z)))*.2+(texture2D(R,h+o*vec2(-z,2.*z))+texture2D(R,h+o*vec2(z,-2.*z)))*.15;
    c=c*(1.-f.a*.8)+L(f.rgb/max(f.a,.01))*f.a*.8;gl_FragColor=vec4(pow(c,vec3(.4545))*m.r,m.r);}`;
  function tex(i,src,rep){const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);return x}
  function init(){try{gc.width=WW*q;gc.height=WH*q;gl=gc.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});if(!gl)return;const P=gl.createProgram();for(const[k,c]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(P,h)}gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');const l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
      for(const n of['B','M','R','N','t','A','C'])U[n]=gl.getUniformLocation(P,n);const nc=document.createElement('canvas');nc.width=nc.height=64;const n2=nc.getContext('2d'),d=n2.createImageData(64,64);for(let i=0;i<d.data.length;i+=4){d.data[i]=Math.random()*256;d.data[i+1]=Math.random()*256;d.data[i+3]=255}n2.putImageData(d,0,0);
      tex(0,IM.water);tex(1,IM.wmask);tR=tex(2,rc);tex(3,nc,true);['B','M','R','N'].forEach((n,i)=>gl.uniform1i(U[n],i));gl.activeTexture(gl.TEXTURE2);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);ok=true}catch(e){console.warn('вода без ряби:',e.message);ok=false}}
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});gc.addEventListener('webglcontextrestored',init);
  const ring=(x,y,amp,big)=>{const D=FO*.95/(y-HZ);if(rg.length>=24){const i=rg.findIndex(r=>!r.big);if(i<0)return;rg.splice(i,1)}rg.push({x:(x-546)*D/FO,y:D,a:0,amp,c:big?.62:.42,l:big?1.9:.75,w:big?.085:.045,big:!!big})};
  const A=new Float32Array(96),C=new Float32Array(72);
  return{init,ring,get ok(){return ok},
    begin(){R.setTransform(1,0,0,1,0,0);R.clearRect(0,0,rc.width,rc.height);R.setTransform(.5,0,0,.5,12,-WY/2);R.globalAlpha=1;return R},
    draw(t,dt){for(let i=rg.length-1;i>=0;i--){rg[i].a+=dt;if(rg[i].a>=rg[i].l)rg.splice(i,1)}next-=dt;if(next<0){next=rnd(.02,.075);if(rg.filter(r=>!r.big).length<16)ring(rnd(-10,1100),1560+790*Math.pow(Math.random(),1.3),.03*rnd(.35,1))}
      if(!ok){g.drawImage(IM.water,-24,WY);g.globalAlpha=.45;g.drawImage(rc,-24,WY,WW,WH);g.globalAlpha=1;return}
      A.fill(0);rg.slice(0,24).forEach((r,i)=>{A.set([r.x,r.y,r.a,r.amp],i*4);C.set([r.c,r.l,r.w],i*3)});gl.viewport(0,0,gc.width,gc.height);gl.uniform1f(U.t,t%1000);gl.uniform4fv(U.A,A);gl.uniform3fv(U.C,C);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,rc);gl.drawArrays(gl.TRIANGLES,0,3);g.drawImage(gc,-24,WY,WW,WH);
      slow=fps<42?slow+dt:0;if(slow>2.5&&q>.5){q*=.7;slow=0;gc.width=WW*q;gc.height=WH*q}}}})();
// всплеск: капли из-под подошвы, k — сила 0..1
function splash(x,y,k,n){water.ring(x,y,.085*k,1);setTimeout(()=>water.ring(x,y,.05*k,1),130);for(let i=0;i<n;i++){const a=rnd(0,6.283),s=rnd(.25,.95)*k*280;fx.push({k:2,x:x+Math.cos(a)*24,y:y+Math.sin(a)*4,g:y+Math.sin(a)*7,vx:Math.cos(a)*s,vy:-rnd(.35,1.7)*Math.sqrt(k)*280,l:.8,a:0,r:rnd(.6,2.1)})}}
const RAIN=Array.from({length:46},()=>({x:rnd(-60,1150),y:rnd(0,2400),v:rnd(2800,4400),l:rnd(45,105)}));
function rain(dt){g.strokeStyle='rgba(170,205,225,.085)';g.lineWidth=1.6;g.beginPath();for(const r of RAIN){r.y+=r.v*dt;r.x-=r.v*.06*dt;if(r.y>2420){r.y=rnd(-160,-60);r.x=rnd(0,1230)}g.moveTo(r.x,r.y);g.lineTo(r.x-.06*r.l,r.y+r.l)}g.stroke()}
/* ---------- ЧАСТИЦЫ ---------- */
const fx=[],plates=[];
function sparks(x,y,n,d){for(let i=0;i<n;i++)fx.push({k:0,x,y,vx:(d*rnd(.1,1)+rnd(-.8,.8))*560,vy:rnd(-1.1,.45)*620,l:rnd(.25,.75),a:0})}
function burst(x,y){for(let i=0;i<90;i++){const a=-1.15+rnd(-.75,.75),v=rnd(.15,1)**1.4*1500;fx.push({k:0,x:x+rnd(-14,14),y:y+rnd(-10,10),vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.25,.9),a:0})}}
function puff(x,y,vx,vy,l,c,al,r){fx.push({k:1,x,y,vx,vy,l,a:0,c,al,r,s:PU[c]||(PU[c]=mkPuff(c))})}
const PU={};function mkPuff(c){const q=document.createElement('canvas');q.width=q.height=96;const h=q.getContext('2d');for(let i=0;i<14;i++){const x=48+rnd(-20,20),y=48+rnd(-20,20),r=rnd(12,28),w=h.createRadialGradient(x,y,0,x,y,r);w.addColorStop(0,`rgba(${c},.28)`);w.addColorStop(1,`rgba(${c},0)`);h.fillStyle=w;h.fillRect(0,0,96,96)}return q}
function dust(x,y){for(let i=0;i<5;i++)puff(x+rnd(-20,20),y+rnd(-20,20),rnd(-60,130),rnd(-90,10),.8,'140,140,138',.5,34)}
function drop(s){for(const n of s===1?['brow','belt_L']:['top_L','top_R']){const p=D.plate[n];plates.push({im:IM['g9_'+n+'_00'],c:p,x:p[0]+guard.x,y:p[1]+guard.y,vx:rnd(-190,40),vy:rnd(-820,-560),a:0,w:rnd(4,8)*(Math.random()<.5?-1:1),g:GY+rnd(-4,40)})}}
function drawFx(dt){for(const p of plates){if(!p.rest){p.vy+=2700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;p.x=cl(p.x,60,VW-60);if(p.y>p.g-14&&p.vy>0){if(p.vy>300)splash(p.x,p.g,.55,12);p.y=p.g-14;p.vy*=-.32;p.vx*=.5;p.w*=.4;if(Math.abs(p.vy)<70){p.rest=1;p.f=0;p.a0=p.a}}}else if(p.f<1){p.f=Math.min(1,p.f+dt*5);const q=Math.round(p.a0/Math.PI)*Math.PI;p.a=mix(p.a0,q,p.f)}
    shadow(p.x,p.g,46,.4);const c=D.gCrop,fl=p.rest?mix(1,.5,p.f):1;g.save();g.translate(p.x,p.y+(p.rest?8*p.f:0));g.scale(1,fl);g.rotate(p.a);put(p.im,c[0]-p.c[0],c[1]-p.c[1]);g.restore()}
  for(let i=fx.length-1;i>=0;i--){const p=fx[i];p.a+=dt;if(p.a>p.l){fx.splice(i,1);continue}const k=p.a/p.l;if(p.k===2)continue;if(p.k){p.x+=p.vx*dt;p.y+=p.vy*dt*(1-.4*k);const r=p.r*(1+2.2*Math.sqrt(k));g.globalAlpha=p.al*Math.min(1,k*8)*(1-k)**1.2;g.drawImage(p.s,p.x-r,p.y-r,2*r,2*r)}}
  g.globalAlpha=1;g.globalCompositeOperation='lighter';g.lineCap='round';for(const p of fx)if(p.k===2){p.vy+=2744*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>p.g&&p.vy>0){p.a=9;continue}g.strokeStyle=`rgba(150,185,205,${(.35+p.r*.22)*(1-p.a/p.l)})`;g.lineWidth=p.r*1.5;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+p.vx*.014,p.y+p.vy*.014);g.stroke()}
  for(const p of fx)if(!p.k){p.vy+=1700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>GY){if(p.vy>420&&Math.random()<.25)water.ring(p.x,GY+rnd(-8,20),.02);p.y=GY;p.vy*=-.35;p.vx*=.6}const k=1-p.a/p.l;g.strokeStyle=`rgba(255,${120+110*k|0},${40+90*k*k|0},${k})`;g.lineWidth=1.5+2.6*k;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.022,p.y-p.vy*.022);g.stroke()}g.globalCompositeOperation='source-over'}
/* ---------- СОБЫТИЯ: рисуем здесь, считаем и озвучиваем в index.html ---------- */
function impact(weak){const r=X.impact(weak);if(!r)return;const pw=r.pw,u=hero.s,h=u?hero.at().h:D.heroBy.u[hero.idx(112)].h;
  if(pw<.5&&!r.kill){sparks(h[0]+18,h[1]+10,14,1);foe.nudge();return}
  if(u&&r.kill&&foe===guard){shake=26;burst(h[0]+34,h[1]-6);dust(h[0]+20,h[1]);for(let i=r.stage;i<2;i++)drop(i+1);guard.fly();return}
  shake=16*pw;sparks(h[0]+26,h[1]+16,Math.round((r.crit?80:46)*pw),1.5);dust(h[0]+30,h[1]+10);
  if(foe===guard){if(r.from<1&&r.stage>=1)drop(1);if(r.from<2&&r.stage>=2)drop(2)}spk.ev('hit',.7*pw);if(!r.kill&&(r.stage>r.from||r.crit))spk.ev(spk.tr++%2?'loop':'spin',1,.43);
  if(r.kill){foe.fall();spk.ev('spin',1,.5);spk.ev('hop',1,1.7);setTimeout(()=>{hero.pend=null;hero.mode='rest'},1000);return}foe.hit(foe===thief&&r.crit?1.15:pw)}
function contact(forced,by){if(st.over&&!forced)return;const c=by||st.rep,m=hero.at().g;
  if(forced||(c&&c.broke&&!c.hurt)){hero.hurtT=now();hero.kick=2.6;shake=14;spk.ev('break');X.hurt(c);return}
  sparks(m[0],m[1],st.stage===2?10:22,-1);hero.kick=st.stage===2?.5:1;shake=Math.max(shake,st.stage===2?3:6);spk.ev('duck',st.stage===2?.6:1);X.block(c)}
let lt=0,cw=0,chh=0;function frame(ms){requestAnimationFrame(frame);if(!D||!X||!cv.offsetParent&&!cv.getClientRects().length)return;st=X.st();if(!st)return;if(Math.abs(cv.clientWidth-cw)>1||Math.abs(cv.clientHeight-chh)>1){cw=cv.clientWidth;chh=cv.clientHeight;size()}const t=now(),dt=cl(t-lt||.016,.001,.05);lt=t;fps+=(1/dt-fps)*.03;
  hero.step(dt,t);foe.step(dt,t);spkStep(dt,t);shake*=Math.exp(-dt*9);const sx=shake*Math.sin(t*83),sy=shake*Math.sin(t*67);
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#24343f';g.fillRect(0,0,cv.width,cv.height);g.setTransform(sc,0,0,sc,ox+sx*sc,oy+sy*sc);const b=IM.bg;if(b&&b.complete&&b.naturalWidth){g.drawImage(b,-24,-24);const top=(-oy/sc),bot=(cv.height-oy)/sc;if(top<-24){g.fillStyle=D.top;g.fillRect(-60,top-40,VW+120,-24-top+42)}if(bot>VH+24){g.fillStyle=D.bot;g.fillRect(-60,VH+22,VW+120,bot-VH+60)}
    const R=water.begin();spk.draw(R,true);foe.mirror(R);for(const p of plates){const c=D.gCrop;R.save();R.translate(p.x,2*p.g-p.y);R.scale(1,p.rest?-mix(1,.5,p.f):-1);R.rotate(p.a);put(p.im,c[0]-p.c[0],c[1]-p.c[1],R);R.restore()}hero.mirror(R);R.lineCap='round';for(const p of fx)if(!p.k&&p.y<GY){const k=1-p.a/p.l;R.strokeStyle=`rgba(255,170,80,${k})`;R.lineWidth=2+3*k;R.beginPath();R.moveTo(p.x,2*GY-p.y);R.lineTo(p.x-p.vx*.022,2*GY-p.y+p.vy*.022);R.stroke()}water.draw(t,dt)}
  for(const q of D.feet)shadow(q[0],q[1]+3,62,.5);const front=spk.scout();if(!front)spk.draw(g);if(foe===thief)foe.draw();hero.draw(t);if(foe===guard)foe.draw();drawJunk(dt);if(front)spk.draw(g);g.globalCompositeOperation='lighter';spk.carry(g);spk.glow(g,target());g.globalCompositeOperation='source-over';g.globalAlpha=1;drawFx(dt);rain(dt);
  if(hero.hurtT&&t-hero.hurtT<.6){g.setTransform(1,0,0,1,0,0);const k=1-(t-hero.hurtT)/.6,q=g.createRadialGradient(cv.width/2,cv.height*.5,cv.width*.35,cv.width/2,cv.height*.5,cv.height*.6);q.addColorStop(0,'rgba(190,30,10,0)');q.addColorStop(1,`rgba(190,30,10,${.6*k})`);g.fillStyle=q;g.fillRect(0,0,cv.width,cv.height)}
  if(blackT){const k=ss((t-blackT-.04)/.5);g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(0,0,0,${k})`;g.fillRect(0,0,cv.width,cv.height)}
  if(!st.over)gauge()}
// палочка справа. При ровном опускании датчик недосчитывает путь (ускорения почти нет), и палочка застревала на середине, а потом падала.
// Ошибка от повтора к повтору похожа: запоминаем, где палочка оказалась, когда вес уже внизу, и растягиваем путь вниз на эту величину. На счёт и удары не влияет
const G={};
function gaugePos(){
  const now=performance.now()/1000,f=st.phase,p=prog();if(G.st!==st)Object.assign(G,{st,y:0,end:0,n:0,ph:'rest',p:0,top:0,p0:0,t:now});
  const dt=Math.min(.1,now-G.t);G.t=now;let y=f==='rest'?0:cl(p,0,1.08);
  if(f==='down'){if(G.ph!=='down'){G.top=G.y;G.p0=p}y=Math.min(G.y,G.top*(1-cl((G.p0-p)/Math.max(.25,G.p0-G.end))))}
  else if(G.ph==='down'&&Math.abs(G.p)<.9)G.end=G.n++?(G.end+G.p)/2:G.p*.6;
  G.y+=(y-G.y)*(1-Math.exp(-dt*(f==='rest'?9:25)));G.ph=f;G.p=p;return G.y}
function gauge(){const d=cv.width/390,x=cv.width-17*d,h=cv.height*.17,y1=cv.height*.57,p=gaugePos();g.setTransform(1,0,0,1,0,0);g.fillStyle='#0008';g.fillRect(x,y1-h,6*d,h);g.fillStyle='#ffc549';g.fillRect(x-4*d,y1-h*X.rel-1*d,14*d,2*d);g.fillStyle=st.phase==='down'?(hero.drop>.4?'#ff7a5c':'#7fd6a0'):'#e8edf0';g.fillRect(x-3*d,y1-h*p-3*d,12*d,6*d)}
requestAnimationFrame(frame);
/* ---------- ЗАГРУЗКА (план 9.32). Файл = [длина описания][описание][картинки подряд].
   До старта нужны b0 (улица, Спарк, каждый второй кадр героя) и враг: g0 (целый охранник) или v0 (Воришка с полным мешком).
   Остальное докачивается во время отсчёта и подхода; порядок решает getBin в load.js. Пока части нет, показываем то, что есть ---------- */
let loading=null;const got={},ok={};
const part=async(k,use)=>{for(;;)try{const d=await unpack(await getBin(k+'.bin?v='+FL[k][0],FL[k][1],n=>{got[k]=n}));await base;use(d);ok[k]=true;return}catch(e){if(!loading)return;console.warn(k,'докачивается:',e.message);await new Promise(r=>setTimeout(r,5000))}};
let base=null;
const flow=async()=>{for(let i=0;i<6;i++)try{const b=await getBin('flow_u.bin?v='+FL.flow_u[0],FL.flow_u[1]);await base;const c=D.mCrop,h=D.heroCrop;await SM.load(b,{x:c[0]-h[0],y:c[1],w:h[2],h:806,gy:2*GY-h[1],dx:h[0]});return}catch(e){if(!loading)return;console.warn('flow_u',e.message);await new Promise(r=>setTimeout(r,5000))}};
function load(){return loading||(loading=(async()=>{
  base=(async()=>{const d=await unpack(await getBin('b0.bin?v='+FL.b0[0],FL.b0[1],n=>{got.b0=n}));
    d.all=d.heroBy;d.heroBy={};for(const k in d.all)d.heroBy[k]=d.all[k].filter((_,i,L)=>i%2===0||i===L.length-1);
    spk.info(d.spk);await spk.warm();D=d;VW=D.W;VH=D.H;GY=D.ground;water.init();hero.last=hero.meta();ok.b0=true})();
  part('g0',()=>{});flow();part('spark_u',d=>spk.lids(d.lids));part('v0',d=>{D.V=d.V});part('b1',()=>{D.heroBy=D.all});part('g1',()=>{});part('v1',()=>{});part('super',d=>{D.su=d.su;D.suSteps=d.suSteps;D.fly=d.fly});
  await base})().catch(e=>{loading=null;throw e}))}
// сколько скачано из нужного для старта в этом месте
const prog0=v=>{const e=v?'v0':'g0';return Math.min(.99,((got.b0||0)+(got[e]||0))/(FL.b0[1]+FL[e][1]))};
async function unpack(all){const n=new DataView(all).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,n))),L=d.files.filter(([name,x,y,o,len])=>!/^(s[po]_\d|lids)/.test(name)||spk.add(name,x,y,new Uint8Array(all,4+n+o,len)));
  const one=async()=>{while(L.length){const [name,x,y,o,len]=L.shift();await new Promise((ok,no)=>{const i=new Image();i.onload=()=>{i.ox=x;i.oy=y;IM[name]=i;ok()};i.onerror=()=>no(Error(name));const b=new Uint8Array(all,4+n+o,len),B=new Blob([b],{type:b[0]===82?'image/webp':'image/avif'});if(/^m?(u|s\d|S)_/.test(name)){i.src_=B;i.nm=name}i.src=URL.createObjectURL(B)})}};
  await Promise.all(Array.from({length:8},one));return d}
return{load,get ready(){return!!D},get sup(){return!!ok.super},get vor(){return!!ok.v0},get grd(){return!!ok.g0},prog:prog0,get thief(){return foe===thief},pick(v){foe=ok.v0&&(v||!ok.g0)?thief:guard},get fps(){return Math.round(fps)},init(x){X=x;M=x.M},reset(){if(!D)return;st=X.st();hero.reset();hero.last=hero.meta();foe.reset();spk.put(96,720);junk.length=0;blackT=0;fx.length=0;plates.length=0;shake=0},
  go(m,weak){st=X.st();if(D)hero.go(m,weak)},down(t){foe.nextRam=t+.95},punish(){if(D)foe.strikeNow();else X.hurt(X.st().rep)},away(){foe.leave()},_:{hero,SM,FR,guard,thief,spk,junk,frame,water,splash,fx}}
})();
