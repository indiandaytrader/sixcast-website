'use strict';
// Shared by Mini v5, Studio and Live. All values come from the existing score response.
window.SCPlus=(()=>{
const clean=v=>typeof v==='string'&&!/^(?:n\/a|not available|data not available|undefined|null|[-–—])$/i.test(v.trim())?v.trim().replace(/\s+/g,' '):''
const name=v=>clean(typeof v==='string'?v:v?.name||v?.playerName||v?.player||v?.batsmanName)
const norm=v=>name(v).replace(/\s*\((?:c|wk)\)\s*/ig,' ').trim().toLowerCase()
const num=v=>/^[0-9]+$/.test(String(v??'').trim())&&Number.isSafeInteger(+v)?+v:null
const list=v=>Array.isArray(v)?v:[]
const one=(xs,fn)=>{const matches=xs.filter(fn);return matches.length===1?matches[0]:null}
const dismissed=r=>!!r&&(r.out===true||r.isOut===true||r.status==='OUT'||!!clean(r.dismissal||r.howOut)&&!/^(not[ _]out|yet[ _]to[ _]bat|retired hurt)$/i.test(clean(r.dismissal||r.howOut)))
function wicket(s,d,prev){
 const w=num(s.wickets)
 if(!w||s.loaded===false)return
 const inn=d.innings[d.inn]||{},bat=inn.batting||[],falls=inn.falls||[]
 const explicit=s.lastDismissed||s.lastOut||s.lastWicket
 const f=one(falls,r=>num(r.wicketNo??r.wicketNumber)===w)||(!falls.some(r=>r.wicketNo!=null||r.wicketNumber!=null)&&falls.length===w?falls[w-1]:null)
 const ex=explicit&&(!explicit.wicketNo||num(explicit.wicketNo)===w)?explicit:null
 const score=num(f?.score??f?.teamScore??ex?.fallScore??ex?.teamScore)
 if(score==null||num(s.score)!=null&&score>num(s.score))return
 const out=bat.filter(dismissed)
 const id=f?.batsmanId??f?.playerId??ex?.playerId
 const label=name(f?.batsman)||name(f?.batter)||name(f)||name(ex)||name(ex?.batsman)
 const atFall=String(s.overs)===String(f?.over)&&score===num(s.score)&&/W$/i.test(String(list(s.thisOver).at(-1)))
 let p=id!=null?one(out,r=>String(r.playerId)===String(id)):label?one(out,r=>norm(r)===norm(label)):null
 if(!p&&!label&&id==null){
   p=one(out,r=>num(r.wicketNo)===w||f?.over!=null&&String(r.outOver)===String(f.over))
   if(!p&&w===1&&out.length===1)p=out[0]
   if(!p&&atFall&&out.length===w)p=one(out,r=>list(s.batsmen).some(v=>norm(v)===norm(r)&&num(r.runs)===num(v.runs)&&num(r.balls)===num(v.balls)))
   if(!p&&d.out?.confirmed)p=d.out
   if(!p&&prev?.recent?.fall===score+'/'+w&&prev.inn===d.inn&&d.battingTeam===prev.battingTeam&&prev._mid===s.matchId)p=one(out,r=>norm(r)===norm(prev.recent.name))
 }
 if(p&&label&&norm(p)!==norm(label))return
 const z=typeof ex==='object'?ex:null
 if(z&&name(z)&&p&&norm(z)!==norm(p))return
 const r={...z,...p}
 if(!name(r)||num(r.runs)==null||num(r.balls)==null)return
 let how=clean(r.dismissal)||clean(r.howOut)||clean(f?.dismissal)||clean(f?.howOut)||clean(r.status)
 if(!how||/^(out|not[ _]out|retired hurt|yet[ _]to[ _]bat)$/i.test(how))return
 const bow=name(r.bowler||r.bowlerName||f?.bowler),field=name(r.fielder||r.fielderName||f?.fielder)
 if(field&&!how.toLowerCase().includes(field.toLowerCase()))how+=' '+field
 if(bow&&!/run out/i.test(how)&&!how.toLowerCase().includes(bow.toLowerCase()))how+=' b '+bow
 return {name:name(r),runs:num(r.runs),balls:num(r.balls),how,fall:score+'/'+w}
}
function ball(v){
 const raw=typeof v==='object'&&v?v:{}
 const extra=clean(raw.extra_type_code||raw.extraType).toUpperCase()
 let t=String(raw.label??raw.value??raw.chip??raw.result??(raw.is_out?'W':extra||raw.runs||raw.run||((raw.runs??raw.run)===0?'0':v))).toUpperCase().trim().replace(/\s/g,'').replace(/^WIDE$/,'WD').replace(/^NOBALL$/,'NB').replace(/^WICKET$/,'W')
 if(t==='•'||t==='DOT')t='0'
 let total=num(raw.totalRuns??raw.deliveryRuns??raw.total)
 if(total==null&&raw.run!=null&&num(raw.run)!=null)total=num(raw.run)+(num(raw.extra_run)??0)+Number(/^(WD|NB)$/.test(extra))
 if(total==null&&num(raw.runs)!=null&&raw.label!=null&&(!['NB','WD'].includes(t)||num(raw.runs)>0))total=num(raw.runs)
 if(/^\d+$/.test(t))return {label:t,total:total??num(t)}
 if(/^\d*W$/.test(t))return {label:t,total:total??Number(t.slice(0,-1))}
 let m=t.match(/^(WD|NB|LB|B)(\+?)(\d*)$/)||t.replace(/^(\d+)(WD|NB|LB|B)$/,'$2$1').match(/^(WD|NB|LB|B)(\+?)(\d*)$/)
 if(!m)return null
 return {label:t,total:total??(m[3]?Number(m[3])+Number(!!m[2]&&/^(WD|NB)$/.test(m[1])):1)}
}
function over(s,d,prev){
 const cells=list(s.thisOver).map(ball),bowler=name(s.bowler)||name(d.bowler)
 if(!bowler||!cells.length||cells.some(c=>!c||c.total==null))return
 const same=prev&&prev._mid===s.matchId&&prev.inn===d.inn&&prev.battingTeam===d.battingTeam
 const legal=num(s.balls),score=num(s.score)
 const group=legal==null?null:Math.floor(Math.max(0,legal-Number(!cells.every(c=>/WD|NB/.test(c.label))))/6)
 const base=group===0?0:group!=null&&same?(prev._group===group?prev._base:prev._legal===group*6?prev._score:null):null
 d._group=group;d._base=base;d._legal=legal;d._score=score
 const sum=cells.reduce((a,c)=>a+c.total,0)
 const total=num(s.thisOverRuns??s.thisOverTotal??s.currentOver?.totalRuns)??(base!=null&&score!=null&&score-base>=sum&&cells.some(c=>c.label==='WD'||c.label==='NB')?score-base:sum)
 return {bowler,balls:cells.map(c=>c.label),total}
}
const special=k=>k==='recent'||k==='overnow'
const old={...SCData}
SCData.build=(s,p)=>{
 const d=old.build(s,p)
 if(!d)return d
 d._mid=s.matchId
 d.recent=wicket(s,d,p);d.overnow=over(s,d,p)
 return d
}
for(const key of ['valid','ready'])SCData[key]=(k,d,...a)=>special(k)?!!d?.[k]:old[key](k,d,...a)
// Layout only the additional content, inside the selected pack's own plate.
function data(k,d){
 const a=d[k]
 if(k==='recent')return ['Last Wicket',d.battingTeam,a.name,a.runs+' ('+a.balls+')',[a.how,'Fall of Wicket  '+a.fall]]
 return ['This Over',a.bowler,a.balls.join('  '),a.total+(a.total===1?' Run':' Runs'),[a.bowler]]
}
function boxes(c,d,x,y,w,h,fg,font){
 const chips=d.overnow.balls
 const slots=Math.max(chips.length,6+chips.filter(t=>/WD|NB/.test(t)).length)
 let cols=slots
 const max=Math.max(6,Math.floor(w/48))
 if(cols>max)cols=Math.ceil(cols/Math.ceil(cols/max))
 const rows=Math.ceil(slots/cols),cw=w/cols,rh=h/rows
 const bw=Math.min(cw*.91,rh*1.55),bh=Math.min(rh*.87,bw*.98)
 c.save();c.strokeStyle=fg;c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=Math.min(2,Math.max(.6,bh*.045))
 c.font=Math.min(43,bh*.70)+'px "'+font+'"'
 for(let i=0;i<slots;i++){
  const cx=x+cw*(i%cols+.5),cy=y+rh*(Math.floor(i/cols)+.5)
  c.beginPath()
  if(c.roundRect)c.roundRect(cx-bw/2,cy-bh/2,bw,bh,Math.min(7,bh*.15))
  else c.rect(cx-bw/2,cy-bh/2,bw,bh)
  if(i>=chips.length){c.save();c.globalAlpha*=.31;c.stroke();c.restore();continue}
  c.stroke()
  c.fillText(chips[i],cx,cy+bh*.026,bw*.89)
 }
 c.restore()
}
// The existing worker forwards card/cardAt. The snapshot keeps the last action's
// original timestamp so changing a switch never replays or hides an active card.
function read(d,mid){
 const [tag,m,bits,key,when]=String(d?.card||'').split(':')
 const at=Number(d?.cardAt)||0
 if(tag==='sc4'&&m===String(mid)&&/^[0-7]$/.test(bits)&&/^\w+$/.test(key)&&num(when)!=null&&+when<=at)return {at,bits:+bits,key,when:+when}
 if(tag==='manual1'&&bits===String(mid))return {at,bits:0,key:m,when:at}
 return {at,bits:0,key:tag==='hide'?'hide':'idle',when:tag==='hide'?at:0}
}
function transport(){
 let match,local
 function reset(){match=null;local=null;paint(0)}
 function paint(bits){
  for(const b of document.querySelectorAll('button[data-switch]')){
   const hold=b.dataset.switch==='hold',auto=b.dataset.switch==='auto',on=auto?!(bits&4):!!(bits&(hold?1:2))
   b.textContent=auto?on?'Auto Player Cards ON':'Auto Player Cards OFF':hold?on?'Hold On':'Hold Off · Auto Hide':on?'Show Strip':'Hide Strip'
   b.title=auto?'Automatic New Batsman / Out / Bowler Cards':hold?on?'Hold On • Click for Auto Hide':'Auto Hide • Click to Hold':on?'Strip Hidden • Click to Show':'Strip Visible • Click to Hide'
   b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',b.title);b.classList.toggle('gold',on)
  }
 }
 function sync(d,mid){
  let v=read(d,mid)
  if(match!==mid||!local||v.at>=local.at){match=mid;local=v;paint(v.bits)}
  return local
 }
 function make(k,d,mid,now){
  const old=sync(d,mid),at=Math.max(now,old.at+1),bit=k==='hold'?1:k==='strip'?2:k==='auto'?4:0
  const bits=old.bits^bit, key=bit?old.key:k, when=bit?old.when:at
  return {card:bit||bits?'sc4:'+mid+':'+bits+':'+key+':'+when:k==='hide'?'hide':'manual1:'+k+':'+mid,cardAt:at}
 }
 return {make,sync,reset}
}
return {read,special,data,boxes,transport}
})()
