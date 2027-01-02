/* Загрузка больших файлов: зависла или оборвалась — продолжаем с того же места, а не с нуля.
   getBin(имя?v=…, размер|0, onP(скачано)). Очередь решает выбранное место (getBin.go('roof')): его файлы качаются первыми,
   остальные уступают им интернет и потом продолжают с того же байта. */
'use strict';
window.getBin=(()=>{
const HANG=12000,TRIES=8,part={},wait=ms=>new Promise(r=>setTimeout(r,ms)),live=new Set();let place='guard';
const ORDER={guard:['b0','g0','flow_u','spark_u','b1','g1','super','v0','v1'],thief:['b0','v0','flow_u','spark_u','b1','v1','super','g0','g1'],roof:['climb.','climb'],car:['car.','car'],bot:['bot0','flow_r','spark_r','bot1','bot3','bot2','bot4']};
const rank=url=>{const i=ORDER[place].findIndex(x=>url.startsWith(x));return i<0?9:i};
const yields=url=>{const r=rank(url);for(const o of live)if(rank(o.url)<r)return true;return false};
const settle=()=>{for(const o of live)if(o.ab&&yields(o.url)){o.gave=true;o.ab.abort()}};
const get=async(url,size,onP=()=>{})=>{
  const P=part[url]||(part[url]={a:[],n:0}),me={url,ab:null,gave:false};let bad=0;live.add(me);settle();
  try{for(;;){
    while(yields(url))await wait(200);
    const n0=P.n,ab=new AbortController();let w=0;me.ab=ab;me.gave=false;const arm=()=>{clearTimeout(w);w=setTimeout(()=>ab.abort(),HANG)};
    try{
      arm();const r=await fetch(url,P.n?{signal:ab.signal,cache:'no-store',headers:{Range:`bytes=${P.n}-`}}:{signal:ab.signal});if(!r.ok)throw Error(url+' '+r.status);
      if(P.n&&r.status!==206){P.a=[];P.n=0} // сервер не умеет продолжать: берём файл заново
      const rd=r.body.getReader();for(;;){arm();const{done,value}=await rd.read();clearTimeout(w);if(done)break;P.a.push(value);P.n+=value.length;onP(P.n)}
      if(size&&P.n!==size){if(P.n>size){P.a=[];P.n=0}throw Error(url+' '+P.n)}
      delete part[url];return new Blob(P.a).arrayBuffer()
    }catch(e){clearTimeout(w);ab.abort();me.ab=null;if(me.gave)continue; // уступили выбранному месту: продолжим потом
      bad=P.n>n0?1:bad+1;if(bad>TRIES)throw e;await wait(Math.min(4000,300*2**bad))}
  }}finally{live.delete(me)}
};
get.go=p=>{if(ORDER[p]){place=p;settle()}};
return get})();
