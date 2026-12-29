'use strict';
/* Mini Control board bots — 29 Dec 2026 Bhanu bhai order.
   SIRF personal Mini: ye bot tabhi chalega jab strip ATV Royal Shield
   patti par ho (wo patti sirf ATV + selgoyt account ko dikhti hai) —
   obs-live bind me mini:true bhejta hai. Baaki sab customer strip par
   bilkul band: koi fetch, koi poll, koi CricHeroes hit nahi.
   Data PC score bot wale raste se: OBS Worker ready snapshot
   (PC bot MQTT push karta hai), ek shared fetch sab card ke liye —
   alag-alag bot alag hit nahi marenge, PC par load nahi padega.
   Points Table / leaderboard wale tournament bot jaan-bujh kar nahi
   hain (Bhanu bhai: points table chhod do). */
window.SCBoardBots=(()=>{
 const data={},status={}
 let match='',tid='',epoch=0,enabled=false
 const mid=()=>match
 const refresh=[]
 const records=new Map()
 function career(person,bowl){
  if(!person?.name)return null
  const id=String(person.playerId||person.id||'')
  const normalize=v=>{
   if(!v||v.estimated||v.isEstimated||v.name&&v.name.trim().toLowerCase()!==person.name.trim().toLowerCase()||id&&v.playerId&&String(v.playerId)!==id)return null
   const z={...v,...v[bowl?'bowling':'batting']}
   const metric=bowl?'wickets':'runs'
   for(const k of ['matches',metric]){
    if(!/^\d+$/.test(String(z[k]??'')))return null
    z[k]=+z[k]
   }
   return z
  }
  const own=normalize(person.career||person.careerStats)
  if(own)return own
  if(!enabled||!/^\d{1,16}$/.test(id)||!match)return null
  const old=records.get(id)
  if(old&&Date.now()-old.at<(old.data?300000:20000))return normalize(old.data)
  const row={at:Date.now()};records.set(id,row)
  const rev=epoch
  get('https://sixcast-live-score.majisacctv.workers.dev/api/player-career?playerId='+id).then(j=>{
   if(rev===epoch)row.data=j.career
  }).catch(()=>{})
  return null
 }
 function bind(id,d={}){
  const m=String(id||'')
  const query=new URLSearchParams(location.search).get('tid')
  const link=[d.matchLink,d.tournamentUrl].map(v=>String(v||'').match(/^https?:\/\/(?:www\.)?cricheroes\.(?:com|in)\/tournament\/(\d{3,15})(?:[/?#]|$)/i)?.[1]).find(Boolean)
  const t=link||(!d.matchLink&&/^\d{3,15}$/.test(query)?query:'')
  const en=d.mini===undefined?enabled:!!d.mini
  if(match===m&&tid===t&&enabled===en)return
  const was=enabled
  match=m;tid=t;enabled=en;epoch++;records.clear()
  for(const o of [data,status])for(const k of Object.keys(o))delete o[k]
  if(enabled&&match)for(const fn of refresh)fn()
  else if(was&&!enabled){/* band: data saaf, poll rukega */}
 }
 async function get(url,ms){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||4000);
  try{const r=await fetch(url,{cache:'no-store',signal:c.signal});
   if(!r.ok)throw Error('unavailable')
   const d=await r.json()
   if(!d||d.error||d.stale||d.matchId&&url.includes('matchId=')&&String(d.matchId)!==match||d.tournamentId&&url.includes('tournamentId=')&&String(d.tournamentId)!==tid)throw Error('unavailable')
   return d}finally{clearTimeout(t)}}
 /* Ek shared fetch: sab card bot ek hi jawab baant-te hain,
    3.5 second ke andar dobara hit nahi. */
 const sharedCache=new Map()
 function shared(url){
  const old=sharedCache.get(url)
  if(old&&Date.now()-old.at<3500)return old.value
  if(sharedCache.size>8)sharedCache.clear()
  const value=get(url);sharedCache.set(url,{at:Date.now(),value});return value
 }
 const scoreDetail=()=>shared('https://sixcast-live-score.majisacctv.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid()));
 const bots={
  xi:{every:15000,run:async()=>{const d=await scoreDetail();return d.cards?.playingXI||d.playingXI||null}},
  i1:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[0]||d.battingCard||null}},
  i2:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[1]||null}},
  i3:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[2]||null}},
  i4:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[3]||null}},
  summary:{every:20000,run:async()=>{const d=await scoreDetail();return d.resultText||d.summary||null}},
  need:{every:5000,run:async()=>{const d=await scoreDetail();return d.needLine||null}},
  stand:{every:5000,run:async()=>{const d=await scoreDetail();return d.partnership||null}},
  bowler:{every:5000,run:async()=>{const d=await scoreDetail();return d.bowler||null}},
  overnow:{every:4000,run:async()=>{const d=await scoreDetail();return d.thisOver||null}}
 }
 for(const [name,bot] of Object.entries(bots)){
  let running=-1
  const tick=async()=>{
   if(!enabled||!/^\d{5,15}$/.test(match)||running===epoch)return
   const version=running=epoch
   try{
    const v=await bot.run()
    if(epoch!==version||!enabled)return
    if(v==null)delete data[name];else data[name]=v
    status[name]={ok:v!=null,at:Date.now()}
   }catch{
    if(epoch===version){delete data[name];status[name]={ok:false,at:Date.now()}}
   }finally{if(running===version)running=-1}
  }
  refresh.push(tick);setInterval(tick,bot.every)
 }
 return {bind,career,data,status,get tid(){return tid},get match(){return match},get enabled(){return enabled},bots:Object.keys(bots)}
})();
