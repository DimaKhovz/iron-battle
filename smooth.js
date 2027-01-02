/* Плавный Done: любое положение между двумя снятыми кадрами (план 9.35).
   В flow_*.bin для каждой пары соседних кадров записано, куда и насколько сдвинулась каждая часть тела и молот.
   Видеокарта сдвигает оба кадра навстречу друг другу и получает настоящий промежуточный кадр, а не двоение.
   Скорость и место по-прежнему задаёт датчик. Нет видеокарты или файла — рисуем ближайший снятый кадр, как раньше. */
'use strict';
window.mkSmooth=()=>{
const gc=document.createElement('canvas');let gl=null,ok=false,D=null,U={},T=[],FT=[],tick=0,key='',mir=null,BUF=null,W=0,H=0;
const VS='attribute vec2 a;varying vec2 p;uniform vec4 R,V;void main(){p=R.xy+a*R.zw;gl_Position=vec4(V.xy+a*V.zw,0.,1.);}';
const FS=`precision highp float;varying vec2 p;uniform sampler2D A,B,F,G;uniform vec4 a,b,o;uniform vec2 m,s;uniform float w;
vec2 fl(sampler2D t,vec2 c,float k){return (texture2D(t,c).ra*255.-128.)*k;}
vec4 im(sampler2D t,vec4 r,vec2 q){vec2 c=(q-r.xy)/r.zw,e=step(vec2(0.),c)*step(c,vec2(1.));return texture2D(t,c)*e.x*e.y;}
void main(){vec2 h=vec2(p.x,m.x*p.y+m.y),c=(h-o.xy)/o.zw,f=fl(F,c,s.x)+fl(G,c,s.y);f.y*=m.x;gl_FragColor=mix(im(A,a,p-w*f),im(B,b,p+(1.-w)*f),w);}`;
function tex(){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x}
function init(){try{key='';W=D.area[2];H=D.area[3];gc.width=W;gc.height=H+(mir?mir.h/2:0);gl=gl||gc.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:true});if(!gl)return;
  const P=gl.createProgram();for(const[k,c]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(P,h)}gl.bindAttribLocation(P,0,'a');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);
  for(const n of['R','V','A','B','F','G','a','b','o','m','s','w'])U[n]=gl.getUniformLocation(P,n);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  ['A','B','F','G'].forEach((n,i)=>gl.uniform1i(U[n],i));gl.disable(gl.BLEND);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);T=Array.from({length:mir?8:5},()=>({x:tex(),k:'',n:0}));FT=Array.from({length:4},()=>({x:tex(),k:-1,n:0}));ok=true}catch(e){console.warn('плавный Done:',e.message);ok=false}}
gc.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});gc.addEventListener('webglcontextrestored',()=>init());
const slot=(L,k,put)=>{let s=L.find(q=>q.k===k);if(!s){s=L.reduce((a,b)=>a.n<b.n?a:b);gl.bindTexture(gl.TEXTURE_2D,s.x);put();s.k=k}s.n=++tick;return s.x};
const im=(k,b)=>slot(T,k,()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b)),fld=i=>slot(FT,i,()=>{const n=D.gw*D.gh*2;gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,D.gw,D.gh,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,BUF.subarray(i*n,i*n+n))});
return{get ok(){return ok},get area(){return D&&D.area},cv:gc,get mir(){return mir},
  // mr — где отражение: {x,y,h,w} на экране, gy — удвоенная линия пола (для отражения, снятого отдельной камерой)
  async load(buf,mr){if(!window.DecompressionStream)return;const b=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),c=d.gw*d.gh,s=new Int8Array(b,4+n);
    BUF=new Uint8Array(s.length);for(let i=0;i<d.k.length;i++)for(let q=0;q<2;q++){let r=(i*2+q)*c,o=i*c*2+q;for(let y=0;y<d.gh;y++){let v=0;for(let x=0;x<d.gw;x++,r++,o+=2){v=v+s[r]<<24>>24;BUF[o]=v+128}}if((i&63)===63&&q)await new Promise(r=>setTimeout(r,0))}
    d.at={};let i=0;for(const k in d.seq){const L=d.seq[k];L.forEach((x,j)=>d.at[x]=[i+j,k]);i+=L.length-1}mir=mr||null;D=d;init()},
  // можно ли построить кадры между a и b (соседние или через один)
  can(a,b){if(!ok)return false;const p=D.at[a],q=D.at[b];return!!p&&!!q&&p[1]===q[1]&&q[0]>p[0]&&q[0]-p[0]<3},
  // a, b = {n имя, b картинка, x, y}; w — доля пути от a к b; ma, mb — отражения (в половинном размере)
  draw(a,b,w,ma,mb){const one=a===b||a.n===b.n;if(one)w=0;const k=a.n+b.n+w.toFixed(3)+(ma?1:0);if(k===key)return true;const i=one?0:D.at[a.n][0],j=one?1:D.at[b.n][0],ti=[im(a.n,a.b),im(b.n,b.b),fld(i),fld(j-1)],A=D.area;
    const go=(R,V,ra,rb,m,t)=>{t.forEach((x,q)=>{gl.activeTexture(gl.TEXTURE0+q);gl.bindTexture(gl.TEXTURE_2D,x)});gl.activeTexture(gl.TEXTURE0);gl.viewport(0,0,gc.width,gc.height);gl.uniform4fv(U.R,R);gl.uniform4f(U.V,V[0]/gc.width*2-1,1-V[1]/gc.height*2,V[2]/gc.width*2,-V[3]/gc.height*2);gl.uniform4fv(U.a,ra);gl.uniform4fv(U.b,rb);gl.uniform4fv(U.o,A);gl.uniform2fv(U.m,m);gl.uniform2f(U.s,one?0:D.k[i],j-1>i?D.k[j-1]:0);gl.uniform1f(U.w,w);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
    const big=(f,z)=>[f.x,f.y,f.b.width*z,f.b.height*z];
    if(ma&&mir){const t=[im(ma.n,ma.b),im(mb.n,mb.b),ti[2],ti[3]];go(A,[0,0,W,H],big(a,1),big(b,1),[1,0],ti);go([mir.x,mir.y,mir.w,mir.h],[0,H,mir.w/2,mir.h/2],big(ma,2),big(mb,2),[-1,mir.gy],t)}
    else go(A,[0,0,W,H],big(a,1),big(b,1),[1,0],ti);key=k;return true}}};
/* раскрытые кадры: держим только ближайшие, раскрываем заранее и не на главном потоке */
window.mkFrames=(cap)=>{const M=new Map(),W=new Set();let t=0;
  return{has:n=>M.has(n),get(n){const e=M.get(n);if(e){e.u=t;return e.b}return null},tick(){t++;if(M.size>cap){const L=[...M].filter(([,e])=>!e.pin&&t-e.u>30).sort((a,b)=>a[1].u-b[1].u);for(const[n,e]of L){if(M.size<=cap)break;e.b.close();M.delete(n)}}},
    need(n,blob,pin){const e=M.get(n);if(e){e.u=t;if(pin)e.pin=1;return true}if(blob&&!W.has(n)&&(pin||W.size<6)){W.add(n);createImageBitmap(blob,{premultiplyAlpha:'premultiply'}).then(b=>{M.set(n,{b,u:t,pin})}).catch(()=>{}).finally(()=>W.delete(n))}return false}}};
