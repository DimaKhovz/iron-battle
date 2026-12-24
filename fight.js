/* Бой: картинки, снятые из 3D-сцен (fight.bin), кадр выбирается по положению веса. Правила боя — в index.html. */
'use strict';
window.Fight=(()=>{
const VER='b4b48bfb',BYTES=15648974;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=x=>{x=cl(x);return x*x*(3-2*x)},now=()=>performance.now()/1000,rnd=(a,b)=>a+Math.random()*(b-a);
let D=null,X=null,M=null,st=null;
const prog=()=>st&&st.cur?(M.pos-st.cur.p0)/st.ref:0;
const IM={};const cv=document.querySelector('#fight'),g=cv.getContext('2d',{alpha:false});let VW=1092,VH=2366;let sc=1,ox=0,oy=0,shake=0,fps=60,GY=0;
function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);sc=Math.max(cv.width/VW,cv.height/VH);if(cv.width/VW<sc)sc=cv.width/VW;ox=(cv.width-VW*sc)/2;oy=cv.height*.53-1290*sc}
addEventListener('resize',size);
const put=(im,x,y,q)=>im&&im.complete&&im.naturalWidth&&(q||g).drawImage(im,x+im.ox,y+im.oy);
const hero={f:262,lv:0,mode:'rest',drop:0,kick:0,ang:0,av:0,prev:null,fade:0,t:0,
  reset(){Object.assign(this,{f:262,mode:'rest',drop:0,kick:0,ang:0,av:0,hurtT:0,low:0})},
  idx(f){const L=D.heroBy.u;let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m].f<=f?a=m:b=m}return Math.abs(L[a].f-f)<Math.abs(L[b].f-f)?a:b},
  meta(){if(this.f<172)return D.heroBy.u[this.idx(this.f)];const lv=Math.min(this.f>255?3:4,Math.round(cl(this.drop)*4)),L=D.heroBy['s'+lv];return L[Math.round(cl((this.f-172)/90)*(L.length-1))]},
  go(m,weak){if(m==='up'||m==='warm'){this.cross();this.f=57}if(this.mode==='warm'&&(m==='rest'||m==='ret')){this.cross();this.f=262;this.mode='rest';return}if(m==='rel')this.weak=!!weak,this.rate=Math.max(weak?16:30,(112-Math.min(this.f,111))/(weak?.36:.2));if(m==='ret'&&this.f<112&&this.mode!=='rel'){this.back=true}else if(m==='ret'){this.back=false;if(this.mode==='rel')this.pend=true}if(m==='rest'&&this.f<112&&!this.back&&this.mode!=='rel'){this.cross();this.f=262}if(this.mode==='rel'&&(m==='ret'||m==='rest')){this.pend=m;return}this.mode=m},
  cross(){this.prev=this.last;this.fade=1},
  step(dt,t){const f0=this.f;this.move(dt,t);this.wet(f0,this.f)},
  move(dt,t){
    if(this.mode==='warm'){const c=st&&st.cur;if(c&&st.phase!=='rest'){const top=57+42*(h=>h/(h+.05))(Math.max(0,c.pMax-c.p0)),q=st.phase==='down'?cl((c.posTop-M.pos)/Math.max(.04,c.amp)):0,h=Math.max(0,M.pos-c.p0),T=st.phase==='down'?mix(top,57,q):57+42*h/(h+.05);this.f+=(T-this.f)*(1-Math.exp(-dt*22));this.chg=cl((this.f-57)/40);if(Math.random()<dt*34*this.chg){const m=D.heroBy.u[this.idx(this.f)].h;sparks(m[0]+rnd(-12,12),m[1]+rnd(-12,12),2,rnd(-.4,.4))}}}
    if(this.mode==='up'){const p=prog(),k=X.rel;const T=p<.6*k/.85?mix(57,99,cl(p/(.6*k/.85))):mix(99,105,cl((p-.6*k/.85)/(k-.6*k/.85)));this.f+=(T-this.f)*(1-Math.exp(-dt*22));this.trem=(M.v<.12&&p>.15)?1:0}
    else this.trem=0;
    if(this.mode==='rel'){const b=this.f;this.f+=this.rate*dt;if(b<111.5&&this.f>=111.5)impact(this.weak);if(this.f>=113){this.f=113;this.mode='hold';if(this.pend){this.mode=this.pend===true?'ret':this.pend;this.pend=null}}}
    else if(this.mode==='hold'){this.f=Math.min(121,this.f+dt*20);this.trem=st&&st.phase==='top'?.6:0}
    else if(this.mode==='ret'){if(this.back){this.f-=dt*70;if(this.f<=57){this.f=262;this.back=false;this.mode='rest'}}else if(this.f<172)this.f+=dt*(62+70*this.drop);else if(st&&st.cur&&st.phase==='down'){const c=st.cur,q=cl((c.posTop-M.pos)/Math.max(.05,c.amp||st.ref));this.f=Math.max(this.f,Math.min(this.f+dt*110,172+90*q))}else this.mode='rest'}
    else if(this.mode==='rest'){if(this.f>=112&&this.f<262)this.f=Math.min(this.drop>.5?244:262,this.f+dt*(this.f<172?130:this.drop>.5?150:70))}
    // щит проседает, если вес идёт вниз слишком быстро; падает совсем, только когда правила в index.html решили, что вес брошен
    let tg=0;if(st&&st.phase==='down'&&st.cur)tg=st.cur.broke?1:cl((-M.v/Math.max(.1,st.cur.amp||st.ref)-1.7)/1.2)*.6;if(tg>.8)this.low=t;if((this.low&&t-this.low<.55&&this.mode!=='up'&&this.mode!=='rel')||(this.hurtT&&t-this.hurtT<.6))tg=1;this.drop+=(tg-this.drop)*(1-Math.exp(-dt*(tg>this.drop?11:3.2)));
    if(this.kick){this.av-=.55*this.kick;this.kick=0}this.av+=(-150*this.ang-13*this.av)*dt;this.ang+=this.av*dt;this.fade=Math.max(0,this.fade-dt*9)},
  // отражение снято отдельной камерой «из-под воды», поэтому стопы сходятся со своим отражением
  mirror(R){const m=this.meta(),c=D.mCrop,one=(n,al)=>{const im=IM['m'+n];if(!im)return;R.save();R.globalAlpha=al;R.translate(300,GY);R.rotate(-this.ang);R.translate(-300,-GY);R.drawImage(im,c[0]+im.ox*2,c[1]+im.oy*2,im.width*2,im.height*2);R.restore()};if(this.fade>0&&this.last&&this.prev&&this.prev!==m){one(this.prev.n,this.fade);one(m.n,1-this.fade)}else one(m.n,1)},
  // нога встала, упор при ударе: всплеск там, где стопа
  wet(a,b){if(b<=a||b-a>12)return;for(const e of D.steps)if(a<e.f&&b>=e.f&&now()-(e.t||-9)>.5){e.t=now();splash(e.x,e.y,e.k,e.n)}},
  draw(t){const m=this.meta(),im=IM[m.n],c=D.heroCrop;this.last=m;const br=1+.0025*Math.sin(t*1.9),j=this.trem?this.trem*1.6:0,jx=j*Math.sin(t*71),jy=j*Math.sin(t*57);
    const one=(im,al)=>{g.save();g.globalAlpha=al;g.translate(300+jx,GY+jy);g.rotate(this.ang);g.scale(1,br);g.translate(-300,-GY);put(im,c[0],c[1]);g.restore()};
    if(this.fade>0&&this.prev&&this.prev!==m){one(IM[this.prev.n],1);one(im,1-this.fade)}else one(im,1);const L=this.f<172?D.heroBy.u:null;if(L){const i=this.idx(this.f);for(const k of[1,2,4]){const q=L[i+k];if(q)IM[q.n].decode?.().catch(()=>{})}}}};
const guard={x:0,y:0,mode:'h',t0:0,ht:0,sx:0,sy:0,q:1,nv:0,fd:0,prv:null,
  // кадр по времени движения: в быстрых местах до 60 к/с, в медленных соседние кадры плавно перетекают
  fr(k,u){const s=k==='f'?2:st?st.stage:0,T=D.gt[s+k],n=T.length,lp=k==='h';if(lp)u=((u%1.2)+1.2)%1.2;let a=0,b=n;while(b-a>1){const m=a+b>>1;T[m]<=u?a=m:b=m}const j=a+1<n?a+1:lp?0:a,gap=j===a?0:(j?T[j]:1.2)-T[a],w=gap?cl((u-T[a])/gap):0;return gap>.02?[k,s,a,j,w]:[k,s,w>.5?j:a,j,0]},
  nm:(k,s,i)=>`g${s}_${k}_${String(i).padStart(2,'0')}`,
  warm(k,s,i,n){const T=D.gt[s+k];if(T)for(let q=i;q<Math.min(T.length,i+n);q++)IM[this.nm(k,s,q)]?.decode?.().catch(()=>{})},
  reset(){Object.assign(this,{mode:'h',t0:now(),x:0,y:0,nextRam:0,rage:0,smk:0,ramT:0,ht:now(),sx:0,sy:0,q:1,nv:Math.random()*3|0,fd:0,prv:null,sp:null,pre:0,wk:''})},
  nudge(){this.mode='n';this.t0=now()},strikeNow(){this.mode='r';this.t0=now();this.q=.42/.26;this.hitDone=false;this.force=true},
  hit(p){this.mode='x';this.t0=now();this.p=p;this.sx=this.x;this.sy=this.y;this.v=this.nv;this.nv=(this.v+1+(Math.random()*2|0))%3},
  fall(){this.mode='f';this.t0=now();this.sx=this.x;this.sy=this.y},leave(){this.mode='l';this.t0=now()},
  step(dt,t){const s=st?st.stage:0,u=t-this.t0;let x=Math.sin(t*1.1+1)*8,y=Math.sin(t*2.6)*11;if(s===2){x+=26*Math.sin(t*1.7)*Math.sin(t*.9);y+=34+16*Math.sin(t*3.4)*Math.sin(t*1.3)}const bx=x,by=y;let sp=this.fr('h',t-this.ht);const home=()=>{this.mode='h';this.ht=t;sp=this.fr('h',0)};
    if(hero.mode==='rel'&&!this.pre){this.pre=1;this.warm('x'+this.nv,s,0,5);if(s<2)this.warm('x'+this.nv,s+1,0,5);if(s===2)this.warm('f',2,0,5)}else if(hero.mode!=='rel')this.pre=0;
    if(this.mode==='h'&&st&&!st.over&&st.phase==='down'&&st.cur.attacked&&t>=this.nextRam-.42&&this.nextRam){this.mode='r';this.t0=t;this.q=1;this.hitDone=false}
    if(this.mode==='r'){let u=(t-this.t0)*this.q;if(u>.42)u=.42+(t-this.t0-.42/this.q);const G=hero.meta().g,T=D.tip[s],tx=G[0]-(D.gAnchor[0]+T[0]),ty=G[1]-(D.gAnchor[1]+T[1]);const over=hero.drop>.62?-70:0;
      if(u<.28){const k=ss(u/.28);x=mix(bx,58,k);y=mix(by,-14,k);sp=this.fr('r',u)}else if(u<.42){const k=((u-.28)/.14)**1.7;x=mix(58,tx+over,k);y=mix(-14,ty,k);sp=this.fr('r',u)}
      else{if(!this.hitDone){this.hitDone=true;const f=this.force;this.force=false;if(f)hero.drop=1;contact(f)}const k=ss((u-.42)/.42);x=mix(tx+over+20*Math.sin(cl((u-.42)/.2)*Math.PI),bx,k);y=mix(ty,by,k);sp=this.fr('r',u);if(k>=1){home();this.nextRam=t+[.28,.42,.85][s]+.42}}}
    else if(this.mode==='n'){const k=Math.exp(-u*5)*Math.sin(cl(u*6,0,3.1));x=bx+30*k;y=by+16*k;if(u>.9)this.mode='h'}
    else if(this.mode==='x'){const k=ss((u-.22)/1.0),e=1-Math.exp(-u*9),p=this.p;const d=[[72,95],[70,20],[40,190]][this.v];const z=Math.exp(-u*9);x=mix(this.sx*z+d[0]*e*p,bx,k);y=mix(this.sy*z+d[1]*e*p,by,k)-26*Math.sin(u*15)*Math.exp(-u*3);if(u<.95)sp=this.fr('x'+this.v,u);else if(u-dt<.95){this.ht=t;sp=this.fr('h',0)}if(k>=1)this.mode='h'}
    else if(this.mode==='l'){const k=u*u;x=bx+420*k;y=by-190*k}
    else if(this.mode==='f'){const FT=D.gt['2f'],li=w=>{let i=0;while(i<FT.length-1&&FT[i+1]<=w)i++;const j=Math.min(i+1,FT.length-1);return j===i?D.low[i]:mix(D.low[i],D.low[j],cl((w-FT[i])/(FT[j]-FT[i])))},low=li(u),z0=1.22,PP=278;let z;const v0=.6,tG=.36;if(u<tG)z=mix(z0,li(.36),(u/tG)**2);else{const w=u-tG;z=low+(w<.3?1.5*w-4.9*w*w:w<.42?.6*(w-.3)-4.9*(w-.3)**2:0);if(!this.gnd){this.gnd=true;shake=12;splash(D.gAnchor[0]+20,GY+8,1,40);splash(D.gAnchor[0]+110,GY+12,1,34);sparks(D.gAnchor[0]+60,GY-10,34,0);for(let q=0;q<9;q++)puff(D.gAnchor[0]+60+rnd(-110,110),GY-rnd(0,20),rnd(-60,60),-30,.95,'120,128,135',.5,60)}}x=12*(1-Math.exp(-u*14))+8*cl(u/.36)+6*(1-Math.exp(-Math.max(0,u-.36)*3));y=(z0-Math.max(z,low))*PP;x+=this.sx*Math.exp(-u*9);y+=this.sy*Math.exp(-u*9)*(u<tG?1-(u/tG)**2:0);sp=this.fr('f',u)}else this.gnd=false;
    if(this.mode!=='f')this.gnd=false;this.x=x;this.y=y;
    if(this.sp&&this.sp[0]!==sp[0]){this.prv=this.nm(...this.sp);this.fd=1;this.fv=sp[0]==='h'||sp[0]==='r'?10:22}this.fd=Math.max(0,this.fd-dt*(this.fv||10));this.sp=sp;const wk=sp[0]+sp[1]+sp[2];if(wk!==this.wk){this.wk=wk;this.warm(sp[0],sp[1],sp[2]+1,4)}this.smk-=dt;if(s>0&&this.smk<0){this.smk=s===2?.07:.2;const f=this.mode==='f';puff(D.gAnchor[0]+x+rnd(-14,14)+(f?20:18),D.gAnchor[1]+y-(f?20:78),rnd(-8,14),s===2?-120:-90,s===2?1.7:1.1,'40,42,48',s===2?.5:.3,s===2?34:20);if(s===2&&Math.random()<.05)sparks(D.gAnchor[0]+x-40,D.gAnchor[1]+y-20,8,-.6)}},
  lay(k,x,y,q){put(IM[this.nm(k[0],k[1],k[2])],x,y,q);if(k[4]>.02){q.globalAlpha=k[4];put(IM[this.nm(k[0],k[1],k[3])],x,y,q)}if(this.fd>0&&this.prv){q.globalAlpha=this.fd;put(IM[this.prv],x,y,q)}q.globalAlpha=1},
  mirror(R){const k=this.sp;if(!k)return;const c=D.gCrop;R.save();R.translate(this.x,2*GY+6-this.y);R.scale(1,-1);this.lay(k,c[0],c[1],R);R.restore()},
  draw(){const k=this.sp;if(!k)return;const c=D.gCrop;    const h=cl(1-(GY-(D.gAnchor[1]+this.y)-120)/420,.12,1);shadow(D.gAnchor[0]+this.x,GY+6,150,.42*h);this.lay(k,c[0]+this.x,c[1]+this.y,g)}};
function shadow(x,y,r,a){g.save();g.translate(x,y);g.scale(1,.13);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(4,8,12,${a})`);q.addColorStop(1,'rgba(4,8,12,0)');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore()}
const spk={x:0,y:0,joy:-9,mirror(R){if(!this.n)return;R.save();R.translate(this.x,2*GY-this.y-this.hy);R.scale(1,-1);put(IM[this.n],D.sCrop[0],D.sCrop[1],R);R.restore()},draw(t,dt){const m=hero.meta(),tx=m.e[0]-28-D.sAnchor[0]+10*Math.sin(t*1.5),ty=-8+12*Math.sin(t*2.5)-(hero.mode==='rel'||hero.mode==='hold'?18:0);this.x+=(tx-this.x)*(1-Math.exp(-dt*2.6));this.y+=(ty-this.y)*(1-Math.exp(-dt*3.5));const j=t-this.joy;let n=D.spark.i[(t*12|0)%D.spark.i.length],hy=0;if(j>0&&j<1.3){n=D.spark.j[Math.min(D.spark.j.length-1,j*11|0)];hy=-26*Math.abs(Math.sin(j*7))}else if(hero.mode==='hold'&&hero.f<121)n=D.spark.w[Math.min(D.spark.w.length-1,5+((hero.f-113)|0))];this.n=n;this.hy=hy;put(IM[n],D.sCrop[0]+this.x,D.sCrop[1]+this.y+hy)}};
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
      s+=d/max(r,.01)*exp(-e*e)*sin((r-Q)*6.283/c.z)*g.w*pow(1.-k,1.5)*min(1.,g.z*12.);}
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
function impact(weak){const r=X.impact(weak);if(!r)return;const pw=r.pw,h=D.heroBy.u[hero.idx(112)].h;
  if(pw<.5&&!r.kill){sparks(h[0]+18,h[1]+10,14,1);guard.nudge();return}
  shake=16*pw;sparks(h[0]+26,h[1]+16,Math.round((r.crit?80:46)*pw),1.5);dust(h[0]+30,h[1]+10);
  if(r.from<1&&r.stage>=1)drop(1);if(r.from<2&&r.stage>=2)drop(2);if(r.stage>r.from||r.crit)spk.joy=now()+.3;
  if(r.kill){guard.fall();spk.joy=now();setTimeout(()=>{hero.pend=null;hero.mode='rest'},1000);return}guard.hit(pw)}
function contact(forced){if(st.over&&!forced)return;const c=st.rep,m=hero.meta().g;
  if(forced||(c&&c.broke&&!c.hurt)){hero.hurtT=now();hero.kick=2.6;shake=14;X.hurt(c);return}
  sparks(m[0],m[1],st.stage===2?10:22,-1);hero.kick=st.stage===2?.5:1;shake=Math.max(shake,st.stage===2?3:6);X.block(c)}
let lt=0,cw=0,chh=0;function frame(ms){requestAnimationFrame(frame);if(!D||!X||!cv.offsetParent&&!cv.getClientRects().length)return;st=X.st();if(!st)return;if(Math.abs(cv.clientWidth-cw)>1||Math.abs(cv.clientHeight-chh)>1){cw=cv.clientWidth;chh=cv.clientHeight;size()}const t=now(),dt=cl(t-lt||.016,.001,.05);lt=t;fps+=(1/dt-fps)*.03;
  hero.step(dt,t);guard.step(dt,t);shake*=Math.exp(-dt*9);const sx=shake*Math.sin(t*83),sy=shake*Math.sin(t*67);
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#24343f';g.fillRect(0,0,cv.width,cv.height);g.setTransform(sc,0,0,sc,ox+sx*sc,oy+sy*sc);const b=IM.bg;if(b&&b.complete&&b.naturalWidth){g.drawImage(b,-24,-24);const top=(-oy/sc),bot=(cv.height-oy)/sc;if(top<-24){g.fillStyle=D.top;g.fillRect(-60,top-40,VW+120,-24-top+42)}if(bot>VH+24){g.fillStyle=D.bot;g.fillRect(-60,VH+22,VW+120,bot-VH+60)}
    const R=water.begin();spk.mirror(R);guard.mirror(R);for(const p of plates){const c=D.gCrop;R.save();R.translate(p.x,2*p.g-p.y);R.scale(1,p.rest?-mix(1,.5,p.f):-1);R.rotate(p.a);put(p.im,c[0]-p.c[0],c[1]-p.c[1],R);R.restore()}hero.mirror(R);R.lineCap='round';for(const p of fx)if(!p.k&&p.y<GY){const k=1-p.a/p.l;R.strokeStyle=`rgba(255,170,80,${k})`;R.lineWidth=2+3*k;R.beginPath();R.moveTo(p.x,2*GY-p.y);R.lineTo(p.x-p.vx*.022,2*GY-p.y+p.vy*.022);R.stroke()}water.draw(t,dt)}
  for(const q of D.feet)shadow(q[0],q[1]+3,62,.5);spk.draw(t,dt);hero.draw(t);guard.draw();drawFx(dt);rain(dt);
  if(hero.hurtT&&t-hero.hurtT<.6){g.setTransform(1,0,0,1,0,0);const k=1-(t-hero.hurtT)/.6,q=g.createRadialGradient(cv.width/2,cv.height*.5,cv.width*.35,cv.width/2,cv.height*.5,cv.height*.6);q.addColorStop(0,'rgba(190,30,10,0)');q.addColorStop(1,`rgba(190,30,10,${.6*k})`);g.fillStyle=q;g.fillRect(0,0,cv.width,cv.height)}
  if(!st.over)gauge()}
function gauge(){const d=cv.width/390,x=cv.width-17*d,h=cv.height*.17,y1=cv.height*.57,p=st.phase==='rest'?0:cl(prog(),0,1.08);g.setTransform(1,0,0,1,0,0);g.fillStyle='#0008';g.fillRect(x,y1-h,6*d,h);g.fillStyle='#ffc549';g.fillRect(x-4*d,y1-h*X.rel-1*d,14*d,2*d);g.fillStyle=st.phase==='down'?(hero.drop>.4?'#ff7a5c':'#7fd6a0'):'#e8edf0';g.fillRect(x-3*d,y1-h*p-3*d,12*d,6*d)}
requestAnimationFrame(frame);
/* ---------- ЗАГРУЗКА: fight.bin + fight2.bin (одно целое, разрезано пополам) = [длина описания][описание][картинки подряд] ---------- */
let loading=null;
function load(onProgress){return loading||(loading=(async()=>{const parts=[];let got=0;
  for(const f of['fight.bin','fight2.bin']){const r=await fetch(f+'?v='+VER);if(!r.ok)throw Error(r.status);const rd=r.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProgress(Math.min(.9,got/BYTES*.9))}}
  if(got!==BYTES)throw Error('fight.bin '+got);
  const all=await new Blob(parts).arrayBuffer(),n=new DataView(all).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,n))),L=d.files.slice();let k=0;
  const one=async()=>{while(L.length){const [name,x,y,o,len]=L.shift();await new Promise((ok,no)=>{const i=new Image();i.onload=()=>{i.ox=x;i.oy=y;IM[name]=i;ok()};i.onerror=()=>no(Error(name));i.src=URL.createObjectURL(new Blob([new Uint8Array(all,4+n+o,len)],{type:'image/webp'}))});k++;if(k%20===0)onProgress(.9+.1*k/d.files.length)}};
  await Promise.all(Array.from({length:8},one));D=d;VW=D.W;VH=D.H;GY=D.ground;water.init();hero.last=hero.meta();onProgress(1)})().catch(e=>{loading=null;throw e}))}
return{load,get ready(){return!!D},get fps(){return Math.round(fps)},init(x){X=x;M=x.M},reset(){if(!D)return;st=X.st();hero.reset();hero.last=hero.meta();guard.reset();fx.length=0;plates.length=0;shake=0},
  go(m,weak){st=X.st();if(D)hero.go(m,weak)},down(t){guard.nextRam=t+.95},punish(){if(D)guard.strikeNow();else X.hurt(X.st().rep)},away(){guard.leave()},_:{hero,guard,frame,water,splash,fx}}
})();
