'use strict';
window.SCDiamond=(()=>{
 const layouts={"obs-glacier-blue":{"id":"glacier-blue","name":"Glacier Blue","accent":"#76e8ff","ink":"#ffffff","text":{"team":[284,53,34,"#ffffff","BC",245,"center",0],"opp":[284,97,26,"#7cecff","BC",233,"center",0.65],"score":[564,57,66,"#031d51","IM",192,"center",0],"over":[564,106,25,"#08498b","IN",140,"center",1.2],"n0":[773,48.5,34,"#ffffff","BC",118,"left",0],"r0":[963,48.5,36,"#ffffff","DM",61,"right",0],"b0":[1029,48.5,28,"#7cecff","BC",54,"right",0],"n1":[773,95.5,34,"#ffffff","BC",118,"left",0],"r1":[963,95.5,36,"#ffffff","DM",61,"right",0],"b1":[1029,95.5,28,"#7cecff","BC",54,"right",0],"bowler":[1115,49,33,"#ffffff","BC",122,"left",0],"figures":[1078,95,33,"#ffffff","DM",82,"left",0],"bo":[1237,95,28,"#7cecff","BC",55,"right",0]},"bat":[750,48.5,"#7cecff",47],"ball":[1090,49],"chips":[1387,72,"#7cecff","#ffffff","#001432",2],"chase":[1599,73,"#ffffff","#ffffff",0.84]},"obs-black-diamond":{"id":"black-diamond","name":"Black Diamond","accent":"#ffdc89","ink":"#ffffff","text":{"score":[900,55,65,["#fff9d7","#ffda76","#e6a344"],"MS",195,"center",0],"over":[900,104,25,"#ffffff","IN",120,"center",2],"n0":[139,52,34,"#ffffff","BC",94,"left",0],"r0":[305,52,36,"#ffffff","DM",61,"right",0],"b0":[371,52,28,"#ffdb85","BC",54,"right",0],"n1":[139,94,34,"#ffffff","BC",94,"left",0],"r1":[305,94,36,"#ffffff","DM",61,"right",0],"b1":[371,94,28,"#ffdb85","BC",54,"right",0],"bowler":[450,51,33,"#ffffff","BC",111,"left",0],"figures":[413,97,33,"#ffffff","DM",82,"left",0],"bo":[561,97,28,"#ffdb85","BC",55,"right",0],"team":[1372,54,34,"#ffffff","BC",256,"center",0],"opp":[1372,98,26,"#ffdb85","BC",244,"center",0.65],"line":[900,135,22,"#1d1000","IN",300,"center",2]},"bat":[116,52,"#ffdb85",42],"ball":[425,51]},"obs-ruby-silk":{"id":"ruby-silk","name":"Ruby Silk","accent":"#ffb6c7","ink":"#151c35","text":{"score":[217,59,64,"#ffffff","IN",173,"center",0],"over":[217,108,25,"#ffdeed","IN",140,"center",1.2],"team":[568,55,34,"#1b2944","BC",253,"center",0],"opp":[568,99,26,"#bb1038","BC",241,"center",0.65],"n0":[774,50.5,34,"#142443","BC",103,"left",0],"r0":[949,50.5,36,"#142443","DM",61,"right",0],"b0":[1015,50.5,28,"#b80431","BC",54,"right",0],"n1":[774,97.5,34,"#142443","BC",103,"left",0],"r1":[949,97.5,36,"#142443","DM",61,"right",0],"b1":[1015,97.5,28,"#b80431","BC",54,"right",0],"bowler":[1103,51,33,"#15243c","BC",124,"left",0],"figures":[1066,97,33,"#15243c","DM",82,"left",0],"bo":[1227,97,28,"#ad1735","BC",55,"right",0]},"bat":[751,50.5,"#b80431",47],"ball":[1078,51],"chips":[1382,74,"#ff667a","#ffffff","#4f0010",0],"chase":[1591,75,"#ffffff","#ffffff",0.87]},"obs-northern-lights":{"id":"northern-lights","name":"Northern Lights","accent":"#92f5ff","ink":"#ffffff","text":{"score":[900,57,67,"#ffffff","MS",191,"center",0],"over":[900,106,25,"#9dffff","IN",140,"center",1.2],"team":[285,53,34,"#ffffff","BC",242,"center",0],"opp":[285,97,26,"#70f2ff","BC",230,"center",0.65],"n0":[1259,48.5,34,"#ffffff","BC",60,"left",0],"r0":[1391,48.5,36,"#ffffff","DM",61,"right",0],"b0":[1457,48.5,28,"#ff99ed","BC",54,"right",0],"n1":[1259,95.5,34,"#ffffff","BC",60,"left",0],"r1":[1391,95.5,36,"#ffffff","DM",61,"right",0],"b1":[1457,95.5,28,"#ff99ed","BC",54,"right",0],"bowler":[1534,49,33,"#ffffff","BC",96,"left",0],"figures":[1497,95,33,"#ffffff","DM",82,"left",0],"bo":[1630,95,28,"#ffa8fa","BC",55,"right",0],"rateLabel":[1702,54,20,"#ffffff","IN",77,"center",0],"rate":[1702,89,30,"#ffffff","BC",450,"center",0]},"chase":[502,72,"#ffffff","#76efff",1],"bat":[1236,48.5,"#ff99ed",47],"ball":[1509,49]},"obs-emerald-cut":{"id":"emerald-cut","name":"Emerald Cut","accent":"#76ffdf","ink":"#082c32","text":{"team":[241,54,34,"#ffffff","BC",214,"center",0],"opp":[241,98,26,"#7fffe3","BC",202,"center",0.65],"score":[515,58,55,"#ffffff","IN",161,"center",0],"over":[515,107,25,"#e5fffb","IN",140,"center",1.2],"n0":[718,50.5,34,"#122b36","BC",106,"left",0],"r0":[896,50.5,36,"#122b36","DM",61,"right",0],"b0":[962,50.5,28,"#007155","BC",54,"right",0],"n1":[718,97.5,34,"#122b36","BC",106,"left",0],"r1":[896,97.5,36,"#122b36","DM",61,"right",0],"b1":[962,97.5,28,"#007155","BC",54,"right",0],"bowler":[1046,50,33,"#122b36","BC",123,"left",0],"figures":[1009,96,33,"#122b36","DM",82,"left",0],"bo":[1169,96,28,"#036446","BC",55,"right",0]},"bat":[695,50.5,"#007155",47],"ball":[1021,50],"chips":[1326,72,"#16cf93","#102b37","#002c20",0],"chase":[1573,73,"#ffffff","#84ffd7",0.97]},"obs-fire-opal":{"id":"fire-opal","name":"Fire Opal","accent":"#ffbe52","ink":"#ffffff","text":{"score":[538,58,68,"#120f13","IM",163,"center",0],"over":[538,107,25,"#290c00","IN",140,"center",1.2],"team":[273,52,34,"#ffffff","BI",199,"center",0],"opp":[245,98,26,"#ffce63","BC",185,"center",0],"n0":[790,48.5,29,"#ffffff","BI",94,"left",0],"r0":[956,48.5,36,"#ffffff","DM",61,"right",0],"b0":[1022,48.5,28,"#ffbf54","BC",54,"right",0],"n1":[790,95.5,29,"#ffffff","BI",94,"left",0],"r1":[956,95.5,36,"#ffffff","DM",61,"right",0],"b1":[1022,95.5,28,"#ffbf54","BC",54,"right",0],"bowler":[1091,50,33,"#ffffff","BC",111,"left",0],"figures":[1054,96,33,"#ffffff","DM",82,"left",0],"bo":[1202,96,28,"#ffc04c","BC",55,"right",0],"l1":[1391,50,39,"#ffffff","BI",450,"center",0],"l2":[1360,94,35,"#ffc94a","BI",450,"center",0]},"bat":[767,48.5,"#ffbf54",47],"ball":[1066,50]},"obs-royal-amethyst":{"id":"royal-amethyst","name":"Royal Amethyst","accent":"#ffcfac","ink":"#ffffff","text":{"score":[900,57,61,["#fff9ee","#ffdeb8","#f9a789"],"MS",188,"center",0],"over":[900,106,25,"#ffe6bc","IN",140,"center",1.2],"team":[170,53,34,"#2b1136","BC",251,"center",0],"opp":[170,97,26,"#6f244d","BC",239,"center",0.65],"n0":[399,48.5,34,"#ffffff","BC",97,"left",0],"r0":[568,48.5,36,"#ffffff","DM",61,"right",0],"b0":[634,48.5,28,"#ffccab","BC",54,"right",0],"n1":[399,95.5,34,"#ffffff","BC",97,"left",0],"r1":[568,95.5,36,"#ffffff","DM",61,"right",0],"b1":[634,95.5,28,"#ffccab","BC",54,"right",0],"bowler":[1201,49,33,"#ffffff","BC",128,"left",0],"figures":[1164,95,33,"#ffffff","DM",82,"left",0],"bo":[1329,95,28,"#ffe6bc","BC",55,"right",0]},"bat":[376,48.5,"#ffccab",47],"ball":[1176,49],"chase":[1423,72,"#ffffff","#ffe6bc",0.9]}}
 const ids=Object.fromEntries(Object.entries(layouts).map(([k,v])=>[k,v.id]))
 const styles=Object.fromEntries(Object.values(layouts).map(t=>[t.id,t]))
 const root=new URL('.',document.currentScript.src),cache=new Map()
 let fonts,installed=false
 const files={BC:'BarlowCondensed-Bold.ttf',BI:'BarlowCondensed-BoldItalic.ttf',MS:'Montserrat-Bold.ttf',IN:'Inter-Bold.ttf',DM:'DMSans-Bold.ttf',IM:'Inter_700Bold_Italic.ttf'}
 function loadFonts(){
  return fonts||=Promise.all(Object.entries(files).map(async ([key,file])=>{
   const path=window.SCAssets?.['fonts/'+file]||new URL(file==='Inter_700Bold_Italic.ttf'?'../sc-apex/Inter_700Bold.ttf':'fonts/'+file,root).href
   const face=new FontFace('SCD'+key,'url("'+path+'")')
   document.fonts.add(await face.load())
  })).catch(e=>{fonts=null;throw e})
 }
 function image(id,k){
  const key=id+'/'+k+'.png'
  if(!cache.has(key)){
   const i=new Image();i.src=new URL(key,root)
   cache.set(key,i.decode().then(()=>i).catch(e=>{cache.delete(key);throw e}))
   if(cache.size>7)cache.delete(cache.keys().next().value)
  }
  return cache.get(key)
 }
 const ok=v=>Number.isFinite(v)||typeof v==='string'&&v.trim()&&!/^(undefined|null|NaN|N\/A|not available|data not available|[-—])$/i.test(v.trim())
 const num=v=>ok(v)&&Number.isFinite(+v)&&+v>=0?+v:null
 const fmt=(...a)=>{
  if(!a.every(ok))return ''
  if(a.length===2&&Number(a[0])===1)a[1]=({Runs:'Run',Balls:'Ball',Overs:'Over',Sixes:'Six',Fours:'Four',Maidens:'Maiden',Dots:'Dot',Boundaries:'Boundary','Balls Left':'Ball Left'})[a[1]]||a[1]
  return a.join(' ')
 }
 const pair=(a,b,mid='/')=>ok(a)&&ok(b)?a+mid+b:''
 const ov=b=>Number.isInteger(b)&&b>=0?Math.floor(b/6)+'.'+b%6:''
 const rate=(a,b,n=6)=>num(a)!=null&&num(b)>0?(n*a/b).toFixed(2):''
 const overBalls=o=>/^\d+(\.([0-5]))?$/.test(String(o))?Math.floor(+o)*6+Math.round((+o%1)*10):null
 const up=v=>ok(v)?String(v).trim().replace(/\s+/g,' ').toUpperCase():''
 const clipName=(v,max)=>{let s=up(v);if(!s)return ''
  let p=s.replace(/\s*\(C\)$/,'').split(' ')
  return s.length>max&&p.length>1?p[0][0]+'. '+p.at(-1):s}
 function text(c,v,x,y,h,col='#fff',font='BC',width=400,align='center',space=0){
  if(!ok(v))return
  let s=String(v).trim().replace(/\s+/g,' ')
  c.save()
  c.textBaseline='alphabetic';c.textAlign=align
  const set=()=>{c.font=h+'px "SCD'+font+'"';if('letterSpacing' in c)c.letterSpacing=space+'px'}
  set()
  const max=width-2,orig=h
  let m=c.measureText(s)
  if(m.width>max){
   // Shrink the font first so long team/player names fit their plate
   // instead of overflowing or being cut with an ellipsis.
   h=Math.max(h*.52,Math.min(h,h*max/m.width));set()
   if(c.measureText(s).width>max*1.12){
    const chars=Array.from(s).slice(0,96)
    while(chars.length&&c.measureText(chars.join('')+'…').width>max*1.08)chars.pop()
    s=chars.join('').trimEnd()+'…'
   }
   m=c.measureText(s)
  }
  if(Array.isArray(col)){const grad=c.createLinearGradient(0,y-orig*.38,0,y+orig*.38);col.forEach((t,i)=>grad.addColorStop(i/(col.length-1),t));c.fillStyle=grad}
  else c.fillStyle=col
  const x0=align==='center'?x-width/2:align==='right'?x-width:x
  c.beginPath();c.rect(x0-1,y-orig*.61,width+2,orig*1.22);c.clip()
  c.translate(x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
  c.scale(Math.min(1,max/Math.max(1,m.width)),1)
  c.fillText(s,0,0);c.restore()
 }
 function icon(c,x,y,a,ball=false){
  c.save();c.translate(x,y)
  if(ball){
   let g=c.createRadialGradient(-4,-6,0,0,0,14)
   for(let [p,b] of [[0,'#ffb6ac'],[.45,'#ee1d42'],[1,'#840120']])g.addColorStop(p,b)
   c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.fillStyle=g;c.fill();c.strokeStyle='#ffbbc4';c.stroke();c.rotate(-.58)
   c.strokeStyle='#ffffffca';c.stroke(new Path2D('M0 -13Q4 0 0 13M-3 -13Q1 0 -3 13'))
  }else{c.rotate(.6);c.scale(.78,.78);c.fillStyle=a;c.fillRect(-6,-6,12,24);c.fillRect(-2,-19,4,13)}
  c.restore()
 }
 function over(c,[x,y,a,col,ink,type],s){
  if(!Array.isArray(s.thisOver))return
  text(c,'THIS OVER',x,y-23,21,col,'IN',200,'center',1.8)
  const arr=s.thisOver.slice(-10),count=Math.max(6,arr.length),step=222/count
  for(let i=0;i<count;i++){
   let v=up(arr[i]),hit=/^(4|6|W)$/.test(v),A=v==='W'?'#ff4250':a
   c.save();c.translate(x+step*(i-(count-1)/2),y+22);c.scale(6/count,6/count)
   c.beginPath()
   if(!type)c.arc(0,0,16,0,2*Math.PI)
   else if(type===1)c.rect(-16,-16,32,32)
   else{c.moveTo(-17,0);for(const [u,k] of [[-10,-16],[10,-16],[17,0],[10,16],[-10,16]])c.lineTo(u,k);c.closePath()}
   c.fillStyle=hit?A:'#ffffff0b';c.fill();c.strokeStyle=hit?A:col+'aa';c.lineWidth=1.2;c.stroke()
   text(c,v,0,0,v.length>1?17:22,hit?ink:col,'IN',31);c.restore()
  }
 }
 // Supply empty row arrays for a partial live response, without inventing players.
 function matchRows(s){
  if(!s||![1,2,3,4].includes(+s.innings))return s
  const list=Array.isArray(s.inningsList)?s.inningsList:[]
  if(list.some(x=>Number(x?.innings)===Number(s.innings)))return s
  return {...s,inningsList:[...list,{innings:s.innings}]}
 }
 function strip(c,t,s){
  let d=SCData.build(matchRows(s))
  if(!d)return
  const balls=num(s.balls)??overBalls(s.overs),score=num(s.score),max=num(s.maxOvers??s.totalOvers),opp=up(s.bowlingTeam)
  const b=d.bowler||{},crr=rate(score,balls)||s.runRate
  let data={team:up(s.battingTeam),opp:opp?'v  '+opp:'',score:pair(score,num(s.wickets)),over:fmt(s.overs??ov(balls),'OV'),
    bowler:clipName(b.name,11),figures:pair(b.wickets,b.runs,'–'),bo:ok(ov(b.balls))?'('+ov(b.balls)+')':'',rate:crr,rateLabel:ok(crr)?'CRR':''}
  let ab=[d.striker,d.partner]
  // SCData drops a crease batter whose batting-card row is already OUT
  // (wicket just fell / innings over), which blanked the names on Diamond
  // strips while other templates still showed the feed's batsmen pair.
  // Fall back per slot to the feed pair, then to NOT_OUT card rows.
  const raw=(Array.isArray(s.batsmen)?s.batsmen:[]).filter(v=>v?.name)
  const card=(Array.isArray(s.battingCard)?s.battingCard:[]).filter(v=>v?.name&&v.out!==true&&v.status==='NOT_OUT')
  if(!ab[0])ab[0]=raw.find(v=>v.striker)||raw[0]||card.find(v=>v.striker)||card[0]
  if(!ab[1])ab[1]=raw.find(v=>v!==ab[0]&&v.name!==ab[0]?.name&&!v.striker)||raw.find(v=>v.name!==ab[0]?.name)||card.find(v=>v.name!==ab[0]?.name)
  for(const [i,v] of ab.entries())if(v){
   data['n'+i]=clipName(v.name,10);data['r'+i]=num(v.runs);data['b'+i]=num(v.balls)!=null?'('+v.balls+')':''
  }
  if(ab[0])icon(c,...t.bat.slice(0,3))
  if(ok(data.bowler))icon(c,...t.ball,'',true)
  if(t.chips)over(c,t.chips,s)
  let a1='',a2='',v1='',v2=''
  if(d.inn>=2&&d.need>0&&d.remaining>0&&!ok(d.result)&&num(s.target)>0){a1='NEED';v1=d.need;a2='OFF';v2=d.remaining}
  else if(ok(crr)){
   a1='CRR';v1=crr
   if(max>0&&balls>0&&balls<max*6&&d.inn===1&&score!=null&&num(s.wickets)<10&&!ok(d.result)){a2='PROJ';v2=Math.round(score*max*6/balls)}
   else if(d.target>0){a2='TGT';v2=d.target}
   else if(max>0){a2='OVERS';v2=max}
  }
  if(t.text.rateLabel&&a1==='CRR'){
   a1='INN';v1=d.inn
  }
  if(t.chase){
   let [x,y,col,a,sz]=t.chase
   c.save();c.translate(x,y);c.scale(sz,sz)
   for(const [k,v,Y] of [[a1,v1,-22],[a2,v2,23]]){
    text(c,ok(v)?k:'',-10,Y,25,a,'BC',53,'right',.5)
    text(c,v,2,Y,String(v).length>3?26:35,col,'IN',57,'left')
   }
   c.restore()
  }
  data.l1=fmt(a1,v1);data.l2=fmt(a2,v2);data.line=[data.l1,data.l2].filter(Boolean).join(a1==='NEED'?' ':'   •   ')
  for(const [key,args] of Object.entries(t.text)){
   // Keep the Fire Opal chase text inside its slanted window.
   if(key==='n0'||key==='n1'){
    const runKey='r'+key[1],gap=t.text[runKey][0]-args[0]
    const reserved=String(data[runKey]??'').length<3?55:68
    text(c,data[key],...args.slice(0,5),gap-reserved,'left')
   }else if(key==='l1'||key==='l2')text(c,data[key],...args.slice(0,5),176)
   else text(c,data[key],...args)
  }
 }
 function pages(id,k,d){
   if(k==='ticker')return 6
   if(k==='summary')return 1+Object.keys(d.innings||{}).length
   if(k==='preview')return 2
   return 1
 }
 const cardKind=k=>k==='xi'||/^i[1-4]$/.test(k)?'wide':k==='ticker'?'tick':'card'
 function wide(c,t,k,d,pic){
  const xi=k==='xi',a=xi?null:d.innings[k[1]],color=t.ink
  for(let j=0;j<2;j++){
   c.save();c.translate(j?977:59,148);c.drawImage(pic,0,0)
   const tx=(...p)=>text(c,...p)
   tx(xi?'Playing XI':j?'Bowling':'Batting',109,55,35,'#ffffff','BC',134,'left')
   tx(up(xi?j?d.teamB:d.teamA:j?a.versus:a.team),740,55,36,'#fff','BC',455,'right')
   tx(xi?'No.':j?'Bowler':'Batter',52,132,23,color,'IN',194,'left')
   if(xi)tx('Player',154,132,23,color,'IN',218,'left')
   const columns=j?['O','M','R','W','Econ']:['R','B','4s','6s','SR']
   const xs=[465,544,617,690,784]
   if(!xi)columns.forEach((v,i)=>tx(v,xs[i],132,21,color,'IN',78))
   const rows=xi?d[j?'xiB':'xiA']:a[j?'bowling':'batting']
   rows.slice(0,11).forEach((v,i)=>{
     const y=184+i*49
     if(xi){tx(String(i+1).padStart(2,'0'),56,y,28,color,'BC',55,'left');tx(v,154,y,31,color,'IN',661,'left');return}
     tx(v.name,52,y,31,color,'BC',364,'left')
     const stats=j?[v.overs,v.maidens,v.runs,v.wickets,v.economy??rate(v.runs,v.balls)]:[v.runs,v.balls,v.fours,v.sixes,rate(v.runs,v.balls,100)]
     if(v.status==='YET_TO_BAT'){tx('Yet To Bat',625,y,24,color,'BC',300);return}
     stats.forEach((n,l)=>tx(n,xs[l],y,29,color,'BC',l===4?96:67))
   })
   tx(xi?'Playing XI':a.title,54,740,28,t.accent,'BC',199,'left')
   tx(xi?d.tournament:[a.team,a.score,fmt(a.overs,'OV')].filter(ok).join('   •   '),819,740,29,'#fff','BC',535,'right')
   c.restore()
  }
 }
 function content(k,d,page){
  if(SCPlus.special(k)){let row=SCPlus.data(k,d);if(k==='overnow')row[1]=d.opponent;return row}
  let a=d.stand||{},b=d.bowler||{},p=d.potm||{},r=d[k]||{}
  const figures=v=>pair(v.wickets,v.runs,'–'),vs=[d.teamA,d.teamB].filter(ok).join('   v   ')
  const info=(...a)=>a.filter(ok).join('   •   ')
  if(k==='preview')return page?['Match Details',d.tournament,d.ground,null,[info(d.date,d.time)]]:['Match Preview',d.tournament||d.stage,d.teamA,d.teamB,[info(d.ground,d.date,d.time)||d.stage||d.tournament],'VS']
  const cr=(k==='newbat'||k==='newbowl')&&r.career&&(r.career.matches!=null||r.career.runs!=null||r.career.wickets!=null)?r.career:null
  if(k==='newbat'&&cr)return ['New Batsman',r.team,r.name,fmt(cr.runs,'Career Runs'),[fmt(cr.matches,'Matches'),fmt(cr.wickets,'Wickets'),fmt(r.runs,'This Match Runs'),fmt(r.balls,'Balls')]]
  if(k==='newbowl'&&cr)return ['New Bowler',r.team,r.name,fmt(cr.wickets,'Career Wkts'),[fmt(cr.matches,'Matches'),fmt(cr.runs,'Career Runs'),figures(r),fmt(ov(r.balls),'Overs')]]
  if(k==='striker'||k==='partner'||k==='newbat')return [k==='newbat'?'New Batsman':k==='striker'?'Striker':'Non-Striker',r.team,r.name,fmt(r.runs,'Runs'),[fmt(r.balls,'Balls'),fmt(r.fours,'Fours'),fmt(r.sixes,'Sixes'),fmt('SR',rate(r.runs,r.balls,100))]]
  if(k==='retbowl')return ['Returning Bowler',r.team,r.name,figures(r),[fmt(ov(r.balls),'Overs'),fmt(r.maidens,'Maidens'),fmt('Econ',r.economy??rate(r.runs,r.balls)),r.prevOver?'Last Over '+r.prevOver:fmt(r.dots,'Dots')]]
  if(k==='bowler'||k==='last'||k==='newbowl')return [k==='newbowl'?'New Bowler':k==='bowler'?'Current Bowler':'Previous Bowler',r.team,r.name,figures(r),[fmt(ov(r.balls),'Overs'),fmt(r.maidens,'Maidens'),fmt('Econ',r.economy??rate(r.runs,r.balls)),fmt(r.dots,'Dots')]]
  if(k==='stand')return ['Current Partnership',d.battingTeam,fmt(a.a,a.aRuns),fmt(a.b,a.bRuns),[fmt(a.runs,'Runs'),fmt(a.balls,'Balls')],'+']
  if(k==='need')return ['Runs Needed',fmt('Target',d.target),d.battingTeam,fmt(d.need,'Runs'),[fmt(d.remaining,'Balls Left'),fmt('Required Rate',rate(d.need,d.remaining))]]
  if(k==='duck')return ['DUCK',d.battingTeam,d.out?.name,'0',[fmt(d.out?.balls,'Balls'),d.out?.status==='OUT'?'':d.out?.status]]
  if(k==='out')return ['Batsman Out',d.battingTeam,d.out?.name,d.out?.runs,[fmt(d.out?.balls,'Balls'),fmt(d.out?.fours,'Fours'),fmt(d.out?.sixes,'Sixes'),d.out?.how||(d.out?.status==='OUT'?'':d.out?.status)]]
  if(k==='summary'){
   let rows=Object.values(d.innings||{}),v=rows[page-1]
   if(v)return ['Match Summary',v.title,v.team,v.score,[fmt(v.overs,'Overs'),fmt('Extras',v.extras),fmt('CRR',v.crr)]]
   return ['Match Summary',d.tournament,d.result,null,[rows.slice(0,2).map(v=>fmt(v.team,v.score)).filter(Boolean).join('   •   ')||vs]]
  }
  if(k==='potm')return ['Player Of The Match',p.team,p.name,p.stat,[p.detail||d.tournament||vs]]
  if(k==='ticker')return [['Toss',d.toss],['Tournament',info(d.tournament,d.ground)],['Partnership',info(fmt(a.a,a.aRuns),fmt(a.b,a.bRuns),fmt(a.runs,'Runs'))],['Boundaries',info(d.battingTeam,fmt(d.fours+d.sixes,'Boundaries'))],['Fours & Sixes',info(d.battingTeam,fmt(d.fours,'Fours'),fmt(d.sixes,'Sixes'))],['Bowler Analysis',info(b.name,figures(b),fmt(ov(b.balls),'Overs'))]][page]
 }
 function card(c,t,k,d,page,pic){
  let [title,sub,main,val,stats,center]=content(k,d,page)
  const tx=(...p)=>text(c,...p)
  if(k==='ticker'){
   // The existing controller raises ticker canvases by 166 pixels.
   c.translate(292,818);c.drawImage(pic,0,0)
   tx(title,137,79,32,'#fff','BC',190,'left');tx(sub,397,79,35,'#fff','BC',789,'left');return
  }
  if(['striker','partner','last','bowler','newbat','newbowl','retbowl'].includes(k)){
   const side=k==='bowler'||k==='last'||k==='newbowl'||k==='retbowl';c.translate(side?919:67,590);c.scale(.79,.79)
  }else if(k==='duck'||k==='out'){c.translate(542,367);c.scale(.71,.71)}
  else{c.translate(372,555)}
  c.drawImage(pic,0,0)
  tx(title,108,46,32,'#fff','BC',279,'left')
  tx(sub,1020,46,30,'#fff','BC',513,'right')
  if(k==='overnow'){
    SCPlus.boxes(c,d,65,90,700,90,t.ink,'SCDIN')
    tx(val,1074,136,47,t.ink,'IN',278,'right')
  }else if(center){
    tx(main,282,136,43,t.ink,'BC',439)
    tx(center,571,136,33,t.ink,'IN',62)
    tx(val,850,136,43,t.ink,'BC',439)
  }else{
    tx(main,64,136,49,t.ink,'BC',ok(val)?653:1005,'left')
    tx(val,1074,136,k==='duck'||k==='out'?74:50,t.ink,'IN',310,'right')
  }
  let values=stats.filter(ok),step=1040/Math.max(1,values.length)
  values.forEach((s,i)=>tx(s,67+step*(i+.5),226,31,'#fff','BC',step-28))
 }
 async function render(cv,id,k,d,page=0){
  const t=styles[id],live=k==='strip'
  if(!t)throw Error('Unknown Diamond template')
  if(cv.width!==1920)cv.width=1920
  if(cv.height!==1080)cv.height=1080
  const c=cv.getContext('2d')
  c.resetTransform();c.clearRect(0,0,1920,1080)
  if(live?(!d||d.loaded===false||num(d.score)==null||num(d.wickets)==null||!ok(d.battingTeam)):!SCData.valid(k,d,page))return cv
  const kind=live?'base':cardKind(k),[pic]=await Promise.all([image(id,kind),loadFonts()])
  c.save()
  try{
   if(live){c.drawImage(pic,35,826);c.translate(60,846);strip(c,t,d)}
   else if(kind==='wide')wide(c,t,k,d,pic)
   else card(c,t,k,d,page,pic)
  }finally{c.restore()}
  return cv
 }
 function install(){
  if(installed)return;installed=true
  const old=SCCards.render,previous=SCCards.pages
  Object.assign(SCData.ids,ids)
  SCCards.render=(cv,id,...a)=>Object.hasOwn(styles,id)?render(cv,id,...a):old(cv,id,...a)
  SCCards.pages=(id,...a)=>Object.hasOwn(styles,id)?pages(id,...a):previous(id,...a)
 }
 return {install,ids,render,pages,matchRows,async surface(id){await loadFonts();return {t:styles[id],pic:await image(id,'wide')}}}
})()
