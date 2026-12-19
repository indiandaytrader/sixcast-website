'use strict'
window.SCData=(()=>{
 const ids={solar:3,volt:4,aurora:5,sapphire:6,crimson:7,imperial:8,plum:9,jade:10,titanium:15,platinum:16,stealth:17,'ultra-emerald':18,'ultra-indigo':19,'ultra-cobalt':20,'ultra-ruby':21,'ultra-volt':22,'ultra-glacier':23,'ultra-nova':24}
 const number=x=>(typeof x==='number'||typeof x==='string'&&x.trim())&&Number.isFinite(+x)?+x:undefined
 const balls=o=>{const m=String(o??'').match(/^(\d+)(?:\.([0-5]))?$/);return m?+m[1]*6+Number(m[2]||0):undefined}
 const list=x=>Array.isArray(x)?x.filter(v=>v!=null):[]
 const player=v=>typeof v==='string'?v:v?.name||v?.playerName||v?.player
 const key=v=>String(player(v)||'').trim().toLowerCase()
 const normalized=v=>v?{...v,name:player(v),runs:number(v.runs),balls:number(v.balls)??balls(v.overs),wickets:number(v.wickets),fours:number(v.fours),sixes:number(v.sixes),economy:v.economy??v.econ,status:v.dismissal||v.howOut||v.status}:null
 const isOut=v=>v?.out===true||v?.isOut===true||v?.status==='OUT'
 function snapshot(s){
  const bat=list(s.battingCard||s.batting||s.batsmenCard).map(normalized)
  const bowl=list(s.bowlingCard||s.bowling||s.bowlers).map(normalized)
  return {team:s.battingTeam,versus:s.bowlingTeam,score:number(s.score)!=null&&number(s.wickets)!=null?s.score+'/'+s.wickets:undefined,overs:s.overs,extras:s.extras?.total??(typeof s.extras==='object'?undefined:s.extras),crr:s.runRate,target:s.target,batting:bat,bowling:bowl,falls:list(s.fallOfWickets||s.fow)}
 }
 const present=v=>typeof v==='string'?!!v.trim()&&!/^(data not available|not available|n\/a|null|undefined)$/i.test(v.trim()):Number.isFinite(v)

 const has=(...v)=>v.every(present), norm=v=>key(v).replace(/\s*\(c\)\s*/g,'').replace(/\s+/g,' ').trim()
 function build(s,prev){
  if(!s||s.loaded===false&&!s.upcoming)return null
  const inn=number(s.innings),archive={},now=snapshot(s)
  for(const r of list(s.inningsList))if([1,2,3,4].includes(+r.innings))archive[r.innings]=snapshot(r)
  if(inn>=1&&inn<=4)archive[inn]={batting:[],bowling:[],...archive[inn],...Object.fromEntries(Object.entries(now).filter(([k,v])=>v!=null&&(!Array.isArray(v)||v.length)))}
  for(const [n,a]of Object.entries(archive))a.title=['','1st Innings','2nd Innings','3rd Innings','4th Innings'][n]
  const cur=archive[inn]||now,bat=cur.batting,bowl=cur.bowling
  function merge(v,rows,team){
   if(!key(v))return
   const r=rows.find(x=>norm(x)===norm(v))
   if(isOut(r)||isOut(v))return
   const m=normalized({...r,...(typeof v==='object'?v:{}),name:player(v),team})
   // New batsman/bowler at the crease: card row may still say YET_TO_BAT
   // or carry no figures yet — he is live in the feed pair, so show 0s.
   if(m.runs==null)m.runs=0
   if(m.balls==null)m.balls=0
   return m
  }
  const notOut=bat.filter(x=>x.name&&!isOut(x)&&x.status==='NOT_OUT')
  const striker=merge(s.striker||list(s.batsmen).find(x=>x.striker===true)||notOut.find(x=>x.striker)||notOut[0],bat,s.battingTeam)
  const partner=merge(s.nonStriker||list(s.batsmen).find(x=>x.striker===false)||notOut.find(x=>norm(x)!==norm(striker)),bat,s.battingTeam)
  const bowler=merge(s.bowler,bowl,s.bowlingTeam)
  if(bowler&&bowler.wickets==null)bowler.wickets=0
  const same=prev?.inn===inn&&inn&&prev.battingTeam===s.battingTeam
  const old=same&&(key(bowler)&&norm(prev.bowler)!==norm(bowler)?prev.bowler:prev.last)
  const last=merge(s.previousBowler||s.lastBowler||old,bowl,s.bowlingTeam)
  const falls=cur.falls||[],w=number(s.wickets),fall=falls.find(r=>+r.wicketNo===w)
  const explicit=s.lastOut||s.lastDismissed,outs=bat.filter(isOut)
  let v=explicit&&isOut(explicit)?explicit:fall?.batsman?outs.find(x=>norm(x)===norm(fall.batsman)):null
  if(!v&&same&&prev.w+1===w&&prev.outs.length===prev.w&&outs.length===w)v=outs.find(x=>!prev.outs.some(y=>norm(x)===norm(y)))
  if(!v&&same&&w===prev.w&&prev.out)v=outs.find(x=>norm(x)===norm(prev.out))
  // Feed fallOfWickets often has empty batsman names; batting-card order
  // makes the last OUT row the latest dismissal when counts match.
  if(!v&&w>0&&outs.length===w)v=outs[outs.length-1]
  const out=v?{...normalized(v),confirmed:true}:null
  const score=number(s.score),used=number(s.balls)??balls(s.overs),baseline=w===0?0:number(fall?.score),start=w===0?0:balls(fall?.over)
  const p=s.partnership||s.currentPartnership||{}
  const stand={a:player(p.a||p.batter1)||striker?.name,b:player(p.b||p.batter2)||partner?.name,
   aRuns:number(p.aRuns??p.batter1?.runs)??striker?.runs,bRuns:number(p.bRuns??p.batter2?.runs)??partner?.runs,
   runs:number(p.runs)??(score>=baseline?score-baseline:undefined),balls:number(p.balls)??(used>=start?used-start:undefined)}
  if(stand.a&&stand.b&&norm(stand.a)===norm(stand.b))stand.runs=undefined
  const teamA=s.teamA||s.team1||archive[1]?.team||s.battingTeam,teamB=s.teamB||s.team2||archive[1]?.versus||s.bowlingTeam,xi=s.playingXI||{}
  const squad=(t,k)=>list(s['xi'+k]||xi['team'+k]||xi[t]||Object.values(archive).find(a=>a.team===t)?.batting).map(player)
  const sum=k=>bat.length&&bat.every(x=>x[k]>=0)?bat.reduce((a,x)=>a+x[k],0):undefined
  const target=number(s.target),max=number(s.maxOvers??s.totalOvers),award=s.playerOfTheMatch||s.potm
  const result=s.resultText||s.result?.text||(typeof s.result==='string'?s.result:undefined)
  return {inn,w,outs,out,teamA,teamB,xiA:squad(teamA,'A'),xiB:squad(teamB,'B'),innings:archive,striker,partner,bowler,last,stand,
   stage:s.stage||s.matchTitle,tournament:s.tournamentName||s.tournament?.name||s.tournament,ground:s.groundName||s.ground||s.venue,date:s.matchDate||s.date,time:s.startTime,
   toss:s.tossText||s.toss?.text||s.toss,battingTeam:s.battingTeam,opponent:s.bowlingTeam,target,
   need:target>score?target-score:undefined,remaining:number(s.ballsLeft)??(max*6>=used?max*6-used:undefined),
   fours:number(s.fours??s.boundaries?.fours)??sum('fours'),sixes:number(s.sixes??s.boundaries?.sixes)??sum('sixes'),
   result,margin:s.marginText,potm:typeof award==='string'?{name:award}:award}
 }
 function valid(k,d,i=0){
  if(!d)return false
  const r=d[k]
  if(['striker','partner','newbat'].includes(k))return has(r?.name,r?.runs,r?.balls)
  if(['bowler','last','newbowl'].includes(k))return has(r?.name,r?.runs,r?.wickets,r?.balls)&&(k!=='last'||norm(r)!==norm(d.bowler))
  if(/^i[1-4]$/.test(k)){
   const a=d.innings[k[1]]
   return has(a?.team,a?.score,a?.overs)&&a.batting.length>0&&a.bowling.length>0&&a.batting.every(x=>has(x.name,x.runs,x.balls))&&a.bowling.every(x=>has(x.name,x.runs,x.wickets,x.overs))
  }
  switch(k){
   case 'preview':return i?has(d.ground,d.date):has(d.teamA,d.teamB)&&(present(d.stage)||present(d.tournament))
   case 'xi':return has(d.teamA,d.teamB)&&[d.xiA,d.xiB].every(x=>x?.length===11&&x.every(present)&&new Set(x.map(norm)).size===11)

   case 'duck':return d.out?.confirmed===true&&d.out.runs===0&&has(d.out.name)
   case 'out':return d.out?.confirmed===true&&has(d.out.name,d.out.runs,d.out.balls)

   case 'stand':return has(d.stand?.a,d.stand?.b,d.stand?.aRuns,d.stand?.bRuns,d.stand?.runs)
   case 'need':return has(d.need,d.remaining,d.battingTeam)&&d.remaining>0&&!present(d.result)
   case 'summary':return present(d.result)&&(i?has(Object.values(d.innings||{})[i-1]?.score,Object.values(d.innings||{})[i-1]?.team):true)
   case 'potm':return has(d.potm?.name)
   case 'ticker':return [has(d.toss),has(d.tournament),valid('stand',d),has(d.fours,d.sixes,d.battingTeam),has(d.fours,d.sixes,d.battingTeam),valid('bowler',d)][i]

   default:return false
  }
 }
 const ready=(k,d)=>k==='ticker'?[0,1,2,3,4,5].some(i=>valid(k,d,i)):valid(k,d)
 return {build,valid,ready,ids}
})()
