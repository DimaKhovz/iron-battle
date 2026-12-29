/* Загрузка больших файлов: зависла или оборвалась — продолжаем с того же места, а не с нуля.
   getBin(имя?v=…, размер|0, onP(скачано), first): first=true — главная загрузка, остальные (false) на это время уступают ей интернет. */
'use strict';
window.getBin=(()=>{
const HANG=12000,TRIES=8,part={},wait=ms=>new Promise(r=>setTimeout(r,ms)),low=new Set();let main=0;
return async(url,size,onP=()=>{},first=true)=>{
  const P=part[url]||(part[url]={a:[],n:0});let bad=0;if(first){main++;low.forEach(c=>c.abort())}
  try{for(;;){
    const n0=P.n,ab=new AbortController();let w=0;const arm=()=>{clearTimeout(w);w=setTimeout(()=>ab.abort(),HANG)};
    try{
      if(!first){while(main)await wait(300);low.add(ab)}
      arm();const r=await fetch(url,P.n?{signal:ab.signal,cache:'no-store',headers:{Range:`bytes=${P.n}-`}}:{signal:ab.signal});if(!r.ok)throw Error(url+' '+r.status);
      if(P.n&&r.status!==206){P.a=[];P.n=0} // сервер не умеет продолжать: берём файл заново
      const rd=r.body.getReader();for(;;){arm();const{done,value}=await rd.read();clearTimeout(w);if(done)break;P.a.push(value);P.n+=value.length;onP(P.n)}
      if(size&&P.n!==size){if(P.n>size){P.a=[];P.n=0}throw Error(url+' '+P.n)}
      delete part[url];return new Blob(P.a).arrayBuffer()
    }catch(e){clearTimeout(w);const gave=!first&&main;ab.abort();if(gave)continue; // уступили главной загрузке: продолжим потом
      bad=P.n>n0?1:bad+1;if(bad>TRIES)throw e;await wait(Math.min(4000,300*2**bad))}finally{low.delete(ab)}
  }}finally{if(first)main--}}
})();
