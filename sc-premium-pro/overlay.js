/* SixCast Premium Pro: transparent, resolution-independent cricket graphics. */
(function () {
 'use strict';
 const manifest = window.SIXCAST_MANIFEST;
 const canvas = document.getElementById('overlay');
 const ctx = canvas.getContext('2d', {alpha:true, desynchronized:true});
 const q = new URLSearchParams(location.search);
 const THEMES = Object.keys(manifest.themes);
 const TYPES = new Set(['new-batsman','batsman-out','new-bowler','bowler-return','team-scorecard','playing-xi','match-preview']);
 const WIDTH=1920, HEIGHT=1080, DASH='—', FPS=30;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const now=()=>performance.now();
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const ease=x=>1-Math.pow(1-clamp(x,0,1),3);
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const str=(x,max=100)=>x===undefined||x===null?'':String(x).replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max);
 const upper=x=>str(x).toUpperCase();
 const numeric=x=>x===null||x===undefined||x===''||typeof x==='boolean'?null:Number.isFinite(Number(x))&&Number(x)>=0?Number(x):null;
 const nint=x=>{const v=numeric(x);return v===null?null:Math.floor(v)};
 const display=(x)=>x===null||x===undefined||x===''?DASH:String(x);
 const dec=(x,d=2)=>x===null||x===undefined?DASH:Number(x).toFixed(d);
 function overs(x){const s=str(x,16);return /^\d+(?:\.[0-5])?$/.test(s)?s.includes('.')?s:s+'.0':null}
 function ballsFromOvers(x){if(!x)return null;const p=x.split('.');return Number(p[0])*6+Number(p[1]||0)}
 function player(x){
  x=obj(x);
  const runs=nint(x.runs),balls=nint(x.balls),ov=overs(x.overs),ovBalls=ballsFromOvers(ov);
  return {name:upper(x.name),runs,balls,fours:nint(x.fours),sixes:nint(x.sixes),
   sr:numeric(x.sr)??(runs!==null&&balls!==null&&balls>0?runs/balls*100:balls===0?0:null),
   status:upper(x.status),striker:x.striker===true, captain:x.captain===true,wicketkeeper:x.wicketkeeper===true,
   overs:ov,maidens:nint(x.maidens),wickets:nint(x.wickets),
   economy:numeric(x.economy)??(runs!==null&&ovBalls>0?runs*6/ovBalls:null),
   dismissal:str(x.dismissal,70)};
 }
 function team(x){x=obj(x);return {name:upper(x.name),short:upper(x.short).slice(0,12),players:Array.isArray(x.players)?x.players.slice(0,11).map(player):[]}}
 function normalize(snapshot) {
  const s=obj(snapshot);
  if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot)) throw new TypeError('setState requires a normalized match object');
  const innings=nint(s.innings)===1?1:nint(s.innings)===2?2:null;
  const battingTeam=team(s.battingTeam), bowlingTeam=team(s.bowlingTeam);
  const teamA=team(s.teamA),teamB=team(s.teamB),runs=nint(s.runs),wickets=nint(s.wickets);
  const ov=overs(s.overs),balls=ballsFromOvers(ov),scheduled=nint(s.totalOvers),target=nint(s.target);
  const remaining=nint(s.ballsRemaining)??(balls!==null&&scheduled!==null?Math.max(0,scheduled*6-balls):null);
  const crr=numeric(s.crr)??(runs!==null&&balls>0?runs*6/balls:null);
  const projected=nint(s.projected)??(innings===1&&crr!==null&&scheduled!==null?Math.round(crr*scheduled):null);
  const need=nint(s.need)??(innings===2&&runs!==null&&target!==null?Math.max(0,target-runs):null);
  return {matchId:str(s.matchId,100),matchTitle:upper(s.matchTitle),innings,battingTeam,bowlingTeam,teamA,teamB,
    runs,wickets,overs:ov,totalOvers:scheduled,target,need,ballsRemaining:remaining,crr,projected,extras:nint(s.extras),
    activeBatters:Array.isArray(s.activeBatters)?s.activeBatters.slice(0,2).map(player):[],
    bowler:player(s.bowler),thisOver:Array.isArray(s.thisOver)?s.thisOver.slice(-30).map(v=>v&&typeof v==='object'?upper(v.label).slice(0,5):upper(v).slice(0,5)):[],
    battingScorecard:Array.isArray(s.battingScorecard)?s.battingScorecard.slice(0,20).map(player):[],
    bowlingScorecard:Array.isArray(s.bowlingScorecard)?s.bowlingScorecard.slice(0,20).map(player):[],
    fallOfWickets:Array.isArray(s.fallOfWickets)?s.fallOfWickets.slice(0,20).map(v=>({score:str(v?.score,24),name:upper(v?.name),overs:overs(v?.overs)})):[]};
 }
 let themeId=THEMES.includes(q.get('theme'))?q.get('theme'):THEMES[0];
 let active=null, art=null, pending=0, state=null, lastDataSignature='',visible=true,dirty=true,raf=0,lastFrame=0,destroyed=false,loading=true;
 let side={left:null,right:null},big=null,scoreFlash=0;
 let showAnim={from:0,to:1,start:now(),duration:550},stripProgress=0;
 let promo={active:false,start:0,hold:3000,enter:560,exit:560},auto={enabled:true,intervalMs:150000,holdMs:3000,firstDelayMs:120000},nextPromo=Infinity;
 let pollTimer=null,pollController=null,pollGeneration=0,demoTimers=[];
 function signal(type,detail){window.dispatchEvent(new CustomEvent('sixcast:'+type,{detail}));}
 function loadImage(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Cannot load '+src));i.src=src;});}
 async function setTheme(id){
  if(!THEMES.includes(id))throw new Error('Unknown theme: '+id);
  const token=++pending,theme=manifest.themes[id];loading=true;
  const imgs=await Promise.all([...theme.stripFrames,...Object.values(theme.cards)].map(x=>loadImage(x.image)));
  await Promise.all(Object.keys(manifest.fonts).map(f=>document.fonts.load('24px "'+f+'"')));
  if(token!==pending||destroyed)return false;
  const cards={};Object.keys(theme.cards).forEach((k,i)=>cards[k]=imgs[theme.stripFrames.length+i]);
  active=theme;art={strips:imgs.slice(0,theme.stripFrames.length),cards};themeId=id;loading=false;dirty=true;
  signal('theme',{theme:id});return true;
 }
 function setState(s){
  const next=normalize(s),sig=JSON.stringify(next);
  if(sig===lastDataSignature)return false;
  const initial=!state,scoreChange=state&&(state.runs!==next.runs||state.wickets!==next.wickets||state.overs!==next.overs);
  state=next;lastDataSignature=sig;dirty=true;
  if(initial){showAnim={from:0,to:visible?1:0,start:now(),duration:550};nextPromo=auto.enabled?now()+auto.firstDelayMs:Infinity;}
  if(scoreChange)scoreFlash=now();
  signal('state',{matchId:state.matchId,runs:state.runs,wickets:state.wickets,overs:state.overs});return true;
 }
 function setVisible(flag){flag=Boolean(flag);if(flag===visible)return;visible=flag;showAnim={from:stripProgress,to:flag?1:0,start:now(),duration:450};dirty=true;}
 function setPromo(options={}){
  const o=obj(options);
  if('enabled' in o)auto.enabled=Boolean(o.enabled);
  if(numeric(o.intervalMs)!==null)auto.intervalMs=clamp(Number(o.intervalMs),5000,3600000);
  if(numeric(o.holdMs)!==null)auto.holdMs=clamp(Number(o.holdMs),500,15000);
  if(numeric(o.firstDelayMs)!==null)auto.firstDelayMs=clamp(Number(o.firstDelayMs),0,3600000);
  nextPromo=auto.enabled&&state?now()+auto.firstDelayMs:Infinity;
  if(!auto.enabled)promo.active=false;
  dirty=true;
 }
 function promote(holdMs=auto.holdMs){if(!state)return false;promo={active:true,start:now(),hold:clamp(numeric(holdMs)??auto.holdMs,500,15000),enter:560,exit:560};nextPromo=now()+auto.intervalMs;dirty=true;return true;}
 function pageCount(s){return s?Math.max(1,Math.ceil(s.battingScorecard.length/4),Math.ceil(s.bowlingScorecard.length/4),Math.ceil(s.fallOfWickets.length/2)):1}
 function showCard(type,payload=null,durationMs=null){
  if(!TYPES.has(type))throw new Error('Unknown card: '+type);
  const isSide=type==='new-batsman'||type==='batsman-out'||type==='new-bowler'||type==='bowler-return';
  const duration=clamp(numeric(durationMs)??(type==='team-scorecard'?Math.max(8000,pageCount(state)*4300):isSide?5000:6500),1000,90000);
  const time=now(); const c={type,start:time,end:time+duration,enter:400,exit:350,payload:payload?player(payload):null};
  if(isSide){side[type==='new-batsman'||type==='batsman-out'?'left':'right']=c;}else big=c;
  dirty=true;return true;
 }
 function hideCard(type){const t=now();for(const slot of ['left','right'])if(side[slot]&&(!type||side[slot].type===type))side[slot].end=Math.min(side[slot].end,t+side[slot].exit);if(big&&(!type||big.type===type))big.end=Math.min(big.end,t+big.exit);dirty=true;}
 function clear(){state=null;lastDataSignature='';side={left:null,right:null};big=null;promo.active=false;nextPromo=Infinity;stripProgress=0;ctx.clearRect(0,0,WIDTH,HEIGHT);dirty=true;}
 function formatPerson(p){
  p=p||{};
  return {...p,name:display(p.name),runs:display(p.runs),balls:display(p.balls),ballsCaption:p.balls==null?DASH:'('+p.balls+')',
    fours:display(p.fours),sixes:display(p.sixes),sr:dec(p.sr),overs:display(p.overs),
    oversCaption:p.overs?'('+p.overs+')':DASH,maidens:display(p.maidens),wickets:display(p.wickets),economy:dec(p.economy),
    figures:p.wickets==null||p.runs==null?DASH:p.wickets+'-'+p.runs,status:display(p.status)};
 }
 const fmtTeam=t=>({name:display(t?.name),short:display(t?.short||t?.name?.split(' ').map(w=>w[0]).join('').slice(0,4)),players:(t?.players||[]).map(p=>({...formatPerson(p),captain:p.captain,wicketkeeper:p.wicketkeeper}))});
 function derived(s,page=0){
  if(!s)return {};
  const battingTeam=fmtTeam(s.battingTeam),bowlingTeam=fmtTeam(s.bowlingTeam),teamA=fmtTeam(s.teamA.name?s.teamA:s.battingTeam),teamB=fmtTeam(s.teamB.name?s.teamB:s.bowlingTeam);
  const score=s.runs==null||s.wickets==null?DASH:s.runs+'/'+s.wickets;
  const first=s.innings===1,chase={label:first?'PROJECTED':s.innings===2?'NEED':'',value:first?display(s.projected):s.innings===2?display(s.need):DASH,
   bottom:first?(s.totalOvers!==null?'IN '+s.totalOvers+' OVERS':''):s.innings===2?(s.ballsRemaining!==null?'OFF '+s.ballsRemaining+' BALLS':''):''};
  const inning=s.innings===1?'FIRST INNINGS':s.innings===2?'SECOND INNINGS':'';
  const fullMatch=teamA.name+'  vs  '+teamB.name;
  const matchLine=fullMatch+(inning?'  •  '+inning:'');
  return {battingTeam,bowlingTeam,teamA,teamB,score,oversCaption:s.overs?s.overs+' OV':DASH,
   vsTeam:s.bowlingTeam.name?'vs '+s.bowlingTeam.name:DASH,activeBatters:s.activeBatters.map(formatPerson),bowler:formatPerson(s.bowler),crr:dec(s.crr),chase,
   cardOvers:s.overs?(s.totalOvers!==null?s.overs+' / '+s.totalOvers+' OVERS':s.overs+' OVERS'):DASH,
   matchLine,matchLineXI:fullMatch+'  •  MATCH LINE-UPS',matchTitle:s.matchTitle||((s.totalOvers!==null?s.totalOvers+' OVERS':'CRICKET MATCH')),
   inningsCaption:first?'BATTING  •  FIRST INNINGS':s.target!==null?'BATTING  •  TARGET '+s.target:'BATTING',
   ballsRemaining:display(s.ballsRemaining),pageBatters:s.battingScorecard.slice(page*4,page*4+4).map(formatPerson),
   pageBowlers:s.bowlingScorecard.slice(page*4,page*4+4).map(formatPerson),
   pageFow:s.fallOfWickets.slice(page*2,page*2+2).map(f=>({score:display(f.score),name:display(f.name),oversCaption:f.overs?f.overs+' OV':DASH})),
   extras:display(s.extras),totalCaption:score+'  •  '+(s.overs?s.overs+' OVERS':DASH),
   scorecardFooter:first?'PROJECTED '+display(s.projected)+'  •  CURRENT RUN RATE '+dec(s.crr):s.innings===2?battingTeam.name+' NEED '+display(s.need)+' RUNS FROM '+display(s.ballsRemaining)+' BALLS':battingTeam.name,
   scorecardRightFooter:(s.target!==null&&s.innings===2?'CHASE TARGET '+s.target+'  •  ':'')+'CRR '+dec(s.crr)+(pageCount(s)>1?'  •  PAGE '+(page+1)+'/'+pageCount(s):'')
  };
 }
 function getPath(v,path){for(const k of path.split('.')){if(v==null)return undefined;v=v[k];}return v;}
 function textField(f,value){
  // Empty rows remain empty instead of displaying invented players or phantom zeros.
  if(value===null||value===undefined||value==='')return;
  let s=String(value);let size=f.size, max=f.maxWidth;
  const fontName='"'+f.font+'", "Arial", sans-serif';
  ctx.font=size+'px '+fontName;
  const minimum=Math.max(12,Math.min(16,Math.floor(f.size*.58)));
  while(ctx.measureText(s).width>max&&size>minimum){size--;ctx.font=size+'px '+fontName;}
  if(ctx.measureText(s).width>max){while(s.length>1&&ctx.measureText(s+'…').width>max)s=s.slice(0,-1);s+='…';}
  ctx.textAlign=f.anchor==='mm'?'center':f.anchor==='rm'?'right':'left';ctx.textBaseline='middle';
  if(f.shadow){ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillText(s,f.x+1,f.y+2);}
  ctx.fillStyle=f.color;ctx.fillText(s,f.x,f.y);
 }
 function fields(layout,v){layout.fields.forEach(f=>textField(f,getPath(v,f.key)));}
 function polygon(points){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();}
 function arrow(x,y){polygon([[x,y-8],[x+10,y],[x,y+8]]);ctx.fillStyle=active.accent;ctx.fill();}
 function chipPath(c){
  const x=c.x,y=c.y,w=c.width,h=c.height;
  if(c.shape==='race')polygon([[x+5,y],[x+w,y],[x+w-5,y+h],[x,y+h]]);
  else if(c.shape==='cut')polygon([[x+5,y],[x+w-5,y],[x+w,y+5],[x+w,y+h-5],[x+w-5,y+h],[x+5,y+h],[x,y+h-5],[x,y+5]]);
  else{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(w,h)/2);else ctx.rect(x,y,w,h);}
 }
 function drawStrip(layout,img,v,p,flash){
  ctx.save();ctx.globalAlpha=stripProgress;ctx.translate(0,(1-stripProgress)*125);ctx.drawImage(img,layout.x,layout.y);
  fields(layout,v);
  layout.strikerArrows.forEach((a,i)=>{if(state.activeBatters[i]?.striker)arrow(a.x,a.y);});
  const chips=state.thisOver.slice(-6),overflow=Math.max(0,state.thisOver.length-6);
  layout.chips.forEach((c,i)=>{
   const val=chips[i]||'–',isLast=i===chips.length-1;
   if(isLast){chipPath(c);ctx.fillStyle=active.accent;ctx.fill();}
   textField({x:c.x+c.width/2,y:c.y+c.height/2+1,size:Math.min(25,Math.max(17,Math.floor(c.width*.74))),font:'SC Barlow',anchor:'mm',color:isLast?active.darkText:'#fff',maxWidth:c.width-5,shadow:false},val);
  });
  if(overflow>0&&layout.boxes.balls){const b=layout.boxes.balls;textField({x:b[2]-12,y:b[1]+25,size:14,font:'SC Inter Medium',anchor:'rm',color:active.dim,maxWidth:45,shadow:false},'+'+overflow);}
  if(flash>0){const b=layout.boxes.score;ctx.strokeStyle=active.accent;ctx.globalAlpha*=flash*.75;ctx.lineWidth=3;ctx.strokeRect(b[0]+5,b[1]+5,b[2]-b[0]-10,b[3]-b[1]-10);}
  ctx.restore();
 }
 function anim(c,t){if(!c||t>=c.end)return 0;if(t<c.start+c.enter)return ease((t-c.start)/c.enter);if(t>c.end-c.exit)return 1-smooth((t-(c.end-c.exit))/c.exit);return 1;}
 function isMoving(c,t){return !!c&&(t<c.start+c.enter||t>c.end-c.exit)&&t<c.end;}
 function drawCard(c,t,v){
  const a=anim(c,t);if(a<=0)return;
  const layout=active.cards[c.type],image=art.cards[c.type];
  ctx.save();ctx.globalAlpha=a;
  if(layout.side==='left')ctx.translate(-490*(1-a),0);
  else if(layout.side==='right')ctx.translate(490*(1-a),0);
  else ctx.translate(0,50*(1-a));
  ctx.drawImage(image,layout.x,layout.y);
  if(layout.side){
   let p=c.payload;
   if(!p)p=layout.side==='left'?state?.activeBatters[0]:state?.bowler;
   fields(layout,{card:p&&p.name?formatPerson(p):{}});
  }else if(c.type==='team-scorecard'){
   const pages=pageCount(state),page=Math.floor(Math.max(0,t-c.start-400)/4200)%pages,d=derived(state,page);
   fields(layout,d);layout.strikerRows.forEach((r,i)=>{if(state?.battingScorecard[page*4+i]?.striker)arrow(r.x,r.y);});
  }else if(c.type==='playing-xi'){
   fields(layout,v);layout.roles.forEach(r=>{
    const p=getPath(v,r.team+'.players.'+r.index);if(!p||(!p.captain&&!p.wicketkeeper))return;
    const role=p.captain&&p.wicketkeeper?'C/WK':p.captain?'C':'WK';ctx.fillStyle=active.accent;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(r.x,r.y,r.w,r.h,10);else ctx.rect(r.x,r.y,r.w,r.h);ctx.fill();
    textField({x:r.x+r.w/2,y:r.y+r.h/2,size:22,font:'SC Barlow',anchor:'mm',color:active.darkText,maxWidth:r.w-8},role);
   });
  }else fields(layout,v);
  ctx.restore();
 }
 let lastPageSignature='';
 function frame(t){
  if(destroyed)return;
  raf=requestAnimationFrame(frame);
  if(t-lastFrame<1000/FPS-2)return;
  lastFrame=t;
  if(!active||!art)return;
  if(state&&auto.enabled&&t>=nextPromo&&!promo.active&&!big&&visible)promote();
  let p=0;
  if(promo.active){const x=t-promo.start;if(x<promo.enter)p=ease(x/promo.enter);else if(x<promo.enter+promo.hold)p=1;else if(x<promo.enter+promo.hold+promo.exit)p=1-smooth((x-promo.enter-promo.hold)/promo.exit);else{promo.active=false;dirty=true;}}
  const q0=smooth((t-showAnim.start)/showAnim.duration);const newProgress=showAnim.from+(showAnim.to-showAnim.from)*q0;
  const showMoving=Math.abs(newProgress-stripProgress)>.0001;stripProgress=newProgress;
  for(const s of ['left','right'])if(side[s]&&t>=side[s].end){side[s]=null;dirty=true;}
  if(big&&t>=big.end){big=null;dirty=true;}
  const pageSig=big?.type==='team-scorecard'?String(Math.floor((t-big.start)/4200)):'';
  if(pageSig!==lastPageSignature){dirty=true;lastPageSignature=pageSig;}
  if(scoreFlash&&t-scoreFlash>=380){scoreFlash=0;dirty=true;}
  const flash=scoreFlash&&t-scoreFlash<380?Math.sin(Math.PI*(t-scoreFlash)/380):0;
  if(!dirty&&!promo.active&&!showMoving&&!flash&&!isMoving(side.left,t)&&!isMoving(side.right,t)&&!isMoving(big,t))return;
  dirty=false;ctx.clearRect(0,0,WIDTH,HEIGHT);if(!state)return;
  const v=derived(state),bigAlpha=anim(big,t);
  // Full-screen cards get exclusive space; no duplicate strip beneath.
  if(bigAlpha>0){drawCard(big,t,v);return;}
  if(stripProgress>.001){const n=clamp(Math.round(p*20),0,20);drawStrip(active.stripFrames[n],art.strips[n],v,p,flash);}
  if(visible){if(side.left)drawCard(side.left,t,v);if(side.right)drawCard(side.right,t,v);}
 }
 function stopPolling(){pollGeneration++;if(pollTimer!==null){clearTimeout(pollTimer);pollTimer=null;}if(pollController){pollController.abort();pollController=null;}}
 function connect(dataUrl,intervalMs=2500){
  const u=new URL(dataUrl,location.href);
  if(!/^https?:$/.test(u.protocol)||u.origin!==location.origin)throw new Error('Use an HTTP(S) same-origin normalized score endpoint');
  stopPolling();const gen=pollGeneration,wait=clamp(numeric(intervalMs)??2500,1000,60000);
  async function poll(){
   if(gen!==pollGeneration||destroyed)return;
   pollController=new AbortController();const timeout=setTimeout(()=>pollController?.abort(),10000);
   try{
    const response=await fetch(u,{credentials:'same-origin',cache:'no-store',signal:pollController.signal});
    if(!response.ok)throw new Error('Score HTTP '+response.status);
    const json=await response.json();if(gen===pollGeneration)setState(json);
   }catch(e){if(gen===pollGeneration)signal('dataerror',{message:String(e.message||e)});}
   finally{clearTimeout(timeout);if(gen===pollGeneration&&!destroyed){pollController=null;pollTimer=setTimeout(poll,wait);}}
  } poll();return true;
 }
 function stopDemo(){demoTimers.forEach(clearTimeout);demoTimers=[];}
 function demo(){
  stopDemo();stopPolling();setPromo({enabled:true,intervalMs:9000,holdMs:1800,firstDelayMs:2200});
  setState(JSON.parse(JSON.stringify(window.SIXCAST_DEMO_SECOND)));
  const schedule=(fn,delay)=>demoTimers.push(setTimeout(fn,delay));
  schedule(()=>showCard('new-batsman',state.activeBatters[0],2800),900);
  schedule(()=>showCard('new-bowler',state.bowler,2700),3900);
  schedule(()=>{const s=JSON.parse(JSON.stringify(window.SIXCAST_DEMO_SECOND));s.runs=88;s.overs='9.5';s.crr=null;s.need=70;s.ballsRemaining=61;s.activeBatters[1].runs=19;s.activeBatters[1].balls=14;s.activeBatters[1].sr=null;s.activeBatters[1].striker=false;s.activeBatters[0].striker=true;s.bowler.runs=20;s.bowler.overs='2.5';s.bowler.economy=null;s.thisOver.push('1');s.battingScorecard[0].striker=true;s.battingScorecard[1]={...s.battingScorecard[1],runs:19,balls:14,striker:false,sr:null};s.bowlingScorecard[0]={...s.bowler};setState(s);},6400);
  schedule(()=>showCard('team-scorecard',null,5500),12500);
  schedule(()=>showCard('playing-xi',null,5500),18700);
 }
 const api={version:'1.0.0',themes:THEMES.slice(),setTheme,setState,setVisible,showCard,hideCard,promote,setAutoPromo:setPromo,connect,stopPolling,clear,demo,stopDemo,getSnapshot:()=>state?JSON.parse(JSON.stringify(state)):null,getTheme:()=>themeId,canvas,destroy(){destroyed=true;++pending;stopPolling();stopDemo();cancelAnimationFrame(raf);window.removeEventListener('message',handleMessage);ctx.clearRect(0,0,WIDTH,HEIGHT);}};
 function handleMessage(e){
  // Browser integration is same-origin; local preview iframe explicitly uses its own parent.
  if(location.protocol==='file:'){if(e.source!==window.parent)return;}
  else if(e.origin!==location.origin)return;
  const x=obj(e.data);
  try{
   switch(x.type){
    case 'sixcast:state':setState(x.state);break;
    case 'sixcast:theme':setTheme(x.theme).catch(err=>signal('error',{message:err.message}));break;
    case 'sixcast:card':showCard(x.card,x.player,x.durationMs);break;
    case 'sixcast:hide-card':hideCard(x.card);break;
    case 'sixcast:promo':promote(x.holdMs);break;
    case 'sixcast:auto-promo':setPromo(x.options);break;
    case 'sixcast:visible':setVisible(x.visible);break;
    case 'sixcast:demo':demo();break;
    case 'sixcast:stop-demo':stopDemo();break;
    case 'sixcast:clear':clear();break;
   }
  }catch(err){signal('error',{message:String(err.message||err)});}
 }
 window.SixCastOverlay=api;window.addEventListener('message',handleMessage);raf=requestAnimationFrame(frame);
 api.ready=setTheme(themeId).then(()=>{
  if(q.get('demo')==='1')demo();
  else if(q.has('dataUrl'))connect(q.get('dataUrl'),q.get('pollMs'));
  signal('ready',{theme:themeId});return api;
 }).catch(err=>{signal('error',{message:err.message});console.error('SixCast overlay load:',err);throw err;});
})();
