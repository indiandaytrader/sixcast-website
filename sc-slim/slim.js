'use strict';
window.SCSlim=(()=>{
const keys=["slim-sovereign-gold","slim-tidal-blue","slim-rosso-gt","slim-jade-pavilion","slim-violet-pulse","slim-sunstrike","slim-monaco-pearl","slim-aurora-silk","slim-titanium-shift","slim-imperial-sapphire"]
const ids=Object.fromEntries(keys.map(x=>['obs-'+x,x]))
const root=new URL('.',document.currentScript.src)
const brand=new Image()
let assets
function ready(){
 if(!assets){
 brand.src=new URL('logo.png',root)
 assets=Promise.all([brand.decode(),...['BarlowCondensed','Inter'].map(async(n,i)=>{
 const f=new FontFace(i?'SlimInter':'SlimBarlow','url("'+new URL(n+'_700Bold.ttf',root)+'")')
 document.fonts.add(await f.load())
 })]).catch(e=>{assets=null;throw e})
 }
 return assets
}
let now={},prior={},age=1
 const ok=v=>Number.isFinite(v)||typeof v==='string'&&v.trim()&&!/^(undefined|null|NaN|N\/A|not available|data not available|[-—])$/i.test(v.trim())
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
   if(k==='ticker')return 6
   if(k==='summary')return 1+Object.keys(d.innings||{}).length
   if(k==='preview')return 2
   return 1
 }
 function content(k,d,page){
  if(SCPlus.special(k)){let row=SCPlus.data(k,d);if(k==='overnow')row[1]=d.opponent;return row}
  let a=d.stand||{},b=d.bowler||{},p=d.potm||{},r=d[k]||{}
  const figures=v=>joinStat(v.wickets,v.runs,'–'),vs=[d.teamA,d.teamB].filter(ok).join('   v   ')
  const info=(...a)=>a.filter(ok).join('   •   ')
  if(k==='preview')return page?['Match Details',d.tournament,d.ground,null,[info(d.date,d.time)]]:['Match Preview',d.tournament||d.stage,d.teamA,d.teamB,[info(d.ground,d.date,d.time)||d.stage||d.tournament],'VS']
  if(k==='striker'||k==='partner')return [k==='striker'?'Striker':'Non-Striker',r.team,r.name,fmt(r.runs,'Runs'),[fmt(r.balls,'Balls'),fmt(r.fours,'Fours'),fmt(r.sixes,'Sixes'),fmt('SR',rate(r.runs,r.balls,100))]]
  if(k==='bowler'||k==='last')return [k==='bowler'?'Current Bowler':'Previous Bowler',r.team,r.name,figures(r),[fmt(asOvers(r.balls),'Overs'),fmt(r.maidens,'Maidens'),fmt('Econ',r.economy??rate(r.runs,r.balls)),fmt(r.dots,'Dots')]]
  if(k==='stand')return ['Current Partnership',d.battingTeam,fmt(a.a,a.aRuns),fmt(a.b,a.bRuns),[fmt(a.runs,'Runs'),fmt(a.balls,'Balls')],'+']
  if(k==='need')return ['Runs Needed',fmt('Target',d.target),d.battingTeam,fmt(d.need,'Runs'),[fmt(d.remaining,'Balls Left'),fmt('Required Rate',rate(d.need,d.remaining))]]
  if(k==='duck')return ['DUCK',d.battingTeam,d.out.name,'0',[fmt(d.out.balls,'Balls'),d.out.status==='OUT'?'':d.out.status]]
  if(k==='newbat')return ['New Batter',r.team||d.battingTeam,r.name,fmt(r.runs,'Runs'),r.career?[fmt(r.career.matches,'Matches'),fmt(r.career.innings,'Innings'),fmt(r.career.runs,'Career Runs'),fmt(r.career.highest,'HS'),fmt(r.career.average,'Avg'),fmt(r.career.strikeRate,'SR'),fmt(r.career.fifties,'50s'),fmt(r.career.hundreds,'100s')].filter(Boolean).slice(0,4):[fmt(r.balls,'Balls'),fmt(r.fours,'Fours'),fmt(r.sixes,'Sixes'),fmt('SR',rate(r.runs,r.balls,100))]]
  if(k==='retbowl')return ['Returning Bowler',r.team||d.opponent,r.name,figures(r),[fmt(asOvers(r.balls),'Overs'),fmt(r.maidens,'Maidens'),fmt('Econ',r.economy??rate(r.runs,r.balls)),fmt(r.dots,'Dots'),r.prevOver?'Last Over '+r.prevOver:''].filter(Boolean).slice(0,4)]
  if(k==='newbowl')return ['New Bowler',r.team||d.opponent,r.name,figures(r),r.career?[fmt(r.career.matches,'Matches'),fmt(r.career.innings,'Innings'),fmt(r.career.wickets,'Career Wkts'),fmt(r.career.best,'Best'),fmt(r.career.bowlAverage,'Avg'),fmt(r.career.economy,'Econ')].filter(Boolean).slice(0,4):[fmt(asOvers(r.balls),'Overs'),fmt(r.maidens,'Maidens'),fmt('Econ',r.economy??rate(r.runs,r.balls)),fmt(r.dots,'Dots')]]
  if(k==='out'||k==='recent')return [k==='out'?'Batsman Out':'Last Wicket',d.battingTeam,(d.out||r).name,fmt((d.out||r).runs,'Runs'),[fmt((d.out||r).balls,'Balls'),fmt((d.out||r).fours,'Fours'),fmt((d.out||r).sixes,'Sixes'),fmt('SR',rate((d.out||r).runs,(d.out||r).balls,100)),(d.out||r).how||(d.out||r).status,fmt('Fall',(d.out||r).fall)].filter(Boolean).slice(0,4)]
  if(k==='summary'){
   let rows=Object.values(d.innings||{}),v=rows[page-1]
   if(v)return ['Match Summary',v.title,v.team,v.score,[fmt(v.overs,'Overs'),fmt('Extras',v.extras),fmt('CRR',v.crr)]]
   return ['Match Summary',d.tournament,d.result,null,[rows.slice(0,2).map(v=>fmt(v.team,v.score)).filter(Boolean).join('   •   ')||vs]]
  }
  if(k==='potm')return ['Player Of The Match',p.team,p.name,p.stat,[p.detail||d.tournament||vs]]
  if(k==='ticker')return [['Toss',d.toss],['Tournament',info(d.tournament,d.ground)],['Partnership',info(fmt(a.a,a.aRuns),fmt(a.b,a.bRuns),fmt(a.runs,'Runs'))],['Boundaries',info(d.battingTeam,fmt(d.fours+d.sixes,'Boundaries'))],['Fours & Sixes',info(d.battingTeam,fmt(d.fours,'Fours'),fmt(d.sixes,'Sixes'))],['Bowler Analysis',info(b.name,figures(b),fmt(asOvers(b.balls),'Overs'))]][page]
 }
function model(s){
 if(!s||s.loaded===false||!ok(s.battingTeam)||num(s.score)==null||num(s.wickets)==null)return null
 let d=SCData.build(matchRows(s)),b=d?.bowler||{},a=[d?.striker,d?.partner]
 if(!a.some(Boolean)&&Array.isArray(s.batsmen))a=s.batsmen.filter(p=>ok(p?.name)&&p.striker==null&&!p.out&&!p.isOut&&p.status!=='OUT').slice(0,2)
 const balls=num(s.balls)??overBalls(s.overs),max=num(s.maxOvers??s.totalOvers)
 let chase=d?.inn>=2&&d?.need>0&&d.remaining>0&&!ok(d.result)&&num(s.target)>0&&d.w<10
 let crr=rate(s.score,balls)||num(s.runRate)
 let proj=!ok(d.result)&&d.inn===1&&d.w<10&&max>0&&balls>0&&balls<max*6?Math.round(+s.score*max*6/balls):null
 let stats=chase?['NEED',d.need,'OFF',d.remaining]:
 [ok(crr)?'CRR':'',crr,ok(proj)?'PROJ':d.target>0?'TGT':max>0?'OVERS':'',proj??(d.target>0?d.target:max)]
 const [l,r,m,n]=stats
 const par=x=>ok(x)?'('+x+')':''
 const view={extra:d.inn>=2&&num(s.target)>0?s.target:(d.inn??''),extraTitle:d.inn>=2&&num(s.target)>0?'TARGET':d.inn?'INNINGS':'',team:up(s.battingTeam),opp:ok(s.bowlingTeam)?'v  '+up(s.bowlingTeam):'',score:s.score+'/'+s.wickets,
 over:fmt(ok(s.overs)?s.overs:asOvers(balls),'OV'),bowler:clipName(b.name,10),fig:joinStat(b.wickets,b.runs,'–'),bo:par(asOvers(b.balls)),
 strike:!!d.striker,l,r,m,n,aux:[l,r,m,n].filter(ok).join(' '),short:[r,m,n].filter(ok).join(' '),
 chips:Array.isArray(s.thisOver)?s.thisOver.slice(-8).map(x=>up(x?.label??x?.value??x?.runs??x)):[]}
 for(let j=0;j<2;j++){
  const p=a[j]||{}
  view['b'+j]=clipName(p.name,10);view['r'+j]=num(p.runs);view['c'+j]=par(num(p.balls))
 }
 return view
}
function change(key,...args){
 if(!ok(now[key]))return
 const changedPlayer=/^[rc][01]$/.test(key)&&now['b'+key[1]]!==prior['b'+key[1]]||['fig','bo'].includes(key)&&now.bowler!==prior.bowler;roll(!changedPlayer&&ok(prior[key])?prior[key]:now[key],now[key],...args)
}
const tau=Math.PI*2, e=Math.exp, sin=Math.sin, cos=Math.cos, W='#fff',N='#091429', clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),fast=x=>1-(1-clamp(x))**4;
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
 save(()=>{if(!ok(s))return;s=String(s).trim().slice(0,130);C.font=z+'px '+(font==='B'?'SlimBarlow':'SlimInter');
 if(C.measureText(s).width>m*1.42&&s.length>9){let chars=Array.from(s);while(chars.length>3&&C.measureText(chars.join('')+'…').width>m*1.29)chars.pop();s=chars.join('')+'…'}C.textAlign=al;C.textBaseline='alphabetic';let metrics=C.measureText(s);let a=Math.min(1,m/metrics.width);C.translate(x,y);C.transform(a,0,-it,1,0,0);C.fillStyle=col;C.fillText(s,0,Math.round(z*(font=='B'?.342:.352)))})
}
function light(x,y,r,col='#ffe795',strength=1){
 save(()=>{C.globalAlpha*=clamp(strength);C.translate(x,y);C.scale(1,.38);let p=C.createRadialGradient(0,0,0,0,0,r);[W,col+'88',col+'22',col+'00'].forEach((a,i)=>p.addColorStop([0,.11,.35,1][i],a));ov(0,0,r,r,p);ov(0,0,r*1.25,1.9,H(-r,r*2,col+'00',W,col+'00'));C.rotate(1.57);ov(0,0,r*.8,1.35,H(-r,r*2,col+'00',W,col+'00'))})
}
function sheen(p,x,w=116,s=.34){clip(p,()=>{save(()=>{C.translate(x,0);C.transform(1,0,-.47,1,0,0);C.globalAlpha*=s;box(-w,0,w*2,180,0,H(-w,w*2,'#fff0','#fff6','#fffd','#fff0','#fff4','#fff0'))})})}
const names=['Sovereign Gold','Tidal Blue','Rosso GT','Jade Pavilion','Violet Pulse','Sunstrike','Monaco Pearl','Aurora Silk','Titanium Shift','Imperial Sapphire']
const accents=['#ffda81','#53f7ff','#ff655c','#82f9c7','#c39aff','#ffbf35','#ff7388','#fa9bdf','#d4ff57','#ffd274']
const backs=['#10162b','#052650','#1c1421','#003831','#1a1350','#1c1b2a','#0c254c','#21153f','#151b24','#051561']
let C,T,K,U,F;const compact=false
const y1=70,y2=110, gold='#ffda81', silver='#e4f3ff'
const bg=(...a)=>g(0,43,0,137,...a)
function blade(x,y,w,h,sl,b,l,d){return P([x+sl,y,x+w+sl,y,x+w-sl,y+h,x-sl,y+h],b,l,d)}
function flip(f,x=900){save(()=>{C.translate(x*2,0);C.scale(-1,1);f()})}
function pair(f,x=900){save(f);flip(f,x)}
function roll(a,b,x,y,z,w,c,ff='I',al='center',it=0,lag=0){
 const v=a===b?1:smooth((age-lag)/.295)
 if(!v||v===1)return tx(v?b:a,x,y,z,c,w,al,ff,it)
 save(()=>{C.clip(box(-5,y-.48*z,1810,z*.96,0));C.globalAlpha*=1-Math.pow(v,3)
 tx(a,x,y-z*v,z,c,w,al,ff,it)})
 save(()=>{C.clip(box(-5,y-.48*z,1810,z*.96,0));C.globalAlpha*=1-(1-v)**3;tx(b,x,y+z*(1-v),z,c,w,al,ff,it)})
}
function mark(x,w=156,y=90){
 save(()=>{C.shadowColor='#00000070';C.shadowOffsetY=2;C.shadowBlur=4;C.drawImage(brand,x-w/2,y-w*.188,w,w*.376)})
}
function bat(x,y,c){save(()=>{C.translate(x,y);C.rotate(.6);box(-5,-5,10,20,2,c);box(-2,-14,4,10,1,c)})}
function ball(x,y,r=12){save(()=>{C.translate(x,y);C.rotate(-.55+(age>=0&&age<.75?smooth(age/.75)*Math.PI:0))
let k=C.createRadialGradient(-4,-6,0,0,0,r);['#ffe1de','#ff354c','#cd002b','#780020'].forEach((a,i)=>k.addColorStop(i/3,a));let p=ov(0,0,r,r,k,'#fff4e8',1);clip(p,()=>{for(const i of [-2,1.5])line(i,-16,i,16,'#ffe2c9',1.25)})})}
function team(x,w,fg,b,it=0){
 tx(now.team,x,y1,34,fg,w,'center','B',it)
 tx(now.opp||now.aux,x,y2,28,b,w-4,'center','B',it)
}
function batters(x,w,a,b,c,it=0){
 if(now.strike && now.b0)bat(x+9,y1,c)
 for(let j=0;j<2;j++){
  if(!now['b'+j])continue
  const y=j?y2:y1
  tx(now['b'+j],x+29,y,33,a,w-150,'left','B',it)
  change('r'+j,x+w-84,y,31,49,a,'I','center',it,.06)
  change('c'+j,x+w-24,y,29,51,b,'B','center',it,.09)
 }
}
function bowl(x,w,a,b,it=0){
 if(now.bowler)ball(x+14,y1)
 tx(now.bowler,x+39,y1,34,a,w-39,'left','B',it)
 change('fig',x,y2,29,w-66,a,'I','left',it,.1)
 change('bo',x+w,y2,30,64,b,'B','right',it,.13)
}
function need(x,w,a,b,it=0){
 for(let j=0;j<2;j++){
  const l=j?'m':'l',k=j?'n':'r',y=j?y2:y1
  if(!ok(now[k]))continue
  const small=String(now[k]).length>=4
  tx(now[l],x,y,26,a,w*(small?.41:.48),'left','B',it)
  change(k,x+w,y,small?26:33,w*(small?.54:.45),b,'I','right',it,.14)
 }
}
function chips(x,w,fg,fill,ink,r=16,round=16,need=true){
 if(need&&now.aux)change('aux',x+w/2,69,27,w-3,fg,'B','center',0,.08)
 else if(now.chips.length)tx('THIS OVER',x+w/2,69,26,fg,w-10,'center','B')
 if(!now.chips.length)return
 const count=Math.max(6,now.chips.length)
 if(count>6)r=Math.min(r,w/(count*2.06))
 for(let i=0;i<count;i++){
 const n=now.chips[i]
 const xx=x+r+(w-2*r)*i/(count-1),yy=110
 const v=!n?0:prior.chips?.[i]===n?1:smooth((age-.08)/.32)
 const high=n==='6'&&K!==2?'#ffcc52':n==='W'?'#c51230':fill
 box(xx-r,yy-r,2*r,2*r,round,null,fg,1.1)
 if(!v)continue
 if(n!=='0'){
 let rad=(1+.13*sin(v*Math.PI))*r*v
 box(xx-rad,yy-rad,2*rad,2*rad,round,high)
 }
 if(v>.5)tx(n,xx,yy,count===6?22.5:Math.min(22.5,r*1.85),n==='0'?fg:n==='W'?W:n==='6'&&K!==2?N:ink,r*1.7,'center','I')
 }
}
function score(x,w,a,b,it=0,ff='I',y=75,z=52){
 change('score',x,y,z,w,a,ff,'center',it)
 change('over',x,y+42,25,w-12,b,'I','center',it,.04)
 if(F>0)light(x+w*.5+8,y+9,45,accents[K],F)
}
function diamonds(p,x,y,w,h,c,n=9){
 clip(p,()=>{for(let i=0;i<n;i++){let a=x+w*i/n,b=a+w/n,m=a+w/n*(1+.57*sin(i*8.7)),z=y+h*(.5+.4*sin(i*2.87));let col=[c,'#ffffff','#000623','#ffffff']
 for(let j=0;j<3;j++){save(()=>{C.globalAlpha*=.13+.24*(1+sin(T*2.7+i*7.4+j*5))/2;P([[a,y,b,y,m,z],[a,y,m,z,a,y+h],[a,y+h,b,y+h,m,z]][j],col[(i+j)%4])})}
 }})
}
function gloss(p,shift=0){sheen(p,((T+shift)%4.65)*550-320,115,.145)}
function metallic(x,w,a='#956322',b='#ffdf93',c='#fffbe1'){return H(x,w,a,b,c,a,c,b,a)}
function lined(p,x,w,col,space=13,sl=28){
 clip(p,()=>{for(let k=x;k<=x+w;k+=space)line(k-sl,142,k+sl,39,col,1.3)})
}
function tag(){
 const accent=accents[K],base=backs[K],rim=H(597,606,accent,W,accent,W,accent)
 let v=fast((T-.33)/.54)
 if(!v)return
 save(()=>{
 C.globalAlpha*=v;C.translate(0,(1-v)*37)
 C.clip(box(580,0,640,48,0))
 let shape
 if([1,3,6,7].includes(K))shape=box(603,3,594,64,28,bg(base,base),rim,2.3)
 else if([4,8].includes(K))shape=P([603,20,620,3,1180,3,1197,20,1197,52,603,52],base,rim,2.2)
 else shape=P([594,50,616,3,1184,3,1206,50],base,rim,2.3)
 save(()=>{
 let phase=T%18
 // 3.9 s alternate in an 18 s on-air cycle. Compact comparison reels use a shorter hold.
 const u=smooth((phase-(compact?2.13:6.28))/.36)*(1-smooth((phase-(compact?4.04:10.38))/.36))
 const txt=1-u, url=fast((phase-.72)/.65)*(1-smooth((phase-(compact?2.06:6.2))/.31))+fast((phase-(compact?4.46:10.78))/.6)
 line(953,12,953,36,'#ffffff73',1.6)
 save(()=>{
 C.clip(box(620,6,327,35,0))
 save(()=>{
 C.globalAlpha*=txt*smooth((T-.34)/.35)
 C.translate(0,-39*u)
 tx('Free Overlays, Visit',711,24,24,W,166)
 })
 if(url>0){
 save(()=>{
 C.clip(box(799,5,143,36,0))
 C.globalAlpha*=url
 C.translate(0,34*(1-url))
 tx('sixcast.in',870,23.5,26.5,accent,132,'center','I')
 })
 let k=(phase-(phase<2?1.04:compact?4.72:11.1))/.58
 if(k>0&&k<1)light(811+122*k,35,30,accent,sin(k*Math.PI)*.86)
 }
 save(()=>{
 C.globalAlpha*=u;C.translate(0,36*(1-u))
 // Keep the original logo intact.
 if(K===4)tx('Cricket Overlays',783,24,25,W,138);else mark(782,89,23.7)
 for(let j=0;j<2;j++){
 let x=j===0?631:K===4?868:846
 let dir=1-j*2
 for(let k=0;k<3;k++){
 const w=(K===4?59:82)-k*14,xx=x+(j?0:14*k)
 box(xx,18+k*5,w,k===0?2:1.5,.5,H(xx,w,j?accent:accent+'00',j?accent+'00':accent))
 }
 let xv=x+(K===4?31:40)+dir*sin(T*3.3)*21
 light(xv,19,22,accent,.9)
 }
 })
 })
 C.clip(box(960,6,226,35,0))
 save(()=>{C.globalAlpha*=txt*smooth((T-.54)/.33);C.translate(0,38*u);tx('Live Scores via CricHeroes',1070,24,24,W,210)})
 save(()=>{C.globalAlpha*=u;C.translate(0,-38*(1-u));box(975,12,14,24,3,null,accent,2);line(980,32,984,32,accent,1.5);tx('Free Score Strip On Mobile',1088,24,23.5,W,187)})
 })
 sheen(shape,((T+.25)%5)*354+307,62,.14)
 })
}
function sovereign(){
 const soft='#ffe7b6',rim=metallic(0,1800),mid='#121630'
 let a=P([4,45,1796,45,1756,135,44,135],bg('#39405f','#121a38','#050a1c','#121832'),rim,3)
 lined(a,0,1800,'#ffffff09',9,19)
 pair(()=>{
 let wing=P([4,45,64,45,76,135,44,135],metallic(4,90))
 diamonds(wing,2,45,95,90,gold,3)
 for(let i=0;i<3;i++){
 let k=27*i;P([624+k,45,679+k,45,797+k*.5,138,739+k*.5,138],g(655+k,105,683+k,62,'#784119','#fff3ba','#d28e36','#fffcee','#a66b12'),'#634500',1)
 }
 P([684,44,751,44,798,132,778,132],g(707,47,734,109,'#fffbdc','#ffdb85','#cc7503'))
 light(692+46*(1+sin(T*2)),76+27*sin(T*2),40,gold,.81)
 })
 let hub=P([722,44,1078,44,1022,142,778,142],bg('#ffedb5','#ffda7d','#d69a3b','#fff1a9'),metallic(740,320),3)
 pair(()=>{for(let i=0;i<4;i++)line(742+i*4,51,793+i*4,136,'#91521555',1.4)})
 team(217,223,W,soft);slash(345,gold+'94');batters(364,254,W,soft,gold)
 score(900,198,mid,'#38210c',.075)
 bowl(1180,151,W,soft);slash(1351,gold+'94');chips(1370,193,soft,gold,N,14.3);slash(1580,gold+'aa')
 mark(1652,118)
 gloss(a);sheen(hub,680+(T%3)*192,65,.32);light(876+76*sin(T*2),141,54,gold,.88)
}
function tidal(){
 let navy='#001942',blue='#045bc1',ice='#60f2fa'
 let a=box(4,44,1792,92,46,bg('#faffff','#f1faff','#cceaff'),ice,2)
 clip(a,()=>{
 let phase=sin(T*2)*15
 poly('M0 30H590 Q555 73 526 94 T412 155H0Z',H(0,590,'#012558','#035cb0','#09d8ed','#43fffc'))
 poly('M0 33H550 Q495 117 404 139H0Z',H(0,560,'#031851','#073991','#062b6d'))
 for(let i=0;i<11;i++)poly('M'+(-12+i*17)+' 152 Q'+(250+phase)+' '+(142-i*4)+' '+(555+phase+i*4)+' 29',null,'#5eedff30',1.2)
 poly('M1510 145 Q1550 108 1588 40H1810V150Z',H(1510,270,'#2af6ee','#0365e1','#033088'))
 poly('M1540 146 Q1599 85 1615 40H1810V150Z',H(1560,240,'#053988','#020e30'))
 })
 team(141,197,W,ice,.05)
 let p=poly('M253 137 Q290 20 424 42 L537 42 Q508 143 362 143H253Z',bg('#bbffff','#33f4f1','#19c4ea'),W,2.3)
 score(396,145,navy,navy,.09,'B',75,56)
 batters(562,270,navy,blue,blue);slash(853,'#1158ab91',10)
 bowl(878,172,navy,blue);slash(1076,'#1158ab91',10);chips(1103,218,navy,blue,W,15.5,16,false)
 slash(1349,'#1158ab91',10);need(1370,138,blue,navy);mark(1673,160)
 gloss(a);sheen(p,255+(T%2.5)*146,45,.4);light(512+16*sin(T*3),61-16*sin(T*3),50,ice,.8)
}
function rosso(){
 const red='#e70035',ink='#10182b'
 let p=P([46,43,1796,43,1754,137,4,137],bg('#fff','#fff','#dae0eb'),'#fff',2)
 clip(p,()=>{
 blade(4,43,758,96,21,bg('#293148','#101427','#090e1b'));lined(p,0,430,'#ffffff0b',6,22)
 blade(488,43,242,96,21,g(488,55,690,129,'#94072c','#ff1727','#f80335','#a20031'))
 blade(1556,43,268,96,21,bg('#ff4854','#eb002b','#ae002a'))
 for(const x of [0,740,1543])for(let j=0;j<3;j++)blade(x+10*j,41,6,98,22,x?ink:W)
 for(let j=0;j<5;j++)blade(427+13*j,41,10,98,22,j==4?W:j==3?'#ff4257':j==2?red:'#ffffff22')
 for(let j=0;j<7;j++)blade(1+j*9+(T*39)%9,42,5,97,22, j%2?'#fd1c46':'#ad1532')
 })
 mark(141,122)
 slash(220,'#ffffff99',18);team(330,182,W,'#ffa4a8',.12)
 score(608,179,W,W,.125)
 batters(806,260,ink,red,red,.095);slash(1083,'#222d5c77',7);bowl(1107,162,ink,red,.095)
 slash(1290,'#222d5c77',7);chips(1316,191,ink,red,W,14.3,3,false)
 need(1605,113,W,W,.09)
 for(let j=0;j<2;j++){const x=45+((T*595+j*983)%1614);box(x,j?135:42,112,3,1,H(x,112,'#ff7b8000',red,W));light(x+110,j?135:43,31,'#ffc2bd')}
 gloss(p)
}
function jade(){
 const ink='#003732',leaf='#08705c',pearl='#fff7db',cool='#8affe0',solid='#053e36'
 const rim=metallic(0,1800,'#ce913d','#ffe5a2','#fffaca')
 const base=box(6,44,1788,92,45,bg('#fff3cd','#fffef4','#fffef4','#efdca8'),rim,3)
 clip(base,()=>{
 pair(()=>{
 const cap=poly('M-18 40H405 C340 59 380 119 300 142H-18Z',bg('#0d7169','#014638','#002522'),gold,3)
 clip(cap,()=>{
 for(let j=0;j<14;j++){let d=j*7+sin(2*T)*3;poly('M'+(40+d)+' 158Q'+(-33+d)+' 103 '+(32+d)+' 20',null,'#ffeea22c',1.5)}
 })
 for(let j=0;j<4;j++){let k=5*j
 poly('M'+(313+k)+' 141 C'+(383+k)+' 116 '+(337+k)+' 65 '+(404+k)+' 38',null,j%2?ink:'#c4983d',2.4)}
 })
 let e=box(732,37,336,112,54,bg('#106952','#023932','#001e19'),rim,3.5)
 clip(e,()=>{
 pair(()=>{
 for(let j=0;j<9;j++)ov(772+2*j,95,31-j*2,67,null,'#70e8b256',1.1)
 })
 })
 })
 // Gold filigree around the centre
 pair(()=>{
 for(let i=0;i<3;i++){
 let d=723-i*8
 poly('M'+(d+45)+' 43 Q'+(d-8)+' 89 '+(d+45)+' 137',null,i===1?'#11705b':'#c3a053',2)
 }
 })
 const outer=box(18,52,1764,76,38,null,'#ffedb563',1.1)
 team(184,224,W,cool);batters(415,284,ink,leaf,leaf)
 score(900,187,pearl,cool,0,'I',76,50)
 bowl(1104,154,ink,leaf);slash(1281,'#297a6a77');need(1293,99,leaf,ink)
 const cut=bg('#0b6551','#023831','#022416')
 
 chips(1467,159,pearl,cool,ink,12.45,14,false)
 slash(1638,'#f5df9a88');mark(1706,112)
 gloss(base);pair(()=>{light(775+34*sin(T*1.67),134,39,gold,.72)})
}
function violet(){
 const lit='#8ffeff',pale='#e0d4ff',v='#35187d',ink='#170f47'
 const rim=H(0,1800,lit,'#c69aff','#eac3ff','#9ba0ff','#ff7afe',lit)
 const p=P([7,90,50,44,1750,44,1793,90,1750,136,50,136],bg('#312477','#171046','#0b0b34','#251656'),rim,2)
 clip(p,()=>{
 pair(()=>{
 const rt=C.getTransform().a<0;const plate=P([55,43,rt?258:313,43,rt?240:269,137,55,137,13,90],g(12,120,243,14,'#4137b7','#dddaff','#daaeff','#b8e2ff'),rim,1.7)
 for(let j=0;j<8;j++){
 let x=rt?243+j*1.85:278+7*j
 line(x,136,x+(rt?17:42),44,j===0||j===7?lit:'#af97ff',j===0?6:j%2?2:1)
 }
 for(let j=0;j<11;j++){
 const x=41+j*20
 line(x,136,x+34,45,'#ffffff3f')
 }
 for(let j=0;j<4;j++)P([3+j*9,90,46+j*9,44,55+j*9,44,11+j*9,90,55+j*9,136,46+j*9,136],j%2?'#948aff':'#4f37be')
 })
 const s=box(722,43,356,94,40,H(722,356,'#5908da','#4429cc','#8a2dfa','#520ac4'))
 for(let i=0;i<22;i++){
 let pos=740+i*15
 let h=6+6*(1+sin(3*T+i*.8))
 box(pos,43,7,h,1,i%3?lit+'50':'#f4b8ffcc')
 box(1793-pos,137-h,7,h,1,i%3?'#d079ffad':lit+'65')
 }
 })
 const med=P([731,90,773,42,1027,42,1069,90,1029,138,771,138],bg('#4931a3','#25135e','#0c0f32'),rim,2)
 pair(()=>{
 for(let j=0;j<4;j++){
 let x=685+j*12+(T*34)%12
 let c=H(x,58,'#00e9ff','#9883ff','#fc8aff')
 save(()=>{C.globalAlpha*=sin((j+T*34%12/12)*.785);P([x,90,x+40,44,x+50,44,x+10,90,x+50,136,x+40,136],c)})
 }
 })
 score(177,153,ink,'#362975',.095,'B',75,55)
 team(522,244,W,lit,.08)
 mark(900,172)
 batters(1120,241,W,lit,lit);slash(1374,'#d9c6ff80')
 bowl(1385,131,W,pale)
 chips(1571,154,ink,v,W,12.8,4,true)
 gloss(p);light(805+148*((T*.52)%1),43,40,lit,.8);light(965-145*((T*.52)%1),137,38,'#a8afff',.82)
}
function sun(){
 const ink='#12132c',tangerine='#ff8400',sun='#ffe949',peach='#ffbe54'
 let b=blade(43,44,1714,92,34,bg('#ffdc5a','#ffaf1b','#ff9615'),sun,2)
 clip(b,()=>{
 let dark=blade(312,42,777,96,34,bg('#313153','#15142e','#100e28'))
 let dark2=blade(1363,42,440,96,34,bg('#302345','#15142e','#100e28'))
 for(let i=0;i<7;i++){
 let dx=i*6
 line(81+dx,44,12+dx,136,i%2?W:'#060c24',i===1?7:2)
 line(1788-dx,44,1719-dx,136,i%2?'#ee8418':'#fff',i===1?7:2)
 }
 let d=blade(773,39,259,102,35,H(740,280,'#e25100','#ff8825','#ffdc26','#ff9005'))
 clip(d,()=>{for(let j=0;j<44;j++)save(()=>{C.translate(897,94);C.rotate(T*.16+j*tau/44);P([0,0,207,0,207,13],'#fff9ab42')})})
 for(const x of [305,761,1045,1360])for(let j=0;j<3;j++)blade(x+j*7,42,4,96,35,j%2?'#ffac34':W)
 
 })
 // Broken speed stripes at both ends
 save(()=>{for(let i=0;i<3;i++){
 let x=6+i*10
 P([x,123,59+x,44,65+x,44,x+7,123],i===1?'#ff6700':sun)
 }})
 team(201,170,ink,ink,.105)
 batters(360,290,W,peach,sun,.1);for(let j=0;j<4;j++)blade(675+j*11,58,6,64,22,j===Math.floor(T*4)%4?sun:'#ffffff3a')
 score(904,165,ink,ink,.15)
 bowl(1126,167,ink,ink,.08)
 chips(1408,162,W,sun,N,12.7,3,true);slash(1583,'#ffffffaa',9)
 mark(1646,106)
 gloss(b);for(let i=0;i<3;i++){let x=146+((T*630+520*i)%1470);box(x,43,110,3,0,H(x,110,'#fff0',sun,W));light(x+98,44,35,sun,.77)}
}
function pearl(){
 const navy='#0b2350',red='#cf002e',ruby='#ff2445',ice='#b9dcff'
 let p=box(5,45,1790,90,45,bg('#cfd7e1','#ffffff','#f8faff','#c0cddb'),'#f8faff',3)
 clip(p,()=>{
 let mid=box(743,37,314,112,56,H(743,314,'#ba0022','#ff3656','#a00018'))
 pair(()=>{
 let cc=box(-27,44,225,94,47,bg('#213e73','#071e48','#07132d'))
 clip(box(144,40,120,101,0),()=>{for(let j=0;j<4;j++)ov(144+j*7,90,61,60,null,j===0?ruby:j===1?navy:'#b5c7d7',j===0?5:1.4)})
 for(let j=0;j<3;j++)ov(801-j*8,90,65,68,null,j===2?ruby:navy,j===2?3:1.4)
 })
 })
 let hub=box(757,41,286,98,49,bg('#2a4578','#12295a','#030e25'),W,2)
 pair(()=>{save(()=>{C.setLineDash([5,3.5]);C.lineDashOffset=-T*14;poly('M818 47 C780 47 780 133 818 133',null,'#f2f9ffbc',2.3);poly('M811 47 C772 47 772 133 811 133',null,'#f2f9ffbc',2.3)})})
 mark(108,126)
 team(340,211,navy,red);slash(459,'#36568777');batters(471,241,navy,navy,red)
 score(900,164,W,ice)
 bowl(1093,141,navy,red);slash(1247,'#36568780');chips(1260,188,navy,red,W,14,16,false)
 slash(1461,'#36568780')
 need(1634,112,ice,W)
 tx(now.extraTitle,1518,69,24,navy,84)
 tx(now.extra,1518,111,31,red,88,'center','I')
 gloss(p);light(834+150*smooth(T%3/3),42,46,'#a3d7ff',.95)
}
function silk(){
 const dark='#200c46',cyan='#63ffff',pink='#ff88cf',berry='#9e125e'
 const edge=H(0,1800,cyan,'#f9f4ff','#ff65bf',W,cyan,'#e4c5ff','#f458d2')
 const root=poly('M7 45H1660 Q1767 45 1793 135H140 Q32 135 7 45Z',H(0,1800,'#110f42','#152a60','#120f3c','#463479','#39134f','#580d49','#2d1149'),edge,2)
 clip(root,()=>{
 let q=sin(T*1.8)*22
 for(let j=0;j<26;j++){
 let u=j*3
 poly('M6 '+(41+u)+' Q122 '+(84+u+q)+' 340 '+(165-u)+' T975 '+(89+u)+' T1810 '+(30+u),null,j%3===0?'#fcbbff2e':'#7de5ff1b',1.2)
 }
 const w=poly('M438 137 C530 118 494 43 661 43 H1193 Q1235 132 1320 138Z',H(450,870,'#62fcfd','#d7fafb','#f5faff','#fffaff','#ffddf2','#ff70cb'))
 poly('M1190 43 C1280 86 1220 135 1370 138L1300 141 C1226 123 1220 76 1190 43',g(1250,46,1210,117,'#f8b4ef','#db178c','#fffff3'))
 for(let j=0;j<9;j++){
 let a=j*5
 poly('M'+(395+a)+' 137 C'+(498+a)+' 118 '+(467+a)+' 43 '+(610+a)+' 43',null,j===8?cyan:'#b4faff8a',j===8?5:1)
 }
 for(let j=0;j<4;j++){let u=j*10;poly('M'+(208+u)+' 134 Q'+(177+u)+' 90 '+(218+u)+' 42',null,j%2?cyan:'#48ade4',1.3)}
 })
 mark(116,124)
 team(354,205,W,cyan,.08)
 batters(567,268,dark,berry,berry,.045)
 slash(855,'#7754bba0',10);bowl(877,160,dark,berry)
 slash(1059,'#7754bba0',10);need(1080,112,dark,berry)
 chips(1330,165,W,pink,dark,12.85,14,false)
 let plate=poly('M1493 143 Q1530 128 1528 93 Q1526 41 1617 38 Q1751 29 1793 135 Q1617 149 1493 143Z',g(1553,122,1782,49,'#92006d','#ff1682','#c30070','#5d0561'),edge,2.5)
 clip(plate,()=>{for(let j=0;j<11;j++){let u=6*j+sin(T*2.5)*4
 poly('M'+(1677+u)+' 22 Q'+(1790+u)+' 128 '+(1631+u)+' 158',null,'#ffd6ec67',2)}})
 score(1633,152,W,'#fff0fd',.11,'B',76,55)
 gloss(root);sheen(plate,1464+(T%3)*153,69,.22);light(510+19*sin(T*3),103-19*sin(T*3),39,cyan)
}
function titanium(){
 const lightInk='#131926',zest='#dbff55',steel='#cedaeb'
 const edge=H(0,1800,'#8392a6','#f3f9ff','#6a7a8a',W,'#576776','#fefefe','#627180')
 const p=P([6,60,21,44,1778,44,1794,61,1794,121,1778,136,21,136,6,120],bg('#333b47','#161c26','#0e141e','#1e242d'),edge,2)
 clip(p,()=>{
 let sideP=P([233,42,572,42,538,138,199,138],bg('#ffffff','#c6d5e2','#96a9bd'))
 let far=P([1197,42,1438,42,1404,138,1163,138],bg('#ffffff','#c6d5e2','#96a9bd'))
 pair(()=>{
 for(let j=0;j<13;j++){
  let y=43+j*8
  let x=10+Math.abs(j-6)*2
  box(x,y,16,4,1,Math.abs(j-6)<2+3*(1+sin(T*2.8))?zest:'#616e7e')
 }
 })
 for(const x of [213,554,1181,1421,1630])for(let j=0;j<3;j++)blade(x+j*6-8,44,3,92,17,j===1?'#a5b6c6':'#354457')
 for(let i=0;i<20;i++) {let xx=871+i*12
 line(xx,43,xx-28,137,'#bee5ff33',2)}
 })
 const body=P([861,48,905,38,1071,38,1109,57,1076,139,1043,144,858,144,825,131],metallic(825,280,'#647384','#a8b5c4','#faffff'),W,1.8)
 for(let j=0;j<5;j++){blade(1102+j*13,58,6,64,12,j===Math.floor(T*3)%5?zest:steel+'44')}
 let inner=P([871,49,1087,49,1058,132,840,132],bg('#fbffb7','#ddff55','#c6f828'),lightInk,2)
 for(let j=0;j<27;j++){
 let x=886+j*7
 box(x,41,4,5,1,j<(T*12)%28?zest:'#131922')
 box(x-17,135,4,6,1,j<(T*12)%28?zest:'#131922')
 }
 mark(114,132)
 team(385,242,lightInk,'#2f3a4b')
 batters(586,227,W,zest,zest)
 score(965,157,lightInk,lightInk,.04,'I',76,49)
 // Inner plate displays a wide score with its over count
 bowl(1214,152,lightInk,'#2f3a4b')
 chips(1444,154,W,zest,lightInk,12,3,false);need(1650,102,steel,zest)
 gloss(p);sheen(inner,805+(T%4)*110,44,.3)
}
function sapphire(){
 const blue='#1236a4',ice='#b6edff',royal='#02124d'
 const rim=metallic(0,1800,'#c17929','#ffe998','#fff8d7')
 const z=P([6,89,45,43,1755,43,1794,89,1755,137,45,137],bg('#296bdf','#0f3dae','#04197e','#031461'),rim,3)
 clip(z,()=>{
 for(let i=0;i<48;i++){let xx=i*40
 line(xx+9,44,xx-28,140,'#aaf4ff0b',14)}
 pair(()=>{
 let j=P([6,90,45,43,120,44,103,88,119,137,44,137],H(0,130,'#0a38bb','#2cc4fc','#220994','#0279da'))
 diamonds(j,9,42,115,102,'#4fdaff',5)
 for(let a=0;a<3;a++)P([98+a*11,42,83+a*11,90,98+a*11,138,106+a*11,138,91+a*11,90,106+a*11,42],a===1?'#84bffc':rim)
 })
 pair(()=>{
 for(let i=0;i<6;i++){
 let k=i*6,dy=i*13
 let x=619+14*i+4*sin(T*1.7)
 P([x,44+dy,787,44+dy,835,115+dy,692+k,99+dy],g(x,52+dy,776,76+dy,'#c18521','#fff2b3','#e19520','#ffffd2','#926423'),'#724815',1)
 }
 })
 })
 let face=P([698,42,1102,42,1038,135,900,149,762,135],metallic(698,404),rim,2.2)
 let gem=P([727,43,1073,43,1027,131,900,144,773,131],H(729,340,'#419fff','#091979','#02054b','#081772','#3eb5ff'),W,2)
 diamonds(gem,732,43,336,101,'#2199ff',9)
 let throne=P([778,43,1022,43,998,132,900,142,802,132],bg('#2341a3','#031452','#051551','#010a3c'),rim,2)
 pair(()=>{let x=765;let b=P([x,89,x+19,65,x+38,89,x+19,112],H(x,38,'#cc9134','#ffffbd','#cd7013'),gold,1);diamonds(b,x,64,38,48,'#d28127',3);light(x+19,89,34,gold,.45+.45*sin(T*3))})
 team(249,216,W,gold);slash(375,'#97f0ff96');batters(386,220,W,ice,gold)
 score(900,163,W,gold,.06,'I',76,50)
 bowl(1192,141,W,ice);slash(1346,'#97f0ff96');chips(1356,156,gold,ice,N,12.2,14)
 slash(1523,'#97f0ff96');mark(1595,122)
 gloss(z);light(900+sin(T*1.6)*86,142,44,gold)
}

function draw(i,t,ctx){
 C=ctx;K=i;T=t;U=fast(t/.67);F=prior.score===now.score?0:Math.max(0,1-Math.abs(.25-age)*4)
 C.clearRect(0,0,1800,154);C.lineJoin='round'
 save(()=>{
 C.globalAlpha=U;C.translate(0,22*(1-U))
 C.clip(box((i%3===0?900:i%3===1?0:1800)*(1-U),0,1800*U,154,0))
 ;[sovereign,tidal,rosso,jade,violet,sun,pearl,silk,titanium,sapphire][i]() // upar promo tab hata, logo patti ke andar hai
 })
 
}
function skin(){
 const [ink,base,cap,paper,type,deep,shine]=[
 ['#070e21','#222c4c','#ffe3a0','#131b35',W,'#ffc857','#f2ae42'],
 ['#021634','#05478c','#67ffff','#e8faff','#001942','#075cb2','#3cffff'],
 ['#111627','#292b40','#ff7485','#fefefe','#10182b','#c40027','#ff1538'],
 ['#002f28','#095948','#ffe2a7','#fff8e1','#003732','#06675d','#89ffd9'],
 ['#110c36','#392080','#99ffff','#211854',W,'#ebadff','#c494ff'],
 ['#111126','#332542','#ffd548','#ffcf56','#171022','#572000','#ff8f0e'],
 ['#071630','#153467','#d4eaff','#fafbff','#0a214f','#ca002d','#fc3354'],
 ['#190b37','#4c144b','#94fcff','#faefff','#210e46','#9e045e','#ff4bc4'],
 ['#0e131d','#303b4d','#dbff55','#181e28',W,'#dbff55','#c2ddfa'],
 ['#03104c','#103495','#ffe09b','#071f72',W,'#ffd662','#60beff']][K]
 const rim=[0,3,9].includes(K)?metallic(0,370):H(0,410,cap,shine,W,cap,shine)
 return {ink,base,cap,paper,type,deep,alt:deep,shine,rim}
}
function shell(w,h,b,l,edge=2){
 if([1,3,6].includes(K))return box(0,0,w,h,Math.min(K===3?34:44,h*.45),b,l,edge)
 if(K===7)return poly('M0 0 H'+(w-61)+' Q'+w+' 0 '+w+' 60 V'+h+' H65 Q0 '+h+' 0 '+(h-60)+'Z',b,l,edge)
 let a=K===2?34:K===5?43:K===9?33:K===0?13:23
 if(K===2||K===5)return P([a,0,w,0,w-a,h,0,h],b,l,edge)
 if(K===8)return P([a,0,w,0,w,h-a,w-a,h,0,h,0,a],b,l,edge)
 return P([a,0,w-a,0,w,a,w,h-a,w-a,h,a,h,0,h-a,0,a],b,l,edge)
}
function edges(w,h,s){
 for(let r=0;r<2;r++)save(()=>{
 C.translate(w*r,0);C.scale(r?-1:1,1)
 const band=metallic(0,56)
 if(K===0){
  for(let i=0;i<4;i++)P([i*13,0,i*13+11,0,i*10-15,61,i*10-25,61],band)
  P([0,h,49,h,4,h-56],band)
 }else if(K===1){
  for(let j=0;j<7;j++)ov(-35,39,90-j*6,76,null,j===0?s.cap:'#27dfeeaa',j===0?5:1.2)
  for(let j=0;j<6;j++)ov(-40,h-23,85-j*6,57,null,s.cap,1.5)
 }else if(K===2||K===5){
  save(()=>{
   if(r){C.translate(0,h);C.scale(1,-1)}
   for(let j=0;j<4;j++){let x=49-j*11;P([x,0,x+8,0,x-32,65,x-40,65],j===1?W:s.shine)}
   for(let j=0;j<4;j++)line(6+10*j,h,30+10*j,h-59,j===1?W:s.shine,5)
   if(K===5)for(let j=0;j<14;j++)line(0,105,54,63+j*7,'#ff900958',3)
  })
 }else if(K===3){
  for(let j=0;j<6;j++)ov(-8,45,58-j*6,84,null,j%2?s.shine:s.cap,1.3)
  for(let j=0;j<4;j++)ov(-7,h-12,57-j*8,62,null,band,1.4)
 }else if(K===4){
  for(let i=0;i<3;i++){let x=i*12-1;P([x,0,x+9,0,x+34,31,x+9,62,x,62,x+25,31],H(0,55,s.shine,'#761cf4',s.cap))}
  for(let j=0;j<7;j++)box(7+7*j,h-17-j,4,20,1,j%2?s.shine:s.cap)
 }else if(K===6){
  for(let j=0;j<3;j++)ov(-23,24,78-j*8,78,null,j===1?s.shine:W,j===1?5:2)
  save(()=>{C.setLineDash([6,3]);ov(-14,h-17,58,66,null,W,2);ov(-14,h-17,64,72,null,W,2)})
 }else if(K===7){
  for(let j=0;j<6;j++){const a=15+j*6;poly('M'+a+' 0 Q'+(a-32)+' 42 '+a+' 75',null,j%2?s.shine:s.cap,2)
  poly('M'+a+' '+h+' Q'+(a-25)+' '+(h-33)+' '+a+' '+(h-62),null,s.shine,2)}
 }else if(K===8){
  for(let j=0;j<7;j++)box(13,9+7*j,19+2*Math.min(j,6-j),4,1,j%3?s.cap:s.shine)
  for(let j=0;j<5;j++)blade(9+10*j,h-21,5,22,4,j%2?s.cap:s.shine)
 }else{
  const a=P([0,0,31,0,55,31,31,62,0,62],band)
  diamonds(a,0,0,56,63,s.shine,5)
  for(let j=0;j<4;j++)P([0,h-15*j,48-j*5,h-15*j,31-j*5,h-15*j-12,0,h-15*j-12],band)
 }
 })
}
function plate(w,h,mid,paint){
 const s=skin(),p=shell(w,h,s.ink)
 clip(p,()=>{
 box(0,0,w,h,0,g(0,0,w,0,s.base,s.ink,s.base,s.ink))
 box(0,62,w,mid,0,s.paper)
 if(K===5)box(0,62,w,mid,0,H(0,w,'#ffaa23','#ffe36b','#ffb525'))
 line(0,62,w,62,s.cap,2);line(0,62+mid,w,62+mid,s.cap,2)
 edges(w,h,s)
 paint(s)
 })
 shell(w,h,null,s.rim,3)
}
function table(k,d){
 const xi=k==='xi',a=xi?null:d.innings[k[1]],w=800
 for(let j=0;j<2;j++)save(()=>{
 C.translate(j?974:146,149)
 plate(w,777,650,s=>{
 let rows=xi?(j?d.xiB:d.xiA):(j?a.bowling:a.batting)
 tx(xi?'Playing XI':j?'Bowling':'Batting',69,30,35,W,180,'left')
 tx(up(xi?(j?d.teamB:d.teamA):(j?a.versus:a.team)),731,30,35,s.cap,450,'right')
 box(0,64,w,54,0,s.base)
 let cols=j?['O','M','R','W','Econ']:['R','B','4s','6s','SR'],xs=[389,462,526,589,685]
 tx(xi?'No.':j?'Bowler':'Batter',62,90,22,W,131,'left','I')
 if(xi)tx('Player',160,90,22,W,260,'left','I')
 else cols.forEach((v,i)=>tx(v,xs[i],90,22,W,76,'center','I'))
 rows.slice(0,11).forEach((r,i)=>{
 let y=145+53.5*i
 if(i%2)box(0,y-26,w,53,0,s.type===W?'#fff1':'#07172c0d')
 if(xi){tx(String(i+1).padStart(2,'0'),63,y,29,s.alt,54,'left','I');tx(r,160,y,31,s.type,580,'left','I');return}
 tx(r.name,62,y,32,s.type,275,'left')
 if(r.status==='YET_TO_BAT'){tx('Yet To Bat',531,y,24,s.alt,334);return}
 let stats=j?[r.overs,r.maidens,r.runs,r.wickets,r.economy??rate(r.runs,r.balls)]:[r.runs,r.balls,r.fours,r.sixes,rate(r.runs,r.balls,100)]
 stats.forEach((v,k)=>tx(v,xs[k],y,30,k===(j?3:0)?s.alt:s.type,k===4?100:60))
 })
 tx(xi?d.tournament||'Playing XI':[a.title,a.score,fmt(a.overs,'OV')].filter(ok).join('   •   '),61,744,29,W,503,'left')
 C.drawImage(brand,590,719,136,51)
 })
 })
}
function card(cv,k,d,page,idx){
 C=cv.getContext('2d');K=idx;T=0;C.lineJoin="round"
 if(k==='xi'||/^i[1-4]$/.test(k))return table(k,d)
 let [title,tag,name,value,details=[],vs]=content(k,d,page)
 if(k==='ticker'){
 // SCManual places the ticker 166px up when compositing it.
 C.translate(237,850);let s=skin()
 let path=shell(1446,90,H(0,1446,s.base,s.ink,s.base),s.rim,3)
 clip(path,()=>{box(0,0,336,90,0,s.ink);edges(1446,90,s);line(336,0,336,90,s.cap,3)
 tx(title,191,44,34,s.cap,245);tx(tag,365,45,34,W,851,'left');C.drawImage(brand,1232,17,148,56)})
 return
 }
 const small=['striker','partner','bowler','last','duck','newbat','newbowl','retbowl','out','recent'].includes(k),right=k==='last'||k==='bowler'||k==='newbowl'||k==='retbowl'
 let w=small?822:1190
 C.translate(k==='duck'||!small?(1920-w)/2:right?947:151,563)
 plate(w,205,84,s=>{
 tx(title,69,29,34,s.cap,small?235:381,'left')
 tx(tag,w-232,30,28,W,small?248:480,'right')
 C.drawImage(brand,w-202,7,130,49)
 if(k==='overnow'){
  SCPlus.boxes(C,d,63,65,w-452,78,s.type,'SlimInter')
  tx(value,w-67,104,44,s.alt,280,'right','I')
 }else if(vs){
 tx(name,67,103,39,s.type,441,'left','I')
 tx(value,w-67,103,39,s.type,441,'right','I')
 box(w/2-45,75,90,59,12,s.ink);tx(vs,w/2,104,34,s.cap,74)
 }else{
 let cw=ok(value)?(small?218:382):0
 tx(name,68,103,small?42:45,s.type,w-154-cw,'left','I')
 if(cw){line(w-cw-63,76,w-cw-63,132,s.alt,2)
 tx(value,w-67,104,small?41:44,s.alt,cw-18,'right','I')}
 }
 let parts=details.filter(ok),unit=(w-110)/Math.max(parts.length,1)
 parts.forEach((x,j)=>{
 let cx=55+unit*j
 if(j)line(cx,160,cx,192,'#ffffff55',2)
 tx(x,cx+unit/2,175,29,W,unit-19)
 })
 })
}

// Keep exactly one animation loop. The permanent link and SCManual own all data and commands.
let run=null,installed=false
function stop(){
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
 const t=(ms-r.start)/1000
 prior=r.before;now=r.data;age=(ms-r.changed)/1000
 draw(r.index,t,r.small)
 const c=r.cv.getContext('2d')
 c.save();c.resetTransform();c.clearRect(60,840,1800,154);c.drawImage(r.small.canvas,60,840);c.restore()
}
async function update(cv,key,s,allowed){
 const data=model(s),index=keys.indexOf(key)
 if(index<0||!data){stop();cv.getContext('2d').clearRect(0,0,1920,1080);return}
 const signature=JSON.stringify(data)
 if(run&&run.index===index&&run.inn===s.innings&&run.match===s.matchId&&run.cv===cv){
  if(signature!==run.signature){
   run.before=run.data;run.data=data;run.signature=signature;run.changed=performance.now()
  }
  run.allowed=allowed
  return
 }
 stop()
 cv.getContext('2d').clearRect(0,0,1920,1080)
 await ready()
 if(!allowed())return
 const off=document.createElement('canvas');off.width=1800;off.height=154
 const start=performance.now()
 run={cv,index,inn:s.innings,match:s.matchId,signature,before:data,data,allowed,small:off.getContext('2d'),start,changed:start-1000,then:-1e4}
 frame(run,start)
}
async function render(cv,key,k,d,page=0){
 const i=keys.indexOf(key)
 if(i<0)throw Error('Unknown slim style')
 cv.width=1920;cv.height=1080
 if(k==='strip'){
 let x=model(d);if(!x)return cv
 await ready();now=prior=x;age=1
 const buf=document.createElement('canvas');buf.width=1800;buf.height=154
 draw(i,1.9,buf.getContext('2d'),true);cv.getContext('2d').drawImage(buf,60,840)
 }else if(d&&SCData.valid(k,d,page)){
 await ready()
 card(cv,k,d,page,i)
 }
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
return {ids,render,install,update,stop,matchRows,pages}
})()


// Reuse the existing lifecycle, including gate, reset, hidden table and template changes.
;((old,slim)=>{
 if(!old||!slim)return
 const accepts=new Set(Object.values(slim.ids))
 window.SCMotion={...old,ids:{...slim.ids,...old.ids},
  install(){old.install();slim.install()},
  stop(){old.stop();slim.stop()},
  update(cv,key,...args){
   if(accepts.has(key)){old.stop();return slim.update(cv,key,...args)}
   slim.stop();return old.update(cv,key,...args)
  },
  render(cv,key,...args){return (accepts.has(key)?slim:old).render(cv,key,...args)},
  pages(key,...args){return (accepts.has(key)?slim:old).pages(key,...args)}
 }
})(window.SCMotion,window.SCSlim)
