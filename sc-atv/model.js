'use strict'
window.ATVModel=(()=>{
const id='obs-atv-royal-shield'
let bots
function bind(mid,config={}){
 if(!bots)bots=typeof window.SCBoardBots?.bind==='function'?window.SCBoardBots:legacy()
 bots.bind(mid,config)
}
function detach(){if(bots&&bots!==window.SCBoardBots)bots.bind('')}
const parse=(()=>{const clean = x => String(x || '').replace(/\s+/g, ' ').trim();
const bad = x => !x || /access denied|rate limited|error 1015|sorry data not found/i.test(String(x));
const num = x => Number.isFinite(+x) ? +x : null;
const nameOf = x => clean(x && (x.name || x.playerName));
function teamCode(team) {
  const words = clean(team).split(' ').filter(Boolean);
  return (words.length > 1 ? words.map(w => w[0]).join('') : (words[0] || '')).slice(0, 5).toUpperCase();
}
function parsePoints(text) {
  if (bad(text)) return [];
  const s = clean(text);
  const i = s.indexOf('Team M W L');
  if (i < 0) return [];
  const body = s.slice(i).replace(/^Team M W L T NR Pt\. NRR /, '');
  const rows = [];
  const re = /(.+?) (\d+) (\d+) (\d+) (\d+) (\d+) (\d+) ([+-]?[\d.]+)(?= [A-Z0-9]| Your tournament|$)/g;
  let m;
  while ((m = re.exec(body)) && rows.length < 32) {
    const team = clean(m[1].replace(/^\d+\s+/, ''));
    if (!team || /^(team|points table)$/i.test(team)) continue;
    rows.push({rank:Number(clean(m[1]).match(/^(\d+)\s/)?.[1]||rows.length+1), team, played:+m[2], won:+m[3], lost:+m[4],
      tied:+m[5], noResult:+m[6], points:+m[7], nrr:m[8]});
  }
  return rows;
}
function leaderboardRows(text, kind) {
  if (bad(text)) return [];
  const s = clean(text);
  const patterns = {
    batting:/([A-Za-z][A-Za-z .'-]{1,60}?) \(([^)]+)\) Inn: (\d+) Runs: (\d+)/g,
    bowling:/([A-Za-z][A-Za-z .'-]{1,60}?) \(([^)]+)\) Inn: (\d+) Wickets: (\d+)/g,
    fielding:/([A-Za-z][A-Za-z .'-]{1,60}?) \(([^)]+)\) Inn: (\d+) (?:Catches|Catch|Dismissals): (\d+)/g
  };
  const re = patterns[kind], rows = [], seen = new Set();
  let m;
  while ((m = re.exec(s)) && rows.length < 32) {
    const name = clean(m[1].replace(/^.*?(?:Download XLS|Leaderboard|Most Runs|Most Wickets|Best Fielder)\s+/i, ''));
    const team = clean(m[2]), key = (name + '|' + team).toLowerCase();
    if (!name || !team || seen.has(key)) continue;
    seen.add(key);
    const base = {rank:rows.length + 1, name, team, matches:+m[3]};
    if (kind === 'batting') rows.push({...base, runs:+m[4]});
    else if (kind === 'bowling') rows.push({...base, wickets:+m[4]});
    else rows.push({...base, catches:+m[4]});
  }
  return rows;
}

return {parsePoints,leaderboardRows}
})()
function legacy(){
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
 function shared(url,ms){
  let entry=requests.get(url)
  if(entry&&Date.now()-entry.at<1000)return entry.value
  if(requests.size>12)requests.clear()
  const value=get(url,ms);requests.set(url,{at:Date.now(),value});return value
 }
 const scoreDetail=()=>shared('https://sixcast-android-score.pubgbhabhutsingh.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid()));
 const score=()=>get('https://sixcast-android-score.pubgbhabhutsingh.workers.dev/api/obs-score?matchId='+encodeURIComponent(mid()));
 const tourney=()=>{const u=turl(),m=u.match(/tournament\/(\d{3,15})/);
  if(!m)return Promise.reject(Error('no-tournament-link'));
  return shared('https://auction.sixcast.in/api/tournament-live?tournamentId='+m[1]+'&tournamentUrl='+encodeURIComponent(u),6000)};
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
 const requests=new Map()
 for(const [name,bot] of Object.entries(bots)){
  if(['need','stand','bowler','overnow'].includes(name))continue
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
}
/* Shared card-only model. Does not write to the live strip. */
'use strict';
const C=(()=>{
 const extra=['points','bestbat','bestbowl','mvp','topscorer']
 const list=v=>Array.isArray(v)?v:[], name=x=>typeof x==='string'?x.trim():String(x?.name||x?.playerName||'').trim()
 const clean=x=>name(x).toLowerCase().replace(/\s*\((c|wk)\)/g,'').trim()
 const present=v=>v!=null&&typeof v!=='object'&&String(v).trim()!==''&&!/^(?:null|undefined|n\/a|not available|data not available)$/i.test(v)
 const number=v=>present(v)&&Number.isFinite(+v)
 
 const sign=n=>number(n)?(+n>=0?'+':'')+Number(n).toFixed(3):''
 function unpack(v,mid,tid){
  if(v?.empty||v?.stale||v?.error||v?.available===false)return null
  if(v?.source?.match_id!=null&&String(v.source.match_id)!==String(mid)||v?.source?.tournament_id!=null&&String(v.source.tournament_id)!==String(tid))return null
  return v?.rows?.length?v.rows:v?.fields??(v?.board?null:v)
 }
 function tournament(data,mid,tid){
  const val=k=>unpack(data[k],mid,tid)
  let a=val('points')
  if(typeof a==='string')a=parse?.parsePoints(a)
  let points=list(a?.pointsTable||a?.points||a).filter(Boolean).map(r=>({ ...r,rank:r.rank??r.position,team:r.team??r.teamName,played:r.played??r.matches??r.m,won:r.won??r.w,lost:r.lost??r.l,points:r.points??r.pts,nrr:sign(r.nrr??r.netRunRate)})).sort((x,y)=>x.rank-y.rank).slice(0,10)
  if(points.some(r=>!name(r.team)||!Number.isInteger(+r.rank)||+r.rank<1||![r.played,r.won,r.lost,r.points,r.nrr].every(number)))points=[]
  function leaders(k,group){
   const z=val(k)
   let a=typeof z==='string'?parse?.leaderboardRows(z,group):z?.[group]??z
   if(a?.name)a=[a]
   return list(a).filter(r=>name(r)&&name(r.team)).map((r,i)=>({...r,name:name(r),team:name(r.team),rank:r.rank??i+1})).sort((x,y)=>x.rank-y.rank)
  }
  const first=(v,a)=>v?.name?v:a.filter(x=>+x.rank===1).length===1?a.find(x=>+x.rank===1):null
  const batting=leaders('topscorer','batting').filter(r=>number(r.runs)).slice(0,10)
  const bowling=leaders('bestbowl','bowling'),fielding=leaders('mvp','fielding')
  const bat=val('bestbat'),bowl=val('bestbowl'),m=val('mvp')
  const mvp=m?.mvp||m?.MVP||(Array.isArray(m)&&m.length===1&&m[0]?.points!=null?m[0]:null)||(m?.name&&m.catches==null&&m.total==null?m:null)
  return {points,batting,bowling,fielding,bestBatter:first(bat?.bestBatter||bat?.bestBatsman,leaders('bestbat','batting')),bestBowler:first(bowl?.bestBowler,bowling),bestFielder:first(m?.bestFielder,fielding),mvp}
 }
 function board(k,d){
  const m=d.clubT10||{},tag=typeof d.tournament==='string'?d.tournament:d.tournament?.name||''
  if(k==='points'||k==='topscorer'){
   const pt=k==='points',rows=pt?m.points:m.batting
   if(!rows?.length)return null
   return {k,title:pt?'POINTS TABLE':'TOP SCORER',tag,heads:pt?['#','TEAM','M','W','L','PTS','NRR']:['#','BATTER','TEAM','RUNS'],
    widths:pt?[.08,.39,.08,.08,.08,.12,.17]:[.08,.38,.39,.15],
    rows:rows.map(r=>pt?[r.rank,r.team,r.played,r.won,r.lost,r.points,r.nrr]:[r.rank,r.name,r.team,r.runs])}
  }
  const z=k==='bestbat'?m.bestBatter:k==='bestbowl'?m.bestBowler:m.mvp||m.bestFielder
  if(!name(z)||!name(z.team)||k==='bestbat'&&!number(z.runs)||k==='bestbowl'&&!number(z.wickets))return null
  const title=k==='bestbat'?'BEST BATSMAN':k==='bestbowl'?'BEST BOWLER':m.mvp?'MOST VALUABLE PLAYER':'BEST FIELDER'
  let stats=(k==='bestbat'?[['RUNS',z.runs],['HS',z.highScore??z.hs],['SR',z.strikeRate]]:k==='bestbowl'?[['WICKETS',z.wickets],['BEST',z.best],['ECON',z.economy]]:m.mvp?[['POINTS',z.points],['RUNS',z.runs],['WICKETS',z.wickets]]:[['CATCHES',z.catches],['RUN OUTS',z.runOuts],['TOTAL',z.total]]).filter(a=>present(a[1]))
  if(!stats.length&&present(z.matches))stats=[['MATCHES',z.matches]]
  return {k,title,tag,hero:name(z),team:name(z.team),stats,rows:[]}
 }
 function shape(d,s,data=bots?.data||{},tid=bots?.tid){
  if(!d)return null
  const mid=s.matchId||bots?.match
  const x={...d,innings:{...d.innings},clubT10:{},raw:s}
  if(tid)try{x.clubT10=tournament(data,mid,tid)}catch{ /* Ignore malformed tournament data only. */ }
  const sourceXI=unpack(data.xi,mid,tid)||{},xi=s.cards?.playingXI||s.playingXI||{}
  for(const j of ['A','B']){
   const team=d['team'+j],v=xi['team'+j]||xi[j==='A'?'team1':'team2']||xi[team]||s['xi'+j]||sourceXI['team'+j]||sourceXI[j==='A'?'team1':'team2']||sourceXI[team]
   x['xi'+j]=list(v?.players||v).map(name)
  }
  for(let i=1;i<=4;i++){
   const r=s.inningsCards?.[i-1]||unpack(data['i'+i],mid,tid)
   if(+d.inn>0&&i>+d.inn){delete x.innings[i];continue}
   if(!r||r.innings&&+r.innings!==i)continue
   const old=x.innings[i]||{};if(Array.isArray(r)&&+d.inn!==i)continue
   if(i===+d.inn&&old.score&&(!present(r.score)||String(r.score).split('/')[0]!==String(old.score).split('/')[0]||r.overs!=null&&+old.overs!==+r.overs))continue
   const v={...old,team:r.team||r.battingTeam||old.team,versus:r.versus||r.bowlingTeam||old.versus,overs:r.overs??old.overs,score:r.wickets!=null&&number(r.score)?r.score+'/'+r.wickets:r.score??old.score,title:old.title||['','1st','2nd','3rd','4th'][i]+' Innings'}
   for(const f of ['batting','bowling']){
    const a=list(r[f]||r[f+'Card']||(f==='batting'?r:null))
    v[f]=(old[f]?.length||0)>=a.length?(old[f]||[]):a.map(p=>({...p,name:name(p)}))
   }
   x.innings[i]=v
  }
  for(const k of ['newbat','newbowl']){
   const r=x[k]
   if(!r)continue
   const a=r.playerId||r.id
   const candidate={...r,career:r.career||s.careerById?.[a]||s.nextStats?.[a]}
   const career=bots?.career?.(candidate,k==='newbowl')
   x[k]={...r,career}
  }
  if(x.bowler&&x.bowler.returning===true)x.retbowl=x.bowler
  if(!x.bowler||!x.retbowl||clean(x.bowler)!==clean(x.retbowl)||!(x.bowler.balls>=6||x.bowler.returning===true))x.retbowl=null
  if(!x.result&&typeof data.summary==='string'&&s.completed===true)x.result=data.summary
  if(+d.inn!==2||x.result||d.w>=10||s.completed===true||!(d.target>0&&d.need>0&&d.remaining>0)){delete x.need;delete x.target}
  const p=s.currentPartnership||s.partnership
  if(p&&number(p.runs)&&number(p.balls))x.stand={...d.stand,runs:+p.runs,balls:+p.balls}
  const wickets=+s.wickets,fall=list(s.fallOfWickets||s.fow).find(f=>+f.wicketNo===wickets)
  const pair=[clean(d.striker),clean(d.partner)].sort(),given=[clean(x.stand?.a),clean(x.stand?.b)].sort()
  if(!pair[0]||pair[0]===pair[1]||pair.some((n,i)=>n!==given[i])||!number(x.stand?.runs)||!number(x.stand?.balls)||x.stand.runs<0||x.stand.balls<0||x.stand.runs>s.score||(!p&&+s.wickets>0&&!list(s.fallOfWickets||s.fow).length))x.stand=null
  if(x.stand&&fall&&number(fall.score)&&number(s.score)&&x.stand.runs!==+s.score-Number(fall.score))x.stand=null
  if(x.stand&&p&&[p.a||p.batter1,p.b||p.batter2].some(v=>clean(v)&&!pair.includes(clean(v))))x.stand=null
  if(x.stand&&wickets>0&&!p&&!fall)x.stand=null
  const balls=list(d.overnow?.balls),legal=balls.filter(c=>!/WD|NB/i.test(c)).length
  const used=number(s.balls)?+s.balls:/^\d+(\.[0-5])?$/.test(s.overs)?Math.floor(+s.overs)*6+Number(String(s.overs).split('.')[1]||0):NaN
  const limit=Number(s.ballsPerOver)||6
  if(s.currentOver?.bowler&&clean(s.currentOver.bowler)!==clean(d.bowler))x.overnow=null
  if(!balls.length||legal!==used%limit||s.currentOver?.innings!=null&&+s.currentOver.innings!==+d.inn||s.currentOver?.overIndex!=null&&+s.currentOver.overIndex!==Math.floor(used/limit))x.overnow=null
  return x
 }
 function ready(k,d){
  if(!d)return false
  if(extra.includes(k))return !!board(k,d)
  if((k==='newbat'||k==='newbowl')&&!d[k]?.career)return false
  if(k==='xi')return d.inn>=1&&[d.xiA,d.xiB].every(a=>a?.length===11&&a.every(present)&&new Set(a.map(clean)).size===11)&&SCData.ready(k,d)
  if(k==='need'&&(+d.inn!==2||d.w>=10||!(d.need>0&&d.target>0&&d.remaining>0)||d.result))return false
  if(k==='stand'&&!d.stand)return false
  if(k==='overnow'&&!d.overnow)return false
  return !!SCData.ready(k,d)
 }
 function pages(k,d){
  const r=d.innings[k[1]]
  return Math.max(1,Math.ceil(r.batting.length/7),Math.ceil(r.bowling.length/5))
 }
 function page(k,d,i){
  const n=k[1],r=d.innings[n],count=pages(k,d)
  return {...d,__page:true,innings:{...d.innings,[n]:{...r,title:r.title+(count>1?'   '+(i+1)+'/'+count:''),batting:r.batting.slice(i*7,i*7+7),bowling:r.bowling.slice(i*5,i*5+5)}}}
 }
 return {shape,board,ready,extra,pages,page,tournament,present}
})();
const ok=C.present, num=v=>ok(v)&&Number.isFinite(+v)&&+v>=0
const keys='points xi bestbat bestbowl mvp topscorer preview need stand ticker duck recent overnow striker partner bowler last newbat out newbowl retbowl i1 i2 i3 i4 summary potm'.split(' ')
const code=n=>{let a=String(n||'').trim().split(/\s+/);return (a.length>1?a.map(k=>k[0]).join(''):a[0]).slice(0,5).toUpperCase()}
function model(s,prev){
 if(!s||s.stale||s.error&&!s.upcoming||s.loaded===false&&!s.upcoming)return null
 if(prev?.raw?.matchId!=null&&String(prev.raw.matchId)!==String(s.matchId))prev=null
 if(prev?.invalid)prev=null
 const x=SCData.build(s,prev)
 if(!x)return null
 const d=C.shape(x,s)
 if(!d)return null
 for(const key of ['striker','partner','newbat','newbowl','retbowl','last','bowler']){
  const v=d[key];if(!v)continue
  const bowl=['newbowl','retbowl','last','bowler'].includes(key)
  const rows=[...(bowl?[s.bowler,s.lastBowler,s.previousBowler]:[s.striker,s.nonStriker,...(s.batsmen||[])]),...(d.innings[d.inn]?.[bowl?'bowling':'batting']||[])]
  const match=rows.filter(r=>r?.name&&String(r.name).toLowerCase()===String(v.name).toLowerCase())
  if(!match.some(r=>num(r.runs)))v.runs=undefined
  if(!match.some(r=>num(r.balls)||bowl&&num(r.overs)))v.balls=undefined
 }
 if(d.overnow&&s.lastOverChips&&s.balls%6===0&&d.overnow.balls.some(v=>!/WD|NB/.test(v)))d.overnow=null
 if(!d.recent?.name)d.recent=null
 if(!d.out?.confirmed||d.out.runs!==0)d.duck=null
 if(!d.inn||d.inn!==2||s.completed||d.result||d.w>=10||+s.score<0||!num(s.score)||!(d.target>+s.score&&d.remaining>0))d.need=undefined
 if(d.overnow&&(!d.bowler||d.result||s.completed))d.overnow=null
 if(d.stand&&(s.completed||d.result||!num(s.score)||d.stand.runs>s.score))d.stand=null
 for(const k of ['striker','partner','bowler','last','newbat','newbowl','retbowl','out','potm','recent']){
  if(!ok(d[k]?.name))d[k]=null
 }
 return d
}
function ticker(d){
 return [d.toss,d.tournament,ready('stand',d)?d.stand.a+'  &  '+d.stand.b+'     •     '+d.stand.runs+' OFF '+d.stand.balls:null,
  num(d.fours)&&d.battingTeam?d.battingTeam+'    •    '+d.fours+' FOURS':null,
  num(d.sixes)&&d.battingTeam?d.battingTeam+'    •    '+d.sixes+' SIXES':null,
  ready('bowler',d)?d.bowler.name+'    •    '+d.bowler.wickets+' / '+d.bowler.runs:null].filter(ok)
}
function ready(k,d){
 if(!d||d.invalid||!keys.includes(k))return false
 if(k==='ticker')return ticker(d).length>0
 if(k==='potm'&&!(d.result||d.raw?.completed||/completed|finished/i.test(d.raw?.status)))return false
 if(k==='stand')return !!(d.stand&&num(d.stand.runs)&&num(d.stand.balls)&&d.stand.a&&d.stand.b)
 if(k==='preview')return !!(ok(d.teamA)&&ok(d.teamB))
 if(k==='summary'&&!d.result&&!Object.values(d.innings).some(a=>ok(a.score)&&ok(a.team)))return false
 return C.ready(k,d)
}
function strip(d){
 const s=d.raw,used=num(s.balls)?+s.balls:/^\d+(\.[0-5])?$/.test(s.overs)?Math.floor(s.overs)*6+Number(String(s.overs).split('.')[1]||0):null
 const rate=used&&num(s.score)?s.score*6/used:null
 let left='',right=rate!=null?'CRR   '+rate.toFixed(2):''
 if(d.result)left=d.result
 else if(ready('need',d)){
  left='NEED   '+d.need+'   OFF   '+d.remaining+'   BALLS'
  right=['TARGET   '+d.target,right].filter(Boolean).join('   •   ')
 }else if(d.inn===1&&!s.completed){
  const max=Number(s.maxOvers||s.totalOvers||s.matchOvers)
  const projected=num(s.projectedScore)?s.projectedScore:rate!=null&&max>0&&used<max*6&&d.w<10?Math.round(rate*max):null
  if(projected!=null)left='PROJECTED    '+projected
 }else if(d.inn)left='INNINGS   '+d.inn
 const score=num(s.score)&&num(s.wickets)?s.score+'/'+s.wickets:''
 const overs=used!=null?Math.floor(used/6)+'.'+used%6+'  OV':ok(s.overs)?s.overs+'  OV':''
 return {score,overs,left,right,a:code(s.battingTeamShort||d.battingTeam||d.teamA),b:code(s.bowlingTeamShort||d.opponent||d.teamB),bat:[d.striker,d.partner],bow:d.bowler,chips:d.overnow?.balls||[]}
}
return {id,bound:m=>!!bots&&String(m)===bots.match,bind,model,keys,strip,ready,ticker,C,code,detach}
})()
