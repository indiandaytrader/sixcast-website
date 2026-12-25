'use strict';
(function(root){
const extras={aqbreak:'Innings Break'} /* 25 Dec 2026: Points Table / ranking cards band - Bhanu bhai order */
const baseCols=[['#','rank',207,88],['PLAYER','name',293,454,'left'],['TEAM','team',789,286,'left'],['MAT','matches',1165,110]]
const columns={
 aqpoints:[['#','rank',207,84],['TEAM','team',293,489,'left'],['P','played',853,93],['W','won',970,85],['L','lost',1085,85],['T','tied',1195,85],['NR','noResult',1311,94],['PTS','points',1446,118,null,true],['NRR','nrr',1643,212]],
 aqbat:[...baseCols,['RUNS','runs',1312,138,null,true],['AVG','average',1480,146],['SR','strikeRate',1654,163]],
 aqbowl:[...baseCols,['WKTS','wickets',1312,138,null,true],['ECON','economy',1480,146],['BEST','best',1654,163]],
 aqfield:[...baseCols,['CATCHES','catches',1312,138],['RUN OUT','runOuts',1478,143],['STUMP','stumpings',1654,141]]
}
const present=v=>typeof v==='number'?Number.isFinite(v):typeof v==='string'&&!!v.trim()
const extra=k=>Object.prototype.hasOwnProperty.call(extras,k)
function isValid(k,d,i=0){
 if(!extra(k)||!Number.isInteger(i)||i<0)return false
 const a=d?.aqua?.[k]
 if(k==='aqbreak')return i===0&&[a?.team,a?.opponent,a?.score,a?.overs].every(present)&&[a.batters,a.bowlers].every(x=>x===undefined||Array.isArray(x))
 return Array.isArray(a)&&a.length>i*8&&a.every(r=>present(r?.[k==='aqpoints'?'team':'name'])&&(k==='aqfield'?[r.catches,r.runOuts,r.stumpings].some(present):present(r[{aqpoints:'points',aqbat:'runs',aqbowl:'wickets'}[k]])))
}
function pageCount(k,d){return !isValid(k,d)?0:k==='aqbreak'?1:Math.ceil(d.aqua[k].length/8)}

function build(canvas,m,resources){
 m=1;
const c=canvas.getContext('2d'),W=1920,H=1080,pi=Math.PI,tw=pi*2
const {logo,emblem}=resources
let V,t,P,rate,over,need,off,progress,previous,pulseAge
const save=()=>c.save(),restore=()=>c.restore(),cl=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-cl(x))**4,S=x=>cl(x)**2*(3-2*cl(x)),w='#ffffff',ink='#061729',yellow='#ffdf70'
function G(x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(i/(colors.length-1),v));return g}
const v=(y,Y,...a)=>G(0,y,0,Y,a),h=(x,X,...a)=>G(x,0,X,0,a),gold=(x=60,X=1860)=>h(x,X,'#ae6c1a','#ffeb94','#fffde1','#d99526','#fff1ad','#ffdc69','#ac6618','#fff4bd'),silver=v=>v
function path(z,f,s,b=1){let d=typeof z==='string'?new Path2D(z):z;if(f){c.fillStyle=f;c.fill(d)}if(s){c.lineWidth=b;c.strokeStyle=s;c.stroke(d)}return d}
function poly(a,...style){let d=new Path2D();for(let i=0;i<a.length;i+=2)i?d.lineTo(a[i],a[i+1]):d.moveTo(...a.slice(0,2));d.closePath();return path(d,...style)}
function rect(x,y,a,b,f,r=0,s,q){let d=new Path2D();if(d.roundRect)d.roundRect(x,y,a,b,r);else{r=Math.min(r,a/2,b/2);d.moveTo(x+r,y);d.arcTo(x+a,y,x+a,y+b,r);d.arcTo(x+a,y+b,x,y+b,r);d.arcTo(x,y+b,x,y,r);d.arcTo(x,y,x+a,y,r);d.closePath()}return path(d,f,s,q)}
function circ(x,y,r,...a){let d=new Path2D();d.arc(x,y,r,0,tw);return path(d,...a)}
function line(x,y,X,Y,col,l=1){let q=new Path2D();q.moveTo(x,y);q.lineTo(X,Y);path(q,null,col,l)}
function txt(str,x,y,size,color=w,font='B',align='center',max=750,slant=0){
 if(str==null||str==='')return
 save();c.font='bold '+size+'px '+font+'Face';str=String(str)
 if(str.length>6&&c.measureText(str).width>max*1.55){
 const letters=Array.from(str)
 while(letters.length>1&&c.measureText(letters.join('')+'…').width>max*1.45)letters.pop()
 str=letters.join('')+'…'
 }
 let a=c.measureText('H');c.translate(x,y);c.transform(1,0,-slant,1,0,0);c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(''+str,0,a.actualBoundingBoxAscent/2,max);restore()
}
function shine(d,x,y,width=90,str=.24){save();c.clip(d);c.globalAlpha*=str;let g=G(x,y,x+width,y+width*.35,['#ffffff00','#ffffff4a','#fff','#ffffff00']);rect(x-160,y-210,width+320,420,g);restore()}
function cut(d,fn){save();c.clip(d);fn();restore()}
function logoAt(x,y,width){let ht=width*logo.height/logo.width;c.drawImage(logo,x-width/2,y-ht/2,width,ht)}
function glow(x,y,r,col,alpha=1){save();c.globalAlpha*=alpha;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');circ(x,y,r,g);restore()}
function star(x,y,r,color){let a=[];for(let i=0;i<10;i++){let ang=i*pi/5-pi/2,R=i%2?r*.47:r;a.push(x+R*Math.cos(ang),y+R*Math.sin(ang))}poly(a,color)}
function light(x,y,col){save();c.translate(x,y);c.scale(5,.25);glow(0,0,19,col,.85);restore();glow(x,y,8,w,.85)}
function band(x,y,X,Y,col){line(x,y,X,Y,col,1.5)}
function crest(x,y,r,fg,sec,flip=0){
 save();c.translate(x,y);c.scale(r/50,r/50)
 if(!flip){
 path('M-37 -20 Q0 -13 37 -20 L32 12 Q27 32 0 45 Q-28 31 -32 12 Z',sec,fg,3)
 poly([-36,-44,-18,-31,0,-48,18,-31,36,-44,30,-26,-30,-26],fg)
 path('M-25 -9 L24 -9 L17 0 L11 0 L11 11 Q11 20 -5 30 L-21 15 L-14 8 L-5 16 L-1 12 L-1 0 L-19 0 Z',fg)
 }else{
 path('M-45 -32 L-10 -19 Q10 -42 33 -21 L48 -5 Q29 -9 20 1 Q4 20 -6 42 L-10 19 L-31 24 L-19 7 L-40 1 L-23 -4 Z',fg)
 path('M-16 -14 L19 -15 L26 -9 L8 -8 L2 -2 Z M-28 0 L2 3 L-11 8 Z',sec)
 }
 restore()
}
function texture(d,x,y,ww,hh,color,step=10){cut(d,()=>{for(let i=x-hh;i<x+ww;i+=step)line(i,y+hh,i+hh*.64,y,color,1.4)})}
function roll(x,y,sz,col,wide,font='M',slant=0){
 let r=progress,z=sz*.99;cut(rect(x-wide/2-5,y-z*.49,wide+10,z,null),()=>{
  if(m===2||m===4){save();c.translate(x,y);c.scale(1,Math.max(.03,Math.abs(1-2*r)));txt(r<.5?previous:V.score,0,0,sz,col,font,'center',wide,slant);restore()}
  else if(m===3){txt(previous,x-wide*r*1.12,y,sz,col,font,'center',wide,slant);txt(V.score,x+wide*(1-r)*1.12,y,sz,col,font,'center',wide,slant)}
  else{txt(previous,x,y-z*r,sz,col,font,'center',wide,slant);txt(V.score,x,y+z*(1-r),sz,col,font,'center',wide,slant)}
 })
}
function rows(x,X,y,fg,accent,sub,angle=0){
 let pulse=Math.sin(pi*cl(pulseAge/.87));if(V.strike&&V.b0)star(x+10,y-22,10+3*pulse,accent)
 txt(V.b0,x+31,y-22,36,fg,'B','left',X-x-170,angle)
 txt(V.b1,x+31,y+22,36,fg,'B','left',X-x-170,angle)
 txt(V.r0,X-65,y-22,40+5*pulse,accent,'B','right',60,angle);txt(V.r1,X-65,y+22,40,fg,'B','right',60,angle)
 txt(par(V.c0),X,y-22,30,sub,'B','right',60);txt(par(V.c1),X,y+22,30,sub,'B','right',60)
}
function balls(x,y,step,r,highlight,back,fg,style=1){
 let a=V.chips,n=Math.max(6,a.length);step*=5/(n-1);r=Math.min(r,step*.46)
 for(let i=0;i<n;i++){let X=x+i*step;let k=i===a.length-1?Math.sin(pi*cl(pulseAge/.59)):0;let rr=r+k*2;let wicket=/W$/.test(a[i]||''),fill=wicket?'#dc1644':/^[46]$/.test(a[i]||'')?highlight:a[i]?back:null;let border=a[i]?null:fg+'69'
 if(style===1)circ(X,y,rr,fill,border,1.6);else if(style===2)poly([X-rr+5,y-rr,X+rr+5,y-rr,X+rr-5,y+rr,X-rr-5,y+rr],fill,border,1.3);else rect(X-rr,y-rr,rr*2,rr*2,fill,6,border,1.5)
 if(a[i])txt(a[i],X,y,Math.min(27,rr*1.56),wicket?w:fill===highlight?(fg===w?ink:w):fg,'I','center',rr*1.7);else circ(X,y,2.5,fg+'99')
 }}
function bowl(x,X,fg,accent,sub,sty=1){let y=0;
 txt(V.bowler,x,y-23,34,fg,'B','left',127,sty===2?.12:0);txt(V.fig,X-71,y-23,33,accent,'B','right',80);txt(par(V.bo),X,y-23,27,sub,'B','right',61)
 balls(x+18,y+21,(X-x-36)/5,17,accent,fg===w?'#ffffff2c':'#12234819',fg,sty)
}
function chase(x,fg,hi){let y=0;
 if(!V.chase){
 txt(V.info,x,y-25,22,fg,'I','center',144);txt(V.value,x,y+17,43,hi,'B','center',135);return
 }
 txt('NEED',x,y-25,23,fg,'I');txt(need,x-40,y+17,43,hi,'B','center',54);txt('OFF',x,y+20,19,fg);txt(off,x+42,y+17,43,hi,'B','center',54)
}
function brand(x,y,width){
 if(P<.04)return
 save();let q=S((P-.4)/.6);c.globalAlpha*=q
 c.translate(x,y+12*(1-q));let scale=.94+.06*q
 c.scale(scale,scale)
 let ht=width*emblem.height/emblem.width;c.drawImage(emblem,-width/2,-ht/2,width,ht);restore()
}
const par=x=>x==null||x===''?'':'('+x+')'
const steel=(a,b)=>h(a,b,'#869db9','#f6ffff','#c1d8f5','#faffff','#637c9b','#b6dfff','#ffffff')
const bronze=(a,b)=>h(a,b,'#af582f','#ffd1a7','#fee4c8','#cb6b3a','#f9bf8b','#fff2e1','#af5f38')
function sc(x,y,dx,dy,fn){save();c.translate(x,y);c.scale(dx,dy);fn();restore()}
function alpha(k,fn){if(k<.001)return;save();c.globalAlpha*=cl(k);fn();restore()}
function sl(x,X,y,Y,d,fill,st,l){return poly([x+d,y,X+d,y,X-d,Y,x-d,Y],fill,st,l)}
function hair(x,y=-41,Y=41,color=w){line(x,y,x,Y,v(y,Y,color+'00',color+'99',color+'00'),1.5)}
function surface(d){cut(d,()=>{rect(0,-78,1920,71,v(-69,0,'#ffffff0c','#ffffff1c','#ffffff03'));shine(d,-310+((t*.25)%1)*2600,5,133,.14)})}
function bar(d,fill,rim,wid=3){if(typeof d==='string')d=new Path2D(d);save();c.translate(0,5);path(d,'#000000aa','#000000aa',3);restore();return path(d,fill,rim,wid)}
function spark(x,y,color){light(x,y,color);glow(x,y,18,color,.47)}
function arrow(x,y,col,dir=1,n=3){for(let j=0;j<n;j++){let l=x-dir*j*14;alpha(.29+.70*(.5+.5*Math.sin(t*5+j*1.1)),()=>poly([l,y-23,l+dir*13,y,l,y+23,l-7*dir,y+23,l+dir*5,y,l-7*dir,y-23],col))}}
function normal(fn){alpha(1-S(P*3.6),fn)}
function metric(x,lbl,val,fg,ac,slant=0){if(val==='')return;txt(lbl,x,-23,22,fg,'I');txt(val,x,17,37,ac,'M','center',124,slant)}
function shimmer(x,X,y,col){spark(x+(X-x)*((t*.27)%1),y,col)}
const palettes=[null,['#021633','#0766a1','#67f7ff','#f0fdff'],['#1d092c','#a8054f','#fff088','#fce4ff'],['#30041b','#a70b2a','#ffe494','#fff7e6']]
const [base,mid,accent,frost]=palettes[m],shine2=['','#0078c3','#fb4767','#ba1236'][m]
let rateTag,tgtTag,ovTag
// Client logo uses the top square of the original supplied graphic in a pearl inset.
const navy='#061835',cyan='#34ecff',shineGold='#ffdf90',champ='#fdebc6',rose='#e71168',plum='#260525'
function promo(x,k){
 const q=P
 if(!(q>0))return
 save();c.translate(x,-54+65*(1-q))
 c.globalAlpha*=cl(q*1.7)
 let rim=k===1?steel(-218,218):k===2?h(-240,240,'#ff207e','#ffd76b','#ff577e'):gold(-225,225)
 let bg=k===1?v(-64,0,'#114279','#081f42','#041125'):k===2?h(-208,209,'#930249','#d60359','#99125e','#540c42'):v(-62,0,'#731340','#3a0e35','#230825')
 let mask=k===1?'M-208 3 L-195 -38 Q-186 -64 -161 -64 H161 Q185 -64 195 -38 L208 3Z':k===2?'M-225 2 L-202 -61 H216 L193 2Z':'M-218 2 L-194 -48 L-170 -64 H170 L194 -48 L218 2Z'
 let d=path(mask,bg,rim,3)
 cut(d,()=>{
 texture(d,-220,-64,450,64,'#ffffff09',8)
 rect(-230,-64,460,4,rim)
 let col=k===3?shineGold:k===2?'#ffe176':cyan
 txt('VISIT',-131,-31,24,col,'I','center',73,.04)
 line(-86,-47,-86,-15,col,1.8)
 txt('www.jillatop.com',47,-33,34,w,'I','center',256,k===2?.08:0)
 shine(d,-348+((t-1.36)%3.3)*280,-33,81,.23)
 })
 light(-157+(t*.5%1)*310,-62,w)
 restore()
}
function team(x,flip,col,sec,fg,shift=0){
 crest(x+(flip?51:-51),0,34,col,sec,flip)
 let pos=x+(flip?-29:29)
 txt(flip?V.opp:V.team,pos,-14,40,fg,'M','center',104,.09)
 txt(flip?tgtTag:rateTag,pos,26,21,col,'I','center',123)
}
function blue(){
 const rim=steel(60,1856),ice='#bcfaff',dk='#062556'
 promo(416,1)
 let make=bar('M116 -55 H1807 C1885 -55 1885 55 1807 55 H116 C42 55 42 -55 116 -55Z',v(-55,56,'#124369','#0b2450','#040f2c'),rim,3.5)
 cut(make,()=>{
  rect(0,-52,1900,3,cyan)
  rect(0,50,1900,3,cyan)
  for(const f of [0,1])sc(f?1920:0,0,f?-1:1,1,()=>{
   path('M170 -55 H634 Q551 -1 634 55 H170Z',v(-54,54,'#ffffff','#e9fbff','#d2ecff','#9bb9dd'),steel(220,632),2)
   let core=path('M631 -55 H936 V55 H631 Q552 -1 631 -55Z',h(583,803,'#067ae2','#0056b5','#042e78'),cyan,2)
   texture(core,580,-55,324,111,'#caf5ff11',10)
   for(let j=1;j<5;j++)path('M'+(630+10*j)+' -55 q-80 55 0 110',null,'#c1fbff4a',1.4)
  })
  path('M1610 -55 Q1670 -2 1610 55 H1880 V-55Z',v(-55,55,'#07214a','#041022'),rim,3)
  for(let j=0;j<4;j++)path('M'+(1612+j*6)+' -55 q61 55 0 110',null,'#28dbfc5a',1.2)
  path('M30 -53 H214 Q271 0 214 53 H30Z',v(-53,54,'#d5f5ff','#ffffff','#f5fbff','#c4e6f6'),steel(75,235),2)
  for(let j=0;j<3;j++)path('M'+(211+j*6)+' -54 q55 54 0 108',null,['#023885','#16cbea','#0c79a4'][j],2.2)
  path('M86 -52 Q29 0 86 52 H112 Q55 0 112 -52Z',h(48,104,'#0d64c0','#09a8e5','#73eeff'))
 })
 rows(264,558,0,dk,'#0069c9','#395578');bowl(1350,1612,dk,'#0069c9','#395578')
 team(707,0,ice,dk,w);txt(V.opp,1209,-17,38,w,'M','center',132,.06);txt(V.chase?'NEED '+V.r+' OFF '+V.n:[V.info,V.value].filter(v=>v!=null&&v!=='').join(' '),1208,23,23,ice,'I','center',157)
 surface(make)
 save();c.translate(960,0);c.scale(.833,1);c.translate(-960,0);let panel=bar('M771 -30 Q768 -71 813 -71 H1107 Q1152 -71 1149 -30 L1128 25 Q1113 69 1073 69 H847 Q807 69 792 25Z',v(-70,65,'#1063a2','#012852','#000e2a'),rim,4)
 cut(panel,()=>{
 path('M812 18 H1108 L1081 69 H839Z',v(19,69,'#caffff','#4fe5ff','#20a9e7'))
 for(let i=0;i<5;i++)for(let k of [-1,1])sc(960,0,k,1,()=>line(161-i*5,-57,137-i*5,9,'#7edaff8a',2))
 })
 roll(960,-24,71,w,236,'M',.112);txt(ovTag,960,42,30,dk,'I','center',174,.045)
 shine(panel,615+(t*.37%1)*720,0,88,.23);shimmer(831,1088,-70,cyan)
 restore();badge(163,0,79,1);mainLogo(1747,0,98)
}
function strip(view,time,promo=0,old,age=5){
 V=view;t=time;P=promo;rate=V.cr;rateTag=rate?'CRR '+rate:'';over=V.ov;ovTag=over==null?'':over+' OV';need=V.r;off=V.n;tgtTag=''
 pulseAge=age;progress=S(age/.46);previous=old??V.score
 c.clearRect(0,0,1920,1080);save();c.translate(0,946)
 let z=ease((t+.065)/.74)
 c.globalAlpha=z;c.translate(0,163*(1-z));blue();restore()
}
function plate(x,y,width,height,edge=22,logoLane=0){
 let grad=h(x,x+width,mid,base,base,mid),br=m===3?gold(x,x+width):m===2?'#fe754b':'#c4efff'
 let d=m===2?poly([x+edge,y,x+width,y,x+width-edge,y+height,x,y+height],grad,br,2.5):m===3?poly([x+15,y,x+width-15,y,x+width,y+15,x+width,y+height-15,x+width-15,y+height,x+15,y+height,x,y+height-15,x,y+15],grad,br,3):rect(x,y,width,height,grad,Math.min(43,height/3),br,3)
 cut(d,()=>{
  let hh=height>400?95:height*.40
  rect(x+logoLane,y,width-logoLane,hh,h(x,x+width,shine2,mid,m===3?'#d51140':base))
  rect(x+logoLane,y+hh,width-logoLane,2,accent)
  rect(x+logoLane,y+height-5,width-logoLane,5,accent)
  for(let j=0;j<3;j++){let a=x+width-52-j*10;poly([a,y+11,a+6,y+11,a-5,y+hh-11,a-11,y+hh-11],accent+'a0')}
 })
 return d
}
function infoCard(data){
 let [title,tag,n,v,rows=[],sign]=data
 const key=data.kind,logoLane=191,isRight=['bowler','last','newbowl','retbowl'].includes(key)
 const side=isRight||['striker','partner','out','recent','newbat','duck'].includes(key)
 let x=side?(isRight?1248:82):415,y=side?711:647,Wd=side?590:1090,Ht=side?142:196
 if(key==='ticker'){x=72;y=925;Wd=1776;Ht=105}
 if(key==='ticker'){
  plate(x,y,Wd,Ht,22,logoLane)
  mainLogo(x+102,y+47,62);txt(title,x+210,y+56,39,accent,'B','left',305);txt(tag,x+540,y+56,37,w,'I','left',1190);return
 }
 plate(x,y,Wd,Ht,22,logoLane);mainLogo(x+99,y+Ht/2,90);hair(x+191,y+15,y+177,accent);let l=x+224,r=x+Wd-48,span=r-l
 txt(String(title||'').toUpperCase(),l,y+Ht*.20,side?26:34,accent,'I','left',span*.58)
 txt(tag,r-57,y+Ht*.20,side?22:28,frost,'I','right',span*.34)
 rows=(rows||[]).filter(z=>z!=null&&z!=='')
 const Y=y+Ht*(rows.length?.60:.69)
 if(sign){
  txt(n,l+span*.215,Y,43,w,'M','center',span*.41)
  txt(sign,l+span*.5,Y,35,accent,'M','center',70)
  txt(v,l+span*.785,Y,43,w,'M','center',span*.41)
 }else{
  txt(n,l,Y,side?35:44,w,'B','left',v!=null&&v!==''?span*.64:span)
  txt(v,r,Y,side?32:43,accent,'I','right',span*.34)
 }
 if(rows.length){
  let unit=span/rows.length
  rows.forEach((z,j)=>{
   if(j)line(l+j*unit,y+Ht*.749,l+j*unit,y+Ht*.92,frost+'64',1.2)
   txt(z,l+unit*(j+.5),y+Ht*.83,side?23:30,frost,'B','center',unit-10)
  })
 }
}
const norm=s=>String(s??'').trim().toUpperCase().replace(/\s*\((C|WK)\)/g,'')
const ov=b=>b==null?'':Math.floor(b/6)+'.'+b%6
const ratio=(a,b,k)=>a!=null&&+b>0?(k*a/b).toFixed(2):''
const rightKeys=['bowler','newbowl','retbowl','last'],leftKeys=['newbat','out','duck','recent','striker','partner']
function sideCard(kind,d,row){
 const right=rightKeys.includes(kind),u=d[kind]||(kind==='duck'?d.out:null)||{}
 const title={bowler:'BOWLING',newbowl:'NEW BOWLER',retbowl:'BOWLER RETURN',last:'LAST BOWLER',newbat:'NEW BATTER',out:'BATTER OUT',duck:'DUCK',recent:'LAST WICKET',striker:'ON STRIKE',partner:'NON-STRIKER'}[kind]
 let keys=right?['OV','M','R','W','ECON']:['R','B','4s','6s','SR']
 let vals=right?[u.overs??ov(u.balls),u.maidens,u.runs,u.wickets,u.economy??ratio(u.runs,u.balls,6)]:[u.runs,u.balls,u.fours,u.sixes,u.sr??ratio(u.runs,u.balls,100)]
 const cr=u.career
 if(cr&&['newbat','newbowl'].includes(kind)&&cr.matches!=null){
  let pairs=(right?[['MAT',cr.matches],['WKTS',cr.wickets],['BEST',cr.best],['AVG',cr.bowlAverage],['ECON',cr.economy]]:[['MAT',cr.matches],['RUNS',cr.runs],['HS',cr.highest],['AVG',cr.average],['SR',cr.strikeRate]]).filter(q=>q[1]!=null&&q[1]!=='')
  if(pairs.length>1){keys=pairs.map(q=>q[0]);vals=pairs.map(q=>q[1])}
 }
 save();c.translate(right?1238:78,788)
 let edge=m===3?gold(0,604):m===2?h(0,604,'#ff3169','#ffd699','#ff3682'):steel(0,604),fill=h(0,604,base,mid,base)
 let border=m===2?sl(19,585,-114,0,18,fill,edge,2):m===3?poly([22,-114,582,-114,604,-92,604,-22,582,0,22,0,0,-22,0,-92],fill,edge,2):rect(0,-114,604,114,fill,29,edge,2.3)
 cut(border,()=>{
  rect(right?0:158,-114,446,48,'#ffffff0f');rect(right?0:158,-67,446,1,accent+'a0')
  save();if(right){c.translate(604,0);c.scale(-1,1)}
  const panel=h(0,158,base,m===3?'#1b0718':m===2?'#1d082b':'#061833',base)
  if(m===1)path('M0 -115 H125 Q170 -53 125 0 H0Z',panel,edge,2)
  else if(m===2)sl(-40,150,-115,1,right?-17:17,panel,edge,2)
  else path('M0 -115 H129 L152 -57 129 0 H0Z',panel,edge,2)
  restore()
  let offset=right?0:143
  mark(m===2?(right?524:88):(right?528:76),-66,94)
  nameplate(m===2?(right?510:77):(right?528:76),-27,98)
  rect(right?0:158,-3,446,3,edge)
  save();c.translate(offset,-.5);c.scale(.895,1)
  txt(norm(u.name||row?.[2]),51,-90,35,w,'B','left',229,.08)
  txt(title,464,-89,20,accent,'I','right',170)
  for(let i=0;i<keys.length;i++){
   const x=keys.length===5?[76,159,238,321,421][i]:47+422*(i+.5)/keys.length
   if(i)hair(keys.length===5?[0,117,199,281,363][i]:47+422*i/keys.length,-64,-6,accent)
   txt(keys[i],x,-50,17,frost,'I','center',78)
   txt(vals[i]??'–',x,-23,29,accent,'I','center',i===4?86:76)
  }
 restore()
 });restore()
}
function table(kind,d){
 const xi=kind==='xi',n=+kind.slice(1),a=xi?{}:d.innings?.[n]
 if(!a)return
 const active=!xi&&n===Number(d.inn)
 const L=xi?d.xiA:a.batting||[],R=xi?d.xiB:a.bowling||[]
 const teamL=xi?d.teamA:a.team,teamR=xi?d.teamB:a.versus||[d.teamA,d.teamB].find(s=>s&&s!==teamL)
 const dark=base,ry=m===3?'#ffd993':accent,body=['','#072349','#280d41','#2b1520'][m]
 const hot=['','#0052ab','#98104e','#910630'][m]
 const paper=['','#f7fdff','#fff9ff','#fff9ed'][m]
 const shade=['','#cde6fb','#ecd0ed','#f4e2c4'][m]
 const bevel=(x,X)=>m===3?h(x,X,'#965626','#ffedb0','#fffbdb','#e49427','#ffde95','#ffbc46','#fff2bc','#ad591a'):m===5?bronze(x,X):h(x,X,accent,w,accent,frost,w,accent)
 const runs=Number(String(a.score||'').split('/')[0]),parts=String(a.overs??'').split('.'),used=a.overs!=null?+parts[0]*6+(+parts[1]||0):0
 const crr=used>0&&Number.isFinite(runs)?ratio(runs,used,6):a.crr
 const tgt=[2,4].includes(n)?a.target??(active?d.target:null):null
 const needNow=active&&tgt>runs&&d.remaining>0&&!d.result&&d.w<10
 const fall=a.falls||[]
 const rim=bevel(106,1814)
 const D=new Path2D('M155 108 H1765 L1815 158 V914 L1770 960 H150 L105 914 V158Z')
 save();c.shadowBlur=30;c.shadowColor='#130211b3';c.shadowOffsetY=14;path(D,dark,dark,6);restore()
 cut(D,()=>{
 rect(105,108,1710,852,dark)
 for(let f of [1,-1])sc(f===1?0:1920,0,f,1,()=>{
  path('M106 112 H754 L819 263 H106Z',m===3?h(106,780,'#300418','#720220','#ba1236','#750322','#450411'):h(106,780,base,mid,shine2,mid,base))
  glow(468,127,260,shine2,.28)
  for(let i=0;i<21;i++)path('M'+(442+i*17)+' 110 l127 160',null,'#ffdbc711',2.4)
  path('M101 111 H320 Q356 207 276 262 H105Z',v(116,263,mid,base,base),bevel(125,335),3)
  for(let i of [1,2,3])path('M'+(320+i*11)+' 111 Q'+(356+i*11)+' 207 '+(276+i*11)+' 262',null,'#ffda8d55',1.6)
  for(let i=0;i<5;i++)path('M'+(89+i*8)+' 118 L'+(144+i*8)+' 266',null,'#ffda8d36',2)
  for(let i=0;i<3;i++)path('M'+(676+i*16)+' 156 l28 31 -28 31',null,ry+['30','60','88'][i],6)
 })
 rect(110,113,1700,4,rim);rect(110,257,1700,5,rim)
 crest(237,187,60,ry,dark);crest(1685,188,64,ry,dark,1)
 for(let f of [0,1]){
  const x=f?1548:372,al=f?'right':'left'
  txt(xi?'PLAYING XI':f?'BOWLING':'BATTING',x,151,26,ry,'I',al,230)
  txt(norm(f?teamR:teamL),x,206,63,w,'M',al,300,.065)
 }
 rect(110,262,1700,506,h(110,1810,shade,paper,paper,paper,shade))
 rect(110,262,1700,67,v(260,330,base,m===3?'#4c0a1d':mid,base))
 rect(110,327,1700,3,rim)
 const cols=[[164,505,596,682,764,876],[1010,1342,1441,1523,1606,1724]]
 for(let f of [0,1]){
  const heads=xi?['NO.','PLAYER']:f?['BOWLER','OV','M','R','W','ECON']:['BATTER','R','B','4s','6s','SR']
  heads.forEach((k,j)=>txt(k,xi?164+f*846+135*j:cols[f][j],297,29,ry,'I',xi||!j?'left':'center',j&&!xi?115:277))
 }
 const N=Math.max(6,L.length,R.length+(xi?0:1)),step=438/N
 const z=Math.min(40,step*.73)
 for(let i=0;i<N;i++){
  const y=330+i*step,cy=y+step/2
  if(i%2===1)rect(110,y,1700,step,hot+'12')
  line(110,y+step-1,1810,y+step-1,body+'35',1)
  if(xi){
   for(const f of [0,1]){
    const r=(f?R:L)[i];if(!r)continue
    txt(String(i+1).padStart(2,'0'),164+846*f,cy,z,hot,'B','left')
    txt(norm(r.name??r),299+846*f,cy,z,body,'I','left',611)
   }
   continue
  }
  for(const f of [0,1]){
   const b=(f?R:L)[i];if(!b)continue
   const starPlayer=active&&!!b.name&&norm(b.name)===norm(d.striker?.name)
   const current=active&&!!b.name&&norm(b.name)===norm(d.bowler?.name)
   const inPlay=f?current:b.notOut||b.status==='NOT_OUT'||starPlayer||(active&&b.name&&norm(b.name)===norm(d.partner?.name))
   if(inPlay){
    rect(f?1802:110,y,8,step,hot)
    rect(f?1480:110,y,320,step,f?h(1480,1810,hot+'00',hot+'15'):h(110,430,hot+'16',hot+'00'))
    if(!f&&starPlayer)star(141,cy,10,hot)
   }
   const vals=f?[norm(b.name),b.overs??ov(b.balls),b.maidens,b.runs,b.wickets,b.economy??ratio(b.runs,b.balls,6)]:
    [norm(b.name)+(inPlay?' *':''),b.runs,b.balls,b.fours,b.sixes,b.sr??ratio(b.runs,b.balls,100)]
   vals.forEach((a,j)=>{
    const emph=j===(f?4:1)
    txt(a==null||a===''?'–':a,cols[f][j],cy,z*(j===0?1.05:emph?1.12:.98),emph||(!j&&inPlay)?hot:body,'B',j?'center':'left',j?j===5?124:f?90:75:f?271:295)
   })
  }
  if(i===N-1){
   txt('EXTRAS',1010,cy,z*.83,dark,'I','left')
   txt(a.extraLine,1438,cy,z*.75,body,'I','center',330)
   txt(a.extras??'–',1724,cy,z*1.1,hot,'B','center',100)
  }
 }
 if(!xi)for(const x of [505,1606])rect(x-40,330,80,438,hot+'0b')
 rect(958,274,4,494,v(274,769,ry,hot+'77',hot+'66',ry))
 const bg=rect(109,768,1702,195,v(768,966,mid,base,'#110e18',base))
 cut(bg,()=>{
  rect(110,768,1700,67,v(768,835,m===3?'#700422':mid,m===3?'#59071d':base))
  rect(110,768,1700,3,rim);line(112,835,1808,835,rim,2)
  for(let f of [1,-1])sc(f===1?0:1920,0,f,1,()=>{
   path('M100 837 H700 L790 970 H100Z',h(107,757,base,m===3?'#760424':mid,m===3?'#94072b':shine2,base),bevel(100,771),3)
   for(let j=0;j<3;j++)path('M'+(661+j*12)+' 840 l85 122',null,ry+'55',2)
  })
 })
 if(xi){
  txt(d.tournament||d.stage||'PLAYING XI',960,801,32,ry,'I','center',1450)
  txt(d.ground,404,897,35,w,'I','center',470);txt([d.date,d.time].filter(Boolean).join('   '),1516,897,33,w,'I','center',460)
 }else{
  txt('FALL OF WICKETS',165,802,28,ry,'I','left',275)
  if(!fall.length)txt('–',610,801,34,w)
  const pitch=1290/Math.max(4,fall.length)
  fall.forEach((f,i)=>{
   const x=467+i*pitch
   line(x,782,x,821,ry+'72',2)
   const val=typeof f==='object'?(f?.score!=null?f.score+'/'+(f.wicketNo??i+1):'–'):String(f)
   if(fall.length<=6){
    txt(val,x+pitch*.4,801,36,w,'B','center',pitch*.54)
    txt(f?.over??f?.overs,x+pitch*.76,802,26,ry,'B','center',pitch*.30)
   }else{
    txt(val,x+pitch/2,789,28,w,'B','center',pitch-7)
    txt(f?.over??f?.overs,x+pitch/2,818,22,ry,'B')
   }
  })
  txt(tgt?'TARGET':'INNINGS',175,896,28,ry,'I','left',137)
  txt(tgt||n,357,894,53,w,'B','center',104)
  hair(425,859,930,ry);txt('CRR',458,896,27,ry,'I','left')
  txt(crr,599,895,47,w,'B','center',126)
  if(needNow){
   txt('NEED',1296,897,28,ry,'I','left')
   txt(tgt-runs,1431,894,57,w,'B','center',85)
   txt('OFF',1518,897,25,ry,'I')
   txt(d.remaining,1600,894,57,w,'B','center',86)
   txt('BALLS',1710,897,28,ry,'I')
  }else txt(active&&d.result?d.result:active&&n===1&&used>0&&d.aquaMax*6>used&&d.w<10?'PROJECTED   '+Math.round(runs*d.aquaMax*6/used):a.title||'INNINGS '+n,1517,897,34,w,'I','center',464)
 }
 mark(860,898,130);hair(946,854,943,shineGold);txt('THE STYLE',1040,883,26,w,'I','center',166);txt('A D D A',1040,917,31,shineGold,'M','center',166)
 })
 path(D,null,rim,7)
 path('M725 112 Q792 110 818 84 H1102 Q1128 110 1195 112 L1152 225 Q1145 245 1118 258 L1081 273 H839 L802 258 Q775 245 768 225Z',m===3?v(82,273,'#fff4b2','#b36a19','#fff1ad','#ffe6a7','#b9761e','#ffe592'):bevel(750,1150),dark,4)
 let face=path('M738 120 Q795 115 823 94 H1097 Q1125 115 1182 120 L1142 224 Q1134 240 1113 249 L1078 263 H842 L807 249 Q786 240 778 224Z',v(90,267,mid,base,base),bevel(762,1164),2)
 cut(face,()=>{
  glow(960,99,231,m===3?'#f23352':shine2,.47)
  for(let f of [1,-1])sc(960,0,f,1,()=>{for(let i=0;i<3;i++)path('M'+(171+i*11)+' 124 l-27 86',null,ry+'73',2.6)})
  path('M827 207 H1093 L1062 263 H858 Z',bevel(825,1095))
 })
 txt(xi?'XI':a.score,960,153,100,w,'M','center',286,.055)
 txt(xi?'PLAYING':a.overs+'  OVERS',960,234,32,dark,'I','center',210)
 light(940,85,ry);
}
function card(kind,d,row,page=0){
 t=2;P=0
 if(extra(kind)){specialBoard(kind,d,page);return}
 if(kind==='xi'||/^i[1-4]$/.test(kind))table(kind,d)
 else if(rightKeys.includes(kind)||leftKeys.includes(kind))sideCard(kind,d,row)
 else if(row){row.kind=kind;infoCard(row)}
}
function mark(x,y,width,delay=0){
 const f=ease((t-delay)/.64)
 if(f<.001)return
 save();c.translate(x,y)
 c.globalAlpha*=f
 c.translate(0,6*(1-f));c.imageSmoothingQuality='high'
 const ht=width*emblem.height/emblem.width
 c.drawImage(emblem,-width/2,-ht/2,width,ht)
 restore()
}
function nameplate(x,y,span,delay=.1){
 const q=ease((t-delay)/.47)
 if(q<.001)return
 save();c.globalAlpha*=q
 txt('THE STYLE ADDA',x,y,span*.115,'#fff5de','I','center',span)
 restore()
}
function mainLogo(x,y,r,late=0){
 let p=late?.44:.08
 if(m===2){mark(x,y-9,106,p);nameplate(x-10,y+32,103,p+.12)}
 else{mark(x,y-10,115,p);nameplate(x,y+33,135,p+.12)}
}
function badge(x,y,r,k){
 save();c.imageSmoothingQuality='high'
 const f=ease((t-.08)/.55),ht=88,Wd=ht*logo.width/logo.height
 c.globalAlpha*=f
 c.drawImage(logo,x-Wd/2,y-ht/2+7*(1-f),Wd,ht)
 restore()
}
function specialBoard(key,data,page=0){
 const panelRect=(x,y,X,Y,color)=>rect(x,y,X-x,Y-y,color)
 const d=data.aqua
 if(!isValid(key,data,page))return
 const title=extras[key],br=key==='aqbreak',pts=key==='aqpoints'
 const sheet=d[key],a='#09294f',b='#0358ae',bright='#71f5ff'
 const outline=steel(122,1798)
 const p=path('M180 102H1740L1802 164V887L1743 949H177L118 887V164Z',v(100,950,'#075899','#03143c','#010f28'),outline,5)
 cut(p,()=>{
  panelRect(117,103,1804,259,h(116,1804,'#02132f','#064483','#0067b1','#042c64','#010c21'))
  glow(805,90,519,'#32bdfd',.4)
  for(let i=0;i<81;i++)line(115+i*23,102,201+i*23,264,'#91e5ff13',2)
  path('M1230 100 H1810V260H1332Z',h(1220,1802,'#042248','#010b1b'),outline,3)
  for(let u=0;u<5;u++)line(1195+u*9,100,1296+u*9,259,'#6deaff77',1.8)
  mark(1440,182,151)
  hair(1532,127,237,shineGold)
  txt('THE STYLE',1636,162,30,w,'I','center',166)
  txt('A D D A',1636,201,35,shineGold,'M','center',163)
  panelRect(115,254,1803,260,outline)
  txt(norm(d.tournament||data.tournament||'CRICKET'),210,143,27,bright,'I','left',942)
  txt(title.toUpperCase(),205,205,76,w,'M','left',974,.075)
  panelRect(118,260,1802,842,v(259,842,'#e9faff','#faffff','#cae3fa'))
  if(br){
   const {team,opponent,score,overs,target,batters=[],bowlers=[]}=sheet
   panelRect(119,260,1800,442,h(120,1800,'#001835','#003978','#004e91','#003978','#001835'))
   for(let f of [0,1]){
    let x=f?1437:489
    txt(f?'TO BAT':'BATTED',x,311,25,bright,'I')
    txt(norm(f?opponent:team),x,374,58,w,'M','center',580,.045)
   }
   path('M698 259H1222L1157 429H763Z',v(260,434,'#006dbe','#002151','#011734'),outline,3)
   txt(score,960,324,85,w,'M','center',339,.06)
   txt(String(overs)+'  OVERS',960,390,30,bright,'I','center',292)
   for(let f of [0,1]){
    let x=f?960:120,arr=f?bowlers:batters
    panelRect(x,442,x+840,501,h(x,x+840,'#0b396e','#065891'))
    txt(f?'BOWLING':'BATTING',x+67,472,31,w,'I','left')
    txt(f?'W–R   (OV)':'R   (B)',x+766,472,27,bright,'I','right')
    for(let i=0;i<3;i++){
     const y=553+i*104,r=arr[i]
     if(i%2===1)panelRect(x,y-52,x+840,y+52,'#2473ae14')
     if(!r)continue
     txt(norm(r.name),x+68,y,43,a,'B','left',442)
     const val=f?[r.wickets,r.runs].every(present)?r.wickets+'–'+r.runs:'–':present(r.runs)?r.runs+(r.notOut?'*':''):'–'
     const count=f?r.overs:r.balls
     txt(val+(present(count)?'  ('+count+')':''),x+766,y,41,b,'B','right',234)
    }
   }
   line(960,443,960,838,'#90b7dd',2)
   txt(present(target)?'TARGET   '+target:'INNINGS COMPLETE',960,892,52,w,'M','center',1030,.05)
  }else{
   const cols=columns[key],offset=page*8,rows=sheet.slice(offset,offset+8)
   panelRect(118,260,1800,330,h(120,1800,'#041431','#02336a','#041431'))
   for(let [label,field,x,width,l] of cols)txt(label,x,297,26,bright,'I',l||'center',width)
   for(let i=0;i<8;i++){
    const y=361+i*63
    if(i%2)panelRect(118,y-31,1803,y+32,'#1b68a410')
    const r=rows[i]
    if(!r)continue
    let top=(r.rank??offset+i+1)==1
    if(top){
     panelRect(118,y-31,1803,y+32,h(118,1803,'#034882','#0964ad','#023c7a'))
     panelRect(118,y-31,144,y+32,shineGold)
    }
    for(let [label,field,x,width,l,hot] of cols){
     let val=field==='rank'?(r.rank??offset+i+1):r[field]
     if(!present(val))val='–'
     if(typeof val==='string')val=val.toUpperCase()
     if(hot)panelRect(x-width*.55,y-31,x+width*.55,y+32,top?'#001b453e':'#2088ee15')
     txt(val,x,y,hot?43:l?38:35,top?(hot||field==='rank'?shineGold:w):hot?b:a,l||field==='team'?'B':'I',l||'center',width)
    }
   }
   txt(norm(d.group||d.stage||data.stage||'TOURNAMENT'),217,892,34,w,'I','left',1084)
   txt('PAGE   '+(page+1)+'  /  '+Math.ceil(sheet.length/8),1692,892,31,bright,'I','right',326)
  }
  panelRect(119,837,1801,842,outline);panelRect(119,936,1801,947,h(119,1801,'#004b91',bright,'#004b91'))
 })
 path(p,null,outline,5);light(530,103,bright);light(1459,840,bright)
}

return {strip,card}
}
function normalize(raw,v){
 if(!v)return null
 const short=x=>{let a=String(x||'').trim().toUpperCase().split(/\s+/);return a.length>1&&a.join(' ').length>5?a.map(s=>s[0]).join('').slice(0,5):a.join(' ').slice(0,5)}
 const chips=(v.chips||[]).map(a=>String(a?.label??a?.value??a?.runs??a??'').toUpperCase()).filter(Boolean)
 const legal=chips.filter(a=>!/(NB|WD|WIDE|NO BALL)/.test(a)).length
 const opp=raw.bowlingTeam||String(v.opp||'').replace(/^v\s+/i,'')||[raw.teamA,raw.teamB].find(z=>z&&z!==raw.battingTeam)
 let chase=[2,4].includes(+raw.innings)&&v.l==='NEED'&&v.r>0&&v.n>0
 const proj=v.m==='PROJ'&&v.n!=null
 return {...v,team:short(v.team),opp:short(opp),chips:chips.slice(-10),legal:Math.min(6,legal),
   aux:v.extra==='TARGET'&&[2,4].includes(+raw.innings)?'TARGET '+v.target:raw.innings?'INNINGS '+raw.innings:'',
   cr:v.cr!=null&&v.cr!==''?String(v.cr):'',chase,
   info:proj?'PROJECTED':v.cr!=null&&v.cr!==''?'CRR':'',value:proj?v.n:v.cr}
}
function promoAt(age){
 if(age<120)return 0
 const u=(age-120)%150
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 return smooth(u/.52)*(1-smooth((u-3.52)/.52))
}
root.SCAquaArt={build,normalize,promoAt,extra,extras,pageCount,isValid}
})(globalThis)
