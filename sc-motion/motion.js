'use strict';
window.SCMotion=(()=>{
const keys=['crown-reserve','velocity-red','pacific-halo','carbon-volt','prism-royale']
const ids=Object.fromEntries(keys.map(x=>['obs-'+x,x]))
const root=new URL('.',document.currentScript.src)
const brand=new Image()
let assets
function ready(){
 if(!assets){
 brand.src=new URL('logo.png',root)
 assets=Promise.all([brand.decode(),...['BarlowCondensed','Inter'].map(async(n,i)=>{
 const f=new FontFace(i?'MotionInter':'MotionBarlow','url("'+new URL(n+'_700Bold.ttf',root)+'")')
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
 const pair=(a,b,mid='/')=>ok(a)&&ok(b)?a+mid+b:''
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
  const figures=v=>pair(v.wickets,v.runs,'–'),vs=[d.teamA,d.teamB].filter(ok).join('   v   ')
  const info=(...a)=>a.filter(ok).join('   •   ')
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
 const view={team:up(s.battingTeam),opp:ok(s.bowlingTeam)?'v  '+up(s.bowlingTeam):'',score:s.score+'/'+s.wickets,
 over:fmt(ok(s.overs)?s.overs:asOvers(balls),'OV'),bowler:clipName(b.name,10),fig:pair(b.wickets,b.runs,'–'),bo:par(asOvers(b.balls)),
 strike:!!d.striker,l,r,m,n,aux:[l,r,m,n].filter(ok).join(' '),short:[r,m,n].filter(ok).join(' '),
 chips:Array.isArray(s.thisOver)?s.thisOver.slice(-8).map(x=>up(x?.label??x?.value??x)):[]}
 for(let j=0;j<2;j++){
  const p=a[j]||{}
  view['b'+j]=clipName(p.name,10);view['r'+j]=num(p.runs);view['c'+j]=par(num(p.balls))
 }
 return view
}
function change(key,...args){
 if(!ok(now[key]))return
 roll(ok(prior[key])?prior[key]:now[key],now[key],...args)
}
function side(x,w,hi,lo,italic=0){
 tx(now.team,x,65,36,hi,w,'center','B',italic)
 tx(id===4&&now.aux&&T%16>=5?now.aux:now.opp||now.aux,x,111,29,lo,w-10,'center','B',italic)
}
function bats(x,w,hi,lo,batcol,sl=0){
 if(now.strike)bat(x+9,67,batcol)
 for(let j=0;j<2;j++){
 let y=65+j*46
 tx(now['b'+j],x+31,y,34,hi,w-164,'left','B',sl)
 change('r'+j,x+w-94,y,34,hi,52,'center','I',sl,.06)
 change('c'+j,x+w-29,y,31,lo,58,'center','B',sl,.08)
 }
}
function bowl(x,w,hi,lo,sl=0){
 if(!now.bowler)return
 ball(x+19,65);tx(now.bowler,x+43,65,35,hi,w-43,'left','B',sl)
 change('fig',x+1,112,31,hi,w-70,'left','I',sl,.08)
 change('bo',x+w,111,31,lo,65,'right','B',sl,.09)
}
function dots(x,w,hi,base,fg,edge,r=17,round=20){
 let arr=now.chips,n=Math.max(6,arr.length)
 if(!arr.length)return
 r*=6/n
 tx('THIS OVER',x+w/2,61,24,hi,w,'center','I')
 for(let j=0;j<n;j++){
 let xx=x+r+(w-2*r)*j/(n-1),u=j===arr.length-1&&prior.chips?.join()!=arr.join()?smooth((D-.13)/.3):1
 let val=arr[j],hit=/^(4|6|W)$/.test(val),bg=val==='W'?'#e01535':base
 box(xx-r,109-r,r*2,r*2,Math.min(round,r),'#00000014',edge,1.45)
 if(u>0&&u<1)ov(xx,109,r+13*u,r+13*u,null,bg,3*(1-u))
 if(hit&&u>0)box(xx-u*r,109-u*r,2*r*u,2*r*u,Math.min(round,r)*u,bg)
 if(u>.47)tx(val,xx,109,r*1.48,val==='W'?W:hit?fg:hi,r*1.8,'center','I')
 }
}
function need(x,w,a,b,sl=0){
 for(let j=0;j<2;j++){
 let y=65+j*46
 tx(now[j?'m':'l'],x,y,29,a,w*.47,'left','B',sl)
 change(j?'n':'r',x+w,y,34,b,w*.48,'right','I',sl,.1)
 }
}
function score(x,y,z,hi,lo,sl=0){
 change('score',x,y,z,hi,z*3.33,'center','I',sl)
 change('over',x,y+z*.825,27,lo,153,'center','I',sl,.08)
}

const names=['Crown Reserve','Velocity Red','Pacific Halo','Carbon Volt','Prism Royale'];
const accents=['#ffce70','#ff5147','#4effdb','#cafc39','#e295ff'];
let C, T=0, D=0, id=0, F=0, A=0, inout=1;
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
 save(()=>{if(!ok(s))return;s=String(s).trim().slice(0,130);C.font=z+'px '+(font==='B'?'MotionBarlow':'MotionInter');
 if(C.measureText(s).width>m*1.42&&s.length>7){let chars=Array.from(s);while(chars.length>3&&C.measureText(chars.join('')+'…').width>m*1.29)chars.pop();s=chars.join('')+'…'}C.textAlign=al;C.textBaseline='alphabetic';let metrics=C.measureText(s);let a=Math.min(1,m/metrics.width);C.translate(x,y);C.transform(a,0,-it,1,0,0);C.fillStyle=col;C.fillText(s,0,Math.round(z*(font=='B'?.342:.352)))})
}
function light(x,y,r,col='#ffe795',strength=1){
 save(()=>{C.globalAlpha*=clamp(strength);C.translate(x,y);C.scale(1,.38);let p=C.createRadialGradient(0,0,0,0,0,r);[W,col+'88',col+'22',col+'00'].forEach((a,i)=>p.addColorStop([0,.11,.35,1][i],a));ov(0,0,r,r,p);ov(0,0,r*1.25,1.9,H(-r,r*2,col+'00',W,col+'00'));C.rotate(1.57);ov(0,0,r*.8,1.35,H(-r,r*2,col+'00',W,col+'00'))})
}
function sheen(p,x,w=116,s=.34){clip(p,()=>{save(()=>{C.translate(x,0);C.transform(1,0,-.47,1,0,0);C.globalAlpha*=s;box(-w,0,w*2,180,0,H(-w,w*2,'#fff0','#fff6','#fffd','#fff0','#fff4','#fff0'))})})}
function facets(p,x,y,w,h,c,amt=15){
 clip(p,()=>{for(let i=0;i<amt;i++){let a=x+w*i/amt,b=a+w/amt,m=a+w/amt*(1+sin(i*4.7)*.6),s=y+h*(.49+.37*sin(i*13.33));let pal=[c,'#ffffff','#08031f','#fffffe'];for(let j=0;j<3;j++){C.globalAlpha=.07+.19*(1+sin(T*3+i*7.4+j*5))/2;P([[a,y,b,y,m,s],[a,y,m,s,a,y+h],[a,y+h,b,y+h,m,s]][j],pal[(i+j)%4])}}})
}
function logo(x,w=137){C.drawImage(brand,x-w/2,89-w*.1875,w,w*.375)}
function ball(x,y,r=13){let c=C.createRadialGradient(x-4,y-6,0,x,y,r);['#ffbeb4','#ff3b49','#ce0025','#65001c'].forEach((a,i)=>c.addColorStop(i/3,a));let p=ov(x,y,r,r,c,'#ffbac4',1);clip(p,()=>{for(let j of [-2,1])line(x-r+j,y-r*1.55,x+r+j,y+r*1.55,'#fff6da',1.2)})}
function bat(x,y,col){save(()=>{C.translate(x,y);C.rotate(.62);box(-5,-5,10,21,2,col);box(-2,-16,4,12,1,col)})}
function roll(old,newer,x,y,size,color,max,al='center',f='B',ital=0,delay=0){
 let u=old===newer?1:smooth((D-delay)/.47)
 if(u<=0||u>=1){tx(u?newer:old,x,y,size,color,max,al,f,ital);return}
 save(()=>{C.globalAlpha=1-u;tx(old,x,y-size*.42*u,size,color,max,al,f,ital)})
 save(()=>{C.globalAlpha=u;tx(newer,x,y+size*.42*(1-u),size,color,max,al,f,ital)})
}
function wing(x,y,reverse,draw){save(()=>{C.translate(x,y);C.scale(reverse?-1:1,1);draw()})}
function twin(f){for(let i=0;i<2;i++)wing(i*1800,0,i,f)}
const oro=['#8d5916','#f7be54','#fff4c8','#d99331','#fff8c6','#a36116','#ffeea7']
const steel=['#6c7893','#feffff','#a9b9d3','#eeeeff','#64738b','#fff']
function crown(){
 let gold='#ffda81', ink='#0a101e',rim=g(70,27,162,142,...oro);
 let p=poly('M12 38 Q12 29 28 29 H1772 Q1794 29 1785 48 L1742 134 Q1737 146 1719 146 H83 Q65 146 57 134Z',v('#4f4861','#191e35','#090d1b','#101325','#060a13'),rim,4)
 clip(p,()=>{for(let i=0;i<1900;i+=9)line(i,23,i-55,155,'#fff1',.55);box(0,30,1800,4,0,H(0,1800,...oro));twin(()=>{for(let j=0;j<3;j++)P([5,39+j*10,99-j*11,39+j*10,76-j*11,45+j*10,5,45+j*10],rim)})})
 side(203,221,W,gold);slash(327,gold+'99');bats(344,268,W,gold,gold)
 score(1213,66,48,W,gold);slash(1300);bowl(1320,154,W,gold);slash(1498);dots(1517,196,gold,gold,ink,'#ffdea3ba',14)
 twin(()=>{for(let j=0;j<4;j++){let x=626+j*21+sin(T*2.2+j*.55)*3;let y=30-j*4;let b=P([x,y,x+90,y,x+177,148,x+105,146],g(x,31,x+108,140,...oro),'#51280a',1.5);sheen(b,x+90,62,.39)} })
 let q=poly('M686 22 Q900 -1 1114 22 L1038 146 762 146Z',v('#fff4b9','#835019','#ffdb85'),rim,3)
 facets(q,686,10,430,143,gold,14)
 let dome=poly('M711 29 Q900 3 1089 29 L1029 139 H771Z',v('#423427','#19131a','#050710','#28201b'),rim,3)
 let c=poly('M749 106 L1051 106 1022 147 L778 147Z',g(760,110,1060,173,...oro),'#ffe5a8',2)
 if(now.l==='NEED'){tx(now.l,832,124,26,ink,66);change('short',936,124,26,ink,143,'center','I')}else tx(now.aux,900,124,24,ink,230,'center','I')
 C.drawImage(brand,798,25,204,76)
 twin(()=>{save(()=>{C.translate(752,74);C.rotate(Math.PI/4);box(-22,-22,44,44,5,rim,'#fffcce',2);C.rotate(T*.32);for(let i=0;i<12;i++){C.rotate(tau/12);P([0,0,20,0,17.32,10],g(0,0,20,0,'#fff9b3',oro[(i+2)%7],'#995720'))}})})
 sheen(dome,(T*530)%2500+370,94,.34)
 light(756,17,43,'#ffcc64',.66+.3*sin(T*4));light(1041,125,53,'#ffe991',.6+.3*sin(1+T*3))
}
function velo(){
 const red='#d50934',dark='#101933',ice='#e9f2ff'
 let b=P([54,29,1791,29,1735,149,7,149,49,62],v('#fff','#ecf2ff','#fff','#ced8ec'),'#fff',3)
 let p=P([0,149,54,29,513,29,457,149],v('#3b4563','#111831','#070b1a'),dark,2)
 clip(p,()=>{for(let j=0;j<35;j++)line(j*10,25,j*10-55,155,'#ffffff09',4)})
 for(let j=0;j<4;j++){let x=11+j*12;P([x,145,x+51,33,x+59,33,x+8,145],j===3?'white':red)}
 side(213,232,W,'#ff9aaa',.13)
 let s=P([329,154,393,19,688,19,624,154],g(370,20,639,139,'#9c001b','#f30033','#ff5427','#fc0033','#99001f'),'#ffd3c3',3)
 clip(s,()=>{for(let j=0;j<15;j++){let x=320+(T*350+j*29)%415;P([x,31,x+68,31,x+10,150,x-100,150],'#ffffff09')}})
 P([351,154,415,18,435,18,372,154],'#fff');P([382,154,447,18,454,18,390,154],dark)
 score(519,66,61,W,'#fff6d9',.13)
 let hub=P([700,149,755,28,1100,28,1044,149],v("#283450","#0d1329","#070a18"),W,2)
 for(let j=0;j<3;j++){let x=706+j*15;P([x,148,x+54,30,x+64,30,x+10,148],j==2?red:W)}
 clip(hub,()=>{for(let j=0;j<3;j++){let x=995+12*j-((T*42)%12);P([x,141,x+49,35,x+58,35,x+9,141],j===0?red:'#ffffff88')}});logo(900,211);bats(1094,285,dark,red,red,.10);slash(1407,"#34406f99",14);bowl(1430,157,dark,red,.08)
 P([1592,148,1646,29,1799,29,1744,148],v("#fa2340","#dc0b28","#a90627"));need(1642,107,W,W,.08)
 light(426+210*((T*.68)%1),19,50,"#ffb796",.95)
}
function aqua(){
 let mint='#56ffe1',ink='#041c32',teal='#006261'
 let frame=H(0,1800,'#78ffed','#d1fcff','#15798a','#c1fff3','#18809b','#71fff0','#b5f5ff')
 twin(()=>{
 let p=box(10,35,855,108,54,v('#175671','#09374c','#062137','#05182c'),frame,3)
 clip(p,()=>{for(let j=0;j<9;j++){
 let z=T*2.2+j*.26;poly('M0 '+(116+j*6)+' Q150 '+(40*sin(z)+35)+' 310 '+(130+j*4)+' T680 140',null,'#5cfcd32c',1.5)
 }})
 box(292,35,523,108,54,v('#c7fff8','#fff','#e0f4fc','#b9ebf0'),W,2)
 })
 side(160,238,W,mint)
 bats(341,323,ink,teal,teal)
 bowl(1130,203,ink,teal)
 slash(1358,'#1d697d99');need(1380,97,teal,ink)
 score(1643,68,54,W,mint)
 ov(846,88,164,77,v('#bffdfa','#5eeac9','#207585'),W,2)
 let jewel=ov(900,87,191,77,v('#046779','#08354b','#022439','#02172d'),frame,4)
 save(()=>{C.translate(900,87);C.scale(1,.405)
 for(let j=0;j<4;j++){let a=T*1.33+j*Math.PI/2,p=new Path2D();p.arc(0,0,178,a,a+1.08);fill(p,null,j%2?'#36b3dd':mint,5);ov(cos(a)*178,sin(a)*178,4,9,W)}})
 light(900+179*cos(T*1.33),87+72*sin(T*1.33),40,mint,.9)
 logo(900,223)
}
function carbon(){
 let u='#d3ff35',bg='#111722',char='#070c13'
 let x=P([6,48,32,27,1790,27,1790,125,1764,149,6,149],v('#414956','#222932','#11161c','#171923'),v(...steel),2)
 clip(x,()=>{for(let a=0;a<1800;a+=13)line(a,20,a-76,160,'#ffffff09',3)})
 P([7,49,32,28,301,28,263,148,7,148],v('#e4ff8d','#ceff21','#b6f71c'))
 for(let j=0;j<4;j++){let a=272+j*8;line(a,144,a+34,33,u,2)}
 score(136,65,64,char,bg,.07)
 side(461,243,W,u,.075)
 slash(602)
 need(627,109,'#d0dfea',u)
 let ca=P([763,39,786,16,1026,16,1042,32,1042,132,1018,159,777,159,763,145],v('#3f464a','#13191c','#080c10'),u,3)
 clip(ca,()=>{for(let j=0;j<44;j++){let xx=j*7+750;box(xx,21,4,7,1,j<22+16*sin(T*2)?u:'#667267');box(1799-xx,146,4,7,1,j<22+16*sin(T*2)?u:'#667267')}})
 logo(900,208);bats(1072,272,W,u,u);slash(1362);bowl(1380,156,W,u);slash(1559);dots(1579,193,u,u,char,'#87949f',14,4)
 clip(x,()=>{for(let j=0;j<10;j++){let a=(T*560+4*j)%1800;line(a,30,a+24,30,'#ebffa2',4);line(1800-a,145,1770-a,145,u,4)}})
}
function prism(){
 let ink='#151135',a='#6035c0',rose='#ff61c6',sky='#70fffe',blue='#6543ff';
 let rim=H(0,1800,'#c8dcff','#fff','#ff81e5','#bd9bff','#49e4ff','#fff','#af7afd')
 let glass=v('#5434b0','#31217d','#140a43','#271060')
 twin(()=>{
 let wing=P([8,85,61,29,846,29,803,146,61,146],glass,rim,3)
 facets(wing,0,25,177,126,'#9623ff',6)
 P([118,30,687,30,648,146,118,146,70,86],v('#e4dafa','#fff','#f3f0ff','#c8bbf8'),rim,1)
 let m=P([578,30,847,30,833,146,578,146,622,88],glass,rim,3)
 clip(m,()=>{for(let j=0;j<7;j++){let x=582+j*9;P([x,30,x+6,30,x+49,88,x+6,146,x,146,x+42,88],H(x,65,blue,sky,rose))}})
 })
 side(236,230,ink,a);slash(364,'#6f55b9');score(477,65,56,ink,a)
 bats(1214,270,ink,a,a);slash(1499,'#6f55b9');bowl(1521,158,ink,a)
 let p=P([685,88,753,9,1047,9,1115,88,1047,166,753,166],H(682,430,sky,blue,'#3f0778',rose,'#920cff'),rim,3)
 facets(p,685,8,433,160,rose,17)
 let q=P([743,88,788,24,1012,24,1057,88,1012,150,788,150],v('#623ca8','#211044','#10082a','#37216c'),rim,3)
 twin(()=>{for(let j=0;j<3;j++){
 let x=650+j*16+((T*51)%16);let b=P([x,36,x+47,88,x,140,x+11,140,x+61,88,x+11,36],g(x,33,x+18,140,'#fff',sky,blue,rose,'#faf1ff'))
 }})
 logo(900,224);light(780,24,46,sky,.9);light(1030,146,52,rose,.85)
}
function caption(){
 let a=accents[id],dark=['#100f1b','#10182b','#032737','#111619','#160c3d'][id]
 let u=fast((T-.56)/.62)*inout
 if(u<=.001)return
 save(()=>{
 C.globalAlpha=u;C.translate(900,150);C.scale(u,1);C.translate(-900,-150)
 let rim=H(620,556,a,W,a,W,a)
 let p= id===2?box(621,143,558,62,29,dark,rim,2):P([639,143,1161,143,1187,id===1?213:205,613,id===1?213:205],v(dark,dark),rim,2)
 clip(p,()=>{
 let enter=fast((T-.77)/.43);C.globalAlpha=enter;C.translate(0,30*(1-enter));tx('Visit',677,177,23,W,55,'center','I');tx('sixcast.in',782,176,28,id==1?'#ffbbc0':a,143,'center','I')
 line(870,160,870,194,'#fff7',1.4)
 let lift=smooth((T-1.14)/.43)
 let cycle=T%20,next=smooth((cycle-4.12)/.48)*(1-smooth((cycle-12)/.48))
 save(()=>{C.globalAlpha*=1-next;C.translate(0,(1-lift)*40-next*34)
 box(894,163,17,28,4,null,id===1?W:a,2.3);line(900,187,906,187,W,2)
 tx('Also Available on Mobile',1032,177,24,W,213,'center','B')
 })
 save(()=>{C.globalAlpha*=next;C.translate(0,(1-next)*34)
 for(let j=0;j<3;j++)box(894+7*j,186-j*6-7,4.6,7+j*6,1.8,id===1?'#ffadac':a)
 tx('Live Scores by CricHeroes',1032,176,24,W,220,'center','B')
 })
 })
 sheen(p,(T*480)%2700,48,.15)
 })
}
function draw(k,t,ctx,stable=false){
 C=ctx;T=t;id=k;D=age;F=prior.score===now.score?0:clamp(1-Math.abs(D-.24)*1.95)
 inout=1
 let appear=stable?1:fast(t/.87)
 C.setTransform(1,0,0,1,0,0);C.clearRect(0,0,1620,212);C.scale(.9,.9);save(()=>{C.translate(0, -139 + [1,11,1,7,0][id]);caption()});
 save(()=>{
 C.globalAlpha=appear*inout
 C.translate(0,56+(1-appear)*52+(1-inout)*60)
 let width=1800*appear*inout
 let x=k==1?0:k==3?1800-width:900-width/2
 C.clip(box(x,0,width,222,0))
 ;[crown,velo,aqua,carbon,prism][id]()
 let mask=box(50,33,1700,110,42)
 sheen(mask,((t*.36+.65)%1)*2600-300,90,.115)
 if(F>0){let a=[1197,519,0,136,477][id];if(a)light(a,39,112,accents[id],F*.78)}
 })
 C.setTransform(1,0,0,1,0,0)
}

// Plates share the strip's type, trim and palette. All positions are in 1920 × 1080.
function skin(){
 let [ink,base,cap,paper,type,deep]=[
 ['#120f1c','#201e31','#ffda87','#15172b','#fff','#57421c'],
 ['#060f21','#141e34','#fe3444','#fff','#101829','#b50029'],
 ['#03182a','#0d3447','#50ffda','#e1fbff','#06263a','#00665d'],
 ['#090e17','#1c242e','#d3ff35','#171f28','#ffffff','#40471f'],
 ['#100a2b','#2c165f','#ee90ff','#f6efff','#231242','#571e92']][id]
 return {ink,base,cap,paper,type,deep,alt:[0,3].includes(id)?cap:deep,
 rim:H(0,510,...[oro,['#ff3743','#fff','#fd6746'],['#14d5c3','#fff','#46e9c9'],['#b4d23e','#fcffce','#adfa14'],['#73faff','#ff94fa','#b892ff']][id])}
}
function shell(w,h,b,l,edge=2){
 if(id===2)return box(0,0,w,h,Math.min(45,h*.34),b,l,edge)
 let c=id===1?Math.min(h*.21,38):id===4?26:id===3?20:12
 if(id===1)return P([c,0,w,0,w-c,h,0,h],b,l,edge)
 if(id===3)return P([c,0,w,0,w,h-c,w-c,h,0,h,0,c],b,l,edge)
 return P([c,0,w-c,0,w,c,w,h-c,w-c,h,c,h,0,h-c,0,c],b,l,edge)
}
function plate(w,h,mid,paint){
 let s=skin(),p=shell(w,h,s.ink)
 clip(p,()=>{
 box(0,0,w,h,0,g(0,0,0,h,s.base,s.ink,s.base))
 box(0,62,w,mid,0,s.paper)
 line(0,62,w,62,s.cap,2);line(0,62+mid,w,62+mid,s.cap,2)
 for(let edge=0;edge<2;edge++)wing(edge*w,0,edge,()=>{
 if(id===0){
 for(let n=0;n<3;n++)P([0,0,47-10*n,0,6-10*n,61,-40,61],g(0,0,38,60,...oro),'#51330d',1)
 }else if(id===1){
 for(let n=0;n<3;n++){let x=n*10;P([x+32,0,x+40,0,x+7,h,x,h],n?W:s.cap)}
 }else if(id===2){
 for(let n=0;n<4;n++)ov(-54,5,96-n*6,57-n*4,null,'#8cffe6ab',2)
 }else if(id===3){
 for(let n=0;n<4;n++)box(10+n*8,9,5,17,1,s.cap)
 }else{
 let j=P([0,0,61,0,22,33,55,62,0,62],H(0,55,'#16dbff','#7327ec','#ff88d7'))
 facets(j,0,0,60,62,'#ecacff',5)
 }
 })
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
 C=cv.getContext('2d');id=idx;T=0
 if(k==='xi'||/^i[1-4]$/.test(k))return table(k,d)
 let [title,tag,name,value,details=[],vs]=content(k,d,page)
 if(k==='ticker'){
 // SCManual places the ticker 166px up when compositing it.
 C.translate(237,850);let s=skin()
 let path=shell(1446,90,s.base,s.rim,3)
 clip(path,()=>{box(0,0,336,90,0,s.ink);line(336,0,336,90,s.cap,3)
 tx(title,180,44,34,s.cap,250);tx(tag,365,45,34,W,851,'left');C.drawImage(brand,1251,17,148,56)})
 return
 }
 const small=['striker','partner','bowler','last','duck','newbat','newbowl','retbowl','out'].includes(k),right=k==='last'||k==='bowler'||k==='newbowl'||k==='retbowl'
 let w=small?822:1190
 C.translate(k==='duck'||!small?(1920-w)/2:right?947:151,563)
 plate(w,205,84,s=>{
 tx(title,68,29,34,s.cap,small?235:381,'left')
 tx(tag,w-232,30,28,W,small?255:484,'right')
 C.drawImage(brand,w-202,7,130,49)
 if(k==='overnow'){
  SCPlus.boxes(C,d,63,65,w-452,78,s.type,'MotionInter')
  tx(value,w-67,104,44,s.alt,280,'right','I')
 }else if(vs){
 tx(name,67,103,39,s.type,441,'left','I')
 tx(value,w-67,103,39,s.type,441,'right','I')
 box(w/2-45,75,90,59,12,s.ink);tx(vs,w/2,104,34,s.cap,74)
 }else{
 let cw=ok(value)?(small?218:382):0
 tx(name,68,103,small?42:45,s.type,w-144-cw,'left','I')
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
 c.save();c.resetTransform();c.clearRect(150,801,1620,212);c.drawImage(r.small.canvas,150,801);c.restore()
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
 const off=document.createElement('canvas');off.width=1620;off.height=212
 const start=performance.now()
 run={cv,index,inn:s.innings,match:s.matchId,signature,before:data,data,allowed,small:off.getContext('2d'),start,changed:start-1000,then:-1e4}
 frame(run,start)
}
async function render(cv,key,k,d,page=0){
 const i=keys.indexOf(key)
 if(i<0)throw Error('Unknown motion style')
 cv.width=1920;cv.height=1080
 if(k==='strip'){
 let x=model(d);if(!x)return cv
 await ready();now=prior=x;age=1
 const buf=document.createElement('canvas');buf.width=1620;buf.height=212
 draw(i,2.85,buf.getContext('2d'),true);cv.getContext('2d').drawImage(buf,150,801)
 }else if(SCData.valid(k,d,page)){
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
