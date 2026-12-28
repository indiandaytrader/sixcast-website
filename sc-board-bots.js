'use strict';
/* Har board ka ALAG real-time bot (27 Dec 2026 Bhanu bhai order):
   ek bot atke to dusra na ruke. Har bot apna interval, apna timeout,
   apna cache. Data window.SCBoardBots.data[board] me, asal API se hi,
   fake kabhi nahi. Boards: xi, i1, i2, summary, need, stand, bowler,
   overnow (match bots), points, bestbat, bestbowl, mvp, topscorer
   (tournament bots, points top 10). */
window.SCBoardBots=(()=>{
 const data={},status={};
 let match='',tid='',epoch=0
 const mid=()=>match
 const turl=()=>tid?'https://cricheroes.com/tournament/'+tid:''
 const refresh=[]
 // The two career cards use the same existing player endpoint as OBS.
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
  if(!/^\d{1,16}$/.test(id)||!match)return null
  const old=records.get(id)
  if(old&&Date.now()-old.at<(old.data?300000:20000))return normalize(old.data)
  const row={at:Date.now()};records.set(id,row)
  const rev=epoch
  get('https://sixcast-android-score.pubgbhabhutsingh.workers.dev/api/player-career?playerId='+id).then(j=>{
   if(rev===epoch)row.data=j.career
  }).catch(()=>{})
  return null
 }
 function bind(id,d={}){
  const m=String(id||'')
  const query=new URLSearchParams(location.search).get('tid')
  const link=[d.matchLink,d.tournamentUrl].map(v=>String(v||'').match(/^https?:\/\/(?:www\.)?cricheroes\.(?:com|in)\/tournament\/(\d{3,15})(?:[/?#]|$)/i)?.[1]).find(Boolean)
  const t=link||(!d.matchLink&&/^\d{3,15}$/.test(query)?query:'')
  if(match===m&&tid===t)return
  match=m;tid=t;epoch++;records.clear()
  for(const o of [data,status])for(const k of Object.keys(o))delete o[k]
  if(match)for(const fn of refresh)fn()
 }
 async function get(url,ms){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||4000);
  try{const r=await fetch(url,{cache:'no-store',signal:c.signal});
   if(!r.ok)throw Error('unavailable')
   const d=await r.json()
   if(!d||d.error||d.stale||d.matchId&&url.includes('matchId=')&&String(d.matchId)!==match||d.tournamentId&&url.includes('tournamentId=')&&String(d.tournamentId)!==tid)throw Error('unavailable')
   return d}finally{clearTimeout(t)}}
 const scoreDetail=()=>get('https://sixcast-android-score.pubgbhabhutsingh.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid()));
 const score=()=>get('https://sixcast-android-score.pubgbhabhutsingh.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid()));
 const tourney=()=>{const u=turl(),m=u.match(/tournament\/(\d{3,15})/);
  if(!m)return Promise.reject(Error('no-tournament-link'));
  return get('https://auction.sixcast.in/api/tournament-live?tournamentId='+m[1]+'&tournamentUrl='+encodeURIComponent(u),6000)};
 const bots={
  xi:{every:15000,run:async()=>{const d=await scoreDetail();return d.cards?.playingXI||d.playingXI||null}},
  i1:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[0]||d.battingCard||null}},
  i2:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[1]||null}},
  i3:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[2]||null}},
  i4:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[3]||null}},
  summary:{every:20000,run:async()=>{const d=await scoreDetail();return d.resultText||d.summary||null}},
  need:{every:5000,run:async()=>{const d=await score();return d.needLine||null}},
  stand:{every:5000,run:async()=>{const d=await score();return d.partnership||null}},
  bowler:{every:5000,run:async()=>{const d=await score();return d.bowler||null}},
  overnow:{every:4000,run:async()=>{const d=await score();return d.thisOver||null}},
  points:{every:15000,run:async()=>{const d=await tourney();return d.pointsTable||d.points||null}},
  bestbat:{every:15000,run:async()=>{const d=await tourney();return d.bestBatter||d.bestBatsman||d.leaderboard||null}},
  bestbowl:{every:15000,run:async()=>{const d=await tourney();return d.bestBowler||d.leaderboard||null}},
  mvp:{every:15000,run:async()=>{const d=await tourney();return d.mvp?{mvp:d.mvp}:d.bestFielder?{bestFielder:d.bestFielder}:d.leaderboard||null}},
  topscorer:{every:15000,run:async()=>{const d=await tourney();return d.topscorer||d.leaderboard||null}}
 }
 for(const [name,bot] of Object.entries(bots)){
  let running=-1
  const tick=async()=>{
   if(!/^\d{5,15}$/.test(match)||running===epoch)return
   if(!tid&&['points','bestbat','bestbowl','mvp','topscorer'].includes(name))return
   const version=running=epoch
   try{
    const v=await bot.run()
    if(epoch!==version)return
    if(v==null)delete data[name];else data[name]=v
    status[name]={ok:v!=null,at:Date.now()}
   }catch{
    if(epoch===version){delete data[name];status[name]={ok:false,at:Date.now()}}
   }finally{if(running===version)running=-1}
  }
  refresh.push(tick);setInterval(tick,bot.every)
 }
 return {bind,career,data,status,get tid(){return tid},get match(){return match},bots:Object.keys(bots)}
})();

