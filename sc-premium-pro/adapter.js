// SixCast Premium Pro adapter (staging integration glue only).
// Supplied overlay/assets/manifest/fonts in this folder are exact copies;
// this file only maps the existing CricHeroes/CricAce score snapshot (s)
// + SCData.build context (d) to examples/match-state.schema.json and
// forwards it to the supplied overlay iframe via postMessage.
// Event animations (FOUR/SIX/WICKET/NO BALL/...) stay with the existing
// obs-live engine - nothing is duplicated here.
window.SCPremiumPro=(()=>{
 const ids=['platinum-aurora-pro','obsidian-ember-pro','amethyst-frost-pro']
 const list=x=>Array.isArray(x)?x:[]
 const num=x=>x==null||x===''||!Number.isFinite(Number(x))?null:Math.floor(Number(x))
 const dec=x=>x==null||x===''||!Number.isFinite(Number(x))?null:Number(x)
 const norm=x=>String(x||'').replace(/\s*\((?:c|wk)\)/ig,'').replace(/\s+/g,' ').trim().toLowerCase()
 const ovStr=(o,balls)=>{
  const m=String(o??'').match(/^(\d+)(?:\.([0-5]))?$/)
  if(m)return m[1]+'.'+(m[2]||'0')
  const b=num(balls);return b==null?null:Math.floor(b/6)+'.'+b%6
 }
 function player(r,extra){
  if(!r||!r.name)return null
  const p={name:String(r.name).replace(/\s*\((?:c|wk)\)/ig,'').trim(),
   runs:num(r.runs),balls:num(r.balls),fours:num(r.fours),sixes:num(r.sixes),
   sr:dec(r.sr),
   overs:ovStr(r.overs,r.balls!=null&&r.overs!=null?undefined:undefined),
   maidens:num(r.maidens),wickets:num(r.wickets),
   economy:dec(r.economy??r.econ),
   }
  if(r.status)p.status=String(r.status)
  if(r.dismissal||r.how)p.dismissal=String(r.dismissal||r.how)
  if(p.overs==null&&r.overs!=null)p.overs=ovStr(r.overs)
  return Object.assign(p,extra||{})
 }
 function xiPlayer(name){
  const raw=String(name||'')
  return {name:raw.replace(/\s*\((?:c|wk)\)/ig,'').trim(),
   captain:/\(c\)/i.test(raw),wicketkeeper:/\(wk\)/i.test(raw)}
 }
 function team(name,short,players){
  const t={name:String(name||'')}
  if(short)t.short=String(short)
  t.players=list(players).slice(0,11).map(x=>typeof x==='string'?xiPlayer(x):player(x)).filter(Boolean)
  return t
 }
 // Pure mapping: existing live model -> Premium Pro schema snapshot.
 function mapState(s,id,d){
  d=d||{}
  const inn=num(s.innings)===2?2:1
  const sheet=(d.innings&&d.innings[inn])||{}
  const batting=list(sheet.batting).length?sheet.batting:list(s.battingCard)
  const bowling=list(sheet.bowling).length?sheet.bowling:list(s.bowlingCard)
  const falls=list(sheet.falls).length?sheet.falls:list(s.fallOfWickets||s.fow)
  const pair=[d.striker,d.partner].filter(Boolean)
  const activeBatters=pair.map((r,i)=>player(r,{striker:i===0}))
  const totalOvers=num(s.maxOvers??s.totalOvers)
  const ballsUsed=num(s.balls)
  const state={
   matchId:String(id||s.matchId||''),
   matchTitle:String(s.matchTitle||d.stage||d.tournament||''),
   innings:inn,
   battingTeam:team(s.battingTeam,s.battingTeamShort||s.battingTeamCode,
     s.battingTeam===d.teamA?d.xiA:s.battingTeam===d.teamB?d.xiB:batting),
   bowlingTeam:team(s.bowlingTeam,s.bowlingTeamShort||s.bowlingTeamCode,
     s.bowlingTeam===d.teamA?d.xiA:s.bowlingTeam===d.teamB?d.xiB:bowling),
   teamA:team(d.teamA||s.teamA,s.teamAShort,d.xiA),
   teamB:team(d.teamB||s.teamB,s.teamBShort,d.xiB),
   runs:num(s.score),wickets:num(s.wickets),
   overs:ovStr(s.overs,s.balls),totalOvers,
   // First innings PROJECTED, second NEED (overlay derives fallbacks).
   target:inn===2?num(s.target):null,
   need:inn===2?(num(s.needed)??num(d.need)):null,
   projected:inn===1?num(s.projected):null,
   ballsRemaining:num(s.ballsLeft??s.ballsRemaining)??num(d.remaining),
   crr:dec(s.runRate),
   extras:num(s.extras&&typeof s.extras==='object'?s.extras.total:s.extras),
   activeBatters,
   bowler:player(d.bowler||s.bowler),
   thisOver:list(s.thisOver).map(c=>String(c&&typeof c==='object'?c.label??'':c).toUpperCase()).filter(Boolean),
   battingScorecard:batting.map(r=>player(r,{striker:!!pair[0]&&norm(r.name)===norm(pair[0].name)})).filter(Boolean),
   bowlingScorecard:bowling.map(r=>player(r)).filter(Boolean),
   fallOfWickets:falls.map((f,i)=>({
     score:f.score!=null?String(f.score).includes('/')?String(f.score):f.score+'/'+(f.wicketNo||i+1):'',
     name:String(f.batsman||f.name||''),
     overs:ovStr(f.over??f.overs)})).filter(f=>f.score||f.name)
  }
  if(ballsUsed!=null&&totalOvers!=null&&state.ballsRemaining==null)
   state.ballsRemaining=Math.max(0,totalOvers*6-ballsUsed)
  return state
 }
 // Archive innings (Mini Panel i1/i2) snapshot for team-scorecard.
 function archiveState(s,id,d,n){
  const sheet=d&&d.innings&&d.innings[n]
  if(!sheet)return null
  const base=mapState(s,id,d)
  const m=String(sheet.score||'').match(/^(\d+)[/-](\d+)$/)
  return {...base,innings:n===2?2:1,
   battingTeam:team(sheet.team,null,sheet.batting),
   bowlingTeam:team(sheet.versus,null,sheet.bowling),
   runs:m?+m[1]:base.runs,wickets:m?+m[2]:base.wickets,
   overs:ovStr(sheet.overs)||base.overs,
   target:n===2?num(sheet.target??s.target):null,
   need:null,projected:null,
   extras:num(sheet.extras),crr:dec(sheet.crr),
   battingScorecard:list(sheet.batting).map(r=>player(r)).filter(Boolean),
   bowlingScorecard:list(sheet.bowling).map(r=>player(r)).filter(Boolean),
   fallOfWickets:list(sheet.falls).map((f,i)=>({
     score:f.score!=null?String(f.score).includes('/')?String(f.score):f.score+'/'+(f.wicketNo||i+1):'',
     name:String(f.batsman||f.name||''),overs:ovStr(f.over??f.overs)})).filter(f=>f.score||f.name)}
 }

 let frame=null,theme=null,active=false,ready=false,lastState=null,ctx=null,raw=null,matchId=null
 const queue=[]
 function ensureFrame(){
  if(frame)return frame
  frame=document.getElementById('scPremiumPro')
  if(frame&&!frame.__scProBound){frame.__scProBound=true
   frame.addEventListener('load',()=>{ready=true;flush()})}
  return frame
 }
 function post(msg){
  const f=ensureFrame();if(!f)return
  if(!ready){queue.push(msg);return}
  f.contentWindow.postMessage(msg,location.protocol==='file:'?'*':location.origin)
 }
 function flush(){while(queue.length){const m=queue.shift()
  frame.contentWindow.postMessage(m,location.protocol==='file:'?'*':location.origin)}}
 function start(tpl){
  const f=ensureFrame();if(!f)return false
  if(theme!==tpl){theme=tpl;ready=false;queue.length=0
   f.src='sc-premium-pro/overlay.html?theme='+encodeURIComponent(tpl)}
  const fresh=!active
  f.style.display='block';active=true
  // Center logo: first 120s after first live snapshot, then every 150s,
  // 3s hold (supplied overlay defaults; set explicitly so staging proof
  // does not depend on demo timings). Only on (re)start: re-posting on
  // every poll would keep pushing the first appearance back.
  if(fresh)post({type:'sixcast:auto-promo',options:{enabled:true,firstDelayMs:120000,intervalMs:150000,holdMs:3000}})
  return true
 }
 function stop(){
  active=false;lastState=null;ctx=null;raw=null
  const f=ensureFrame();if(f){f.style.display='none'
   if(ready)post({type:'sixcast:clear'})}
 }
 function strip(){if(active)post({type:'sixcast:hide-card'})}
 function update(s,id,d,tpl){
  if(!s||s.loaded===false){stop();return}
  if(!start(tpl))return
  raw=s;ctx=d;matchId=id
  lastState=mapState(s,id,d)
  post({type:'sixcast:state',state:lastState})
 }
 const CARD={newbat:'new-batsman',out:'batsman-out',duck:'batsman-out',
  newbowl:'new-bowler',retbowl:'bowler-return',bowler:'bowler-return',
  team:'team-scorecard',xi:'playing-xi',preview:'match-preview'}
 function pick(k,name){
  if(!ctx)return null
  if(k==='newbat'){
   const pair=[ctx.striker,ctx.partner].filter(Boolean)
   return pair.find(r=>norm(r.name)===norm(name))||pair.find(r=>r.balls===0)||pair[0]}
  if(k==='out'||k==='duck')return ctx.out||ctx.recent
  if(k==='newbowl')return ctx.bowler
  if(k==='retbowl'||k==='bowler')return ctx.retbowl||ctx.bowler
  return null
 }
 function card(k,name,career,extra,held){
  if(!active||!lastState)return false
  if(k==='need')return true // strip already shows NEED; no duplicate card
  const archive=/^i([1-4])$/.test(k)?+k[1]:0
  const type=archive?'team-scorecard':CARD[k]
  if(!type)return false
  if(archive&&raw){
   const st=archiveState(raw,matchId,ctx,archive)
   if(st)post({type:'sixcast:state',state:st})
  }
  const row=pick(k,name)
  const isSide=['new-batsman','batsman-out','new-bowler','bowler-return'].includes(type)
  if(isSide&&!row?.name)return false
  post({type:'sixcast:card',card:type,
   player:isSide?player(row):null,
   durationMs:held?90000:type==='team-scorecard'?undefined:isSide?5000:6500})
  if(archive&&lastState)setTimeout(()=>{if(active)post({type:'sixcast:state',state:lastState})},9000)
  return true
 }
 function command(k,held){return card(k,null,null,null,held)}
 return {ids,isPro:t=>ids.includes(t),mapState,archiveState,update,card,command,stop,strip,
  active:()=>active}
})()
