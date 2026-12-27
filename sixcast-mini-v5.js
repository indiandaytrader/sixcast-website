'use strict';
(()=>{
 const $=id=>document.getElementById(id), buttons=[...document.querySelectorAll('[data-k]')]
 let atvEnabled=false
 const mode=SCPlus.transport();mode.reset()
 const settings='https://sixcast-obs-assets.sixcast.workers.dev/settings/'
 const scores='https://sixcast-obs-score.sixcast.workers.dev/api/obs-score?matchId='
 const limits={trial:1,oneday:1,'one-day':1,one_day:1,daily:1,day:1,weekly:1,monthly:3,yearly:3,customise:3,customize:3,unlimited:5}
 let auth,db,user,unwatch,slots=[],active,epoch=0,pollTimer,state,stamp=0,serial=0,busy=false,feedback=0,projectId=''
 const qs=new URLSearchParams(location.search)
 const param=n=>{let v=qs.get(n)||qs.get('amp;'+n)||'';if(!v){const m=location.href.match(new RegExp('[?&#;]'+n+'=([^&#;]+)'));if(m){try{v=decodeURIComponent(m[1])}catch(e){v=m[1]}}}return v.trim()}
 const linkUid=param('u'),linkToken=param('t').toLowerCase(),linkMatch=param('m')
 /* Any personal link (t present) is token mode: never fall through to
    Firestore login / Sign Out, even if the token format looks unusual. */
 const tokenMode=!!linkToken
 const ownerUid=()=>user?.uid||linkUid
 /* selgoyt ONLY — no restrictions anywhere in the panel either */
 const selgoytUser=()=>(user?.email||'').toLowerCase()==='selgoyt@gmail.com'
 const selgoytData=d=>!!d&&String(d.ownerEmail||'').toLowerCase()==='selgoyt@gmail.com'
 /* Specific hard-coded ban identity 24 Dec 2026 owner order par hata diya gaya (unban); generic banned flag preserve hai. */
 const hardBanned=()=>false
 const bannedData=d=>!!d&&(d.banned===true||hardBanned(d.ownerEmail,d.channelId,d.channel))
 const bannedProfile=p=>!!p&&(p.banned===true||hardBanned(p.email,p.channelId,p.channel))
 const showBanned=()=>{state=null;$('panel').hidden=true;$('match').textContent='';note('This SixCast account is banned. Links and controls are stopped.','bad')}
 const note=(s,c='')=>{$('status').textContent=s;$('status').className=c}
 const guide=()=>{const el=$('status');el.className='bad';el.innerHTML='Open <a href="https://sixcast.in/obs-studio.html" target="_blank" rel="noopener" style="color:#ffca27;font-weight:700">Studio</a> &gt; Copy Mini Link &gt; Paste Full Personal Link Here. Plain Link Will Not Work Inside OBS.'}
 function clear(){
  if(atvEnabled)ATVModel.detach();atvEnabled=false;mode.reset();++epoch;clearTimeout(pollTimer);state=null;active=null;stamp=feedback=0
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
  if(!d||bannedData(d))return false
  /* FREE: disabled/expired/lock ignore, sirf match chahiye. Ban hamesha lagega. */
  return /^\d{5,15}$/.test(String(d.matchId||a.mid||linkMatch||''))
 }
 setInterval(()=>{if(!busy&&state&&Date.now()-stamp>10000)paint()},1000)
 function paint(){
  if(atvEnabled){
   for(const b of buttons){
    const ok=Date.now()-stamp<=10000&&ATVModel.ready(b.dataset.k,state)
    b.hidden=false;b.disabled=busy||!ok;b.style.opacity=ok?'':'.36'
    b.setAttribute('aria-disabled',String(b.disabled))
   }
   for(const sec of document.querySelectorAll('#panel section'))sec.hidden=false
   return
  }
  for(const b of buttons){
   const ok=Date.now()-stamp<=10000&&SCComplete.ready(b.dataset.k,state)
   b.hidden=false;b.disabled=busy||!ok;b.style.opacity=ok?'':'.36'
   b.setAttribute('aria-disabled',String(b.disabled))
  }
  for(const s of document.querySelectorAll('#panel section'))s.hidden=!s.querySelector('button:not([hidden])')
 }
 async function poll(id){
  const a=active
  if(!a||id!==epoch)return
  try{
   const d=await request(settings+a.token)
   if(id!==epoch)return
   if(bannedData(d)){showBanned();return}
   if(!valid(d,a)){state=null;$('panel').hidden=true;note('Connect your match and press Start Now in Studio.','bad');return}
   if(a.mid&&d.matchId&&a.mid!==String(d.matchId)){state=null;stamp=0;mode.reset();paint()}
   a.mid=String(d.matchId||a.mid||linkMatch);mode.sync(d,a.mid);
   if(atvEnabled!==(d.template==='obs-atv-royal-shield')){state=null;stamp=0;ATVModel.detach()}
   atvEnabled=d.template==='obs-atv-royal-shield'
   if(atvEnabled)ATVModel.bind(a.mid,d)
   if(d.channel)a.channel=d.channel
   if(!atvEnabled)SCBoardBots.bind(a.mid,d)
   const _tm=String(d.matchLink||'').match(/tournament\/(\d{3,15})/);
   if(_tm&&window.SCClubBot&&SCClubBot.state.tournamentId!==_tm[1]){SCClubBot.state.tournamentId=_tm[1];SCClubBot.state.at=0;SCClubBot.refresh().catch(()=>{})}
   $('panel').hidden=false
   const s=await request(scores+a.mid)
   if(id!==epoch)return
   if(!s||(s.error&&!s.upcoming)||(s.matchId&&String(s.matchId)!==a.mid))throw Error('score')
   state=atvEnabled?ATVModel.model(s,state):SCComplete.shape(SCData.build(s,state),s);stamp=Date.now()
   $('match').textContent=s.matchTitle||[s.battingTeam,s.bowlingTeam].filter(Boolean).join(' vs ')||'Match '+a.mid;try{localStorage.setItem('scMiniMatch-'+a.token,JSON.stringify({mid:a.mid,title:$('match').textContent}))}catch(e){}
   paint()
   if(!busy&&Date.now()>feedback)note(buttons.some(b=>!b.hidden)?'●  Ready  ·  Match '+a.mid:'Waiting for match data',buttons.some(b=>!b.hidden)?'good':'')
  }catch{if(id===epoch){if(!state)paint();note(state?'Data unavailable. Retrying…':'Data unavailable. Retrying…','bad')}}
  finally{if(id===epoch)pollTimer=setTimeout(()=>poll(id),4000)}
 }
 async function select(){
  clear();paint()
  const id=epoch,a=slots.find(x=>x.i===+$('slot').value)
  if(!a){note('Connect your match and press Start Now in Studio.');return}
  /* Match/channel may be missing locally (Firestore denied, local copy
     overwritten): the settings endpoint keyed by this stream token is
     the source of truth — fill from there before giving up. */
  if(!/^\d{5,15}$/.test(a.mid)||(!a.channel&&!selgoytUser())){
   note('Checking Stream '+(a.i+1)+'…')
   try{const d=await request(settings+a.token);if(id!==epoch)return
    if(bannedData(d)){showBanned();return}
    if(d.matchId)a.mid=String(d.matchId);if(d.channel)a.channel=d.channel
    if(d.uid&&!linkUid&&user&&d.uid!==user.uid){note('This stream belongs to another account.','bad');return}
   }catch(e){if(id!==epoch)return}
  }
  if(!/^\d{5,15}$/.test(a.mid)){try{var _lm=JSON.parse(localStorage.getItem('scMiniMatch-'+a.token)||'null');if(_lm&&/^\d{5,15}$/.test(_lm.mid||'')){a.mid=String(_lm.mid);if(_lm.title)$('match').textContent=_lm.title;$('panel').hidden=false}}catch(e){}}
  if(!/^\d{5,15}$/.test(a.mid)){note('Connect your match and press Start Now in Studio.');return}
  active=a;note('Checking Stream '+(a.i+1)+'…');poll(epoch)
 }
 function account(p){
  const free=selgoytUser()||String(p.email||'').toLowerCase()==='selgoyt@gmail.com'
  const cap=free?9999:Math.max(4,limits[String(p.obsPlan||p.plan||'').toLowerCase()]||1) /* FREE: Stream 1-4 sabko */
  const rows=p.streams?.length?p.streams:[{}]
  const next=rows.slice(0,cap).map((r,i)=>{const st=r.settings||(!i?p.settings:null)||{};const mid=String(st.matchId||(String(st.matchLink||'').match(/scorecard\/(\d{5,})/)||[])[1]||(!i?linkMatch:'')||'');return{i,token:r.token||p.token,mid,channel:p.channel||r.channel||st.channel||''}}).filter(a=>/^[a-zA-Z0-9_-]{16,128}$/.test(a.token||''))
  if(active&&next.length===slots.length&&next.every((a,i)=>a.token===slots[i].token&&a.i===slots[i].i)){next.forEach((a,i)=>{if(a.mid)slots[i].mid=a.mid;if(a.channel)slots[i].channel=a.channel});return}
  const old=active?.i
  slots=next;$('streams').hidden=false
  $('slot').replaceChildren(...slots.map(a=>new Option('Stream '+(a.i+1),a.i)))
  if(slots.some(a=>a.i===old))$('slot').value=old
  select()
 }
 let waitingHide=false
 async function send(k){
  if(busy&&k==='hide'){waitingHide=true;return}
  const a=active,id=epoch
  if(!a||busy||(!user&&!tokenMode)||$('panel').hidden)return
  if(!['hide','replay','hold','strip','auto'].includes(k)&&(!(atvEnabled?ATVModel.ready(k,state):SCComplete.ready(k,state))||Date.now()-stamp>10000)){note('Wait for fresh match data.');return}
  busy=true;for(const b of document.querySelectorAll("#panel button"))b.disabled=b.id!=='hide';note('Sending…')
  try{
   const d=await request(settings+a.token)
   if(id!==epoch)return
   if(bannedData(d)){showBanned();return}
   if(!valid(d,a)||String(d.matchId)!==a.mid){select();return}
   serial=Math.max(Date.now(),serial+1)
   const patch=k==='replay'?{event:'REPLAY',eventAt:serial}:mode.make(k,d,a.mid,serial)
   const body={uid:ownerUid(),...patch,matchId:a.mid,matchLink:d.matchLink||'',tournamentUrl:d.tournamentUrl||'',template:d.template||'',animation:d.animation||'',animOn:d.animOn!==false,updatedAt:serial,noLock:true,channel:d.channel||'',channelId:d.channelId||'',channelLock:false,deviceLock:false,revoked:false,linkDisabled:false} /* lock hata: Mini Panel bhi noLock stamp bhejega, ban check upar preserve hai */
   /* 27 Dec fix: Browser Link wala token alag hota hai (Studio scDemoToken),
      patti usi par sunti hai. Studio account settings me tournamentUrl
      'bt:<browserToken>' likhta hai — command dono token par bhejo,
      warna Windows Mini ka ek bhi button stream par nahi aata tha. */
   let bt=String(d.tournamentUrl||'').startsWith('bt:')?String(d.tournamentUrl).slice(3):'';
   /* 27 Dec appfix: Windows app me Studio+Mini ek hi origin/session hai,
      Browser Link token localStorage scDemoToken me pada hai. Bridge
      settings me na mile tab bhi command dono token par jaye. */
   if(!bt){try{bt=localStorage.getItem('scDemoToken')||''}catch(e){}}
   const toks=[a.token];if(/^[a-zA-Z0-9_-]{16,128}$/.test(bt)&&bt!==a.token)toks.push(bt);
   const writes=await Promise.allSettled([
    ...toks.map(tk=>request(settings+tk,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(r=>{if(!r.ok)throw Error('settings')})),
    (db?Promise.race([db.collection('obsLive').doc(a.token).set({...body,updatedAt:serial},{merge:true}),new Promise((_,reject)=>setTimeout(reject,4000))]):Promise.reject(Error('no-db')))
   ])
   if(id!==epoch)return
   if(writes.every(w=>w.status==='rejected'))throw Error('write')
   if(k!=='replay')mode.sync(patch,a.mid)
   note('Sent to Stream '+(a.i+1)+' · Check Preview','good')
  }catch{if(id===epoch)note('Command unconfirmed. Check Preview.','bad')}
  finally{busy=false;for(const b of document.querySelectorAll("#panel button"))b.disabled=false;paint();feedback=Date.now()+2000;if(waitingHide){waitingHide=false;if(id===epoch)send('hide')}}
 }
 document.querySelectorAll('[data-switch]').forEach(b=>b.onclick=()=>send(b.dataset.switch))
 buttons.forEach(b=>b.onclick=()=>send(b.dataset.k))
 $('hide').onclick=()=>send('hide');$('replay').onclick=()=>send('replay')
 $('slot').onchange=select;$('reload').onclick=()=>location.reload()
 $('exit').onclick=()=>{if(auth)auth.signOut()}
 $('form').onsubmit=async e=>{e.preventDefault()
  try{await auth.signInWithEmailAndPassword($('email').value.trim(),$('password').value)}
  catch{note('Sign-in failed. Check your account or network.','bad')}
  finally{$('password').value=''}
 }
 $('google').onclick=async()=>{try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
  catch{note('Google login unavailable here. Use email login or open in Chrome.','bad')}}
 function restValue(v){
  if(!v||typeof v!=='object')return v
  if('stringValue'in v)return v.stringValue
  if('integerValue'in v)return Number(v.integerValue)
  if('doubleValue'in v)return Number(v.doubleValue)
  if('booleanValue'in v)return v.booleanValue
  if('nullValue'in v)return null
  if('timestampValue'in v)return v.timestampValue
  if('arrayValue'in v)return (v.arrayValue.values||[]).map(restValue)
  if('mapValue'in v){const o={};for(const k in v.mapValue.fields||{})o[k]=restValue(v.mapValue.fields[k]);return o}
  return null
 }
 async function readProfile(u){
  // One-time read first (same as Studio). The realtime listener
  // (onSnapshot) fails inside the OBS dock browser, so never use it here.
  try{
   const snap=await Promise.race([db.collection('obsUsers').doc(u.uid).get({source:'server'}),
    new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),6000))])
   return snap.exists?snap.data():null
  }catch(e1){
   // Plain HTTPS REST fallback — works where the Firestore transport cannot.
   const token=await u.getIdToken(true)
   const r=await fetch('https://firestore.googleapis.com/v1/projects/'+projectId+
    '/databases/(default)/documents/obsUsers/'+encodeURIComponent(u.uid),
    {headers:{Authorization:'Bearer '+token},cache:'no-store'})
   if(r.status===404)return null
   if(!r.ok){const err=Error('rest '+r.status);err.code=(e1&&e1.code)||('http-'+r.status);throw err}
   const doc=await r.json(),o={}
   for(const k in doc.fields||{})o[k]=restValue(doc.fields[k])
   return o
  }
 }
 function localProfile(u){
  // Studio (same origin) already saved streams/token/channel in
  // localStorage and opens from them when Firestore rules deny reads.
  // Mini uses the same proven local copy — no separate data path.
  try{
   const streams=JSON.parse(localStorage.getItem('obsStreams-'+u.uid)||'null')
   const token=localStorage.getItem('obsToken-'+u.uid)||streams?.[0]?.token||''
   const channel=localStorage.getItem('obsChannel-'+u.uid)||localStorage.getItem('obsChannel-'+(u.email||'').toLowerCase())||''
   if(!token)return null
   return {token,channel,streams:Array.isArray(streams)?streams:[],obsPlan:'unlimited',email:u.email||''}
  }catch(e){return null}
 }
 async function loadTokenStream(quiet){
  // Personal mini link from Studio (?u=&t=, same secret token as the OBS
  // link): connects straight to that stream, no separate login at all.
  // Works inside the OBS dock, which cannot share Chrome's login.
  try{
   const d=await request(settings+linkToken)
   if(bannedData(d)){clear();showBanned();return}
   if(d.uid&&d.uid!==linkUid)throw Error('uid')
   const i=Number(d.slotIndex)||0
   account({token:linkToken,channel:d.channel||'',obsPlan:d.obsPlan||'unlimited',email:d.ownerEmail||'',
    streams:Array.from({length:i+1},(_,k)=>k===i?{token:linkToken,settings:{matchId:d.matchId}}:{token:'',settings:{}})})
   // account() slices by plan cap; ensure our slot index survives
   if(!slots.some(a=>a.i===i)){slots=[{i,token:linkToken,mid:String(d.matchId||linkMatch||''),channel:d.channel||''}]
    $('streams').hidden=false;$('slot').replaceChildren(new Option('Stream '+(i+1),i));select()}
  }catch(e){if(!quiet)note('Cannot connect this panel link. Press Start Now in Studio, then copy your Mini Panel link again.','bad')}
 }
 async function loadStreams(u,quiet){
  try{
   let p=null
   try{p=await readProfile(u)}catch(e){p=localProfile(u);if(!p)throw e}
   if(!p||!p.token)p=localProfile(u)||p
   if(user!==u)return
   if(bannedProfile(p)||hardBanned(u.email,'','')){clear();slots=[];$('streams').hidden=true;showBanned();return}
   if(!p||!p.token){clear();slots=[];$('streams').hidden=true
    guide();return}
   account(p)
  }catch(e){
   if(user!==u||quiet)return
   clear();guide()
  }
 }
 async function init(){
  if(tokenMode){$('login').hidden=true;$('exit').hidden=true}
  if(!window.SCData)throw Error('missing data adapter')
  if(tokenMode){
   $('login').hidden=true;$('exit').hidden=true
   note('Connecting to your stream…')
   await loadTokenStream()
   unwatch=setInterval(()=>loadTokenStream(true),20000)
   return
  }
  const html=await (await fetch('admin.html',{cache:'no-store'})).text()
  const cfg={}
  for(const k of ['apiKey','authDomain','projectId','appId'])cfg[k]=html.match(new RegExp(k+'\\s*:\\s*"([^"]+)"'))?.[1]
  if(!cfg.apiKey||!cfg.projectId)throw Error('config')
  projectId=cfg.projectId
  firebase.initializeApp(cfg);auth=firebase.auth();db=firebase.firestore()
  try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(e){}
  auth.onAuthStateChanged(u=>{
   clearInterval(unwatch);clear();slots=[];user=u;$('exit').hidden=!u;$('login').hidden=!!u;$('streams').hidden=true
   if(!u){guide();return}
   note('Loading streams…')
   loadStreams(u)
   unwatch=setInterval(()=>{if(user===u)loadStreams(u,true)},20000)
  })
 }
 init().catch(()=>note('Studio service unavailable. Check the installation and reload.','bad'))
})()
