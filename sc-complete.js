/* Shared card-only model. Does not write to the live strip. */
'use strict';
window.SCComplete=(()=>{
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
  if(typeof a==='string')a=window.SCClubBot?.parsePoints(a)
  let points=list(a?.pointsTable||a?.points||a).filter(Boolean).map(r=>({ ...r,rank:r.rank??r.position,team:r.team??r.teamName,played:r.played??r.matches??r.m,won:r.won??r.w,lost:r.lost??r.l,points:r.points??r.pts,nrr:sign(r.nrr??r.netRunRate)})).sort((x,y)=>x.rank-y.rank).slice(0,10)
  if(points.some(r=>!name(r.team)||!Number.isInteger(+r.rank)||+r.rank<1||![r.played,r.won,r.lost,r.points,r.nrr].every(number)))points=[]
  function leaders(k,group){
   const z=val(k)
   let a=typeof z==='string'?window.SCClubBot?.leaderboardRows(z,group):z?.[group]??z
   if(a?.name)a=[a]
   return list(a).filter(r=>name(r)&&name(r.team)).map((r,i)=>({...r,name:name(r),team:name(r.team),rank:r.rank??i+1})).sort((x,y)=>x.rank-y.rank)
  }
  const first=(v,a)=>v?.name?v:a.filter(x=>+x.rank===1).length===1?a.find(x=>+x.rank===1):null
  const batting=leaders('topscorer','batting').filter(r=>number(r.runs)).slice(0,10)
  const bowling=leaders('bestbowl','bowling'),fielding=leaders('mvp','fielding')
  const bat=val('bestbat'),bowl=val('bestbowl'),m=val('mvp')
  const mvp=m?.mvp||m?.MVP||(m?.name&&m.catches==null&&m.total==null?m:null)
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
 function shape(d,s,data=window.SCBoardBots?.data||{},tid=window.SCBoardBots?.tid){
  if(!d)return null
  const mid=s.matchId||window.SCBoardBots?.match
  const x={...d,innings:{...d.innings},clubT10:{},raw:s}
  if(tid)try{x.clubT10=tournament(data,mid,tid)}catch{ /* Ignore malformed tournament data only. */ }
  const sourceXI=unpack(data.xi,mid,tid)||{},xi=s.cards?.playingXI||s.playingXI||{}
  for(const j of ['A','B']){
   const team=d['team'+j],v=xi['team'+j]||xi[j==='A'?'team1':'team2']||xi[team]||s['xi'+j]||sourceXI['team'+j]||sourceXI[team]
   x['xi'+j]=list(v?.players||v).map(name)
  }
  for(let i=1;i<=4;i++){
   const r=s.inningsCards?.[i-1]||unpack(data['i'+i],mid,tid)
   if(+d.inn>0&&i>+d.inn){delete x.innings[i];continue}
   if(!r||r.innings&&+r.innings!==i)continue
   const old=x.innings[i]||{}
   if(i===+d.inn&&old.score&&(!present(r.score)||String(r.score).split('/')[0]!==String(old.score).split('/')[0]||r.overs!=null&&+old.overs!==+r.overs))continue
   const v={...old,team:r.team||r.battingTeam||old.team,versus:r.versus||r.bowlingTeam||old.versus,overs:r.overs??old.overs,score:r.wickets!=null&&number(r.score)?r.score+'/'+r.wickets:r.score??old.score,title:old.title||['','1st','2nd','3rd','4th'][i]+' Innings'}
   for(const f of ['batting','bowling']){
    const a=list(r[f]||r[f+'Card']||(f==='batting'?r:null))
    v[f]=old[f]?.length?old[f]:a.map(p=>({...p,name:name(p)}))
   }
   x.innings[i]=v
  }
  for(const k of ['newbat','newbowl']){
   const r=x[k]
   if(!r)continue
   const a=r.playerId||r.id
   const candidate={...r,career:r.career||s.careerById?.[a]||s.nextStats?.[a]}
   const career=window.SCBoardBots?.career?.(candidate,k==='newbowl')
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
