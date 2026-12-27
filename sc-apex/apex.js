'use strict';
window.SCApex=(()=>{
const keys=["apex-regent","apex-icebreaker","apex-pixel-rush","apex-marina","apex-blue-willow","apex-redline","apex-malachite","apex-eclipse","apex-copper-club","apex-solar-flare"]
const ids=Object.fromEntries(keys.map(x=>['obs-'+x,x]))
const root=new URL('.',document.currentScript.src)
const brand=new Image()
let assets
function ready(){
 if(!assets){
 brand.src=new URL('logo.png',root)
 assets=Promise.all([brand.decode(),...['BarlowCondensed','Inter'].map(async(n,i)=>{
 const f=new FontFace(i?'ApexInter':'ApexBarlow','url("'+new URL(n+'_700Bold.ttf',root)+'")')
 document.fonts.add(await f.load())
 })]).catch(e=>{assets=null;throw e})
 }
 return assets
}
let now={},prior={},age=1
 const ok=v=>Number.isFinite(v)||typeof v==='string'&&v.trim()&&!/^(undefined|null|NaN|N\/A|not available|data not available|[--])$/i.test(v.trim())
 const num=v=>ok(v)&&Number.isFinite(+v)&&+v>=0?+v:null
 const fmt=(...a)=>{
  if(!a.every(ok))return ''
  if(a.length===2&&Number(a[0])===1)a[1]=({Runs:'Run',Balls:'Ball',Overs:'Over',Sixes:'Six',Fours:'Four',Maidens:'Maiden',Dots:'Dot',Boundaries:'Boundary','Balls Left':'Ball Left'})[a[1]]||a[1]
  return a.join(' ')
 }
 const joinStat=(a,b,mid='/')=>ok(a)&&ok(b)?a+mid+b:''
 const asOvers=b=>Number.isInteger(b)&&b>=0?Math.floor(b/6)+'.'+b%6:''
 const rate=(a,b,n=6)=>num(a)!=null&&num(b)>0?(n*a/b).toFixed(2):''
 const overBalls=o=>/^\d+(\.([0-5]))?$/.test(String(o))?Math.floor(+o)*6+Math.round((+o%1)*10):null
 const up=v=>ok(v)?String(v).trim().replace(/\s+/g,' ').toUpperCase():''
 const clipName=(v,max)=>{let s=up(v);if(!s)return ''
  let p=s.replace(/\s*\(C\)$/,'').split(' ')
  return s.length>max&&p.length>1?p[0][0]+'. '+p.at(-1):s}
 function matchRows(s){
  if(!s||![1,2,3,4].includes(+s.innings))return s
  const list=Array.isArray(s.inningsList)?s.inningsList:[]
  if(list.some(x=>Number(x?.innings)===Number(s.innings)))return s
  return {...s,inningsList:[...list,{innings:s.innings}]}
 }
 function pages(id,k,d){
   if(k==='points')return Math.max(1,Math.min(10,(d.clubT10?.points||[]).length))
   if(k==='bestbat'||k==='topscorer')return Math.max(1,(d.clubT10?.batting||[]).length)
   if(k==='bestbowl')return Math.max(1,(d.clubT10?.bowling||[]).length)
   if(k==='mvp')return Math.max(1,(d.clubT10?.fielding||[]).length)
   if(k==='ticker')return 6
   if(k==='summary')return 1+Object.keys(d.innings||{}).length
   if(k==='preview')return 2
   return 1
 }
 function content(k,d,page){
  if(SCPlus.special(k)){let row=SCPlus.data(k,d);if(k==='overnow')row[1]=d.opponent;return row}
  let a=d.stand||{},b=d.bowler||{},p=d.potm||{},r=d[k]||{}
  const figures=v=>joinStat(v.wickets,v.runs,'-'),vs=[d.teamA,d.teamB].filter(ok).join('   v   ')
  const info=(...a)=>a.filter(ok).join('   \u2022   ')
  if(k==='preview')return page?['Match Details',d.tournament,d.ground,null,[info(d.date,d.time)]]:['Match Preview',d.tournament||d.stage,d.teamA,d.teamB,[info(d.ground,d.date,d.time)||d.stage||d.tournament],'VS']
  if(k==='striker'||k==='partner'||k==='newbat')return [k==='newbat'?'New Batsman':k==='striker'?'Striker':'Non-Striker',r.team||d.battingTeam,r.name,fmt(r.runs,'Runs'),(k==='newbat'&&r.career)?[fmt(r.career.matches,'Matches'),fmt(r.career.runs,'Career Runs'),fmt(r.career.wickets,'Wickets')]:[fmt(r.balls,'Balls'),fmt(r.fours,'Fours'),fmt(r.sixes,'Sixes'),fmt('SR',rate(r.runs,r.balls,100))]]
  if(k==='retbowl')return ['Returning Bowler',r.team||d.opponent,r.name,figures(r),[fmt(asOvers(r.balls),'Overs'),fmt(r.maidens,'Maidens'),fmt('Econ',r.economy??rate(r.runs,r.balls)),fmt(r.dots,'Dots'),r.prevOver?'Last Over '+r.prevOver:''].filter(Boolean).slice(0,4)]
  if(k==='bowler'||k==='last'||k==='newbowl')return [k==='newbowl'?'New Bowler':k==='bowler'?'Current Bowler':'Previous Bowler',r.team||d.opponent,r.name,figures(r),(k==='newbowl'&&r.career)?[fmt(r.career.matches,'Matches'),fmt(r.career.innings,'Innings'),fmt(r.career.wickets,'Career Wkts'),fmt(r.career.best,'Best'),fmt(r.career.bowlAverage,'Avg'),fmt(r.career.economy,'Econ')].filter(Boolean).slice(0,4):[fmt(asOvers(r.balls),'Overs'),fmt(r.maidens,'Maidens'),fmt('Econ',r.economy??rate(r.runs,r.balls)),fmt(r.dots,'Dots')]]
  if(k==='out')return ['Batsman Out',d.battingTeam,d.out?.name,fmt(d.out?.runs,'Runs'),[fmt(d.out?.balls,'Balls'),fmt(d.out?.fours,'Fours'),fmt(d.out?.sixes,'Sixes'),fmt('SR',rate(d.out?.runs,d.out?.balls,100)),d.out?.how||(d.out?.status==='OUT'?'':d.out?.status),fmt('Fall',d.out?.fall)].filter(Boolean).slice(0,4)]
  if(k==='stand')return ['Current Partnership',d.battingTeam,fmt(a.a,a.aRuns),fmt(a.b,a.bRuns),[fmt(a.runs,'Runs'),fmt(a.balls,'Balls')],'+']
  if(k==='need')return ['Runs Needed',fmt('Target',d.target),d.battingTeam,fmt(d.need,'Runs'),[fmt(d.remaining,'Balls Left'),fmt('Required Rate',rate(d.need,d.remaining))]]
  if(k==='duck')return ['DUCK',d.battingTeam,d.out.name,'0',[fmt(d.out.balls,'Balls'),d.out.status==='OUT'?'':d.out.status]]
  if(k==='summary'){
   let rows=Object.values(d.innings||{}),v=rows[page-1]
   if(v)return ['Match Summary',v.title,v.team,v.score,[fmt(v.overs,'Overs'),fmt('Extras',v.extras),fmt('CRR',v.crr)]]
   return ['Match Summary',d.tournament,d.result,null,[rows.filter(v=>v.score&&v.score!=='0/0').slice(0,2).map(v=>fmt(v.team,v.score)).filter(Boolean).join('   \u2022   ')||vs]]
  }
  if(k==='points'){let r=(d.clubT10?.points||[])[page]||{};return ['Points Table',d.clubT10?.tournament||d.tournament,r.team,fmt(r.points,'Pts'),[fmt('M',r.played),fmt('W',r.won),fmt('L',r.lost),fmt('NRR',r.nrr)]]}
  if(k==='bestbat'||k==='topscorer'){let r=(d.clubT10?.batting||[])[page]||{};return [k==='bestbat'?'Best Batsman':'Top Scorer',r.team,r.name,fmt(r.runs,'Runs'),[fmt('Inn',r.matches),d.clubT10?.tournament||d.tournament]]}
  if(k==='bestbowl'){let r=(d.clubT10?.bowling||[])[page]||{};return ['Best Bowler',r.team,r.name,fmt(r.wickets,'Wkts'),[fmt('Inn',r.matches),d.clubT10?.tournament||d.tournament]]}
  if(k==='mvp'){let r=(d.clubT10?.fielding||[])[page]||{};return ['MVP / Best Fielder',r.team,r.name,fmt(r.total??r.catches,'Dismissals'),[fmt('Inn',r.matches),d.clubT10?.tournament||d.tournament]]}
  if(k==='potm')return ['Player Of The Match',p.team,p.name,p.stat,[p.detail||d.tournament||vs]]
  if(k==='ticker')return [['Toss',d.toss],['Tournament',info(d.tournament,d.ground)],['Partnership',info(fmt(a.a,a.aRuns),fmt(a.b,a.bRuns),fmt(a.runs,'Runs'))],['Boundaries',info(d.battingTeam,fmt(d.fours+d.sixes,'Boundaries'))],['Fours & Sixes',info(d.battingTeam,fmt(d.fours,'Fours'),fmt(d.sixes,'Sixes'))],['Bowler Analysis',info(b.name,figures(b),fmt(asOvers(b.balls),'Overs'))]][page]
 }

const tau=Math.PI*2, e=Math.exp, sin=Math.sin, cos=Math.cos, W='#ffffff',N='#091429', clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),fast=x=>1-(1-clamp(x))**4;
function g(x,y,u,v,...s){let k=C.createLinearGradient(x,y,u,v);s.forEach((a,i)=>k.addColorStop(i/(s.length-1),a));return k}
function v(...s){return g(0,28,0,150,...s)}
function H(x,w,...s){return g(x,0,x+w,0,...s)}
function save(f){C.save();f();C.restore()}
function fill(p,b,l,w=1){if(b){C.fillStyle=b;C.fill(p)}if(l){C.lineWidth=w;C.strokeStyle=l;C.stroke(p)}return p}
function box(x,y,w,h,r,b,l,d){let p=new Path2D();p.roundRect(x,y,w,h,r);return fill(p,b,l,d)}
function P(a,b,l,w){let p=new Path2D('M'+a.join(' ')+'Z');return fill(p,b,l,w)}
function poly(a,b,l,w){return fill(new Path2D(a),b,l,w)}
function ov(x,y,r,h,b,l,w){let p=new Path2D();p.ellipse(x,y,r,h,0,0,tau);return fill(p,b,l,w)}
function clip(p,f){save(()=>{C.clip(p);f()})}
function line(x,y,u,v,c,w=1){let p=new Path2D();p.moveTo(x,y);p.lineTo(u,v);fill(p,null,c,w)}
function slash(x,col='#ffffff55',ang=0){line(x+ang,46,x-ang,133,g(0,46,0,133,'#ffffff00',col,col,'#ffffff00'),1.8)}
function tx(s,x,y,z,col=W,m=500,al='center',font='B',it=0){
 save(()=>{if(!ok(s)||m<=0)return;s=String(s).trim().slice(0,160);C.font=z+'px '+(font==='B'?'ApexBarlow':'ApexInter');if(s.length>9&&C.measureText(s).width>m*1.5){let v=Array.from(s);while(v.length>3&&C.measureText(v.join('')+'\u2026').width>m*1.29)v.pop();s=v.join('')+'\u2026'}C.textAlign=al;C.textBaseline='alphabetic';let metrics=C.measureText(s);let a=Math.min(1,m/metrics.width);C.translate(x,y);C.transform(a,0,-it,1,0,0);C.fillStyle=col;C.fillText(s,0,Math.round(z*(font=='B'?.342:.352)))})
}
function light(x,y,r,col='#ffe795',strength=1){
 save(()=>{C.globalAlpha*=clamp(strength);C.translate(x,y);C.scale(1,.38);let p=C.createRadialGradient(0,0,0,0,0,r);[W,col+'88',col+'22',col+'00'].forEach((a,i)=>p.addColorStop([0,.11,.35,1][i],a));ov(0,0,r,r,p);ov(0,0,r*1.25,1.9,H(-r,r*2,col+'00',W,col+'00'));C.rotate(1.57);ov(0,0,r*.8,1.35,H(-r,r*2,col+'00',W,col+'00'))})
}
function mark(x,w=156,y=90){
 save(()=>{C.shadowColor='#00000070';C.shadowOffsetY=2;C.shadowBlur=4;C.drawImage(brand,x-w/2,y-w*.188,w,w*.376)})
}
function bat(x,y,c){save(()=>{C.translate(x,y);C.rotate(.6);box(-5,-5,10,20,2,c);box(-2,-14,4,10,1,c)})}
function ball(x,y,r=12){save(()=>{C.translate(x,y);C.rotate(-.55+(T>=2.65&&T<3.4?smooth((T-2.65)/.75)*Math.PI:0))
let k=C.createRadialGradient(-4,-6,0,0,0,r);['#ffe1de','#ff354c','#cd002b','#780020'].forEach((a,i)=>k.addColorStop(i/3,a));let p=ov(0,0,r,r,k,'#fff4e8',1);clip(p,()=>{for(const i of [-2,1.5])line(i,-16,i,16,'#ffe2c9',1.25)})})}
const themes=[
 ['Regent','65102d','270921','ffd782','900c32','fff2dc','f1a142'],
 ['Icebreaker','062c69','031432','75efff','0051d9','f0fcff','13bafa'],
 ['Pixel Rush','221344','100b25','d3ff46','681bcc','efeaff','a578ff'],
 ['Marina','024465','00253b','7bfff3','ca2637','fff3e4','ff836d'],
 ['Blue Willow','173992','051b52','ffdd84','2459ce','f6fcff','7bc7ff'],
 ['Redline','242534','0d0d17','ff5856','db0029','f4f3f7','ff173a'],
 ['Malachite','044638','012833','c9fff1','11644b','edfce9','e4cc7c'],
 ['Eclipse','141051','08092e','79fdff','5a2be5','e4ebff','ff69d6'],
 ['Copper Club','23272d','101217','ffceaa','853c25','ffeedd','fc8757'],
 ['Solar Flare','441779','210950','ffe36d','820bb5','fff8ea','ffa21e']
].map(([name,...p],id)=>{let [base,ink,acc,pop,paper,alt]=p.map(h=>'#'+h);return {id,name,base,ink,acc,pop,paper,alt}})
let C,T,K,sty,fastDemo=false
const navy='#0c1631', pearl='#fff7ef',mint='#73fdea',sun='#ffdc77',ice='#76f5ff',lime='#d3ff49',rose='#ff7074',copper='#ffc8a3'
const sel=i=>{K=i;sty=themes[i]}
const gradient=(...p)=>g(0,44,0,136,...p)
function pair(f,x=960){save(f);save(()=>{C.translate(2*x,0);C.scale(-1,1);f()})}
function move(x,y,f){save(()=>{C.translate(x,y);f()})}
function trapezoid(x,w,sl,fil,rim,t=44,h=92,lw=2){return P([x+sl,t,x+w+sl,t,x+w-sl,t+h,x-sl,t+h],fil,rim,lw)}
function curved(x,w,l,m,f,r,yy=44,hh=92){
 let b=x+w,mid=yy+hh/2,y=yy+hh
 return poly('M '+(x+l)+' '+yy+' H '+(b+m)+' C '+b+' '+yy+' '+b+' '+y+' '+(b-m)+' '+y+' H '+(x-l)+' C '+x+' '+y+' '+x+' '+yy+' '+(x+l)+' '+yy+' Z',f,r,2)
}
function gilt(x,w){return H(x,w,'#a65624','#ffdf85','#fffbdc','#d5883d','#ffe9a0','#ffffda','#cd762d')}
const b1=70,b2=110
function animateData(offset,fx){
 let a=fast((T-.13-offset*.00016)/.44)
 if(!a)return
 save(()=>{C.globalAlpha*=a;C.translate(0,(1-a)*16);fx()})
}
function compactName(n){const a=up(n).replace(/\s*\((?:C|WK)\)/g,'').split(' ');return a.length>1?a[0][0]+'. '+a.at(-1):a[0]}
const slotsFor=a=>Math.max(a.length,6+a.filter(s=>/WD|NB/i.test(s)).length)
function model(s){
 if(!s||s.loaded===false||!ok(s.battingTeam)||num(s.score)==null||num(s.wickets)==null)return null
 const d=SCData.build(matchRows(s));if(!d)return null
 let a=[d.striker,d.partner],b=d.bowler||{}
 let liveBat=Array.isArray(s.batsmen)?s.batsmen:[]
 const norm=v=>up(v?.name).replace(/\s*\((?:C|WK)\)/g,'').trim()
 if(!a.some(Boolean)&&liveBat.every(x=>x.striker==null)){
   a=liveBat.filter(x=>ok(x.name)&&!x.out&&!x.isOut&&x.status!=='OUT'&&!d.outs.some(y=>norm(y)===norm(x))).slice(0,2)
 }
 const last=d.recent
 if(a[0]&&!a[1]&&last&&norm(last)!==norm(a[0])&&liveBat.some(x=>norm(x)===norm(last)))a[1]={...last,justOut:true}
 const used=num(s.balls)??overBalls(s.overs),max=num(s.maxOvers??s.totalOvers)
 const cr=rate(s.score,used) || num(s.runRate),target=num(s.target)
 const chase=d.inn>=2&&d.need>0&&d.remaining>0&&!ok(d.result)&&target>0&&d.w<10
 let proj=!ok(d.result)&&d.inn===1&&d.w<10&&max>0&&used>0&&used<max*6?Math.round(+s.score*max*6/used):null
 let stats=chase?['NEED',d.need,'OFF',d.remaining]:[ok(cr)?'CRR':'',cr,ok(proj)?'PROJ':target>0?'TGT':max>0?'OVERS':'',proj??(target>0?target:max)]
 const [l,r,m,n]=stats
 let chips=d.overnow?.balls||[]
 if(!chips.length&&Array.isArray(s.thisOver))chips=s.thisOver.map(t=>up(t?.label??t?.value??t?.runs??t)).filter(Boolean)
 const view={l,r,m,n,cr,team:up(s.battingTeam),opp:ok(s.bowlingTeam)?'v  '+up(s.bowlingTeam):'',score:s.score+'/'+s.wickets,ov:ok(s.overs)?s.overs:asOvers(used),chips,aux:stats.filter(ok).join(' '),
  target:d.inn>=2&&target>0?target:d.inn,extra:d.inn>=2&&target>0?'TARGET':'INNINGS',bowler:compactName(b.name),fig:joinStat(b.wickets,b.runs,'-'),bo:asOvers(b.balls),strike:!!d.striker}
 for(let j=0;j<2;j++){
  const p=a[j]||{};view['b'+j]=compactName(p.name);view['r'+j]=num(p.runs);view['c'+j]=num(p.balls)
 }
 view.out=!!a[1]?.justOut
 return view
}
function team(x,w,a,b,it=0){
 animateData(x,()=>{tx(now.team,x,b1,34,a,w,'center','B',it);tx(now.opp||now.aux,x,b2,27.5,b,w,'center','B',it)})
}
function batting(x,w,fg,sub,ac,it=0){
 animateData(x,()=>{
 if(now.strike&&now.b0)bat(x+11,b1,ac)
 for(let j=0;j<2;j++){
  let name=now['b'+j],y=j?b2:b1
  if(!name)continue
  let out=j&&now.out
  tx(name,x+(j?15:32),y,j?31:33,fg,w-(out?156:j?127:142),'left','B',it)
  if(out)tx('OUT',x+w-111,b2,20,sub,32)
  tx(now['r'+j],x+w-57,y,j?31:32,fg,out?33:47,'right','I',it)
  if(ok(now['c'+j]))tx('('+now['c'+j]+')',x+w-3,y,30,sub,48,'right','B',it)
 }
 })
}
function bowling(x,w,a,b,it=0){animateData(x,()=>{
 if(!now.bowler)return
 ball(x+14,b1,13);tx(now.bowler,x+39,b1,33,a,w-39,'left','B',it)
 tx(now.fig,x,b2,32,a,w-75,'left','I',it);if(ok(now.bo))tx('('+now.bo+')',x+w,b2,30,b,72,'right','B',it)
})}
function rolls(str,x,y,z,col,w,font='I',it=0){
 let q=fast((T-.16)/.60)
 save(()=>{C.clip(box(x-w/2-6,y-z*.55,w+12,z*1.09,0))
 if(age<.36&&prior.score!==now.score&&ok(prior.score)){
  let a=smooth(age/.36)
  tx(prior.score,x,y-z*1.22*a,z,col,w,'center',font,it)
  tx(str,x,y+z*1.22*(1-a),z,col,w,'center',font,it)
 }else tx(str,x,y-z*(1-q),z,col,w,'center',font,it)})
}
function score(x,w,a,b,it=0,z=52,f='I'){
 rolls(now.score,x,74,z,a,w,f,it);tx(fmt(now.ov,'OV'),x,117,25.5,b,w-8,'center','I',it)
}
function target(x,w,a,b,it=0){animateData(x,()=>{
 if(ok(now.target)){tx(now.extra,x,b1,26,a,w);tx(now.target,x,b2,34,b,w,'center','I',it)}})}
function chase(x,w,a,b,it=0){animateData(x,()=>{
 for(const [y,l,n] of [[b1,now.l,now.r],[b2,now.m,now.n]])if(ok(n)){
 tx(l,x,y,26,a,w*.43,'left','B',it);tx(n,x+w,y,34,b,w*.52,'right','I',it)}
})}
function overs(x,w,fg,mark,ink,r=17,corner=20,two=false){
 animateData(x,()=>{
 tx(two&&now.aux?now.aux:'THIS OVER',x+w*.5,68,27,fg,w-10)
 const chips=now.chips,slots=slotsFor(chips)
 const rows=Math.ceil(slots/12),cols=Math.ceil(slots/rows)
 r=Math.min(r,w/(2.06*cols),19/rows)
 for(let j=0;j<slots;j++){
 const xp=x+r+j%cols*(w-2*r)/(cols-1)
 let a=fast((T-.34-.042*(j%12))/.31)
 let v=chips[j]
 if(v&&prior.chips?.[j]!==v)a*=fast(age/.26)
 save(()=>{C.translate(xp,110+(Math.floor(j/cols)-(rows-1)/2)*r*2.07);C.scale(a,a)
 const hit=/W$/.test(v)
 box(-r,-r,2*r,2*r,Math.min(corner,r),v?(hit?'#d60335':mark):fg+'0e',v?'#ffffffaa':fg+'b0',1.38)
 if(v)tx(v,0,.1,r*1.35,hit?W:ink,r*1.75,'center','I')
 })
 }
 })
}
function runs(x,w,a,b){
 animateData(x,()=>{if(ok(now.cr)){tx('CRR',x,b1,25,a,w);tx(now.cr,x,b2,31,b,w,'center','I')}})
}
function diagonal(p,x,w,c,dx=12,ang=40,thick=1){clip(p,()=>{for(let j=x-ang;j<x+w+ang;j+=dx)line(j+ang,38,j-ang,141,c,thick)})}
function diamond(x,y,w,h,c,r){let sh=P([x-w,y,x,y-h,x+w,y,x,y+h],c,r,1.5)
 P([x-w,y,x,y-h,x,y],W+'55');P([x+w,y,x,y+h,x,y],'#08103f55');return sh}
function rosette(x,y,r,n,c,turn=0){save(()=>{C.translate(x,y);C.rotate(turn)
 for(let j=0;j<n;j++){C.rotate(tau/n);ov(.58*r,0,r*.39,r*.113,null,c,1.5)}
 ov(0,0,r*.196,r*.196,c)
})}
function waves(shape,x,y,count,dx,mirror,color,amp){
 clip(shape,()=>{for(let i=0;i<count;i++){
 const a=x+dx*i,dy=amp*sin(T*.75+i*.2)
 const p=new Path2D('M '+a+' '+(y-65)+' c '+mirror*(dy+10)+' 37 '+mirror*(dy-60)+' 88 '+(-60*mirror)+' 135')
 fill(p,null,color,1.5)
 }})
}
function gleam(p,q=0,a=.16){sheen(p,((T+q)%5.8)*515-375,125,a)}
function rails(p,primary,second){
 clip(p,()=>{box(0,44,1920,3,0,primary);box(0,133,1920,3,0,second)
 line(0,49,1920,49,'#ffffff45',1)})
}
function sheen(p,x,w=116,s=.34){clip(p,()=>{save(()=>{C.translate(x,0);C.transform(1,0,-.47,1,0,0);C.globalAlpha*=s;box(-w,0,w*2,180,0,H(-w,w*2,'#fff0','#fff6','#fffd','#fff0','#fff4','#fff0'))})})}

function regent(){
 const wine='#68112e',pale='#fff5df'
 const p=box(-4,44,1928,92,0,gradient('#721638','#3a0c25','#2b0920'))
 pair(()=>{
  let a=curved(-89,478,36,76,gradient('#fffdec','#fbf1dd','#d7c8b0'),sun)
  for(let j=1;j<6;j++)curved(-130,520+j*5,34,76,null,gilt(330,122),44,92,1)
  clip(p,()=>{for(let j=0;j<23;j++){ov(0,90,36+j*3,14+j*2,null,'#8a433346',1.3)}})
  for(let j=0;j<4;j++)line(746-j*7,45,685-j*7,135,'#ffdb8842',1.4)
 })
 let med=poly('M 678 44 Q750 48 793 90 Q750 134 678 136 H1242 Q1170 132 1127 90 Q1170 48 1242 44Z',gilt(675,575))
 for(let j=0;j<5;j++)ov(960,90,239-j*7,46,gilt(695,520),'#ffe7a7',1)
 let q=ov(960,90,202,48.8,gradient('#b11544','#730828','#3e0c27'),gilt(760,400),5)
 ov(960,90,191,43,null,'#ffeea494',1.5)
 pair(()=>{diamond(775,90,20,21,gilt(753,40),pearl);light(775,90,39,sun,.65+.31*sin(T*3.1))})
 rails(p,gilt(0,1920),gilt(0,1920));gleam(med);gleam(q,0,.1)
 team(211,266,wine,'#4e303b')
 batting(451,245,W,sun,sun)
 score(960,215,W,sun,0,50)
 bowling(1219,162,W,sun)
 slash(1406,'#f8dea273')
 runs(1464,76,sun,W)
 overs(1577,231,wine,wine,W,16.6,22,true)
}
function glacier(){
 const blue='#0041bb',black='#06173a'
 const p=P([27,136,76,44,1895,44,1844,136],gradient('#fafeff','#d2f5ff','#ecf7ff'),ice,2)
 clip(p,()=>{
  const left=trapezoid(11,465,28,gradient('#1175eb','#0a3ca1','#062260'))
  for(let j=0;j<9;j++){
   let x=52+j*20
   P([x-52,139,x,45,x+115,45],j%2?'#91f8ff20':'#53fdff19')
   P([1817+j*13,43,1760+j*13,136,1806+j*19,136],j%2?'#79dfff41':'#275cff10')
  }
  for(let i=0;i<2;i++)trapezoid(40+i*19,10,25,ice)
  let r=trapezoid(1340,336,26,H(1357,300,'#052054','#072b80','#0459ca'))
  diagonal(r,1350,327,'#56ebff23',10,32)
  for(let i=0;i<3;i++)trapezoid(1660+i*8,4,25,ice)
 })
 let l=P([401,139,460,41,792,41,732,139],gradient('#35fbff','#89faff','#2acaee'),W,2.1)
 let v=trapezoid(620,135,30,H(620,158,'#020f36','#003d8f','#02132a'),ice,40,100,2)
 for(let j=0;j<3;j++)trapezoid(746+j*9,5,30,[W,blue,'#209de0'][j],null,41,98)
 for(let j=0;j<11;j++)line(451+j*13,132,455+j*13,124,blue,2)
 gleam(p,.95,.16);gleam(l,.4,.45);gleam(v,.6)
 light(454+(T*.55%1)*317,42,57,ice,.89)
 team(253,280,W,ice,.075)
 rolls(now.score,533,87,63,black,137,'I',.12)
 tx(now.ov,689,76,39,W,78,'center','I',.1);if(ok(now.ov))tx('OVERS',682,115,23,ice,76,'center','B',.1)
 batting(812,262,black,blue,blue,.07)
 slash(1108,'#253c688b',13);bowling(1141,155,black,blue,.07)
 overs(1388,234,W,ice,black,16.5,3)
 chase(1714,117,blue,black,.08)
}
function pixel(){
 const black='#100c22',violet='#4420b3'
 function step(x,w,y=44,h=92,p=12,a){
  return P([x,y+p,x+p,y+p,x+p,y,x+w-p,y,x+w-p,y+p,x+w,y+p,x+w,y+h-p,x+w-p,y+h-p,x+w-p,y+h,x+p,y+h,x+p,y+h-p,x,y+h-p],a||black,'#aa95ff',1)
 }
 step(23,341,44,92,11,gradient('#7437ef','#4114a3'))
 step(371,334)
 step(712,260,43,94,10,gradient(lime,'#a8ec25'))
 step(979,227)
 step(1213,289,44,92,10,H(1213,289,'#4b23b9','#7222e1'))
 step(1509,178)
 step(1694,203,44,92,10,gradient('#443093','#331182'))
 for(let x of [24,1865])for(let i=0;i<24;i++){
  let j=i%3,h=Math.floor(i/3)
  box(x+j*10,55+h*9,6,6,1,lime+((sin(T*3-h*.9+j)>0)?'da':'41'))
 }
 for(let j=0;j<12;j++)box(990+j*16.7,133,14,3,0,(T*3)%13>j?lime:'#815ae5')
 for(let j=0;j<5;j++){let x=721+j*8;box(x,52,5,5+6*(j%3),1,'#35155d');box(967-(x-716),126-j%3*6,5,5+6*(j%3),1,'#35155d')}
 light(716+(T*.48%1)*246,44,39,lime,.82)
 team(202,245,W,lime)
 batting(403,270,W,'#bcabff',lime)
 score(842,157,black,black,0,53)
 bowling(1013,157,W,lime)
 overs(1240,235,W,lime,black,17,4)
 chase(1536,126,lime,W)
 target(1782,108,W,lime)
}
function marina(){
 let wave=(a,end,color,linecolor)=>{
  let p='M '+a+' 44 H'+(end+64)+'C '+(end+6)+' 47 '+(end-1)+' 132 '+(end-64)+' 136 H'+a+'Z'
  return poly(p,color,linecolor,2.1)
 }
 const p=box(-1,44,1922,92,0,gradient('#074867','#003448','#002539'))
 clip(p,()=>{
  let e=wave(0,1632,H(1310,390,'#00667b','#00baa6','#21e9c5'),mint)
  for(let j=0;j<11;j++)wave(0,1600-6*j,null,'#00354845')
  wave(0,1325,gradient('#fff7e6','#ffedde','#fff7e6'),W)
  for(let j=0;j<7;j++)wave(0,1322-5*j,null,'#b9364035')
  wave(0,756,gradient('#ff7969','#ff4a49','#e62349'),W)
  for(let j=0;j<6;j++)wave(0,742-6*j,null,'#ffd2ae64')
  wave(0,413,gradient('#007b89','#004456','#03283e'),mint)
  for(let j=0;j<13;j++)wave(0,421-j*5,null,'#00e0bf74')
  waves(p,0,89,24,6,-1,'#11d6c060',19)
  waves(p,1848,89,21,6,1,'#11d6c060',19)
 })
 rails(p,'#fff8dc80','#fffeef6b');gleam(p,1.1,.23)
 team(231,227,W,mint)
 rolls(now.score,562,73,53,W,174,'I',.085);tx(fmt(now.ov,'OV'),559,117,26,'#391829',171,'center','I',.06)
 batting(820,246,navy,'#a52343','#b71036')
 slash(1100,'#16213964',13)
 bowling(1125,153,navy,'#bd1d3f')
 overs(1382,180,'#001b32',W,'#004853',13.5,20)
 chase(1672,127,mint,W)
}
function willow(){
 const cobalt='#103790',base='#e7f6ff',ink='#041c4d'
 const p=box(22,44,1876,92,12,gradient('#fff','#ddefff','#f8fcff'),cobalt,2)
 clip(p,()=>{pair(()=>{
  let leaf=P([0,41,103,41,147,90,103,139,0,139],gradient('#142e88','#1957c4','#041868'),sun,2)
  clip(leaf,()=>{rosette(73,90,56,17,'#a9e6ffa1',.09*T);rosette(73,90,33,12,'#ffe5a0',-.18*T);diamond(73,90,7,10,sun)})
  for(let j=0;j<3;j++)P([107+j*7,42,148+j*7,90,107+j*7,137,113+j*7,137,154+j*7,90,113+j*7,42],j===1?gilt(111,36):cobalt)
 })
 rails(p,gilt(0,1920),gilt(0,1920))})
 const q=P([734,91,797,42,1123,42,1186,91,1123,138,797,138],gradient('#1a55ca','#0a3692','#051e55'),gilt(729,450),3.3)
 clip(q,()=>{pair(()=>{rosette(792,90,55,17,'#c9efff52',-.12*T);rosette(792,90,39,12,'#d0efff8e',.09*T);diamond(792,90,10,19,gilt(776,28),pearl)})})
 gleam(q,.12,.25)
 light(954+114*sin(T*1.65),43,40,sun,.85)
 team(298,240,cobalt,ink)
 slash(439,'#113f965c')
 batting(464,241,ink,cobalt,cobalt)
 score(960,191,W,sun,0,52)
 bowling(1211,147,ink,cobalt)
 slash(1387,'#113f965c')
 overs(1425,262,cobalt,cobalt,W,18,19,true)
}
function redline(){
 const ruby='#c00020',scarlet='#ff263a',red='#ff6371'
 let base=box(-3,44,1926,92,0,gradient('#32353c','#1a1b22','#090c16'))
 diagonal(base,0,1920,'#ffffff0f',6,55,2)
 pair(()=>{
  for(let k=0;k<12;k++){
   let x=8*k+9*sin(T*3+k/3)
   trapezoid(x,4,33,k===9?W:H(0,127,'#590711','#ff1642','#ec031848'))
  }
 })
 let last=trapezoid(1489,279,34,gradient('#ff0043','#ce0017','#920116'))
 let left=trapezoid(380,399,34,gradient('#fff','#dadde7','#fcfdff'))
 for(let j=0;j<3;j++){trapezoid(365-j*12,8,34,j===0?scarlet:W);trapezoid(1773+j*12,8,34,j===0?W:scarlet)}
 const mid=trapezoid(754,305,38,gradient('#ff3245','#fa0729','#a1001a'),W,39,102)
 for(let j=0;j<3;j++)trapezoid(1063+j*9,4,37,j===0?W:scarlet,null,39,102)
 clip(mid,()=>{for(let i=0;i<11;i++)trapezoid(741+i*10,4,36,'#fff2',null,38,108)})
 line(1319,51,1268,128,'#ffffff46',1.4)
 rails(base,'#ffffff88','#ff1748cc')
 gleam(base,.2);gleam(mid,1.4,.16)
 team(218,217,W,red,.14)
 batting(465,259,navy,ruby,ruby,.13)
 score(921,170,W,pearl,.13,57)
 bowling(1110,153,W,red,.12)
 chase(1340,114,W,W,.16)
 overs(1558,164,W,'#191325',W,12.8,1.7)
}
function feather(x,y,r,d){
 save(()=>{C.translate(x,y);C.rotate(d)
 for(let j=9;j>=1;j--){
 const l=j/9
 let shade=j===9?'#e7d387':j===8?'#007566':j===4?'#ffde77':j===3?'#17c6ba':'#082855'
 ov(0,-j*.85,r*l,r*1.51*l,shade,j<5?null:'#9debcf90',1.5)
 }
 })
}
function malachite(){
 const teal='#08413e',em='#033f3e',foil='#e3d686'
 const p=box(14,44,1892,92,42,gradient('#086659','#07303a','#002631'),gilt(14,1892),2.5)
 clip(p,()=>{
 pair(()=>{
  for(let j=-3;j<=3;j++)feather(68+j*14,108+Math.abs(j*8),29,j*.47+sin(T*2)*.045)
  curved(425,294,29,-29,gradient('#faffed','#c5eadb','#eaffeb'),foil)
  for(let i=0;i<5;i++)curved(425-i*6,294+i*12,29,-29,null,foil+'92')
 })
 })
 let med=P([752,90,802,44,1118,44,1168,90,1118,136,802,136],gilt(770,380),'#ffe3a2',2)
 for(let j=0;j<5;j++){
  let l=762+j*11
  P([l,90,l+43,44,1877-l,44,1920-l,90,1877-l,136,l+43,136],j%2===0?em:'#a9ddd2',foil,1.4)
 }
 const jewel=P([806,90,852,40,1068,40,1114,90,1068,140,852,140],gradient('#2ed69e','#008456','#003d37'),gilt(805,310),2.7)
 clip(jewel,()=>{pair(()=>{P([812,88,852,40,892,40,852,90],'#99ffce4c');P([812,90,876,90,852,140],'#ffffff1a');P([811,89,951,40,853,40],'#cfffa122')})})
 light(958+107*sin(T),41,49,'#fff39e',.9)
 team(286,211,W,'#ffea9c')
 batting(462,228,teal,em,em)
 score(960,168,W,'#fff9c8',0,53)
 overs(1250,212,teal,teal,W,15.5,22,true)
 bowling(1526,167,W,'#ffea9c')
 gleam(p,.35,.15);gleam(med)
}
function eclipse(){
 const lilac='#d9cdff',vio='#601eb2',aqua='#59faff',pink='#ff84de'
 const rim=H(28,1864,aqua,'#9175ff',pink,aqua,'#c57aff',pink)
 let p=box(14,44,1892,92,46,gradient('#151349','#110832','#170743'),rim,2)
 for(let x of [36,1884])for(let j=0;j<6;j++)ov(x+(x<960?1:-1)*j*5,90,2,7+4*j,null,j%2?lilac:aqua,1)
 let a=box(93,49,277,82,43,H(90,280,'#412a9d','#621caf','#892490'),rim,1.4)
 for(let j=0;j<2;j++)box(733+j*3,47+j*3,446-j*6,86-j*6,44,null,j?'#b665ee':'#657bfc')
 let mid=box(742,52,428,76,40,H(740,422,'#3e21ab','#840fb2','#6d32f3'),rim,1)
 clip(mid,()=>{for(let j=0;j<75;j++){
  let u=746+((j*83+T*34)%422)
  ov(u,50+(j*27)%80,j%3*.75+.6,1.4,W+['33','55','66'][j%3])
 }})
 let l=ov(948,90,130,48,H(814,254,'#511192','#34126f','#5b27c1'),aqua,2)
 save(()=>{C.translate(952,89);C.rotate(-.138)
 ov(0,0,182,44,null,'#e9b6ffaf',1.8)
 let theta=T*1.7
 for(let j of [0,Math.PI]){let x=182*cos(theta+j),y=44*sin(theta+j);ov(x,y,4,4,W);light(x,y,30,j?aqua:pink,.86)}
 })
 let end=box(1621,48,211,84,41,H(1621,211,'#e1dfff','#99fbff'),W,1.2)
 gleam(p,.7,.17)
 team(232,213,W,'#affaff')
 batting(410,276,W,aqua,pink)
 score(950,163,W,aqua,.03,48)
 bowling(1197,155,W,pink)
 overs(1395,193,aqua,'#a2ebfc','#140d36',14.5,16)
 chase(1660,127,vio,navy)
}
function copperLogoWindow(){
 const p=T%120
 const gap=smooth((p-1.0)/.56)*(1-smooth((p-7.0)/.56))
 const alpha=smooth((p-1.06)/.56)*(1-smooth((p-6.94)/.56))
 return {gap,alpha}
}
function club(){
 const bw=copperLogoWindow()
 const gold=H(0,1920,'#934220','#ffe9d4','#e6a271','#ffeddf','#e3985e','#fff5d7','#9c4826')
 let p=box(-2,44,1924,92,0,gradient('#302c30','#15161d','#20212b'))
 rails(p,gold,gold)
 pair(()=>{
  for(let j=0;j<8;j++){
   const y=44+5*j,xx=25+j*6
   P([0,y,xx,y,xx+19,90,xx,180-y,0,180-y],null,gold,2)
  }
 })
 let b=box(322,44,237,92,0,gradient('#fff3dc','#ecac7b','#cb7048','#ffdbb0'),gold,2)
 for(let x of [311,570,1232,1548]){line(x,46,x,134,copper,2);line(x+5,46,x+5,134,'#f2a77d88',1)}
 let a=box(335,48,211,84,6,null,'#421f1f88',1.2)
 for(let j=0;j<2;j++){
  let x=j?950:1235
  if(j===1)save(()=>{
   C.globalAlpha*=1-bw.gap
   line(952,46,952,134,copper,2);line(957,46,957,134,'#f2a77d88',1)
   diamond(952,90,12,20,gold,copper)
   light(952,90,32,copper,.42+.35*sin(T*3+j))
  })
  else {diamond(x+2,90,12,20,gold,copper);light(x+2,90,32,copper,.42+.35*sin(T*3+j))}

 }
 for(let i of [0,1,2,3,4]){let p=796+i*77+18*sin(T*.8+i*.2);line(p,46,p-50,134,'#fff4d011',3)}
 gleam(b,.2,.32);gleam(p,.1,.12)
 team(191,190,W,copper)
 score(440,166,navy,navy,0,52)
 // Open a gap at the existing batsman/bowler divider. Only these two
 // sections compress horizontally; all live values remain visible.
 save(()=>{C.translate(609,0);C.scale(1-.17*bw.gap,1);C.translate(-609,0)
  batting(609,305,W,copper,copper)
 })
 save(()=>{C.translate(1183,0);C.scale(1-.20*bw.gap,1);C.translate(-1183,0)
  bowling(1000,183,W,copper)
 })
 if(bw.gap>0){
  const x=952,half=74*bw.gap
  save(()=>{
   C.globalAlpha*=bw.gap
   const slot=P([x-half,48,x+half,48,x+half,132,x-half,132],
    gradient('#342a2b','#111319','#24242a'),gold,1.55)
   clip(slot,()=>{
    line(x-half+4,51,x-half+4,129,'#f2a77d88',1)
    line(x+half-4,51,x+half-4,129,'#f2a77d88',1)
    save(()=>{C.globalAlpha*=bw.alpha;C.translate(x,90);C.scale(Math.max(.001,bw.gap),1);mark(0,132,0)})
   })
  })
 }
 overs(1282,216,copper,copper,navy,16,1)
 chase(1600,146,copper,W)
 // Native end cap: same copper rails, dark body and angular details.
 const badge=P([1778,49,1920,49,1920,131,1778,131,1760,90],
  gradient('#31282a','#15161d','#232129'),gold,1.6)
 clip(badge,()=>{line(1778,53,1918,53,'#ffe9d448',1);line(1778,127,1918,127,'#e6a27155',1)})
 mark(1845,137,90)
}
function solar(){
 let purple='#331165',yellow='#ffdf45',deep='#1b0c4a'
 const edge=H(0,1920,'#fc7420','#ffde62','#fff2c5','#ffb004','#fff2b6','#e68700')
 let p=box(0,44,1920,92,0,gradient('#6323ac','#390d75','#280848'))
 clip(p,()=>{pair(()=>{
  const b=P([-2,44,526,44,427,136,-2,136],gradient('#fff299','#ffca00','#ff8c08'))
  for(let j=-6;j<10;j++){let x=j*22;P([x,44,15,90,x+12,136,x+59,136,38,89,x+41,44],j%2?'#df3e181c':'#feeb8540')}
  P([408,44,539,44,445,135,358,135,445,105],H(410,115,'#8631b0','#3b0059'))
  P([384,135,486,45,450,45],edge)
  P([390,136,557,44,525,44],'#fdb309')
  P([401,136,655,44,536,44],'#ffe85d34')
 })})
 const q=P([781,44,1139,44,1129,136,791,136],edge)
 pair(()=>{P([764,44,809,44,869,136,802,136],gradient('#ffd737','#ff8800','#ed5214'))
 P([764,44,793,44,802,136],'#ffefac')
 P([764,44,866,44,866,81],'#fffcde66')
 P([792,44,817,44,873,136,819,136],'#7024ba')
 P([808,136,858,44,885,44,853,136],'#291350')
 })
 let star=P([807,90,858,39,1062,39,1113,90,1062,141,858,141],gradient('#fff984','#ffc421','#ff9613'),W,2)
 clip(star,()=>{pair(()=>{P([810,89,899,41,853,41],'#fff8cdad');P([810,90,852,136,901,136],'#c140074f');P([810,90,883,90,844,114],'#fff0c473')})})
 light(961+103*sin(T*1.9),40,52,'#ffe679',.9)
 gleam(p,.2,.2);gleam(star,.32,.18)
 team(272,238,purple,deep,.06)
  batting(533,218,W,yellow,W,.07)
 score(960,168,purple,deep,.1,54)
 bowling(1177,164,W,yellow,.08)
 overs(1519,240,purple,purple,W,17,7,true)
 // Front end cap matches the existing Solar Flare gold/purple angles.
 const badge=P([0,49,133,49,151,90,133,131,0,131],
  gradient('#6323ac','#390d75','#280848'),edge,2)
 clip(badge,()=>{
  P([133,49,123,49,141,90,123,131,133,131,151,90],'#ffc42170')
  const q=fast((T-.25)/.65)
  save(()=>{C.globalAlpha*=q;C.translate(-15*(1-q),0);mark(68,122,90)})
  const sweep=(T+.2)%12
  if(sweep<.85)sheen(badge,-35+240*sweep/.85,30,.12)
 })

}

function drawBar(i,t,demo=false,out=null){
 sel(i);T=t;fastDemo=demo
 let el=out||document.createElement('canvas')
 if(el.width!==1920||el.height!==154){el.width=1920;el.height=154}
 C=el.getContext('2d');C.resetTransform();C.clearRect(0,0,1920,154);C.lineJoin='round';C.lineCap='round'
 const u=fast(T/.69),q=smooth(T/.55)
 if(!u)return el
 save(()=>{
 C.globalAlpha=clamp(q*3)
 C.translate(0,(1-u)*22)
 let c=[960,0,770,0,960,1920,960,960,0,1920][i]
 C.clip(box(c*(1-u),0,1920*u,154,0))
 const f=[regent,glacier,pixel,marina,willow,redline,malachite,eclipse,club,solar]
 f[i]()
 // Upar wala promo tab hata diya (Bhanu bhai, 22 Dec). Logo ek jagah
 // patti ke andar left kinare rehta hai, corner/data nahi dabta.
 if(i!==8&&i!==9){box(6,62,92,56,10,'#0c1631e6',sty.acc,1.5);mark(52,80,90)}
 })
 return el
}

let DTime=0
function staged(j,cb){
 let a=fast((DTime-.13-.044*j)/.41)
 if(a>0)save(()=>{C.globalAlpha*=a;C.translate(0,18*(1-a));cb()})
}
function outline(w,h){
 const d=28
 switch(K){
 case 0: return new Path2D('M 48 0 H '+(w-48)+' Q '+(w-18)+' 0 '+(w-18)+' 26 L '+w+' 47 V '+(h-47)+' L '+(w-18)+' '+(h-26)+' Q '+(w-18)+' '+h+' '+(w-48)+' '+h+' H 48 Q 18 '+h+' 18 '+(h-26)+' L 0 '+(h-47)+' V 47 L18 26 Q18 0 48 0Z')
 case 1:case 5:return P([42,0,w,0,w-42,h,0,h])
 case 2: return P([0,14,14,14,14,0,w-14,0,w-14,14,w,14,w,h-14,w-14,h-14,w-14,h,14,h,14,h-14,0,h-14])
 case 3:return box(0,0,w,h,[62,12,62,12])
 case 4:return P([0,0,w-33,0,w,33,w,h,33,h,0,h-33])
 case 6:return box(0,0,w,h,[15,53,15,53])
 case 7:return box(0,0,w,h,48)
 case 8:return P([0,d,d,0,w-d,0,w,d,w,h-d,w-d,h,d,h,0,h-d])
 case 9:return P([0,0,w-58,0,w,h/2,w-58,h,0,h,28,h/2])
 }
}
function drape(w,h,title,label,cb){
 const {acc:a,alt:b,base,ink,paper,pop}=sty
 const border=([0,4,6].includes(K)?gilt(0,w):H(0,w,b,a,W,a,b))
 const p=outline(w,h)
 save(()=>{C.shadowColor='#020921aa';C.shadowBlur=21;C.shadowOffsetY=10;fill(p,ink)})
 clip(p,()=>{
 box(0,0,w,h,0,H(0,w,base,ink,ink,base))
 const d=DTime
 if(K===0){
  pair(()=>{for(let n=0;n<18;n++)ov(1,h/2,112+n*7,32+n*6,null,a+'25',1.5);diamond(25,h/2,11,21,border,a)},w/2)
 }else if(K===1||K===5){
 for(let j=0;j<24;j++){
 let x=(j-2)*w/18
 P([x,0,x+118,0,x-h*.7,h,x-h*.9,h],j%2?'#ffffff08':a+'0a')}
 for(let j=0;j<3;j++)line(50+10*j,0,6+10*j,h,a,3)
 }else if(K===2){
 for(let x=0;x<w;x+=22)for(let y=0;y<h;y+=22){box(x,y,3,3,0,'#ad92ff37')}
 for(let j=0;j<9;j++){let x=25+j%3*10,y=85+Math.floor(j/3)*10;box(x,y,8,8,0,(j+(d*5|0))%4===0?a:b)}
 }else if(K===3){
 pair(()=>{for(let i=0;i<28;i++){const x=i*10-96
 poly('M '+x+' 0 q 120 '+h*.54+' 35 '+h+' l -8 0 q 75 -'+h*.42+' -35 -'+h,a+'11')}},w/2)
 }else if(K===4){
 pair(()=>{for(let j=0;j<3;j++)rosette(5,h*.5,70+j*22,18,j===0?a+'78':'#aeeeff45',d*.04*(j%2?-1:1))},w/2)
 }else if(K===6){
 pair(()=>{for(let i=-2;i<=2;i++)feather(21+i*19,h-47+Math.abs(i)*8,34,i*.41+.04*sin(d*3))},w/2)
 }else if(K===7){
 save(()=>{C.translate(w/2,h/2);C.rotate(-.12);for(let n=0;n<7;n++){ov(0,0,w*(.38+.023*n),h*.46+n*6,null,(n%2?a:b)+'31',1.4)} })
 for(let j=0;j<58;j++){ov((j*81+d*10)%w,j*37%h,1.5,1.5,'#ffffff61')}
 }else if(K===8){
 pair(()=>{for(let j=0;j<12;j++){const x=j*10;line(x,0,x+58,h*.5,b+'5e',1.3);line(x,h,x+58,h*.5,b+'5e',1.3)}},w/2)
 box(8,7,w-16,h-14,13,null,a+'97',1.1)
 }else{
 for(let x of [0,w])for(let j=0;j<12;j++){let l=w*j/11;P([x,h/2,l,h,l-45,h],b+'10');P([x,h/2,l,0,l-45,0],a+'12')}
 }
 const band=58
 box(0,0,w,band,0,H(0,w,base,ink,base))
 const body=[0,4,6,8].includes(K)?border:K===3?H(0,410,'#ff705b','#ed373f'):K===5?H(0,390,'#ec002e','#fe1a2f'):K===7?H(0,400,'#a029b0','#533ed5'):H(0,370,a,a)
 const white=[3,5,7].includes(K),end=Math.min(w*.48,Math.max(330,title.length*15+175))
 const dd=[-18,35,0,38,30,41,-38,0,0,43][K]
 if([3,7,6].includes(K))box(-72,0,end+72,band,band/2,body)
 else P([0,0,end+dd,0,end,band,0,band],body)
 if(K===2){for(let j=0;j<3;j++){box(end+6+10*j,16,6,26,0,j<2?b:a)}}
 if(K===1||K===5||K===9)for(let j=0;j<3;j++)line(end+dd+7+j*8,0,end+7+j*8,band,j===1?W:a,3)
 line(0,band,w,band,border,1.6)
 line(0,h-4,w,h-4,border,4)
 staged(0,()=>{
 tx(up(title),71,28.4,30,white?W:ink,end-98,'left','I',K===5?.1:0)
 tx(up(label),w-75,29,27,paper,w-end-160,'right','B',K===5?.1:0)
 })
 cb()
 const q=(d%4.6)/1.18
 if(q<1){
 let x=q*(w+460)-210
 save(()=>{C.translate(x,0);C.transform(1,0,-.48,1,0,0)
 box(-122,0,244,h,0,H(-122,244,'#fff0','#ffffff08','#ffffff19','#fff0','#ffffff0a','#fff0'))})
 }
 })
 fill(p,null,border,K===2?2:3)
 const tick=((DTime*0.42)%1)
 if(K!==2)light(48+(w-96)*tick,h-3,54,a,.65*sin(tick*Math.PI))
}
function stats(w,h,groups){
 groups=groups.filter(p=>ok(p[1]));if(!groups.length)return;let row=h-83, width=(w-168)/groups.length
 let {ink,paper,acc}=sty
 box(78,row,w-156,62,K===7?31:K===3?14:4,g(0,row,0,row+62,W,paper))
 groups.forEach(([label,value],i)=>{
 let x=84+i*width
 if(i)line(x,row+11,x,row+51,ink+'35',1.5)
 staged(i+3,()=>{
 tx(label.toUpperCase(),x+22,row+31,25,ink,width*.428,'left')
 tx(value,x+width-22,row+31,31,ink,width*.329,'right','I')
 })
 })
}

// Per-innings observations only. No auto-show or external data source.
const has=id=>keys.includes(id)
const profileKeys=new Set(['striker','partner','bowler','last','recent','duck','newbat','newbowl','retbowl','out'])
let obs=null
const pkey=r=>up(r?.name).replace(/\s*\((C|WK)\)/g,'').trim()
function learn(id,s,d,match){
 if(!has(id)||!d||s.loaded===false){obs=null;return}
 const m=JSON.stringify([String(match),d.inn,d.battingTeam])
 if(!obs||obs.m!==m)obs={m,seen:new Set(),cur:'',role:'',fresh:new Set()}
 const h=obs,b=d.bowler,key=pkey(b),history=d.innings?.[d.inn]?.bowling||[]
 const active=[d.striker,d.partner].filter(x=>pkey(x))
 h.fresh.clear()
 for(let a of active){
  let n=pkey(a)
  if(a.isNew===true||a.newBat===true||a.isNewBatter===true||a.balls===0&&a.runs===0)h.fresh.add(n)
 }
 d.apexNew=Array.from(h.fresh)
 if(key){
  if(key!==h.cur){
   h.role=h.seen.has(key)?'Returning Bowler':b.balls===0&&b.wickets===0&&b.runs===0?'New Bowler':''
   h.cur=key
  }
  if(b.returning===true||b.isReturning===true||b.returnBowler===true||num(b.spellNumber)>1||s.returnBowler===true)h.role='Returning Bowler'
  else if(b.isNew===true||b.newBowler===true||s.newBowler===true)h.role='New Bowler'
  if(h.role==='New Bowler'&&b.balls>0)h.role=''
  d.apexBowler=h.role
  h.seen.add(key)
 }
 for(const row of history)if(row.balls>0&&pkey(row))h.seen.add(pkey(row))
}
function player(k,w,h,d){
 const {acc,ink,paper}=sty
 const bowling=k==='bowler'||k==='last'||k==='newbowl'||k==='retbowl',du=k==='duck',out=k==='recent'||du||k==='out'
 const r=du?d.out:d[k],team=bowling?d.opponent:d.battingTeam
 let title=({striker:'Striker',partner:'Non-Striker',bowler:'Current Bowler',last:'Previous Bowler',recent:'Last Wicket',duck:'Duck',newbat:'New Batsman',newbowl:'New Bowler',retbowl:'Returning Bowler',out:'Batsman Out'})[k]
 if(k==='newbowl')title=d.apexBowler||(r.balls>=6?'Returning Bowler':'New Bowler')
 if(k==='bowler'&&d.apexBowler)title=d.apexBowler
 if((k==='striker'||k==='partner')&&d.apexNew?.includes(pkey(r)))title='New Batter'
 let val=bowling?joinStat(r.wickets,r.runs,'-'):out?ok(r.balls)?r.runs+' ('+r.balls+')':String(r.runs):r.runs+'*'
 let rows=bowling?[['Overs',asOvers(r.balls)],['Dots',r.dots],['Econ',r.economy??rate(r.runs,r.balls)],['Runs',r.runs]]:
 [['Balls',r.balls],['Fours',r.fours],['Sixes',r.sixes],['SR',rate(r.runs,r.balls,100)]]
 if((k==='newbat'||k==='newbowl')&&r.career&&(r.career.matches!=null||r.career.runs!=null||r.career.wickets!=null)){
  const c=r.career
  rows=(k==='newbat'?[['Matches',c.matches],['Innings',c.innings],['Runs',c.runs],['HS',c.highest],['Avg',c.average],['SR',c.strikeRate],['50s',c.fifties],['100s',c.hundreds]]
   :[['Matches',c.matches],['Innings',c.innings],['Wickets',c.wickets],['Best',c.best],['Avg',c.bowlAverage],['Econ',c.economy],['Runs',c.runs]])
   .filter(x=>ok(x[1])).slice(0,4)}
 if(k==='retbowl')rows=[['Overs',asOvers(r.balls)],['Runs',r.runs],['Wkts',r.wickets],['Econ',r.economy??rate(r.runs,r.balls)],['Maidens',r.maidens],['Dots',r.dots],['Last Over',r.prevOver]].filter(x=>ok(x[1])).slice(0,4)
 drape(w,h,title,r.team||team||'',()=>{
 const cy=112
 staged(1,()=>{
 if(bowling||k==='recent'){save(()=>{C.translate(103,cy);C.scale(1.56,1.56);ball(0,0,16)})}
 else if(du){save(()=>{C.translate(107,cy);C.rotate(.12*sin(DTime*5))
 ov(-4,12,27,16,'#ffc939');P([-23,9,-34,1,-22,20],'#ffc939');ov(8,-9,15,15,'#ffdf57');ov(13,-14,2.7,2.7,N);P([20,-12,33,-8,21,-3],'#ff8222');ov(-9,11,13,8,'#ef9118')})}
 else save(()=>{C.translate(104,cy);C.scale(1.8,1.8);bat(0,0,acc)})
 tx(up(r.name),152,cy,51,W,w-498,'left','I',K===5?.1:0)
 })
 staged(2,()=>{
 let vw=232,x=w-80-vw
 if([1,5,9].includes(K))P([x+20,74,w-70,74,w-96,150,x,150],acc)
 else box(x,74,vw,76,[0,3,7].includes(K)?38:7,acc)
 tx(val,x+vw*.5,cy,54,ink,vw-33,'center','I',K===5?.09:0)
 })
 const y=193
 box(76,y-31,w-152,62,K===7?30:5,g(0,y-31,0,y+32,W,paper))
 if(out){
 const sameW=d.recent&&pkey(d.recent)===pkey(r)
 const how=sameW?d.recent.how:r.how||r.dismissal||(up(r.status)!=='OUT'?r.status:null)
 const fall=sameW?d.recent.fall:r.fall
 staged(3,()=>{tx(how||fmt(r.balls,'Balls'),99,y,34,ink,fall?w-519:w-210,'left')
 if(fall){line(w-382,y-19,w-382,y+19,ink+'4d',1.5)
 tx('FALL OF WICKET',w-356,y,27,ink,151,'left')
 tx(fall,w-102,y,32,ink,92,'right','I')}})
 }else{
 rows=rows.filter(item=>ok(item[1]))
 const wid=(w-162)/Math.max(rows.length,1)
 rows.forEach(([lab,num],i)=>{let x=81+wid*i
 staged(3+i,()=>{if(i)line(x,y-19,x,y+19,ink+'4d',1.5)
 tx(lab.toUpperCase(),x+18,y,29,ink,wid*.38,'left')
 tx(num,x+wid-18,y,31,ink,wid*.405,'right','I')})})
 }
 })
}

function game(k,w,h,d,page){
 const {ink,base,acc,paper}=sty
 if(k==='ticker'){
 const [title,text]=content(k,d,page)
 drape(w,h,'Bottom Ticker',title,()=>staged(1,()=>tx(up(text),w*.5,105,38,W,w-185,'center','I')))
 return
 }
 if(k==='summary'){
 const a=Object.values(d.innings||{}),s=page?a.slice(page-1,page):a.slice(0,2)
 drape(w,h,'Match Summary',d.tournament||d.stage||'',()=>{
 s.forEach((r,j)=>{
 let y=109+78*j
 staged(j+1,()=>{
 box(77,y-34,w-154,68,K===7?34:4,j?paper:'#ffffff1b')
 tx(up(r.team),116,y,40,j?ink:W,w-596,'left','I')
 tx(r.score,w-387,y,43,j?ink:acc,204,'center','I')
 line(w-259,y-21,w-259,y+21,j?base+'80':W+'55',2)
 tx(fmt(r.overs,'OV'),w-170,y,32,j?ink:W,142)
 })
 })
 staged(3,()=>tx(up(d.result),w/2,h-40,34,acc,w-184,'center','I'))
 })
 return
 }
 if(k==='preview'||k==='stand'){
 const [title,tag,a,b,foot,symbol]=content(k,d,page)
 let showFoot=k==='stand'||page||ok(d.ground)||ok(d.date)||ok(d.time)||ok(d.stage)&&d.stage!==tag
 drape(w,h,title,tag,()=>{
 if(symbol){
 for(let j=0;j<2;j++)staged(j+1,()=>tx(up(j?b:a),j?w*.75+9:w*.25-9,122,42,W,w/2-164,'center','I',K===5?.08:0))
 staged(3,()=>{ov(w/2,122,43,43,acc);tx(symbol,w/2,122,35,ink,59,'center','I')})
 }else staged(1,()=>tx(up(a),w*.5,112,40,W,w-183,'center','I'))
 if(showFoot)staged(4,()=>tx(up(foot.filter(ok).join('    \u2022    ')),w/2,h-36,31,acc,w-173))
 })
 return
 }
 if(k!=='need'&&k!=='potm')return /* unknown card kabhi Runs Needed nahi banega */
 const pot=k==='potm',r=d.potm||{},cur=d.innings[d.inn],used=overBalls(cur?.overs)
 let title=pot?'Player of the Match':'Runs Needed',label=pot?r.team||d.tournament:fmt('Target',d.target)
 let v=pot?r.stat:up(fmt(d.need,'Runs'))
 drape(w,h,title,label,()=>{
 staged(1,()=>{
 diamond(111,113,20,23,acc,W)
 tx(up(pot?r.name:d.battingTeam),166,113,54,W,w-(ok(v)?625:255),'left','I',K===5?.1:0)
 })
 if(ok(v))staged(2,()=>{
 let vw=338,x=w-82-vw
 if([1,5,9].includes(K))P([x+23,73,w-70,73,w-96,154,x,154],acc)
 else box(x,73,vw,81,[0,3,7].includes(K)?40:8,acc)
 tx(v,x+vw*.5,113,pot?40:60,ink,vw-38,'center','I',K===5?.09:0)
 })
 if(pot)staged(3,()=>tx(up(r.detail||d.tournament||r.team||d.result),w/2,193,30,paper,w-175))
 else stats(w,h,[['Balls Left',d.remaining],['Run Rate',cur?.crr??rate(cur?.score?.split('/')[0],used)],['Required Rate',rate(d.need,d.remaining)]])
 })
}
function overCard(w,h,d){
 const r=d.overnow
 drape(w,h,'This Over',r.bowler,()=>{
 const {acc,ink}=sty,balls=r.balls,slots=slotsFor(balls)
 let rows=Math.ceil(slots/12),cols=Math.ceil(slots/rows),cw=Math.min(99,610/cols)
 let rh=Math.min(90,(h-106)/rows)
 for(let i=0;i<slots;i++)staged(Math.min(6,i),()=>{
 let x=77+cw*(.5+i%cols),y=82+rh*(.5+Math.floor(i/cols)),v=balls[i]
 const bw=cw*.89,bh=Math.min(rh*.89,bw*1.2)
 save(()=>{C.translate(x,y)
 let hit=/W$/.test(v)
 box(-bw/2,-bh/2,bw,bh,[1,2,5,8].includes(K)?7:41,v?(hit?'#d30534':acc):'#ffffff0e',v?W:W+'60',1.9)
 if(v)tx(v,0,0,Math.min(43,bh*.7),hit?W:ink,bw*.84,'center','I')})
 })
 let cy=(h+54)/2
 line(w-333,cy-42,w-333,cy+42,W+'55',2)
 staged(2,()=>{tx(up(fmt(r.total,'Runs')),w-202,cy-23,40,acc,201,'center','I')
 const wk=balls.filter(x=>/W$/.test(x)).length
 tx(wk+(wk===1?' WICKET':' WICKETS'),w-202,cy+23,33,W,206)})
 })
}
function lineups(w,h,k,d){
 let xi=k==='xi',rec=xi?null:d.innings[k[1]]
 drape(w,h,xi?'Playing XI':rec.title,xi?d.tournament||d.stage:rec.team+'   \u2022   '+rec.score+'   /   '+rec.overs+' OV',()=>{
 const {ink,paper,pop,acc,base}=sty
 let mid=w/2,sz=mid-82,y=136
 for(let j=0;j<2;j++){
 let x=66+mid*j+16*j
 let left=x+22,cols=j?[sz-240,sz-146,sz-56]:[sz-147,sz-56]
 let names=xi?[j?d.teamB:d.teamA]:j?['Bowling','O','R','W']:['Batting','R','B']
 let items=xi?(j?d.xiB:d.xiA):j?rec.bowling:rec.batting
 box(x,78,sz,52,4,H(x,sz,base,pop),W+'66')
 tx(up(names[0]),left,104,31,W,sz-(xi?50:240),'left','B')
 for(let l=1;l<names.length;l++)tx(names[l],x+cols[l-1],103,24,W,56,'center','I')
 for(let r=0;r<Math.min(items.length,11);r++){
 let Y=y+42*r
 staged(1+r,()=>{
 let u=items[r]
 box(x,Y,sz,40,2,r%2?paper:W)
 if(xi){
 tx((r+1+'').padStart(2,'0'),left+7,Y+20,21,base,43,'center','I')
 line(left+41,Y+6,left+41,Y+34,ink+'33',1.4)
 tx(up(u),left+72,Y+20,26,ink,sz-112,'left','I')
 }else{
 tx(up(u.name),left,Y+20,26,ink,cols[0]-85,'left','B')
 if(!j&&up(u.status)==='YET_TO_BAT'){tx('Yet To Bat',x+sz-100,Y+20,23,base,162);return}
 let vals=j?[u.overs,u.runs,u.wickets]:[u.runs+(/not[ _]out/i.test(u.status||'')?'*':''),u.balls]
 for(let col=0;col<cols.length;col++)tx(vals[col],x+cols[col],Y+20,24,ink,73,'center','I')
 }
 })
 }
 }
 staged(7,()=>{tx(xi?'11 PLAYERS PER SIDE':[up(rec.team),rec.score,fmt(rec.overs,'OVERS'),fmt(rec.extras,'EXTRAS')].filter(ok).join('   \u2022   '),w/2,h-32,26,acc,w-170,'center','B')})
 })
}

function paintCard(cv,i,k,d,page,t){
 sel(i);DTime=T=t
 const table=k==='xi'||/^i[1-4]$/.test(k),small=profileKeys.has(k),right=k==='bowler'||k==='last'||k==='newbowl'||k==='retbowl'
 let w=small?1040:table?1420:['preview','stand','summary'].includes(k)?1220:k==='overnow'?1040:k==='ticker'?1330:1120
 let h=small?246:table?658:k==='ticker'?156:k==='overnow'?202+Math.min(300,Math.floor((slotsFor(d.overnow.balls)-1)/12)*72):k==='summary'?page||Object.keys(d.innings||{}).length<2?229:307:k==='preview'&&!page&&!ok(d.ground)&&!ok(d.time)&&!ok(d.date)&&(!ok(d.stage)||!ok(d.tournament)||d.stage===d.tournament)?191:['stand','preview'].includes(k)?232:250
 const sx=small?724/w:1,sy=small?172/h:1
 let x=small?right?1132:64:(1920-w)/2,y=small?630:table?118:777-h
 C=cv.getContext('2d')
 save(()=>{
  C.resetTransform()
  C.clearRect(0,table?0:small?588:k==='overnow'?214:414,1920,table?830:small?252:k==='overnow'?616:416)
  let a=fast(t/.52)
  if(!a)return
  C.globalAlpha=clamp(a*2)
  C.lineJoin='round';C.lineCap='round'
  let from=small?right?1:0:[.5,.02,0,1,.5,0,.5,.5,1,.5][K]
  C.translate(x+(1-a)*(from-.5)*(small?156:215),y+(small?7:26)*(1-a))
  C.scale(sx,sy)
  if(small||[0,1,2,3,5,8].includes(K))C.clip(box((w+48)*from*(1-a)-24,-30,(w+48)*a,h+66,0))
  else {let z=.89+.11*a;C.translate(w*.5*(1-z),h*(1-z));C.scale(z,z)}
  if(small)player(k,w,h,d)
  else if(table)lineups(w,h,k,d)
  else if(k==='overnow')overCard(w,h,d)
  else game(k,w,h,d,page)
 })
}
let pulse=null,run=null,installed=false,serial=0
function stopCard(){if(pulse)cancelAnimationFrame(pulse.frame);pulse=null}
function revise(id,k,data){if(pulse&&pulse.key===id&&pulse.k===k){pulse.data=data;pulse.dirty=true}}
function animate(cv,key,k,data,page,valid){
 stopCard()
 const job=pulse={key,k,data,frame:0,last:-1e4,dirty:true},idx=keys.indexOf(key),start=performance.now()-12
 function tick(t){
  if(pulse!==job)return
  if(!valid()){stopCard();cv.getContext('2d').clearRect(0,0,1920,1080);return}
  const age=(t-start)/1000
  if(!document.hidden&&(job.dirty||t-job.last>=(age<1.3?31:65))){
   job.last=t;job.dirty=false
   try{paintCard(cv,idx,k,job.data,page,age)}
   catch(e){stopCard();cv.getContext('2d').clearRect(0,0,1920,1080);console.error('Apex card',k,e);return}
  }
  job.frame=requestAnimationFrame(tick)
 }
 tick(performance.now())
}
function stop(){
 ++serial
 if(!run)return
 cancelAnimationFrame(run.raf)
 run.cv.getContext('2d').clearRect(0,0,1920,1080)
 run=null
}
function frame(r,ms){
 if(run!==r)return
 if(!r.allowed()){stop();return}
 r.raf=requestAnimationFrame(next=>frame(r,next))
 if(document.hidden||r.cv.style.visibility==='hidden'||ms-r.then<1000/31)return
 r.then=ms
 prior=r.before;now=r.data;age=(ms-r.changed)/1000
 const bar=drawBar(r.index,(ms-r.start)/1000,false,r.small)
 const c=r.cv.getContext('2d')
 c.save();c.resetTransform();c.clearRect(0,840,1920,154);c.drawImage(bar,0,840);c.restore()
}
async function update(cv,key,s,allowed){
 const data=model(s),index=keys.indexOf(key)
 if(index<0||!data){stop();cv.getContext('2d').clearRect(0,0,1920,1080);return}
 const signature=JSON.stringify(data)
 if(run&&run.index===index&&run.inn===s.innings&&run.match===s.matchId&&run.cv===cv){
  if(signature!==run.signature){
   run.before=run.data;run.data=data;run.signature=signature;run.changed=performance.now()
  }
  run.allowed=allowed;return
 }
 stop();const ticket=serial
 cv.getContext('2d').clearRect(0,0,1920,1080)
 await ready()
 if(serial!==ticket||!allowed())return
 const start=performance.now()
 run={cv,index,inn:s.innings,match:s.matchId,signature,before:data,data,allowed,small:document.createElement('canvas'),start,changed:start-1000,then:-1e4}
 frame(run,start)
}
async function render(cv,key,k,d,page=0){
 const i=keys.indexOf(key)
 if(i<0)throw Error('Unknown Apex style')
 cv.width=1920;cv.height=1080
 if(k==='strip'){
 let x=model(d);if(!x)return cv
 await ready();now=prior=x;age=1
 cv.getContext('2d').drawImage(drawBar(i,1.9),0,840)
 }else if(d&&SCData.valid(k,d,page)){await ready();paintCard(cv,i,k,d,page,1.62)}
 return cv
}

function install(){
 if(installed)return
 const old=SCCards.render,original=SCCards.pages
 Object.assign(SCData.ids,ids)
 SCCards.render=(cv,id,...a)=>keys.includes(id)?render(cv,id,...a):old(cv,id,...a)
 SCCards.pages=(id,...a)=>keys.includes(id)?pages(id,...a):original(id,...a)
 installed=true
}
window.SCNative??={}
for(const [tpl,key] of Object.entries(ids))window.SCNative[tpl]=async(cv,b)=>{
 await ready()
 C=cv.getContext('2d');C.lineJoin='round'
 sel(keys.indexOf(key));DTime=T=1.62
 const w=b.hero?900:1230,h=b.hero?249:144+b.rows.length*53
 C.save();C.translate((1920-w)/2,b.hero?510:446-h/2)
 drape(w,h,b.title,b.tag,()=>{
   SCBoardArt.inside(C,b,65,77,w-130,h-98,{ink:sty.ink,head:sty.pop,paper:sty.paper,acc:sty.acc},tx)
 })
 C.restore()
}
return {model,content,animate,learn,stopCard,has,revise,ready,ids,render,install,update,stop,matchRows,pages}
})()


// Reuse the existing lifecycle, including gate, reset, hidden table and template changes.
;((old,apex)=>{
 if(!old||!apex)return
 const accepts=new Set(Object.values(apex.ids))
 window.SCMotion={...old,ids:{...apex.ids,...old.ids},
  install(){old.install();apex.install()},
  stop(){old.stop();apex.stop()},
  update(cv,key,...args){
   if(accepts.has(key)){old.stop();return apex.update(cv,key,...args)}
   apex.stop();return old.update(cv,key,...args)
  },
  render(cv,key,...args){return (accepts.has(key)?apex:old).render(cv,key,...args)},
  pages(key,...args){return (accepts.has(key)?apex:old).pages(key,...args)}
 }
})(window.SCMotion,window.SCApex)
