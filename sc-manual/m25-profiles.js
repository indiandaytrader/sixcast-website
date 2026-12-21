'use strict';
// Profiles for the 25 animated themes. Receives the normal score snapshot. No network, timer or new commands.
window.SCMotionProfiles = (() => {
  let state;
  const norm = n => String(n || '').replace(/\s*\((c|wk)\)/ig,'').trim().replace(/\s+/g,' ').toLowerCase();
  const pid = r => {const v=String(r?.playerId || r?.player_id || r?.batsmanId || r?.bowlerId || '').trim(); return v==='0'?'':v};
  const key = r => pid(r) || norm(r?.name);
  const numeric = x => x!==null && x!==undefined && typeof x!=='boolean' && String(x).trim()!=='' && Number.isFinite(+x) && +x>=0;
  function career(s,r,bowling) {
    const id=pid(r), name=norm(r.name);
    const src = [r.career, r.careerStats, id && s.careerById?.[id], id && s.nextStats?.[id]]
      .filter(v=>v && typeof v==='object' && !Array.isArray(v) && !v.estimated && !v.isEstimated &&
        !(id && pid(v) && id!==pid(v)) && !(v.name && norm(v.name)!==name));
    const get = (...keys) => {
      for(const obj of src){
        for (const block of [obj[bowling?'bowling':'batting'],obj]){
          if(!block || block.estimated || block.isEstimated)continue;
          for (const k of keys) {
            let v=block[k];
            if(typeof v!=='number' && typeof v!=='string') continue;
            v=String(v).trim();
            const valid=['best','bestBowling','best_bowling','bbi'].includes(k)?/^\d{1,3}[-\/]\d{1,4}$/:['hs','highestScore','highest_score'].includes(k)?/^\d+\*?$/:/^\d+(?:\.\d+)?$/;
            if(valid.test(v))return v;
          }
        }
      }
    };
    const rows=bowling?[['Wkts',get('wickets','wkts')],['Econ',get('econ','economy','economy_rate')],['Best',get('best','bestBowling','best_bowling','bbi')]]:
       [['Runs',get('runs')],['Avg',get('avg','batting_average','battingAverage')],['HS',get('hs','highestScore','highest_score')],['SR',get('sr','strike_rate','strikeRate')]];
    const matches=get('matches','mat','match');
    const stats=rows.filter(a=>a[1]!=null).slice(0,4);
    return matches!=null && stats.length ? {matches,stats}:null;
  }
  function update(s,d,match){
    if(!d || !s || s.loaded===false){state=null;return}
    const ctx=JSON.stringify([String(match), d.inn,d.battingTeam,d.opponent]);
    if(state?.ctx!==ctx)state={ctx,seen:new Set(),current:'',lastOver:new Map(),start:null};
    const h=state,b=d.bowler,bk=key(b);
    const rows=d.innings?.[d.inn]?.bowling||[];
    // Some feeds switch bowlers on the sixth ball. Read the old final row only if unambiguous.
    if(h.start && h.current!==bk){
      const old=rows.filter(r=>key(r)===h.current);
      const end=old.length===1?old[0]:undefined, a=h.start;
      if(end && end.balls===a.balls+6 && end.runs>=a.runs && end.wickets>=a.wickets){
         h.lastOver.set(h.current,(end.wickets-a.wickets)+'-'+(end.runs-a.runs));
      }else if((end && end.balls!==a.balls)||(!end && h.lastCount!==a.balls))h.lastOver.delete(h.current);
    }
    d.m25={};
    for (const k of ['striker','partner']){
      const r=d[k]; if(!r?.name) continue;
      if (r.isNew===true||r.newBat===true||r.isNewBatter===true||r.runs===0 && r.balls===0){
        d.m25[k]={title:'New Batter',career:career(s,r,false)};
      }
    }
    if(b?.name && bk){
      if(h.current!==bk){
        const returned=h.seen.has(bk);
        h.current=bk;
        h.role=returned?'Returning Bowler':'';
        h.start=null;
      }
      if(b.returning===true||b.isReturning===true||b.returnBowler===true||+b.spellNumber>1||s.returnBowler===true)h.role='Returning Bowler';
      if(h.role!=='Returning Bowler'){
        h.role=b.isNew===true||b.newBowler===true||s.newBowler===true||b.balls===0&&b.runs===0&&b.wickets===0?'New Bowler':'';
      }
      // Only compute the previous over from both boundary snapshots of this bowler.
      if([b.balls,b.runs,b.wickets].every(numeric)){
        const a=h.start;
        h.lastCount=b.balls;
        if(a && b.balls===a.balls+6 && b.runs>=a.runs && b.wickets>=a.wickets){
          h.lastOver.set(bk,(b.wickets-a.wickets)+'-'+(b.runs-a.runs));
          h.start=null;
        }
        if(a && b.balls>a.balls+6)h.lastOver.delete(bk);
        if(b.balls%6===0 && (!h.start || h.start.balls!==b.balls))h.start={...b};
      }
      if(h.role){
        const last=b.lastOverFigures;
        d.m25.bowler={title:h.role,career:h.role==='New Bowler'?career(s,b,true):null,
          last:h.role==='Returning Bowler'?(numeric(last?.wickets)&&numeric(last?.runs)?last.wickets+'-'+last.runs:h.lastOver.get(bk)):null};
      }
      h.seen.add(bk);
    }
    for(const row of d.innings?.[d.inn]?.bowling||[])if(row.balls>0&&key(row))h.seen.add(key(row));
  }
  function profile(k,d){
    if(!['striker','partner','bowler'].includes(k))return null;
    const v=d.m25?.[k],r=d[k]; if(!v||!r)return null;
    if(v.career)return {title:v.title,tag:'Career',name:r.name,value:v.career.matches+' Mat',rows:v.career.stats};
    const b=k==='bowler',ret=v.title==='Returning Bowler';
    const rows=b?[['Overs',Math.floor(r.balls/6)+'.'+r.balls%6],['Econ',r.balls>0?(r.runs*6/r.balls).toFixed(2):null],
          ...(ret&&v.last?[['Last Ov',v.last]]:[['Dots',r.dots]])]:
        [['Balls',r.balls],['Fours',r.fours],['Sixes',r.sixes],['SR',r.balls>0?(r.runs*100/r.balls).toFixed(2):null]];
    return {title:v.title,tag:'This Match',name:r.name,value:b?r.wickets+'-'+r.runs:r.runs+'*',rows:rows.filter(x=>x[1]!=null)};
  }
  return {update,profile,reset:()=>{state=null}};
})();
