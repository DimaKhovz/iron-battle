/* Машина и Воришка (план 9.21), становая. Те же вызовы, что у боя (Fight) и подъёма (Climb), правила — в index.html.
   Кадры Done с машиной готовые (11 положений: в каждом повторе машина сдвигается, у каждого кадра своя камера), дождь, лужа, брызги, фара, Спарк и трос считаются вживую, последний повтор — ролик car_final.mp4.
   car.bin — всё для старта (половина кадров подъёма), car2.bin — шаги вбок, car3.bin — остальные кадры: докачиваются во время подхода. */
'use strict';
window.Car=(()=>{
const VER='976eb3db',SZ=[4921656,3627805,6426279,3607937];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,now=()=>performance.now()/1000,rnd=(a,b)=>a+Math.random()*(b-a),lerp3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const cv=document.querySelector('#car'),g=cv.getContext('2d',{alpha:false});
let D=null,X=null,M=null,st=null,sc=1,ox=0,oy=0,lt=0,cw=0,ch=0,fps=60;
const WL=0,ROPE=1.95; // уровень воды, длина троса
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);sc=Math.max(cv.width/1080,cv.height/2360);ox=(cv.width-1080*sc)/2;oy=cl(cv.height*.5-1270*sc,cv.height-2360*sc,0);cw=cv.clientWidth;ch=cv.clientHeight}
addEventListener('resize',()=>D&&size());
const S={col:0,h:0,hTop:0,vh:0,mode:'lift',sf:0,rel:false,weak:false,hard:null,hurt:0,film:0,vt:0,flash:-9,amp:0,dip:-9,sp:null,said:false,low:true,pull:0,tight:false,jerk:-9,bump:-9};
let QL=0,qt=0;const QS=[1,.6,.35]; // 0 — всё, 1 и 2 — меньше капель, если телефон не успевает
function tune(t){if(fps<46){if(!qt)qt=t;else if(t-qt>2.5&&QL<2){QL++;qt=0;fps=60}}else qt=0}
/* ---------- ПРОСТРАНСТВО: та же камера, что в рендере ---------- */
let cam=null; // камера текущего кадра: 3 строки по 4 числа
const proj=p=>{const m=cam,c=i=>m[i]*p[0]+m[i+1]*p[1]+m[i+2]*p[2]+m[i+3],d=-c(8);return[540+D.f*c(0)/d,1180-D.f*c(4)/d,d]};
const onCar=(m,q)=>[0,4,8].map(i=>m[i]*q[0]+m[i+1]*q[1]+m[i+2]*q[2]+m[i+3]); // точка машины -> мир
const inv3=m=>{const[a,b,c,d,e,f,q,h,i]=m,A=e*i-f*h,B=c*h-b*i,C=b*f-c*e,t=a*A+d*B+q*C;return[A,B,C,f*q-d*i,a*i-c*q,c*d-a*f,d*h-e*q,b*q-a*h,a*e-b*d].map(x=>x/t)};
function plane(){const m=cam,r=i=>[m[i],m[i+1],m[i+2]*WL+m[i+3]],a=r(0),b=r(4),c=r(8);const d=c.map(x=>-x);return inv3([...a.map((x,i)=>D.f*x+540*d[i]),...b.map((x,i)=>-D.f*x+1180*d[i]),...d])}
/* ---------- КАДРЫ: раскодированными держим только ближайшие ---------- */
const fr={bmp:new Map(),busy:new Set(),
  need(i){if(!D.fb[i]||this.bmp.has(i)||this.busy.has(i)||this.busy.size>5)return;this.busy.add(i);createImageBitmap(D.fb[i],{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(b=>{this.busy.delete(i);this.bmp.set(i,b)}).catch(()=>this.busy.delete(i))},
  want(W){W.forEach(i=>this.need(i));if(this.bmp.size>26){const k=new Set(W);for(const[i,b]of this.bmp){if(this.bmp.size<=18)break;if(!k.has(i)){b.close();this.bmp.delete(i)}}}},
  get(i){if(this.bmp.has(i))return i;let best=-1,d=1e9;for(const k of this.bmp.keys()){const e=Math.abs(k-i)+500*Math.abs(D.lip[k]-D.lip[i]);if(e<d){d=e;best=k}}return best}};
/* ---------- ВИДЕОКАРТА ---------- */
const gpu=(()=>{const gc=document.createElement('canvas');let gl=null,ok=false,PM,PS,u={},v={},buf,slot=[],ref,refT,atlas;const RW=378,RH=826;
  const VS='#version 300 es\nin vec2 p;in vec4 t;uniform vec4 k;out vec4 q;void main(){q=t;gl_Position=vec4(p*k.xy+k.zw,0.,1.);}';
  const FM=`#version 300 es
precision highp float;in vec4 q;out vec4 o;uniform sampler2D A,B,R;uniform float t,time,rq;uniform vec2 eye;uniform mat3 H;uniform vec4 ring[16];
vec4 im(vec2 p){vec2 c=p/vec2(1080.,2360.);return mix(texture(A,c),texture(B,c),t);}
float wat(vec4 c){return clamp((c.a*255.-140.)/115.,0.,1.);}
vec3 hs(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yxz+33.33);return fract((a.xxy+a.yzz)*a.zyx);}
// круги от дождя: в каждой клетке асфальта капля падает в своё время и каждый раз в новое место
vec2 drops(vec2 P,float c,float sh){vec2 g=vec2(0.),G=P/c+sh,f=floor(G);vec3 h=hs(f+sh*17.);float T=time*1.25+h.z*7.,n=floor(T),a=T-n;vec3 k=hs(f+n*.37+sh*5.);vec2 d=(G-f-.3-.4*k.xy)*c;float r=length(d),R=.012+a*.13,e=(r-R)/.017;return abs(e)>3.?g:d/max(r,.004)*sin(e*2.2)*exp(-e*e)*pow(1.-a,1.6)*(.5+k.z);}
void main(){vec2 p=q.xy;vec4 b=im(p);float w=wat(b);vec3 col=b.rgb;
 if(w>0.){vec3 h=H*vec3(p,1.);vec2 P=h.xy/h.z;float dist=length(P-eye),far=smoothstep(13.,5.,dist);vec2 gr=vec2(0.);
  gr+=vec2(.8,.6)*cos(dot(P,vec2(.8,.6))*9.+time*1.7)*.006+vec2(-.5,.87)*cos(dot(P,vec2(-.5,.87))*14.-time*2.1+1.)*.005;
  if(rq>0.)gr+=(drops(P,.30,0.)+drops(P*mat2(.8,.6,-.6,.8),.37,3.7)*mat2(.8,-.6,.6,.8)+(rq>1.?drops(P*mat2(.6,-.8,.8,.6),.24,8.1)*mat2(.6,.8,-.8,.6):vec2(0.)))*.075;
  for(int i=0;i<16;i++){float a=ring[i].z;if(a<0.)continue;vec2 d=P-ring[i].xy;float r=length(d),e=r-.42*a,s=.022+.05*a;if(abs(e)>s*3.)continue;gr+=d/max(r,.01)*sin(e*(6.2832/(s*1.9)))*exp(-e*e/(2.*s*s))*ring[i].w*exp(-a*1.9);}
  gr*=far;vec2 off=vec2(dot(gr,vec2(.68,.73)),dot(gr,vec2(-.73,.68))*2.1)*(680./dist)*1.15;vec2 z=p+off;z.y=min(z.y,2358.);vec4 c=im(z);float wz=wat(c);vec3 s=mix(b.rgb,c.rgb,min(1.,wz*3.));
  vec4 f=texture(R,vec2(z.x/1080.,1.-z.y/2360.));s=s*(1.-f.a*.38)+f.rgb*.38;
  float sl=dot(gr,vec2(-.73,.68));s+=(vec3(.60,.42,.24)*max(0.,sl)+vec3(.20,.30,.44)*max(0.,-sl))*.55;col=mix(b.rgb,s,w);}
 o=vec4(col,1.);}`;
  const FS2=`#version 300 es
precision mediump float;in vec4 q;out vec4 o;uniform sampler2D T;void main(){if(q.w<0.){float x=q.x;vec3 c=mix(vec3(.66,.36,.10),vec3(.27,.12,.03),smoothstep(-.2,1.,x));float a=(1.-smoothstep(.72,1.,abs(x)))*-q.w;o=vec4(c*a,a);}else{o=texture(T,q.xy)*q.z;}}`;
  function prog(a,b){const P=gl.createProgram();for(const[k,c]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(k);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(P,h)}gl.bindAttribLocation(P,0,'p');gl.bindAttribLocation(P,1,'t');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');return P}
  function tex(){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x}
  function init(){try{gl=gc.getContext('webgl2',{alpha:false,antialias:true,depth:false});if(!gl)throw Error('нет webgl2');PM=prog(VS,FM);PS=prog(VS,FS2);for(const n of['A','B','R','t','time','rq','eye','H','ring','k'])u[n]=gl.getUniformLocation(PM,n);for(const n of['T','k'])v[n]=gl.getUniformLocation(PS,n);
      buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,24,8);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      slot=[0,1,2,3].map(()=>({x:tex(),i:-1,n:0}));gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);atlas=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,D.atlas);
      refT=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,RW,RH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);ref=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ref);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,refT,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      ok=true}catch(e){console.warn('машина:',e.message);ok=false}}
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});gc.addEventListener('webglcontextrestored',init);
  let tick=0;function frameTex(i){let s=slot.find(q=>q.i===i);if(!s){s=slot.reduce((a,b)=>a.n<b.n?a:b);gl.bindTexture(gl.TEXTURE_2D,s.x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fr.bmp.get(i));s.i=i}s.n=++tick;return s.x}
  const tri=(a,K,P)=>{if(!a.length)return;gl.useProgram(P);gl.uniform4fv(P===PM?u.k:v.k,K);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,a.length/6)};
  const quad=(p,t)=>[0,1,2,2,1,3].flatMap(i=>[...p[i],...t[i]]);
  // Спарк и трос: треугольники в точках кадра 1080×1920
  function actors(ps,sp,flip){const a=[];for(let i=0;i<ps.length-1;i++){const p=ps[i],q=ps[i+1];let dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,w=Math.max(1.4,.0062*D.f/p[2]);dx=-dy/l*w;dy=(q[0]-p[0])/l*w;a.push(...quad([[p[0]+dx,p[1]+dy],[p[0]-dx,p[1]-dy],[q[0]+dx,q[1]+dy],[q[0]-dx,q[1]-dy]],[[-1,0,0,-1],[1,0,0,-1],[-1,0,0,-1],[1,0,0,-1]]))}
    const A=D.spark,W=A.w/A.q,H=A.h/A.q,c=Math.cos(sp.r),s=Math.sin(sp.r),lv=cl(sp.k*4,0,4),l0=Math.min(3,Math.floor(lv)),k0=sp.z;
    for(const[l,al]of[[l0,1],[l0+1,lv-l0]]){if(al<.02)continue;const P=[[0,0],[1,0],[0,1],[1,1]].map(([x,y])=>{const X_=(x*W-A.ax/A.q)*k0,Y_=(y*H-A.ay/A.q)*k0;return[sp.x+X_*c-Y_*s,sp.y+(X_*s+Y_*c)*(flip?-1:1)]}),T=[[0,0],[1,0],[0,1],[1,1]].map(([x,y])=>[(sp.p+x)/8,(l+y)/5,al,1]);a.push(...quad(P,T))}return a}
  return{init,get ok(){return ok},_ring:null,
    draw(fa,fb,t,rings,act,dip,eye){if(gc.width!==cv.width||gc.height!==cv.height){gc.width=cv.width;gc.height=cv.height}
      const a=frameTex(fa),b=frameTex(fb);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.useProgram(PS);gl.uniform1i(v.T,0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,ref);gl.viewport(0,0,RW,RH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);tri(actors(act.rr,act.sr,true),[2/1080,-2/2360,-1,1],PS);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gc.width,gc.height);const K=[2*sc/cv.width,-2*sc/cv.height,2*ox/cv.width-1,1-2*(oy+dip*sc)/cv.height];
      gl.useProgram(PM);gl.bindTexture(gl.TEXTURE_2D,a);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,refT);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.A,0);gl.uniform1i(u.B,1);gl.uniform1i(u.R,2);gl.uniform1f(u.t,t);gl.uniform1f(u.time,now()%1000);gl.uniformMatrix3fv(u.H,true,plane());gl.uniform1f(u.rq,2-QL);gl.uniform2f(u.eye,eye[0],eye[1]);gl.uniform4fv(u.ring,rings);
      const E=-40;tri(quad([[0,E],[1080,E],[0,2360],[1080,2360]],[[0,E,0,0],[1080,E,0,0],[0,2360,0,0],[1080,2360,0,0]]),K,PM);
      gl.bindTexture(gl.TEXTURE_2D,atlas);tri(actors(act.r,act.s,false),K,PS);g.setTransform(1,0,0,1,0,0);g.drawImage(gc,0,0)}}})();
/* ---------- ВОДА: круги и брызги ---------- */
const RI=Array.from({length:16},()=>({x:0,y:0,t:-9,a:0})),ringA=new Float32Array(64),drops=[];let ri=0,re=12,nr=0;
function ring(x,y,a,ev){const k=ev?(re=re>=15?12:re+1):(ri=(ri+1)%12);Object.assign(RI[k],{x,y,t:now(),a})}
function splash(p,n,v){for(let i=0;i<n;i++){const a=rnd(0,6.283),s=rnd(.2,1)*v;drops.push({p:[p[0]+Math.cos(a)*.1,p[1]+Math.sin(a)*.1,WL],v:[Math.cos(a)*s*.7,Math.sin(a)*s*.7,rnd(.6,1.3)*v],r:rnd(.0015,.0035)})}}
function wheels(a,n,v){const q=D.pts[D.cols[S.col].up[0]],w=D.wl.map(p=>onCar(q.m,p));w.forEach((p,i)=>{ring(p[0],p[1],a,true);if(!i)spray(p,n,v)})}
// вода из-под колеса веером наружу
function spray(p,n,v){n=Math.round(n*QS[QL]);for(let i=0;i<n&&drops.length<420;i++){const a=rnd(0,6.283),s=rnd(.35,1)*v,c=Math.cos(a),q=Math.sin(a);drops.push({p:[p[0]+c*.10,p[1]+q*.17,WL+.005],v:[c*s*.9+.2*s,q*s*.9,rnd(.4,1.4)*s],r:i%7?rnd(.001,.003):rnd(.003,.0055)})}}
const foot=k=>{const x=(k?.19:-.19)+S.col*.033;ring(x,.05,.10,true);splash([x,-.05,0],14,.9)};
/* ---------- ДВИЖЕНИЕ ---------- */
const left=()=>st.plan-st.reps-1; // сколько повторов останется после этого: последний приходится на крайнее положение машины
const prog=()=>st&&st.cur?(M.see-st.cur.p0)/st.ref:0;
const flash=a=>{S.flash=now();S.amp=a};
function film(){if(S.film)return;S.film=now();S.mode='film';flash(1.6);const v=D.v;S.vt=0;if(!v){S.film=-1;X.film();return}try{v.currentTime=0;const p=v.play();p&&p.catch(()=>{S.film=-1})}catch(e){S.film=-1}X.film()}
function top(){S.rel=false;S.h=S.hTop=1;const r=X.impact(S.weak);if(r&&r.kill)return film();const c=D.cols[S.col];if(c.sh[1]>c.sh[0]){S.mode='shift';S.sf=0}}
function land(hard){S.low=true;S.bump=now();S.vh=0;if(hard){X.cue('car_drop',0,1.1);S.dip=now();S.hurt=now();wheels(.34,240,2.7);if(!st.ended)X.hurt(S.hard);S.hard=null}else{X.cue('car_down',0,.9);wheels(.22,120,2.0)}}
function step(dt){
  const ph=st.phase,up=ph==='up',first=st.cur&&st.cur.first;if(st.won&&!S.film)film();if(S.mode==='film')return;
  if(S.mode==='lift'){
    if(S.rel){S.h=Math.min(1,S.h+dt*Math.max(2.2,(1-S.h)/.12));S.low=false;if(S.h>=1)top()}
    else if((up||(ph==='top'&&st.cur&&!st.cur.tRel))&&!st.over){ // машина идёт вместе с весом
      if(S.low&&S.col===D.cols.length-1&&S.h<.02&&left()>0){S.col-=Math.min(S.col,left());S.sp=null;flash(1);X.cue('climb_thunder',.25,.7)} // повторов больше, чем места для сдвига: молния, и он снова чуть раньше
      const T=Math.min(.985,cl(prog()+Math.max(0,M.v)/st.ref*.05)*(first?.92:1));S.h+=cl((T-S.h)*(1-Math.exp(-dt*16)),-2.5*dt,5*dt);if(S.low&&S.h>.03){S.low=false;S.said=false;X.cue('car_creak',0,2.2);wheels(.10,16,.9);S.jerk=now()}S.hTop=S.h;if(!S.said&&S.h>.5){S.said=true;X.cue('climb_strain',0,st.fatigued?2:1.3);if(Math.random()<.5)X.cue('vor_scared',.35,.45)}}
    else if(!S.low){const c=st.rep;
      if(S.hard){S.vh+=16*dt;S.h-=S.vh*dt;if(S.h<=0){S.h=0;land(true)}}
      else{const q=ph==='down'&&c?cl((c.posTop-M.see)/Math.max(.05,c.amp||st.ref)):ph==='top'?0:1,T=S.hTop*(1-q);S.h+=cl((T-S.h)*(1-Math.exp(-dt*14)),-3.4*dt,0);if(S.h<.012){S.h=0;land(false)}}}
  }else{ // сдвиг вбок двумя шагами; если вес уже идёт вниз, шаги быстрее
    const c=D.cols[S.col],n=c.sh[1]-c.sh[0]+1,a=S.sf;S.sf+=dt*15*(S.hard?4:ph==='top'||up?1.15:2);for(const[f,k]of[[4,0],[8,1]])if(a<f&&S.sf>=f){X.cue('car_step',0,1.2);foot(k)}
    if(S.sf>=n){S.col++;S.mode='lift';S.h=S.hTop=c.cap/D.cols[S.col].cap}}
}
// какие два кадра и в какой доле показать
// (только из тех, что уже скачаны)
function lifted(c,h){const y=mix(D.lip[c.up[0]],D.lip[c.up[1]-1],cl(h));let a=c.up[0],b=c.up[1]-1;for(let i=c.up[0];i<c.up[1];i++)if(D.fb[i]){if(D.lip[i]<=y)a=i;else{b=i;break}}if(b<=a)b=a;return[a,b,b>a?cl((y-D.lip[a])/(D.lip[b]-D.lip[a])):0]}
function where(){const c=D.cols[S.col];if(S.mode!=='shift')return lifted(c,S.h);
  const n=c.sh[1]-c.sh[0]+1,nx=D.cols[S.col+1],w=lifted(nx,c.cap/nx.cap),last=w[2]>.5?w[1]:w[0];if(!D.fb[c.sh[0]])return[c.up[1]-1,last,cl(S.sf/n)];
  const f=c.up[1]-1+S.sf,i=Math.floor(f),q=k=>k>=c.sh[1]?last:k;return[q(i),q(i+1),f-i]}
/* ---------- Спарк и трос ---------- */
function actors(w,dt,t){const a=D.pts[w[0]],b=D.pts[w[1]],k=mix(a.k,b.k,w[2]),l3=n=>lerp3(a[n],b[n],w[2]),f=t*30,q=1-.6*k;const s=l3('s');if(!S.sp)S.sp=s.slice();const e=1-Math.exp(-dt*9);S.sp=S.sp.map((x,i)=>x+(s[i]-x)*e);S.pull=k;
  const hv=[(.045*Math.sin(f*.053)+.018*Math.sin(f*.12+1))*q,.03*Math.sin(f*.041+.7)*q,(.045*Math.sin(f*.085)+.012*Math.sin(f*.19))*q],sp=S.sp.map((x,i)=>x+hv[i]),A=l3('a').map((x,i)=>x-s[i]+sp[i]),B=a.b&&b.b?l3('b'):l3('l'),E=l3('l'),v=mix(a.v,b.v,w[2])*cl((proj(E)[1]-proj(B)[1]-6)/22),L0=Math.hypot(...A.map((x,i)=>x-B[i])),L1=Math.hypot(...B.map((x,i)=>x-E[i])),sag=Math.min(.16,Math.sqrt(Math.max(0,(ROPE-L0-L1)*L0*.375))*(1-k)*.5),P=[];
  for(let i=0;i<=18;i++){const u=i/18,p=lerp3(A,B,u);p[2]-=sag*4*u*(1-u)*.4;P.push(p)}if(v>0)for(let i=1;i<=4;i++)P.push(lerp3(B,E,v*i/4));
  const c=proj(sp),m=[sp[0],sp[1],2*WL-sp[2]],cr=proj(m),r=.035*Math.sin(f*.11)*q,ph=Math.floor(t*24)%8,z=p=>D.spark.d/p[2];
  if(k>.6&&!S.tight){S.tight=true;X.cue('car_rope',0,2.5)}else if(k<.2)S.tight=false;X.hum(k);
  return{r:P.map(proj),rr:P.map(p=>proj([p[0],p[1],2*WL-p[2]])),s:{x:c[0],y:c[1],r,k,p:ph,z:z(c)},sr:{x:cr[0],y:cr[1],r:-r,k,p:ph,z:z(cr)}}}
/* ---------- КАРТИНКА ---------- */
const RAIN=Array.from({length:520},(_,i)=>({x:rnd(-60,1300),y:rnd(0,2500),k:i%12===0?2:i%3===0?1:0,w:i%5<2,v:rnd(.85,1.15)}));
function rain(dt){g.setTransform(sc,0,0,sc,ox,oy);const N=RAIN.length*QS[QL];for(const[k,w,a,v,l]of[[0,1.3,.24,1500,38],[1,1.8,.30,2300,70],[2,2.6,.17,3700,140]])for(const warm of[false,true]){g.strokeStyle=warm?`rgba(255,206,150,${a})`:`rgba(196,212,236,${a})`;g.lineWidth=w;g.beginPath();for(let i=0;i<N;i++){const r=RAIN[i];if(r.k!==k||r.w!==warm)continue;const s=v*r.v;r.y+=s*dt;r.x-=s*.12*dt;if(r.y>2450){r.y=rnd(-180,-20);r.x=rnd(0,1360)}g.moveTo(r.x,r.y);g.lineTo(r.x-.12*l,r.y+l)}g.stroke()}}
// капли, которые летят: плеск, вода с бампера
function flying(dt){const L=[[],[],[]];for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.v[2]-=9.8*dt;d.p[0]+=d.v[0]*dt;d.p[1]+=d.v[1]*dt;d.p[2]+=d.v[2]*dt;if(d.p[2]<WL){if(d.r>.0045||d.q&&Math.random()<.10)ring(d.p[0],d.p[1],.05);drops[i]=drops[drops.length-1];drops.pop();continue}
    const c=proj(d.p),e=proj([d.p[0]-d.v[0]*.018,d.p[1]-d.v[1]*.018,d.p[2]-d.v[2]*.018+.004]);L[d.q||d.r<.002?0:d.r<.0035?1:2].push(c[0],c[1],e[0],e[1])}
  g.lineCap='round';[[1.3,'rgba(206,214,230,.32)'],[1.9,'rgba(212,218,230,.32)'],[3,'rgba(220,224,232,.26)']].forEach(([w,c],k)=>{const l=L[k];g.lineWidth=w;g.strokeStyle=c;g.beginPath();for(let i=0;i<l.length;i+=4){g.moveTo(l[i],l[i+1]);g.lineTo(l[i+2],l[i+3])}g.stroke()});g.lineCap='butt'}
// вода льёт с нижнего края бампера, сильнее всего после рывка вверх
let pourN=0;function pour(m,dt,t){pourN+=dt*170*QS[QL]*(1+2.6*Math.exp(-Math.max(0,t-S.jerk)*1.9));for(;pourN>1;pourN--){if(drops.length>520)continue;const p=onCar(m,D.bp[Math.floor(Math.random()*D.bp.length)]);if(p[2]>.05)drops.push({p,v:[-.02,0,-.15],r:.0012,q:1})}}
// дождь разбивается о Done, капот и Спарка: места записаны вместе с кадром
const HIT=Array.from({length:44},(_,i)=>({t:-1,l:rnd(.05,.10),n:i,a:0}));
function hits(i,t){const P=D.hits[i],m=P.length/3;if(!m)return;g.strokeStyle='rgba(222,230,244,.55)';g.lineWidth=1.7;g.beginPath();for(let j=0;j<HIT.length*QS[QL];j++){const h=HIT[j];if(t-h.t>h.l){h.t=t+rnd(0,.05);h.l=rnd(.05,.10);h.n=Math.floor(Math.random()*m);h.a=rnd(-.5,.5)}const u=(t-h.t)/h.l;if(u<0)continue;const k=(h.n%m)*3,x=P[k],y=P[k+1],a=P[k+2]/1000+h.a;for(const e of[-.75,.1,.8]){const r0=2+13*u,r1=r0+4.5*(1-u)+1,c=Math.cos(a+e),s=Math.sin(a+e),d=7*u*u;g.moveTo(x+c*r0,y+s*r0+d);g.lineTo(x+c*r1,y+s*r1+d)}}g.stroke()}
// фара подмигивает: сама по себе и от удара о землю
const FL={n:0,a:-9,z:0,w:.05};let mix0=1;
function lamp(m,t){if(t>FL.n){FL.n=t+rnd(2.5,7);FL.a=t+.05;FL.z=rnd(.35,.8);FL.w=rnd(.03,.07)}let k=1-FL.z*Math.exp(-(((t-FL.a)/FL.w)**2));for(const[a,w,z]of[[.02,.09,.8],[.18,.05,.45]])k*=1-z*Math.exp(-(((t-S.bump-a)/w)**2));mix0=k;if(k>.985)return;const p=onCar(m,D.hl),c=proj(p),r=proj([p[0],p[1],-p[2]]),R=.125*D.f/c[2];
  for(const[q,a]of[[c,.9],[r,.55]]){const G=g.createRadialGradient(q[0],q[1],R*.35,q[0],q[1],R*1.25);G.addColorStop(0,`rgba(22,15,9,${a*(1-k)})`);G.addColorStop(1,'rgba(22,15,9,0)');g.fillStyle=G;g.fillRect(q[0]-R*1.3,q[1]-R*1.3,R*2.6,R*2.6)}}
let next=now()+rnd(9,16);
function frame(){requestAnimationFrame(frame);if(!D||!X||!X.on()||!cv.getClientRects().length)return;st=X.st();if(!st)return;if(Math.abs(cv.clientWidth-cw)>1||Math.abs(cv.clientHeight-ch)>1)size();
  const t=now(),dt=cl(t-lt||.016,.001,.05);lt=t;fps+=(1/dt-fps)*.03;tune(t);step(dt);
  const v=D.v;if(S.film>0&&!S.vt&&v.readyState>1&&v.currentTime>.01&&t-S.film>.07)S.vt=t;if(S.film>0&&!S.vt&&t-S.film>2.5)S.film=-1;
  if(S.vt){g.setTransform(1,0,0,1,0,0);g.drawImage(v,ox,oy,1080*sc,2360*sc);X.hum(-1)}
  else{const w=where(),W=[w[0],w[1]],c=D.cols[S.col],q=S.mode==='shift'?1:st.phase==='down'||st.phase==='rest'&&!S.low?-1:1;for(let k=1;k<=9;k++)W.push(w[1]+k*q);if(D.cols[S.col+1]&&S.h>.3){const l=lifted(D.cols[S.col+1],c.cap/D.cols[S.col+1].cap);W.push(l[1],l[0],l[0]-1,l[0]-2)}W.push(c.up[0],c.up[0]+1,c.up[0]+2);fr.want(W.filter(i=>D.fb[i]));
    const pa=D.pts[w[0]],pb=D.pts[w[1]];cam=pa.c.map((x,i)=>mix(x,pb.c[i],w[2]));const cm=pa.m.map((x,i)=>mix(x,pb.m[i],w[2])),eye=[0,1].map(i=>-(cam[i]*cam[3]+cam[i+4]*cam[7]+cam[i+8]*cam[11]));
    const fa=fr.get(w[0]),fb=fr.get(w[1]);
    if(t>nr){nr=t+rnd(.05,.16);ring(rnd(-2.6,2.2),rnd(-3,1.2),rnd(.05,.11))}
    RI.forEach((r,i)=>{const a=t-r.t;ringA.set([r.x,r.y,a>2.2?-1:a,r.a],i*4)});
    const u=t-S.dip,dip=u<.6?11*Math.exp(-u*9):0;if(gpu.ok&&fa>=0)gpu.draw(fa,fb,w[2],ringA,actors(w,dt,t),dip,eye);else if(fa>=0){g.setTransform(1,0,0,1,0,0);g.fillStyle='#17130f';g.fillRect(0,0,cv.width,cv.height);g.drawImage(fr.bmp.get(fa),ox,oy,1080*sc,2360*sc)}
    g.setTransform(sc,0,0,sc,ox,oy+dip*sc);lamp(cm,t);hits(fa<0?w[0]:fa,t);pour(cm,dt,t);flying(dt);rain(dt);{const b=g.createLinearGradient(0,oy+1790*sc,0,oy+2360*sc);b.addColorStop(0,'rgba(5,5,7,0)');b.addColorStop(1,'rgba(5,5,7,.5)');g.setTransform(1,0,0,1,0,0);g.fillStyle=b;g.fillRect(0,oy+1790*sc,cv.width,600*sc)}const a=g.createRadialGradient(cv.width/2,cv.height*.48,cv.height*.30,cv.width/2,cv.height*.48,cv.height*.68);a.addColorStop(0,'rgba(4,8,12,0)');a.addColorStop(1,'rgba(6,5,8,.42)');g.setTransform(1,0,0,1,0,0);g.fillStyle=a;g.fillRect(0,0,cv.width,cv.height);
    if(S.hurt&&t-S.hurt<.6){const k=1-(t-S.hurt)/.6,q=g.createRadialGradient(cv.width/2,cv.height*.5,cv.width*.35,cv.width/2,cv.height*.5,cv.height*.6);q.addColorStop(0,'rgba(190,30,10,0)');q.addColorStop(1,`rgba(190,30,10,${.55*k})`);g.fillStyle=q;g.fillRect(0,0,cv.width,cv.height)}
    if(t>next&&!st.over){next=t+rnd(14,28);flash(rnd(.16,.30));X.cue('climb_thunder',rnd(.7,1.6),.3)}}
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
  const all=await getBin('car.bin?v='+VER,SZ[0],n=>onP(Math.min(.95,n/SZ[0]*.95))),n=new DataView(all).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,n)));
  const blob=(k,b,t)=>{const[p,o,l]=d.files[k];return new Blob([new Uint8Array(b,o+(p?0:4+n),l)],{type:t})};d.fb=[];const put=(p,b)=>{for(let i=0;i<d.n;i++)if(d.files['k'+i][0]===p)d.fb[i]=blob('k'+i,b,'image/avif')};put(0,all);
  d.atlas=await createImageBitmap(blob('spark',all,'image/webp'),{premultiplyAlpha:'premultiply'});
  {const[,o,l]=d.files.pts,q=new Int16Array(all.slice(o+4+n,o+4+n+l));d.hits=[];let j=0;for(let i=0;i<d.n;i++){const m=q[j++];d.hits.push(q.subarray(j,j+m*3));j+=m*3}}
  cam=d.pts[0].c;D=d;gpu.init();for(const i of[0,2,4])fr.need(i);onP(1);rest(d,put)})().catch(e=>{loading=null;throw e}))}
async function rest(d,put){for(;;)try{
  if(!d.p1){put(1,await getBin('car2.bin?v='+VER,SZ[1],undefined,false));d.p1=true}
  if(!d.v){const b=await getBin('car_final.mp4?v='+VER,SZ[3],undefined,false),v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));v.load();d.v=v}
  if(!d.p2){put(2,await getBin('car3.bin?v='+VER,SZ[2],undefined,false));d.p2=true}
  return}catch(e){console.warn('машина докачивается:',e.message);await new Promise(r=>setTimeout(r,5000))}}
const nop=()=>{};
return{climb:true,car:true,thief:false,sup:false,vor:false,load,get ready(){return!!D},get fps(){return Math.round(fps)},init(x){X=x;M=x.M},pick:nop,
  // ушли в другой бой: раскрытые кадры закрываем, сжатые остаются — вернуться можно сразу
  free(){if(!D)return;for(const b of fr.bmp.values())b.close();fr.bmp.clear()},wake(){if(D&&!fr.bmp.size)for(const i of[0,2,4])fr.need(i)},
  reset(){if(!D)return;st=X.st();Object.assign(S,{col:Math.max(0,D.cols.length-st.plan),h:0,hTop:0,vh:0,mode:'lift',sf:0,rel:false,hard:null,hurt:0,film:0,vt:0,flash:-9,dip:-9,sp:null,low:true,said:false,tight:false,jerk:-9,bump:-9});drops.length=0;try{D.v.pause();D.v.currentTime=0}catch(e){}},
  go(m,weak){st=X.st();if(!D||S.mode==='film')return;if(m==='up'||m==='warm')S.rel=false;else if(m==='rel'){if(S.mode==='shift'){const c=D.cols[S.col];S.col++;S.mode='lift';S.h=c.cap/D.cols[S.col].cap}S.rel=true;S.weak=!!weak}},
  down:nop,punish(){if(!st||st.ended)return;if(!D||S.low){X.hurt(st.rep);return}S.hard=st.rep;S.vh=2},away:nop,_:{S,fr,gpu,step,frame,where,get D(){return D}}}
})();
