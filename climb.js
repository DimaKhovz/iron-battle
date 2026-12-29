/* Подъём по пожарной лестнице (план 9.20). Те же вызовы, что у боя (Fight), правила — в index.html.
   Стена и небо считает видеокарта, Done с лестницей — кадры из climb.bin, последний повтор — ролик climb_final.mp4. */
'use strict';
window.Climb=(()=>{
const VER='9f563a76b',BYTES=16402076;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=x=>{x=cl(x);return x*x*(3-2*x)},now=()=>performance.now()/1000,rnd=(a,b)=>a+Math.random()*(b-a);
const cv=document.querySelector('#climb'),g=cv.getContext('2d',{alpha:false});
let D=null,X=null,M=null,st=null,sc=1,ox=0,oy=0,shake=0,lt=0,cw=0,ch=0,fps=60;
const STEP=.48,TOP=48,WAIT=84,JERK=101,END=122.4,NMIN=-4; // одно подтягивание = 0,48 м; кадры: верх, стоит на ступеньке, рывок на руках, конец
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);sc=Math.max(cv.width/1080,cv.height/2330);ox=(cv.width-1080*sc)/2;oy=cl(cv.height*.5-1290*sc,cv.height-2468*sc,-112*sc);cw=cv.clientWidth;ch=cv.clientHeight}
addEventListener('resize',()=>D&&size());
/* ---------- СТЕНА: настоящая плоскость в пространстве, камера едет вдоль неё ---------- */
const TH=Math.PI/6,F=1280.4,CY=-2.28,YAW=-5*Math.PI/180,wx=[Math.cos(YAW),Math.sin(YAW)],PW=[.024-Math.sin(YAW)*.18,Math.cos(YAW)*.18],PL=[.024,0];
const wall=(()=>{const gc=document.createElement('canvas');let gl=null,ok=false,U,T={},buf;
  const VS='attribute vec4 p;attribute vec2 t;varying vec2 q;void main(){q=t;gl_Position=p;}',FS='precision mediump float;varying vec2 q;uniform sampler2D s;uniform float a;void main(){vec4 c=texture2D(s,q);gl_FragColor=c*a;}';
  function init(){try{gl=gc.getContext('webgl2',{alpha:false,antialias:true,depth:false});if(!gl)throw Error('нет webgl2');const P=gl.createProgram();for(const[k,c]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,c);gl.compileShader(h);gl.attachShader(P,h)}gl.bindAttribLocation(P,0,'p');gl.bindAttribLocation(P,1,'t');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);U=gl.getUniformLocation(P,'a');
      buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,4,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,16);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      const an=gl.getExtension('EXT_texture_filter_anisotropic');gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      for(const n of['sky','tile','top','krep','hook']){const x=T[n]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,D.im[n]);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)}
      ok=true}catch(e){console.warn('стена:',e.message);ok=false}}
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});gc.addEventListener('webglcontextrestored',init);
  const clip=(X0,Y0,Z)=>{const px=(540*Z+F*X0)*sc+ox*Z,py=(960*Z-F*Y0)*sc+oy*Z;return[2*px/cv.width-Z,Z-2*py/cv.height,0,Z]};
  const pt=(P,u,v,c)=>{const x=P[0]+u*wx[0],y=P[1]+u*wx[1]-CY,z=v-c;return clip(x,z*Math.cos(TH)-y*Math.sin(TH),y*Math.cos(TH)+z*Math.sin(TH))};
  function quad(n,A,a=1){gl.bindTexture(gl.TEXTURE_2D,T[n]);gl.uniform1f(U,a);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A.flat(2)),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  function plane(n,P,u0,u1,v0,v1,c){const lo=c-1.9,hi=c+9;if(v1<lo||v0>hi)return;const b=Math.max(v0,lo),t=1-(b-v0)/(v1-v0);quad(n,[[pt(P,u0,v1,c),[0,0]],[pt(P,u1,v1,c),[1,0]],[pt(P,u0,b,c),[0,t]],[pt(P,u1,b,c),[1,t]]])}
  return{init,pt,get ok(){return ok},
    draw(c,n){const W=D.wall,R=n*STEP;if(!ok){g.fillStyle='#2b3b47';g.fillRect(0,0,cv.width,cv.height);return}
      if(gc.width!==cv.width||gc.height!==cv.height){gc.width=cv.width;gc.height=cv.height}gl.viewport(0,0,gc.width,gc.height);gl.clearColor(.13,.2,.25,1);gl.clear(gl.COLOR_BUFFER_BIT);
      quad('sky',[[clip(-540/F,850/F,1),[0,0]],[clip(540/F,850/F,1),[1,0]],[clip(-540/F,-1510/F,1),[0,1]],[clip(540/F,-1510/F,1),[1,1]]]);
      const H=W.tile[1]-W.tile[0],T0=W.tile[1]+R;for(let k=0;k<12;k++){const v1=T0-k*H;if(v1<c-1.9)break;plane('tile',PW,W.u[0],W.u[1],v1-H,v1,c)}
      plane('top',PW,W.u[0],W.u[1],W.top[0]+R,W.top[1]+R,c);
      for(let k=-1;k<14;k++)plane('krep',PW,W.krep[0],W.krep[1],W.krep[2]+R-k*4*STEP,W.krep[3]+R-k*4*STEP,c);
      plane('hook',PL,W.hook[0],W.hook[1],W.hook[2]+R,W.hook[3]+R,c);g.drawImage(gc,0,0)},
    // линия, выше которой лестницы в кадре Done уже нет: там её настоящий верх с загибом
    cut(c,n){const v=D.wall.cut+n*STEP,L=[-1.5,1.5].map(u=>pt(PL,u,v,c)).map(p=>[(p[0]/p[3]+1)/2*cv.width,(1-p[1]/p[3])/2*cv.height]);return Math.max(L[0][1],L[1][1])>0?L:null}}})();
/* ---------- КАДРЫ Done: раскодированными держим только ближайшие ---------- */
const fr={bmp:new Map(),busy:new Set(),
  idx(f){const A=D.F;let a=0,b=A.length-1;while(b-a>1){const m=a+b>>1;A[m]<=f?a=m:b=m}return Math.abs(A[a]-f)<=Math.abs(A[b]-f)?a:b},
  need(i){if(this.bmp.has(i)||this.busy.has(i)||this.busy.size>5)return;this.busy.add(i);createImageBitmap(D.fb[i]).then(b=>{this.busy.delete(i);this.bmp.set(i,b)}).catch(()=>this.busy.delete(i))},
  ahead(f,sp){const N=D.F.length,W=[this.idx(f)];for(let k=1;k<=7;k++){let q=f+sp*k/45;if(q>END)q-=END;W.push(this.idx(q))}W.push(0,1);const keep=new Set(W);W.forEach(i=>this.need(i));if(this.bmp.size>22)for(const [i,b] of this.bmp){if(this.bmp.size<=16)break;if(!keep.has(i)&&Math.abs(i-W[0])>3){b.close();this.bmp.delete(i)}}},
  get(f){const i=this.idx(f);if(this.bmp.has(i))return i;let best=-1,d=1e9;for(const k of this.bmp.keys()){const e=Math.abs(D.F[k]-f);if(e<d){d=e;best=k}}return best}};
/* ---------- ДВИЖЕНИЕ ---------- */
const prog=()=>st&&st.cur?(M.pos-st.cur.p0)/st.ref:0;
const S={f:0,n:0,mode:'hang',rate:30,rel:false,go:false,hard:null,hurt:false,idle:0,fade:0,prev:null,flash:-9,amp:0,film:0,sag:0,sagV:0};
const zf=p=>{const L=D.pull;let i=1;while(i<L.length-1&&L[i][0]<p)i++;const a=L[i-1],b=L[i];return mix(a[1],b[1],cl((p-a[0])/(b[0]-a[0]||1)))}; // доля пути веса -> кадр подтягивания
const EV=[[53,()=>X.cue('climb_creak',0,1.2)],[64,()=>X.cue('climb_hand',0,1.6)],[76,()=>{X.cue('climb_hand',0,1.6);X.cue('climb_step',.02,1.8)}],[WAIT+1,()=>{X.cue('climb_snap',0,.85);X.cue('climb_step',0,1.2);shake=Math.max(shake,7)}],[91,()=>{X.cue('climb_snap',0,.9);shake=Math.max(shake,9)}],
  [JERK-1,()=>{const h=S.hard;X.cue('climb_jerk',0,h?1:.6);S.sagV+=h?260:110;shake=Math.max(shake,h?24:10);if(h){S.hard=null;S.hurt=now();if(!st.ended)X.hurt(h)}else if(Math.random()<.4)X.cue('done_hurt',.03,.3)}],[117,()=>X.cue('climb_debris',0,2.5)]];
function flash(a){S.flash=now();S.amp=a}
function wrap(){S.prev=S.f;S.f=0;S.n--;S.mode='hang';S.idle=0;S.fade=.12;
  if(S.n<NMIN){S.n=NMIN;flash(1);X.cue('climb_thunder',.25,.7)}} // последний повтор не дожат: пока ослепила молния, он снова на последней ступеньке перед крышей
function adv(dt,rate,to){const a=S.f;S.f=Math.min(to,a+rate*dt);for(const e of EV)if(a<e[0]&&S.f>=e[0])e[1]()}
function top(){S.go=false;S.c=st.rep;const r=X.impact(S.weak);S.mode='sw';if(r&&r.kill)film()}
function film(){if(S.film)return;S.film=now();S.mode='film';flash(1.6);const v=D.v;S.vt=0;try{v.currentTime=0;const p=v.play();p&&p.catch(()=>{S.film=-1})}catch(e){S.film=-1}X.film()}
function step(dt,t){
  const up=st.phase==='up',first=st.cur&&st.cur.first;if(st.won&&!S.film)film();
  if(S.mode==='film'){S.f=Math.min(WAIT,S.f+30*dt);return}
  if(S.mode==='hang'){S.idle+=dt;S.f=st.over?0:3-3*Math.cos(S.idle*1.5);if((up||S.rel)&&!st.over){S.mode='pull';S.said=false;X.cue('climb_creak',0,1.6)}}
  if(S.mode==='pull'){
    if(S.rel){adv(dt,Math.max(26,(TOP-S.f)/.22),TOP);if(S.f>=TOP){S.rel=false;top()}}
    else if(up||st.phase==='top'){const T=Math.min(TOP-1,zf(cl((prog()+Math.max(0,M.v)/st.ref*.05)*(first?.92:1),0,1)));S.f+=cl((T-S.f)*(1-Math.exp(-dt*16)),-60*dt,140*dt);if(!S.said&&S.f>33){S.said=true;X.cue('climb_strain',0,st.fatigued?2:1.3)}}
    else{S.f-=dt*40;if(S.f<=14){S.prev=S.f;S.f=0;S.mode='hang';S.idle=0;S.fade=.12}}} // не дотянул: опустился обратно
  else if(S.mode==='sw'){const c=st.rep,late=up&&c&&c!==S.c;
    // переставил руки, встал на ступеньку и ждёт: она ломается, когда ты почти опустился, и он повисает вместе с тобой
    const q=st.phase==='down'&&c?(c.posTop-M.pos)/Math.max(.05,c.amp||st.ref):0,go=S.hard||st.phase==='rest'||up||q>.45||st.over;if(go&&S.f>=TOP+6)S.go=true;
    const rate=late?80:S.hard?S.f<WAIT?150:45:S.go&&S.f<WAIT?48:30;adv(dt,rate,S.go?END:WAIT);if(S.f>=END-.01)wrap()}
  S.sagV+=(-190*S.sag-15*S.sagV)*dt;S.sag+=S.sagV*dt}
/* ---------- КАРТИНКА ---------- */
const RAIN=Array.from({length:120},(_,i)=>({x:rnd(-60,1150),y:rnd(0,2500),k:i%9===0?2:i%3===0?1:0,v:rnd(.85,1.15)}));
function rain(dt){g.setTransform(sc,0,0,sc,ox,oy);for(const [k,w,a,v,l] of[[0,1.8,.17,2300,55],[1,2.4,.21,3100,100],[2,4.2,.13,4600,190]]){g.strokeStyle=`rgba(190,218,235,${a})`;g.lineWidth=w;g.beginPath();for(const r of RAIN)if(r.k===k){const s=v*r.v;r.y+=s*dt;r.x-=s*.05*dt;if(r.y>2560){r.y=rnd(-100,80);r.x=rnd(0,1230)}g.moveTo(r.x,r.y);g.lineTo(r.x-.05*l,r.y+l)}g.stroke()}}
function done(f,al,cut){const i=fr.get(f);if(i<0)return;const m=D.fm[i];g.save();if(cut){g.setTransform(1,0,0,1,0,0);g.beginPath();g.moveTo(-9,cut[0][1]);g.lineTo(cut[0][0],cut[0][1]);g.lineTo(cut[1][0],cut[1][1]);g.lineTo(cv.width+9,cut[1][1]);g.lineTo(cv.width+9,cv.height+9);g.lineTo(-9,cv.height+9);g.clip()}
  const sx=shake*Math.sin(now()*83),sy=shake*Math.sin(now()*67)+S.sag;g.setTransform(sc,0,0,sc,ox+sx*sc,oy+sy*sc);g.globalAlpha=al;const b=fr.bmp.get(i);g.drawImage(b,m[0],m[1],b.width/D.q,b.height/D.q);g.restore();return i}
let next=now()+rnd(9,16);
function frame(ms){requestAnimationFrame(frame);if(!D||!X||!X.on()||!cv.getClientRects().length)return;st=X.st();if(!st)return;if(Math.abs(cv.clientWidth-cw)>1||Math.abs(cv.clientHeight-ch)>1)size();
  const t=now(),dt=cl(t-lt||.016,.001,.05);lt=t;fps+=(1/dt-fps)*.03;step(dt,t);shake*=Math.exp(-dt*8);S.fade=Math.max(0,S.fade-dt);
  const v=D.v;if(S.film>0&&!S.vt&&(v.readyState>1&&v.currentTime>.01)&&t-S.film>.07)S.vt=t;if(S.film>0&&!S.vt&&t-S.film>2.5)S.film=-1;
  if(S.vt){const W=v.videoWidth,H=v.videoHeight,k=Math.max(cv.width/W,cv.height/H);g.setTransform(1,0,0,1,0,0);g.drawImage(v,(cv.width-W*k)*.58,(cv.height-H*k)*.5,W*k,H*k)}
  else{const sp=S.mode==='pull'?Math.max(12,Math.abs(M.v)/st.ref*34):S.mode==='hang'?6:40;fr.ahead(S.f,sp);const i=fr.get(S.f),c=i<0?D.c[0]:D.c[i];
    wall.draw(c-(shake*Math.sin(t*67)+S.sag)/F*2,S.n);const cut=wall.ok?wall.cut(c,S.n):null;
    if(S.fade>0){done(S.prev,1,cut);done(S.f,1-S.fade/.12,cut)}else done(S.f,1,cut);rain(dt);
    const a=g.createRadialGradient(cv.width/2,cv.height*.48,cv.height*.28,cv.width/2,cv.height*.48,cv.height*.66);a.addColorStop(0,'rgba(4,8,12,0)');a.addColorStop(1,'rgba(4,8,12,.62)');g.setTransform(1,0,0,1,0,0);g.fillStyle=a;g.fillRect(0,0,cv.width,cv.height);
    if(S.hurt&&t-S.hurt<.6){const k=1-(t-S.hurt)/.6,q=g.createRadialGradient(cv.width/2,cv.height*.5,cv.width*.35,cv.width/2,cv.height*.5,cv.height*.6);q.addColorStop(0,'rgba(190,30,10,0)');q.addColorStop(1,`rgba(190,30,10,${.55*k})`);g.fillStyle=q;g.fillRect(0,0,cv.width,cv.height)}
    if(t>next&&!st.over){next=t+rnd(14,28);flash(rnd(.18,.34));X.cue('climb_thunder',rnd(.7,1.6),.3)}}
  const u=t-S.flash,hold=S.film>0&&!S.vt;if(u<.5||hold){const k=(hold?1:u<.04?u/.04:u<.09?1:u<.13?.55:u<.17?.8:Math.exp(-(u-.17)*9))*Math.min(1,S.amp);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='color-dodge';g.fillStyle=`rgba(150,170,185,${.8*k})`;g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='source-over';g.fillStyle=`rgba(228,244,255,${.93*k**2.2})`;g.fillRect(0,0,cv.width,cv.height)}
  if(!st.over)gauge()}
const G={};
function gaugePos(){const t=now(),f=st.phase,p=prog();if(G.st!==st)Object.assign(G,{st,y:0,end:0,n:0,ph:'rest',p:0,top:0,p0:0,t}); // как палочка в бою (fight.js)
  const dt=Math.min(.1,t-G.t);G.t=t;let y=f==='rest'?0:cl(p,0,1.08);if(f==='down'){if(G.ph!=='down'){G.top=G.y;G.p0=p}y=Math.min(G.y,G.top*(1-cl((G.p0-p)/Math.max(.25,G.p0-G.end))))}else if(G.ph==='down'&&Math.abs(G.p)<.9)G.end=G.n++?(G.end+G.p)/2:G.p*.6;
  G.y+=(y-G.y)*(1-Math.exp(-dt*(f==='rest'?9:25)));G.ph=f;G.p=p;return G.y}
function gauge(){const d=cv.width/390,x=cv.width-17*d,h=cv.height*.17,y1=cv.height*.57,p=gaugePos();g.setTransform(1,0,0,1,0,0);g.fillStyle='#0008';g.fillRect(x,y1-h,6*d,h);g.fillStyle='#ffc549';g.fillRect(x-4*d,y1-h*X.rel-1*d,14*d,2*d);g.fillStyle=st.phase==='down'?'#7fd6a0':'#e8edf0';g.fillRect(x-3*d,y1-h*p-3*d,12*d,6*d)}
requestAnimationFrame(frame);
/* ---------- ЗАГРУЗКА ---------- */
let loading=null;
function load(onP){return loading||(loading=(async()=>{
  const parts=[];let got=0;for(const f of['climb.bin','climb2.bin']){const r=await fetch(f+'?v='+VER);if(!r.ok)throw Error(r.status);const rd=r.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onP(Math.min(.8,got/BYTES*.8))}}
  if(got!==BYTES)throw Error('climb.bin '+got);const all=await new Blob(parts).arrayBuffer(),n=new DataView(all).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,n)));
  const blob=k=>{const[o,l]=d.files[k];return new Blob([new Uint8Array(all,4+n+o,l)],{type:'image/webp'})};d.fb=d.F.map((_,i)=>blob('k'+i));d.im={};for(const k of['sky','tile','top','krep','hook'])d.im[k]=await createImageBitmap(blob(k),{premultiplyAlpha:'premultiply'});
  const vr=await fetch('climb_final.mp4?v='+VER);if(!vr.ok)throw Error(vr.status);const v=d.v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=URL.createObjectURL(new Blob([await vr.arrayBuffer()],{type:'video/mp4'}));v.load();onP(.95);
  D=d;wall.init();for(const i of[0,1,2,3])D.F[i]!=null&&fr.need(i);onP(1)})().catch(e=>{loading=null;throw e}))}
const nop=()=>{};
return{climb:true,thief:false,sup:false,vor:false,load,get ready(){return!!D},get fps(){return Math.round(fps)},init(x){X=x;M=x.M},pick:nop,
  reset(){if(!D)return;st=X.st();Object.assign(S,{f:0,n:st.plan-5,mode:'hang',rel:false,go:false,hard:null,hurt:0,fade:0,film:0,vt:0,sag:0,sagV:0,flash:-9});shake=0;try{D.v.pause();D.v.currentTime=0}catch(e){}},
  go(m,weak){st=X.st();if(!D||S.mode==='film')return;if(m==='up'||m==='warm')S.rel=false;else if(m==='rel'){S.rel=true;S.weak=!!weak}},
  down:nop,punish(){if(!st||st.ended)return;if(!D){X.hurt(st.rep);return}S.hard=st.rep},away:nop,_:{S,fr,wall,step,frame}}
})();
