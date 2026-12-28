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
 const ea=(ms-(r.fx?.start??-Infinity))/1000
 if(r.fx&&ea>=(r.fx.player?3.72:2.57)){
 r.fx=r.queue.shift()
 if(r.fx)r.fx.start=ms
 r.dirty=true
 }
 const dynamic=age<1.65||elapsed<1.42||!!r.fx||age%4<.48||age%3.8<1.9
 if(r.dirty||dynamic||r.moving||r.target!==Math.floor(age/4)){
 art.strip(r.cv,r.d,age,{elapsed,add:r.add,fx:r.fx,seconds:(ms-r.fx?.start)/1000,cache:r})
 r.dirty=false;r.target=Math.floor(age/4)
 }
 r.moving=dynamic
 clearTimeout(r.timer);r.timer=setTimeout(()=>tick(r),dynamic?34:225)
}
async function update(cv,s,allowed=()=>true){
 const scope=[s?.matchId,s?.innings,s?.battingTeam].join('|')
 if(live&&(live.cv!==cv||live.scope!==scope))stop()
 if(!live)host.stop()
 /* PATTI FLICKER FIX (28 Dec 2026): allowed pehle badlo, art.ready()
    ke baad nahi. Pehle ready ka wait chalte tick purane allowed ko
    false dekhkar stop()+canvas clear kar deta tha, phir ye update
    bhi seq mismatch par ruk jata tha — patti aa-ja hoti thi. */
 else live.allowed=allowed
 const seq=++version
 await art.ready()
 if(seq!==version||!allowed())return
 const d=s&&art.enrich(s,SCData.build(s,live?.d))
 /* Data ek pal khaali/invalid aaye to purani patti tiki rahe,
    canvas clear kabhi nahi. Naya sahi data aate hi wahi chalega. */
 if(!d||!d.innings?.[d.inn]?.score){if(live){live.allowed=allowed;tick(live)}return}
 const ms=performance.now()
 if(!live){
 cv.width=1920;cv.height=1080
 live={scope,cv,start:ms,changed:-Infinity,wicket:-Infinity,queue:[],seen:new Set(),allowed}
 }else{
 const old=live.d.innings[live.d.inn].score
 if(old!==d.innings[d.inn].score){const delta=parseInt(d.innings[d.inn].score)-parseInt(old)
 const count=v=>{const o=Number(v);return Math.floor(o)*6+Math.round((o%1)*10)}
 const diff=count(d.innings[d.inn].overs)-count(live.d.innings[live.d.inn].overs)
 live.add=[1,2,3,5].includes(delta)&&diff>=0&&diff<=1?delta:0
 live.changed=ms}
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
 event:play,
 wicket(id){return play('WICKET',id)}
}
function play(type,id,details={}){
 const r=live
 if(!r||!r.allowed())return false
 const name=String(type).toUpperCase().replace(/[_-]/g,' ')
 const player=['NEW BATTER','NEW BOWLER'].includes(name)
 if(player?!details?.name:!['FOUR','SIX','WICKET','NO BALL','RUN OUT'].includes(name))return false
 const key=id==null?null:name+':'+id
 if(key&&r.seen.has(key))return true
 if(key){r.seen.add(key);if(r.seen.size>100)r.seen.delete(r.seen.values().next().value)}
 const fx={name,player,start:performance.now(),details}
 if(!player){r.add=0;r.queue=r.queue.filter(x=>!x.player)}
 if(!r.fx||(!player&&r.fx.player))r.fx=fx
 else if(r.queue.length<4)r.queue.push(fx)
 tick(r);return true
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
