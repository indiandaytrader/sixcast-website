/* One data contract. Each art pack owns its outline, material, type and spacing. */
'use strict';
window.SCBoardArt=(()=>{
 const W='#ffffff'
 function ink(c,B,I=B){
  return (v,x,y,z,col,m,a='center',f='B')=>{
   if(v==null||v==='')return
   c.save();c.textAlign=a;c.textBaseline='middle';c.fillStyle=col
   const words=String(v),family=f==='I'?I:B
   c.font='700 '+z+'px "'+family+'", sans-serif'
   if(c.measureText(words).width>m)c.font='700 '+Math.max(z*.76,z*m/c.measureText(words).width)+'px "'+family+'", sans-serif'
   c.fillText(words,x,y,m);c.restore()
  }
 }
 function inside(c,b,x,y,w,h,p,tx){
  const bar=(u,v,a,z,color)=>{c.fillStyle=color;c.fillRect(u,v,a,z)}
  if(p.paper)bar(x,y,w,h,p.paper)
  if(b.hero){
   let span=b.stats.length?w*.55:w
   tx(b.hero,x+w*.025,y+h*.34,Math.min(49,h*.31),p.ink,span-w*.05,'left')
   tx(b.team,x+w*.025,y+h*.70,Math.min(27,h*.195),p.ink,span-w*.05,'left','I')
   b.stats.forEach(([k,v],j)=>{
    const dx=(w-span)/b.stats.length,u=x+span+dx*j
    bar(u,y+h*.18,2,h*.64,p.ink.length===4?p.ink+'4':p.ink+'45')
    tx(k,u+dx/2,y+h*.31,Math.min(20,h*.15),p.ink,dx-10,'center','I')
    tx(v,u+dx/2,y+h*.65,Math.min(47,h*.314),p.ink,dx-12)
   })
   return
  }
  const dy=h/(1+b.rows.length)
  bar(x,y,w,dy,p.head)
  ;[b.heads,...b.rows].forEach((r,j)=>{
   const cy=y+dy*(j+.5)
   if(j%2)bar(x,y+dy*j,w,dy-1,p.ink.length===4?p.ink+'1':p.ink+'10')
   if(j===1)bar(x,y+dy,5,dy,p.acc)
   let u=x
   r.forEach((v,i)=>{
    const span=w*b.widths[i],left=i===1
    tx(v,u+(left?6:span/2),cy,Math.min(j?33:24,dy*(j?.70:.54)),j?p.ink:W,span-10,left?'left':'center',j?'B':'I')
    u+=span
   })
  })
 }
 function series(cv,pen,m,b,five){
  const {accent,base,mid,plate,txt,frost,shine2}=pen,c=cv.getContext('2d')
  const w=b.hero?936:1260,h=b.hero?239:177+b.rows.length*51,x=(1920-w)/2,y=b.hero?520:440-h/2
  const ty=(s,u,v,z,color,l,a='center',font='B')=>txt(s,u,v,z,color,font,a,l,m===2?.08:0)
  if(five&&!b.hero){
   const path=new Path2D('M'+(x+54)+' '+y+'h'+(w-108)+'l54 54v'+(h-98)+'l-44 44h-'+(w-88)+'l-44 -44v-'+(h-98)+'Z')
   const rim=c.createLinearGradient(x,y,x+w,y)
   ;[accent,W,mid,accent,W,accent].forEach((v,i)=>rim.addColorStop(i/5,v))
   c.fillStyle=frost;c.fill(path);c.lineWidth=5;c.strokeStyle=rim;c.stroke(path)
   c.save();c.clip(path)
   const head=c.createLinearGradient(x,y,x+w,y)
   ;[base,mid,shine2,mid,base].forEach((v,i)=>head.addColorStop(i/4,v))
   c.fillStyle=head;c.fillRect(x,y,w,94);c.fillRect(x,y+h-29,w,29)
   for(let n=0;n<3;n++){c.fillStyle=accent;c.fillRect(x+54+n*8,y+29,4,40)}
   c.restore()
  }else plate(x,y,w,h,38)
  const hh=b.hero?h*.4:95
  ty(b.title,x+96,y+hh/2,42,W,w*.52,'left')
  ty(b.tag,x+w-100,y+hh/2,25,accent,w*.32,'right','I')
  inside(c,b,x+55,y+hh+5,w-110,h-hh-(b.hero?19:38),{ink:five&&!b.hero?base:frost,head:mid,acc:accent},ty)
 }
 async function imagePanel(cv,id,b,ispl){
  const c=cv.getContext('2d')
  const a=ispl?await SCISPL.art(id):await SCDiamond.surface(id)
  const tx=ink(c,ispl?'ISPLB':'SCDBC',ispl?'ISPLI':'SCDIN')
  const pic=ispl?a.table:a.pic,accent=ispl?a.p[5]:a.t.accent,col=ispl?W:a.t.ink
  const width=pic.width,hh=ispl?66:106,foot=ispl?498:704,end=pic.height
  const y=b.hero?485:ispl?119:87,scale=ispl?1.18:.98,h=b.hero?164:foot-hh
  c.save();c.translate((1920-width*scale)/2,y);c.scale(scale,scale)
  c.drawImage(pic,0,0,width,hh,0,0,width,hh)
  c.drawImage(pic,0,hh,width,foot-hh,0,hh,width,h)
  c.drawImage(pic,0,foot,width,end-foot,0,hh+h,width,end-foot)
  // The original ISPL header has a baked-in wordmark. Extend its own
  // unlettered header band over that area only on the new manual boards.
  if(ispl)c.drawImage(pic,600,3,37,60,655,3,128,60)
  tx(b.title,ispl?60:108,ispl?33:55,36,W,525,'left')
  if(!b.hero)tx(b.rows.length+' TEAMS'.replace('TEAMS',b.k==='points'?'TEAMS':'PLAYERS'),ispl?754:739,ispl?33:55,24,W,135,'right')
  inside(c,b,ispl?58:52,hh+4,ispl?720:767,h-10,{ink:col,acc:accent,head:ispl?'#ffffff13':'#111c35'},tx)
  tx(b.tag||b.team||b.title,width*.5,hh+h+(ispl?32:37),28,W,width-180)
  c.restore()
 }
 const proAdded=['striker','partner','last','summary','potm','need','stand','recent','overnow','ticker','newbat','newbowl','duck','bowler']
 function detail(k,d,i){
  const r=d[k==='duck'?'out':k],bowl=['bowler','newbowl','last'].includes(k),career=k==='newbat'||k==='newbowl'
  const title={striker:'STRIKER',partner:'NON-STRIKER',last:'PREVIOUS BOWLER',bowler:'CURRENT BOWLER',newbat:'NEW BATSMAN',newbowl:'NEW BOWLER',duck:'DUCK',recent:'LAST WICKET',potm:'PLAYER OF THE MATCH',summary:'MATCH SUMMARY',need:'RUNS NEEDED',stand:'PARTNERSHIP',ticker:'MATCH UPDATE',overnow:'THIS OVER'}[k]
  const base={k,title,rows:[],stats:[],tag:'',team:'',right:bowl,side:true}
  const valid=a=>a.filter(v=>SCComplete.present(v[1]))
  if(k==='summary')return {...base,side:false,tag:d.result||d.tournament,heads:['INN','TEAM','SCORE','OVERS'],widths:[.13,.47,.21,.19],
   rows:Object.entries(d.innings).filter(([,a])=>a.score).map(([n,a])=>[n,a.team,a.score,a.overs]),hero:!Object.values(d.innings).some(a=>a.score)?d.result:null}
  if(k==='ticker'){
   const opts=[d.toss,d.tournament,d.stand&&[d.stand.a,d.stand.b,d.stand.runs+' ('+d.stand.balls+')'].join('   •   '),d.fours!=null&&d.battingTeam+'   •   '+d.fours+' FOURS',d.sixes!=null&&d.battingTeam+'   •   '+d.sixes+' SIXES',d.bowler&&d.bowler.name+'   '+d.bowler.wickets+' / '+d.bowler.runs].filter(x=>typeof x==='string'&&x.trim())
   return {...base,hero:opts[i%opts.length],side:false}
  }
  if(k==='need')return {...base,hero:d.battingTeam,stats:[['NEED',d.need],['BALLS',d.remaining]],side:false}
  if(k==='stand')return {...base,hero:r.a+'  &  '+r.b,team:d.battingTeam,stats:[['RUNS',r.runs],['BALLS',r.balls]],side:false}
  if(k==='overnow')return {...base,hero:r.balls.join('   '),team:r.bowler,stats:[['RUNS',r.total]],right:true}
  const p=career&&r.career||r
  let stats=k==='potm'&&r.wickets!=null&&r.balls==null?[['WKTS',r.wickets],['CONCEDED',r.runs]]:career&&r.career?[['MATCHES',p.matches],[bowl?'WKTS':'RUNS',bowl?p.wickets:p.runs],[bowl?'BEST':'HS',bowl?p.best??p.bestBowling:p.hs??p.highestScore]]:bowl?[['O',p.overs??(Math.floor(p.balls/6)+'.'+p.balls%6)],['R',p.runs],['W',p.wickets]]:[['RUNS',p.runs],['BALLS',p.balls],['WKTS',p.wickets]]
  return {...base,hero:r.name,tag:career&&r.career?'CAREER':k==='recent'?r.fall:'',team:r.how||r.team||(k==='potm'?'':bowl?d.opponent:d.battingTeam),stats:valid(stats)}
 }
 let fonts
 async function pro(cv,t,b,rec){
  const m=SIXCAST_MANIFEST.themes[t],c=cv.getContext('2d'),tx=ink(c,'SC Barlow','SC Space')
  if(!fonts)fonts=Promise.all(Object.entries(SIXCAST_MANIFEST.fonts).map(async([f,path])=>{
   const font=await new FontFace(f,'url("sc-premium-pro/'+path+'")').load();document.fonts.add(font)
  })).catch(()=>{})
  await fonts
  function outline(x,y,w,h){
   const p=new Path2D()
   if(m.shape==='round')p.roundRect(x,y,w,h,Math.min(36,h*.26))
   else if(m.shape==='race'){p.moveTo(x+36,y);p.lineTo(x+w,y);p.lineTo(x+w-36,y+h);p.lineTo(x,y+h);p.closePath()}
   else{p.moveTo(x+23,y);p.lineTo(x+w,y);p.lineTo(x+w,y+h-23);p.lineTo(x+w-23,y+h);p.lineTo(x,y+h);p.lineTo(x,y+23);p.closePath()}
   return p
  }
  function face(x,y,w,h,title,tag){
   const p=outline(x,y,w,h)
   const g=c.createLinearGradient(x,y,x+w,y+h)
   ;[m.dark,'#101826',m.dark,'#070c16'].forEach((s,i)=>g.addColorStop(i/3,s))
   c.fillStyle=g;c.fill(p);c.save();c.clip(p)
   let s=c.createLinearGradient(x,y,x,y+70)
   ;[W,m.light,m.accent,m.light,m.accent].forEach((v,i)=>s.addColorStop([0,.1,.53,.56,1][i],v))
   c.fillStyle=s;c.fillRect(x,y,w,68);c.fillRect(x,y+h-7,w,7)
   c.restore();c.lineWidth=3;c.strokeStyle=m.accent;c.stroke(p)
   tx(title,x+58,y+34,37,m.darkText,w*(tag?.54:.82),'left')
   tx(tag,x+w-54,y+34,24,m.darkText,w*.31,'right','I')
  }
  if(rec){
   const x=250,w=1420,h=125+54*2+44*(rec.batting.length+rec.bowling.length),y=472-h/2
   face(x,y,w,h,rec.title.toUpperCase()+'   /   '+rec.team,rec.score+'   •   '+rec.overs+' OV')
   let v=y+80
   for(const bowl of [false,true]){
    const rows=bowl?rec.bowling:rec.batting
    const table={rows:rows.map(r=>bowl?[r.name,r.overs,r.maidens,r.runs,r.wickets,r.economy]:[r.name,r.runs,r.balls,r.fours,r.sixes,r.sr]),heads:bowl?['BOWLING','O','M','R','W','ECON']:['BATTING','R','B','4s','6s','SR'],widths:[.41,.12,.11,.11,.11,.14]}
    inside(c,table,x+49,v,w-98,44*(rows.length+1),{head:m.accent+'44',ink:W,acc:m.accent},tx)
    v+=44*(rows.length+1)+7
   }
   return
  }
  if(b.k==='ticker'){
   face(80,763,1760,118,b.title,'')
   tx(b.hero,960,853,31,W,1620);return
  }
  const w=b.side?784:b.hero?998:1230,h=b.hero?226:145+b.rows.length*54
  const x=b.side?(b.right?1856-w:64):(1920-w)/2,y=b.side?613:b.hero?528:450-h/2
  face(x,y,w,h,b.title,b.tag)
  inside(c,b,x+44,y+76,w-88,h-96,{ink:W,head:m.accent+'44',acc:m.accent},tx)
 }
 const isPro=t=>window.SCPremiumPro?.isPro(t)
 const isInnings=k=>/^i[1-4]$/.test(k)
 const leagueAdded=['ticker','striker','partner','bowler','last','duck']
 const owns=(t,k)=>t==='obs-league'&&leagueAdded.includes(k)||SCComplete.extra.includes(k)||isInnings(k)||isPro(t)&&proAdded.includes(k)
 async function draw(cv,t,k,d,i=0){
  cv.width=1920;cv.height=1080
  const id=SCData.ids[t],inn=isInnings(k),seven=SC7Data.ids.indexOf(t)
  if(t==='obs-club-t10'){
   await SCClubArt.ready()
   if(!SCClubArt.card(cv,k,d,i))throw Error('Unavailable Club card')
   return
  }
  const b=inn?null:SCComplete.extra.includes(k)?SCComplete.board(k,d):detail(k,d,i)
  if(inn)d=SCComplete.page(k,d,i)
  const rec=inn?d.innings[k[1]]:null
  if(isPro(t))return pro(cv,t,b,rec)
  if(t==='obs-league')return SCLeagueCanvas.drawBoard(cv,b,rec&&{...rec,total:rec.score,opponent:rec.versus})
  if(seven>=0){
   await SC7Art.ready
   return SC7Art.graphic(seven,{...d,raw:d.raw||{},__board:b},k)
  }
  if(inn)return void await SCCards.render(cv,id,k,d,0)
  if(window.SCNative?.[t])return SCNative[t](cv,b)
  if(SCISPL.ids[t])return imagePanel(cv,id,b,true)
  if(SCDiamond.ids[t])return imagePanel(cv,id,b,false)
  if(SCFour.ids[t])return void await SCFour.render(cv,id,k,{...d,__board:b})
  throw Error('Unsupported pack')
 }
 return {inside,series,draw,owns,leagueAdded,proAdded,isInnings}
})();
