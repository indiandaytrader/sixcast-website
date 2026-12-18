'use strict'
window.SCPanel=(()=>{
 const el=id=>document.getElementById(id)
 const panel=el('cardArea'),buttons=[...panel.querySelectorAll('[data-card]')]
 let generation=0,mid,slot,state,stamp=0,timer,serial=0
 function paint(){
  for(const b of buttons)b.hidden=b.dataset.card!=='hide'&&!SCData.ready(b.dataset.card,state)
  for(const g of panel.querySelectorAll('fieldset'))g.hidden=!g.querySelector('button:not([hidden])')
  el('scStatus').textContent=buttons.some(b=>!b.hidden&&b.dataset.card!=='hide')?'Press Once To Show • Press Again For Next Page':'Waiting For Match Data'
 }
 function current(){return user&&streams.length&&slot===activeStream().token&&mid===String(activeStream().settings?.matchId)&&!el('linkArea').classList.contains('hidden')}
 function start(){
  clearTimeout(timer);const run=++generation
  slot=activeStream().token;mid=String(activeStream().settings?.matchId||'');state=null;paint()
  async function poll(){
   if(run!==generation||!current()||!mid)return
   try{
    const res=await fetch('https://sixcast-obs-score.sixcast.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid),{cache:'no-store',signal:AbortSignal.timeout?.(5000)})
    const s=res.ok?await res.json():null
    if(run!==generation||!current())return
    state=s&&(!s.error||s.upcoming)&&(!s.matchId||String(s.matchId)===mid)?SCData.build(s,state):null
    stamp=Date.now()
   }catch{if(run!==generation)return;state=null}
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
