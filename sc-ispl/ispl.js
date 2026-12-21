/* SixCast ISPL \u2022 OBS adapter. Same score snapshots and command channel as Motion25. */
'use strict';
window.SCISPL=(()=>{
const themes=[
 ["ISPL 01 Gold","#ffce5d","#12396d","#030f29","#fff2c1","Montserrat"],
 ["ISPL 02 Blue","#6cfcff","#0758e4","#061d5a","#e0f6ff","Inter"],
 ["ISPL 03 Red","#ff5940","#e11d2b","#141122","#fff1ed","Barlow Condensed"],
 ["ISPL 04 Green","#ddfa8a","#04735d","#002c28","#fff8df","Montserrat"],
 ["ISPL 05 Purple","#71fff3","#6c26d2","#18043e","#fae7ff","Oswald"]
];
let c,k=0,N,A,M,D,I,F,t=0,idx=0,pos=0,raf=0,run=false,last=0,end=12,seekMode=0;
const W="#ffffff",G="#ffcf44",B="#061329",pi=Math.PI,tau=pi*2,{sin,cos,min,max,abs}=Math;
const cap=x=>max(0,min(1,x)),smooth=x=>cap(x)**2*(3-2*cap(x)),E=(a,b)=>smooth((t-a)/(b-a));
function save(f){c.save();f();c.restore()}
function grad(x,y,u,v,...stops){let g=c.createLinearGradient(x,y,u,v);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
const h=(x,w,...s)=>grad(x,0,x+w,0,...s),v=(...s)=>grad(0,0,0,104,...s),foil=(x,w)=>h(x,w,"#b18535","#ffeaa2","#f3bc54","#fff2bc","#c48f39");
function paint(f,w){if(!f)c.clip();else if(w){c.strokeStyle=f;c.lineWidth=w;c.stroke()}else{c.fillStyle=f;c.fill()}}
function box(x,y,w,b,r,f,l){c.beginPath();c.roundRect(x,y,w,b,r);paint(f,l)}
function fill(x,y,w,b,f){c.fillStyle=f;c.fillRect(x,y,w,b)}
function path(q,f,l){c.beginPath();for(let i=0;i<q.length;i+=2)i?c.lineTo(q[i],q[i+1]):c.moveTo(q[i],q[i+1]);c.closePath();paint(f,l)}
function oval(x,y,w,b,f,l){c.beginPath();c.ellipse(x,y,w,b,0,0,tau);paint(f,l)}
function cut(x,y,w,b,f,l,s=1){
let q=min(w*.14,16*s,b*.23);
if(k===0||k===4)path([x+q,y,x+w-q,y,x+w,y+q,x+w,y+b-q,x+w-q,y+b,x+q,y+b,x,y+b-q,x,y+q],f,l);
else if(k===2)slash(x,y,w,b,min(37*s,w*.14),f,l);
else box(x,y,w,b,k===1?min(w,b)*.49:17*s,f,l)
}
function slash(x,y,w,b,n,f,l){path([x+n,y,x+w,y,x+w-n,y+b,x,y+b],f,l)}
function gl(x,y,w,b,col){save(()=>{c.translate(x,y);c.scale(w,b);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+"00");fill(-1,-1,2,2,g)})}
function tx(s,x,y,z,col,w){label(s,x,y,z,col,w,['M','I','R','M','O'][k])}
function bat(x,y,f){save(()=>{c.translate(x,y);c.rotate(.72);box(-4.7,-4,9.4,19,1.6,f);box(-1.8,-15,3.6,13,1,f)})}
function shimmer(x,top,b,alpha=.4){save(()=>{c.globalAlpha*=alpha;c.transform(1,0,-.53,1,x,top);fill(-100,0,200,b,h(-100,200,"#ffffff00","#ffffff83","#ffffff00"))})}
function wicket(){
 const a=E(3.81,4.08),b=E(5.91,6.21),q=t-3.81;
 if(b>=1||a<=0)return;
 save(()=>{
 c.beginPath();c.rect(1800*b,-2,1800*(a-b),110);c.clip();
 cut(0,0,1800,104,D);cut(0,0,1800,104);
 fill(0,0,1800,104,[v('#113672','#184c9b','#051834'),v('#134cc2','#0d8bea','#003184'),v('#f93023','#ee1631','#9b001c'),v('#09745c','#035735','#023329'),h(0,1800,'#891590','#3f22ad','#7d168f','#3418aa')][k]);
 for(let i=-1;i<8;i++){
 const x=i*270+q*112%270;
 if(k===0||k===4)for(let j=0;j<4;j++){let l=x+11*j;path([l,0,l+32,52,l,104,l+6,104,l+38,52,l+6,0],A+'50')}
 else if(k===2)slash(x,0,135,104,57,'#77042171');
 else oval(x,118,136,112,A+'39',13)
 }
 const pitch=[327,314,289,333,300][k];
 for(let i=0;i<11;i++){
 const x=i*pitch+145-q*(k===2?230:146);
 let rise=smooth((q-i*.037)/.22);
 if(x>-165&&x<1990)tx('WICKET',x,52+(1-rise)*100,k===2?82:k===4?72:65,k===3?I:W,pitch-41)
 }
 shimmer(-64+q*925,0,104,.49);cut(1,1,1798,102,A,2.6)
 });
 let show=E(3.89,4.18)-E(5.65,6.02);
 if(!show||manualOn)return;
 save(()=>{
  c.beginPath();c.rect(-60,-500,1920,494);c.clip();c.translate(147,170-360*show);
  save(()=>{cut(-139,-179,278,358,grad(-120,-182,112,128,D,M,D),0,2);cut(-139,-179,278,358,k===0?foil(-125,263):A,2.5,2);
   cut(-139,-179,278,358,undefined,0,2);for(let j=0;j<22;j++){
    let a=j*tau/22+q*.5;path([0,0,300*cos(a),300*sin(a),300*cos(a+.16),300*sin(a+.16)],'#e5f4ff13')
   }
   gl(0,-177,95,16,A);gl(0,0,154,183,M)
  });
  c.globalAlpha*=show;c.scale(.67+.33*show,.67+.33*show);
  for(let i=0;i<9;i++){let r=i*.78+q*(.64+i*.15);c.beginPath();c.arc(0,0,115+i*3.7,r,r+pi*.86);c.lineWidth=i===2?6:1.7;c.strokeStyle=i%2===0?A+'c5':I+'99';c.stroke()}
  for(let j=1;j<=148;j++){
   const r=97+(j*13.78%70)+22*sin(j+q*3.19),a=j*2.399+q*.26+sin(q*1.6+j)*.15,x=cos(a)*r,y=sin(a)*r*1.12,f=j%4?A:I,ang=j*1.021+q*(j%7-3),s=j%4===1?20:3+j%8,dx=cos(ang)*s,dy=sin(ang)*s;
   path([x+dx,y+dy,x-dx-dy*.48,y-dy+dx*.48,x-dx+dy*.5,y-dy-dx*.5],f+(j%2?'dd':'80'));
   if(j%23===0){gl(x,y,30,5,I);gl(x,y,7,10,W)}
  }
  const angle=tau*(E(4.02,4.76)+E(5.11,5.86)),z=cos(angle),si=sin(angle);
  gl(2,11,121,144,D+'d5');
  const points=[[-96,-101],[-50,-101],[-34,16],[-15,-101],[15,-101],[34,16],[50,-101],[96,-101],[60,101],[15,101],[0,-4],[-15,101],[-60,101]];
  function face(o,color){path(points.flatMap(([x,y])=>[x*z+o*si-y*(k===2?.16:0),y+si*x*.07]),color)}
  for(let i=-16;i<16;i+=1.3)face(i*(z<0?-1:1),grad(0,-102,0,98,I,A,D,A,I));
  face(z<0?-16:16,k===0?grad(0,-113,40,90,'#ffffe9','#ffb532','#fff0b3','#ffbf26'):grad(5,-107,15,102,I,W,W,I))
 })
}

const root=new URL('.',document.currentScript.src),old=window.SCMotion;
const colors=['gold','blue','red','green','purple'], names=colors.map((n,i)=>'ispl-0'+(i+1)+'-'+n);
const ids=Object.fromEntries(names.map(n=>['obs-'+n,n])),has=n=>names.includes(n);
const files={I:'Inter_700Bold',B:'BarlowCondensed_700Bold',M:'Montserrat_700Bold',O:'Oswald-Bold',R:'BarlowCondensed_700Bold_Italic'};
let loading,fonts,live,installed=false,serial=0,manualOn=false;
const ok=x=>typeof x==='number'?Number.isFinite(x):typeof x==='string'&&x.trim()!==''&&!/^(null|undefined|NaN|Data Not Available)$/i.test(x);
const join=(...x)=>x.filter(ok).join(' '),upper=x=>ok(x)?String(x).trim().toUpperCase():'';
function art(id){
 if(!has(id))throw Error('Invalid ISPL theme');
 if(loading?.id===id)return loading.promise;
 const ix=names.indexOf(id),base=new URL(colors[ix]+'/',root);
 if(!fonts)fonts=Promise.all(Object.entries(files).map(async([f,n])=>{
  const face=new FontFace('ISPL'+f,'url('+new URL(n+'.ttf',root)+')');
  await face.load();document.fonts.add(face)
 })).catch(e=>{fonts=null;throw e});
 const data={ix,id};
 const promise=Promise.all([fonts,fetch(new URL('layout.tsv',base)).then(async r=>{
  if(!r.ok)throw Error('Missing ISPL layout');
  const lines=(await r.text()).trim().split(/\r?\n/);
  data.p=lines.shift().split('\t');data.slots=lines.map(s=>s.split('\t'))
 }),...['bar','player','mini','card','table','brand0','brand1','brand2'].map(async n=>{
  let im=new Image();im.src=new URL(n+'.png',base);await im.decode();data[n]=im
 })]).then(()=>data).catch(e=>{if(loading?.id===id)loading=null;throw e});
 loading={id,promise};return promise
}
function label(s,x,y,z,col,w,f='B',align='center'){
 if(!ok(s))return; s=String(s);x=+x;y=+y;z=+z;w=+w;
 save(()=>{
  c.font=z+'px ISPL'+f;c.textBaseline='alphabetic';c.textAlign=align;c.fillStyle=col;
  if(c.measureText(s).width>w*1.36&&s.length>6){
   z*=.87;c.font=z+'px ISPL'+f;
   if(c.measureText(s).width>w*1.4){
    const words=Array.from(s);let a=0,b=words.length;
    while(a<b){let m=(a+b+1)>>1;if(c.measureText(words.slice(0,m).join('')+'\u2026').width>w*1.35)b=m-1;else a=m}
    s=words.slice(0,a).join('')+'\u2026'
   }
  }
  const b=c.measureText('H');c.translate(x,y);c.scale(min(1,(w-2)/max(1,c.measureText(s).width)),1);
  c.fillText(s,0,(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2)
 })
}
function split(team){
 let a=upper(team).split(/\s+/);if(a.length<2)return ['',a[0]];
 let i=1,best=Infinity;for(let j=1;j<a.length;j++){let n=abs(a.slice(0,j).join(' ').length-a.slice(j).join(' ').length);if(n<=best){best=n;i=j}}
 return [a.slice(0,i).join(' '),a.slice(i).join(' ')]
}
function chase(d){return [2,4].includes(+d?.inn)&&d.target>0&&d.need>0&&d.remaining>0&&d.w<10&&!ok(d.result)}
function values(s,a){
 const v=SCApex.model(s);if(!v)return null;
 const d=SCData.build(old.matchRows(s));
 if(!chase(d)&&(v.l==="NEED"||v.m==="OFF"||v.m==="TGT"&&![2,4].includes(+d.inn))){
   v.l=ok(v.cr)?'CRR':'';v.r=v.cr;v.m='';v.n=''
 }
 if(chase(d)){v.l='NEED';v.r=d.need;v.m='OFF';v.n=d.remaining}
 ;[v.teamTop,v.teamBase]=split(v.team)
 if(![1,4].includes(a.ix))v.score=v.score.replace('/','-')
 v.over=ok(v.ov)?v.ov+(a.ix===0?' OVERS':' OV'):'';
 v.infoA=join(v.l,v.r);v.infoB=join(v.m,v.n);
 for(let j=0;j<2;j++)if(ok(v['c'+j]))v['c'+j]='('+v['c'+j]+')';
 return v
}
function deliveries(chips,x,y,w,r,round,edge,bg,fg,card=false){
 const total=max(chips.length,6+chips.filter(v=>/NB|WD/.test(v)).length),rows=Math.ceil(total/(card?14:12)),cols=Math.ceil(total/rows);
 r=min(r,w/(2.13*cols),(card?42:18)/rows);
 for(let j=0;j<total;j++){
  const value=chips[j]??'',cx=x+r+(w-2*r)*(j%cols)/(cols-1),cy=y+(Math.floor(j/cols)-(rows-1)/2)*2.12*r,hit=/W$/.test(value);
  const color=hit?'#dc1239':ok(value)?bg:edge+'9c',stroke=ok(value)?0:1.6;
  if(k===2&&!card)slash(cx-r,cy-r,2*r,2*r,r*.28,color,stroke);
  else box(cx-r,cy-r,2*r,2*r,min(r,round),color,stroke);
  label(value,cx,cy,r*1.4,hit?W:fg,1.83*r,'B')
 }
}
function fields(a,v,sm,r,ms){
 c.drawImage(sm?a.mini:a.bar,0,0);
 for(let [name,x,y,z,col,w,al,f,l] of a.slots){
  if(sm!==name.startsWith('sm_'))continue;
  let key=name.replace(/^sm_/,''),s=v[key];
  if(key==='chips'){deliveries(v.chips,+x,+y,+w,+z,+l,col,al,f);continue}
  if(key==='bat'){if(v.strike)bat(+x,+y,col);continue}
  if(key==='over'&&sm)s=ok(v.ov)?v.ov+' OV':'';
  if(!v.teamTop&&key==='teamBase')y=52;
  if(!sm&&key==='score'&&r.before&&ms-r.changed<340){
   let b=smooth((ms-r.changed)/340);
   save(()=>{c.beginPath();c.rect(x-w/2,y-z*.54,+w,z*1.08);c.clip();
    label(r.before,x,+y-z*1.13*b,z,col,w,f,al);label(s,x,+y+z*1.13*(1-b),z,col,w,f,al)})
  }else label(s,x,y,z,col,w,f,al)
 }
}
function choose(canvas,a,tm){k=a.ix;[N,A,M,D,I,F]=themes[k];c=canvas.getContext('2d');t=tm}
function newcomer(a,p){
 c.drawImage(a.player,0,0);
 label(upper(p.name),62,47,k===2?55:49,k===1||k===3?D:W,650,['M','I','R','M','O'][k],'left')
 label(p.line,63,116,32,k===2?I:A,1060,'B','left')
}
const norm=p=>upper(p?.name??p).replace(/\s*\((C|WK)\)/g,'').trim();
function nextLine(p,prof,career){
 const hand=upper(p.battingHand||p.battingStyle||p.batStyle||p.handedness);
 const style=/^(RHB|RIGHT[ -]HAND)/.test(hand)?'RIGHT-HAND BATTER':/^(LHB|LEFT[ -]HAND)/.test(hand)?'LEFT-HAND BATTER':'';
 if(prof?.title==='New Batter'&&prof.tag==='Career')
  return [style,'CAREER',prof.value,...prof.rows.map(([l,v])=>join(l,v))].filter(ok).join('    \u2022    ');
 const c=career&&typeof career==='object'?career:null;
 const stat=(label,...keys)=>{for(const key of keys)if(ok(c?.[key]))return join(label,c[key])};
 const rows=c?[stat('Matches','matches'),stat('Runs','runs'),stat('HS','highest','highestScore','hs'),
  stat('Avg','average','battingAverage','avg'),stat('SR','strikeRate','strike_rate','sr')].filter(ok):[];
 if(rows.length)return [style,'CAREER',...rows].filter(ok).join('    \u2022    ');
 return style||'NEW BATTER'
}
function learn(d,scope,raw){
 if(!d||!ok(d.battingTeam))return;
 if(raw)window.SCMotionProfiles?.update(raw,d,scope);
 const players=['striker','partner'].filter(n=>norm(d[n]));
 if(live?.next&&(!players.some(n=>norm(d[n])===norm(live.next))||ok(d.result))){live.next=null;live.dirty=true}
}
/* New batsman (auto queue ya manual button): extra card nahi - neeche wali
   patti side me compact scoreboard banegi aur paas me newcomer patti
   aayegi (draw() ka compact+newcomer layout). Career line profile se;
   data na ho to sirf NEW BATTER / batting style, kuch invent nahi. */
function newbat(row,career,d){
 if(!live||!ok(row?.name))return false;
 const slot=['striker','partner'].find(n=>d&&norm(d[n])===norm(row));
 const prof=slot?window.SCMotionProfiles?.profile(slot,d):null;
 live.next={name:row.name,line:nextLine(row,prof,career||row.career),at:performance.now()+120};
 live.dirty=true;return true
}
function draw(r,ms){
 const {cv,a,v}=r;choose(cv,a,(ms-r.start)/1000);
 c.clearRect(0,0,1920,1080);
 let age=r.next?(ms-r.next.at)/1000:-1;
 if(age>=3.7){r.next=null;age=-1}
 let compact=smooth(age/.49)-smooth((age-3.19)/.51),show=smooth((age-.32)/.39)-smooth((age-2.88)/.32);
 save(()=>{
  c.translate(60,925)
  let w=1800-1406*compact
  if(compact<1)save(()=>{c.beginPath();c.rect(0,0,w,104);c.clip();fields(a,v,false,r,ms);if(compact>0)gl(w-10,50,42,94,A+'ab')})
  if(compact>0)save(()=>{c.beginPath();c.rect(0,0,394*smooth((compact-.44)/.4),104);c.clip();fields(a,v,true,r,ms)})
  if(ms-r.w<2410){t=3.81+(ms-r.w)/1000;wicket()}
  let brandAge=ms-r.start+420,phase=Math.floor(brandAge/3900)%3,u=smooth(brandAge%3900/365)
  if(compact<1)save(()=>{c.translate(602,-46*(1-compact));c.beginPath();c.rect(0,0,596,46*(1-compact));c.clip();
   if(u<1)c.drawImage(a['brand'+((phase+2)%3)],0,-46*u);
   c.drawImage(a['brand'+phase],0,46*(1-u));shimmer(-190+(ms-r.start)%3900*.71,0,46,.32)})
  if(show>0)save(()=>{c.translate(490,-36);cut(595*(1-show),0,1190*show,140,undefined,0,show);newcomer(a,r.next);shimmer(-190+(age-.57)*1180,0,140,.42)})
 })
}
function loop(r,ms){
 if(r!==live)return;
 if(!r.allowed()){stop();return}
 r.frame=requestAnimationFrame(t=>loop(r,t))
 if(document.hidden||r.cv.style.visibility==='hidden')return;
 const busy=ms-r.w<2450||r.next||ms-r.changed<380||(ms-r.start+420)%3900<1680;
 if(!r.dirty&&!busy&&ms-r.last<200)return;
 if(!r.dirty&&ms-r.last<31)return;
 draw(r,ms);r.last=ms;r.dirty=false
}
function stop(){
 serial++;if(!live)return;
 cancelAnimationFrame(live.frame);live.cv.getContext('2d').clearRect(0,0,1920,1080);live=null
}
async function update(cv,id,s,allowed){
 const stamp=++serial,scope=[s.matchId??settings.matchId,s.innings,s.battingTeam].join('|');
 const reset=!live||live.a.id!==id||live.cv!==cv||live.scope!==scope;
 if(reset&&live){cancelAnimationFrame(live.frame);live=null;cv.getContext('2d').clearRect(0,0,1920,1080)}
 if(live)live.allowed=allowed;
 if(reset)cv.getContext('2d').clearRect(0,0,1920,1080);
 let a;
 try{a=await art(id)}catch(e){if(stamp===serial)stop();throw e}
 if(stamp!==serial||!allowed())return;
 const v=values(s,a);if(!v){stop();cv.getContext('2d').clearRect(0,0,1920,1080);return}
 const now=performance.now();
 if(!live)live={cv,a,start:now,scope,changed:now-500,last:-1000,w:-Infinity,allowed};
 const r=live;
 if(r.v&&r.v.score!==v.score){r.before=r.v.score;r.changed=now}
 r.v=v;r.dirty=true;
 if(reset)loop(r,now);else draw(r,now)
}
function event(id){
 if(!has(ids[id])||live?.a.id!==ids[id]||!live.allowed()||live.cv.style.opacity==='0'||live.cv.style.visibility==='hidden')return false;
 const now=performance.now();
 if(now-live.w<900)return true;
 live.w=now;live.dirty=true;if(live.next)live.next.at=now+2590;
 return true
}
function manual(on){manualOn=on;if(live){live.next=null;live.dirty=true}}
function table(a,d,type){
 const xi=type==='xi',data=xi?null:d.innings[type[1]];
 for(let side=0;side<2;side++)save(()=>{
  c.translate(120+side*846,230);c.drawImage(a.table,0,0);
  label(xi?'PLAYING XI':side?'BOWLING':'BATTING',60,33,33,W,218,'B','left');
  label(xi?side?d.teamB:d.teamA:side?data.versus:data.team,640,33,30,W,345,'B','right')
  const rows=(xi?side?d.xiB:d.xiA:side?data.bowling:data.batting).slice(0,11),pitch=375/max(8,rows.length)
  let cols=[66,393,470,543,615,714]
  if(!xi)(side?['Bowler','O','M','R','W','Econ']:['Batter','R','B','4s','6s','SR']).forEach((h,i)=>label(h,cols[i],89,26,a.p[5],84,'B',i?'center':'left'))
  rows.forEach((r,j)=>{
   let y=110+pitch*(j+.5);
   if(j%2===0)fill(58,y-pitch*.5,720,pitch,'#ffffff14')
   if(xi){label(j+1,104,y,28,a.p[5],48);label(r?.name||r,165,y,29,W,562,'I','left');return}
   const data=side?[r.name,r.overs,r.maidens,r.runs,r.wickets,r.economy??(r.balls>0?(6*r.runs/r.balls).toFixed(2):null)]:[r.name,r.runs,r.balls,r.fours,r.sixes,r.sr??(r.balls>0?(100*r.runs/r.balls).toFixed(1):null)]
   data.forEach((v,i)=>label(v,cols[i],y,min(32,pitch*.83),i===(side?4:1)?a.p[5]:W,!i?305:i===5?99:62,'B',i?'center':'left'))
  })
  label(xi?d.tournament:side?join(data.title,ok(data.extras)?' \u2022  Extras '+data.extras:null):join(data.score,' \u2022 ',data.overs,'Overs'),417,530,31,W,660)
 })
}
async function render(cv,id,kd,d,page=0){
 cv.width=1920;cv.height=1080;
 if(!SCData.valid(kd,d,page)||kd==='need'&&!chase(d))return cv;
 const a=await art(id);choose(cv,a,0)
 if(kd==='xi'||/^i[1-4]$/.test(kd)){table(a,d,kd);return cv}
 let [title,tag,n,v,rows=[],sign]=SCApex.content(kd,d,page)
 const p=SCMotionProfiles.profile(kd,d);
 if(p){title=p.title;tag=p.tag;n=p.name;v=p.value;rows=p.rows.map(([key,val])=>join(key,val))}
 if(kd==='ticker'){
  save(()=>{c.translate(60,925);cut(0,0,1800,104,h(0,1800,D,M,D));cut(1,1,1798,102,A,2);
    label(title,205,52,39,a.p[5],310);fill(390,21,2,62,a.p[5]);label(tag,1076,52,39,W,1290)})
  return cv
 }
 const personal=['striker','partner','bowler','last','recent','duck'].includes(kd),z=personal?.79:kd==='overnow'?1.29:1.21;
 const x=personal?['bowler','last'].includes(kd)?1858-864*z:62:960-432*z;
 save(()=>{
  c.translate(x,840-232*z);c.scale(z,z);c.drawImage(a.card,0,0);
  label(upper(title),62,32,32,W,306,'B','left');label(tag,640,32,29,W,257,'B','right')
  if(kd==='overnow'){
   deliveries(d.overnow.balls,64,110,525,31,20,I,a.p[5],D,true);label(v,802,110,36,W,193,'I','right')
  }else if(sign){
   label(n,221,110,35,W,316,'I');label(sign,432,110,32,a.p[5],64);label(v,641,110,35,W,316,'I')
  }else{
   label(n,68,110,43,W,ok(v)?473:728,'I','left');label(v,794,110,41,a.p[5],236,'I','right')
  }
  rows=rows.filter(ok);rows.forEach((s,j)=>{const w=730/rows.length;
   if(j)fill(67+j*w,175,1,41,'#ffffff69');label(s,67+(j+.5)*w,193,32,W,w-17)})
 })
 return cv
}
const pages=(id,k,d)=>k==='ticker'?6:k==='summary'?1+Object.keys(d.innings||{}).length:k==='preview'?2:1;
window.SCMotion={...old,ids:{...ids,...old.ids},
 install(){
  if(installed)return;old.install();Object.assign(SCData.ids,ids);
  const original=SCCards.render,prev=SCCards.pages;
  SCCards.render=(cv,key,...a)=>has(key)?render(cv,key,...a):original(cv,key,...a)
  SCCards.pages=(key,...a)=>has(key)?pages(key,...a):prev(key,...a)
  installed=true
 },
 update(cv,key,...a){if(has(key)){old.stop();return update(cv,key,...a)}stop();return old.update(cv,key,...a)},
 stop(){old.stop();stop()},
 render(cv,key,...a){return has(key)?render(cv,key,...a):old.render(cv,key,...a)},
 pages(key,...a){return has(key)?pages(key,...a):old.pages(key,...a)}
}
return {ids,has,manual,learn,event,chase,newbat}
})();
