'use strict';
window.SCFour=(()=>{
 const root=new URL('.',document.currentScript.src),ids={'obs-falcon':'falcon','obs-emerald':'emerald','obs-crimson':'crimson','obs-turbo':'turbo'}
 const names={falcon:'Royal Falcon',emerald:'Emerald Crown',crimson:'Crimson Elite',turbo:'Yellow Turbo'}
 const cache=new Map(),fonts=[]
 function image(p,k){
  const f=p+'/'+k+'.png'
  if(!cache.has(f)){
   const img=new Image();img.src=new URL(f,root)
   cache.set(f,img.decode().then(()=>img).catch(e=>{cache.delete(f);throw e}))
   if(cache.size>12)cache.delete(cache.keys().next().value)
  }
  return cache.get(f)
 }
 const ov=n=>Number.isFinite(n)?Math.floor(n/6)+'.'+n%6:null
 const stat=(...v)=>v.every(x=>x!==null&&x!==undefined&&x!=='')?v.join(' '):''
 const figs=b=>b&&b.wickets!=null&&b.runs!=null?b.wickets+'–'+b.runs:''
 const rate=(n,b,m)=>Number.isFinite(n)&&b>0?(m*n/b).toFixed(2):null
 function pages(p,k,d){
  if(k==='ticker')return 6
  if(k==='summary')return 1+Object.keys(d.innings||{}).length
  if(k==='preview')return 2
  if(/^i[1-4]$/.test(k)){
   const a=d.innings[k[1]]
   return Math.max(1,Math.ceil(Math.max(a.batting.length,a.bowling.length)/6))
  }
  return 1
 }
 async function render(canvas,p,k,d,page=0){
  if(!Object.hasOwn(names,p))throw Error('Unknown OBS pack')
  if(!fonts.length)for(const [i,file] of ['BarlowCondensed-Bold.ttf','BarlowCondensed-BoldItalic.ttf'].entries())
   fonts.push(new FontFace('SCFour'+i,'url("'+window.SCAssets['fonts/'+file]+'")').load().then(f=>document.fonts.add(f)))
  const green=p==='emerald',red=p==='crimson',yellow=p==='turbo',dark='#07152a',white='#ffffff',fg=green?'#0b3024':yellow?'#101319':white,em=green?'#006640':yellow?dark:red?'#ffcb7f':'#ffcd53',head=green||red?white:dark
  const strip=k==='strip',chase=d.innings>=2&&d.target>0&&d.score!=null&&d.target>d.score&&(d.ballsLeft==null||d.ballsLeft>0),table=/^i[1-4]$/.test(k),player=['striker','partner','bowler','last','newbat','newbowl','retbowl'].includes(k),bowl=k==='bowler'||k==='last'||k==='newbowl'||k==='retbowl'
  const kind=strip?chase?'need':'projected':k==='stand'?'partnership':k==='summary'?'result':'batting'
  const [img,second]=await Promise.all([image(p,kind),table?image(p,'bowling'):player?image(p,bowl?'return-bowler':'this-match'):null,...fonts])
  if(canvas.width!==1920||canvas.height!==1080){canvas.width=1920;canvas.height=1080}
  const c=canvas.getContext('2d');c.resetTransform();c.clearRect(0,0,1920,1080)
  function text(x,y,w,h,v,col=fg,align='center',italic=false){
   if(v==null||v===''||/^(undefined|null|data not available|n\/a|not available)$/i.test(String(v).trim()))return
   let s=String(v).replace(/\s+/g,' ').trim().toUpperCase()
   c.save();c.fillStyle=col;c.textAlign=align;c.textBaseline='alphabetic'
   const font=()=>{c.font=h+'px "SCFour'+(+italic)+'"'}
   font();const a=c.measureText(s).width
   if(a>w-6){h=Math.max(Math.min(h,Math.max(17,h*.61)),h*(w-6)/a);font()}
   if(c.measureText(s).width>w-5){
    const chars=Array.from(s);while(chars.length&&c.measureText(chars.join('')+'…').width>w-5)chars.pop()
    s=chars.join('').trimEnd()+'…'
   }
   const m=c.measureText(s)
   c.fillText(s,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);c.restore()
  }
  const left=(x,y,w,h,v,col=fg,it=true)=>text(x,y,w,h,v,col,'left',it)
  const right=(x,y,w,h,v,col=em,it=true)=>text(x,y,w,h,v,col,'right',it)
  function plate(pic,x,y,width){
   const z=width/pic.width;c.setTransform(z,0,0,z,x,y);c.drawImage(pic,0,0);c.translate(6,8)
  }
  // Use the selected pack's own empty title and its original frame edges.
  function blank(x,y,width,h){
   const z=width/740;c.setTransform(z,0,0,z,x,y)
   c.drawImage(img,0,0,740,65,0,0,740,65)
   c.drawImage(img,0,112,740,324,0,65,740,h-65)
  }
  if(d.__board){
   const b=d.__board,h=b.hero?192:110+34*b.rows.length,w=b.hero?1030:1130
   blank((1920-w)/2,b.hero?480:455-h*w/1480,w,h)
   left(60,32,242,27,b.title,head);right(683,32,276,23,b.tag,green?fg:yellow?dark:white)
   SCBoardArt.inside(c,b,40,68,655,h-85,{ink:fg,head:green?'#075137':yellow?'#171a20':'#192642',acc:em},
    (s,x,y,z,col,m,align)=>text(x,y,m,z,s,col,align,false))
   return canvas
  }
  if(strip){
   plate(img,57,843,1806)
   const bat=d.batsmen||[],b=d.bowler||{},balls=d.balls??(d.overs!=null?Math.floor(d.overs)*6+Math.round((d.overs%1)*10):null),maxOv=d.maxOvers??d.totalOvers??d.matchOvers,crr=rate(d.score,balls,6)
   const score=d.score!=null&&d.wickets!=null?d.score+'/'+d.wickets:'',overs=stat(d.overs??ov(balls),'OV')
   const start=!chase?519:green?41:yellow?561:593,end=!chase?818:green?305:857
   bat.slice(0,2).forEach((v,i)=>{
    if(!v.name)return
    let name=v.name.replace(/\s*[(]c[)]\s*$/i,'').trim().split(/\s+/)
    if(name.join(' ').length>11&&name.length>1)name=[name[0][0]+'.',name.at(-1)]
    left(start,37+i*48,end-start-104,34,name.join(' ')+(v.striker?'*':''))
    right(end,37+i*48,103,32,v.runs!=null&&v.balls!=null?v.runs+' ('+v.balls+')':v.runs,fg,false)
   })
   const figures=figs(b)+(b.overs!=null?' ('+b.overs+')':'')
   if(!chase){
    left(43,84,245,45,d.battingTeam);text(385,32,163,31,overs);text(385,80,172,63,score,em,'center',true)
    left(876,35,294,36,b.name);left(876,83,294,36,figures,em,false)
    const proj=maxOv>0&&balls>0&&d.innings===1&&d.score!=null
    text(1311,33,198,26,proj?'Projected':'Run Rate');text(1292,80,122,55,proj?Math.max(d.score,Math.round(d.score*6*maxOv/balls)):crr,em,'center',true)
   }else{
    if(green){
     text(472,20,145,26,d.battingTeam,white);text(472,58,193,56,score,white);text(472,98,139,27,overs,white)
     text(742,43,231,38,stat('v',d.bowlingTeam),fg,'center',true);text(742,83,230,28,stat('CRR',crr),em)
    }else{
     const mid=yellow?171:red?243:251,sx=yellow?400:465
     text(mid,42,yellow?216:red?202:219,38,d.battingTeam,fg,'center',true);text(yellow?mid:red?219:227,84,yellow?178:190,31,stat('v',d.bowlingTeam),em)
     text(sx+8,43,151,65,score,red?white:dark,'center',true);text(sx-14,91,132,32,overs,red?white:dark)
    }
    left(940,25,195,32,b.name,fg,false);left(940,57,188,30,figures,fg,false)
    const chips=(d.thisOver||[]).slice(-10),step=217/Math.max(6,chips.length),r=Math.min(16,step*.46)
    for(let i=0;i<Math.max(6,chips.length);i++){
     const x=892+step*(i+.5),v=chips[i],hit=['4','6','W'].includes(String(v))
     c.beginPath();c.arc(x,93,r,0,Math.PI*2);c.lineWidth=1.5;c.strokeStyle=fg;c.fillStyle=v==null?(fg===white?dark:white):hit?v==='W'?'#d31b32':'#008849':white;c.fill();c.stroke()
     if(v!=null)text(x,93,r*2,r*1.45,v,hit?white:dark)
    }
    const color=red||green?white:dark,needRuns=d.target>0&&d.score!=null?d.target-d.score:0,needBalls=d.ballsLeft??(maxOv>0&&balls!=null?Math.max(0,maxOv*6-balls):0),need=d.innings>=2&&needRuns>0&&needBalls>0
    text(1229,42,129,35,need?'Need '+needRuns:'CRR',color,'center',true)
    text(1214,81,128,35,need?'Off '+needBalls:crr,color,'center',true)
   }
  }else if(table||k==='xi'){
   const xi=k==='xi',a=xi?null:d.innings[k[1]]
   for(let j=0;j<2;j++){
    const x=65+905*j
    if(xi)blank(x,170,885,606);else plate(j?second:img,x,244,885)
    const team=xi?j?d.teamB:d.teamA:j?a.versus:a.team
    left(67,31,228,29,xi?'Playing XI':j?'Bowling':'Batting',head)
    right(684,31,yellow?276:314,31,team)
    if(xi){
     d[j?'xiB':'xiA'].forEach((name,i)=>{
      const y=92+i*44
      c.fillStyle=fg+'10';c.fillRect(40,y-20,650,40)
      text(80,y,65,28,i+1,em);left(136,y,526,30,name,fg,false)
     })
    }else{
     const rows=j?a.bowling:a.batting,offset=Math.min(page,Math.max(0,Math.ceil(rows.length/6)-1))*6
     rows.slice(offset,offset+(d.__page&&!j?7:6)).forEach((v,i)=>{
      const step=d.__page&&!j?37:44,y=128+i*step;c.fillStyle=fg+(i%2?'06':'13');c.fillRect(34,y-step/2,656,step-2)
      const row=j?[v.overs,v.runs,v.wickets,v.economy??rate(v.runs,v.balls,6)]:[v.runs,v.balls,v.fours,v.sixes]
      left(43,y,276,31,v.name,fg,false)
      row.forEach((v,l)=>text([378,473,564,658][l],y,78,31,v,l===(j?2:0)?em:fg))
     })
     left(43,393,606,24,j?stat('Extras',a.extras):stat(a.title,'•',a.score,'•',a.overs,'Ov'),em,false)
    }
   }
  }else if(player){
   const v=d[k],title={striker:'Striker',partner:'Non-Striker',bowler:'Current Bowler',last:'Previous Bowler',newbat:'New Batsman',newbowl:'New Bowler',retbowl:'Returning Bowler'}[k]
   const cr=(k==='newbat'||k==='newbowl')&&v.career&&(v.career.matches!=null||v.career.runs!=null||v.career.wickets!=null)?v.career:null
   const z=770/646;c.setTransform(z,0,0,z,bowl?1070:80,550)
   c.drawImage(second,0,0);c.drawImage(img,0,0,395,65,0,0,344,66)
   left(61,36,205,27,title,head);right(516,36,yellow?137:158,21,cr?'Career Records':bowl?v.team:null)
   left(44,103,363,47,v.name);right(593,103,173,44,cr&&!bowl?cr.runs+' Runs':cr&&bowl?cr.wickets+' Wkts':bowl?figs(v):v.runs+' ('+v.balls+')')
   const vs=cr&&bowl?[cr.matches,cr.runs,figs(v),ov(v.balls)]:cr?[cr.matches,cr.wickets,v.runs+' ('+v.balls+')',v.team]:bowl?[ov(v.balls),v.maidens,v.economy??rate(v.runs,v.balls,6),v.dots]:[v.fours,v.sixes,rate(v.runs,v.balls,100),v.team]
   if(cr){
    // Plate labels are baked (4s/6s/SR/Team): cover and write career labels.
    c.fillStyle=green?'#e8f5ee':yellow?'#f5f0dc':'#0a1c38';c.fillRect(28,132,592,38)
    ;(bowl?['Matches','Career Runs','This Match','Overs']:['Matches','Career Wkts','This Match','Team']).forEach((n,i)=>text(107+143*i,151,i===3?127:132,21,n,green||yellow?dark:'#cfe3ff'))
   }
   vs.forEach((n,i)=>text(107+143*i,184,i===3?127:132,i===3&&!bowl?24:34,n))
  }else if(k==='stand'){
   const v=d.stand;plate(img,428,570,1064)
   right(795,39,409,45,v.balls!=null?v.runs+' Off '+v.balls:stat(v.runs,'Runs'))
   for(let i=0;i<2;i++){left(43+i*412,101,251,35,i?v.b:v.a);right(387+i*412,101,90,35,i?v.bRuns:v.aRuns)}
   if(v.aRuns+v.bRuns>0){c.fillStyle=red?'#ef2845':'#ffb711';c.fillRect(43,135,757*v.aRuns/(v.aRuns+v.bRuns),15)}
  }else if(k==='summary'){
   plate(img,160,669,1600)
   const a=Object.values(d.innings||{}),v=a[page-1]
   if(v){left(42,86,230,32,v.title);left(325,62,510,46,v.team);right(1210,62,362,41,stat(v.score,'•',v.overs,'OV'))}
   else{left(335,61,578,42,d.result,em);a.slice(0,2).forEach((v,i)=>right(1210,36+47*i,280,30,stat(v.team,v.score),fg,false))}
  }else if(SCPlus.special(k)){
   if(!SCData.valid(k,d))return canvas
   const [title,sub,main,val,stats]=SCPlus.data(k,d)
   blank(390,556,1140,172)
   left(67,35,230,28,title,head)
   right(682,35,340,26,k==='overnow'?sub:'Fall of Wicket  '+d.recent.fall)
   if(k==='overnow'){
    SCPlus.boxes(c,d,40,74,482,77,fg,'SCFour0')
    right(690,111,154,38,val,em)
   }else{
    left(44,107,225,35,main);text(348,107,125,34,val,em,'center',true);right(690,107,260,30,stats[0],fg)
   }
  }else{
   const v=d.stand||{},b=d.bowler||{},a=d.potm||{}
   const ticker=[['Toss',d.toss],['Tournament',d.tournament,d.ground],['Partnership',stat(v.a,v.aRuns),stat(v.b,v.bRuns),stat(v.runs,'Runs')],['Boundaries',d.battingTeam,'',d.fours+d.sixes],['Fours & Sixes',d.battingTeam,stat(d.fours,'4s'),stat(d.sixes,'6s')],['Bowler Analysis',b.name,stat(ov(b.balls),'Overs'),figs(b)]]
   const line=k==='ticker'?ticker[page]:k==='preview'?page?['Match Details',d.ground,d.date,d.time]:['Match Preview',d.teamA,d.teamB,'VS']:k==='need'?['Runs Needed',d.battingTeam,stat(d.remaining,'Balls'),stat(d.need,'Runs')]:k==='duck'?['DUCK',d.out?.name,stat(d.out?.balls,'Balls'),'0']:k==='out'?['Batsman Out',d.out?.name,stat(d.out?.balls,'Balls'),d.out?.runs]:['Player Of The Match',a.name,a.team,a.stat]
   const [label,main,other,num]=line,w=k==='ticker'?925:k==='duck'?650:k==='out'?850:1030
   blank((1920-w)/2,k==='ticker'?986-w*172/740:k==='duck'||k==='out'?433:580,w,172)
   left(67,35,230,28,label,head)
   right(684,35,yellow?276:318,26,k==='preview'?d.tournament:k==='need'?stat('Target',d.target):k==='potm'?a.detail:null)
   if(num!=null&&other){left(42,106,245,36,main);text(360,106,130,35,num,em,'center',true);right(682,106,245,36,other,fg)}
   else{left(42,106,other||num!=null?316:625,39,main);right(682,106,309,35,num??other)}
  }
  c.resetTransform();return canvas
 }
 function install(){
  const old=SCCards.render,oldPages=SCCards.pages
  for(const [t,p] of Object.entries(ids))SCData.ids[t]=p
  SCCards.render=(cv,id,...args)=>Object.hasOwn(names,id)?render(cv,id,...args):old(cv,id,...args)
  SCCards.pages=(id,...args)=>Object.hasOwn(names,id)?pages(id,...args):oldPages(id,...args)
 }
 return {ids,names,render,pages,install}
})()
