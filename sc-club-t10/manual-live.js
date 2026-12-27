'use strict'
window.SCManual=(()=>{
 const cv=document.getElementById('scExtra'),base=document.getElementById('cv'),opened=Date.now()
 let state,match,updated=0,lastAt=0,revision=0,hideTimer,previous='',press=0,index=0,active='',page=0
 let ctPerson=null,rawFeed=null
 let held=false,modeAt=0,duration=0,fade=null,drawId=0,signature=''
 function forget(){held=false;modeAt=0;base.style.opacity='';lastAt=0}
 function arm(){
  clearTimeout(hideTimer)
  if(fade){fade.onfinish=null;fade.cancel();fade=null}
  if(held||!duration||!active)return
  const my=revision,secs=duration
   hideTimer=setTimeout(()=>{if(my!==revision)return
    if(settings.animOn===false){clear();return}
    const fiveExit=window.SCClub?.exit(SCData.ids[tplId()],active)||window.SCAqua?.motion(SCData.ids[tplId()],active,true)||window.SCFive?.motion(SCData.ids[tplId()],active,true)
    const a=fade=cv.animate(fiveExit||[{opacity:1},{opacity:0}],{duration:240,fill:'forwards'})
    a.onfinish=()=>{if(!held&&my===revision)clear()}
   },Math.max(0,secs*1000-320))

 }
 async function refresh(){
  const k=active,id=SCData.ids[tplId()],my=revision
  const board=window.SCClub?.has(id)&&SCClub.extra(k)
  if((!board&&!SCPlus.special(k))||!duration||!SCData.valid(k,state,page))return
  const sig=JSON.stringify(board?state.clubT10:state[k])
  if(sig===signature)return
  signature=sig
  if(settings.animOn!==false&&window.SCApex?.has(id)){SCApex.revise(id,k,state);return}
  const seq=++drawId,buf=document.createElement('canvas')
  try{
    await SCCards.render(buf,id,k,state,page)
    if(seq!==drawId||my!==revision||blockedReason||id!==SCData.ids[tplId()])return
    window.SCClub?.cancel(cv)
    const c=cv.getContext('2d');c.clearRect(0,0,1920,1080);c.drawImage(buf,0,0)
  }catch{if(seq===drawId&&my===revision)clear()}finally{buf.width=1}
 }
 function clear(){
  window.SCCompleteLive?.clear()
  window.SCClub?.cancel(cv);++drawId
  window.SCLeague?.strip()
  window.SCPremiumPro?.strip()
  window.SCISPL?.manual(false)
  window.SCApex?.stopCard()
  ctPerson=null;duration=0;signature='';fade=null
  ++revision;clearTimeout(hideTimer);active=''
  cv.getAnimations().forEach(a=>a.cancel())
  cv.style.opacity='0';base.style.visibility='';cv.style.top='0px'
  cv.getContext('2d').clearRect(0,0,1920,1080)
 }
 function reset(){window.SCCompleteLive?.reset();window.SCLeague?.stop();window.SCPremiumPro?.stop();clear();state=null;previous='';updated=0}
 const normName=n=>String(n||'').replace(/\s*\(c\)\s*/gi,' ').replace(/\s+/g,' ').trim().toLowerCase()
 /* ISPL new batsman: extra card canvas par nahi - strip khud compact
    scoreboard + newcomer patti layout me jayegi. Pehle clear() taaki
    koi purana card upar na rahe aur manual mode band ho. */
 function newcomer(row,career,data){
  clear()
  return !!window.SCISPL?.newbat(row,career,data||state)
 }
 function update(s,id){
  if(match!==id||state&&state.inn!==(tplId()==="obs-league" ? (Number(s.innings)||undefined) : Number(s.innings)))reset()
  match=id;state=SCData.build(s,state);if(state&&s.clubT10)state.clubT10=s.clubT10;updated=Date.now()
  if(window.SCClub?.has(SCData.ids[tplId()]))SCClub.enrich(s,state)
  if(window.SCAqua?.has(SCData.ids[tplId()]))SCAqua.enrich(s,state)
  if(window.SCFive?.has(SCData.ids[tplId()]))SCFive.enrich(s,state)
  const stripInput=state
  rawFeed=s
  if(window.SCComplete)try{
   const view=SCComplete.shape(state,s)
   if(view)state={...state,xiA:view.xiA,xiB:view.xiB,stand:view.stand,overnow:view.overnow,
    result:view.result,need:view.need,remaining:view.remaining,innings:view.innings,newbat:view.newbat,newbowl:view.newbowl,retbowl:view.retbowl}
   SCCompleteLive.update(s,state)
  }catch{window.SCCompleteLive?.clear()}
  if(tplId()==="obs-league"){SCLeague.update(s,id,state&&{...stripInput,overnow:state.overnow,xiA:state.xiA,xiB:state.xiB,stand:state.stand,newbat:state.newbat,newbowl:state.newbowl});return}
  if(window.SCPremiumPro?.isPro(tplId())){SCPremiumPro.update(s,id,state&&{...stripInput,xiA:state.xiA,xiB:state.xiB},tplId());return}
  window.SCApex?.learn(SCData.ids[tplId()],s,state,id)
  if(window.SCISPL?.ids[tplId()])SCISPL.learn(state,id,s)
  if(active&&window.SCClub?.has(SCData.ids[tplId()])&&['newbat','newbowl'].includes(active)&&!state?.[active]&&state){
   const slot=active==='newbat'?[state.striker,state.partner]:[state.bowler]
   if(slot.some(r=>r&&normName(r.name)===normName(ctPerson?.name)))state[active]=ctPerson
  }
  if(active&&((active==='xi'&&!SCComplete.ready(active,state))||!SCData.valid(active,state,page)||(active==="need"&&window.SCISPL?.ids[tplId()]&&!SCISPL.chase(state))))clear();else if(active&&(SCPlus.special(active)||(window.SCClub?.has(SCData.ids[tplId()])&&SCClub.extra(active))))refresh()
 }
 function receive(d){
  const cmd=SCPlus.read(d,settings.matchId),at=cmd.when,now=Date.now(),originalKey=cmd.key
  if(window.SCClub?.has(SCData.ids[tplId()]))cmd.key=SCClub.key(cmd.key)
  else if(window.SCClub&&Object.hasOwn(SCClub.labels,cmd.key))return
  if(blockedReason||cmd.at>now+5000||cmd.at<modeAt||!cmd.at||d.matchId!=null&&String(d.matchId)!==String(settings.matchId))return
  if(cmd.key==='idle'&&!String(d.card).startsWith('sc4:'+settings.matchId+':'))return
  modeAt=cmd.at;window.__scAutoCards=!(cmd.bits&4)
  base.style.opacity=cmd.bits&2?'0':''
  const next=!!(cmd.bits&1)
  if(held!==next){held=next;window.SCCompleteLive?.hold(next);arm();window.SCLeague?.hold(next)}
  if(cmd.key==='idle')return
  d={card:cmd.key==='hide'?'hide':'manual1:'+cmd.key+':'+settings.matchId}
  if(!Number.isFinite(at)||at<=lastAt||at<opened||at>now+5000||now-at>15000)return
  lastAt=at
  window.__scCancelAuto?.()
  if(d.card==='hide'){clear();previous='';return}
  const [prefix,k,mid]=String(d.card).split(':')
  if(prefix!=='manual1'||mid!==String(settings.matchId)||blockedReason)return
  clear()
  if(window.SCCompleteLive&&window.SCBoardArt&&window.SCComplete){
   const key=originalKey
   if(['newbat','newbowl','retbowl'].includes(key)&&!SCComplete.ready(key,state))return
   if(SCBoardArt.owns(tplId(),key)){
    if(match===settings.matchId&&now-updated<=10000)SCCompleteLive.take(key,held,state,rawFeed)
    return
   }
   if(['xi','stand','need','overnow','potm','duck'].includes(k)&&!SCComplete.ready(k,state))return
  }
  if(tplId()==="obs-league"){
    if(match===settings.matchId&&now-updated<=6000)SCLeague.command(k,held)
    return
  }
  if(window.SCPremiumPro?.isPro(tplId())){
    if(match===settings.matchId&&now-updated<=6000)SCPremiumPro.command(k,held)
    return
  }
  if(match!==settings.matchId||now-updated>6000||!SCData.ready(k,state))return
  const id=SCData.ids[tplId()]
  if(!id||!Object.hasOwn(SCCards.labels,k))return
  if(k==="need"&&window.SCISPL?.has(id)&&!SCISPL.chase(state))return
  const pages=Array.from({length:SCCards.pages(id,k,state)},(_,i)=>i).filter(i=>SCData.valid(k,state,i))
  if(!pages.length)return
  if(previous!==k||now-press>30000)index=0
  previous=k;press=now;page=pages[index++%pages.length]
  if((k==='newbat'||k==='newbowl')&&state[k]?.career){
   if(k==='newbat'&&window.SCISPL?.has(id))return newcomer(state[k],state[k].career)
   show(k,{page,data:state},7);return
  }
  if(k==='newbat'&&window.SCISPL?.has(id)&&state){
   const row=state.striker?.balls===0?state.striker:state.partner?.balls===0?state.partner:state.striker
   if(row){state[k]={...row,career:row.career||null}
    const done=c=>{
     if(lastAt!==at||previous!==k||!window.SCISPL?.has(SCData.ids[tplId()]))return
     const fresh=[state.striker,state.partner].find(r=>r&&normName(r.name)===normName(row.name))||row
     state[k]={...fresh,career:c||row.career||null}
     newcomer(state[k],state[k].career)}
    if(window.__scCareerFor)Promise.race([window.__scCareerFor(row.name,false),new Promise(r=>setTimeout(()=>r(null),1200))]).then(done)
    else done(null)
    return}}
  if((k==='newbat'||k==='newbowl')&&window.__scCareerFor&&state){
   const row=k==='newbat'?(state.striker?.balls===0?state.striker:state.partner?.balls===0?state.partner:state.striker):state.bowler
   if(row){state[k]={...row,career:row.career||null}
    Promise.race([window.__scCareerFor(row.name,k==='newbowl'),new Promise(r=>setTimeout(()=>r(null),1200))])
     .then(c=>{if(lastAt!==at||previous!==k||!state||match!==settings.matchId||id!==SCData.ids[tplId()])return;if(c)state[k]={...row,career:c};show(k,{page,data:state},7)});return}}
  show(k,{page,data:state},window.SCClub?.has(id)&&SCClub.extra(k)?(SCClub.hideStrip(k)?12:5):window.SCAqua?.extra(k)?12:k==='duck'?2.7:['newbat','out','newbowl','retbowl'].includes(k)||k==='xi'||/^i/.test(k)?7:4.5)
 }
 async function show(k,ctx,secs){
  /* ISPL newbat kabhi extra card par nahi, chahe koi bhi rasta ho. */
  if(k==='newbat'&&window.SCISPL?.has(SCData.ids[tplId()])){
   const row=ctx.data?.newbat||state?.newbat
   if(row)newcomer(row,row.career,ctx.data||state)
   return}
  clear();const my=revision,id=SCData.ids[tplId()];active=k;if(SCPlus.special(k))signature=JSON.stringify(ctx.data[k])
  if(window.SCISPL?.has(id))SCISPL.manual(true)
  const off=document.createElement('canvas')
  try{
   if(settings.animOn!==false&&window.SCApex?.has(id)){
    await SCApex.ready()
    const valid=()=>my===revision&&!blockedReason&&id===SCData.ids[tplId()]
    if(!valid())return
    if(Date.now()-press>5000||!SCData.valid(k,state,ctx.page||0)){clear();return}
    const input=SCPlus.special(k)?state:ctx.data||state
    if(SCPlus.special(k))signature=JSON.stringify(input[k])
    SCApex.animate(cv,id,k,input,ctx.page||0,valid)
    cv.style.opacity='1'
    duration=secs;arm()
    return
   }
   await SCCards.render(off,id,k,ctx.data||state,ctx.page||0)
   if(Date.now()-press>10000){if(my===revision)clear();return}
   if(my!==revision||blockedReason||id!==SCData.ids[tplId()])return
   if(window.SCClub?.has(id)){
    if(!SCData.valid(k,['newbat','newbowl'].includes(k)?ctx.data:state,ctx.page||0)||ctx.page>=SCCards.pages(id,k,state)){clear();return}
    if(['newbat','newbowl'].includes(k))ctPerson=(ctx.data||state)[k]
    if(SCClub.hideStrip(k))base.style.visibility='hidden'
    cv.style.opacity='1'
    if(settings.animOn===false)cv.getContext('2d').drawImage(off,0,0);else SCClub.display(cv,off,k)
    duration=secs;arm()
    if(SCClub.extra(k)){signature=JSON.stringify(ctx.data?.clubT10);if(ctx.data!==state)refresh()}
    return
   }
   cv.getContext('2d').drawImage(off,0,0);off.width=1
   if(k==='ticker')cv.style.top='-166px'
   else if(window.SCAqua?.extra(k)||k==='xi'||/^i\d$/.test(k))base.style.visibility='hidden'
   cv.style.opacity='1'
   const entry={orbit:'scale(.35) rotate(-12deg)',impact:'scale(1.65)',seam:'translateX(-450px) skewX(-9deg)',split:'scaleX(.06)',matchplay:'translateY(230px) scale(.8)'}[pack()]
   const matchdayCard=typeof id==='string'&&id.startsWith('md-')&&k!=='duck'&&k!=='ticker';
   const mdFull=k==='xi'||/^i[1-4]$/.test(k);
   const mdX=['bowler','last','newbowl','retbowl'].includes(k)?230:-230;
   const frames=matchdayCard?[{opacity:0,transform:mdFull?'translateY(25px)':'translateX('+mdX+'px)'},{opacity:1,transform:'none'}]:k==='duck'?[{opacity:0,transform:entry},{opacity:1,transform:'scale(1.055)'},{opacity:1,transform:'none'}]:[{opacity:0},{opacity:1}]
   const fiveFrames=window.SCAqua?.motion(id,k)||window.SCFive?.motion(id,k)
   if(settings.animOn!==false)cv.animate(fiveFrames||frames,{duration:fiveFrames?430:k==='duck'?460:260,easing:fiveFrames?'cubic-bezier(.17,.84,.27,1)':'ease-out'})
   duration=secs;arm()
   if(SCPlus.special(k)&&state!==ctx.data)refresh()
  }catch(e){if(my===revision)clear();console.error('SixCast card unavailable',k,e)}
 }
 function auto(k,name,career,extra){
  if(tplId()==="obs-league")return !blockedReason&&match===settings.matchId&&Date.now()-updated<=10000&&SCLeague.card(k,name,career,extra)
  if(window.SCPremiumPro?.isPro(tplId()))return !blockedReason&&match===settings.matchId&&Date.now()-updated<=10000&&SCPremiumPro.card(k,name,career,extra)
  if(!['newbat','newbowl','retbowl','out','need'].includes(k))return false // manual cards sirf button par
  if((k==='newbat'||k==='newbowl'||k==='retbowl')&&state){
   // Resolve the exact player the card was queued for (strike may have
   // rotated) and attach his career records.
   const norm=n=>String(n||'').replace(/\s*\(c\)\s*/gi,' ').replace(/\s+/g,' ').trim().toLowerCase()
   const pool=k==='newbat'?[state.striker,state.partner]:[state.bowler,state.last]
   const row=pool.find(r=>r&&norm(r.name)===norm(name))||pool.find(Boolean)
   if(row)state[k]={...row,career:career||null,...(extra||{})}
  }
  if(blockedReason||match!==settings.matchId||Date.now()-updated>10000||!SCData.ready(k,state))return false
  const id=SCData.ids[tplId()]
  if(!id||!Object.hasOwn(SCCards.labels,k))return
  if(k==="need"&&window.SCISPL?.has(id)&&!SCISPL.chase(state))return false
  previous=k;press=Date.now();page=0
  if(k==='newbat'&&window.SCISPL?.has(id))
   return state.newbat?newcomer(state.newbat,career||state.newbat.career):false
  show(k,{page:0,data:state},['newbat','out','newbowl','retbowl'].includes(k)?7:4.5)
  return true
 }
 return {update,receive,reset,clear,auto,forget}
})()
