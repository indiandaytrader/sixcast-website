'use strict';
(function(root){
function build(canvas,m,resources){
const c=canvas.getContext('2d',{alpha:true,desynchronized:true}),W=1920,H=1080,pi=Math.PI,tw=pi*2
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
  if(m===2){save();c.translate(x,y);c.scale(1,Math.max(.03,Math.abs(1-2*r)));txt(r<.5?previous:V.score,0,0,sz,col,font,'center',wide,slant);restore()}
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
 if(a[i])txt(a[i],X,y,Math.min(27,rr*1.56),wicket?w:fill===highlight?(fg===w&&style!==3?ink:w):fg,'I','center',rr*1.7);else circ(X,y,2.5,fg+'99')
 }}
function bowl(x,X,y,fg,accent,sub,sty){
 txt(V.bowler,x,y-23,34,fg,'B','left',127,sty===2?.12:0);txt(V.fig,X-71,y-23,33,accent,'B','right',80);txt(par(V.bo),X,y-23,27,sub,'B','right',61)
 balls(x+18,y+21,(X-x-36)/5,17,accent,fg===w?'#ffffff2c':'#12234819',fg,sty)
}
function chase(x,y,fg,hi){
 if(!V.chase){
 txt(V.info,x,y-25,22,fg,'I','center',144);txt(V.value,x,y+17,43,hi,'B','center',135);return
 }
 txt('NEED',x,y-25,23,fg,'I');txt(need,x-40,y+17,43,hi,'B','center',54);txt('OFF',x,y+20,19,fg);txt(off,x+42,y+17,43,hi,'B','center',54)
}
function branded(x,y,width){
 if(P<.04)return
 save();let q=S((P-.25)/.75);c.globalAlpha*=q
 c.translate(x,y+12*(1-q));let scale=.94+.06*q
 c.scale(scale,scale)
 let ht=width*emblem.height/emblem.width;c.drawImage(emblem,-width/2,-ht/2,width,ht);restore()
}
function promo(x,y,ww,hh,clr){
 if(P<.001)return
 save();c.translate(x,y);let spread=(ww/2+9)*P;cut(rect(-spread,-hh/2,spread*2,hh,null,8),()=>{
 rect(-ww/2-12,-hh/2,ww+24,hh,v(-hh/2,hh/2,'#19283d','#050b17','#101727'),7)
 if(ww>400)for(let dir of [-1,1]){for(let j=0;j<3;j++){let a=dir*(ww*.34+j*Math.min(13,ww*.038)+7*Math.sin(t*6));poly([a,-24,a-dir*13,0,a,24,a+dir*8,24,a-dir*5,0,a+dir*8,-24],clr+(j===0?'e0':j===1?'80':'40'))}}
 logoAt(0,0,Math.min(ww*(ww>400?.55:.85),hh*2.92));shine(rect(-ww/2,-hh/2,ww,hh,null),-ww/2+ww*((t%1.75)/1.25),0,82,.2)
 });for(let dir of [-1,1])line(spread*dir,-hh/2+3,spread*dir,hh/2-3,clr,3);restore()
}
function emerald(){
 let br=gold(),g='#ffe39b',b='#99ffdd',d='#021926'
 let chassis=path('M59 236 L87 192 Q92 184 111 184 H1809 Q1828 184 1833 192 L1861 236 L1831 287 Q1827 295 1810 295 H110 Q93 295 89 287 Z',v(182,296,'#316362','#041f28','#031a20','#07111a'),br,4)
 cut(chassis,()=>{
 rect(48,186,1830,103,v(186,289,'#133943','#062530','#041925','#06212b'))
 for(let xx of [241,563,1357,1681])line(xx,193,xx,284,v(193,284,'#ffeaa000','#ffe8aa99','#ffeaa000'),2)
 for(let i=0;i<2;i++){save();if(i){c.translate(1920,0);c.scale(-1,1)}
 let facet=path('M565 185 H907 L898 291 H565 L599 238 Z',v(186,290,'#209c83','#006b5c','#004840','#063f3e'),br,2)
 texture(facet,565,185,350,110,'#ffffff14',7)
 for(let j=0;j<3;j++){let x=563+j*9;path('M'+x+' 188 l32 50 -32 51',null,'#ffe7a4'+['ff','88','33'][j],3)}
 path('M108 184 L79 237 L108 293 H55 V184Z',br);restore()}
 rect(90,187,1740,2,br);rect(90,289,1740,2,br)
 })
 logoAt(164,238,134)
 rows(253,543,239,w,g,'#d6f5e9')
 crest(659-14*P,235,45-10*P,g,d);txt(V.team,765-31*P,237,48,w,'M','center',118-16*P)
 crest(1260+14*P,238,45-10*P,g,d,1);txt(V.opp,1154+31*P,237,47,w,'M','center',121-16*P)
 bowl(1374,1660,239,w,g,'#cceae1',1);chase(1760,239,w,g)
 let expand=1+.203*P
 save();c.translate(960,237);c.scale(1+.018*Math.sin(pi*cl(pulseAge/.86)),1)
 save();c.scale(expand,1);let core=path('M-142 -51 L-94 -70 H94 L142 -51 L117 39 Q109 59 82 64 H-82 Q-109 59 -117 39 Z',v(-69,66,'#fffdd3','#edc159','#fff0a4','#af6c13','#fff3ab'),d,3)
 let inset=path('M-134 -49 L-92 -64 H92 L134 -49 L107 40 Q105 53 79 57 H-79 Q-105 53 -107 40Z',v(-64,60,'#ffdf81','#fff3bd','#f1c15e','#d7982e'),gold(-140,140),2)
 path('M-114 17 H114 L101 45 Q98 54 78 54 H-78 Q-98 54 -101 45Z',v(16,54,'#07443d','#022720'))
 if(P>0){save();c.globalAlpha*=S(P*2.8)
 path(inset,v(-64,60,'#11604b','#004233','#01342d','#042928','#031f20'),gold(-140,140),2.5)
 cut(inset,()=>{glow(-102,-46,124,'#54ffc3',.10);glow(114,58,105,'#2dfbc0',.11)})
 restore()}
 restore()
 save();c.globalAlpha*=1-S(P*3);c.translate(0,-P*21);roll(0,-21,61,d,193,'M');txt(over?over+' OV':'',0,35,29,w,'I','center',145)
 restore();branded(0,-4,242);save();c.scale(expand,1);shine(core,-430+((t*.35)%1)*810,0,94,.27);restore();restore()

 shine(chassis,-220+((t*.24)%1)*2330,235,144,.14)
 light(109+((t*.24)%1)*1680,185,'#ffdf83')
}
function pulse(){
 let grape='#200d44',a='#ffcf54',pink='#ff3381',plum='#3e1468',orange='#ff642b'
 function sl(x,X,y,Y,delta,f,s,b){return poly([x+delta,y,X+delta,y,X-delta,Y,x-delta,Y],f,s,b)}
 let bar=sl(92,1827,182,295,21,grape,'#ffeafc',2)
 cut(bar,()=>{
 rect(70,180,1790,115,h(72,1848,'#240940','#5a0d8b','#210544','#360951','#160934'))
 for(let i=0;i<23;i++){let x=110+((i*86+t*50)%1780);sl(x,x+4,183,297,22,'#ffffff0d')}
 })
 for(let d of [-1,1]){let x=d<0?68:1852;for(let i=0;i<3;i++){let j=x+(i*10-3)*d;sl(j,j+6,185,293,21,i===0?pink:i===1?orange:a)}}
 // blue-violet match badge with an integrated team mark
 crest(156,238,43,a,grape);txt(V.team,252,218,42,w,'M','center',97,.14);txt(V.opp?'v '+V.opp:'',249,261,28,'#efceff','I','center',96,.12)
 let plate=sl(338,590,169,306,26,h(315,625,'#f01763','#ff5139','#ff861c','#ffc340'),w,2)
 cut(plate,()=>{
 sl(312,619,173,188,4,'#fff3a057');sl(318,608,258,311,10,'#54073d57')
 for(let k=0;k<4;k++){let q=325+12*k;sl(q,q+5,165,305,27,'#ffffff40')}
 })
 roll(472,218,65,w,202,'M',.14);txt(over?over+' OV':'',456,280,33,w,'I','center',155,.13);shine(plate,121+((t*.44)%1)*730,240,90,.31)
 save();c.globalAlpha*=1-S(P*3);let paper=sl(616,998,183,294,21,v(181,295,'#fff','#fef7ff','#efdefb'))
 rows(653,953,238,grape,'#a10b52','#634486',.12)
 bowl(1035,1325,238,w,a,'#eacfff',2)
 restore();sl(1361,1526,183,294,21,h(1340,1555,'#db135a','#a60869','#6a0e85'))
 txt(rate?'CRR':'',1451,215,23,'#fff0f6','I');txt(rate,1439,259,44,w,'M','center',118,.13)
 chase(1610,238,w,a);logoAt(1754,238,112)
 for(let j=0;j<3;j++){let xx=599+j*7;sl(xx,xx+4,183,293,21,[a,orange,pink][j])}
 promo(973,238,636,106,'#ff5f45')
 shine(bar,-320+((t*.32)%1)*2540,240,84,.16)
 let lx=113+((t*.32)%1)*1720;light(lx,182,'#ff8dd6')
}
function orbit(){
 let navy='#061944',blue='#004bdf',a='#00eaff',red='#eb183e',light1='#e1eff9',dark='#042051'
 let ring=v(176,300,'#f4ffff','#8aaac9','#faffff','#4c709f','#fbffff')
 let outer=rect(62,183,1796,111,v(183,294,'#134fa2','#081e4b','#010c31'),54,ring,3)
 cut(outer,()=>{
 let face=path('M66 183 H659 Q709 184 727 238 Q709 294 649 294 H65 Z',v(182,295,'#fff','#eef8ff','#d7e7ff','#c7ddff'))
 path('M1850 183 H1261 Q1211 184 1193 238 Q1211 294 1271 294 H1850 Z',v(182,295,'#fff','#eef8ff','#d7e7ff','#c7ddff'))
 rect(62,184,1800,3,'#ffffffb8')
 let left=path('M571 183 H925 V294 H571 Q648 240 571 183 Z',h(593,879,'#0089fc','#0042c1','#001958'))
 let right=path('M1349 183 H995 V294 H1349 Q1272 240 1349 183 Z',h(1040,1330,'#610b33','#d8153a','#fd3450'))
 texture(left,572,183,353,115,'#ffffff1d',6);texture(right,997,183,352,115,'#ffffff1c',6)
 for(let flip of [0,1]){
 save();if(flip){c.translate(W,0);c.scale(-1,1)}
 for(let i=0;i<4;i++)path('M'+(571+9*i)+' 183 q75 56 0 111',null,i===0?w:'#ffffff50',i===0?4:2)
 restore()}
 })
 rect(79,197,157,83,v(197,280,'#133d82','#031342'),41,'#ffffff',2);logoAt(157,237,131)
 rows(257,567,239,navy,'#004ecc','#43639a')
 bowl(1354,1639,239,navy,'#b90b31','#446293',3)
 line(1657,198,1657,279,'#9fb3cc',1.5);chase(1741,238,navy,'#0041b8')
 txt(V.team,730-26*P,218,47-5*P,w,'M','center',124,.08);txt(V.opp,1190+26*P,218,47-5*P,w,'M','center',120,.08)
 txt(rate?'CRR '+rate:'',722-20*P,265,25-4*P,'#e4fcff','I','center',150);txt(V.aux,1198+20*P,265,24-4*P,'#fff2ee','I','center',159-30*P)
 // Orbital glass score lens and over markers
 save();c.translate(960,238)
 let stretch=28*P;let core=rect(-159-stretch,-70,318+stretch*2,140,v(-70,70,'#fcffff','#8ba7d4','#365287','#11204e','#c8f6ff'),70,'#0e2762',2)
 rect(-154-stretch,-65,308+stretch*2,130,v(-65,65,'#063783','#051639','#020d28','#0d2e65'),65,'#f0fafa',2)
 for(let flip of [0,1]){save();if(flip)c.scale(-1,1);c.translate(-89-stretch,0)
 for(let i=0;i<6;i++){let angle=pi*.53+(5-i)*.49;let arc=new Path2D();arc.arc(0,0,56,angle,angle+.409);path(arc,null,i<V.legal?(flip?'#ff4663':a):'#405782',6)}
 let phase=pi*.57+((t*.45)%1)*pi*.86;glow(55*Math.cos(phase),55*Math.sin(phase),11,flip?'#ff4854':a);restore()}
 save();c.globalAlpha*=1-S(P*3);c.translate(0,-P*20);roll(0,-14,63,w,203,'M',.06);txt(over?over+' OV':'',0,37,28,'#8cf4ff','I','center',145)
 restore();branded(0,-2,266);shine(core,-401+((t*.4)%1)*785,0,103,.22);restore()

 shine(outer,-480+((t*.25)%1)*2620,233,130,.23);let u=((t*.4)%1);light(108+u*698,184,a);light(1812-u*698,291,'#ffd9e6')
}
const palette=[[],['#051e26','#095249','#ffdf85','#fff3c7'],['#220b40','#58117e','#ffb336','#ffecb2'],['#071739','#074ec7','#53e6ff','#defaff']]

const par=x=>x==null||x===''?'':'('+x+')'
function gain(age){
 let z=ease((age)/.32)*(1-S((age-1.3)/.36));if(z<=0)return
 let [bg,mid,hl]=palette[m]
 save();c.translate(m===2?478:960,157+50*(1-z));c.globalAlpha*=z
 let rim=m===3?25:6
 let plates=m===2?poly([-95,-50,110,-50,95,0,-110,0],bg,hl,2):rect(-101,-50,202,50,v(-50,0,mid,bg),rim,hl,2)
 txt('+2',-52,-25,38,hl,'I','center',68,.11);txt('RUNS',31,-25,29,w,'I','center',89,.08)
 shine(plates,-270+((age)*420),-25,70,.3);restore()
}
function strip(v,time,promo,old,age=5,exit=0,two=false){
 V=v;t=time;P=promo;rate=v.cr;over=String(v.ov??'');need=v.r;off=v.n
 pulseAge=age;progress=S(age/.42);previous=old??v.score
 let u=ease((t-.04)/.85),out=S(exit)
 c.clearRect(0,700,W,380);save();c.translate(0,720)
 if(m===1){c.translate(0,160*out);c.clip(rect(960-960*u,0,1920*u,360,null))}
 if(m===2)c.translate(-1920*(1-u)+out*1920,0)
 if(m===3){c.translate(0,220*(1-u));c.clip(rect(960*out,0,1920*(1-out),360,null))}
 c.globalAlpha=u*(1-out)
 if(m===3)rect(63,188,1794,115,'#0011296a',58)
 else poly([100,189,1840,189,1825,301,90,301],'#07132860')
 ;[null,emerald,pulse,orbit][m]()
 if(two&&!P)gain(age)
 restore()
}
const [base,mid,accent,frost]=palette[m],shine2=['','#008a70','#bb1269','#005cf2'][m]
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
function table(k,d){
 const xi=k==='xi',data=xi?{}:d.innings[k.slice(1)]
 if(!data)return
 rect(0,0,1920,1080,'#030d20b0')
 for(let i=0;i<2;i++){
 let x=98+i*872,y=157
 plate(x,y,852,772,33)
 txt(xi?'PLAYING XI':i?'BOWLING':'BATTING',x+58,y+49,38,w,'B','left',205)
 txt(xi?(i?d.teamB:d.teamA):(i?data.versus:data.team),x+738,y+49,35,accent,'I','right',455)
 const arr=(xi?(i?d.xiB:d.xiA):(i?data.bowling:data.batting))||[]
 let cols=[64,396,472,549,627,738]
 if(!xi)(i?['BOWLER','OV','M','R','W','ECON']:['BATTER','R','B','4s','6s','SR']).forEach((str,j)=>txt(str,x+cols[j],y+129,26,accent,'I',j?'center':'left',j?92:275))
 let pitch=xi?51:47
 arr.slice(0,11).forEach((r,j)=>{
 const a=y+(xi?134:178)+pitch*j
 if(j%2===0)rect(x+45,a-pitch/2,757,pitch,'#ffffff10')
 if(xi){txt(String(j+1).padStart(2,'0'),x+99,a,27,accent,'I');txt(r?.name||r,x+164,a,34,w,'I','left',590);return}
 const fields=i?[r.name,r.overs??(r.balls!=null?Math.floor(r.balls/6)+'.'+r.balls%6:null),r.maidens,r.runs,r.wickets,r.economy??(r.balls>0&&r.runs!=null?(6*r.runs/r.balls).toFixed(2):null)]:
 [r.name+(r.notOut?' *':''),r.runs,r.balls,r.fours,r.sixes,r.sr??(r.balls>0&&r.runs!=null?(100*r.runs/r.balls).toFixed(1):null)]
 fields.forEach((u,p)=>txt(u,x+cols[p],a,31,p===(i?4:1)?accent:w,'B',p?'center':'left',p?(p===5?100:65):294))
 })
 line(x+51,y+685,x+789,y+685,accent,1.6)
 const footer=xi?d.tournament:i?[data.title,data.extras!=null?'EXTRAS  '+data.extras:''].filter(Boolean).join('    •    '):[data.score!=null?'TOTAL  '+data.score:'',data.overs!=null?data.overs+' OV':''].filter(Boolean).join('    •    ')
 txt(footer,x+425,y+727,32,frost,'I','center',720)
 }
 logoAt(960,997,232)
}
function card(kind,d,row){
 if(kind==='xi'||/^i[1-4]$/.test(kind))table(kind,d)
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
root.SCMatchdayArt={build,normalize,promoAt}
})(globalThis)
