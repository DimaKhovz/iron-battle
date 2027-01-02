/* Подъём по пожарной лестнице (план 9.20). Те же вызовы, что у боя (Fight), правила — в index.html.
   Done с лестницей — готовые кадры из climb.bin (два набора: камера слева направо и обратно), последний повтор — ролик climb_final.mp4.
   Мокрую стену, дождь, брызги, капли и конец верёвки рисует видеокарта телефона; не успевает — сцена сама упрощается (QL). */
'use strict';
window.Climb=(()=>{
const VER='30f50d77',SZ=[3958229,2893344,5903037,4292272];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=x=>{x=cl(x);return x*x*(3-2*x)},now=()=>performance.now()/1000,rnd=(a,b)=>a+Math.random()*(b-a);
const cv=document.querySelector('#climb'),g=cv.getContext('2d',{alpha:false});
let D=null,X=null,M=null,st=null,sc=1,ox=0,oy=0,shake=0,lt=0,cw=0,ch=0,fps=60;
const STEP=.48,TOP=48,WAIT=84,JERK=101,END=122.4,NMIN=-4; // одно подтягивание = 0,48 м; кадры: верх, стоит на ступеньке, рывок на руках, конец
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);sc=Math.max(cv.width/1080,cv.height/2330);ox=(cv.width-1080*sc)/2;oy=cl(cv.height*.5-1290*sc,cv.height-2468*sc,-112*sc);cw=cv.clientWidth;ch=cv.clientHeight}
addEventListener('resize',()=>D&&size());
/* ---------- КАМЕРА: ходит вокруг Done, угол и высота записаны вместе с кадром ---------- */
const TH=Math.PI/6,CT=Math.cos(TH),SH=Math.sin(TH),F=1280.4,YAW=-5*Math.PI/180,wx=[Math.cos(YAW),Math.sin(YAW)],PW=[.024-Math.sin(YAW)*.18,Math.cos(YAW)*.18],PL=[.024,0],RR=2.06,TX=.02,TY=-.22,CAM={c:0,x:0,y:0,s:0,k:1,a:0};
function setCam(c,a){CAM.c=c;CAM.a=a;CAM.s=Math.sin(a);CAM.k=Math.cos(a);CAM.x=TX+RR*CAM.s;CAM.y=TY-RR*CAM.k}
let QL=0,qt=0; // 0 — всё, 1 и 2 — проще: меньше точек и капель
const QS=[1,.8,.62],QR=[1,.6,.35];
function tune(t){if(fps<49){if(!qt)qt=t;else if(t-qt>2.5&&QL<2){QL++;qt=0;fps=60}}else qt=0}
/* ---------- ВЕТЕР: один на дождь, брызги и верёвку ---------- */
const gust=t=>cl(.42+.40*Math.sin(t*1.53-1.2)+.16*Math.sin(t*3.9+.7)+.06*Math.sin(t*9.1)),wind=t=>-(.9+3.4*gust(t));
const view=(()=>{const gc=document.createElement('canvas');let gl=null,ok=false,PWl,PT,PL_,T={},buf,lb,hero=[null,null],hid=[-1,-1],W=1,H=1,ks=1,kx=0,ky=0;
  const AR=Float32Array,V1=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec2 t;layout(location=2)in vec3 w;out vec2 q;out highp vec3 P;void main(){q=t;P=w;gl_Position=p;}`,
  FT=`#version 300 es
precision mediump float;in vec2 q;out vec4 o;uniform sampler2D s;uniform float a;uniform highp vec3 cut;void main(){highp float d=dot(cut,vec3(gl_FragCoord.xy,1.));if(d>0.)discard;o=texture(s,q)*(a*(1.-smoothstep(-26.,0.,d)));}`,
  // мокрый кирпич: рельеф, плёнка воды, которая ползёт вниз, и семь ламп сцены
  FW=`#version 300 es
precision highp float;in vec2 q;in vec3 P;out vec4 o;uniform sampler2D s,r,n,b;uniform vec4 lp[7];uniform vec3 lc[7],ld[7],eye;uniform vec2 wx;uniform float T,mx,R,al,E;
void main(){vec4 A=texture(s,q);if(A.a<.004)discard;float U=dot(P.xy-vec2(.024-wx.y*.18,wx.x*.18),wx);vec3 c=A.rgb/A.a;vec3 e=texture(r,q).rgb;vec2 g=vec2(U/1.2,-(P.z-R)/2.08);vec3 m=texture(n,g-vec2(0.,T*.525/2.08)).rgb;float br=texture(b,q).r;
 float wet=clamp((e.b*mix(.25,1.25,m.r)*.95+.14)*br,0.,1.),lum=dot(c,vec3(.2126,.7152,.0722));
 vec2 h=vec2((e.r-.5)*3.2*mx,(e.g-.5)*3.2)*vec2(1.)+(m.gb-.5)*1.;
 vec3 N=normalize(vec3(wx.y,-wx.x,0.)-h.x*vec3(wx,0.)-h.y*vec3(0.,0.,1.)),Vv=normalize(eye-P),alb=c*c*(c*.305+.682)+c*.0125;alb*=.74-.42*wet;
 float ro=mix(.78,.20,smoothstep(.1,.95,wet)),F0=.08*mix(.08,.55,smoothstep(.015,.09,lum)),a0=ro*ro;vec3 df=vec3(0.),sp=vec3(0.);
 for(int i=0;i<7;i++){vec3 L=lp[i].xyz-P;float d2=dot(L,L),d=sqrt(d2);L/=d;float cs=max(dot(-L,ld[i]),0.),nl=max(dot(N,L),0.);vec3 E=lc[i]*(cs*nl/d2);df+=E;vec3 hh=normalize(L+Vv);float nh=max(dot(N,hh),0.),lh=max(dot(L,hh),0.),a1=min(1.,a0+lp[i].w/(2.*d)),z=nh*nh*(a1*a1-1.)+1.,k=a0*a0/(3.1416*z*z),f=F0+(1.-F0)*pow(1.-lh,5.);sp+=E*(k*f*.25/(max(lh*lh,.1)*(ro+.5)));}
 vec3 amb=vec3(.10,.20,.27)*.35,x=alb*(df*.3183+amb)+sp+amb*(F0+.10*wet);x=mix(x*12.92,1.055*pow(max(x,vec3(.0001)),vec3(.41667))-.055,step(.0031308,x));
 x=clamp((x-.5)*1.12+.5,0.,1.);x=pow(x,vec3(.893));vec3 hz=df*.3183*.055;x=1.-(1.-x)*(1.-min(hz,vec3(.35)));float f=A.a*al*(E>.5?smoothstep(-1.356,-1.350,U):1.);o=vec4(x*f,f);}`,
  // капли, брызги и верёвка: тонкие полоски с мягким краем
  VL=`#version 300 es
layout(location=0)in vec2 p;layout(location=1)in vec3 t;out vec3 q;void main(){q=t;gl_Position=vec4(p,0.,1.);}`,
  FL=`#version 300 es
precision mediump float;in vec3 q;out vec4 o;void main(){if(q.z<0.){float v=q.y,e=smoothstep(1.,.72,abs(v)),k=fract(q.x+v*.55),l=.34+.66*pow(sin(k*3.1416),.7);l*=.55+.45*sqrt(max(0.,1.-v*v));vec3 c=mix(vec3(.12,.125,.12),vec3(.40,.395,.35),l)*(1.-.35*max(0.,v));o=vec4(c*e,e);}
 else{float a=q.z*(1.-q.y*q.y)*smoothstep(0.,.3,q.x)*smoothstep(1.,.75,q.x);o=vec4(vec3(.74,.87,.97)*a,a*.75);}}`;
  const prog=(v,f)=>{const P=gl.createProgram();for(const[k,c]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(k);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(P,h)}gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');const u={};for(let i=0,n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(P,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(P,a)}return{P,u}};
  // лампы те же, что при съёмке кадров Done: место, размер, куда светит, сила, цвет; поля c и z — едет за камерой или за телом
  const nr=(a,b)=>{const v=b.map((x,i)=>x-a[i]),l=Math.hypot(...v);return v.map(x=>x/l)},LT=[
    {p:[-4.8,-2.64,6.24],s:1.56,d:[.761,.419,-.495],e:475,k:[.5,.78,1]},{p:[3,-3.6,1.2],s:1.92,d:[-.598,.717,.358],e:122,k:[.5,.68,.9]},
    {p:[-2.2,-.05,4.56],s:.6,d:nr([-2.2,-.05,3.6],[0,-.25,2]),e:120,k:[.45,.76,1],z:1},{p:[2,-.1,4.26],s:.6,d:nr([2,-.1,3.3],[0,-.25,1.9]),e:45,k:[.55,.75,1],z:1},
    {p:[-2.6,-.5,4.2],s:.7,d:nr([-2.6,-.5,4.2],[.1,-.2,1.2]),e:95,k:[.5,.78,1],c:1},{p:[2.9,-1.5,-1.2],s:.5,d:nr([2.9,-1.5,-1.2],[.1,0,.9]),e:75,k:[1,.5,.2],c:1},{p:[.7,-1,5.2],s:.9,d:nr([.7,-1,5.2],[0,-.2,1.2]),e:45,k:[.55,.78,1],c:1}];
  const lp=new AR(28),lc=new AR(LT.flatMap(l=>l.k.map(x=>x*l.e*.3183))),ld=new AR(LT.flatMap(l=>l.d));
  function tex(n,rep){const x=T[n]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,D.im[n]);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const w=rep?gl.REPEAT:n==='sky'?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,n==='sky'?gl.CLAMP_TO_EDGE:w);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an&&(n==='tile'||n==='rel'||n==='top'))gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)}
  function init(){try{gl=gc.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw Error('нет webgl2');PT=prog(V1,FT);PWl=prog(V1,FW);PL_=prog(VL,FL);
      buf=gl.createBuffer();lb=gl.createBuffer();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      for(const n of['sky','tile','top','krep','hook','rel','reltop'])tex(n);tex('noise',true);tex('broad',true);
      for(let i=0;i<2;i++){const x=hero[i]=gl.createTexture();hid[i]=-1;gl.bindTexture(gl.TEXTURE_2D,x);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,D.hw,D.hh);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
      gl.useProgram(PWl.P);for(const[i,n]of['s','r','n','b'].entries())gl.uniform1i(PWl.u[n],i);gl.uniform3fv(PWl.u.lc,lc);gl.uniform3fv(PWl.u.ld,ld);gl.uniform2f(PWl.u.wx,wx[0],wx[1]);ok=true}catch(e){console.warn('сцена:',e.message);ok=false}}
  gc.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});gc.addEventListener('webglcontextrestored',init);
  // точка мира -> экран; ax, ay — тряска в точках кадра 1080
  let ax=0,ay=0;const cam3=(x,y,z)=>{const X=x-CAM.x,Y=y-CAM.y,a=X*CAM.k+Y*CAM.s,b=-X*CAM.s+Y*CAM.k,h=z-CAM.c;return[a,h*CT-b*SH,b*CT+h*SH]};
  const clip=([X,Y,Z])=>[2*((540*Z+F*X+ax*Z)*ks+kx*Z)/W-Z,Z-2*((960*Z-F*Y+ay*Z)*ks+ky*Z)/H,0,Z],scr=(x,y,z)=>{const[X,Y,Z]=cam3(x,y,z);return[540+F*X/Z+ax,960-F*Y/Z+ay,Z]};
  const wpt=(P,u,v)=>[P[0]+u*wx[0],P[1]+u*wx[1],v],nx=x=>2*(x*ks+kx)/W-1,ny=y=>1-2*(y*ks+ky)/H;
  function send(A){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new AR(A),gl.STREAM_DRAW);for(const[i,n,o]of[[0,4,0],[1,2,16],[2,3,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)}gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  const bind=(i,x)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)};
  function quad3(x,P4,t4,a=1){bind(0,x);gl.uniform1f(PT.u.a,a);const A=[];for(let i=0;i<4;i++)A.push(...clip(cam3(...P4[i])),...t4[i],0,0,0);send(A)}
  const STR=[[0,0],[1,0],[0,1],[1,1]];
  function brick(n,rl,u0,u1,v0,v1,mir,al=1){const c=CAM.c,lo=c-1.75,hi=c+9;if(v1<lo||v0>hi)return;const b=Math.max(v0,lo),t=1-(b-v0)/(v1-v0),A=[];for(const[u,v,s,q]of[[u0,v1,mir?1:0,0],[u1,v1,mir?0:1,0],[u0,b,mir?1:0,t],[u1,b,mir?0:1,t]]){const w=wpt(PW,u,v);A.push(...clip(cam3(...w)),s,q,...w)}bind(1,T[rl]);bind(0,T[n]);gl.uniform1f(PWl.u.mx,mir?-1:1);gl.uniform1f(PWl.u.al,al);gl.uniform1f(PWl.u.E,n==='tile'?1:0);send(A)}
  // --- капли дождя: летят в пространстве, ветер сносит
  const NR=3400,DR=new AR(NR*5);for(let i=0;i<NR;i++)DR.set([rnd(0,5.6),Math.random()**.8,rnd(0,6.6),rnd(.88,1.12),rnd(.0004,.0008)],i*5);
  let wox=0,L=new AR(9000*5*6),ln=0;
  function seg(x0,y0,x1,y1,hw,a){if(ln+30>L.length)return;let dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;const m=.85/ks;if(hw<m){a*=hw/m;hw=m}dx=dx/l*hw;dy=dy/l*hw;const p=[[x0-dy,y0+dx,0,-1],[x0+dy,y0-dx,0,1],[x1-dy,y1+dx,1,-1],[x1+dy,y1-dx,1,1]];for(const i of[0,1,2,2,1,3]){const q=p[i];L[ln++]=nx(q[0]);L[ln++]=ny(q[1]);L[ln++]=q[2];L[ln++]=q[3];L[ln++]=a}}
  function flush(){if(!ln)return;gl.useProgram(PL_.P);gl.bindBuffer(gl.ARRAY_BUFFER,lb);gl.bufferData(gl.ARRAY_BUFFER,L.subarray(0,ln),gl.STREAM_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,20,8);gl.drawArrays(gl.TRIANGLES,0,ln/5);ln=0}
  const FALL=7.2,SHT=.0133,mod=(a,b)=>((a%b)+b)%b;
  function rain(t,front){const w=wind(t),n=NR*QR[QL]|0,c=CAM.c;for(let i=0;i<n;i++){const j=i*5,y=.06-2.35*DR[j+1];if((y<-.16)!==front)continue;const k=DR[j+3],x=mod(DR[j]+wox*k,5.6)-2.8,z=c-1.9+mod(DR[j+2]-FALL*k*t,6.6),X=x-CAM.x,Y=y-CAM.y;if(X*X+Y*Y+(z-c)*(z-c)<.38)continue;const a=cam3(x,y,z);if(a[2]<.3)continue;const b=cam3(x-w*k*SHT,y,z+FALL*k*SHT),x0=540+F*a[0]/a[2]+ax,y0=960-F*a[1]/a[2]+ay;if(x0<-60||x0>1140||y0<-900||y0>2700||b[2]<.2)continue;seg(540+F*b[0]/b[2]+ax,960-F*b[1]/b[2]+ay,x0,y0,DR[j+4]*F/a[2],1.05)}}
  // --- брызги: точки, куда бьёт дождь, посчитаны для каждого кадра Done
  const SPL=[];let owe=0;
  function splash(i,t,dt,oy){const Q=D.pts[i];if(!Q||!Q.length)return;owe+=dt*(620+520*gust(t))*QR[QL];while(owe>1){owe--;const j=(Math.random()*Q.length/4|0)*4,m=F/(Q[j+2]/100),na=Q[j+3]/100,s=[];for(let k=rnd(3,6)|0;k--;){const an=rnd(0,6.283),sp=rnd(.25,.95),nn=rnd(.5,1.4);s.push((Math.cos(an)*.7+Math.cos(na)*nn+wind(t)*.12)*sp*m,(-Math.sin(an)*.3+Math.sin(na)*nn)*sp*m,rnd(.0007,.0017)*m)}SPL.push({x:Q[j],y:Q[j+1],t:t-rnd(0,dt),m,s})}
    for(let q=SPL.length;q--;){const p=SPL[q],u=t-p.t+.004;if(u>.1){SPL[q]=SPL[SPL.length-1];SPL.pop();continue}const v=u+.0085,f=1-u/.13;for(let k=0;k<p.s.length;k+=3){const a=p.s[k],b=p.s[k+1],G=4.9*p.m;seg(p.x+a*u+ax,p.y+b*u+G*u*u+ay+oy,p.x+a*v+ax,p.y+b*v+G*v*v+ay+oy,p.s[k+2]*f,.85)}}}
  // --- капли, которые срываются с перекладин
  const DP=Array.from({length:46},()=>[Math.random(),rnd(.5,1.2),rnd(-.28,.28),Math.random()]);
  function drips(t,f,oy){const z0=(f<85?2.352:f<91?2.592:2.832)-.104-.018,w=wind(t);for(const[p,T_,x,u]of DP){const a=mod(t/T_+p,1)*T_;if(a>.55)continue;const z=z0+.24*(u*12|0),X=x+w*.35*a*a,A=scr(X,-.012,z-4.9*a*a),l=Math.max(.006,9.8*a*.0133),B=scr(X,-.012,z-4.9*a*a+l);seg(B[0],B[1]+oy,A[0],A[1]+oy,.0016*F/A[2],.7)}}
  // --- свободный конец верёвки
  const NS=13,SEG=.034;let R3=null,O3=null,ra=0;
  function ropeStep(K,t,dt){if(!R3){R3=[];for(let i=0;i<NS;i++)R3.push([K[0],K[1]-.01*i,K[2]-SEG*i]);O3=R3.map(q=>q.slice())}
    const d=[0,1,2].map(i=>K[i]-R3[0][i]);if(Math.hypot(...d)>.12){for(const A of[R3,O3])for(const q of A)for(let i=0;i<3;i++)q[i]+=d[i];d.fill(0)}
    const A0=R3[0].slice(),h=1/240;ra=Math.min(ra+dt,.05);const n=Math.floor(ra/h);ra-=n*h;for(let s=1;s<=n;s++){const T_=t+s*h,g_=gust(T_),w=wind(T_);for(let i=1;i<NS;i++){const p=R3[i],o=O3[i],W_=[w,-.35+.9*Math.sin(T_*7.3+i*.5)*g_,.3*Math.sin(T_*5.1+i*.7)*g_];for(let k=0;k<3;k++){const v=p[k]-o[k],a=(k===2?-9.8:0)+(W_[k]-v/h)*2.6;o[k]=p[k];p[k]+=v*.998+a*h*h}}
      for(let k=0;k<3;k++)R3[0][k]=A0[k]+d[k]*s/n;for(let q=0;q<10;q++)for(let i=0;i<NS-1;i++){const a=R3[i],b=R3[i+1],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z),c=(l-SEG)/l;if(i===0){b[0]-=x*c;b[1]-=y*c;b[2]-=z*c}else{const e=c*.5;a[0]+=x*e;a[1]+=y*e;a[2]+=z*e;b[0]-=x*e;b[1]-=y*e;b[2]-=z*e}}
      for(let i=1;i<NS;i++)if(R3[i][1]>K[1]-.004)R3[i][1]=K[1]-.004}}
  function ropeDraw(oy){if(!R3)return;const P=[],M=(NS-1)*4;for(let k=0;k<=M;k++){const u=k/4,i=Math.min(NS-2,u|0),f=u-i,p0=R3[Math.max(0,i-1)],p1=R3[i],p2=R3[i+1],p3=R3[Math.min(NS-1,i+2)],q=[0,1,2].map(j=>.5*(2*p1[j]+(p2[j]-p0[j])*f+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*f*f+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*f*f*f));const s=scr(...q);P.push([s[0],s[1]+oy,.0096*F/s[2]*(k>M-3?1.25:1),u*SEG/.026])}
    for(let k=0;k<M;k++){const a=P[k],b=P[k+1],e=(i)=>{const p=P[Math.max(0,i-1)],n=P[Math.min(M,i+1)],x=n[0]-p[0],y=n[1]-p[1],l=Math.hypot(x,y)||1;return[-y/l*P[i][2],x/l*P[i][2]]},n0=e(k),n1=e(k+1),q=[[a[0]-n0[0],a[1]-n0[1],a[3],-1],[a[0]+n0[0],a[1]+n0[1],a[3],1],[b[0]-n1[0],b[1]-n1[1],b[3],-1],[b[0]+n1[0],b[1]+n1[1],b[3],1]];for(const i of[0,1,2,2,1,3]){const v=q[i];L[ln++]=nx(v[0]);L[ln++]=ny(v[1]);L[ln++]=v[2];L[ln++]=v[3];L[ln++]=-1}}}
  function up(i){let s=hid.indexOf(i);if(s<0){s=hid[0]===cur?1:0;const b=fr.bmp.get(i);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,hero[s]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);hid[s]=i;hsz[s]=[b.width,b.height]}return s}
  let cur=-1;const hsz=[[1,1],[1,1]];
  function done(i,a,oy,cut){const s=up(i),m=D.fm[i],[w,h]=hsz[s],x0=nx(m[0]+ax),x1=nx(m[0]+w/D.q+ax),y0=ny(m[1]+ay+oy),y1=ny(m[1]+h/D.q+ay+oy),u=(w-.5)/D.hw,v=(h-.5)/D.hh;gl.useProgram(PT.P);gl.uniform3f(PT.u.cut,...(cut||[0,0,-99]));bind(0,hero[s]);gl.uniform1f(PT.u.a,a);send([x0,y0,0,1,0,0,0,0,0,x1,y0,0,1,u,0,0,0,0,x0,y1,0,1,0,v,0,0,0,x1,y1,0,1,u,v,0,0,0]);gl.uniform3f(PT.u.cut,0,0,-99)}
  return{init,reset(){R3=null;SPL.length=0;QL=Math.min(QL,2);qt=0},get ok(){return ok},gc,
    draw(t,dt){const N=D.F.length,i=fr.get(S.f,S.par);
      if(!ok){g.setTransform(1,0,0,1,0,0);g.fillStyle='#1d2a34';g.fillRect(0,0,cv.width,cv.height);if(i>=0){const m=D.fm[i],b=fr.bmp.get(i);g.setTransform(sc,0,0,sc,ox,oy);g.drawImage(b,m[0],m[1],b.width/D.q,b.height/D.q)}return}
      const z=Math.min(1,1080/cv.width)*QS[QL],nw=Math.round(cv.width*z),nh=Math.round(cv.height*z);if(gc.width!==nw||gc.height!==nh){gc.width=nw;gc.height=nh}W=nw;H=nh;ks=sc*nw/cv.width;kx=ox*nw/cv.width;ky=oy*nw/cv.width;
      const j=i<0?0:i%N,p=i<0?S.par:i/N|0,Rn=S.n*STEP,c=D.c[j];setCam(c,(p?-1:1)*D.a[j]*Math.PI/180);ax=shake*Math.sin(t*83);ay=shake*Math.sin(t*67);wox=mod(wox+wind(t)*dt,5600);const sag=S.sag;
      gl.viewport(0,0,W,H);
      // небо
      gl.useProgram(PT.P);gl.uniform1i(PT.u.s,0);gl.uniform3f(PT.u.cut,0,0,-99);bind(0,T.sky);gl.uniform1f(PT.u.a,1);const o=-Math.tan(CAM.a)*F/1080;send([nx(0),ny(110),0,1,o,0,0,0,0,nx(1080),ny(110),0,1,1+o,0,0,0,0,nx(0),ny(2470),0,1,o,1,0,0,0,nx(1080),ny(2470),0,1,1+o,1,0,0,0]);
      // стена
      gl.useProgram(PWl.P);for(let k=0;k<7;k++){const l=LT[k];lp[k*4]=l.p[0];lp[k*4+1]=l.p[1];lp[k*4+2]=l.p[2]+(l.c?c:l.z?D.z[j]:0);lp[k*4+3]=l.s}gl.uniform4fv(PWl.u.lp,lp);gl.uniform3f(PWl.u.eye,CAM.x,CAM.y,c);gl.uniform1f(PWl.u.T,t%208);gl.uniform1f(PWl.u.R,Rn);bind(2,T.noise);bind(3,T.broad);
      const Q=D.wall,HT=Q.tile[1]-Q.tile[0];for(const m of[0,1]){if(m&&CAM.a>.05)break;const u0=m?1.8:-1.8,u1=m?5.4:1.8;for(let k=0,v1=Q.tile[1]+Rn;k<12&&v1>c-1.75;k++,v1-=HT)brick('tile','rel',u0,u1,v1-HT,v1,m);brick('top','reltop',u0,u1,Q.top[0]+Rn,Q.top[1]+Rn,m)}
      // крепления лестницы к стене
      gl.useProgram(PT.P);for(let k=-1;k<14;k++){const v=Q.kv+Rn-k*4*STEP;if(v<c-1.6||v>c+7)continue;for(const b of D.krep)quad3(T.krep,b.p.map(q=>[q[0],q[1],q[2]+v]),b.t)}
      {const h0=Q.cut-.14,q=(Q.hook[3]-h0)/(Q.hook[3]-Q.hook[2]),P4=[[Q.hook[0],Q.hook[3]],[Q.hook[1],Q.hook[3]],[Q.hook[0],h0],[Q.hook[1],h0]].map(([u,v])=>wpt(PL,u,v+Rn)),k=Math.min(1,Math.max(0,CAM.a/.42+.5));for(const[o,al]of[[0,k<1?1:0],[.5,k]])if(al)quad3(T.hook,P4,[[o+.002,0],[o+.498,0],[o+.002,q],[o+.498,q]],al)}
      rain(t,false);drips(t,S.f,sag);flush();
      if(i>=0){cur=i;let cut=null;const v=Q.cut+Rn,A=[-1.5,1.5].map(u=>scr(...wpt(PL,u,v))).map(q=>[q[0]*ks+kx,H-(q[1]*ks+ky)]);if(Math.min(A[0][1],A[1][1])<H){const k=(A[1][1]-A[0][1])/(A[1][0]-A[0][0]);cut=[-k,1,k*A[0][0]-A[0][1]]}
        if(S.fade>0){const e=fr.get(S.prev,S.pp);if(e>=0&&e!==i){done(e,1,sag,cut);done(i,1-S.fade/.12,sag,cut)}else done(i,1,sag,cut)}else done(i,1,sag,cut);
        ropeStep(D.kn[i],t,dt);ropeDraw(sag);splash(i,t,dt,sag)}
      rain(t,true);flush();g.setTransform(1,0,0,1,0,0);g.drawImage(gc,0,0,cv.width,cv.height)}}})();
/* ---------- КАДРЫ Done: раскодированными держим только ближайшие ---------- */
const fr={bmp:new Map(),busy:new Set(),
  idx(f){const A=D.F;let a=0,b=A.length-1;while(b-a>1){const m=a+b>>1;A[m]<=f?a=m:b=m}return Math.abs(A[a]-f)<=Math.abs(A[b]-f)?a:b},
  id(f,p){const j=this.idx(f),i=j+p*D.F.length;return D.fb[i]?i:j-j%2}, // кадр ещё не докачался — берём соседний; // p — с какой стороны камера в этом повторе
  need(i){if(!D.fb[i]||this.bmp.has(i)||this.busy.has(i)||this.busy.size>5)return;this.busy.add(i);createImageBitmap(D.fb[i],{premultiplyAlpha:'premultiply'}).then(b=>{this.busy.delete(i);this.bmp.set(i,b)}).catch(()=>this.busy.delete(i))},
  ahead(f,sp,p){const N=D.F.length,W=[this.id(f,p)];for(let k=1;k<=7;k++){let q=f+sp*k/45,r=p;if(q>END){q-=END;r=D.side?1-p:0}W.push(this.id(q,r))}W.push(f>60?(1-p)*N:p*N,(f>60?(1-p)*N:p*N)+1);const keep=new Set(W);W.forEach(i=>this.need(i));if(this.bmp.size>22)for(const [i,b] of this.bmp){if(this.bmp.size<=16)break;if(!keep.has(i)&&Math.abs(i-W[0])>3){b.close();this.bmp.delete(i)}}},
  get(f,p){const N=D.F.length,i=this.id(f,p);if(this.bmp.has(i))return i;let best=-1,d=1e9;for(const k of this.bmp.keys()){const e=Math.abs(D.F[k%N]-f)+((k/N|0)===p?0:1e3);if(e<d){d=e;best=k}}return best}};
/* ---------- ДВИЖЕНИЕ ---------- */
const prog=()=>st&&st.cur?(M.pos-st.cur.p0)/st.ref:0;
const S={f:0,n:0,mode:'hang',rate:30,rel:false,go:false,hard:null,hurt:false,idle:0,fade:0,prev:null,flash:-9,amp:0,film:0,sag:0,sagV:0,par:0,pp:0};
const zf=p=>{const L=D.pull;let i=1;while(i<L.length-1&&L[i][0]<p)i++;const a=L[i-1],b=L[i];return mix(a[1],b[1],cl((p-a[0])/(b[0]-a[0]||1)))}; // доля пути веса -> кадр подтягивания
const EV=[[53,()=>X.cue('climb_creak',0,1.2)],[64,()=>X.cue('climb_hand',0,1.6)],[76,()=>{X.cue('climb_hand',0,1.6);X.cue('climb_step',.02,1.8)}],[WAIT+1,()=>{X.cue('climb_snap',0,.85);X.cue('climb_step',0,1.2);shake=Math.max(shake,7)}],[91,()=>{X.cue('climb_snap',0,.9);shake=Math.max(shake,9)}],
  [JERK-1,()=>{const h=S.hard;X.cue('climb_jerk',0,h?1:.6);S.sagV+=h?260:110;shake=Math.max(shake,h?24:10);if(h){S.hard=null;S.hurt=now();if(!st.ended)X.hurt(h)}else if(Math.random()<.4)X.cue('done_hurt',.03,.3)}],[117,()=>X.cue('climb_debris',0,2.5)]];
function flash(a){S.flash=now();S.amp=a}
function wrap(){S.prev=S.f;S.pp=S.par;S.par=D.side?1-S.par:0;S.f=0;S.n--;S.mode='hang';S.idle=0;S.fade=.12;
  if(S.n<NMIN){S.n=NMIN;flash(1);X.cue('climb_thunder',.25,.7)}} // последний повтор не дожат: пока ослепила молния, он снова на последней ступеньке перед крышей
function adv(dt,rate,to){const a=S.f;S.f=Math.min(to,a+rate*dt);for(const e of EV)if(a<e[0]&&S.f>=e[0])e[1]()}
function top(){S.go=false;S.c=st.rep;const r=X.impact(S.weak);S.mode='sw';if(r&&r.kill)film()}
function film(){if(S.film)return;S.film=now();S.mode='film';flash(1.6);const v=D.v;S.vt=0;if(!v)S.film=-1;else try{v.currentTime=0;const p=v.play();p&&p.catch(()=>{S.film=-1})}catch(e){S.film=-1}X.film()}
function step(dt,t){
  const up=st.phase==='up',first=st.cur&&st.cur.first;if(st.won&&!S.film)film();
  if(S.mode==='film'){S.f=Math.min(WAIT,S.f+30*dt);return}
  if(S.mode==='hang'){S.idle+=dt;S.f=st.over?0:3-3*Math.cos(S.idle*1.5);if((up||S.rel)&&!st.over){S.mode='pull';S.said=false;X.cue('climb_creak',0,1.6)}}
  if(S.mode==='pull'){
    if(S.rel){adv(dt,Math.max(26,(TOP-S.f)/.22),TOP);if(S.f>=TOP){S.rel=false;top()}}
    else if(st.phase!=='rest'){const T=Math.min(TOP-1,zf(cl((prog()+Math.max(0,M.v)/st.ref*.05)*(first?.92:1),0,1)));S.f+=cl((T-S.f)*(1-Math.exp(-dt*16)),-60*dt,140*dt);if(!S.said&&S.f>33){S.said=true;X.cue('climb_strain',0,st.fatigued?2:1.3)}}
    else{S.f-=dt*40;if(S.f<=14){S.prev=S.f;S.pp=S.par;S.f=0;S.mode='hang';S.idle=0;S.fade=.12}}} // не дотянул: опустился обратно
  else if(S.mode==='sw'){const c=st.rep,late=up&&c&&c!==S.c;
    // переставил руки, встал на ступеньку и ждёт: она ломается, когда ты почти опустился, и он повисает вместе с тобой
    const q=st.phase==='down'&&c?(c.posTop-M.pos)/Math.max(.05,c.amp||st.ref):0,go=S.hard||st.phase==='rest'||up||q>.45||st.over;if(go&&S.f>=TOP+6)S.go=true;
    const rate=late?80:S.hard?S.f<WAIT?150:45:S.go&&S.f<WAIT?48:30;adv(dt,rate,S.go?END:WAIT);if(S.f>=END-.01)wrap()}
  S.sagV+=(-190*S.sag-15*S.sagV)*dt;S.sag+=S.sagV*dt}
/* ---------- КАРТИНКА ---------- */
let next=now()+rnd(9,16);
function frame(ms){requestAnimationFrame(frame);if(!D||!X||!X.on()||!cv.getClientRects().length)return;st=X.st();if(!st)return;if(Math.abs(cv.clientWidth-cw)>1||Math.abs(cv.clientHeight-ch)>1)size();
  const t=now(),dt=cl(t-lt||.016,.001,.05);lt=t;fps+=(1/dt-fps)*.03;step(dt,t);shake*=Math.exp(-dt*8);S.fade=Math.max(0,S.fade-dt);
  const v=D.v;tune(t);if(S.film>0&&!S.vt&&(v.readyState>1&&v.currentTime>.01)&&t-S.film>.07)S.vt=t;if(S.film>0&&!S.vt&&t-S.film>2.5)S.film=-1;
  if(S.vt){const W=v.videoWidth,H=v.videoHeight,k=Math.max(cv.width/W,cv.height/H);g.setTransform(1,0,0,1,0,0);g.drawImage(v,(cv.width-W*k)*.58,(cv.height-H*k)*.5,W*k,H*k)}
  else{const sp=S.mode==='pull'?Math.max(12,Math.abs(M.v)/st.ref*34):S.mode==='hang'?6:40;fr.ahead(S.f,sp,S.par);view.draw(t,dt);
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
  // старт — после climb.bin (фоны и половина кадров первой стороны); остальные кадры и ролик докачиваются во время подхода
  const all=await getBin('climb.bin?v='+VER,SZ[0],n=>onP(Math.min(.95,n/SZ[0]*.95))),n=new DataView(all).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,n)));
  const at=k=>{const[p,o,l]=d.files[k];return[p,o+(p?0:4+n),l]},blob=(k,b)=>{const[,o,l]=at(k);return new Blob([new Uint8Array(b,o,l)],{type:/^k\d/.test(k)?'image/avif':'image/webp'})};
  d.fb=[];d.side=false;const put=(p,b)=>{for(let i=0;i<d.fm.length;i++)if(d.files['k'+i][0]===p)d.fb[i]=blob('k'+i,b)};put(0,all);
  d.im={};for(const k of['sky','tile','top','krep','hook','rel','reltop','noise','broad'])d.im[k]=await createImageBitmap(blob(k,all),{premultiplyAlpha:'premultiply'});
  {const [,o,l]=at('pts'),q=new Int16Array(all.slice(o,o+l));d.pts=[];let j=0;for(let i=0;i<d.fm.length;i++){const m=q[j++];d.pts.push(q.subarray(j,j+m*4));j+=m*4}}
  D=d;view.init();for(const i of[0,2])fr.need(i);onP(1);rest(d,put)})().catch(e=>{loading=null;throw e}))}
async function rest(d,put){for(;;)try{
  if(!d.v){const b=await getBin('climb_final.mp4?v='+VER,SZ[3]),v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));v.load();d.v=v}
  if(!d.odd){put(1,await getBin('climb2.bin?v='+VER,SZ[1]));d.odd=true}
  if(!d.side){put(2,await getBin('climb3.bin?v='+VER,SZ[2]));d.side=true}
  return}catch(e){console.warn('подъём докачивается:',e.message);await new Promise(r=>setTimeout(r,5000))}}
const nop=()=>{};
return{climb:true,thief:false,sup:false,vor:false,load,get ready(){return!!D},get fps(){return Math.round(fps)},init(x){X=x;M=x.M},pick:nop,
  // ушли в другой бой: раскрытые кадры закрываем, сжатые остаются — вернуться можно сразу
  free(){if(!D)return;for(const b of fr.bmp.values())b.close();fr.bmp.clear()},wake(){if(D&&!fr.bmp.size)for(const i of[0,2])fr.need(i)},
  reset(){if(!D)return;st=X.st();Object.assign(S,{f:0,n:st.plan-5,mode:'hang',rel:false,go:false,hard:null,hurt:0,fade:0,film:0,vt:0,sag:0,sagV:0,flash:-9,par:0,pp:0});shake=0;view.reset();try{D.v.pause();D.v.currentTime=0}catch(e){}},
  go(m,weak){st=X.st();if(!D||S.mode==='film')return;if(m==='up'||m==='warm')S.rel=false;else if(m==='rel'){S.rel=true;S.weak=!!weak}},
  down:nop,punish(){if(!st||st.ended)return;if(!D){X.hurt(st.rep);return}S.hard=st.rep},away:nop,get q(){return QL},_:{S,fr,view,step,frame,ql(q){QL=q}}}
})();
