'use strict';
(function(root){
function build(canvas,m,resources){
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
const palettes=[null,['#30041b','#a70b2a','#ffe494','#fff7e6'],['#0e1319','#254541','#cbff2b','#f3fff9'],['#021b39','#056ebd','#63fffb','#effaff'],['#1a0631','#702296','#ff9c6a','#fff2f9'],['#131218','#513036','#ffc49b','#fff0dd']]
const [base,mid,accent,frost]=palettes[m],shine2=['','#ba1236','#31624b','#008ad4','#ba1e80','#8c4d36'][m]
let rateTag,tgtTag,ovTag
function garnet(){
 let dark='#30091b',g='#ffdf88',rim=gold(65,1855)
 let s=bar('M62 -52 H1858 Q1843 16 1811 45 Q1804 53 1788 53 H132 Q115 53 107 44 Q78 8 62 -52Z',v(-53,54,'#b91d3f','#760326','#47071c','#250813'),rim,4)
 cut(s,()=>{
  for(let k of [0,1])sc(k?1920:0,0,k?-1:1,1,()=>{
   path('M-5 -58 H300 L248 59 H-5Z',v(-52,54,'#4b0924','#27031b','#14051a'))
   path('M262 -53 Q299 2 228 54 H613 L652 -53Z',v(-52,52,'#fffaed','#fffaf0','#f9e9cc','#e1c195'),gold(210,660),3)
   path('M606 -54 H905 V54 H570 Q651 0 606 -54Z',h(580,796,'#710321','#bf113c','#780425','#56091c'),gold(580,766),3)
   for(let j=1;j<=5;j++)path('M'+(606+j*9)+' -54 q25 54 -56 108',null,'#ffb69d50',1.4)
   for(let j=0;j<7;j++)path('M'+(100-j*9)+' -56 q14 62 56 113',null,'#edbd655e',3)
   path('M249 -53 Q286 2 215 54',null,'#fcd57d',3)
  })
  rect(65,47,1790,5,rim);rect(65,-51,1790,3,rim)
 })
 logoAt(183,0,132);rows(304,572,0,dark,'#b00536','#563540');bowl(1340,1619,dark,'#b00536','#633344')
 chase(1738,w,g)
 for(let i=0;i<2;i++){
 let x=i?1209+10*P:711-10*P
 crest(x+(i?51:-51),-18,23,g,dark,i)
 txt(i?V.opp:V.team,x+(i?-22:22),-17,38,w,'M','center',93,.07)
 txt(i?V.aux:rateTag,x,23,22,'#fff2cc','I','center',132)
 }
 surface(s);shimmer(133,1760,-51,g)
 sc(960,0,1,1,()=>{
 let d;sc(0,0,1+.119*P,1,()=>{
 d=bar('M-163 -43 Q-133 -46 -99 -68 Q-94 -71 -84 -71 H84 Q94 -71 99 -68 Q133 -46 163 -43 L135 22 Q119 59 87 62 Q0 74 -87 62 Q-119 59 -135 22Z',v(-71,69,'#fff6c2','#f1b855','#fff5ae','#995017','#ffca60','#fffaac'),dark,3)
 path('M-151 -37 Q-120 -44 -90 -62 H90 Q120 -44 151 -37 L126 22 Q109 56 83 55 Q0 65 -83 55 Q-109 56 -126 22Z',v(-63,62,'#bd2146','#8c062c','#570720','#340718'),gold(-150,150),2)
 for(let f of [1,-1])sc(0,0,f,1,()=>{for(let j=0;j<3;j++)path('M'+(118+j*7)+' -31 l-18 42',null,'#ffde906b',2)})
 normal(()=>path('M-95 16 H95 L76 49 Q0 58 -76 49Z',gold(-94,94)))
 })
 normal(()=>{roll(0,-20,62,w,199,'M',.05);txt(ovTag,0,33,28,dark,'I','center',146)})
 brand(0,0,235);shine(d,-250+(t*.51%1)*510,0,75,.25);light(0,-69,'#fff4ce')
 })
}
function volt(){
 let ac='#ceff30',navy='#10171a',fog='#c5ced4',mint='#21f0bf'
 let base=bar('M101 -54 H1863 L1822 54 H60Z',v(-53,54,'#252f31','#10171d','#080f17'),steel(60,1860),2)
 cut(base,()=>{
 texture(base,55,-55,1850,110,'#ffffff08',6)
 sl(89,353,-55,56,21,h(80,348,'#374146','#1d282e','#10171a'))
 rect(91,-54,239,5,ac);rect(80,49,237,4,mint)
 for(let j=0;j<5;j++)sl(123+j*8,126+j*8,-54,54,21,'#ceff303d')
 sl(616,1009,-54,54,20,v(-54,55,'#ffffff','#f2f7f7','#ccd8dd'))
 sl(1018,1348,-55,55,21,h(1016,1348,'#16252d','#172125','#232832'),mint,2)
 for(let x of [1363,1517,1673])sl(x,x+2,-54,54,20,'#d6fbff4f')
 for(let j=0;j<3;j++)sl(1840-j*7,1844-j*7,-54,54,21,ac)
 })
 for(let i=0;i<3;i++)sl(54+i*10,60+i*10,-54,54,21,i===0?mint:ac)
 crest(183,0,43,ac,navy)
 txt(V.team,277,-16,43,w,'M','center',99,.16);txt(V.opp?'v '+V.opp:'',263,24,27,fog,'I','center',101,.15)
 let plate=sl(345,614,-63,63,24,v(-63,66,'#efff92','#d3ff38','#a6eb05'),w,2.5)
 cut(plate,()=>{sl(306,648,20,72,11,'#13351a29');for(let j=0;j<6;j++)sl(351+7*j,354+7*j,-64,65,24,'#28590530');shine(plate,225+t*250%520,0,90,.63)})
 roll(489,-19,66,navy,199,'M',.17)
 txt(ovTag,466,36,30,navy,'I','center',163,.15)
 metric(1440,'CRR',rate,w,mint,.1);chase(1598,w,ac);logoAt(1746,0,115)
 alpha(1-S(P*1.9),()=>{rows(672,965,0,navy,'#00705d','#344d54',.12);bowl(1053,1315,w,ac,fog,2)})
 if(P>0){
 let x=990,r=370*P
 let sh=sl(x-r,x+r,-53,53,20,h(617,1356,'#153b34','#101c22','#080e14','#101c22','#153b34'))
 cut(sh,()=>{
 for(let j=0;j<11;j++){let u=((t*178+j*41)%470);for(let dir of [-1,1])sl(x+dir*(165+u),x+dir*(165+u)+5,-56,56,21,'#8cffa61f')}
 arrow(x-212,0,ac);arrow(x+212,0,ac,-1);brand(x,0,308);shine(sh,570+t*558%940,0,100,.22)
 })
 for(let dir of [-1,1])sl(x+dir*r-3,x+dir*r+3,-53,53,20,mint)
 }
 surface(base);shimmer(112,1840,-53,mint)
}
function tide(){
 let dk='#042542',bl='#0053b8',ice='#80fffa',mut='#466681'
 const base=bar('M117 -55 H1803 A55 55 0 0 1 1803 55 H117 A55 55 0 0 1 117 -55Z',v(-55,55,'#ffffff','#f6fcff','#d9eef4','#b0d2e8'),steel(60,1860),4)
 cut(base,()=>{
  path('M55 -55 H283 C219 -18 266 47 178 55 H50Z',h(71,255,'#034d72','#022844','#065a83'))
  for(let i=0;i<3;i++)path('M'+(277+i*8)+' -55 c-64 37 -17 102 -105 110',null,['#4af6fe','#0692bc','#fff'][i],4)
  path('M1635 -55 C1690 -19 1624 56 1749 56 H1870 V-55Z',h(1653,1852,'#05487c','#031832','#022641'))
  for(let i=0;i<3;i++)path('M'+(1634-i*8)+' -55 c55 36 -11 111 114 111',null,['#48e5eb','#126bb3','#fff'][i],4)
  for(let i=0;i<2;i++)sc(i?1920:0,0,i?-1:1,1,()=>{
   let panel=path('M555 -55 Q642 -10 582 56 H990 V-55Z',i?h(590,860,'#04558b','#0388a9','#052e57'):h(585,915,'#0b86d2','#074398','#031743'))
   cut(panel,()=>{for(let j=0;j<9;j++)path('M'+(530+j*14)+' -60 q100 50 28 125',null,'#c9fdff33',2)})
   path('M555 -55 Q642 -10 582 56',null,'#047ebb',3)
  })
  rect(84,49,1752,6,steel(68,1840))
 })
 logoAt(152,0,138);rows(277,559,0,dk,bl,mut);chase(1753,w,ice)
 bowl(1360,1613,dk,'#004caa',mut)
 txt(V.team,693-17*P,-14,44,w,'M','center',101,.08);txt(rateTag,695-16*P,25,23,ice,'I','center',134)
 txt(V.opp,1227+17*P,-14,44,w,'M','center',100,.08);txt(tgtTag,1225+16*P,25,23,ice,'I','center',134)
 let r=185+27*P
 sc(960,0,1,1,()=>{
 rect(-r,-67,2*r,134,v(-67,67,'#fff','#74ccf3','#04204c','#0e64ab','#b3ffff'),67,'#07345b',2)
 const lens=rect(-r+6,-61,r*2-12,122,v(-60,62,'#003862','#03264d','#02152f','#003659'),61,'#caffff',2)
 cut(lens,()=>{glow(-95,-57,135,'#0072db',.55);glow(66,83,111,'#04b6bd',.48)})
 for(let flip of [0,1])sc(0,0,flip?-1:1,1,()=>{
   sc(-r+67,0,1,1,()=>{
    for(let i=0;i<15;i++){let phi=pi*.56+i*.188;let a=pi*.57+(t*.38%1)*pi*.88
    let glow1=Math.abs(phi-a)<.19
    line(47*Math.cos(phi),47*Math.sin(phi),54*Math.cos(phi),54*Math.sin(phi),glow1?w:ice,glow1?4:2.5)}
    let a=pi*.57+(t*.38%1)*pi*.88;glow(51*Math.cos(a),51*Math.sin(a),12,ice)
   })
 })
 normal(()=>{
  roll(-48,0,60,w,164,'M',.06);hair(53,-36,36,ice)
  txt('OVER',100,-20,19,ice,'I');txt(over,99,16,38,w,'B','center',87)
 })
 brand(0,0,291);shine(lens,-300+(t*.44%1)*640,0,83,.25)
 })
 surface(base);shimmer(141,774,-52,ice);spark(1810-(t*.27%1)*537,51,'#cdffff')
}
function prism(){
 let navy='#1d0e43',lil='#e3d5ff',melon='#ffae70'
 let rim=h(40,1860,'#ff9e9e','#ffedf9','#ac83fc','#ffe5ea','#f798ea','#fdf7ff')
 let base=bar('M72 -54 H1848 L1862 -36 1839 44 1822 54 H98 L81 44 58 -36 Z',h(70,1806,'#160826','#311047','#56249f','#281036','#230937','#422175','#351952','#190721'),rim,2.5)
 cut(base,()=>{
  for(let i=0;i<60;i++){
   let X=70+i*34+(t*24)%34
   poly([X,-57,X+27,56,X+53,56],'#ffb9fe0d')
  }
  for(let f of [0,1])sc(f?1920:0,0,f?-1:1,1,()=>{
   path('M0 -55 H285 L244 55 H0Z',h(54,290,'#37105d','#100b21','#271036'))
   path('M236 -55 H259 L218 55 H195Z',h(193,265,'#e2378f','#ff6959'))
   for(let j=0;j<2;j++)sl(239+j*9,243+j*9,-55,55,20,j?melon:w)
   path('M578 -55 H857 V55 H604 Z',h(596,866,'#260c46','#210837','#38125c'))
   for(let j=0;j<3;j++)sl(593+j*6,595+j*6,-55,55,-13,'#ff9fbd52')
  })
 })
 logoAt(140,0,119)
 rows(274,554,0,w,'#ffd698',lil,.09)
 bowl(1360,1639,w,'#ffd698',lil,3)
 chase(1232+14*P,w,melon)
 txt(V.team,689-13*P,-17,42,w,'M','center',100,.12);txt(rateTag,693-13*P,24,22,lil,'I','center',122)
 txt(V.opp,1781,-17,42,w,'M','center',100,.12);txt(tgtTag,1774,24,22,lil,'I','center',122)
 surface(base)
 sc(960,0,1,1,()=>{
 sc(0,0,1+.081*P,1,()=>{
 bar('M-194 0 L-133 -65 H133 L194 0 L133 65 H-133 Z',h(-194,194,'#ff4f86','#ffd5c7','#ff7548','#fff1d8','#ffbd7d','#ff2b83'),navy,3)
 let diamond=path('M-174 0 L-120 -61 H120 L174 0 L120 61 H-120Z',v(-61,61,'#ff9158','#ff644b','#e71762','#9a005c'))
 for(let j of [1,-1])sc(0,0,j,1,()=>{
  poly([193,0,134,-64,149,0],melon)
  poly([193,0,134,64,149,0],'#e32683')
  poly([168,0,119,-60,91,0,124,55],'#ffffff23')
  poly([151,0,122,60,89,34],'#35075c23')
  arrow(166,0,'#ffefe3',1,2)
 })
 alpha(S(P*2.8),()=>path(diamond,h(-174,174,'#80388d','#290742','#1d0a33','#3c1043','#99298d')))
 normal(()=>path('M-114 16 H114 L81 61 H-81Z',v(17,60,'#470f67','#260c3e')))
 })
 normal(()=>{roll(0,-21,61,w,188,'M',.13);txt(ovTag,0,38,30,w,'I','center',144,.1)})
 brand(0,0,242)
 let g=poly([-180,0,-120,-61,120,-61,180,0,120,61,-120,61],null);shine(g,-300+(t*.54%1)*600,0,85,.29)
 })
 spark(840+(t*.41%1)*230,-65,'#ffd6ce');shimmer(1283,1810,53,'#ffaca6')
}
function copper(){
 let copper='#ffc7a1',bone='#fff6eb',br=bronze(60,1860)
 const base=bar('M80 -53 H1840 L1863 -30 V30 L1840 53 H80 L57 30 V-30Z',v(-53,53,'#37343a','#22212a','#12121b','#07070e'),br,3)
 cut(base,()=>{
  texture(base,51,-55,1830,113,'#ffffff08',6)
  for(let f of [0,1])sc(f?1920:0,0,f?-1:1,1,()=>{
   path('M53 -56 H272 L243 -20 V20 L272 56 H50Z',v(-53,53,'#232129','#111017','#090810'),br,2)
   for(let j=0;j<4;j++)path('M'+(273+j*6)+' -54 l-26 34 v40 l26 34',null,'#be805a60',2)
   rect(70,46,797,5,br);rect(70,-51,797,4,br)
  })
 })
 logoAt(158,0,145);chase(1758,bone,copper)
 rows(309,585,0,bone,copper,'#ecddda');bowl(1334,1612,bone,copper,'#ecddda')
 sc(960,0,1,1,()=>{
 let glass=bar('M-353 -36 L-331 -59 H331 L353 -36 V36 L331 59 H-331 L-353 36Z',v(-60,59,'#4f2c29','#27171c','#140e17','#0e0b12'),bronze(-355,355),3)
 cut(glass,()=>{
 for(let f of [1,-1])sc(0,0,f,1,()=>{
 let blade=path('M-370 -60 H-218 L-238 60 H-370Z',h(-349,-190,'#5b3231','#291c22','#130f17'),bronze(-311,-174),2)
 texture(blade,-356,-60,178,128,'#ffffff0c',6)
 })
 normal(()=>{
 let gem=path('M-215 -56 H-21 V56 H-235Z',v(-56,56,'#fff1d4','#fed8b3','#ebac78','#ca7f50'))
 shine(gem,-320+(t*.4%1)*360,0,60,.36)
 })
 })
 txt(V.team,-290,-15,37,bone,'M','center',90);txt('BAT',-289,24,21,copper,'I')
 txt(V.opp,290,-15,37,bone,'M','center',90);txt(tgtTag,289,24,21,copper,'I','center',103)
 normal(()=>{roll(-149,0,54,'#291015',127,'M',.08);metric(149,'CRR',rate,bone,copper)})
 let a=127*P
 rect(-73-a,-73,146+a*2,146,v(-73,73,'#fff3d4','#f8af82','#a66447','#83452c','#ffe2b9'),73,'#251614',3)
 rect(-67-a,-67,134+a*2,134,v(-67,67,'#342a33','#141117','#0c090d','#27212a'),67,bronze(-64,64),2)
 for(let f of [0,1])sc(0,0,f?-1:1,1,()=>{
  for(let i=0;i<26;i++){let phi=pi*.5+i*pi/26;let r=57-(i%4===0?6:0)
   line(-a+r*Math.cos(phi),r*Math.sin(phi),-a+62*Math.cos(phi),62*Math.sin(phi),i%4===0?'#fff4d6':'#cc825f',i%4===0?2.7:1.5)}
  let q=pi*.5+(t*.45%1)*pi;glow(-a+58*Math.cos(q),58*Math.sin(q),11,copper)
 })
 normal(()=>{txt('OVER',0,-18,18,copper,'I');txt(over,0,13,37,w,'I','center',89)})
 brand(0,0,254);shine(glass,-452+(t*.26%1)*890,0,107,.23)
 })
 surface(base);shimmer(112,611,-52,copper);shimmer(1310,1795,52,copper)
}
function strip(view,time,promo,old,age=5,exit=0){
 V=view;t=time;P=promo;rate=V.cr;rateTag=rate?'CRR '+rate:'';over=String(V.ov??'');ovTag=over?over+' OV':'';need=V.r;off=V.n;tgtTag=V.aux.replace('TARGET','TGT')
 pulseAge=age;progress=S(age/.45);previous=old??V.score
 c.clearRect(0,830,W,250);save();c.translate(0,958)
 let z=ease((t+.05)/.83),o=S(exit)
 if(m===1){c.clip(rect(960*(1-z),-95,1920*z,190,null));c.translate(0,201*o)}
 if(m===2)c.translate(-1940*(1-z)+o*1940,0)
 if(m===3){c.translate(0,(1-z)*210);c.clip(rect(960*o,-93,1920*(1-o),186,null))}
 if(m===4){c.clip(sl(960-1030*z,960+1030*z,-95,95,41,null));c.translate(0,o*210)}
 if(m===5){c.translate(960,0);c.scale(.6+z*.4,z);c.translate(-960,o*210)}
 c.globalAlpha=z*(1-o)
 ;[null,garnet,volt,tide,prism,copper][m]()
 restore()
}
function plate(x,y,width,height,edge=22){
 let grad=h(x,x+width,mid,base,base,mid),br=m===1?gold(x,x+width):m===2?'#fe754b':'#c4efff'
 let d=m===2?poly([x+edge,y,x+width,y,x+width-edge,y+height,x,y+height],grad,br,2.5):m===1?poly([x+15,y,x+width-15,y,x+width,y+15,x+width,y+height-15,x+width-15,y+height,x+15,y+height,x,y+height-15,x,y+15],grad,br,3):rect(x,y,width,height,grad,Math.min(43,height/3),br,3)
 cut(d,()=>{
  let hh=height>400?95:height*.40
  rect(x,y,width,hh,h(x,x+width,shine2,mid,m===3?'#d51140':base))
  rect(x,y+hh,width,2,accent)
  rect(x,y+height-5,width,5,accent)
  for(let j=0;j<3;j++){let a=x+width-52-j*10;poly([a,y+11,a+6,y+11,a-5,y+hh-11,a-11,y+hh-11],accent+'a0')}
 })
 return d
}
function infoCard(data){
 let [title,tag,n,v,rows=[],sign]=data
 const key=data.kind,isRight=['bowler','last','newbowl','retbowl'].includes(key)
 const side=isRight||['striker','partner','out','recent','newbat','duck'].includes(key)
 let x=side?(isRight?1248:82):415,y=side?711:647,Wd=side?590:1090,Ht=side?142:196
 if(key==='ticker'){x=72;y=925;Wd=1776;Ht=105}
 if(key==='ticker'){
  plate(x,y,Wd,Ht)
  txt(title,x+48,y+56,42,accent,'B','left',350);txt(tag,x+440,y+56,38,w,'I','left',1250);return
 }
 plate(x,y,Wd,Ht);let l=x+44,r=x+Wd-48,span=r-l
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
 save();c.translate(right?1327:77,852)
 let fill=h(0,516,base,mid,base),edge=m===1?gold(0,516):m===5?bronze(0,516):accent
 let border=m===2?sl(22,493,-114,0,19,fill,accent,2):m===4?poly([24,-114,492,-114,516,-90,516,-24,492,0,24,0,0,-24,0,-90],fill,accent,2):rect(0,-114,516,114,fill,m===3?46:m===5?7:24,edge,2.4)
 cut(border,()=>{
  rect(0,-114,516,48,'#ffffff0f');rect(0,-67,516,1,accent+'a0');rect(0,-4,516,4,edge)
  txt(norm(u.name||row?.[2]),51,-90,35,w,'B','left',229,.08)
  txt(title,464,-89,20,accent,'I','right',170)
  for(let i=0;i<keys.length;i++){
   const x=keys.length===5?[76,159,238,321,421][i]:47+422*(i+.5)/keys.length
   if(i)hair(keys.length===5?[0,117,199,281,363][i]:47+422*i/keys.length,-64,-6,accent)
   txt(keys[i],x,-50,17,frost,'I','center',78)
   txt(vals[i]??'–',x,-23,29,accent,'I','center',i===4?86:76)
  }
 })
 restore()
}
function table(kind,d){
 const xi=kind==='xi',n=+kind.slice(1),a=xi?{}:d.innings?.[n]
 if(!a)return
 const active=!xi&&n===Number(d.inn)
 const L=xi?d.xiA:a.batting||[],R=xi?d.xiB:a.bowling||[]
 const teamL=xi?d.teamA:a.team,teamR=xi?d.teamB:a.versus||[d.teamA,d.teamB].find(s=>s&&s!==teamL)
 const dark=base,ry=m===1?'#ffd993':accent,body=['','#2b1520','#10231e','#072349','#280d41','#251615'][m]
 const hot=['','#910630','#02684c','#0052ab','#96136d','#8b4322'][m]
 const paper=['','#fff9ed','#f4fff9','#f8feff','#fff9ff','#fff7ec'][m]
 const shade=['','#f4e2c4','#d6efe1','#cde6fb','#e3daf6','#ecd0b8'][m]
 const bevel=(x,X)=>m===1?h(x,X,'#965626','#ffedb0','#fffbdb','#e49427','#ffde95','#ffbc46','#fff2bc','#ad591a'):m===5?bronze(x,X):h(x,X,accent,w,accent,frost,w,accent)
 const runs=Number(String(a.score||'').split('/')[0]),parts=String(a.overs??'').split('.'),used=a.overs!=null?+parts[0]*6+(+parts[1]||0):0
 const crr=used>0&&Number.isFinite(runs)?ratio(runs,used,6):a.crr
 const tgt=[2,4].includes(n)?a.target??(active?d.target:null):null
 const needNow=active&&tgt>runs&&d.remaining>0&&!d.result&&d.w<10
 const fall=a.falls||[]
 const rim=bevel(106,1814)
 const D=new Path2D('M155 108 H1765 L1815 158 V914 L1770 960 H150 L105 914 V158Z')
 for(const [dy,al] of [[22,.18],[16,.28],[10,.4]])alpha(al,()=>{save();c.translate(0,dy);path(D,'#130211',null);restore()})
 cut(D,()=>{
 rect(105,108,1710,852,dark)
 for(let f of [1,-1])sc(f===1?0:1920,0,f,1,()=>{
  path('M106 112 H754 L819 263 H106Z',m===1?h(106,780,'#300418','#720220','#ba1236','#750322','#450411'):h(106,780,base,mid,shine2,mid,base))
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
 rect(110,262,1700,67,v(260,330,base,m===1?'#4c0a1d':mid,base))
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
  rect(110,768,1700,67,v(768,835,m===1?'#700422':mid,m===1?'#59071d':base))
  rect(110,768,1700,3,rim);line(112,835,1808,835,rim,2)
  for(let f of [1,-1])sc(f===1?0:1920,0,f,1,()=>{
   path('M100 837 H700 L790 970 H100Z',h(107,757,base,m===1?'#760424':mid,m===1?'#94072b':shine2,base),bevel(100,771),3)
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
  }else txt(active&&d.result?d.result:active&&n===1&&used>0&&d.fiveMax*6>used&&d.w<10?'PROJECTED   '+Math.round(runs*d.fiveMax*6/used):a.title||'INNINGS '+n,1517,897,34,w,'I','center',464)
 }
 logoAt(960,897,277)
 })
 path(D,null,rim,7)
 path('M725 112 Q792 110 818 84 H1102 Q1128 110 1195 112 L1152 225 Q1145 245 1118 258 L1081 273 H839 L802 258 Q775 245 768 225Z',m===1?v(82,273,'#fff4b2','#b36a19','#fff1ad','#ffe6a7','#b9761e','#ffe592'):bevel(750,1150),dark,4)
 let face=path('M738 120 Q795 115 823 94 H1097 Q1125 115 1182 120 L1142 224 Q1134 240 1113 249 L1078 263 H842 L807 249 Q786 240 778 224Z',v(90,267,mid,base,base),bevel(762,1164),2)
 cut(face,()=>{
  glow(960,99,231,m===1?'#f23352':shine2,.47)
  for(let f of [1,-1])sc(960,0,f,1,()=>{for(let i=0;i<3;i++)path('M'+(171+i*11)+' 124 l-27 86',null,ry+'73',2.6)})
  path('M827 207 H1093 L1062 263 H858 Z',bevel(825,1095))
 })
 txt(xi?'XI':a.score,960,153,100,w,'M','center',286,.055)
 txt(xi?'PLAYING':a.overs+'  OVERS',960,234,32,dark,'I','center',210)
 light(940,85,ry)
}
function card(kind,d,row){
 if(kind==='xi'||/^i[1-4]$/.test(kind))table(kind,d)
 else if(rightKeys.includes(kind)||leftKeys.includes(kind))sideCard(kind,d,row)
 else if(row){row.kind=kind;infoCard(row)}
}
return {strip,card,plate,txt,accent,mid,base,frost,shine2}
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
root.SCFiveArt={build,normalize,promoAt}
})(globalThis)
