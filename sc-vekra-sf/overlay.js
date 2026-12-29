'use strict';
window.VekraSF=(()=>{
const id='obs-vekra-sf-02',url=new URL('.',document.currentScript.src)
const W='#fffaf1',K='#200c1b',G='#ffe79e',Y='#ffb335',N='#0b1326',R='#840d11',ink='#450808'
let c,cup,sc,atv,T=0,loaded,ready=false,raw=null,mid='',action=null,card=null,main,mainKey='',raf=0,alarm=0,anim=true,hidden=false,owner=()=>true
let serial=0,seen=new Set(),pending=[],lastAt=0,autoOn=true,firstBreak=false,frameAt=-1
const clock=()=>performance.now()/1000,arr=x=>Array.isArray(x)?x:[],has=x=>x!=null&&String(x).trim()!=='',numeric=x=>has(x)&&Number.isFinite(+x)&&+x>=0
const val=x=>has(x)?String(x).toUpperCase().slice(0,85):'',name=x=>val(typeof x==='string'?x:x?.name||x?.player||x?.playerName),norm=x=>name(x).replace(/\s+/g,' ').trim()
const short=x=>{let a=val(x).split(' ');return a.length>1&&val(x).length>12?a.map(v=>v[0]).join('').slice(0,6):val(x)}
const code=x=>val(x?.label??x?.value??x?.runs??x).replace(/[\s_-]/g,'')
function pair(s){let a=arr(s.batsmen).filter(v=>name(v)),b=a.find(v=>v.striker)||s.striker||a[0];return [b,a.find(v=>norm(v)!==norm(b))||s.nonStriker]}
const overs=b=>numeric(b)?Math.floor(b/6)+'.'+b%6:''
const used=s=>numeric(s.balls)?+s.balls:/^\d+(\.[0-5])?$/.test(s.overs)?Math.floor(+s.overs)*6+Number(String(s.overs).split('.')[1]||0):null
const brk=s=>!!(s.inningsBreak===true||s.isInningsBreak||s.inningsBreak?.active||/innings?[\s_-]*(break|interval)/i.test(s.status||s.statusText||''))
function tab(s){const n=used(s),m=+(s.maxOvers||s.totalOvers||s.matchOvers),left=s.ballsLeft??s.ballsRemaining??(m&&n!=null?m*6-n:null),rate=n&&numeric(s.score)?s.score*6/n:null
if(s.completed||result(s))return ['MATCH','END']
if(brk(s))return ['INNINGS','BREAK']
if(+s.innings===2&&s.target>+s.score&&left>0&&s.wickets<10)return ['NEED '+(s.target-s.score),'OFF '+left]
if(+s.innings===1&&s.wickets<10){let proj=s.projectedScore??(rate!=null&&m>0?Math.round(rate*m):null);if(numeric(proj))return ['PROJECTED',String(proj)]}
return rate!=null?['CRR',rate.toFixed(2)]:['SEMI','FINAL']}
function chips(s){let n=used(s),a=arr(s.thisOver??s.currentOver?.balls).map(code),k=+s.ballsPerOver||6
if(n==null||a.filter(x=>!/(WD|NB|WIDE|NOBALL)/.test(x)).length!==n%k||s.currentOver?.overIndex!=null&&+s.currentOver.overIndex!==Math.floor(n/k)||s.currentOver?.innings!=null&&+s.currentOver.innings!==+s.innings)return []
return a}
let clamp=x=>Math.min(1,Math.max(0,x)),E=x=>1-(1-clamp(x))**4
function save(fn){c.save();fn();c.restore()}
function grad(x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
let V=(y,h,...s)=>grad(0,y,0,y+h,...s),H=(x,w,...s)=>grad(x,0,x+w,0,...s)
let gold=(y,h)=>V(y,h,'#fffed5','#ffda62','#c97817','#ffe389','#fffdd0','#d8771a')
let metal=(x,w)=>H(x,w,'#a34b13','#ffca40','#fffed6','#ed9624','#fff2b3','#a2470c','#ffdb76')
let ruby=()=>V(72,126,'#ef4522','#b40613','#6a0310','#400716')
let dark=()=>V(72,126,'#353048','#1c1124','#0d0818')
function paint(p,f,s,w=2){if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}return p}
function path(d,...arg){return paint(new Path2D(d),...arg)}
function box(x,y,w,h,r,...a){let p=new Path2D();p.roundRect(x,y,w,h,r);return paint(p,...a)}
function clip(p,fn){save(()=>{c.clip(p);fn()})}
function txt(x,y,s,z,f=W,k='B',mx=1700,align='center',slant=0){save(()=>{c.translate(x,y);c.transform(1,0,-slant,1,0,0);c.font='700 '+z+'px Cup'+k;c.textAlign=align;c.fillStyle=f;let b=c.measureText(s+'');c.fillText(s+'',0,(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2,mx)})}
function image(pic,x,y,w){c.drawImage(pic,x-w/2,y-w*pic.height/pic.width/2,w,w*pic.height/pic.width)}
function mirror(fn){fn();save(()=>{c.translate(1920,0);c.scale(-1,1);fn()})}
function shine(x,y,h,width=120){save(()=>{c.translate(x,y);c.transform(1,0,-.5,1,0,0);box(0,0,width,h,0,H(0,width,'#ffffff00','#fff8d938','#fffcc800'))})}
function glint(x,y,q){save(()=>{c.translate(x,y);c.scale(q,q);path('M-50 0Q-2 -1 0 -16Q2 -1 50 0Q2 1 0 16Q-2 1 -50 0','#fff8ca')})}
function weave(p){clip(p,()=>{for(let i=-180;i<1980;i+=11)path('M'+i+' 235l160 -220',null,'#ffffff09',1.3)})}
function line(x,y=89,z=179,col='#ffffff42'){path('M'+x+' '+y+'V'+z,null,col,1.6)}
function trophy(x,y,s){save(()=>{c.translate(x,y);c.scale(s,s);mirrorLocal(()=>path('M-22 -24H-38Q-36 4 -14 4',null,'#feca49',5));path('M-25 -31H25Q24 1 4 10V23L17 28V33H-17V28L-4 23V10Q-25 1 -25 -31',H(-25,50,'#b56411','#fffab4','#f5af26','#ffed9d','#963e04'));box(-27,-34,54,5,2,G);txt(0,-12,'★',18,'#aa5013','I')})}
function mirrorLocal(fn){fn();save(()=>{c.scale(-1,1);fn()})}
function stats(x,w){
let a=pair(raw)
for(let i=0;i<2;i++){let r=a[i],y=111+i*47;if(!name(r))continue
if(!i)path('M'+x+' 105l11 7 -11 7Z','#bc1a0b')
txt(x+20,y,name(r),33,ink,'B',w-141,'left');txt(x+w-64,y,val(r.runs),32,i?ink:R,'O',58,'right');if(numeric(r.balls))txt(x+w,y,'('+r.balls+')',22,ink,'I',58,'right')}
path('M'+(x+12)+' 135h'+(w-12),null,'#7510092a',1.4)}
function bowl(x,w){let z=raw.bowler||{}
txt(x,111,name(z),31,ink,'B',w-154,'left');if(numeric(z.wickets)&&numeric(z.runs))txt(x+w-75,111,z.wickets+'-'+z.runs,31,R,'O',76,'right')
let ov=z.overs??overs(z.balls);if(has(ov))txt(x+w,111,'('+ov+')',21,ink,'I',66,'right')
let a=chips(raw),count=Math.max(6,a.length)
for(let i=0;i<count;i++){let v=a[i],u=x+17+(w-34)*i/(count-1);let radius=Math.min(17,(w-34)/(count-1)/2-1);radius=Math.max(1,radius);box(u-radius,144,2*radius,31,radius,/^[46]$/.test(v)?'#ffbd3f':v?'W'===v?'#be1700':'#6b1020':null,'#93272366',1);if(v)txt(u,159,v,19,/^[46]$/.test(v)?ink:W,'I',Math.max(1,2*radius-3))}}
function need(x){let [a,b]=tab(raw);txt(x,110,a,26,W,'M',166);txt(x,159,b,28,G,'M',166)}
function score(x,y,z){txt(x,y,raw.score+'/'+raw.wickets,z,W,'M',206)}
function ov(x,y){let n=used(raw);if(n!=null)txt(x,y,overs(n)+' OV',23,G,'I',160)}

function ivory(){
let p=box(72,77,1776,116,58,V(75,120,'#fffef5','#fff7e1','#ead1ac'),metal(70,1800),4)
clip(p,()=>{path('M30 61H550Q475 139 562 206H25Z',V(74,126,'#ff681b','#c21709','#80071c'));path('M1509 75Q1572 130 1509 193H1900V75Z',V(75,120,'#b91b0e','#670513'));path('M270 65Q220 135 270 208H30V65Z',ink,gold(80,117),3);path('M1680 76Q1720 137 1680 194H1900V76Z',ink,gold(76,118),3)
path('M890 72Q943 134 890 199H1130Q1077 135 1130 72Z',V(78,116,'#7b081b','#33061b'),gold(80,118),3);shine((T*.46%1)*2260-100,60,160,150)})
image(cup,163,131,154);score(389,120,58,W);ov(385,169,G)
stats(557,304,true);need(1010);bowl(1156,328,true)
txt(1611,112,short(raw.bowlingTeamShort||raw.bowlingTeam||raw.opponent),32,W,'M',120);txt(1611,158,'BOWL',21,G,'I')
image(atv,1773,135,109);box(262,42,262,39,19,ink,'#ffcf6f',2);txt(393,61,short(raw.battingTeamShort||raw.battingTeam)+'  /  BAT',22,G,'M',224)
box(726,37,568,46,23,H(726,568,'#621017','#a20b08','#5c0810'),metal(725,568),2);trophy(764,60,.49);txt(1027,60,'VEKRA HINDU CUP  S5    •    SEMI FINAL',21,G,'M',477)
box(1338,183,198,43,21,ink,metal(1340,190),2);image(sc,1437,204,123)}

function partnership(s){
 const p=s.currentPartnership||s.partnership||s.stand
 if(!p||!numeric(p.runs)||!numeric(p.balls)||p.runs>s.score||p.innings!=null&&+p.innings!==+s.innings)return ''
 const ns=pair(s).map(norm)
 if(!ns.every(Boolean)||[p.a||p.batter1,p.b||p.batter2].some(a=>name(a)&&!ns.includes(norm(a))))return ''
 let last=arr(s.fallOfWickets||s.fow).at(-1)
 if(last&&+last.wicketNo===+s.wickets&&numeric(last.score)&&+p.runs!==s.score-last.score)return ''
 return 'PARTNERSHIP   '+p.runs+' ('+p.balls+')'
}
const result=s=>val(s?.resultText||s?.result?.text||(typeof s?.result==='string'?s.result:'')||((s?.winner||s?.winningTeam)&&s?.margin?[s.winner||s.winningTeam,s.margin].join('  '):''))
function footer(){
 let s=raw,b=pair(s)[0],u=used(s),a=[u?'CRR   '+(s.score*6/u).toFixed(2):'',numeric(b?.fours)?'4s   '+b.fours:'',numeric(b?.sixes)?'6s   '+b.sixes:'',partnership(s),+s.innings===2&&s.target>0?'TARGET   '+s.target:''].filter(Boolean)
 if(!a.length&&!result(s))return
 box(344,187,986,39,19,ink,metal(344,986),2)
 if(result(s)){txt(837,206,result(s),24,G,'M',934);return}
 let widths=a.map(v=>v.startsWith('PART')?300:v.startsWith('TARGET')?180:v.startsWith('CRR')?155:100),f=944/widths.reduce((u,v)=>u+v,0),x=365
 a.forEach((v,i)=>{let w=widths[i]*f;txt(x+w/2,206,v,21,i%2?W:G,'I',w-18);x+=w;if(i<a.length-1)line(x,196,217,'#ffdca65e')})
}
const events={four:'FOUR',six:'SIX',wicket:'WICKET',runout:'RUN OUT',noball:'NO BALL'}
const key=k=>String(k||'').replace(/[\s_-]/g,'').toLowerCase()
function fx(k,t){
 const intro=t<1.15,age=intro?t:t-1.15,txt1=intro?'SEMI FINAL':events[k],q=E(t/.17)*E((2.7-t)/.22)
 save(()=>{c.translate(960,135);c.scale(.95+.05*q,Math.max(.03,q));c.translate(-960,-135)
 const p=box(72,77,1776,116,58,intro?V(77,116,'#b7220c','#800611','#490315'):V(77,116,'#fff8bb','#ffce54','#f18214'),metal(72,1776),4)
 clip(p,()=>{mirror(()=>{for(let j=0;j<10;j++){let x=39+j*60+(t*257)%60;path('M'+x+' 70l64 65 -64 65h32l64 -65 -64 -65Z',intro?'#ffda672f':'#b334182c')}})
 for(let j=0;j<54;j++){let x=100+(j*179+t*87)%1700,y=193-(j*19+t*65)%116;box(x,y,3,5,1,'#fff4aa91')}
 shine(60+(age*.91%1)*1980,68,139,180)})
 save(()=>{c.translate(960,135);let m=E(age/.24);c.scale(.78+.22*m,.33+.67*m)
 txt(0,3,txt1,100,intro?'#52071c':'#ee9d28','M',795,'center',.08)
 txt(0,0,txt1,100,intro?gold(-42,85):ink,'M',795,'center',.08)})
 mirror(()=>{glint(130+(age*.82%1)*665,78,1.1)})
 })
}
const titles={striker:'STRIKER',partner:'NON-STRIKER',bowler:'BOWLER',newbat:'NEW BATSMAN',retbat:'RETURNING BATSMAN',newbowl:'NEW BOWLER',retbowl:'RETURNING BOWLER',out:'BATSMAN OUT'}
const keys={batsman:'striker',nonstriker:'partner',newbatsman:'newbat',newbowler:'newbowl',returnbatsman:'retbat',returningbatsman:'retbat',returnbowler:'retbowl',returningbowler:'retbowl',batting:'score',bowling:'score',scorecard:'score',innings:'score',xi:'team',teamcard:'team',preview:'team',inningsbreak:'break',ctbreak:'break',inningssummary:'summary',matchresult:'result',stand:'partnership'}
const batRows=s=>arr(s.battingCard||s.batting||s.batsmenCard).filter(x=>name(x)&&!/yet.to.bat/i.test(x.status||''))
const bowlRows=s=>arr(s.bowlingCard||s.bowling||s.bowlers).filter(x=>name(x))
function person(k,s,n){if(k==='out')return s.lastOut||s.lastDismissed||batRows(s).find(r=>norm(r)===norm(n))
 if(k.includes('bowl'))return s.bowler
 return n?pair(s).find(r=>norm(r)===norm(n)):pair(s)[k==='partner'?1:0]}
function career(p,isB,x){
 let r=x||p?.career||p?.careerStats
 if(!r||r.estimated||r.isEstimated||r.name&&norm(r)!==norm(p)||p.playerId&&r.playerId&&String(r.playerId)!==String(p.playerId))return null
 r={...r,...r[isB?'bowling':'batting']}
 return numeric(r.matches)&&numeric(r[isB?'wickets':'runs'])?r:null
}
function frame(w,h,title){
 box(1,1,w-2,h-2,29,V(0,h,'#fffdf5','#fff3d7','#fee3b9'),metal(0,w),3)
 box(1,1,w-2,70,29,H(0,w,ink,'#bb160a','#790714',ink),metal(0,w),2)
 image(cup,52,36,71);image(atv,w-58,36,64)
 txt(w/2,36,title,31,W,'M',w-214)
 box(w/2-238,h-42,476,42,19,ink,metal(0,w),1)
 txt(w/2-72,h-21,'VEKRA HINDU CUP S5   /   SEMI FINAL',16,G,'I',285);image(sc,w/2+151,h-21,120)
}
function player(a,s){
 let k=a.k,p=person(k,s,a.n)||a.person;if(!p)return
 let b=k.includes('bowl'),r=career(p,b,a.rec),v=r||p
 let stats=r?(b?[['MATCHES',v.matches],['WICKETS',v.wickets],['BEST',v.best||v.bestBowling],['ECON',v.economy]]:[['MATCHES',v.matches],['RUNS',v.runs],['HS',v.hs??v.highestScore],['SR',v.sr??v.strikeRate]]):b?[['OVERS',v.overs??overs(v.balls)],['RUNS',v.runs],['WKTS',v.wickets],['ECON',v.economy??v.econ]]:[['RUNS',v.runs],['BALLS',v.balls],['4s',v.fours],['6s',v.sixes]]
 stats=stats.filter(x=>has(x[1]))
 frame(620,275,titles[k]);txt(310,106,name(p),39,ink,'B',554);txt(310,144,r?'CAREER RECORD':'THIS MATCH',17,R,'I')
 let w=542/Math.max(1,stats.length);stats.forEach(([label,v],i)=>{let x=39+(i+.5)*w;txt(x,175,label,17,R,'M',w-10);txt(x,205,val(v),30,ink,'I',w-10)})
}
function pages(s){return Math.max(1,Math.ceil(batRows(s).length/7),Math.ceil(bowlRows(s).length/5))}
function board(a,s,t){
 const k=a.k
 if(titles[k])return player(a,s)
 if(k==='team'){
 const A=arr(s.xiA||s.playingXI?.teamA),B=arr(s.xiB||s.playingXI?.teamB),both=A.length===11&&B.length===11
 frame(1200,both?704:242,both?'PLAYING XI':'TEAM CARD')
 ;[s.teamA||s.battingTeam,s.teamB||s.bowlingTeam].forEach((v,i)=>{txt(305+590*i,132,val(v),40,R,'M',491);if(both)(i?B:A).forEach((p,j)=>txt(305+590*i,204+j*41,name(p),28,ink,'I',504))})
 line(600,96,both?642:175,'#94081c66');return}
 if(k==='result'||k==='partnership'){
 frame(1220,223,k==='result'?'MATCH RESULT':'PARTNERSHIP')
 txt(610,126,k==='result'?result(s):partnership(s),41,ink,'M',1140);return}
 let p=Math.floor(t/4)%pages(s)
 frame(1340,602,(k==='break'?'INNINGS BREAK':k==='summary'?'INNINGS SUMMARY':'SCORECARD')+(pages(s)>1?'    '+(p+1)+' / '+pages(s):''))
 txt(350,112,val(s.battingTeam),35,R,'M',580);txt(980,112,s.score+'/'+s.wickets+'     '+overs(used(s))+' OV',37,R,'M',540)
 function table(x,w,header,rows,cols){box(x,153,w,42,12,ink)
 let starts=[22,w-230,w-141,w-51];header.forEach((v,i)=>txt(x+starts[i],174,v,19,G,'I',i?78:w-320,i?'center':'left'))
 rows.forEach((r,j)=>{let y=220+j*43;if(j%2)box(x,y-20,w,42,5,'#ac210e10')
 ;[name(r),...cols(r)].forEach((v,i)=>txt(x+starts[i],y,val(v),24,ink,'I',i?78:w-320,i?'center':'left'))})}
 table(29,636,['BATSMAN','R','B','4 / 6'],batRows(s).slice(p*7,p*7+7),r=>[r.runs,r.balls,numeric(r.fours)&&numeric(r.sixes)?r.fours+' / '+r.sixes:''])
 table(678,632,['BOWLER','OV','R','W'],bowlRows(s).slice(p*5,p*5+5),r=>[r.overs??overs(r.balls),r.runs,r.wickets])
 let ex=s.extras?.total??s.extras;txt(992,477,[numeric(ex)?'EXTRAS  '+ex:'',used(s)?'CRR  '+(s.score*6/used(s)).toFixed(2):''].filter(Boolean).join('    •    '),24,R,'I',552)
 txt(670,535,result(s)||[s.bowlingTeam,'INNINGS '+s.innings].filter(Boolean).join('    /    ').toUpperCase(),23,R,'I',1190)
}


function delivery(s,p){
 if(!p||+s.innings!==+p.innings||used(s)==null||used(p)==null)return ''
 const delta=used(s)-used(p),closed=delta===1&&used(s)%6===0&&!arr(s.thisOver).length
 if(delta<0||delta>1)return ''
 let z=arr(closed?s.lastOverChips:s.thisOver).at(-1),k=code(z),next=delta>0||arr(s.thisOver).length>arr(p.thisOver).length||(+s.score>+p.score&&/NB|NOBALL/.test(k))
 let out=s.lastOut||s.lastDismissed||arr(s.fallOfWickets||s.fow).at(-1)
 if(+s.wickets>+p.wickets||delta===1&&/^(W|WICKET|RO|RUNOUT)$/.test(k))return /run[ _-]?out/i.test([out?.how,out?.dismissal,out?.howOut,out?.status,k].join(' '))||k==='RO'?'runout':'wicket'
 if(!next)return ''
 if(/NB|NOBALL/.test(k))return 'noball'
 if(delta===1&&!z?.nonBoundary&&!z?.non_boundary)return k==='4'?'four':k==='6'?'six':''
 return ''
}
function preload(){
 if(loaded)return loaded
 if(!window.__VekraAssets){loaded=new Promise(res=>{let sc=document.createElement('script');sc.src=new URL('assets.js?v=sf02a',url);sc.onload=()=>{loaded=null;res(preload())};sc.onerror=()=>{loaded=null;res(preload())};document.head.appendChild(sc)});return loaded}
 const img=async f=>{let i=new Image();i.src=(window.__VekraAssets||{})[f]||new URL(f,url);await i.decode();return i}
 loaded=Promise.all([img('cup.png'),img('atv.png'),img('sixcast.png'),...Object.entries({B:'BarlowCondensed_700Bold',M:'Montserrat_700Bold',O:'Oswald-Bold',I:'Inter_700Bold'}).map(async([k,f])=>{let font=new FontFace('Cup'+k,'url("'+((window.__VekraAssets||{})['fonts/'+f+'.ttf']||new URL('fonts/'+f+'.ttf',url))+'")',{weight:'700'});document.fonts.add(await font.load())})]).then(v=>{[cup,atv,sc]=v;ready=true;wake();return true}).catch(()=>{loaded=null;return false})
 return loaded
}
function reset(){
 serial++;clearTimeout(alarm);cancelAnimationFrame(raf);raf=alarm=0
 if(mid&&c)c.clearRect(0,0,1920,1080)
 mid=mainKey='';raw=action=card=main=null;pending=[];seen.clear();hidden=false;lastAt=0;firstBreak=false;autoOn=true
}
function wake(){clearTimeout(alarm);if(!raf&&ready&&raw)raf=requestAnimationFrame(draw)}
function motion(v){anim=v!==false;if(!anim)action=null;wake()}
function show(k){
 let ek=key(k),now=clock()
 if(!anim||!raw||hidden||!events[ek]||!owner()||action&&action.k===ek&&now-action.start<1.6)return false
 action={k:ek,start:now};card=null;wake();return true
}
function request(k,n='',rec=null,automatic=false){
 k=keys[key(k)]||key(k)
 if(k==='hide'){pending=[];card=null;wake();return true}
 if(!raw||!owner()||hidden)return false
 if(/^i[1-4]$/.test(k)){if(+k[1]!==+raw.innings)return false;k='score'}
 if(!Object.prototype.hasOwnProperty.call(titles,k)&&!['team','break','score','summary','result','partnership'].includes(k))return false
 const s=raw,p=titles[k]?person(k,s,n):null
 if(titles[k]&&(!name(p)||n&&norm(p)!==norm(n)))return false
 if(k==='result'&&!result(s)||k==='team'&&!(s.teamA&&s.teamB||s.battingTeam&&s.bowlingTeam)||k==='break'&&!brk(s)||k==='partnership'&&!partnership(s)||k==='score'&&!batRows(s).length&&!bowlRows(s).length)return false
 let a={k,n:name(p),rec,person:p,at:clock(),auto:automatic}
 if(automatic&&titles[k]&&(!autoOn||window.__scAutoCards===false))return false
 if(automatic&&/^(new|ret)/.test(k)&&!rec&&window.__scCareerFor){
 let epoch=serial
 Promise.resolve().then(()=>window.__scCareerFor(p.name,k.includes('bowl'))).then(v=>{if(epoch===serial&&v){a.rec=v;wake()}}).catch(()=>{})}
 if(!automatic){card=null;pending=[]}
 if(pending.length<6)pending.push(a)
 wake();return true
}
function receive(d){
 if(!raw||d.matchId&&String(d.matchId)!==mid)return
 const cmd=typeof window.SCPlus?.read==='function'?window.SCPlus.read(d,mid):null
 let stamp=+(cmd?.at||d.cardAt)
 if(!stamp||stamp<=lastAt||Math.abs(Date.now()-stamp)>15000)return
 lastAt=stamp
 if(cmd){hidden=!!(cmd.bits&2);autoOn=!(cmd.bits&4);if(hidden){action=card=null;pending=[]}wake()}
 let k=cmd?.key||d.card
 if(k&&k!=='idle')request(k)
}
function markPlayers(s){
 for(let p of pair(s))if(name(p))seen.add('bat'+norm(p))
 if(name(s.bowler))seen.add('bowl'+norm(s.bowler))
 for(let p of bowlRows(s))if(used(p)>0)seen.add('bowl'+norm(p))
}
function update(s,m,opt={}){
 if(!m||!s||s.error||s.stale||s.loaded===false||s.matchId&&String(s.matchId)!==String(m)||!numeric(s.score)||!numeric(s.wickets))return false
 if(String(m)!==mid){reset();mid=String(m)}
 owner=opt.owner||(()=>true)
 if(!owner())return false
 if(!ready)preload()
 anim=opt.animOn!==false;if(!anim)action=null
 let p=raw
 if(p&&String(s.innings)!==String(p.innings)){p=null;seen.clear();pending=[];action=card=null;firstBreak=false;serial++}
 raw=s
 let final=result(s),pause=brk(s)||s.inningsComplete===true||(+s.innings===1&&used(s)>0&&used(s)===6*+(s.maxOvers||s.totalOvers||s.matchOvers))
 if(p){let e=delivery(s,p);if(e)show(e)}
 if(final&&final!==result(p)){
 pending=[];card=null;request('result','',null,true);request('summary','',null,true)
 }else if(!final&&pause&&!firstBreak){
 firstBreak=true;pending=[];card=null;request(brk(s)?'break':'summary','',null,true)
 }else if(!final&&!pause&&p){
 let before=pair(p).map(norm),after=pair(s)
 if(before.every(Boolean)||before.some(Boolean)&&+s.wickets>=+p.wickets)
 for(let b of after)if(name(b)&&!before.includes(norm(b))){
 const returning=seen.has('bat'+norm(b))||b.returning===true||+b.balls>1
 request(returning?'retbat':'newbat',name(b),null,true)}
 if(name(s.bowler)&&norm(p.bowler)!==norm(s.bowler)){
 let back=seen.has('bowl'+norm(s.bowler))||used(s.bowler)>=6
 request(back?'retbowl':'newbowl',name(s.bowler),null,true)}
 }
 markPlayers(s)
 let sig=JSON.stringify([s.score,s.wickets,s.overs,s.balls,s.battingTeam,s.bowlingTeam,s.battingTeamShort,s.bowlingTeamShort,s.innings,pair(s),s.bowler,tab(s),s.target,partnership(s),chips(s),final])
 if(sig!==mainKey){mainKey=sig;main=null}
 wake();return true
}
function draw(){
 raf=0;clearTimeout(alarm)
 if(!ready||!owner()||!raw)return
 if(action&&clock()-frameAt<.032){wake();return}frameAt=clock()
 let cv=document.getElementById('cv');if(!cv)return
 c=cv.getContext('2d');let now=clock()
 if(hidden){c.clearRect(0,0,1920,1080);return}
 if(action&&now-action.start>=2.7)action=null
 if(card&&(card.end<=now||card.auto&&titles[card.k]&&(!person(card.k,raw,card.n)||norm(person(card.k,raw,card.n))!==norm(card.n))))card=null
 while(!card&&!action&&pending.length){
 let a=pending.shift()
 if(titles[a.k]&&(now-a.at>16||norm(person(a.k,raw,a.n))!==norm(a.n)))continue
 card={...a,start:now,end:now+(['score','break','summary'].includes(a.k)?Math.max(8,4*pages(raw)):a.k==='team'?9:5)}
 }
 if(!action&&!main){
 let orig=c;const buf=document.createElement('canvas');buf.width=1920;buf.height=256
 c=buf.getContext('2d');try{ivory();footer();main=buf}finally{c=orig}}
 c.clearRect(0,0,1920,1080)
 if(action){save(()=>{c.translate(0,790);fx(action.k,now-action.start)});wake();return}
 c.drawImage(main,0,790)
 document.getElementById('waiting')?.classList.remove('show')
 if(card){
 let k=card.k,dt=now-card.start,right=k.includes('bowl'),side=!!titles[k],progress=anim?E(dt/.3)*E((card.end-now)/.25):1
 save(()=>{c.globalAlpha=progress;c.translate(side?(right?1220:80)+(right?1:-1)*640*(1-progress):k==='team'?360:['result','partnership'].includes(k)?350:290,side?529:k==='team'?105:['result','partnership'].includes(k)?550:172);board(card,raw,dt)})
 if(anim&&(dt<.31||card.end-now<.27)){wake();return}
 let wait=Math.min(card.end-now-(anim ? .24 : 0),['score','break','summary'].includes(k)?4-dt%4:10)
 alarm=setTimeout(wake,Math.max(12,wait*1000))
 }
}
return {id,preload,update,show,receive,reset,motion,wake,request,delivery,tab,chips}
})()

