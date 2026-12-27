/* Isolated manual card layer. The selected strip owns all score and event drawing. */
'use strict';
window.SCCompleteLive=(()=>{
 let session=null,revision=0,prior='',last=0,index=0,timeout,watch,host,latest,latestRaw,at=0
 const mid=()=>String(settings.matchId||'')
 function clear(){
  revision++;clearTimeout(timeout);clearInterval(watch)
  if(host){if(host.firstChild?.tagName==='CANVAS')window.SCClub?.cancel(host.firstChild);host.hidden=true;host.replaceChildren()}
  if(session?.suppressed)document.getElementById('cv').style.visibility=''
  session=null
 }
 function arm(){
  clearTimeout(timeout)
  if(session&&!session.held)timeout=setTimeout(clear,session.duration)
 }
 function hold(v){if(session&&session.held!==v){session.held=v;arm()}}
 function check(){
  return session&&!blockedReason&&session.t===tplId()&&session.mid===mid()&&Date.now()-at<10000&&session.inn===latest?.inn
 }
 function snap(){return SCComplete.shape(latest,latestRaw)}
 function update(raw,d){
  latest=d;latestRaw=raw;at=Date.now()
  if(session)refresh()
 }
 function refresh(){
  if(!session)return
  if(!check())return clear()
  try{
   const d=snap()
   if(!SCComplete.ready(session.k,d))return clear()
   if(['newbat','newbowl'].includes(session.k)&&session.name!==d[session.k]?.name)return clear()
   if(SCBoardArt.isInnings(session.k)&&session.i>=SCComplete.pages(session.k,d))return clear()
   const {k,i}=session
   const value=SCComplete.extra.includes(k)?d.clubT10:SCBoardArt.isInnings(k)?d.innings[k[1]]:[d[k],d.need,d.remaining,d.result,d.battingTeam,d.innings,d.out]
   const sig=JSON.stringify(value)
   if(sig!==session.sig){
    session.sig=sig
    const n=++revision
    paint(session,d,n).catch(()=>{if(n===revision)clear()})
   }
  }catch{clear()}
 }
 async function paint(job,d,n){
  const {t,k,i}=job,cv=document.createElement('canvas')
  if((k==='newbat'||k==='newbowl')&&window.__scCareerFor&&!d[k]?.career){
   job.record??=Promise.race([Promise.resolve(window.__scCareerFor(d[k].name,k==='newbowl')).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),1200))])
   const v=await job.record
   if(v&&job.name===d[k].name)d[k]={...d[k],career:v}
  }
  if(n!==revision||!check())return
  const svg=await SCBoardArt.draw(cv,t,k,d,i)
  if(n!==revision||!check())return
  if(!host){
   host=document.createElement('div');host.id='scManualBoard'
   host.style.cssText='position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none'
   document.getElementById('anim').before(host)
  }
  if(typeof svg==='string')host.innerHTML=svg
  else{
   if(!cv.width||!cv.height)return clear()
   if(t==='obs-club-t10'&&settings.animOn!==false&&!job.shown){
    const surface=document.createElement('canvas');surface.width=1920;surface.height=1080
    SCClub.display(surface,cv,SCClub.key(k));host.replaceChildren(surface)
   }else host.replaceChildren(cv)
  }
  if((SCBoardArt.isInnings(k)&&!SCSeven.isSeven(t)&&!SCPremiumPro.isPro(t))||(t==='obs-club-t10'&&SCClub.hideStrip(SCClub.key(k)))){
   document.getElementById('cv').style.visibility='hidden';job.suppressed=true
  }
  host.hidden=false
  if(!job.shown){job.shown=true;arm()}
 }
 function take(k,held,d,raw){
  if(!SCBoardArt.owns(tplId(),k))return false
  clear()
  try{
   if(!d||!raw)return true
   latest=d;latestRaw=raw
   const data=snap()
   if(!SCComplete.ready(k,data))return true
   const t=tplId(),now=Date.now(),key=[mid(),t,k].join('|')
   let count=SCBoardArt.isInnings(k)?SCComplete.pages(k,data):t==='obs-club-t10'?SCClubArt.pages(k,data):k==='ticker'?6:1
   if(!count)return true
   if(key!==prior||now-last>30000)index=0
   prior=key;last=now
   session={t,k,mid:mid(),inn:d.inn,held,i:index++%count,name:data[k]?.name,duration:SCBoardArt.isInnings(k)||k==='points'||k==='topscorer'?10000:6000}
   watch=setInterval(refresh,950);arm();refresh()
  }catch{clear()}
  return true
 }
 return {update,clear,hold,take,reset(){prior='';clear();latest=latestRaw=null;at=0}}
})();
