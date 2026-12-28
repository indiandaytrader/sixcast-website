'use strict'
window.ATVRoyal=(()=>{
const root=new URL('.',document.currentScript.src)
const {id,ready,model,strip,ticker}=ATVModel
const canvas=(w,h)=>{let v=document.createElement('canvas');v.width=w;v.height=h;return v}
let c,mesh,atv,sc,plates={},j=1
const W='#fffdf9',G='#ffdf87',K='#190d1a',R='#940327',A='#51051d',M='#f6d7d8',pi=Math.PI
function layer(w,h,fn){let a=canvas(w,h),v=c;try{c=a.getContext('2d');c.imageSmoothingQuality='high';fn();return a}finally{c=v}}
function save(fn){c.save();try{fn()}finally{c.restore()}}
function grad(x,y,u,v,...cs){let g=c.createLinearGradient(x,y,u,v);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g}
const V=(y,h,...cols)=>grad(0,y,0,y+h,...cols),H=(x,w,...cols)=>grad(x,0,x+w,0,...cols)
const gold=(y,h)=>V(y,h,'#ffefaa','#ffd470','#bb6a2b','#ffdf83','#fff5c6'),ruby=(y,h)=>V(y,h,'#fa4451','#b90935','#930124','#66041f','#3e041a'),ice=(y,h)=>V(y,h,'#ffffff','#eeeaf0','#c1c3d1','#feffff'),black=(y,h)=>V(y,h,'#423241','#271c2a','#160f1b','#211123')
function fill(p,f,l,b){if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=l;c.strokeStyle=b;c.stroke(p)}return p}
function path(d,...args){return fill(new Path2D(d),...args)}
function box(x,y,w,h,f,r=0,l,b){let a=new Path2D();a.roundRect(x,y,w,h,r);return fill(a,f,l,b)}
function circ(x,y,r,...a){let p=new Path2D();p.arc(x,y,r,0,2*pi);return fill(p,...a)}
function line(x,y,u,v,color,w=1){path('M'+x+' '+y+'L'+u+' '+v,null,w,color)}
function txt(x,y,v,z,col=W,font='B',m=500,al='center',sl=0){
 c.font='bold '+z+'px AT'+font;c.textAlign=al;c.textBaseline='alphabetic'
 if(v==null||v==="")return;let a=c.measureText(String(v));save(()=>{c.translate(x,y);c.transform(Math.min(1,m/Math.max(1,a.width)),0,-sl,1,0,0);c.fillStyle=col;c.fillText(String(v),0,(a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2)})
}
function tag(x,y,v,z,col=W,m=500,al='center'){txt(x,y,v,z,col,'I',m,al)}
function cut(x,y,w,h,a,...f){return path('M'+(x+a)+' '+y+'h'+(w-a)+'l-'+a+' '+h+'h'+(a-w)+'Z',...f)}
function hex(x,y,w,h,q,...f){return path('M'+(x+q)+' '+y+'h'+(w-q*2)+'l'+q+' '+h/2+'l-'+q+' '+h/2+'h-'+(w-q*2)+'l-'+q+' -'+h/2+'Z',...f)}
function contour(x,y,w,h,...f){return j===1?hex(x,y,w,h,Math.min(34,h*.28),...f):j===2?box(x,y,w,h,...[f[0],Math.min(32,h*.5),...f.slice(1)]):cut(x,y,w,h,Math.min(44,h*.38),...f)}
function clip(p,fn){save(()=>{c.clip(p);fn()})}
function weave(p,a=.24){clip(p,()=>{c.globalAlpha*=a;c.fillStyle=c.createPattern(mesh,'repeat');c.fillRect(0,0,1920,1080)})}
function light(p,x,y,h,w=98,a=.23){clip(p,()=>{c.globalAlpha*=a;cut(x-w,y,2*w,h,65,H(x-w,2*w,'#fff0','#fffa','#fff0'))})}
function crest(x,y,w){c.drawImage(atv,x-w/2,y-w*.488,w,w*.976)}
function brand(x,y,w){c.drawImage(sc,x-w/2,y-w*.146,w,w*.292)}
function star(x,y,r,f){let d='';for(let i=0;i<10;i++){let a=i*pi/5-pi/2,l=i%2?r*.48:r;d+=(i?'L':'M')+(x+l*Math.cos(a))+' '+(y+l*Math.sin(a))}path(d+'Z',f)}
function shiny(x,y,w){box(x,y,w,2,H(x,w,'#fff0','#fff','#fff0'))}
function ticks(x,y,n,side,col,h=28){save(()=>{c.translate(x,y);c.scale(side,h/28);for(let k=0;k<n;k++){c.save();c.translate(k*14,0);path('M0 -14h7l10 14-10 14h-7l10 -14Z',col);c.restore()}})}
function rows(d){
 d.bat.forEach((v,i)=>{
 if(!v)return
 let y=76+i*43
 if(!i)star(288,y,10,G)
 txt(310,y,String(v.name).toUpperCase(),34,W,'B',209,'left')
 txt(587,y,v.runs,35,i?W:G,'O',61,'right')
 if(v.balls!=null)tag(648,y,'('+v.balls+')',20,'#e5d6df',58,'right')
 })
}
const ov=r=>r.overs??(r.balls!=null?Math.floor(r.balls/6)+'.'+r.balls%6:'')
function bowl(d){
 let r=d.bow
 if(!r)return
 txt(1277,77,String(r.name).toUpperCase(),32,W,'B',179,'left')
 if(r.runs!=null&&r.wickets!=null)txt(1535,77,r.wickets+'-'+r.runs,32,G,'O',73,'right')
 if(ov(r)!=='')tag(1601,77,'('+ov(r)+')',18,'#efdce5',60,'right')
}
function ballrow(d){
 let step=Math.min(336/d.chips.length,49),w=Math.min(34,step-3)
 d.chips.forEach((b,i)=>{
 let x=1267+(i+.5)*step,hit=b==='4'||b==='6',wd=/WD|NB/i.test(b),out=/W$/.test(b)
 box(x-w/2,104,w,32,hit?G:out?R:'#ffffff12',Math.min(16,w/2),1.2,hit?G:'#ffffff38')
 txt(x,120,b,wd?17:21,hit?K:wd?G:W,'B',Math.max(3,w-3))
 })
}
function shadow(f){save(()=>{c.shadowColor='#100513b0';c.shadowOffsetY=6;c.shadowBlur=12;f()})}
function shield(d){
 let p=hex(57,44,1806,108,36,black(44,108),3,ice(44,108))
 weave(p,.12)
 clip(p,()=>{
 for(let m of [1,-1])save(()=>{if(m<0){c.translate(1920,0);c.scale(-1,1)}
  path('M0 43H278L232 153H0Z',ruby(44,108),3,gold(44,108));line(285,45,239,151,'#efaa5e',2)
  path('M670 44H963V153H670L714 98Z',ruby(44,108),3,gold(44,108))
  line(656,44,700,98,'#ebbd793b',3);line(700,98,656,152,'#ebbd793b',3)
  
 })
 shiny(100,45,1540)
 })
 line(282,98,647,98,'#f6b3ac32')
 rows(d)
 bowl(d);ballrow(d)
 txt(764,97,d.a,39,W,'M',108,'center',.08)
 txt(1157,97,d.b,39,W,'M',108,'center',.08)
 let sh=path('M798 45L838 24H1082L1122 45L1081 157L960 180L839 157Z',ice(24,156),2,'#351420')
 let q=path('M808 48L842 30H1078L1112 48L1075 151L960 173L845 151Z',V(30,134,'#640320','#c31239','#79001e','#2b0718'),2,gold(30,135));weave(q,.32)
 txt(960,76,d.score,70,ice(48,62),'M',208,'center',.07)
 hex(862,112,196,36,18,'#1e101e',1,'#db9759')
 tag(960,130,d.overs,22,G)
 shiny(830,29,260)
 let lower=path('M469 153H828L841 177H505Z','#200d1b')
 path('M1092 153H1450L1416 177H1078Z','#200d1b')
 tag(658,165,d.left,17,G,296)
 tag(1255,165,d.right,16,W,292)
 crest(156,97,126);brand(1758,98,140)
}
function thanks(){
 let p=contour(12,6,852,83,black(5,83),2,G)
 weave(p,.1)
 txt(435,42,'Thank you, A TV Cricket, for supporting SixCast!',28,G,'I',736)
 shiny(92,6,690)
}
function dual(){
 let a=contour(6,9,448,134,ruby(9,134),3,gold(9,134));weave(a,.25)
 clip(a,()=>{cut(167,-3,355,167,50,black(0,145));cut(165,-3,56,167,50,ice(0,140))})
 crest(105,76,127);brand(305,77,210)
}
function ev(k){
 let p=contour(58,37,1804,124,j===2?ice(37,124):black(37,124),3,j===2?W:gold(37,124))
 clip(p,()=>{
 let a=j===1?hex(377,37,1166,124,87,ruby(37,124),3,G):j===2?box(488,38,944,122,ruby(38,122),61,2,G):cut(428,37,1064,124,96,gold(37,124),3,W)
 weave(a,.18)
 for(let m of [1,-1])save(()=>{c.translate(960,99);c.scale(m,1);ticks(-472,0,5,1,j===3?A:G,58)
 for(let i=0;i<9;i++)cut(-895+21*i,-64,60,128,51,j===2?'#50002226':'#fff2')
 })
 shiny(442,37,1036)
 })
}
function event(k,age,show){
 const str=['FOUR','SIX','WICKET','NO BALL','RUN OUT','REPLAY'][k]
 const ico=['4','6','W','','',''][k]
 let a=contour(58,37,1804,124)
 clip(a,()=>{
 c.drawImage(plates.e,0,0)
 for(let m of [1,-1])save(()=>{
 c.translate(960,99);c.scale(m,1)
 let d=age*105%120
 for(let l=0;l<6;l++){let x=-773+l*120+d;if(x<-520&&x>-802){c.globalAlpha=Math.min(1,(x+802)/86,(-520-x)/72);ticks(x,0,2,1,j===2?A:W,62)}}
 })
 let width=ico?310:550
 save(()=>{
 c.translate(960+(ico?65:0),99+92*(1-show));c.scale(1+.22*(1-show),1)
 for(let i=4;i>=0;i--)txt(0,i,str,89,i?(j===3?'#faffff88':'#4c0018'):j===3?K:ice(-33,70),'M',width,'center',j===2?0:.14)
 })
 if(ico)save(()=>{
 c.translate(749,98);let r=Math.min(1,age/.77)*pi*2
 c.transform(Math.abs(Math.cos(r)),.09*Math.sin(r),0,1,0,0)
 for(let n=9;n>=0;n--)txt(-n*Math.sin(r),n*.32,ico,115,n?'#630421':j===3?R:gold(-46,92),'M',131,'center',.1)
 })
 })
 light(a,(age*1250)%2400-200,36,130,173,.3)
}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
const labels={preview:'MATCH PREVIEW',xi:'PLAYING XI',striker:'STRIKER',partner:'NON-STRIKER',bowler:'CURRENT BOWLER',last:'PREVIOUS BOWLER',newbowl:'NEW BOWLER  •  CAREER',newbat:'NEW BATTER  •  CAREER',retbowl:'RETURNING BOWLER',out:'BATSMAN OUT',recent:'LAST WICKET',duck:'DUCK',potm:'PLAYER OF THE MATCH',summary:'MATCH SUMMARY',stand:'PARTNERSHIP',need:'RUNS NEEDED',overnow:'THIS OVER',ticker:'MATCH UPDATE'}
const good=ATVModel.C.present
function panel(w,h,title,bar=96){
 const p=contour(10,10,w-20,h-20,black(10,h-20),3,gold(10,h-20))
 clip(p,()=>{
 weave(box(0,0,w,bar,ruby(5,bar)),.25)
 box(0,bar,w,2,G);shiny(52,10,w-104)
 })
 crest(bar*.66+31,bar/2+5,bar*.84)
 brand(w-bar*1.46-30,bar/2+5,bar*1.88)
 tag(w/2-(w<650?46:20),bar/2+5,title,bar*.345,W,w<650?240:w-bar*4.5-40)
}
function player(k,d,b){
 let r=k==='duck'?d.out:d[k], bowl=['bowler','last','newbowl','retbowl','bestbowl'].includes(k)
 const title=b?.title||labels[k],p=r?.career&&['newbat','newbowl'].includes(k)?r.career:r
 let a
 if(b)a=b.stats
 else if(k==='recent'||k==='out'||k==='duck')a=[['RUNS',r.runs],['BALLS',r.balls],['FALL',r.fall]]
 else if(k==='newbat')a=[['MATCHES',p.matches],['RUNS',p.runs],['HS',p.hs??p.highestScore],['SR',p.strikeRate]]
 else if(k==='newbowl')a=[['MATCHES',p.matches],['WKTS',p.wickets],['BEST',p.best??p.bestBowling],['ECON',p.economy]]
 else if(k==='potm')a=[['RUNS',p.balls!=null?p.runs:null],['BALLS',p.balls],['WKTS',p.wickets],['CONCEDED',p.balls==null&&p.wickets!=null?p.runs:null]]
 else if(bowl)a=[['OV',ov(p)],['RUNS',p.runs],['WKTS',p.wickets],['ECON',p.economy??(p.balls>0?(p.runs*6/p.balls).toFixed(2):null)]]
 else a=[['RUNS',p.runs],['BALLS',p.balls],['4s / 6s',p.fours!=null&&p.sixes!=null?p.fours+' / '+p.sixes:null],['SR',p.sr??p.strikeRate??(p.balls>0?(p.runs*100/p.balls).toFixed(1):null)]]
 a=a.filter(([,v])=>good(v))
 const team=b?.team||r?.team||(k==='potm'?'':bowl?d.opponent:d.battingTeam)
 const how=r?.how||r?.dismissal
 const pic=layer(582,222,()=>{
 panel(582,222,title,70)
 txt(67,103,String(b?.hero||r.name).toUpperCase(),36,W,'B',355,'left')
 tag(517,103,team===d.battingTeam?strip(d).a:team===d.opponent?strip(d).b:ATVModel.code(team),20,G,83,'right')
 line(66,129,506,129,'#ffffff3a')
 if(!a.length){txt(291,167,team,28,G,'B',425);return}
 let span=440/a.length
 a.forEach(([key,v],i)=>{let u=66+(i+.5)*span;tag(u,148,key,15,W,span-7);txt(u,178,v,29,G,'I',span-9);if(i)line(u-span/2,141,u-span/2,191,'#b4a3ab77')})
 })
 return {pic,x:bowl?1262:82,y:628,dir:bowl?1:-1}
}
function grid(x,y,w,dy,heads,rows,widths,align=1){
 const coords=widths.map((n,i)=>widths.slice(0,i).reduce((a,b)=>a+b,0))
 ;[heads,...rows].forEach((row,j)=>{
  box(x,y+j*dy,w,dy,j?(j%2?'#241522':'#351c2b'):ice(y,dy))
  row.forEach((v,i)=>{
   let left=i===align,u=x+coords[i]*w,span=w*widths[i]
   let goldCell=j&&(i===0||heads[i]==='PTS'||heads[i]==='RUNS'||heads[i]==='W')
   if(j&&heads[i]==='PTS')box(u,y+j*dy,span,dy,'#ffde8622')
   txt(u+(left?12:span/2),y+(j+.5)*dy,typeof v==='string'&&left?v.toUpperCase():v,
    Math.min(j?32:23,dy*(j?.63:.52)),j?(goldCell?G:W):K,j&&left?'B':'I',span-21,left?'left':'center')
  })
 })
}
function big(w,h,title,fn){
 const pic=layer(w,h,()=>{panel(w,h,title);fn()})
 return {pic,x:(1920-w)/2,y:465-h/2,dir:0}
}
function card(k,d,i=0){
 const C=ATVModel.C,b=C.extra.includes(k)?C.board(k,d):null
 if(b?.hero)return player(k,d,b)
 if(b)return big(1060,130+50*(1+b.rows.length),b.title,()=>grid(50,100,960,50,b.heads,b.rows,b.widths))
 if(k==='xi')return big(1310,711,labels[k],()=>{
  grid(58,110,1194,47,['#',d.teamA,d.teamB],d.xiA.map((a,n)=>[n+1,a,d.xiB[n]]),[.08,.46,.46],-1)
  line(703,110,703,674,'#ffffff44',2)
 })
 if(/^i[1-4]$/.test(k)){
  let r=C.page(k,d,i).innings[k[1]]
  return big(1390,668,String(r.title).toUpperCase(),()=>{
   txt(70,144,r.team.toUpperCase(),38,W,'B',760,'left')
   txt(1316,144,r.score+'   /   '+r.overs+' OV',36,G,'M',458,'right')
   const stats=(bowl,rows,x,w)=>grid(x,192,w,49,bowl?['BOWLER','O','M','R','W','ECON']:['BATTER','R','B','4s','6s','SR'],rows.map(v=>bowl?[v.name,ov(v),v.maidens,v.runs,v.wickets,v.economy??v.econ]:[v.name,v.runs,v.balls,v.fours,v.sixes,v.sr??v.strikeRate]),[.397,.125,.097,.096,.095,.19],0)
   stats(false,r.batting,56,633);stats(true,r.bowling,701,633)
   txt(70,617,good(r.extras)?'EXTRAS   '+r.extras:'',24,G,'I',330,'left')
   txt(1317,617,r.versus?'v  '+r.versus:'',24,W,'I',762,'right')
  })
 }
 if(k==='summary'){
  const a=Object.entries(d.innings).filter(([,v])=>good(v.team)&&good(v.score))
  return big(1110,250+a.length*61,labels[k],()=>{
   grid(56,106,998,61,['INN','TEAM','SCORE','OVERS'],a.map(([n,r])=>[n,r.team,r.score,r.overs]),[.12,.46,.23,.19])
   txt(555,203+a.length*61,d.result||d.tournament||d.stage,30,G,'B',969)
  })
 }
 if(k==='ticker'){
  let list=ticker(d),pic=layer(1672,112,()=>{
   let p=contour(8,8,1656,96,black(8,96),2,G)
   clip(p,()=>{cut(-20,8,423,96,50,ruby(8,96));cut(1446,8,256,96,50,ruby(8,96))})
   crest(92,56,85);brand(1566,55,153);tag(244,56,labels.ticker,22,W,198)
   txt(919,56,list[i%list.length],39,W,'B',997)
  })
  return {pic,x:124,y:733,dir:0}
 }
 if(['preview','need','stand','overnow'].includes(k)){
  let r=d.stand,o=d.overnow
  const pic=layer(1112,243,()=>{
   panel(1112,243,labels[k],80)
   const duo=(title,note)=>{txt(556,136,title,44,W,'B',960);tag(556,193,note,25,G,968)}
   if(k==='preview')duo(d.teamA+'    v    '+d.teamB,[d.tournament||d.stage,d.ground,d.date].filter(good).join('   •   '))
   if(k==='need')duo(d.battingTeam+'   •   '+d.need+' RUNS FROM '+d.remaining+' BALLS','TARGET   '+d.target+'      /      RRR   '+(d.need*6/d.remaining).toFixed(2))
   if(k==='stand')duo(r.a+'   &   '+r.b,r.runs+' RUNS    /    '+r.balls+' BALLS')
   if(k==='overnow')duo(o.balls.join('     '),[o.bowler,good(o.total)?o.total+' RUNS':''].filter(good).join('    •    '))
  })
  return {pic,x:404,y:613,dir:0}
 }
 return player(k,d)
}

let loaded,active=null,view=null,base=null,mid='',stamp=0,started=0,promo,thanksAt,action,bonus,hidden=false,held=false
let lastAt=0,lastWhen=0,old='',lastPage=0,lastPress=0,timer=0,queued=0,stripSig='',lastDraw=0,drawn=null
const opened=Date.now(),now=()=>performance.now()/1000
const names=['four','six','wicket','noball','runout','replay']
function preload(){
 if(loaded)return loaded
 async function image(file){
  const pic=new Image()
  await new Promise((resolve,reject)=>{pic.onload=resolve;pic.onerror=()=>reject(new Error('Missing Royal Shield image'));pic.src=(window.ATV_ASSETS&&ATV_ASSETS[file])||new URL(file,root).href})
  return pic
 }
 loaded=Promise.all([image('atv.png'),image('sixcast.png'),...Object.entries({B:'BarlowCondensed_700Bold',I:'Inter_700Bold',O:'Oswald-Bold',M:'Montserrat_700Bold'}).map(async([k,file])=>{
 let face=new FontFace('AT'+k,'url("'+((window.ATV_ASSETS&&ATV_ASSETS['fonts/'+file+'.ttf'])||new URL('fonts/'+file+'.ttf',root).href)+'")',{weight:'700'})
 document.fonts.add(await face.load())
 })]).then(([a,b])=>{
 atv=a;sc=b
 mesh=layer(12,12,()=>{for(let [x,y] of [[3,3],[9,9]]){circ(x,y+1,2.1,'#ffb5ba75');circ(x,y,2.1,'#23000f')}})
 plates.blank=canvas(1,1);plates.du=layer(460,154,dual);plates.e=layer(1920,192,ev);plates.th=layer(876,94,thanks)
 wake()
 }).catch(()=>{loaded=null;console.warn('Royal Shield assets unavailable')})
 return loaded
}
function stripArt(d){return layer(1920,192,()=>{shadow(()=>contour(70,47,1780,104,K));shield(d)})}
function lower(d,b,y,t,du,th,k,age,evt,shine,enter,plus){
 if(th)save(()=>{c.globalAlpha=th;c.drawImage(plates.th,522,y-39+(1-th)*77)})
 save(()=>{
 if(evt){c.globalAlpha=1-evt;c.translate(0,10*evt)}
 c.translate(0,y+207*(1-enter))
 let split=du*241
 if(split){
 const side=du*105
 for(let sign of [-1,1])save(()=>{
 c.globalAlpha*=1-ease(du*1.7)
 const x=sign<0?0:960
 c.drawImage(b,x,0,960,192,x+side*sign,0,960,192)
 })
 save(()=>{c.globalAlpha*=ease(du*1.45)
 let w=900-split
 for(let m of [-1,1]){
 let left=m<0?60:960+split,mid=left+w/2
 let q=contour(left,45,w,108,j===2?ice(45,108):black(45,108),2,j===2?W:G)
 clip(q,()=>{
 if(j!==2)weave(q,.1)
 let a=m<0?left:left+w-260
 contour(a,45,260,108,ruby(45,108))
 if(m<0){txt(a+130,98,d.a,44,W,'M',141,'center',.08);txt(left+373,98,d.score,56,j===2?A:W,'M',176);tag(left+538,99,d.overs,26,j===2?K:G,134)}
 else{txt(a+130,98,d.b,44,W,'M',141,'center',.08);tag(left+201,99,d.left,34,j===2?A:G,327)}
 }) }
 })
 }else c.drawImage(b,0,0)
 if(!du&&!evt&&shine){
 let surf=j===1?hex(60,45,1800,104,39):j===2?box(70,44,1780,110,null,55):cut(66,36,1788,123,52)
 light(surf,(t*1060+20)%4690-239,32,144,111,.17)
 }
 if(split)save(()=>{c.translate(960,98);c.scale(du,.88+.12*du);c.drawImage(plates.du,-230,-76)})
 })
 if(evt)save(()=>{c.translate(0,y);c.globalAlpha=evt;c.translate(0,99*(1-evt));c.scale(1,evt);event(k,age,evt)})

 if(plus&&!du&&!th)save(()=>{let v=y+9-plus.age*43;c.globalAlpha=ease(plus.age/.15)*ease((.8-plus.age)/.16);box(922,v-21,76,42,black(v-21,42),17,2,G);tag(960,v,'+'+plus.runs,24,G)})
}
function clearTimer(){
 clearTimeout(timer);cancelAnimationFrame(queued);timer=queued=0
}
function reset(){
 clearTimer()
 if(mid&&c)c.clearRect(0,0,1920,1080)
 active=action=bonus=view=base=drawn=null;stripSig=mid=old='';lastPage=stamp=lastPress=0
 hidden=held=false
 lastAt=lastWhen=0
}
function wake(){
 clearTimeout(timer)
 if(!queued&&mid)queued=requestAnimationFrame(tick)
}
function tick(){
 queued=0
 if(!mid||!view||!plates.du||blockedReason||tplId()!==id||String(settings.matchId)!==mid)return
 let t=now(),on=settings.animOn!==false,alive=t-stamp<=10
 if(!on||!alive){action=bonus=null;promo=t+145;thanksAt=t+210}
 if(hidden){bonus=null;promo=t+145;thanksAt=t+210;if(action?.index!==5)action=null}
 if(active&&(!alive||t>=active.end&&(!held||['newbat','newbowl','retbowl'].includes(active.key))))active=null
 const age=action?t-action.t:0
 if(age>=2.3)action=null
 if(bonus&&t-bonus.t>.8)bonus=null
 if(thanksAt<=t+5.8&&promo<=t+4.6)promo=t+12
 if(t>=promo+4.6)promo=t+140.4
 if(t>=thanksAt+5.8)thanksAt=t+204.2
 if(action||active){
  if(promo<=t+.5)promo=t+2
  if(thanksAt<=t+.5)thanksAt=t+2
 }
 const anim=a=>on?ease(a):1,env=(x,d,r)=>ease((t-x)/r)*ease((x+d-t)/r)
 let du=env(promo,4.6,.45),th=env(thanksAt,5.8,.4),evt=action?env(action.t,2.3,.25):0
 const enter=anim((t-started)/.39),shine=on&&alive&&((t-started)%9)<2.1
 const alpha=active?anim((t-active.start)/.32)*(held?1:anim((active.end-t)/.26)):1
 const moving=!!((active&&alpha<1)||action||(!hidden&&(bonus||shine||enter<1||du>0&&du<1||th>0&&th<1)))
 if(moving&&t-lastDraw<.031){wake();return}
 lastDraw=t
 c=document.getElementById('cv').getContext('2d')
 const sig=[du,th,hidden,active?.key,active?.sig,alpha,on,!!action,!!bonus,stripSig,!!shine].join('|')
 if(moving||drawn!==sig){
  if(!base)base=stripArt(strip(view))
  if(drawn===null||drawn?.includes('card@')||active)c.clearRect(0,0,1920,1080)
  else c.clearRect(0,785,1920,295)
  if(active)try{save(()=>{
   let a=active
   a.art??=card(a.key,view,a.page)
   let {pic,x,y,dir}=a.art
   c.globalAlpha=alpha
   c.drawImage(pic,x+dir*610*(1-alpha),y+(dir?0:64*(1-alpha)))
  })}catch{active=null;c.clearRect(0,0,1920,1080)}
  if(!hidden||action?.index===5)lower(strip(view),hidden?plates.blank:base,862,(t-started)%9,du,th,action?.index,age,evt,shine,enter,bonus&&{runs:bonus.runs,age:t-bonus.t})
  drawn=moving?sig+"|motion":sig
 }
 if(moving||action||bonus||du||th)timer=setTimeout(wake,moving?15:85)
 else if(active||on&&!hidden&&alive)timer=setTimeout(wake,active?90:250)
}
function syncCard(){
 if(!active)return
 const a=active,k=a.key,career=['newbat','newbowl','retbowl'].includes(k)
 if(!career||now()-a.start>=2){
  if(!ready(k,view)||a.inn!==view.inn||/^i[1-4]$/.test(k)&&a.page>=ATVModel.C.pages(k,view)){active=null;return}
  if(career&&view[k]?.name!==a.name){active=null;return}
 }
 const material=ATVModel.C.extra.includes(k)?view.clubT10:k==='ticker'?ticker(view):k==='summary'?view.innings:k==='xi'?[view.xiA,view.xiB]:/^i[1-4]$/.test(k)?view.innings[k[1]]:k==='duck'?view.out:view[k]
 const sig='card@'+JSON.stringify([material,view.result,view.teamA,view.teamB,view.remaining,view.ground,view.date,view.tournament,view.target,view.inn,a.page])
 if(a.sig!==sig){a.sig=sig;a.art=null}
}
function update(raw,m){
 if(!m||!raw||blockedReason||tplId()!==id||String(settings.matchId)!==String(m)||raw.matchId&&String(raw.matchId)!==String(m))return
 if(mid!==String(m)){if(mid)reset();mid=String(m);started=now();promo=started+145;thanksAt=started+210}
 if(!loaded)preload()
 if(raw.loaded===false&&!raw.upcoming)return
 let d
 try{d=model(raw,view)}catch{
  // An optional malformed board must not suppress a fresh numeric score.
  d={raw,inn:+raw.innings,teamA:raw.teamA,teamB:raw.teamB,battingTeam:raw.battingTeam,opponent:raw.bowlingTeam,innings:{},invalid:true}
  active=null
 }
 if(!d)return
 if(view&&view.inn!==d.inn){active=action=bonus=null;old=''}
 if(view&&d.inn===view.inn&&now()-stamp<10&&settings.animOn!==false&&!hidden){
  let add=Number(raw.score)-Number(view.raw.score)
  if([1,2,3,5].includes(add)&&+raw.balls===+view.raw.balls+1&&d.w===view.w)bonus={t:now(),runs:add}
 }
 view=d;stamp=now()
 let sig=JSON.stringify(strip(view))
 if(stripSig!==sig){base=null;stripSig=sig}
 syncCard()
 document.getElementById('waiting')?.classList.remove('show')
 wake()
}
function press(k,auto=false){
 if(!view||view.invalid||now()-stamp>10||!ready(k,view))return false
 let count=/^i[1-4]$/.test(k)?ATVModel.C.pages(k,view):k==='ticker'?ticker(view).length:1
 let page=(!auto&&k===old&&now()-lastPress<30)?(lastPage+1)%count:0
 lastPage=page;lastPress=now();old=k
 const length=/^i[1-4]$|^(points|xi|topscorer|summary)$/.test(k)?12:['newbat','newbowl','retbowl'].includes(k)?2:6
 active={key:k,page,auto,inn:view.inn,name:view[k]?.name,start:now(),end:now()+length,length}
 if(['newbat','newbowl','retbowl'].includes(k)){const mine=active;setTimeout(()=>{if(active===mine){active=null;drawn=null;try{document.getElementById('cv')?.getContext('2d').clearRect(0,0,1920,1080)}catch{}wake()}},2000)}
 syncCard();wake();return true
}
function receive(d){
 let cmd=SCPlus.read(d,settings.matchId)
 if(blockedReason||tplId()!==id||!cmd.at||cmd.at<=lastAt||cmd.at>Date.now()+5000||d.matchId&&String(d.matchId)!==String(settings.matchId))return
 if(cmd.key==='idle'&&!String(d.card).startsWith('sc4:'+settings.matchId+':'))return
 lastAt=cmd.at;hidden=!!(cmd.bits&2)
 if(active&&held&&!(cmd.bits&1)&&!['newbat','newbowl','retbowl'].includes(active.key))active.end=now()+active.length
 held=!!(cmd.bits&1);window.__scAutoCards=!(cmd.bits&4)
 if(!window.__scAutoCards&&active?.auto)active=null
 wake()
 if(cmd.key==='idle'||cmd.when<=lastWhen||cmd.when<opened||Date.now()-cmd.when>15000)return
 lastWhen=cmd.when;active=null
 if(cmd.key==='hide'){old='';return}
 press(cmd.key)
}
function auto(k,name,career){
 if(!view||active||action||(!window.__scAutoCards&&window.__scAutoCards!==undefined&&k!=='need'))return false
 if(k==='newbat'){
  const found=[view.striker,view.partner].find(a=>a&&a.name.toLowerCase()===String(name).toLowerCase())
  if(!found)return false
  view.newbat={...found,career:found.career||view.newbat?.name===found.name&&view.newbat.career}
 }
 if((k==='newbat'||k==='newbowl')&&view[k]&&career&&!view[k].career&&!career.estimated&&!career.isEstimated&&career.matches!=null&&career[k==='newbat'?'runs':'wickets']!=null)view[k].career=career
 return press(k,true)
}
function show(kind){
 const index=names.indexOf(String(kind).toLowerCase().replace(/[ _-]/g,''))
 if(index<0||!view||hidden&&index!==5||settings.animOn===false||blockedReason||now()-stamp>10)return
 if(action&&index===action.index&&now()-action.t<1)return
 action={index,t:now()};bonus=null;wake()
}
function delivery(s,prev,kind){
 const closed=+s.balls>+prev.balls&&+s.balls%6===0&&!s.thisOver?.length
 const chip=closed?s.lastOverChips?.at(-1):s.thisOver?.at(-1),label=String(chip?.label??chip?.value??chip?.runs??chip??'').toUpperCase().replace(/[ _-]/g,'')
 const newBall=+s.balls>+prev.balls||(s.thisOver?.length||0)>(prev.thisOver?.length||0)
 const fall=(s.fallOfWickets||s.fow||[]).find?.(f=>+f.wicketNo===+s.wickets)
 const how=[s.lastOut?.dismissal,s.lastDismissed?.howOut,fall?.dismissal,view?.recent?.how,view?.out?.how].join(' ')
 if(+s.wickets>+prev.wickets||newBall&&/^(RO|RUNOUT|W|WICKET)$/.test(label))return /run[ _-]?out/i.test(how)||/^(RO|RUNOUT)$/.test(label)?'runout':'wicket'
 if(!newBall||chip?.nonBoundary||chip?.non_boundary)return ''
 if(+s.balls===+prev.balls&&!/NB|NOBALL/.test(label))return '' 
 if(/^(?:\d*NB\+?\d*|NOBALL)$/.test(label))return 'noball'
 return label==='4'?'four':label==='6'?'six':''
}
function modes(d){
 const cmd=SCPlus.read(d,settings.matchId)
 if(d.matchId&&String(d.matchId)!==String(settings.matchId)||cmd.at<=lastAt||cmd.at>Date.now()+5000)return
 if(!String(d.card).startsWith('sc4:'+settings.matchId+':'))return
 if(!mid||cmd.at<opened){hidden=!!(cmd.bits&2);held=!!(cmd.bits&1);window.__scAutoCards=!(cmd.bits&4);wake()}
}
function motion(v){if(!v){action=bonus=null;promo=now()+145;thanksAt=now()+210}drawn=null;wake()}
return {id,motion,modes,preload,update,auto,show,receive,delivery,wake,reset}
})()
