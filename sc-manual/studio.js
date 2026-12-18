'use strict'
window.SCPanel=(()=>{
 const el=id=>document.getElementById(id)
 const panel=el('cardArea'),buttons=[...panel.querySelectorAll('[data-card]')]
 let generation=0,mid,slot,state,stamp=0,timer,serial=0
 function paint(){
  /* Buttons always stay visible; grey/disabled until their data is ready,
     so they never disappear on a slow or failed data poll. */
  let any=false
  for(const b of buttons){
   b.hidden=false
   const ready=b.dataset.card==='hide'||SCData.ready(b.dataset.card,state)
   b.disabled=!ready
   if(ready&&b.dataset.card!=='hide')any=true
  }
  for(const g of panel.querySelectorAll('fieldset'))g.hidden=false
  el('scStatus').textContent=any?'Press Once To Show • Press Again For Next Page':'Waiting For Match Data — Buttons Will Light Up When Data Arrives'
 }
 function current(){return user&&streams.length&&slot===activeStream().token&&mid===String(activeStream().settings?.matchId)&&!el('linkArea').classList.contains('hidden')}
 function start(){
  clearTimeout(timer);const run=++generation
  slot=activeStream().token;mid=String(activeStream().settings?.matchId||'');state=null;paint()
  async function poll(){
   if(run!==generation)return
   if(!current()||!mid){timer=setTimeout(poll,4000);return}
   try{
    const res=await fetch('https://sixcast-obs-score.sixcast.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid),{cache:'no-store',signal:AbortSignal.timeout?.(5000)})
    const s=res.ok?await res.json():null
    if(run!==generation||!current())return
    if(s&&(!s.error||s.upcoming)&&(!s.matchId||String(s.matchId)===mid))state=SCData.build(s,state)||state
    stamp=Date.now()
   }catch{if(run!==generation)return;/* keep last good data; buttons stay */}
   paint();timer=setTimeout(poll,4000)
  }
  poll()
 }
 for(const b of buttons)b.onclick=()=>{
  if(!current()||!channelGate()||activeSlot>=streamLimit())return
  const key=b.dataset.card
  if(key!=='hide'&&(Date.now()-stamp>9000||!SCData.ready(key,state)))return
  serial=Math.max(Date.now(),serial+1)
  sendLive({card:key==='hide'?'hide':'manual1:'+key+':'+mid,cardAt:serial},key==='hide'?'Hide Command Sent.':'Card Command Sent.')
 }
 return {start}
})()
