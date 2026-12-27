'use strict';
/* Har board ka ALAG real-time bot (27 Dec 2026 Bhanu bhai order):
   ek bot atke to dusra na ruke. Har bot apna interval, apna timeout,
   apna cache. Data window.SCBoardBots.data[board] me, asal API se hi,
   fake kabhi nahi. Boards: xi, i1, i2, summary, need, stand, bowler,
   overnow (match bots), points, bestbat, bestbowl, mvp, topscorer
   (tournament bots, points top 10). */
window.SCBoardBots=(()=>{
 const data={},status={};
 const mid=()=>String((window.settings&&settings.matchId)||new URLSearchParams(location.search).get('m')||'');
 const turl=()=>window.__scTournamentUrl||(()=>{const t=new URLSearchParams(location.search).get('tid');return t?'https://cricheroes.com/tournament/'+t:''})();
 async function get(url,ms){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||4000);
  try{const r=await fetch(url,{cache:'no-store',signal:c.signal});
   if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}
 const scoreDetail=()=>get('https://auction.sixcast.in/api/score-detail?matchId='+encodeURIComponent(mid()));
 const score=()=>get('https://sixcast-obs-score.sixcast.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid()));
 const tourney=()=>{const u=turl(),m=u.match(/tournament\/(\d{3,15})/);
  if(!m)return Promise.reject(Error('no-tournament-link'));
  return get('https://auction.sixcast.in/api/tournament-live?tournamentId='+m[1]+'&tournamentUrl='+encodeURIComponent(u),6000)};
 const bots={
  xi:{every:15000,run:async()=>{const d=await scoreDetail();return d.cards?.playingXI||d.playingXI||null}},
  i1:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[0]||d.battingCard||null}},
  i2:{every:15000,run:async()=>{const d=await scoreDetail();return d.inningsCards?.[1]||null}},
  summary:{every:20000,run:async()=>{const d=await scoreDetail();return d.resultText||d.summary||null}},
  need:{every:5000,run:async()=>{const d=await score();return d.needLine||null}},
  stand:{every:5000,run:async()=>{const d=await score();return d.partnership||null}},
  bowler:{every:5000,run:async()=>{const d=await score();return d.bowler||null}},
  overnow:{every:4000,run:async()=>{const d=await score();return d.thisOver||null}},
  points:{every:30000,run:async()=>{const d=await tourney();
    const rows=Array.isArray(d.pointsTable)?d.pointsTable:(d.points||[]);
    return Array.isArray(rows)?rows.slice(0,10):d.pointsTable||null}},
  bestbat:{every:30000,run:async()=>{const d=await tourney();return d.leaderboard||null}},
  bestbowl:{every:30000,run:async()=>{const d=await tourney();return d.leaderboard||null}},
  mvp:{every:30000,run:async()=>{const d=await tourney();return d.leaderboard||null}},
  topscorer:{every:30000,run:async()=>{const d=await tourney();return d.leaderboard||null}}
 };
 for(const [name,bot] of Object.entries(bots)){
  const tick=async()=>{if(!mid())return;
   try{const v=await bot.run();if(v!=null){data[name]=v;status[name]='ok '+new Date().toISOString()}}
   catch(e){status[name]='wait: '+e.message}};
  setTimeout(tick,1500+Math.random()*2000);setInterval(tick,bot.every);
 }
 return {data,status,bots:Object.keys(bots)};
})();
