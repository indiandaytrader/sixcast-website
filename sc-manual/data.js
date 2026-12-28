'use strict'
window.SCData=(()=>{
 const ids={solar:3,volt:4,aurora:5,sapphire:6,crimson:7,imperial:8,plum:9,jade:10,titanium:15,platinum:16,stealth:17,'ultra-emerald':18,'ultra-indigo':19,'ultra-cobalt':20,'ultra-ruby':21,'ultra-volt':22,'ultra-glacier':23,'ultra-nova':24}
 const number=x=>(typeof x==='number'||typeof x==='string'&&x.trim())&&Number.isFinite(+x)?+x:undefined
 const balls=o=>{const m=String(o??'').match(/^(\d+)(?:\.([0-5]))?$/);return m?+m[1]*6+Number(m[2]||0):undefined}
 const list=x=>Array.isArray(x)?x.filter(v=>v!=null):[]
 const player=v=>typeof v==='string'?v:v?.name||v?.playerName||v?.player
 const key=v=>String(player(v)||'').trim().toLowerCase()
 const normalized=v=>v?{...v,name:player(v),runs:number(v.runs),balls:number(v.balls)??balls(v.overs),wickets:number(v.wickets),fours:number(v.fours),sixes:number(v.sixes),economy:v.economy??v.econ,status:v.dismissal||v.howOut||v.status,dismissal:v.dismissal||v.howOut,bowlerName:typeof v.bowler==='string'?v.bowler:v.bowlerName,fielder:typeof v.fielder==='string'?v.fielder:v.fielderName,maidens:number(v.maidens),dots:number(v.dots),playerId:v.playerId||v.id}:null
 const isOut=v=>v?.out===true||v?.isOut===true||v?.status==='OUT'
 function snapshot(s){
  const bat=list(s.battingCard||s.batting||s.batsmenCard).map(normalized)
  const bowl=list(s.bowlingCard||s.bowling||s.bowlers).map(normalized)
  return {team:s.battingTeam,versus:s.bowlingTeam,score:number(s.score)!=null&&number(s.wickets)!=null?s.score+'/'+s.wickets:undefined,overs:s.overs,extras:s.extras?.total??(typeof s.extras==='object'?undefined:s.extras),crr:s.runRate,target:s.target,batting:bat,bowling:bowl,falls:list(s.fallOfWickets||s.fow)}
 }
 const strikeBots={} // striker delta-bot memory, per match+innings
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
  let notOut=bat.filter(x=>x.name&&!isOut(x)&&x.status==='NOT_OUT');
  if(!notOut.length)notOut=bat.filter(x=>x.name&&!isOut(x)&&x.status!=='YET_TO_BAT'&&(number(x.balls)>0||number(x.runs)>0)).slice(-2) /* feed batsmen khaali + card status na ho to naam blank rehta tha */
  // Candidate chain: feed ka striker/nonStriker kabhi purana OUT batsman
  // chipka reh jata hai — merge use drop karta hai, lekin purani || chain
  // me fallback kabhi chalta hi nahi tha, isliye naya batsman NOT_OUT
  // card me hote hue bhi partner blank rehta aur strip par OUT wala
  // batsman dikhta rehta tha (20 Dec photo: A. Poras OUT). Har candidate
  // bari-bari try karo jab tak zinda batsman na mile.
  const pick=(cands,exclude)=>{for(const c of cands){const m=merge(c,bat,s.battingTeam);if(m&&norm(m)!==norm(exclude))return m}}
  let striker=pick([s.striker,list(s.batsmen).find(x=>x.striker===true),notOut.find(x=>x.striker),notOut[0],notOut[1]])
  let partner=pick([s.nonStriker,list(s.batsmen).find(x=>x.striker===false),...notOut],striker)
  // Striker bots (20 Dec 2026): feed ka explicit striker marker kabhi
  // ek hi batsman par fixed/stale aa jata hai (bat icon hilta nahi).
  // Isliye parakh: Bot A explicit marker, Bot B runs/balls delta —
  // kis batsman ki balls badhi wahi ne ball face ki, score delta ke
  // odd/even crossing + over-end swap se naya striker; Bot C continuity
  // — pichla verified striker. Majority par bat rakho, saare templates
  // (Apex/Slim/Motion/Diamond/manual/seven) yahi build use karte hain.
  if(striker&&partner&&norm(striker)!==norm(partner)){
   const pair=[striker,partner],scoreNow=number(s.score),usedNow=number(s.balls)??balls(s.overs)
   const key=(s.matchId??'')+'|'+inn+'|'+norm(s.battingTeam)
   const prevBot=strikeBots[key]
   const votes=new Map(),vote=(n,w)=>{if(n&&pair.some(x=>norm(x)===norm(n)))votes.set(norm(n),(votes.get(norm(n))||0)+w)}
   vote(striker.name,1) // Bot A explicit
   if(prevBot&&scoreNow!=null&&usedNow!=null&&scoreNow>=prevBot.score&&usedNow>=prevBot.used){
    const dScore=scoreNow-prevBot.score,dLegal=usedNow-prevBot.used
    const chip=String(list(s.thisOver).at(-1)?.label??list(s.thisOver).at(-1)??'').toUpperCase()
    const penalty=/WD|NB/.test(chip)?1:0
    const faced=pair.filter(x=>prevBot.fig[norm(x)]&&x.balls>prevBot.fig[norm(x)].balls)
    if(faced.length===1&&dLegal>=1){
     // Bot B delta — poll gap me kai ball ek saath aayein tab bhi:
     // sirf ek batsman ne face kiya, crossing parity + over-boundary
     // swap gin kar naya striker.
     let swap=(dScore-penalty)%2===1
     if((Math.floor(usedNow/6)-Math.floor(prevBot.used/6))%2===1)swap=!swap
     vote(swap?pair.find(x=>x!==faced[0]).name:faced[0].name,2)
    }else if(faced.length===2&&dLegal>1&&prevBot.striker){
     // Dono ne face kiya (scorer burst): pichle verified striker se
     // crossing parity + over-boundary gin kar prediction.
     let swap=dScore%2===1
     if((Math.floor(usedNow/6)-Math.floor(prevBot.used/6))%2===1)swap=!swap
     vote(swap?pair.find(x=>norm(x)!==norm(prevBot.striker))?.name:prevBot.striker,2)
    }else if(!faced.length&&dLegal===0&&dScore>0&&prevBot.striker){
     // Wide/no-ball bina bat lage: penalty chhodkar crossing odd ho to swap
     const swap=(dScore-1)%2===1
     vote(swap?pair.find(x=>norm(x)!==norm(prevBot.striker))?.name:prevBot.striker,2)
    }else if(number(s.wickets)>prevBot.wickets&&prevBot.striker&&!pair.some(x=>norm(x)===norm(prevBot.striker))){
     // Wicket: purana striker gaya, naya batsman strike par (over end
     // par survivor). Naya = jiski figures pichle snapshot me nahi thi.
     const fresh=pair.find(x=>!prevBot.fig[norm(x)]),survivor=pair.find(x=>x!==fresh)
     if(fresh&&survivor)vote(usedNow>0&&usedNow%6===0?survivor.name:fresh.name,1)
    }
    // Bot C continuity — IDEMPOTENT: build() ek hi snapshot par kai
    // baar chalta hai (manual/apex/slim/card modules). Pehli call delta
    // se sahi striker chunti hai; agli call par score/balls same hain,
    // isliye verified striker ko explicit stale marker se zyada weight
    // do, warna tie par bat wapas purane naam par flip ho jata tha
    // (20 Dec live bug: frame1 sahi, frame2 se bat fixed galat).
    if(dScore===0&&dLegal===0)vote(prevBot.striker,3)
   }
   let winner=striker.name,best=0
   for(const x of pair){const w=votes.get(norm(x))||0;if(w>best){best=w;winner=x.name}}
   if(norm(winner)===norm(partner)){const t=striker;striker=partner;partner=t}
   if(scoreNow!=null&&usedNow!=null)strikeBots[key]={score:scoreNow,used:usedNow,wickets:number(s.wickets)??0,
    striker:striker.name,fig:Object.fromEntries(pair.map(x=>[norm(x),{runs:x.runs,balls:x.balls}]))}
  }
  let bowler=merge(s.bowler,bowl,s.bowlingTeam)||merge((()=>{const u=number(s.balls)??balls(s.overs);const rows=bowl.filter(x=>x.name&&(number(x.balls)??balls(x.overs))>0);return rows.find(x=>u!=null&&u%6!==0&&((number(x.balls)??balls(x.overs))%6)===u%6)||rows.at(-1)})(),bowl,s.bowlingTeam) /* bowler naam feed me na ho to bowling card se */
  // Bowler delta bot: bowling card me jis bowler ki balls badhi, wahi
  // current bowler hai — feed ka bowler naam purana chipka ho (S Khan
  // vs asal JSP Barmer) to delta use sudhaar deta hai. Over break par
  // koi delta nahi, feed ka naam (agla bowler) rehta hai.
  {
   const key=(s.matchId??'')+'|bowl|'+inn+'|'+norm(s.battingTeam)
   const prevBowl=strikeBots[key]?.fig,prevFixed=strikeBots[key]?.fixed,fig={}
   for(const r of bowl)if(r.name)fig[norm(r)]={balls:r.balls??balls(r.overs),runs:r.runs,wickets:r.wickets,name:r.name}
   if(prevBowl){
    let grew=bowl.filter(r=>r.name&&prevBowl[norm(r)]&&(r.balls??balls(r.overs))>prevBowl[norm(r)].balls)
    // Poll gap me do bowler badhe hon (over change) to figures parakh:
    // jiski balls fraction current over ki balls se match kare wahi.
    const usedNow2=number(s.balls)??balls(s.overs)
    if(grew.length>1&&usedNow2%6!==0){
     const fig=grew.filter(r=>((r.balls??balls(r.overs))%6)===usedNow2%6)
     if(fig.length===1)grew=fig
    }
    if(grew.length===1&&norm(grew[0])!==norm(bowler)){
     const fixed=merge(grew[0],bowl,s.bowlingTeam)
     if(fixed)bowler=fixed
    }else if(!grew.length&&prevFixed&&norm(prevFixed)!==norm(bowler)){
     // Repeat build() same snapshot: delta nahi bacha, par pichli call
     // ka corrected bowler yaad rakho — warna naam wapas stale feed
     // naam (S Khan) par flip ho jata tha. Over break (used%6===0) par
     // feed ka agla bowler hi sahi hai, wahan memory chhodo.
     const usedNow3=number(s.balls)??balls(s.overs)
     if(usedNow3!=null&&usedNow3%6!==0){
      const fixed=merge(prevFixed,bowl,s.bowlingTeam)
      if(fixed)bowler=fixed
     }
    }
   }
   strikeBots[key]={fig,fixed:bowler?.name}
  }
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
  const out=v?{...normalized(v),confirmed:true,
   how:(()=>{let h=v.dismissal||v.howOut||fall?.dismissal||fall?.howOut||s.lastOut?.dismissal||s.lastDismissed?.dismissal
    if(!h||/^(out|not[ _]out)$/i.test(h))return undefined
    const bw=v.bowlerName||(typeof v.bowler==='string'?v.bowler:fall?.bowler),fl=v.fielderName||(typeof v.fielder==='string'?v.fielder:fall?.fielder)
    if(fl&&!h.toLowerCase().includes(String(fl).toLowerCase()))h+=' '+fl
    if(bw&&!/run out/i.test(h)&&!h.toLowerCase().includes(String(bw).toLowerCase()))h+=' b '+bw
    return h})(),
   fall:fall&&number(fall.score)!=null?fall.score+'/'+w:undefined}:null
  const score=number(s.score),used=number(s.balls)??balls(s.overs),baseline=w===0?0:number(fall?.score),start=w===0?0:balls(fall?.over)
  const p=s.partnership||s.currentPartnership||{}
  const stand={a:player(p.a||p.batter1)||striker?.name,b:player(p.b||p.batter2)||partner?.name,
   aRuns:number(p.aRuns??p.batter1?.runs)??striker?.runs,bRuns:number(p.bRuns??p.batter2?.runs)??partner?.runs,
   runs:number(p.runs)??(score>=baseline?score-baseline:undefined),balls:number(p.balls)??(used>=start?used-start:undefined)}
  if(stand.a&&stand.b&&norm(stand.a)===norm(stand.b))stand.runs=undefined
  const teamA=s.teamA||s.team1||archive[1]?.team||s.battingTeam,teamB=s.teamB||s.team2||archive[1]?.versus||s.bowlingTeam,xi=s.playingXI||s.cards?.playingXI||{} /* asal bot Playing XI cards.playingXI me bhejta hai (27 Dec fix): pehli innings me dusri team ke 11 naam wahi se aayenge, warna button faded rehta tha */
  const squad=(t,k)=>list(s['xi'+k]||xi['team'+k]||xi[t]||Object.values(archive).find(a=>a.team===t)?.batting).map(player)
  const sum=k=>bat.length&&bat.every(x=>x[k]>=0)?bat.reduce((a,x)=>a+x[k],0):undefined
  const target=number(s.target),max=number(s.maxOvers??s.totalOvers),award=s.playerOfTheMatch||s.potm
  const result=s.resultText||s.result?.text||(typeof s.result==='string'?s.result:undefined)
  return {inn,w,outs,out,clubT10:s.clubT10||prev?.clubT10,newbat:striker?.balls===0?striker:partner?.balls===0?partner:striker,newbowl:bowler,retbowl:bowler&&bowler.balls>=6?bowler:last,teamA,teamB,xiA:squad(teamA,'A'),xiB:squad(teamB,'B'),innings:archive,striker,partner,bowler,last,stand,
   stage:s.stage||s.matchTitle,tournament:s.tournamentName||s.tournament?.name||s.tournament,ground:s.groundName||s.ground||s.venue,date:s.matchDate||s.date,time:s.startTime,
   toss:s.tossText||s.toss?.text||s.toss,battingTeam:s.battingTeam,opponent:s.bowlingTeam,target:inn>=2?target:undefined,
   need:inn>=2&&target>score&&!result?target-score:undefined,remaining:max>0&&used!=null?Math.max(0,max*6-used):number(s.ballsLeft),
   fours:number(s.fours??s.boundaries?.fours)??sum('fours'),sixes:number(s.sixes??s.boundaries?.sixes)??sum('sixes'),
   result,margin:s.marginText,potm:typeof award==='string'?{name:award}:award}
 }
 function valid(k,d,i=0){
  if(!d)return false
  const r=d[k]
  if(['striker','partner','newbat'].includes(k))return has(r?.name,r?.runs,r?.balls)
  if(['bowler','last','newbowl','retbowl'].includes(k))return has(r?.name,r?.runs,r?.wickets,r?.balls)&&(k!=='last'||norm(r)!==norm(d.bowler))
  if(/^i[1-4]$/.test(k)){
   const a=d.innings[k[1]]
   return has(a?.team,a?.score,a?.overs)&&a.batting.length>0&&a.batting.every(x=>has(x.name))&&(a.bowling.length===0||a.bowling.every(x=>has(x.name))) /* yet-to-bat/bowl rows me figures na hon to bhi scorecard chalega (27 Dec) */
  }
  switch(k){
   case 'preview':return i?has(d.ground,d.date):has(d.teamA,d.teamB)&&(present(d.stage)||present(d.tournament))
   case 'xi':return has(d.teamA,d.teamB)&&[d.xiA,d.xiB].every(x=>x?.length>=11&&x.every(present)) /* squad 11 se zyada ho to bhi XI board chalega, page-wise (27 Dec Manda test) */

   case 'duck':return d.out?.confirmed===true&&d.out.runs===0&&has(d.out.name)
   case 'out':return d.out?.confirmed===true&&has(d.out.name,d.out.runs,d.out.balls)

   case 'stand':return has(d.stand?.a,d.stand?.b,d.stand?.aRuns,d.stand?.bRuns,d.stand?.runs)
   case 'need':return d.inn>=2&&has(d.need,d.remaining,d.battingTeam)&&d.remaining>0&&!present(d.result)
   case 'summary':return (present(d.result)||Object.values(d.innings||{}).some(a=>has(a?.score,a?.team)))&&(i?has(Object.values(d.innings||{})[i-1]?.score,Object.values(d.innings||{})[i-1]?.team):true) /* live match me bhi summary: ab tak ki innings */
   case 'potm':return has(d.potm?.name)
   case 'points':return (d.clubT10?.points||[]).length>0
   case 'bestbat':case 'topscorer':return (d.clubT10?.batting||[]).length>0
   case 'bestbowl':return (d.clubT10?.bowling||[]).length>0
   case 'mvp':return (d.clubT10?.fielding||[]).length>0||!!d.clubT10?.bestFielder
   case 'ticker':return [has(d.toss),has(d.tournament),valid('stand',d),has(d.fours,d.sixes,d.battingTeam),has(d.fours,d.sixes,d.battingTeam),valid('bowler',d)][i]

   default:return false
  }
 }
 const ready=(k,d)=>k==='ticker'?[0,1,2,3,4,5].some(i=>valid(k,d,i)):valid(k,d)
 return {build,valid,ready,ids}
})()
