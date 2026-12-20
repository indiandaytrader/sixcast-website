'use strict';
/* Alias support shared by the control surfaces and the seven overlays.
   Keep the original mapping, card keys, transports and data files intact. */
window.SC7Data=(()=>{
 const ids=['obs-aurum','obs-solar-wave','obs-rajwada','obs-blue-orbit','obs-polar-glass','obs-rosewater','obs-glacier-bay']
 const names=['01 Aurum','07 Solar Wave','04 Rajwada','10 Blue Orbit','03 Polar Glass','19 Rosewater','13 Glacier Bay']
 const arr=v=>Array.isArray(v)?v:[]
 const num=v=>(typeof v==='number'||typeof v==='string'&&v.trim())&&Number.isFinite(+v)?+v:undefined
 const str=v=>typeof v==='string'?v.trim().replace(/\s+/g,' '):typeof v==='number'?String(v):''
 const player=v=>str(typeof v==='object'?v?.name||v?.playerName||v?.player:v)
 const key=v=>player(v).replace(/\s*\(c\)\s*/gi,' ').trim().toLowerCase()
 const same=(a,b)=>a?.playerId!=null&&b?.playerId!=null?String(a.playerId)===String(b.playerId):!!key(a)&&key(a)===key(b)
 const ov=b=>num(b)!=null?Math.floor(b/6)+'.'+(b%6):undefined
 const balls=o=>/^\d+(\.[0-5])?$/.test(str(o))?Math.floor(+o)*6+Math.round((+o%1)*10):undefined
 function normalize(s){
  if(!s)return s
  const obj=s.score&&typeof s.score==='object'?s.score:{}
  const typed=typeof s.score==='string'?s.score.match(/^(\d+)\s*[\/-]\s*(\d+)$/):null
  const inn=num(s.innings),score=num(obj.runs??typed?.[1]??s.score),wickets=num(obj.wickets??typed?.[2]??s.wickets)
  const a=player(s.teamA||s.team1),b=player(s.teamB||s.team2)
  const battingTeam=player(s.battingTeam)||player(s.striker?.team)||(inn===2?b:inn===1?a:'')
  const bowlingTeam=player(s.bowlingTeam)||(battingTeam===a?b:battingTeam===b?a:'')
  const bat=arr(s.batsmen).filter(v=>player(v)&&!v?.out&&!v?.isOut&&v?.status!=='OUT')
  const striker=s.striker||bat.find(v=>v.striker===true||v.striker===1)||bat.find(v=>v.striker==null&&!same(v,s.nonStriker))
  const nonStriker=s.nonStriker||bat.find(v=>v.striker!==true&&v.striker!==1&&!same(v,striker))
  const overs=s.overs??obj.overs??ov(s.balls)
  const bowlList=arr(s.bowlingCard||s.bowling||s.bowlers||s.bowlingScorecard)
  const bowler=s.bowler||s.currentBowler||bowlList.find(r=>r?.isCurrent===true||r?.current===true||r?.bowlingNow===true)
  const table=arr(s.battingCard||s.batting||s.batsmenCard||s.battingScorecard)
  const battingCard=table.filter(Boolean).map(t=>t.status==='YET_TO_BAT'?{...t,runs:t.runs??0,balls:t.balls??0}:t)
  const thisOver=(Array.isArray(s.thisOver)?s.thisOver:typeof s.thisOver==='string'?s.thisOver.split(/[\s,]+/):[]).map(v=>str(v?.label??v?.value??v?.result??v?.runs??v).toUpperCase()).filter(Boolean)
  return {...s,innings:inn,battingTeam,bowlingTeam,teamA:a||undefined,teamB:b||undefined,
   xiA:s.xiA||s.playingXI?.teamA||s.playingXI?.team1,xiB:s.xiB||s.playingXI?.teamB||s.playingXI?.team2,
   score,wickets,overs,balls:num(s.balls)??balls(overs),maxOvers:num(s.maxOvers??s.totalOvers??s.matchOvers),
   ballsLeft:num(s.ballsLeft??s.ballsRemaining),runRate:s.runRate??s.crr,thisOver,
   striker,nonStriker:same(striker,nonStriker)?null:nonStriker,
   battingCard,bowler,bowlingCard:bowlList,
   inningsList:arr(s.inningsList).filter(Boolean).map(r=>normalize({...r,inningsList:[]}))}
 }
 const base=SCData.build
 function build(raw,prev){
  if(!raw)return null
  const s=normalize(raw)
  if(prev?.sourceId!=null&&prev.sourceId!==String(s.matchId??''))prev=null
  const d=base(s,prev)
  if(!d)return null
  d.sourceId=String(s.matchId??'')
  d.raw=s
  if(d.striker&&same(d.striker,d.partner))d.partner=null
  if(d.last&&same(d.last,d.bowler))d.last=null
  // Only join status and stats when the row identifies one player.
  const cur=d.innings[d.inn]
  function safe(v,rows,fallback){
   if(!player(v))return fallback
   const candidates=arr(rows).filter(r=>key(r)===key(v))
   if(candidates.length<2&&(!candidates[0]||same(v,candidates[0])))return fallback
   const row=v.playerId!=null?candidates.find(r=>r.playerId!=null&&same(v,r)):null
   const x={...row,...(typeof v==='object'?v:{}),name:player(v)}
   return x.out||x.isOut||x.status==='OUT'?null:x
  }
  d.striker=safe(s.striker,cur?.batting,d.striker)
  d.partner=safe(s.nonStriker,cur?.batting,d.partner)
  d.bowler=safe(s.bowler,cur?.bowling,d.bowler)
  if(same(d.striker,d.partner))d.partner=null
  if(!d.bowler&&s.bowler&&player(s.bowler)){
   const v=s.bowler
   d.bowler={...v,name:player(v),balls:num(v.balls)??balls(v.overs),team:s.bowlingTeam}
  }
  if(!d.stage&&!d.tournament&&d.teamA&&d.teamB)d.stage=str(s.matchType)||str(s.format)||'Match'
  if(!d.result&&str(s.summary)&&/^(completed|finished|result|ended)$/i.test(s.status))d.result=s.summary
  if(d.potm&&!d.potm.name)d.potm={...d.potm,name:player(d.potm)}
  if(!(d.inn>=2)){d.target=undefined;d.need=undefined} if(d.result)d.need=undefined
  const current=d.stand,stand=s.partnership||s.currentPartnership||{}
  // Partnership contributions are not each player's innings total.
  if(current){
    current.partA=num(stand.aRuns??stand.batter1?.runs)
    current.partB=num(stand.bRuns??stand.batter2?.runs)
    if(current.partA==null&&s.wickets===0&&same(current.a,d.striker))current.partA=d.striker?.runs
    if(current.partB==null&&s.wickets===0&&same(current.b,d.partner))current.partB=d.partner?.runs
  }
  d.remaining=num(d.remaining)
  return d
 }
 // The shipped sample uses nested score and alternate table keys.
 // Normal live responses continue to use the original controller mapping.
 function controls(){
  SCData.build=(s,prev)=>{
   if(!s)return base(s,prev)
   if(s.currentBowler||!s.bowler||arr(s.battingCard).some(t=>t?.status==="YET_TO_BAT"&&t.runs==null)||s.playingXI?.team1||s.playingXI?.team2||typeof s.score==='object'||s.battingScorecard||s.bowlingScorecard||s.ballsRemaining!=null||
    s.matchOvers!=null&&s.maxOvers==null&&s.totalOvers==null||!s.striker&&arr(s.batsmen).some(b=>b?.striker==null)||
    !s.matchTitle&&!s.stage&&!s.tournamentName&&!s.tournament)
    return build(s,prev)
   const mapped=base(s,prev)
   if(mapped)mapped.sourceId=String(s.matchId??'')
   return mapped
  }
 }
 return {ids,names,normalize,build,controls,str,num,ov,balls,player,same}
})()
