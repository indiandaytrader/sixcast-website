'use strict';
window.SCCards=(()=>{
const root=new URL('.',document.currentScript.src),NA='',themes=window.SCThemes
const groups={
 'Match Setup':{preview:'Match Preview',xi:'Playing XI'},
 'Players':{striker:'Striker',partner:'Non-Striker',bowler:'Current Bowler',last:'Previous Bowler',duck:'DUCK',out:'Out Batsman',newbat:'New Batsman',newbowl:'New Bowler',retbowl:'Returning Bowler'},
 'Live Match':{recent:'Last Wicket',overnow:'This Over',stand:'Current Partnership',need:'Runs Needed',ticker:'Bottom Ticker'},
 'Scorecards':{i1:'1st Innings',i2:'2nd Innings',i3:'3rd Innings',i4:'4th Innings'},
 'Result':{summary:'Match Summary',potm:'Player Of The Match'},'Tournament':{points:'Points Table',bestbat:'Best Batsman',bestbowl:'Best Bowler',mvp:'MVP / Best Fielder',topscorer:'Top Scorer'}}
const labels=Object.assign({},...Object.values(groups)),images=new Map(),fonts=new Map()
const ok=x=>typeof x==='string'?!!x.trim():Number.isFinite(x),val=x=>ok(x)?x:NA
const fmt=(...v)=>v.every(ok)?v.join(' '):NA
const rate=(a,b,n)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?(n*a/b).toFixed(2):null
const ov=b=>Number.isInteger(b)&&b>=0?Math.floor(b/6)+'.'+b%6:null
const lines=(d,k)=>{
 const s=d.stand||{},b=d.bowler||{},f=d.fours,h=d.sixes
 const tf=[['Toss',d.toss],['Tournament',d.tournament,d.ground],['Partnership',fmt(s.a,s.aRuns),fmt(s.b,s.bRuns),s.runs],['Boundaries',Number.isFinite(f)&&Number.isFinite(h)?f+h:null,d.battingTeam],['Fours & Sixes',d.battingTeam,fmt(h,h===1?'Six':'Sixes'),fmt(f,f===1?'Four':'Fours')],['Bowler Analysis',b.name,fmt(b.wickets,'/',b.runs),fmt(ov(b.balls),'Overs')]]
 switch(k){
 case 'ticker':return tf
 case 'preview':return [['Match Preview',d.teamA,d.teamB,'VS',d.tournament],['Match Details',d.ground,d.date,d.time,d.teamA,d.teamB]]
 case 'stand':return [['Current Partnership',fmt(s.a,s.aRuns),fmt(s.b,s.bRuns),fmt(s.runs,'Runs'),fmt(s.balls,'Balls'),d.battingTeam]]
 case 'need':return [['Runs Needed',d.battingTeam,fmt(d.remaining,'Balls'),fmt(d.need,'Runs'),d.opponent,fmt('Target',d.target)]]
 case 'duck':return [['DUCK',d.out?.confirmed===true&&d.out?.runs===0?d.out.name:NA,d.out?.confirmed===true&&d.out?.runs===0?fmt(d.out.balls,'Balls'):NA,d.out?.confirmed===true&&d.out?.runs===0?0:null]]
 case 'out':return [['Batsman Out',d.out?.name,fmt(d.out?.balls,'Balls'),d.out?.runs,d.out?.how||(d.out?.status&&d.out.status!=='OUT'?d.out.status:NA),fmt('Fall',d.out?.fall)]]
 case 'potm':return [['Player Of The Match',d.potm?.name,d.potm?.team,d.potm?.stat,d.potm?.detail]]
 case 'points':return (d.clubT10?.points||[]).slice(0,10).map(r=>['Points Table',r.team,fmt('M',r.played,'W',r.won,'L',r.lost),fmt(r.points,'Pts'),fmt('NRR',r.nrr),d.clubT10?.tournament])
 case 'bestbat':case 'topscorer':return (d.clubT10?.batting||[]).map(r=>[labels[k],r.name,r.team,fmt(r.runs,'Runs'),fmt('Inn',r.matches),d.clubT10?.tournament])
 case 'bestbowl':return (d.clubT10?.bowling||[]).map(r=>['Best Bowler',r.name,r.team,fmt(r.wickets,'Wkts'),fmt('Inn',r.matches),d.clubT10?.tournament])
 case 'mvp':return (d.clubT10?.fielding||[]).map(r=>['MVP / Best Fielder',r.name,r.team,fmt(r.total??r.catches,'Dismissals'),fmt('Inn',r.matches),d.clubT10?.tournament])
 case 'summary':return [[labels[k],d.result||d.tournament,d.tournament,d.margin||'Live'],...Object.values(d.innings||{}).filter(a=>a.score&&a.score!=='0/0').map((a,i)=>[labels[k],a.team,a.versus,a.score,fmt(a.overs,'Overs'),a.title])]
 default:return (Array.isArray(d[k])&&d[k].length?d[k]:[{}]).map(x=>[labels[k],x.name,x.team,x.stat,x.detail||d.tournament])
 }}
function pages(id,k,d={}){
 if(SCPlus.special(k))return 1
 const p=themes[id]
 if(/^i[1-4]$/.test(k)){
  const s=d.innings?.[k[1]]||{}
  const A=Math.max(1,Math.ceil((s.batting?.length||0)/(p.slim?5:11))),B=Math.max(1,Math.ceil((s.bowling?.length||0)/(p.slim?3:p.ultra?11:5)))
  return p.ultra?A+B:Math.max(A,B)
 }
 if(k==='xi')return p.slim?2:Math.max(1,Math.ceil(Math.max(d.xiA?.length||0,d.xiB?.length||0)/11))
 return ['striker','partner','bowler','last','out','newbat','newbowl','retbowl'].includes(k)?1:lines(d,k).length
}
async function render(canvas,id,k,d={},page=0){
 const p=themes[id]
 if(!p||!Object.prototype.hasOwnProperty.call(labels,k))throw Error('Unknown pack or card')
 const U=p.ultra,S=p.slim,profile=['striker','partner','bowler','last','out','newbat','newbowl','retbowl'].includes(k),bowl=k==='bowler'||k==='last'||k==='newbowl'||k==='retbowl'
 const score=/^i[1-4]$/.test(k),a=score?d.innings?.[k[1]]||{}:{},batPages=Math.max(1,Math.ceil((a.batting?.length||0)/(S?5:11))),isBowl=score&&page>=batPages
 const [file,bb,F]=p[profile?bowl?'w':'b':U&&isBowl?'l':'t']
 if(!images.has(file)){
  const img=new Image();img.src=(window.SCAssets&&window.SCAssets['art/'+file])||new URL('art/'+file,root)
  images.set(file,img.decode().then(()=>img))
  if(images.size>3)images.delete(images.keys().next().value)
 }
 const [img]=await Promise.all([images.get(file),...Array.from(new Set(Object.values(F).map(f=>f[5]))).map(name=>{
  if(!fonts.has(name))fonts.set(name,new FontFace(name,'url("'+((window.SCAssets&&window.SCAssets['fonts/'+name])||new URL('fonts/'+name,root))+'")').load().then(f=>document.fonts.add(f)))
  return fonts.get(name)
 })])
 canvas.width=1920;canvas.height=1080
 const c=canvas.getContext('2d');c.imageSmoothingQuality='high'
 const [x,y,r,b]=bb,w=r-x
 function plate(X,Y,W,H,left,top,width){
  const z=width/W
  c.setTransform(z,0,0,z,left-X*z,top-Y*z)
  c.drawImage(img,X,Y,W,H,X,Y,W,H)
 }
 function put(key,value,options={}){
  const f=F[key];if(!f||!ok(value)||/^(?:data not available|not available|n\/a|undefined|null)$/i.test(String(value).trim()))return
  let [X,Y,W,H,color,face,align,cap,tracking]=f
  X=options.x??X;Y=options.y??Y;W=options.w??W;H=options.h??H
  // A field is a box, not a horizontal stretch target.
  if(profile&&key==='batter.name')W=Math.max(W,258)
  if(k==='xi'&&/^fall[12]\.name$/.test(key))W=id===9?176:410
  if(id===18&&key==='bowler.dots')W=38
  if(profile&&key==='@fifties')W+=7
  if(S&&score){
   if(/^(bat|bowl)\d+\.name$/.test(key)){W=246;H=18}
   else if(/^(bat|bowl)\d+\./.test(key))W=Math.max(/sr|economy|econ/.test(key)?79:44,W)
   if(key==='opp.name')W=460
   if(key==='extras')W=64
  }
  if(!S&&!U&&key==='opponent')W=365
  if(!S&&!U&&key==='need'&&k==='xi'){W=420;H=30}
  if(!S&&!U&&key==='@scope'){H=Math.min(H,21);Y-=1}
  if(!S&&!U&&profile&&key.startsWith('@')&&!['@role','@scope'].includes(key))H=Math.min(H,id<=5?20:17)
  let v=String(value).replace(/^(YET_TO_BAT|NOT_OUT)$/i,x=>x==='YET_TO_BAT'?'Yet To Bat':'Not Out').replace(/\s+/g,' ').trim()
  if(!v)return
  const alignTo=options.align||align
  c.save()
  c.fillStyle=options.color||color;c.textAlign=alignTo;c.textBaseline='alphabetic'
  if('letterSpacing' in c)c.letterSpacing='0px'
  const limit=Math.max(1,W-3),min=Math.min(H,profile?(U?17:16):S?15:/status/.test(key)||key.startsWith('fall')?16:20)
  const measure=txt=>{const m=c.measureText(txt);return Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0))}
  c.font=H+'px "'+face+'"'
  const span=measure(v)
  if(span>limit){
   H=Math.max(min,H*limit/span*.986)
   c.font=H+'px "'+face+'"'
   if(measure(v)>limit&&/status/.test(key))v=v.replace(/(c |b )(†?)([A-Za-z])[A-Za-z]+ (?=[A-Za-z]+(?: b |$))/g,'$1$2$3. ')
   if(measure(v)>limit){
    const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(v),part=>part.segment):Array.from(v)
    let lo=0,hi=units.length
    while(lo<hi){
     const mid=Math.ceil((lo+hi)/2)
     if(measure(units.slice(0,mid).join('')+'…')<=limit)lo=mid
     else hi=mid-1
    }
    v=units.slice(0,lo).join('').trimEnd()+'…'
   }
  }
  const m=c.measureText(v),ink=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
  const baseline=Y+(Number.isFinite(ink)?ink:H*.35)
  c.fillText(v,X,baseline)
  c.restore()
 }
 const fields=map=>Object.entries(map).forEach(([key,v])=>put(key,v))
 function header(title,sub,number,right,extra,detail){
  if(U){
   fields({'team.name':title,'team.versus':sub,'chase.summary':right,'chase.context':extra,'innings.description':extra})
   const [cx,cy,cw]=({18:[1030,116,326],19:[1030,116,326],20:[1010,126,312],21:[960,130,270],22:[1040,126,305],23:[962,126,310],24:[325,126,304]})[id]
   put('team.score',number,{x:cx,y:cy-(detail?17:0),w:cw,h:detail?46:Math.min(72,F['team.score'][3])})
   if(detail)put('team.score',detail,{x:cx,y:cy+30,w:cw,h:25})
  }
  else if(S){
   put('team',title,{w:436,h:30,y:192});put('team',sub,{x:820,w:282,h:18,y:151});put('score',number,{w:130,h:26})
   put('score',right,{w:130,y:192,h:17})
  }else{
   fields({team:title,match:sub});put('score',number,detail?{y:124,h:48}:typeof number==='string'&&number.length>5?{h:42}:{})
   put('overs',right,{x:F.overs[0]+95,w:350,y:129,h:34,align:'center'})
   put('crr',extra,{x:F.overs[0]+95,w:350,y:172,h:25,align:'center'})
   if(detail)put('score',detail,{y:177,h:21})
  }
 }
 if(SCPlus.special(k)){
  if(!SCData.valid(k,d))return canvas
  const [cap,sub,who,value,info]=SCPlus.data(k,d),over=k==='overnow'
  const bottom=S?225:U?(id===18||id===19?188:211):219
  const width=S?1180:1540,ht=(bottom-y)*width/w
  plate(x,y,w,bottom-y,960-width/2,855-ht,width)
  if(S){
    put('team',over?cap+'  ·  '+sub:cap+'   '+value,{x:821,y:149,w:295,h:19,align:'left'})
    if(over)SCPlus.boxes(c,d,673,170,438,49,F.team[4],F.team[5])
    else put('team',who,{x:674,y:193,w:438,h:30,align:'left'})
    put('score',over?value:d.recent.fall,{x:1198,y:over?174:150,w:145,h:25,align:'center'})
    if(!over){
      const cut=info[0].indexOf(' b ')
      if(info[0].length>16&&cut>0){
        put('score',info[0].slice(0,cut),{x:1198,y:178,w:146,h:15,align:'center'})
        put('score',info[0].slice(cut+1),{x:1198,y:198,w:146,h:15,align:'center'})
      }else put('score',info[0],{x:1198,y:190,w:146,h:16,align:'center'})
    }
  }else if(over){
    const f=F[U?'team.name':'team']
    header('',cap,value,sub,'')
    SCPlus.boxes(c,d,f[0],f[1]-30,f[2],60,f[4],f[5])
  }else header(who,cap,d.recent.fall,info[0],sub,value)
 }else if(profile){
  const m=d[k]||{},title=labels[k],width=U?510:S?500:Math.min(w,835)
  // New batsman/bowler: career records (Matches/Runs/Wickets from the
  // player profile feed) instead of a bare 0/0. No career data = the
  // this-match figures below, title still New Batsman/New Bowler.
  const cr=(k==='newbat'||k==='newbowl')&&m.career&&(m.career.matches!=null||m.career.runs!=null||m.career.wickets!=null)?m.career:null
  plate(x,y,w,b-y,bowl?1840-width:80,874-(b-y)*width/w,width)
  if(U){
   if(bowl&&cr)fields({'bowler.title':title,'bowler.name':val(m.name),'bowler.figures':fmt(cr.wickets,'Wkts'),'bowler.spell':fmt(cr.matches,'Matches'),'bowler.dotsLabel':'Dots','bowler.dots':val(m.dots),'bowler.maidensLabel':'M','bowler.maidens':val(m.maidens),'bowler.econLabel':'Econ','bowler.econ':val(rate(m.runs,m.balls,6))})
   else if(bowl)fields({'bowler.title':title,'bowler.name':val(m.name),'bowler.figures':fmt(m.wickets,'/',m.runs),'bowler.spell':fmt(ov(m.balls),'Ov'),'bowler.dotsLabel':'Dots','bowler.dots':val(m.dots),'bowler.maidensLabel':'M','bowler.maidens':val(m.maidens),'bowler.econLabel':'Econ','bowler.econ':val(rate(m.runs,m.balls,6))})
   else if(cr)fields({'batter.title':title,'batter.name':val(m.name),'batter.score':val(cr.runs),'batter.balls':fmt(cr.matches,'Matches'),'batter.foursLabel':'W','batter.fours':val(cr.wickets),'batter.sixesLabel':'4s','batter.sixes':val(m.fours),'batter.srLabel':'6s','batter.sr':val(m.sixes)})
   else fields({'batter.title':title,'batter.name':val(m.name),'batter.score':val(m.runs),'batter.balls':fmt(m.balls,'Balls'),'batter.foursLabel':'4s','batter.fours':val(m.fours),'batter.sixesLabel':'6s','batter.sixes':val(m.sixes),'batter.srLabel':'SR','batter.sr':val(rate(m.runs,m.balls,100))})
  }else if(S){
   // Replace the embedded career heading and captions with clean pixels from the same plate.
   c.drawImage(img,329,725,82,25,56,717,352,30)
   put('name',title,{y:732,h:17,w:410})
   put('name',val(m.name));put('team',cr?((m.team?m.team+' • ':'')+'Career Records'):m.team,{h:15,y:782})
   const stats=cr&&bowl?[['matches','Career Matches',cr.matches],['wickets','Career Wickets',cr.wickets],['average','Career Runs',cr.runs],['economy','This Match',fmt(m.wickets,'/',m.runs)],['best','Overs',ov(m.balls)]]:cr?[['matches','Career Matches',cr.matches],['runs','Career Runs',cr.runs],['average','Career Wickets',cr.wickets],['sr','This Match Runs',m.runs],['best','Balls',m.balls],['fifties','Role',title]]:bowl?[['matches','Overs',ov(m.balls)],['wickets','Wickets',m.wickets],['average','Runs',m.runs],['economy','Economy',rate(m.runs,m.balls,6)],['best','Maidens',m.maidens]]:[['matches','Runs',m.runs],['runs','Balls',m.balls],['average','Fours',m.fours],['sr','Strike Rate',rate(m.runs,m.balls,100)],['best','Sixes',m.sixes],['fifties','Role',title]]
   for(const [key,label,v]of stats){
    const [xx,yy]=F[key]
    c.drawImage(img,xx+111,yy-32,9,20,xx-3,yy-32,131,20)
    put(key,label,{y:yy-22,h:14,w:128});put(key,val(v),{w:128,h:19})
   }
  }else{
   fields({name:val(m.name),'@role':title,'@scope':cr?((m.team?m.team+' • ':'')+'Career Records'):k==='retbowl'&&m.prevOver?('Last Over  '+m.prevOver):m.team||'This Match'})
   const stats=cr&&bowl?[['matches','Matches',cr.matches],['wickets','Wkts',cr.wickets],['average','Runs',cr.runs],['economy','This Match',fmt(m.wickets,'/',m.runs)],['best','Overs',ov(m.balls)]]:cr?[['matches','Matches',cr.matches],['innings','Runs',cr.runs],['runs','Wkts',cr.wickets],['average',cr.average!=null?'Average':'This Match',cr.average!=null?cr.average:fmt(m.runs,'Runs')],['sr',cr.strikeRate!=null?'Strike Rate':'Balls',cr.strikeRate!=null?cr.strikeRate:m.balls],['fifties',cr.fifties!=null?'Fifties':'Fours',cr.fifties!=null?cr.fifties:m.fours],['hundreds',cr.hundreds!=null?'Hundreds':'Sixes',cr.hundreds!=null?cr.hundreds:m.sixes]]:bowl?[['matches','Overs',ov(m.balls)],['wickets','Wkts',m.wickets],['average','Runs',m.runs],['economy','Economy',rate(m.runs,m.balls,6)],['best','Maidens',m.maidens]]:[['matches','Runs',m.runs],['innings','Balls',m.balls],['runs','Fours',m.fours],['average','Sixes',m.sixes],['sr','SR',rate(m.runs,m.balls,100)],['fifties','4s Runs',Number.isFinite(m.fours)?4*m.fours:null],['hundreds','6s Runs',Number.isFinite(m.sixes)?6*m.sixes:null]]
   stats.forEach(([key,label,v])=>{put('@'+key,label);put(key,val(v))})
  }
 }else if(k==='xi'||score){
  const xi=k==='xi',side=page?'B':'A'
  const width=S?690:1540
  plate(x,y,w,b-y,960-width/2,Math.max(18,515-(b-y)*width/w/2),width)
  const ba=Array.isArray(a.batting)?a.batting:[],bo=Array.isArray(a.bowling)?a.bowling:[]
  const off=isBowl?(page-batPages)*(S?3:U?11:5):page*(S?5:11)
  if(xi){
   const A=d.xiA||[],B=d.xiB||[]
   if(S){
    // Repeat the plate's own row texture, retaining the original outer edges.
    c.drawImage(img,640,304,640,36,640,230,640,705)
    header(val(d['team'+side]),'Playing XI',side,'Team')
    for(let i=0;i<11;i++){
     const yy=245+i*60
     c.drawImage(img,640,304,640,36,640,yy,640,60)
     put('bat1.name',fmt(i+1,'·',d['xi'+side]?.[i]),{x:676,y:yy+28,h:30,w:540})
    }
   }else{
    header('Playing XI','Team Lineups','XI',d.tournament,d.ground)
    put(U?'bat.wide.name':'@batting',d.teamA,{w:360})
    put('bat.column.name',d.teamA)
    if(U){put('bat.wide.status',d.teamB,{x:990,w:595});put('bat.column.status',d.teamB,{x:990,w:595})}
    else put('@batting',d.teamB,{x:616,w:335,color:F['@bat.r'][4],align:'left'})
    for(let i=1;i<=11;i++){
     const j=page*11+i-1;
     put('bat'+i+'.no',A[j]||B[j]?j+1:null);put('bat'+i+'.name',val(A[j]),{w:U?720:395,h:U?30:32});put('bat'+i+'.name',val(B[j]),{x:U?990:616,w:U?695:395,h:U?30:32,align:'left'})
    }
    if(!U){
     put('@bowling','Details',{w:150})
     ;[d.tournament,d.ground,d.date,d.time,d.toss].forEach((v,i)=>put('bowl'+(i+1)+'.name',val(v),{w:650}))
     put('opponent',d.teamA);put('need',d.teamB,{w:420,h:28});put('@fow','Teams');put('fall1.name',d.teamA);put('fall2.name',d.teamB)
    }
   }
  }else{
   const title=labels[k],section=U?(isBowl?'Bowling':'Batting'):'Scorecard'
   header(val(a.team),title+' · '+section,val(a.score),fmt(a.overs,'Overs'),a.versus)
   if(S){put('opp.name',a.versus);put('extras',a.extras);put('fow',(a.falls||[]).map(r=>r.score).filter(x=>x!=null).join(' · ')||NA)}
   if(!S&&!U)fields({'@batting':'Batting','@bat.r':'R','@bat.b':'B','@bat.4':'4s','@bat.6':'6s','@bat.sr':'SR','@bowling':'Bowling','@bowl.o':'O','@bowl.m':'M','@bowl.r':'R','@bowl.w':'W','@bowl.ec':'Econ','@bowl.econ':'Econ','@extras':'Extras',extras:a.extras,opponent:a.versus,'@fow':'Fall Of Wickets','@fow.score':'Score','@fow.over':'Over'})
   if(U){
    const prefix=isBowl?'bowl':'bat'
    for(const [key,label]of Object.entries({name:isBowl?'Bowler':'Batter',runs:'R',balls:'B',fours:'4s',sixes:'6s',sr:'SR',wickets:'W',overs:'O',maidens:'M',econ:'Econ',dots:'Dots',status:'Dismissal'}))
     for(const g of ['wide','column'])put(prefix+'.'+g+'.'+key,label)
    fields({'team.extrasLabel':'Extras','team.extras':val(a.extras),'team.crrLabel':'CRR','team.crr':a.crr,'team.targetLabel':a.target?'Target':'','team.target':a.target,'bat.team':a.team,'bowl.team':a.versus})
   }
   for(const type of U?[isBowl?'bowl':'bat']:['bat','bowl']){
    const rows=type==='bat'?ba:bo,start=U?off:Math.min(page,Math.max(0,Math.ceil(rows.length/(type==='bowl'?(S?3:5):(S?5:11)))-1))*(type==='bowl'?(S?3:5):(S?5:11))
    if(!rows.length)put(type+'1.name',NA)
    rows.slice(start,start+11).forEach((v,i)=>{
     const data={...v,no:start+i+1,sr:v.sr??rate(v.runs,v.balls,100),econ:v.economy,economy:v.economy}
     Object.entries(data).forEach(([key,v])=>{if(key==='econ'&&F[type+(i+1)+'.economy'])return;put(type+(i+1)+'.'+key,v)})
    })
   }
   if(!U&&!S) (a.falls||[]).slice(0,4).forEach((v,i)=>['name','score','over'].forEach(key=>put('fall'+(i+1)+'.'+key,v[key])))
  }
 }else{
  const all=lines(d,k),[caption,main,other,num,sub,detail]=all[page%all.length]
  const cropBottom=S?225:U?(id==18||id==19?188:211):219
  const width=S?(k==='ticker'?700:1070):k==='ticker'?1440:1540
  const ht=(cropBottom-y)*width/w,top=k==='ticker'?1054-ht:k==='duck'?532-ht/2:855-ht
  plate(x,y,w,cropBottom-y,960-width/2,top,width)
  if(S){
   put('team',caption,{x:820,y:151,w:282,h:20,align:'left'})
   put('team',val(main),{y:193,w:438,h:29})
   const longNote=(k==='ticker'&&page===1||k==='summary'&&page===0)&&!!other
   put('score',longNote?num:k==='duck'&&num===0?'DUCK':val(num??other),{w:132,h:22,y:161})
   
   if(longNote){
    const words=String(other||'').split(' ')
    let cut=0
    for(let j=1;j<words.length;j++)if(Math.abs(words.slice(0,j).join(' ').length-String(other).length/2)<Math.abs(words.slice(0,cut).join(' ').length-String(other).length/2))cut=j
    if(!num&&cut)put('score',words.slice(0,cut).join(' '),{w:132,y:161,h:16})
    put('score',num?null:words.slice(cut).join(' '),{w:132,y:193,h:16})
   }else put('score',num!=null?other:sub,{w:132,y:193,h:17})
  }else{
   header(val(main),caption,k==='duck'&&num===0?'DUCK':num??(k==='preview'?'VS':''),other,sub,detail)
   
  }
 }
 c.resetTransform()
 return canvas
}
return {themes,labels,groups,pages,render}
})()
