'use strict'
window.SCPanel=(()=>{
 const el=id=>document.getElementById(id)
 const mode=SCPlus.transport();mode.reset()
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
  mode.reset();stamp=0;slot=activeStream().token;mid=String(activeStream().settings?.matchId||'');state=null;paint()
  async function poll(){
   if(run!==generation)return
   if(!current()||!mid){timer=setTimeout(poll,4000);return}
   readSettings(slot).then(d=>{if(run===generation&&current()&&String(d.matchId)===mid)mode.sync(d,mid)}).catch(()=>{})
   try{
    const res=await fetch('https://sixcast-android-score.pubgbhabhutsingh.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid),{cache:'no-store',signal:AbortSignal.timeout?.(5000)})
    const s=res.ok?await res.json():null
    if(run!==generation||!current())return
    state=s&&(!s.error||s.upcoming)&&(!s.matchId||String(s.matchId)===mid)?SCData.build(s,state):null
    stamp=Date.now()
   }catch{if(run!==generation)return;/* keep last good data; buttons stay */}
   paint();timer=setTimeout(poll,4000)
  }
  poll()
 }
 async function readSettings(token){
  const r=await fetch('https://sixcast-obs-assets.sixcast.workers.dev/settings/'+encodeURIComponent(token),{cache:'no-store',signal:AbortSignal.timeout?.(5000)})
  if(!r.ok)throw Error('Cannot read stream')
  return r.json()
 }
 let queue=Promise.resolve()
 const enqueue=k=>{
  const gen=generation
  queue=queue.then(async()=>{
   if(gen!==generation||!current()||!channelGate()||activeSlot>=streamLimit())return
   let d=await readSettings(slot)
   if(gen!==generation||!current()||!channelGate()||activeSlot>=streamLimit())return
   if(String(d.matchId)!==mid||d.revoked||d.uid&&d.uid!==user.uid)throw Error('Wrong stream')
   if(!['hide','hold','strip'].includes(k)&&(Date.now()-stamp>9000||!SCData.ready(k,state)))return
   serial=Math.max(Date.now(),serial+1)
   const patch=mode.make(k,d,mid,serial)
   if(await sendLive(patch,k==='hide'?'Hide Command Sent.':'Command Sent.')&&gen===generation)mode.sync(patch,mid)
  }).catch(()=>{if(gen===generation)el('scStatus').textContent='Check Your Stream Connection And Try Again'})
 }
 for(const b of buttons)b.onclick=()=>enqueue(b.dataset.card)
 for(const b of panel.querySelectorAll('[data-switch]'))b.onclick=()=>enqueue(b.dataset.switch)
 return {start}
})()
