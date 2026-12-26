/* Load after installed motion themes, before sc-manual/live.js. */
'use strict';
(()=>{
const host=window.SCMotion,art=window.SCClubArt
if(!host||!art)throw new Error('Club T10 needs SCMotion and art.js')
if(host.clubT10Installed)return
const id='club-t10',template='obs-club-t10',has=k=>k===id||k===template
const ids={[template]:id}
let live=null,installed=false,version=0
function stop(){
 ++version
 if(live){
 clearTimeout(live.timer);live.cv.getContext('2d').clearRect(0,0,1920,1080);live=null
 }
}
function tick(r){
 if(live!==r)return
 if(!r.allowed()){stop();return}
 const ms=performance.now(),age=(ms-r.start)/1000,elapsed=(ms-r.changed)/1000,wick=(ms-r.wicket)/1000
 const slot=Math.floor((age-120)/150),pulse=art.promoAt(age)
 const hidden=r.cv.style.visibility==='hidden'||r.cv.style.opacity==='0'||document.getElementById('anim')?.classList.contains('show')
 if(hidden&&pulse)r.skip=slot
 const dynamic=age<1.65||elapsed<.45||wick<2.4||pulse>0
 if(r.dirty||dynamic||r.moving||r.target!==(age%18>14.6)){
 art.strip(r.cv,r.d,age,{before:r.old,elapsed,wicket:wick,suppress:slot===r.skip})
 r.dirty=false;r.target=age%18>14.6
 }
 r.moving=dynamic
 clearTimeout(r.timer);r.timer=setTimeout(()=>tick(r),dynamic?34:225)
}
async function update(cv,s,allowed=()=>true){
 const scope=[s?.matchId,s?.innings,s?.battingTeam].join('|')
 if(live&&(live.cv!==cv||live.scope!==scope))stop()
 if(!live)host.stop()
 else live.allowed=allowed
 const seq=++version
 await art.ready()
 if(seq!==version||!allowed())return
 const d=s&&art.enrich(s,SCData.build(s,live?.d))
 if(!d||!d.innings?.[d.inn]?.score){stop();cv.getContext('2d').clearRect(0,0,1920,1080);return}
 const ms=performance.now()
 if(!live){
 cv.width=1920;cv.height=1080
 live={scope,cv,start:ms,changed:-Infinity,wicket:-Infinity,allowed}
 }else{
 const old=live.d.innings[live.d.inn].score
 if(old!==d.innings[d.inn].score){live.old=old;live.changed=ms}
 }
 live.d=d;live.dirty=true;tick(live)
}
async function render(cv,key,k,d,p=0){
 cv.width=1920;cv.height=1080
 if(!d||!SCData.valid(k,d,p)||p>=art.pages(k,d))return cv
 await art.ready();art.card(cv,k,d,p);return cv
}
window.SCClub={
 has,labels:art.names,extra:art.extra,enrich:art.enrich,key:art.key,
 hideStrip:k=>!art.floats(k),cancel:art.cancel,
 display(cv,off,k){
 art.cancel(cv)
 if(art.floats(k)||['potm','ctfielder'].includes(k)){
 cv.getContext('2d').drawImage(off,0,0)
 cv.animate(art.motion(k),{duration:470,easing:'cubic-bezier(.17,.84,.27,1)'})
 }else art.reveal(cv,off,k)
 },
 exit:(key,k)=>has(key)?art.motion(k,true):null,
 // Call only when the host event router selects inline wicket instead of its external animation.
 wicket(){if(!live)return false;live.wicket=performance.now();tick(live);return true}
}
window.SCMotion={...host,ids:{...host.ids,...ids},clubT10Installed:true,
 install(){
 if(installed)return
 host.install();Object.assign(SCData.ids,ids);Object.assign(SCCards.labels,art.names)
 const prev={...SCCards},old={...SCData}
 const check=(k,d,p)=>!!d&&Number.isInteger(p)&&p>=0&&p<art.pages(k,d)
 SCData.valid=(k,d,p=0)=>Object.hasOwn(art.names,k)?check(k,d,p):old.valid(k,d,p)
 SCData.ready=(k,d,...rest)=>Object.hasOwn(art.names,k)?check(k,d,0):old.ready(k,d,...rest)
 SCCards.render=(cv,key,...a)=>has(key)?render(cv,key,...a):prev.render(cv,key,...a)
 SCCards.pages=(key,k,d)=>has(key)?art.pages(k,d):prev.pages(key,k,d)
 installed=true
 },
 update(cv,key,...a){if(has(key))return update(cv,...a);stop();return host.update(cv,key,...a)},
 stop(){stop();host.stop()},
 render(cv,key,...a){return has(key)?render(cv,key,...a):host.render(cv,key,...a)},
 pages(key,...a){return has(key)?art.pages(...a):host.pages(key,...a)}
}
})()
