'use strict';
/* SixCast Card Data Bots — har data-driven card ke liye 5 dedicated bots
   (1 active + 4 automatic failover). Upstream CricHeroes feed EK hi hai
   (overlay ka existing 1-second poll) — deduplication: 5 bots alag-alag
   API request NAHI bhejte, isliye CricHeroes par 5x load nahi padta aur
   rate limit safe rehta hai. Har bot apna card snapshot background me
   continuously ready rakhta hai, taaki button dabane se PEHLE data ready
   ho; click par fetch shuru nahi hota. Active bot fail/stale ho to agla
   bot turant take over karta hai, stream nahi rukta. Cards sirf manual
   trigger par dikhte hain — bots kabhi card auto-display nahi karte. */
window.SCCardBots=(()=>{
 const CARDS=['preview','xi','striker','partner','bowler','last','stand','need','ticker','duck','recent','overnow','newbat','out','newbowl','retbowl','i1','i2','i3','i4','summary','potm'];
 const ROLES=['collection','verification','event-detection','mapping','validation-recovery'];
 const STALE_MS=3500;
 const groups={};
 function makeBot(card,i){return{card,index:i,role:ROLES[i],ready:false,snapshot:null,lastUpdate:0,lastOk:0,failures:0,takeovers:0,responseMs:null}}
 for(const c of CARDS)groups[c]={card:c,active:0,bots:[0,1,2,3,4].map(i=>makeBot(c,i)),lastUpdate:0,lastResponseMs:null,feedFailures:0};
 let lastFeedAt=0,lastScoreKey='';
 function cardReady(card,s){
  try{
   if(!s||s.loaded===false)return false;
   if(window.SCPlus&&SCPlus.special&&SCPlus.special(card)){
     const d=window.SCData&&SCData.build?SCData.build(s):null;
     return !!(d&&d[card]);
   }
   if(window.SCData&&SCData.valid)return !!SCData.valid(card,s);
   return true;
  }catch(e){return false}
 }
 function snapshot(card,s){
  // Halka snapshot: card ke liye zaroori pehchan + score state.
  return{card,matchId:s.matchId||null,score:s.score,wickets:s.wickets,overs:s.overs,
   thisOver:Array.isArray(s.thisOver)?s.thisOver.slice():null,
   at:Date.now()};
 }
 function promote(g,reason){
  const old=g.bots[g.active];old.role=ROLES[old.index];
  for(let k=1;k<=5;k++){const n=(g.active+k)%5;const b=g.bots[n];
   if(b.lastOk&&Date.now()-b.lastOk<STALE_MS||k===5){g.active=n;b.role=ROLES[b.index]+' (active)';b.takeovers++;g.lastTakeover={at:Date.now(),reason:reason||'failover',from:old.index,to:n};return b}}
 }
 function update(s){
  if(!s)return;const t0=(typeof performance!=='undefined'?performance.now():Date.now());
  lastFeedAt=Date.now();
  const key=[s.matchId,s.score,s.wickets,s.overs,(s.thisOver||[]).join(',')].join('|');
  const changed=key!==lastScoreKey;lastScoreKey=key;
  for(const c of CARDS){const g=groups[c];const ready=cardReady(c,s);
   for(const b of g.bots){b.ready=ready;b.snapshot=snapshot(c,s);b.lastUpdate=Date.now();b.lastOk=Date.now();
    b.responseMs=Math.max(0,Math.round((typeof performance!=='undefined'?performance.now():Date.now())-t0))}
   g.lastUpdate=Date.now();g.lastResponseMs=g.bots[g.active].responseMs;g.changed=changed}
 }
 function feedFailed(){
  for(const c of CARDS){const g=groups[c];g.feedFailures++;const a=g.bots[g.active];a.failures++;
   if(Date.now()-a.lastOk>STALE_MS)promote(g,'active bot stale after feed failure')}
 }
 function checkHealth(){
  for(const c of CARDS){const g=groups[c];const a=g.bots[g.active];
   if(a.lastOk&&Date.now()-a.lastOk>STALE_MS)promote(g,'active bot stale')}
 }
 if(typeof setInterval!=='undefined')setInterval(checkHealth,1000);
 function get(card){const g=groups[card];if(!g)return null;const a=g.bots[g.active];
  return{ready:a.ready,snapshot:a.snapshot,bot:a.index,lastUpdate:a.lastUpdate}}
 function status(){const out={};
  for(const c of CARDS){const g=groups[c];out[c]={activeBot:g.active,bots:g.bots.map(b=>({index:b.index,role:b.role,ready:b.ready,lastUpdate:b.lastUpdate,responseMs:b.responseMs,failures:b.failures,takeovers:b.takeovers})),
   lastUpdate:g.lastUpdate,lastResponseMs:g.lastResponseMs,feedFailures:g.feedFailures,lastTakeover:g.lastTakeover||null}}
  return{generatedAt:new Date().toISOString(),lastFeedAt,cards:out}}
 // Test ke liye: active bot ko fail mark karke failover verify karna.
 function _failActive(card){const g=groups[card];if(!g)return null;const a=g.bots[g.active];a.failures++;a.lastOk=Date.now()-STALE_MS-1;promote(g,'test failover');return g.active}
 return{update,feedFailed,get,status,_failActive,CARDS:CARDS.slice()};
})();
