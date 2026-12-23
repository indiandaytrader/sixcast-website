/* SixCast CricAce support for Studio/OBS (23 Dec 2026).
   Mobile app wala hi data path: CricAce public Firestore REST se
   match doc + ballLog, bina login. CricHeroes bot ko ye file
   bilkul nahi chhuti. matchId format mobile jaisa: "cricace:<id>". */
(function(){
"use strict";
var BASE="https://firestore.googleapis.com/v1/projects/cricace-app/databases/cricace/documents/matches/";
function isCricAceId(id){return /^cricace:/i.test(String(id||""));}
function extractId(link){
  var s=String(link||"");
  if(!/cricace\.live/i.test(s))return "";
  var m=s.match(/[?&]id=([A-Za-z0-9_-]{6,})/);
  return m?("cricace:"+m[1]):"";
}
function u(v){
  if(!v||typeof v!=="object")return null;
  if("stringValue" in v)return v.stringValue;
  if("integerValue" in v)return parseInt(v.integerValue,10);
  if("doubleValue" in v)return v.doubleValue;
  if("booleanValue" in v)return v.booleanValue;
  if("timestampValue" in v)return v.timestampValue;
  if(v.mapValue){var f=(v.mapValue&&v.mapValue.fields)||{},o={};
    Object.keys(f).forEach(function(k){o[k]=u(f[k]);});return o;}
  if(v.arrayValue){return ((v.arrayValue&&v.arrayValue.values)||[]).map(u);}
  return null;
}
function fields(doc){var f=(doc&&doc.fields)||{},o={};
  Object.keys(f).forEach(function(k){o[k]=u(f[k]);});return o;}
function num(v){var n=Number(v);return isFinite(n)?Math.trunc(n):0;}
function str(v){return v==null?"":String(v);}
function map(v){return (v&&typeof v==="object"&&!Array.isArray(v))?v:{};}
function oversStr(balls){return Math.floor(balls/6)+"."+(balls%6);}
function thisOver(ballLog,innings,overIndex){
  var docs=(ballLog&&ballLog.documents)||[],chips=[];
  docs.forEach(function(d){
    var m=fields(d);
    if(num(m.inningsNumber)!==innings||num(m.over)!==overIndex)return;
    var runs=num(m.runs),ex=map(m.extras),
        exType=str(ex.type).toLowerCase(),exRuns=num(ex.runs);
    if(m.wicket!=null)chips.push("W");
    else if(exType.indexOf("wide")>=0)chips.push("WD");
    else if(exType.indexOf("no")>=0)chips.push("NB");
    else if(exType.indexOf("leg")>=0)chips.push((runs+exRuns)+"LB");
    else if(exType.indexOf("bye")>=0)chips.push((runs+exRuns)+"B");
    else chips.push(String(runs));
  });
  return chips;
}
function parseDoc(doc,ballLog,id){
  var root=fields(doc);
  var teamA=map(root.teamA),teamB=map(root.teamB);
  var inningsMap=map(root.innings);
  var cur=num(root.currentInnings)>0?num(root.currentInnings):1;
  var inn=map(inningsMap[String(cur)]);
  if(!Object.keys(inn).length)return null;
  var battingId=str(inn.battingTeamId);
  var battingTeam=battingId===str(teamB.id)?str(teamB.name):str(teamA.name);
  var bowlingTeam=battingTeam===str(teamA.name)?str(teamB.name):str(teamA.name);
  var batterStats=map(inn.batterStats);
  function batsman(pid,striker){
    var b=map(batterStats[pid]);if(!Object.keys(b).length)return null;
    return {name:str(b.name),runs:num(b.runs),balls:num(b.balls),
      striker:!!striker,fours:num(b.fours),sixes:num(b.sixes),
      isOut:b.isOut===true,out:b.isOut===true,
      dismissal:str(b.dismissal),playerId:str(pid)};
  }
  var batsmen=[batsman(str(inn.currentBatterId),true),
               batsman(str(inn.nonStrikerId),false)].filter(Boolean);
  var bowlerStats=map(inn.bowlerStats);
  var bw=map(bowlerStats[str(inn.currentBowlerId)]);
  var bowlerBalls=num(bw.overs)*6+num(bw.balls);
  var bowler=Object.keys(bw).length?{name:str(bw.name),
    wickets:num(bw.wickets),runs:num(bw.runs),balls:bowlerBalls,
    overs:oversStr(bowlerBalls),maidens:num(bw.maidens),
    playerId:str(inn.currentBowlerId)}:null;
  var inn1=map(inningsMap["1"]);
  var target=cur>=2?num(inn1.runs)+1:0;
  var battingCard=Object.keys(batterStats).map(function(pid){
      var b=map(batterStats[pid]);
      return {name:str(b.name),runs:num(b.runs),balls:num(b.balls),
        fours:num(b.fours),sixes:num(b.sixes),
        dismissal:str(b.dismissal),
        status:b.isOut===true?"OUT":"NOT_OUT",
        isOut:b.isOut===true,out:b.isOut===true,playerId:str(pid),
        _pos:num(b.battingPosition),
        striker:pid===str(inn.currentBatterId)};
    }).sort(function(a,b){return a._pos-b._pos;});
  var bowlingCard=Object.keys(bowlerStats).map(function(pid){
      var b=map(bowlerStats[pid]),bb=num(b.overs)*6+num(b.balls);
      return {name:str(b.name),balls:bb,overs:oversStr(bb),
        maidens:num(b.maidens),runs:num(b.runs),
        wickets:num(b.wickets),playerId:str(pid)};
    });
  var balls=num(inn.overs)*6+num(inn.balls);
  var maxOvers=num(root.overs)>0?num(root.overs):10;
  var status=str(root.status),result=str(root.result);
  var done=/complete|finished|result/i.test(status);
  return {
    loaded:true,source:"cricace",matchId:"cricace:"+id,
    team1:str(teamA.name),team2:str(teamB.name),
    battingTeam:battingTeam,bowlingTeam:bowlingTeam,
    score:num(inn.runs),wickets:num(inn.wickets),
    balls:balls,overs:oversStr(balls),
    innings:cur,target:target,maxOvers:maxOvers,totalOvers:maxOvers,
    ballsLeft:Math.max(0,maxOvers*6-balls),
    batsmen:batsmen,bowler:bowler,
    battingCard:battingCard,bowlingCard:bowlingCard,
    thisOver:thisOver(ballLog,cur,num(inn.currentOverIndex)),
    matchTitle:str(teamA.name)+" vs "+str(teamB.name),
    extras:num(map(inn.extras).total),
    resultText:done?result:"",
    needLine:(cur>=2&&target>0&&!done)?
      ("Need "+Math.max(0,target-num(inn.runs))+" Runs In "+
       Math.max(0,maxOvers*6-balls)+" Balls"):"",
    inn1Team:cur>=2?bowlingTeam:"",
    inn1Score:cur>=2?num(inn1.runs):0,
    inn1Wickets:cur>=2?num(inn1.wickets):0,
    inn1Balls:cur>=2?num(inn1.overs)*6+num(inn1.balls):0
  };
}
async function fetchScore(matchId){
  var id=String(matchId||"").replace(/^cricace:/i,"");
  if(!id)throw new Error("cricace-id-missing");
  var mask="status,result,currentInnings,overs,teamA,teamB,innings"
    .split(",").map(function(f){return "mask.fieldPaths="+f;}).join("&");
  var rs=await Promise.all([
    fetch(BASE+encodeURIComponent(id)+"?"+mask,{cache:"no-store"}),
    fetch(BASE+encodeURIComponent(id)+
      "/ballLog?pageSize=300&orderBy=timestamp",{cache:"no-store"})
      .catch(function(){return null;})
  ]);
  if(!rs[0]||!rs[0].ok)throw new Error("cricace "+(rs[0]&&rs[0].status));
  var doc=await rs[0].json();
  var balls=null;
  if(rs[1]&&rs[1].ok)balls=await rs[1].json().catch(function(){return null;});
  var s=parseDoc(doc,balls,id);
  if(!s)throw new Error("cricace-parse");
  return s;
}
window.SCCricAce={isCricAceId:isCricAceId,extractId:extractId,
  fetchScore:fetchScore,parseDoc:parseDoc};
})();
