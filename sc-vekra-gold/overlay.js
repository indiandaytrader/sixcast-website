'use strict';
window.VekraGold=(()=>{
const id='obs-vekra-kesari-gold',url=new URL('.',document.currentScript.src)
const W='#fffaf1',K='#200c1b',G='#ffe79e',Y='#ffb335',N='#0b1326',R='#840d11',ink='#450808'
let c,cup,sc,atv,T=0,loaded,ready=false,raw=null,mid='',action=null,card=null,main,mainKey='',raf=0,alarm=0,anim=true,hidden=false,owner=()=>true
let cache={},birth=0,changed=-99,add=0;let serial=0,seen=new Set(),pending=[],lastAt=0,autoOn=true,firstBreak=false,frameAt=-1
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
return rate!=null?['CRR',rate.toFixed(2)]:['CUP','FINAL']}
function chips(s){let n=used(s),a=arr(s.thisOver??s.currentOver?.balls).map(code),k=+s.ballsPerOver||6
if(n==null||a.some(v=>!v||v.includes("OBJECT"))||s.overIndex!=null&&+s.overIndex!==Math.floor(n/k)||a.filter(x=>!/(WD|NB|WIDE|NOBALL)/.test(x)).length!==n%k||s.currentOver?.overIndex!=null&&+s.currentOver.overIndex!==Math.floor(n/k)||s.currentOver?.innings!=null&&+s.currentOver.innings!==+s.innings)return []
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
function line(x,y,z,col){path('M'+x+' '+y+'V'+z,null,col,1.6)}
function partnership(s){
 const p=s.currentPartnership||s.partnership||s.stand
 if(!p||!numeric(p.runs)||!numeric(p.balls)||+p.runs>+s.score||p.innings!=null&&+p.innings!==+s.innings)return ''
 const ns=pair(s).map(norm)
 if(!ns.every(Boolean)||[p.a||p.batter1,p.b||p.batter2].some(a=>name(a)&&!ns.includes(norm(a))))return ''
 let last=arr(s.fallOfWickets||s.fow).at(-1)
 if(last&&+last.wicketNo===+s.wickets&&numeric(last.score)&&+p.runs!==s.score-last.score)return ''
 return 'PARTNERSHIP   '+p.runs+' ('+p.balls+')'
}
const result=s=>val(s?.resultText||s?.result?.text||(typeof s?.result==='string'?s.result:'')||((s?.winner||s?.winningTeam)&&s?.margin?[s.winner||s.winningTeam,s.margin].join('  '):''))
const events={four:'FOUR',six:'SIX',wicket:'WICKET',runout:'RUN OUT',noball:'NO BALL'}
const key=k=>String(k||'').replace(/[\s_-]/g,'').toLowerCase()
const titles={striker:'STRIKER',partner:'NON-STRIKER',bowler:'BOWLER',newbat:'NEW BATSMAN',last:'PREVIOUS BOWLER',newbowl:'NEW BOWLER',retbowl:'RETURNING BOWLER',out:'BATSMAN OUT'}
const list=['xi','preview','stand','need','overnow','striker','partner','bowler','last','newbat','retbowl','newbowl','out','recent','i1','i2']
let prior=null,held=false,keyTime=0,early=null,bowlLatch=null,bowlCardTag=''
function prepare(s){
 const d=s.cards||{},m=d.matchPreview||{},x=s.playingXI||d.playingXI||{}
 const teamA=s.teamA||m.teamA||s.battingTeam,teamB=s.teamB||m.teamB||s.bowlingTeam
 const f=arr(s.fallOfWickets).at(-1),last=s.lastWicket||(f&&+f.wicketNo===+s.wickets?f:null)
 const outName=name(last?.batsman||last?.name)
 const lastOut=s.lastOut||s.lastDismissed||batRows(s).find(r=>outName&&norm(r)===norm(outName))
 const q=s.currentPartnership||s.partnership||s.stand||d.partnership
 const validPair=!q?.batsmen||q.batsmen.length===2&&q.batsmen.every(r=>pair(s).some(a=>norm(a)===norm(r)))
 const pass=validPair&&(!q?.wicket||+q.wicket===+s.wickets+1)&&(!(q===d.partnership)||!+s.wickets||last)
 const batsmen=pair(s).filter(Boolean).map(p=>({...batRows(s).find(a=>norm(a)===norm(p)),...p}))
 return {...s,teamA,teamB,batsmen,xiA:s.xiA||x.teamA||x[teamA],xiB:s.xiB||x.teamB||x[teamB],lastOut,lastWicket:last,
 currentPartnership:pass?q:null,partnership:null,stand:null,
 previousBowler:s.previousBowler||s.prevBowler||prior||d.previousBowlerProfile,
 resultText:result(s)||d.summary?.result||''}
}
function inning(s,k){
 const n=Number(k[1]);if(n>+s.innings)return null
 const a=arr(s.inningsList||s.cards?.scorecards).find(v=>+v.innings===n)
 return +s.innings===n?{...a,...s}:a
}
function available(k,s){
 if(!s||!list.includes(k))return false
 const xi=v=>arr(v).length===11&&v.every(name)&&new Set(v.map(r=>String(r.playerId||norm(r)))).size===11
 if(k==='xi')return xi(s.xiA)&&xi(s.xiB)
 if(k==='preview')return !!(s.teamA&&s.teamB)
 if(k==='stand')return !!partnership(s)
 if(k==='need')return tab(s)[0].startsWith('NEED ')
 if(k==='overnow')return !!chips(s).length
 if(k==='recent')return !!s.lastWicket&&numeric(s.lastWicket.score)&&!!(s.lastWicket.batsman||name(s.lastOut)||s.lastWicket.name)
 if(k==='i1'||k==='i2'){let v=inning(s,k);return !!v&&numeric(v.score)&&numeric(v.wickets)&&used(v)!=null&&!!(batRows(v).length||bowlRows(v).length)}
 const p=person(k,s)
 return !!name(p)&&(k!=='last'||norm(p)!==norm(s.bowler))
}
function ribbon(k,s){
 const f=s.lastWicket,ps=pair(s),z=s.currentPartnership
 const title={stand:'PARTNERSHIP',need:'RUNS NEEDED',recent:'LAST WICKET',overnow:'THIS OVER'}[k]
 frame(1220,238,title)
 if(k==='overnow'){
 const a=chips(s),w=Math.min(104,1090/a.length)
 a.forEach((v,i)=>{let x=610+(i-(a.length-1)/2)*w;box(x-w*.43,98,w*.86,71,14,v==='W'?R:['4','6'].includes(v)?Y:ink);txt(x,134,v,32,['4','6'].includes(v)?ink:W,'I',w*.78)})
 }else{
 let big=k==='need'?tab(s).join(' '):k==='stand'?z.runs+' RUNS   /   '+z.balls+' BALLS':name(f.batsman||f.name||s.lastOut)
 let small=k==='need'?'TARGET  '+s.target+'     •     '+val(s.battingTeam):k==='stand'?ps.map(name).join('     +     '):[f.score+'/'+(f.wicketNo||s.wickets),has(f.over)?f.over+' OV':'',s.lastOut?.dismissal].filter(Boolean).join('    /    ')
 txt(610,117,big,45,ink,'M',1150);txt(610,166,val(small),24,R,'I',1130)
 }
}
const batRows=s=>arr(s.battingCard||s.batting||s.batsmenCard).filter(x=>name(x)&&!/yet.to.bat/i.test(x.status||''))
const bowlRows=s=>arr(s.bowlingCard||s.bowling||s.bowlers).filter(x=>name(x))
function person(k,s,n){if(k==='last')return s.previousBowler
 if(k==='out')return s.lastOut||s.lastDismissed||batRows(s).find(r=>norm(r)===norm(n))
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
 txt(w/2-72,h-21,'VEKRA HINDU CUP S5   /   FINAL',16,G,'I',285);image(sc,w/2+151,h-21,120)
}
function player(a,s){
 let k=a.k,p=person(k,s,a.n)||a.person;if(!p)return
 let b=k.includes('bowl')||k==='last',r=/^new/.test(k)?career(p,b,a.rec):null,v=r||p
 let stats=r?(b?[['MATCHES',v.matches],['WICKETS',v.wickets],['BEST',v.best||v.bestBowling],['ECON',v.economy]]:[['MATCHES',v.matches],['RUNS',v.runs],['HS',v.hs??v.highestScore],['SR',v.sr??v.strikeRate]]):b?[['OVERS',v.overs??overs(v.balls)],['RUNS',v.runs],['WKTS',v.wickets],['ECON',v.economy??v.econ]]:[['RUNS',v.runs],['BALLS',v.balls],['4s',v.fours],['6s',v.sixes]]
 stats=stats.filter(x=>has(x[1]))
 frame(620,275,titles[k]);txt(310,106,name(p),39,ink,'B',554);txt(310,144,r?'CAREER RECORD':'THIS MATCH',17,R,'I')
 let w=542/Math.max(1,stats.length);stats.forEach(([label,v],i)=>{let x=39+(i+.5)*w;txt(x,175,label,17,R,'M',w-10);txt(x,205,val(v),30,ink,'I',w-10)})
}
function pages(s){return Math.max(1,Math.ceil(batRows(s).length/7),Math.ceil(bowlRows(s).length/5))}
function board(a,s,t){
 const k=a.k
 if(titles[k])return player(a,s)
 if(k==='xi'||k==='preview'){
 const A=arr(s.xiA||s.playingXI?.teamA),B=arr(s.xiB||s.playingXI?.teamB),both=k==='xi'
 frame(1200,both?704:242,both?'PLAYING XI':'MATCH PREVIEW')
 ;[s.teamA||s.battingTeam,s.teamB||s.bowlingTeam].forEach((v,i)=>{txt(305+590*i,132,val(v),40,R,'M',491);if(both)(i?B:A).forEach((p,j)=>txt(305+590*i,204+j*41,name(p),28,ink,'I',504))})
 line(600,96,both?642:175,'#94081c66');if(!both)txt(600,177,[s.maxOvers?s.maxOvers+' OVERS':'',s.ground||s.cards?.matchPreview?.ground].filter(Boolean).join('  /  '),22,ink,'I',1030);return}
 if(!/^i[12]$/.test(k))return ribbon(k,s)
 s=inning(s,k)
 let p=Math.floor(t/4)%pages(s)
 frame(1340,602,(k==='i1'?'1ST INNINGS':'2ND INNINGS')+(pages(s)>1?'    '+(p+1)+' / '+pages(s):''))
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
 const img=async f=>{let i=new Image();i.src=(window.VG_ASSETS&&VG_ASSETS[f])||new URL(f,url);await i.decode();return i}
 loaded=Promise.all([img('cup.png'),img('atv.png'),img('sixcast.png'),VekraGoldArt.ready(),...Object.entries({B:'BarlowCondensed_700Bold',M:'Montserrat_700Bold',O:'Oswald-Bold',I:'Inter_700Bold'}).map(async([k,f])=>{try{let font=new FontFace('Cup'+k,'url("'+((window.VG_ASSETS&&VG_ASSETS['fonts/'+f+'.ttf'])||new URL('fonts/'+f+'.ttf',url))+'")',{weight:'700'});document.fonts.add(await font.load())}catch{}})]).then(v=>{[cup,atv,sc]=v;ready=true;wake();return true}).catch(()=>{loaded=null;return false})
 return loaded
}
function reset(){
 held=false;prior=null;keyTime=0;early=null;bowlLatch=null;bowlCardTag='';cache={};birth=clock();changed=-99;add=0;serial++;clearTimeout(alarm);cancelAnimationFrame(raf);raf=alarm=0
 if(mid&&c)c.clearRect(0,0,1920,1080)
 mid=mainKey='';raw=action=card=main=null;pending=[];seen.clear();hidden=false;lastAt=0;firstBreak=false;autoOn=true
}
function wake(){clearTimeout(alarm);if(!raf&&ready&&raw)raf=requestAnimationFrame(draw)}
function motion(v){anim=v!==false;if(!anim){action=null;changed=-99}wake()}
function show(k){
 let ek=key(k),now=clock()
 if(!anim||!raw||hidden||!events[ek]||!owner()||action&&action.k===ek&&now-action.start<1.6)return false
 action={k:ek,start:now};card=null;wake();return true
}
function request(k,n='',rec=null,automatic=false){
 k=key(k)
 if(k==='hide'){pending=[];card=null;wake();return true}
 if(!raw||!owner()||hidden||!available(k,raw))return false
 const s=raw,p=titles[k]?person(k,s,n):null
 if(titles[k]&&(!name(p)||n&&norm(p)!==norm(n)))return false
 let a={k,n:name(p),rec,person:p,at:clock(),auto:automatic}
 if(automatic&&titles[k]&&(!autoOn||window.__scAutoCards===false))return false
 if(/^(new|ret)/.test(k)&&!rec&&window.__scCareerFor){
 let epoch=serial
 Promise.resolve().then(()=>window.__scCareerFor(p.name,k.includes('bowl'))).then(v=>{if(epoch===serial&&v){a.rec=v;wake()}}).catch(()=>{})}
 if(!automatic){card=null;pending=[]}
 /* 30 Dec: new batsman ek ball baad dikhta tha — wicket animation ke
    baad BATSMAN OUT card (6s) queue me aage khada tha, NEW BATSMAN
    uske peeche. Ab newbat queue me sabse aage, chal raha out card
    turant band, pending out card newbat ke baad aayega. */
 let outCard=null
 if(k==='newbat'&&automatic){
 if(card&&card.k==='out')card=null
 pending=pending.filter(x=>{if(x.k==='out'){outCard=x;return false}return true})}
 if(pending.length<6){if(k==='newbat'&&automatic)pending.unshift(a);else pending.push(a);if(outCard)pending.push(outCard)}
 wake();return true
}
function receive(d){
 if(!raw){early=d;return false}
 if(d.matchId&&String(d.matchId)!==mid)return false
 let stamp=+d.cardAt
 if(!stamp||stamp<=lastAt||Math.abs(Date.now()-stamp)>15000)return false
 const parts=String(d.card||'').split(':')
 let k=parts[0]
 if(k==='manual1'){if(parts[2]!==mid)return false;k=parts[1]}
 else if(k==='sc4'){
 if(parts[1]!==mid)return false
 let bits=+parts[2];hidden=!!(bits&2);autoOn=!(bits&4);held=!!(bits&1)
 if(hidden){action=card=null;pending=[]}wake()
 if(+parts[4]<=keyTime){lastAt=stamp;return true}
 keyTime=+parts[4];k=parts[3]
 }
 lastAt=stamp;keyTime=Math.max(keyTime,stamp)
 return request(k)
}
function markPlayers(s){
 for(let p of pair(s))if(name(p))seen.add('bat'+norm(p))
 if(name(s.bowler))seen.add('bowl'+norm(s.bowler))
 for(let p of bowlRows(s))if(used(p)>0)seen.add('bowl'+norm(p))
}

/* 30 Dec bowler purana-data fix: backend bowler naam sahi/purana flip
   karta hai aur figures balls se peeche/aage aate hain (5 ball par
   Bahadur 2.3, 4 ball par Bhanu 1.0/11). Isliye ek over me bowler
   latch: pehla sahi bowler tika rahega, purana flip ignore, overs/
   runs/wkts chips se derive. Card sirf over me ek baar. */
const chipRuns=a=>arr(a).reduce((t,v)=>{v=code(v);if(v.includes('+'))return t+v.split('+').reduce((x,y)=>x+(parseInt(y)||0),0);let n=parseInt(v);return t+(Number.isFinite(n)?n:/WD|NB/.test(v)?1:0)},0)
const chipWkts=a=>arr(a).filter(v=>/W$/.test(code(v))&&!/WD$/.test(code(v))).length
const overChips=(s,bio)=>{const a=chips(s);if(a.length)return a;const r=arr(s.thisOver).map(code).filter(Boolean);return bio===6&&r.length?r:a}
function bowlCapture(s,bio){
 const b=s.bowler,a=overChips(s,bio),bb=used(b);let balls=bb,runs=+b.runs||0,wkts=+b.wickets||0
 if(bb==null){balls=bio;runs=chipRuns(a);wkts=chipWkts(a)}
 else if(bio<6){
  const frac=bb%6,eff=bio
  if(bio>0&&frac===0&&bio<6){balls=bb-(6-bio);if(balls<6){runs=chipRuns(a);wkts=chipWkts(a)}}
  else if(frac<eff){const miss=eff-frac,tail=a.slice(-miss);balls=bb+miss;runs+=chipRuns(tail);wkts+=chipWkts(tail)}
  else if(frac>eff){balls=bb-(frac-eff);if(balls<6){runs=chipRuns(a);wkts=chipWkts(a)}}
 }
 return {name:norm(b),person:{...b},capBio:bio,capRuns:chipRuns(a),capWkts:chipWkts(a),capValid:a.length>0||bio===0,capScore:+s.score||0,capTeamWkts:+s.wickets||0,baseBalls:balls,baseRuns:runs,baseWkts:wkts}
}
function bowlFix(s){
 if(!name(s.bowler))return {s,card:null}
 const total=used(s),bio=total>0&&total%6===0?6:total%6,ov=total>0&&total%6===0?total/6-1:Math.floor(total/6),inn=+s.innings
 let card=null
 if(!bowlLatch||bowlLatch.inn!==inn||bowlLatch.ov!==ov){
  const prevName=bowlLatch&&bowlLatch.inn===inn?bowlLatch.name:''
  const prevPerson=bowlLatch&&bowlLatch.inn===inn?bowlLatch.person:null
  const stale=!!prevName&&norm(s.bowler)===prevName&&bio>0&&bio<6
  bowlLatch={inn,ov,prevName,stale,...bowlCapture(s,bio)}
  if(prevPerson&&!stale)prior=prevPerson
  if(stale)prior=prevPerson
  /* Card sirf over ki pehli ball par (ya innings shuru), mid-over
     strip khule to card replay nahi. Ek over me ek hi card. */
  const tag=inn+'|'+ov
  if(!stale&&bio<=1&&bowlCardTag!==tag&&prevName!==bowlLatch.name){card=bowlLatch.name;bowlCardTag=tag}
 }else if(norm(s.bowler)!==bowlLatch.name){
  const bb=used(s.bowler),consistent=bb!=null&&(bio===6?bb%6===0:bb%6===bio)
  if(bowlLatch.stale&&norm(s.bowler)!==bowlLatch.prevName&&consistent){
   /* Purana tika tha, ab sahi bowler aaya: use latch karo, ek card. */
   const prevName=bowlLatch.prevName
   bowlLatch={inn,ov,prevName,stale:false,...bowlCapture(s,bio)}
   const tag=inn+'|'+ov
   if(bowlCardTag!==tag){card=bowlLatch.name;bowlCardTag=tag}
  }
  /* Warna purana flip hai: latch wala bowler hi rahega, card nahi. */
 }
 const a=overChips(s,bio),useChips=bowlLatch.capValid&&(a.length>0||bio===0)
 const db=Math.max(0,bowlLatch.baseBalls+(bio-bowlLatch.capBio))
 const dr=Math.max(0,bowlLatch.baseRuns+(useChips?chipRuns(a)-bowlLatch.capRuns:(+s.score||0)-bowlLatch.capScore))
 const dw=Math.max(0,bowlLatch.baseWkts+(useChips?chipWkts(a)-bowlLatch.capWkts:(+s.wickets||0)-bowlLatch.capTeamWkts))
 const bowler={...bowlLatch.person,overs:overs(db),balls:db,runs:dr,wickets:dw}
 const rows=arr(s.bowlingCard||s.bowling||s.bowlers)
 const fixRows=rows.map(r=>norm(r)===bowlLatch.name?{...r,overs:bowler.overs,balls:db,runs:dr,wickets:dw}:r)
 return {s:{...s,bowler,bowlingCard:fixRows.length?fixRows:s.bowlingCard},card}
}
function update(s,m,opt={}){
 if(!m||!s||!s.battingTeam||!s.bowlingTeam||used(s)==null||!numeric(s.innings)||s.error||s.stale||s.loaded===false||[s.matchId,s.match_id].some(v=>v!=null&&String(v)!==String(m))||!numeric(s.score)||!numeric(s.wickets))return false
 if(String(m)!==mid){let carry=early;reset();mid=String(m);early=carry}
 owner=opt.owner||(()=>true)
 if(!owner())return false
 if(!ready)preload()
 anim=opt.animOn!==false;if(!anim)action=null
 let p=raw,innChanged=false
 if(p&&String(s.innings)!==String(p.innings)){p=null;prior=null;bowlLatch=null;bowlCardTag='';cache={};changed=-99;seen.clear();pending=[];action=card=null;firstBreak=false;serial++;innChanged=true}
 const bf=bowlFix(s);s=bf.s
 raw=s=prepare(s);if(early){const cmd=early;early=null;receive(cmd)}
 let final=result(s),pause=brk(s)||s.inningsComplete===true||(+s.innings===1&&used(s)>0&&used(s)===6*+(s.maxOvers||s.totalOvers||s.matchOvers))
 if(p){
 const plus=s.score-p.score
 if(plus){changed=clock();add=[1,2,3,5].includes(plus)&&used(s)-used(p)===1?plus:0}
 const e=delivery(s,p);if(e)show(e)
 if(+s.wickets>+p.wickets&&name(person('out',s)))request('out','',null,true)
 }
 if(!final&&!pause&&p){
 let before=pair(p).map(norm),after=pair(s)
 if(before.every(Boolean)||before.some(Boolean)&&+s.wickets>=+p.wickets)
 for(let b of after)if(name(b)&&!before.includes(norm(b))){
 const returning=seen.has('bat'+norm(b))||b.returning===true||+b.balls>1
 if(!returning)request('newbat',name(b),null,true)}
 if(bf.card&&norm(s.bowler)===bf.card){
 let back=seen.has('bowl'+norm(s.bowler))||used(s.bowler)>6
 request(back?'retbowl':'newbowl',name(s.bowler),null,true)}
 }
 /* 30 Dec: dusri innings ke pehle bowler ka card kabhi nahi banta tha
    (innings badalte hi p=null, bowler-change check skip). Ab innings
    shuru hote hi new bowler career card aayega. */
 if(innChanged&&!final&&!pause&&name(s.bowler)&&!bf.card&&bowlLatch&&!bowlLatch.stale){const tag=(+s.innings)+'|'+bowlLatch.ov;if(bowlCardTag!==tag){bowlCardTag=tag;request('newbowl',name(s.bowler),null,true)}}
 markPlayers(s)
 let sig=JSON.stringify([s.score,s.wickets,s.overs,s.balls,s.battingTeam,s.bowlingTeam,s.battingTeamShort,s.bowlingTeamShort,s.innings,pair(s),s.bowler,tab(s),s.target,partnership(s),chips(s),final])
 if(sig!==mainKey){mainKey=sig;main=null;cache.dirty=true}
 wake();return true
}
function model(s){
 const [striker,partner]=pair(s),a=s.battingTeam,b=s.bowlingTeam,inn=+s.innings,limit=s.maxOvers||s.totalOvers||s.matchOvers
 const z=s.currentPartnership||s.partnership||s.stand,need=inn===2&&!result(s)&&+s.target>+s.score?s.target-s.score:null
 const remaining=s.ballsLeft??s.ballsRemaining??(limit?limit*6-used(s):null)
 return {battingTeam:a,opponent:b,teamA:s.teamA||a,teamB:s.teamB||b,inn,limit,striker,partner,bowler:s.bowler,
 innings:{[inn]:{score:s.score+'/'+s.wickets,overs:overs(used(s))}},chips:chips(s),need:remaining>0?need:null,remaining,target:s.target,
 stand:partnership(s)?z:null,clubT10:{teams:{[a]:{code:s.battingTeamShort},[b]:{code:s.bowlingTeamShort}}}}
}
function intro(a){
 const p=person(a.k,raw,a.n)||a.person,b=a.k.includes('bowl'),r=career(p,b,a.rec)
 const stats=r?[[r.matches,'MATCHES'],[b?r.wickets:r.runs,b?'WICKETS':'RUNS'],[b?r.economy:r.sr??r.strikeRate,b?'ECON':'SR']]:b?[[p.overs,'OV'],[p.wickets,'WKTS'],[p.runs,'RUNS']]:[[p.runs,'RUNS'],[p.balls,'BALLS']]
 return {player:true,name:titles[a.k],details:{name:name(p),line:stats.filter(([x])=>has(x)).map(([x,k])=>k==='SR'||k==='ECON'?k+' '+x:x+' '+k).join('    /    ')}}
}
function smooth(t){let x=clamp(t);return x*x*(3-2*x)}
function label(alpha){save(()=>{
 c.globalAlpha=alpha;c.translate(0,18*(1-alpha))
 path('M66 944V902L83 885H636L674 930H95Z',H(65,625,'#35051b','#bb250b','#35051b'))
 path('M80 886H635L639 889H77Z','#ffc447')
 path('M497 889H634L669 930H532Z','#ffc447')
 c.textAlign='center';c.textBaseline='middle'
 for(let [s,x,y,font,col] of [['VEKRA HINDU CUP',284,909,'30px VKGB','#fff'],['S5',457,909,'25px VKGI','#ffc447'],['FINAL',582,910,'26px VKGI','#35051b']]){
 c.fillStyle=col;c.font=font;c.fillText(s,x,y)}
 c.drawImage(cup,66,852,88,88)
})}

function draw(){
 raf=0;clearTimeout(alarm)
 if(!ready||!raw)return;if(!owner()){reset();return}
 if(anim&&clock()-frameAt<.032){wake();return}frameAt=clock()
 let cv=document.getElementById('cv');if(!cv)return
 c=cv.getContext('2d');let now=clock()
 if(hidden){c.clearRect(0,0,1920,1080);return}
 if(action&&now-action.start>=3.4)action=null
 if(card&&((!held||card.auto)&&card.end<=now||!available(card.k,raw)||titles[card.k]&&(!person(card.k,raw,card.n)||norm(person(card.k,raw,card.n))!==norm(card.n))))card=null
 while(!card&&!action&&pending.length){
 let a=pending.shift()
 if(titles[a.k]&&(now-a.at>16||norm(person(a.k,raw,a.n))!==norm(a.n)))continue
 card={...a,start:now,end:now+(anim&&/^(new|ret)/.test(a.k)?3.7:/^i[12]$/.test(a.k)?Math.max(8,4*pages(inning(raw,a.k))):a.k==='xi'?10:6)}
 }
 const moving=card&&now-card.start<3.7&&anim&&/^(new|ret)/.test(card.k)
 if(!main)main=model(raw)
 c.clearRect(0,0,1920,1080)
 let age=action?now-action.start:moving?now-card.start:0
 const fx=action?{name:age<1?'FINAL':events[action.k]}:moving?intro(card):null
 VekraGoldArt.strip(cv,main,anim?now-birth:2,{cache,fx,seconds:action&&age>=1?age-1:age,elapsed:anim?now-changed:10,add:anim?add:0})
 cache.dirty=false
 if(action){
 if(age<.27||age>=1&&age<1.27||age>3.09)save(()=>{c.globalCompositeOperation='destination-over';box(65,930,1794,110,12,'#35051b')})
 wake();return}
 label(moving?1-smooth(age/.32)+smooth((age-3.28)/.41):1)
 if(moving){wake();return}
 if(anim)alarm=setTimeout(wake,40)
 document.getElementById('waiting')?.classList.remove('show')
 if(card){
 let k=card.k,dt=now-card.start,right=k.includes('bowl')||k==='last',side=!!titles[k],progress=anim?E(dt/.3)*(held&&!card.auto?1:E((card.end-now)/.25)):1
 save(()=>{c.globalAlpha=progress;c.translate(side?(right?1220:80)+(right?1:-1)*640*(1-progress):['xi','preview'].includes(k)?360:/^i[12]$/.test(k)?290:350,side?529:k==='xi'?105:/^i[12]$/.test(k)?172:550);board(card,raw,dt)})
 if(anim&&(dt<.31||!held&&card.end-now<.27)){wake();return}
 let wait=Math.min(card.end-now-(anim ? .24 : 0),/^i[12]$/.test(k)?4-dt%4:10)
 if(held&&!card.auto)wait=4-dt%4;if(!anim)alarm=setTimeout(wake,Math.max(12,wait*1000))
 }
}
return {id,list,can:(k,s)=>!!s&&list.includes(k)&&available(k,prepare(s)),available,preload,update,show,receive,reset,motion,wake,request,delivery,tab,chips}
})()

