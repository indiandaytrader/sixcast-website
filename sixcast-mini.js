'use strict';
(()=>{
 const $=id=>document.getElementById(id), buttons=[...document.querySelectorAll('[data-k]')]
 const settings='https://sixcast-obs-assets.sixcast.workers.dev/settings/'
 const scores='https://sixcast-obs-score.sixcast.workers.dev/api/obs-score?matchId='
 const limits={trial:1,oneday:1,'one-day':1,one_day:1,daily:1,day:1,weekly:1,monthly:3,yearly:3,customise:3,customize:3,unlimited:5}
 let auth,db,user,unwatch,slots=[],active,epoch=0,pollTimer,state,stamp=0,serial=0,busy=false,feedback=0
 const note=(s,c='')=>{$('status').textContent=s;$('status').className=c}
 function clear(){
  ++epoch;clearTimeout(pollTimer);state=null;active=null;stamp=feedback=0
  $('panel').hidden=true;$('match').textContent=''
 }
 async function request(url,options={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5500)
  try{const r=await fetch(url,{cache:'no-store',...options,signal:controller.signal})
   if(!r.ok)throw Error('request')
   return await r.json()
  }finally{clearTimeout(timer)}
 }
 function valid(d,a){
  return d&&(!d.uid||d.uid===user?.uid)&&!d.revoked&&d.channel&&d.channel===a.channel&&
   String(d.matchId)===a.mid&&(d.slotIndex==null||Number(d.slotIndex)===a.i)&&
   a.i<(Number(d.streamLimit)||1)&&(!d.obsUntilMs||d.obsPlan==='unlimited'||Date.now()<Number(d.obsUntilMs))
 }
 function paint(){
  for(const b of buttons)b.hidden=!SCData.ready(b.dataset.k,state)
  for(const s of document.querySelectorAll('#panel section'))s.hidden=!s.querySelector('button:not([hidden])')
 }
 async function poll(id){
  const a=active
  if(!a||id!==epoch)return
  try{
   const d=await request(settings+a.token)
   if(id!==epoch)return
   if(!valid(d,a)){state=null;$('panel').hidden=true;note('Check the selected stream and Start Now in Studio.','bad');return}
   $('panel').hidden=false
   const s=await request(scores+a.mid)
   if(id!==epoch)return
   if(!s||(s.error&&!s.upcoming)||(s.matchId&&String(s.matchId)!==a.mid))throw Error('score')
   state=SCData.build(s,state);stamp=Date.now()
   $('match').textContent=s.matchTitle||[s.battingTeam,s.bowlingTeam].filter(Boolean).join(' vs ')||'Match '+a.mid
   paint()
   if(!busy&&Date.now()>feedback)note(buttons.some(b=>!b.hidden)?'●  Ready  ·  Match '+a.mid:'Waiting for match data',buttons.some(b=>!b.hidden)?'good':'')
  }catch{if(id===epoch){state=null;paint();note('Data unavailable. Retrying…','bad')}}
  finally{if(id===epoch)pollTimer=setTimeout(()=>poll(id),4000)}
 }
 function select(){
  clear();paint()
  const a=slots.find(x=>x.i===+$('slot').value)
  if(!a||!a.channel||!/^\d{5,15}$/.test(a.mid)){note('Connect your match and press Start Now in Studio.');return}
  active=a;note('Checking Stream '+(a.i+1)+'…');poll(epoch)
 }
 function account(p){
  const cap=limits[String(p.obsPlan||p.plan||'').toLowerCase()]||1
  const rows=p.streams?.length?p.streams:[{}]
  const next=rows.slice(0,cap).map((r,i)=>({i,token:i?r.token:p.token,mid:String(r.settings?.matchId||(!i&&p.settings?.matchId)||''),channel:p.channel})).filter(a=>/^[a-f0-9]{32,64}$/.test(a.token))
  if(active&&JSON.stringify(next)===JSON.stringify(slots))return
  const old=active?.i
  slots=next;$('streams').hidden=false
  $('slot').replaceChildren(...slots.map(a=>new Option('Stream '+(a.i+1),a.i)))
  if(slots.some(a=>a.i===old))$('slot').value=old
  select()
 }
 async function send(k){
  const a=active,id=epoch
  if(!a||busy||!user||$('panel').hidden)return
  if(!['hide','replay'].includes(k)&&(!SCData.ready(k,state)||Date.now()-stamp>10000)){note('Wait for fresh match data.');return}
  busy=true;for(const b of document.querySelectorAll("#panel button"))b.disabled=true;note('Sending…')
  try{
   const d=await request(settings+a.token)
   if(id!==epoch)return
   if(!valid(d,a)){select();return}
   serial=Math.max(Date.now(),serial+1)
   const patch=k==='replay'?{event:'REPLAY',eventAt:serial}:{card:k==='hide'?'hide':'manual1:'+k+':'+a.mid,cardAt:serial}
   const body={uid:user.uid,...patch}
   const writes=await Promise.allSettled([
    request(settings+a.token,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(r=>{if(!r.ok)throw Error('settings')}),
    Promise.race([db.collection('obsLive').doc(a.token).set({...body,updatedAt:serial},{merge:true}),new Promise((_,reject)=>setTimeout(reject,4000))])
   ])
   if(id!==epoch)return
   if(writes.every(w=>w.status==='rejected'))throw Error('write')
   note('Sent to Stream '+(a.i+1)+' · Check Preview','good')
  }catch{if(id===epoch)note('Command unconfirmed. Check Preview.','bad')}
  finally{busy=false;for(const b of document.querySelectorAll("#panel button"))b.disabled=false;feedback=Date.now()+2000}
 }
 buttons.forEach(b=>b.onclick=()=>send(b.dataset.k))
 $('hide').onclick=()=>send('hide');$('replay').onclick=()=>send('replay')
 $('slot').onchange=select;$('reload').onclick=()=>location.reload()
 $('exit').onclick=()=>auth.signOut()
 $('form').onsubmit=async e=>{e.preventDefault()
  try{await auth.signInWithEmailAndPassword($('email').value.trim(),$('password').value)}
  catch{note('Sign-in failed. Check your account or network.','bad')}
  finally{$('password').value=''}
 }
 $('google').onclick=async()=>{try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
  catch{note('Google login unavailable here. Use email login or open in Chrome.','bad')}}
 async function init(){
  if(!window.SCData)throw Error('missing data adapter')
  const html=await (await fetch('admin.html',{cache:'no-store'})).text()
  const cfg={}
  for(const k of ['apiKey','authDomain','projectId','appId'])cfg[k]=html.match(new RegExp(k+'\\s*:\\s*"([^"]+)"'))?.[1]
  if(!cfg.apiKey||!cfg.projectId)throw Error('config')
  firebase.initializeApp(cfg);auth=firebase.auth();db=firebase.firestore()
  auth.onAuthStateChanged(u=>{
   unwatch?.();clear();slots=[];user=u;$('exit').hidden=!u;$('login').hidden=!!u;$('streams').hidden=true
   if(!u){note('Sign in with your Studio account.');return}
   note('Loading streams…')
   unwatch=db.collection('obsUsers').doc(u.uid).onSnapshot(snap=>{
    if(user===u)account(snap.exists?snap.data():{})
   },()=>{clear();note('Cannot read streams. Sign in again.','bad')})
  })
 }
 init().catch(()=>note('Studio service unavailable. Check the installation and reload.','bad'))
})()
