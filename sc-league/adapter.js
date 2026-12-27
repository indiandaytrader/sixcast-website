// League adapter for the existing score, card bot and Mini Panel snapshots.
window.SCLeague=(()=>{
 const view=window.SCLeagueCanvas, list=x=>Array.isArray(x)?x:[], norm=x=>String(x||'').replace(/\s*\((?:c|wk)\)/ig,'').trim().toLowerCase()
 const ov=b=>b==null?undefined:Math.floor(b/6)+'.'+b%6, dash=x=>x==null?undefined:String(x).replace(/[\/–—]/g,'-')
 const bowling=r=>r&&({...r,overs:r.overs??ov(r.balls),figures:dash(r.figures)})
 const ids={compact:'02',newbat:'03',retbat:'03b',striker:'03b',partner:'03b',out:'04',duck:'04',newbowl:'05',bowler:'06',last:'06',retbowl:'06',team:'07',interval:'08',stand:'09',recent:'10',overnow:'11',thisover:'11',need:'12',preview:'13',xi:'14',summary:'15',potm:'16',pause:'17',ticker:'18'}
 let data,ctx,raw,signature,gen=0,choice,archive,active=false,manual=''
 function stop(){manual='';gen++;active=false;data=ctx=raw=signature=choice=archive=null;view.release()}
 function strip(){manual='';gen++;if(active){view.strip();choice=archive=null}}
 function runOut(){return /run[ _-]*out/i.test([ctx?.recent?.how,ctx?.out?.how,ctx?.out?.dismissal,raw?.lastOut?.dismissal,raw?.lastDismissed?.howOut,raw?.lastWicket?.dismissal,raw?.fallOfWickets?.find(x=>+x.wicketNo===+raw.wickets)?.dismissal].join(' '))}
 function sheet(a){return a&&{team:a.team,opponent:a.versus,total:dash(a.score),overs:a.overs,extras:a.extras,batting:list(a.batting).slice(0,11),bowling:list(a.bowling).slice(0,11).map(bowling)}}
 function tops(a){
  const b=list(a.batting).filter(x=>x.runs!=null).sort((x,y)=>y.runs-x.runs)[0],w=list(a.bowling).filter(x=>x.wickets!=null).sort((x,y)=>y.wickets-x.wickets||x.runs-y.runs)[0]
  return {team:a.team,score:dash(a.score),overs:a.overs,batter:b?.name,batting:b&&b.runs+(b.balls!=null?' ('+b.balls+')':''),bowler:w?.name,bowling:w&&w.runs!=null?w.wickets+'-'+w.runs:undefined}
 }
 function update(s,id,d){
  if(!d||s.loaded===false){stop();return}
  let key=id+'|'+s.innings
  if(signature!==key){stop();signature=key;active=true;view.attach()}
  raw=s;ctx=d
  const team=s.battingTeam||s.teamA,other=s.bowlingTeam||[d.teamA,d.teamB].find(x=>x&&x!==team),inn=Number(s.innings)||1
  const first=d.striker||s.striker,second=d.partner||s.nonStriker,p=s.partnership||s.currentPartnership||{},b=d.bowler||s.bowler
  const matchPlayers=[first,second].filter(Boolean).map((r,i)=>({...r,striker:i===0&&!!first}))
  const last=d.recent||d.out,stand=d.stand||{},lim=Number(s.ballsPerOver)||6
  const live={innings:inn,battingTeam:team,bowlingTeam:other,overs:s.overs??ov(s.balls),score:s.score==null?undefined:s.wickets==null?dash(s.score):s.score+'-'+s.wickets,
   batters:matchPlayers,bowler:bowling(b),runRate:s.runRate,deliveries:s.thisOver||d.overnow?.balls,overRuns:d.overnow?.total??s.overRuns,ballsPerOver:lim}
  if(inn===2&&+s.target>0&&!d.result)Object.assign(live,{target:s.target,needed:s.needed??d.need,remaining:s.ballsLeft??(lim===6?d.remaining:undefined),maxLegalBalls:s.maxOvers>0?s.maxOvers*lim:undefined})
  let profiles={},table=sheet(d.innings?.[archive||inn])
  if(choice)profiles[choice.key]=choice.row
  const innings=Object.values(d.innings||{}).filter(x=>x.score!=null).map(tops)
  const interval=s.interval||s.inningsBreak===true&&innings[0]&&{...innings[0],completed:true,opponent:other,topBatter:innings[0].batter,topBowler:innings[0].bowler,target:s.target>0?s.target:inn===1?Number(s.score)+1:undefined}
  data={matchId:String(id),live,profiles,teams:[d.teamA,d.teamB].map((code,i)=>({code,name:code,players:i?d.xiB:d.xiA,logo:s.teamLogos?.[code]})),
   venue:d.ground,matchType:s.matchType,overs:s.maxOvers,toss:typeof d.toss==='string'?d.toss:undefined,scorecard:table,interval,
   lastWicket:last&&{...last,dismissal:last.how||last.dismissal,score:dash(last.fall)},summary:innings.length?{innings,result:d.result}:undefined,
   partnership:p.first&&p.second?p:{first:{name:stand.a,runs:p.aRuns??p.batter1?.runs??(s.wickets===0?stand.aRuns:undefined)},second:{name:stand.b,runs:p.bRuns??p.batter2?.runs??(s.wickets===0?stand.bRuns:undefined)},runs:stand.runs,balls:stand.balls},
   award:d.potm,pause:s.pauseMessage||'BREAK IN PLAY'}
  view.update(data)
  if(manual&&window.SCComplete&&!SCComplete.ready(manual,d))strip()
  if(runOut())view.confirmRunOut()
 }
 function pick(k,name){
  const a=ctx.striker,b=ctx.partner
  if(k==='newbat'&&name)return [a,b].find(x=>x&&norm(x.name)===norm(name))
  if(k==='newbat')return a?.balls===0?a:b?.balls===0?b:a
  if(k==='partner')return b
  if(k==='out'||k==='duck')return ctx.out||ctx.recent
  if(k==='last')return ctx.last
  if(['newbowl','bowler','retbowl'].includes(k))return ctx.bowler
  return a
 }
 function card(k,name,career,extra={},held=false){
  if(!active||!data)return false
  let code=/^i[1-4]$/.test(k)?'07':ids[k]
  if(!code)return false
  if(code==='07'){archive=+k[1]||ctx.inn;data.scorecard=sheet(ctx.innings[archive])}
  const key=({'03':'newBatsman','03b':'returningBatsman','04':'outBatsman','05':'newBowler','06':'returningBowler'})[code]
  if(key){
   const r=pick(k,name);if(!r?.name)return false
   const c=career||r.career||{}
   let row={team:r.team,name:r.name}
   if(code==='03'||code==='05')Object.assign(row,{matches:c.matches,runs:c.runs,wickets:c.wickets,style:c.style||r.style||r.battingHand||r.bowlingStyle,highest:c.hs??c.highest??c.highestScore,average:c.avg??c.average,strikeRate:c.sr??c.strikeRate,best:c.best??c.bestBowling,economy:c.economy??c.econ})
   else if(code==='06')Object.assign(row,bowling(r),{previousRuns:extra?.prevRuns??r.previousRuns,previousWickets:extra?.prevWkts??r.previousWickets})
   else Object.assign(row,r,{dismissal:r.how||r.dismissal,bowler:/run[ _-]*out/i.test(r.how||r.dismissal)?undefined:r.bowlerName})
   choice={key,row};data.profiles[key]=row
  }
  view.update(data)
  return view.show(code,held?0:code==='07'||code==='14'?8:5)
 }
 function command(k,h){
  manual=k
  const rev=++gen
  if(!active)return
  if((k==='newbat'||k==='newbowl')&&ctx?.[k]?.career)return card(k,ctx[k].name,ctx[k].career,null,h)
  if((k==='newbat'||k==='newbowl')&&window.__scCareerFor){
   const n=pick(k)?.name
   if(n) return Promise.race([window.__scCareerFor(n,k==='newbowl'),new Promise(r=>setTimeout(r,900))]).then(c=>{if(gen===rev)card(k,n,c,null,h)})
  }
  return card(k,null,null,null,h)
 }
 return {active:()=>active,stop,strip,update,card,command,runOut,hold:x=>{if(active)view.hold(x)}}
})()
