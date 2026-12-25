/* Датчик WitMotion WT9011DCL по Bluetooth (Web Bluetooth, Chrome на Android/ПК).
   Протокол: https://wit-motion.gitbook.io/witmotion-sdk/ble-5.0-protocol/bluetooth-5.0-communication-protocol
   Наружу отдаёт отсчёты той же формы, что событие devicemotion у телефона (accelerationIncludingGravity, acceleration),
   плюс своё ровное время t: пакеты по Bluetooth приходят пачками, по времени прихода считать скорость нельзя. */
(function(root){
// у WitMotion адреса заканчиваются на 9a34fb (а не на обычные 9b34fb); на всякий случай пробуем оба
const TAILS=['a','b'],uuid=(n,x)=>'0000'+n+'-0000-1000-8000-00805f9'+x+'34fb';
const G0=9.81,RAD=Math.PI/180;
const RATE={10:6,20:7,50:8,100:9};
const s16=(lo,hi)=>{const v=lo|hi<<8;return v>32767?v-65536:v};

// разбор потока байтов: 0x55 0x61 + 18 байт движения, 0x55 0x71 + 18 байт ответа на запрос регистра
class Parser{
  constructor(onData,onReg){this.buf=[];this.onData=onData;this.onReg=onReg;this.bad=0}
  push(bytes){
    const b=this.buf;for(const x of bytes)b.push(x);
    while(b.length>=20){
      if(b[0]!==0x55||(b[1]!==0x61&&b[1]!==0x71)){b.shift();this.bad++;continue}
      const p=b.splice(0,20),w=i=>s16(p[i],p[i+1]);
      if(p[1]===0x61)this.onData({ax:w(2)/32768*16*G0,ay:w(4)/32768*16*G0,az:w(6)/32768*16*G0,wx:w(8)/32768*2000,wy:w(10)/32768*2000,wz:w(12)/32768*2000,roll:w(14)/32768*180,pitch:w(16)/32768*180,yaw:w(18)/32768*180});
      else this.onReg(p[2]|p[3]<<8,[0,1,2,3,4,5,6,7].map(i=>w(4+i*2)));
    }
  }
}
// ровные часы: шаг по частоте датчика, медленно подтянутый ко времени прихода
class Clock{
  constructor(hz){this.dt=1/hz;this.t=null}
  next(now){
    if(this.t==null||Math.abs(now-this.t-this.dt)>.3){const gap=this.t!=null;this.t=now;return {t:now,dt:this.dt,gap}}
    const dt=Math.max(.2*this.dt,this.dt+(now-this.t-this.dt)*.03);this.t+=dt;return {t:this.t,dt,gap:false};
  }
}
// где низ: гироскоп поворачивает направление тяжести, акселерометр поправляет его, когда датчик спокоен. Компас не нужен (магнит его сбивает)
class Gravity{
  constructor(){this.g=null}
  step(s,dt){
    const a=[s.ax,s.ay,s.az],w=[s.wx*RAD,s.wy*RAD,s.wz*RAD];
    if(!this.g){this.g=a.slice()}
    else{
      const g=this.g,n=Math.max(1,Math.ceil(Math.hypot(...w)*dt/.02)),h=dt/n;
      for(let i=0;i<n;i++){const [x,y,z]=g;g[0]+=(y*w[2]-z*w[1])*h;g[1]+=(z*w[0]-x*w[2])*h;g[2]+=(x*w[1]-y*w[0])*h}
    }
    const g=this.g,off=Math.abs(Math.hypot(...a)-G0),spin=Math.hypot(s.wx,s.wy,s.wz);
    const tau=off<.15&&spin<8?.5:off<.6&&spin<60?6:0;if(tau)for(let i=0;i<3;i++)g[i]+=(a[i]-g[i])*Math.min(1,dt/tau);
    const m=Math.hypot(...g)||1;for(let i=0;i<3;i++)g[i]*=G0/m;
    return g;
  }
}
const pct=v=>{const T=[[396,100],[393,90],[387,75],[382,60],[379,50],[377,40],[373,30],[370,20],[368,15],[350,10],[340,5]];if(v>=500)return v>830?100:null;for(const [a,p] of T)if(v>a)return p;return 0};

class Sensor{
  constructor(h={}){this.h=h;this.hz=50;this.reset();this.want=false}
  reset(){this.clock=new Clock(this.hz);this.grav=new Gravity();this.arr=[];
    this.parser=new Parser(s=>this.sample(s),(r,v)=>{if(r===0x64)this.emit('battery',{raw:v[0],volt:v[0]/100,percent:pct(v[0])})})}
  emit(n,x){this.h[n]&&this.h[n](x)}
  static supported(){return !!(root.navigator&&navigator.bluetooth)}
  bytes(b,now){this.now=now==null?performance.now()/1000:now;this.last=this.now;this.parser.push(b)}
  sample(s){
    const c=this.clock.next(this.now);if(c.gap)this.emit('gap');
    this.arr.push(this.now);while(this.arr.length&&this.now-this.arr[0]>2)this.arr.shift();
    const g=this.grav.step(s,c.dt),lin={x:s.ax-g[0],y:s.ay-g[1],z:s.az-g[2]};
    this.emit('motion',{t:c.t,dt:c.dt,gap:c.gap,raw:s,accelerationIncludingGravity:{x:s.ax,y:s.ay,z:s.az},acceleration:lin,up:(lin.x*g[0]+lin.y*g[1]+lin.z*g[2])/G0});
  }
  // настоящая частота за последние 2 секунды
  rate(){const a=this.arr,n=a.length;return n<5?0:(n-1)/Math.max(.05,a[n-1]-a[0])}
  async connect(all){
    const services=TAILS.map(x=>uuid('ffe5',x));
    this.emit('state','choose');
    this.dev=await navigator.bluetooth.requestDevice(all?{acceptAllDevices:true,optionalServices:services}:{filters:[{namePrefix:'WT'},{services:[services[0]]}],optionalServices:services});
    this.want=true;
    if(!this.dev.__iron){this.dev.__iron=true;this.dev.addEventListener('gattserverdisconnected',()=>this.lost())}
    await this.open();
  }
  async open(){
    this.emit('state','connecting');
    const gatt=await this.dev.gatt.connect();let svc,tail;
    for(const x of TAILS){try{svc=await gatt.getPrimaryService(uuid('ffe5',x));tail=x;break}catch(e){}}
    if(!svc){this.want=false;gatt.disconnect();throw new Error('not-witmotion')}
    this.rx=await svc.getCharacteristic(uuid('ffe4',tail));this.tx=await svc.getCharacteristic(uuid('ffe9',tail));
    this.reset();
    if(!this.rx.__iron){this.rx.__iron=true;this.rx.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value;this.bytes(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))})}
    await this.rx.startNotifications();
    await this.setRate(this.hz);
    this.emit('state','on');
    clearInterval(this.iv);this.mute=false;let n=0;this.last=performance.now()/1000;
    this.iv=setInterval(()=>{n++;
      const quiet=performance.now()/1000-this.last>3;if(quiet!==!!this.mute){this.mute=quiet;this.emit('state',quiet?'silent':'on')}
      if(n===2&&this.rate()<this.hz*.6)this.setRate(this.hz).catch(()=>{}); // датчик не услышал — повторяем один раз
      if(n%15===3)this.send([0xFF,0xAA,0x27,0x64,0]).catch(()=>{});
    },2000);
  }
  // запись строго по очереди: Bluetooth не принимает две команды сразу
  send(b){const go=()=>{const d=new Uint8Array(b);return this.tx.writeValueWithoutResponse?this.tx.writeValueWithoutResponse(d):this.tx.writeValue(d)};
    return this.q=(this.q||Promise.resolve()).catch(()=>{}).then(go)}
  // настройку в память датчика не сохраняем: после выключения он вернётся к заводской
  async setRate(hz){this.hz=hz;this.clock=new Clock(hz);await this.send([0xFF,0xAA,0x03,RATE[hz],0])}
  async lost(){
    clearInterval(this.iv);if(!this.want||this.busy)return;this.busy=true;this.emit('drop');
    for(let i=0;i<8&&this.want;i++){this.emit('state','lost');await new Promise(r=>setTimeout(r,500+i*700));
      if(!this.want)break;try{await this.open();this.busy=false;return}catch(e){}}
    this.busy=false;if(this.want){this.want=false;this.emit('state','off')}
  }
  disconnect(){this.want=false;clearInterval(this.iv);try{this.dev.gatt.disconnect()}catch(e){}this.emit('state','off')}
}

/* Простой счётчик повторов для проверки датчика (в самой игре свой, точнее). up — ускорение вверх, м/с² */
class Reps{
  constructor(on){this.on=on||(()=>{});this.min=.12;this.clear()}
  clear(){this.n=0;this.v=0;this.p=0;this.b=0;this.st='rest';this.w=[];this.W=[];this.still=true;this.log=[];this.f=null;this.nf=.35;this.q=0}
  step(m){
    const {t,dt,up}=m,s=m.raw,w=this.w;
    if(m.gap){this.v=0;this.st='rest';w.length=0;this.W.length=0;this.f=null}
    this.f=this.f==null?up:this.f+(up-this.f)*(1-Math.exp(-dt/.06));
    w.push([t,this.f,Math.hypot(s.wx,s.wy,s.wz)]);while(t-w[0][0]>.4)w.shift();
    let lo=1e9,hi=-1e9,sp=0,sum=0;for(const x of w){lo=Math.min(lo,x[1]);hi=Math.max(hi,x[1]);sp=Math.max(sp,x[2]);sum+=x[1]}
    const mean=sum/w.length,full=t-w[0][0]>.3;
    // шум датчика в покое: самый спокойный отрезок в 1,2 с
    const W=this.W;W.push([t,this.f]);while(t-W[0][0]>1.2)W.shift();
    if(t-W[0][0]>1.1&&this.st==='rest'){let l=1e9,h=-1e9;for(const x of W){l=Math.min(l,x[1]);h=Math.max(h,x[1])}this.nf=Math.min(this.nf,Math.max(.05,Math.min(.35,(h-l)*.85)))}
    const flat=full&&hi-lo<this.nf&&sp<12;this.q3=flat?(this.q3||0)+dt:0;
    const calm=flat&&(Math.abs(mean-this.b)<(this.n||this.st!=='rest'?.07:.3)||(this.st==='rest'&&this.q3>1.6)); // ноль датчика уплыл: 1,6 с полной тишины — верим ей
    this.q=calm?this.q+dt:0;
    // плавное движение почти без ускорения похоже на покой: внутри повтора верим «стоит», только если и скорость уже около нуля
    this.still=calm&&(this.st==='rest'||Math.abs(this.v)<.045||this.q>2.5);
    if(this.still){this.b+=(mean-this.b)*Math.min(1,dt/.5);this.v*=Math.exp(-dt/.05)}
    else this.v+=(up-this.b)*dt;
    this.p+=this.v*dt;const v=this.v;
    if(this.st==='rest'){if(v>.07){this.st='up';this.p0=this.p;this.t0=t;this.pk=v}}
    else if(this.st==='up'){this.pk=Math.max(this.pk,v);if(v<.02){this.amp=this.p-this.p0;if(this.amp<this.min)this.st='rest';else{this.st='top';this.t1=t}}}
    else if(this.st==='top'){if(v>.1)this.st='up';else if(v<-.06){this.st='down';this.t2=t;this.pt=this.p}else if(t-this.t1>10)this.st='rest'}
    else if(this.st==='down'){const path=this.pt-this.p;
      if(v>-.03&&(path>.5*this.amp||this.still)){this.st='rest';if(this.v>-.1&&this.v<.05)this.v=0;
        if(path>.4*this.amp){const r={n:++this.n,up:this.t1-this.t0,hold:this.t2-this.t1,down:t-this.t2,amp:this.amp,peak:this.pk};this.log.push(r);this.on(r)}}
      else if(t-this.t2>10)this.st='rest'}
  }
}
const api={Sensor,Parser,Clock,Gravity,Reps,pct};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.IronSensor=api;
})(typeof window!=='undefined'?window:globalThis);
