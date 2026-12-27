'use strict';
window.SCSeven=(()=>{
 const {ids,build}=SC7Data
 const allowed=new Set(['preview','xi','need','stand','ticker','duck','out','recent','overnow','striker','partner','bowler','last','newbat','newbowl','retbowl','i1','i2','i3','i4','summary','potm'])
 const isSeven=t=>ids.includes(t)
 const root=document.getElementById('scSeven'),base=document.getElementById('cv')
 const opened=Date.now()
 let pressed=0,latest=0,active='',state=null,match='',updated=0,selected='',pending=null,drawn='',fontReady=false,hideTimer=null
 SC7Art.ready.then(()=>{fontReady=true;paint()}).catch(e=>console.error('SixCast 7 • check local fonts',e))
 function clear(){clearTimeout(hideTimer);active='';pending=null;drawn='';root.replaceChildren();base.style.visibility=''}
 function armHide(){clearTimeout(hideTimer);hideTimer=setTimeout(()=>{active='';paint()},['newbat','out','newbowl','retbowl'].includes(active)?7000:4500)}
 function reset(){window.SCCompleteLive?.reset();clear();match=selected='';state=null;updated=0}
 function switchPack(){
  reset()
  const c=base.getContext('2d');c.save();c.resetTransform();c.clearRect(0,0,1920,1080);c.restore()
  document.getElementById('anim').classList.remove('show')
 }
 function paint(){
  if(!fontReady||!state||!isSeven(selected)||selected!==tplId()||blockedReason||String(settings.matchId)!==match)return
  const i=ids.indexOf(selected)
  const html=(state.raw.loaded===false?'':SC7Art.graphic(i,state))+(active?SC7Art.graphic(i,state,active):'')
  if(html!==drawn){root.innerHTML=html;drawn=html}
  base.style.visibility='hidden'
  if(html)document.getElementById('waiting').classList.remove('show')
 }
 function update(s,id){
  if(blockedReason||String(id)!==String(settings.matchId))return
  if(match&&match!==String(id)||selected&&selected!==tplId())reset()
  const next=build(s,state)
  if(!next)return
  if(state&&state.inn!==next.inn)active=''
  if(window.SCComplete)try{
   const base=SCData.build(next.raw,state)
   const view=SCComplete.shape({...next,overnow:base?.overnow,recent:base?.recent},next.raw)
   if(view)Object.assign(next,{xiA:view.xiA,xiB:view.xiB,newbat:view.newbat,newbowl:view.newbowl,retbowl:view.retbowl,overnow:view.overnow,recent:view.recent,stand:view.stand})
   SCCompleteLive.update(next.raw,next)
  }catch{window.SCCompleteLive?.clear()}
  state=next;match=String(id);selected=tplId();updated=Date.now()
  if(active&&!SCComplete.ready(active,state))active=''
  if(pending){
   if(updated-pending.at>12000)pending=null
   else if(pending.mid===match&&SCData.ready(pending.key,state)){active=pending.key;pending=null}
  }
  paint()
 }
 function receive(d){
  const now=Date.now(),at=Number(d.cardAt)
  if(blockedReason||!Number.isFinite(at)||at<opened||at<=latest||at>now+5000||now-at>15000)return
  const cmd=window.SCPlus?.read(d,settings.matchId)
  if(cmd&&window.SCCompleteLive){
   if(d.matchId!=null&&String(d.matchId)!==String(settings.matchId))return
   if(cmd.key==='idle'&&!String(d.card).startsWith('sc4:'+settings.matchId+':'))return
   window.__scAutoCards=!(cmd.bits&4)
   root.style.opacity=cmd.bits&2?'0':''
   SCCompleteLive.hold(!!(cmd.bits&1))
   if(cmd.key==='idle'||cmd.when<=pressed||cmd.when<opened||now-cmd.when>15000){latest=at;return}
   pressed=cmd.when;SCCompleteLive.clear()
   if(SCBoardArt.owns(tplId(),cmd.key)){
    latest=at;active='';pending=null;clearTimeout(hideTimer);window.__scCancelAuto?.();paint()
    if(state&&match===String(settings.matchId)&&now-updated<=10000)SCCompleteLive.take(cmd.key,!!(cmd.bits&1),state,state.raw)
    return
   }
   if(['xi','stand','need','overnow','potm','duck','newbat','newbowl','retbowl'].includes(cmd.key)&&!SCComplete.ready(cmd.key,state))return
  }
  if(cmd){window.__scAutoCards=!(cmd.bits&4);if(cmd.key==='hide'){latest=at;active='';pending=null;paint();return}
   if(cmd.key!=='idle')d={...d,card:'manual1:'+cmd.key+':'+settings.matchId}}
  window.__scCancelAuto?.()
  if(d.card==='hide'){latest=at;active='';pending=null;paint();return}
  const [prefix,key,mid]=String(d.card).split(':')
  if(prefix!=='manual1'||!allowed.has(key)||mid!==String(settings.matchId))return
  latest=at
  if(active===key||pending?.key===key){active='';pending=null}
  else if(state&&match===mid&&now-updated<=10000&&SCData.ready(key,state)){active=key;pending=null}
  else{active='';pending={key,mid,at}}
  if(active)armHide();else clearTimeout(hideTimer)
  paint()
 }
 function auto(key,name,career,extra){
  if((key==='newbat'||key==='newbowl'||key==='retbowl')&&state){
   const norm=n=>String(n||'').replace(/\s*\(c\)\s*/gi,' ').replace(/\s+/g,' ').trim().toLowerCase()
   const pool=key==='newbat'?[state.striker,state.partner]:[state.bowler,state.last]
   const row=pool.find(r=>r&&norm(r.name)===norm(name))||pool.find(Boolean)
   if(row)state[key]={...row,career:career||null,...(extra||{})}
  }
  if(blockedReason||!allowed.has(key)||!state||match!==String(settings.matchId)||Date.now()-updated>10000||!SCData.ready(key,state))return false
  active=key;pending=null;armHide();paint();return true
 }
 function missed(){if(updated&&Date.now()-updated>15000)reset()}
 return {isSeven,reset,switchPack,update,receive,missed,paint,auto}
})()
