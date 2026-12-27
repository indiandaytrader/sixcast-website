'use strict';
window.SC7Art=(()=>{
const root=new URL('.',document.currentScript.src).href
const designs=[
['Aurum','#ffcf69','#0b1b37','Luxury gold'],
['Solar Wave','#ff9270','#450461','Sunset'],
['Rajwada','#ffd188','#4a0c54','Royal plum'],
['Blue Orbit','#72dfff','#062390','Liquid chrome'],
['Polar Glass','#70e5ff','#002d68','Frosted glass'],
['Rosewater','#fa99d7','#5a1558','Pearlescent'],
['Glacier Bay','#79e5ff','#0b3356','Glacial glass']]
const fonts=['inter','barlow-condensed','oswald','space-grotesk','speed','merriweather','dm-sans']
const ready=Promise.all(fonts.map((f,i)=>{let font=new FontFace('s'+i,'url("'+root+'assets/'+f+'.ttf")');document.fonts.add(font);return font.load()}))
let ctx=document.createElement('canvas').getContext('2d')
function graphic(index,state,card=""){
let s='',defs='',count=0;const id='g'+index+'_'+card+'_',W='#ffffff',N='#07172f',A=designs[index][1],B=designs[index][2]
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const {str,num,ov:overFromBalls,balls:ballsOf,player}=SC7Data
const display=(v,alt='—')=>str(v)||alt
const rateOf=(v,b,m=6)=>num(v)!=null&&num(b)>0?(+v*m/b).toFixed(2):''
const raw=state.raw,cur=state.innings[state.inn]||{},b1=state.striker,b2=state.partner,bw=state.bowler
const team=display(state.battingTeam).toUpperCase(),opp=str(state.opponent).toUpperCase()
const runs=num(raw.score),used=num(raw.balls),ov=display(raw.overs),sc=display(cur.score,runs!=null?str(runs):'—')
const bo=display(bw?.overs??overFromBalls(bw?.balls)),bow=display(bw?.name)
const fig=bw?.wickets!=null&&bw.runs!=null?bw.wickets+'/'+bw.runs:'—'
const d={name1:display(b1?.name),name2:display(b2?.name),runs1:display(b1?.runs),runs2:display(b2?.runs),balls1:b1?.balls,balls2:b2?.balls,max:raw.maxOvers}
const crr=rateOf(runs,used)||(num(raw.runRate)!=null?(+raw.runRate).toFixed(2):used===0?'0.00':'—')
const tar=num(state.target)>0?String(state.target):'',remaining=state.remaining,need=state.need
const projected=!tar&&state.inn===1&&d.max>0&&used>0&&runs!=null?String(Math.round(runs*d.max*6/used)):''
const innLabel=cur.title||(['','1st innings','2nd innings','3rd innings','4th innings'][state.inn]||'LIVE')
const rrr=rateOf(need,remaining)||(num(raw.rrr)!=null?Number(raw.rrr).toFixed(2):'')
const chase=state.result||(tar&&runs!=null&&runs>=+tar?'TARGET REACHED':tar&&need!=null&&remaining!=null?remaining>0?'NEED '+need+' FROM '+remaining+' BALLS':'INNINGS COMPLETE':innLabel.toUpperCase())
const subrate=tar&&rrr?'RRR  '+rrr:remaining!=null&&remaining>=0?remaining+' BALLS LEFT':opp?'v  '+opp:'LIVE'
function rate(x,y,label,value,c,sub,width=145,f=1){
 txt(x,y-21,label,21,sub,0,width,'middle',1.6)
 txt(x,y+23,value,43,c,f,width)
}
function grad(c,angle='v'){
let a=c.split(' '),i=id+(count++);defs+='<linearGradient id="'+i+'" x2="'+(angle==='v'?0:1)+'" y2="'+(angle==='h'?0:1)+'">'+a.map((p,j)=>'<stop offset="'+(j/(a.length-1))+'" stop-color="'+p+'"/>').join('')+'</linearGradient>';return 'url(#'+i+')'}
function rad(c){let i=id+(count++);defs+='<radialGradient id="'+i+'"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';return 'url(#'+i+')'}
const gold=grad('#905520 #edb755 #fff8d0 #cf8930 #ffeb98 #b77622','d'),goldFace=grad('#fff7c5 #ffdc76 #efb249 #ffdd8c'),silver=grad('#657fa9 #fff #b6ccec #fbffff #6688be','d'),white=grad('#fff #f6f9ff #d3e1f2'),blk=grad('#272a33 #0a0b10'),ink=grad('#203c65 #0d2043 #051229')
function p(path,fill,stroke='none',width=1,o=1){s+='<path d="'+path+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" opacity="'+o+'"/>'}
function r(x,y,w,h,c,r=0,st='none',sw=1,o=1){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+st+'" stroke-width="'+sw+'" opacity="'+o+'"/>'}
function e(x,y,rx,ry,c,st='none',sw=1,o=1){s+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+st+'" stroke-width="'+sw+'" opacity="'+o+'"/>'}
function line(x,y,X,Y,c,sz=1,o=.5){p('M'+x+' '+y+'L'+X+' '+Y,'none',c,sz,o)}
function group(t){s+='<g transform="'+t+'">'}function end(){s+='</g>'}
function clip(path){let i=id+(count++);defs+='<clipPath id="'+i+'"><path d="'+path+'"/></clipPath>';s+='<g clip-path="url(#'+i+')">'}
function txt(x,y,v,size,c=W,f=0,max=999,align='middle',spacing=0){
if(v==null||v==='')return;v=String(v).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,180);ctx.font=size+'px s'+f;let m=ctx.measureText(v),w=m.width+Math.max(0,v.length)*spacing+5,scale=Math.min(1,max/w),sy=Math.max(.90,scale);
if(scale<.60&&v.length>5){
 let a=Array.from(v)
 while(a.length>2&&ctx.measureText(a.join('')+'…').width*.60>max-8)a.pop()
 v=a.join('').trim()+'…';scale=Math.min(1,(max-6)/(ctx.measureText(v).width+v.length*spacing+4))
}
let cap=ctx.measureText('H').actualBoundingBoxAscent;
s+='<text transform="translate('+x+' '+y+') scale('+scale+' '+sy+')" y="'+(cap*.5)+'" text-anchor="'+align+'" fill="'+c+'" font-family="s'+f+',sans-serif" font-size="'+size+'" letter-spacing="'+spacing+'">'+esc(v)+'</text>'}
let l=(x,y,v,z,c,f,w,sp)=>txt(x,y,v,z,c,f,w,'start',sp),rt=(x,y,v,z,c,f,w,sp)=>txt(x,y,v,z,c,f,w,'end',sp)
function logo(x,y,w){s+='<image href="'+root+'assets/logo.webp" x="'+(x-w/2)+'" y="'+(y-w*797/4096)+'" width="'+w+'" height="'+(w*797/2048)+'"/>'}
function flare(x,y,size,c){e(x,y,size,6,rad(c));e(x,y,13,12,rad('#fff'));e(x,y,size*.63,1.7,rad('#fff'))}
function bat(x,y,c,z=1){group('translate('+x+' '+y+') rotate(39) scale('+z+')');r(-2,-18,4,12,c,1);r(-6,-5,12,23,c,2);end()}
function ball(x,y,c,z=1){group('translate('+x+' '+y+') rotate(38) scale('+z+')');e(0,0,14,14,c);p('M-5 -13Q4 0 -5 13M0 -14Q9 0 0 14','none',B,1.9);end()}
function crest(x,y,c,k,z=1){group('translate('+x+' '+y+') scale('+z+')');p('M-35 -32L0 -41 35 -32 31 9Q25 27 0 41Q-26 27 -31 9Z',k,c,3);p('M-29 -20 L-1 -13 10 -20 25 -12 29 -4 15 -7 -5 18 -11 21 -7 7 -22 3 0 1 -25 -4 -27 -9 -6 -6Z',c);p('M5 -12L17 -12 10 -9Z',k);p('M-13 24L0 32 14 22 0 27Z',c);end()}
function pair(x,X,y,gap,c,sub,f=1,upper=true,sz=36,marker=A,div=true){
 if(div)line(x+3,y,X-3,y,c,1,.18)
 for(let i=1;i<=2;i++){
 let yy=y+(i===1?-gap:gap),nm=d['name'+i];
 if(i===1&&d.name1!=='—')bat(x+13,yy,marker,.9)
 l(x+40,yy,upper?nm.toUpperCase():nm,sz,c,f,X-x-187)
 rt(X-62,yy,d['runs'+i],sz+4,c,f,73);rt(X,yy,d['balls'+i]==null?'':'('+d['balls'+i]+')',sz-5,sub,f,58)
 }}
function bowl(x,X,y,c,sub,f=1,upper=true,sz=36,marker=A){ball(x+15,y-24,marker);l(x+44,y-24,upper?bow.toUpperCase():bow,sz,c,f,X-x-44);l(x+43,y+24,fig,sz+4,c,f,(X-x)*.43);rt(X,y+24,bo+' OV',sz-4,sub,f,(X-x)*.44)}
function duo(x,y,label,val,col,sub,f=0,w=130,sz=36,gap=22){txt(x,y-gap,label,19,sub,0,w,'middle',1.4);txt(x,y+gap-3,val,sz,col,f,w)}
function lines(x,y,n,c,dx,dy,w,space,o){for(let j=0;j<n;j++)line(x+j*space,y,x+j*space+dx,y+dy,c,w,o)}
function dots(x,y,n,m,c,z=1){for(let i=0;i<n;i++)for(let j=0;j<m;j++)e(x+10*i,y+10*j,z*(n-i)/n,z*(n-i)/n,c)}
function wedge(x,y,w,h,k){return 'M'+(x+k)+' '+y+'h'+w+'l-'+k+' '+h+'h-'+w+'Z'}
function stroke(d,c,w=1,o=1){p(d,'none',c,w,o)}
function silk(x,y,col,w=105){
 e(x,y,w,5,rad(col));e(x,y,4,27,rad(col));e(x,y,15,14,rad(W));e(x,y,w*.85,1.6,rad('#fff'))
}
function motif(x,y,z,c,n=22,o=.36){
 group('translate('+x+' '+y+') scale('+z+')')
 for(let j=0;j<n;j++){group('rotate('+360*j/n+')')
 stroke('M0 0Q-17 -64 0 -100Q17 -64 0 0M0 -84Q-3 -70 0 -26Q3 -70 0 -84',c,1.4,o)
 e(0,-105,2,2,c,'none',0,o);end()}
 end()
}
const oText=ov+' OV'
const fullOvers=ov+(d.max?' / '+d.max:'')+' OV'
const metric=tar!==''?'TARGET':projected!==''?'PROJ':'INNINGS'
const metricValue=tar||projected||innLabel
const chaseNeed=tar!==''&&need!=null&&need>0&&remaining!=null&&remaining>0&&!state.result
const needLine=chaseNeed?'NEED '+need+' OFF '+remaining:metric+'  '+metricValue
if(!card){
group('translate(0 770)')
if(index===0){
// sculpted gold rail
let out='M69 48H1851L1811 166H109Z'
p(out,ink,gold,4);clip(out)
p('M65 43H304L262 169H65Z',white,gold,3)
p('M301 46H628L587 168H259Z',grad('#030e24 #204379 #071b42','h'))
lines(306,50,28,'#85acfc',-39,115,1,12,.12)
p('M595 45H846L803 168H552Z',goldFace,gold,5)
p('M847 46H876L832 169H804Z',gold);p('M852 45H863L820 169H809Z',N)
p('M1340 43H1858V166H1298Z',grad('#142d57 #030d22','h'),gold,2)
p('M72 48H1855L1842 82Q931 155 80 92Z',grad('#ffffff22 #ffffff00'))
end()
logo(187,106,159);crest(342,106,goldFace,N,.94);txt(475,83,team,40,W,1,165);txt(464,133,opp?'v  '+opp:innLabel,25,A,1,167)
txt(699,88,sc,62,N,0,201);txt(693,139,fullOvers,25,N,0,193)
pair(876,1280,107,26,W,'#d0daee',1,true,36);bowl(1344,1630,107,W,A,1,true,36)
line(1653,62,1653,152,A,1);duo(1730,105,metric,metricValue,W,A,0,118,41)
p('M208 166H1712L1660 226H260Z',grad('#172f58 #050e23'),gold,2)
txt(392,196,'CRR  '+crr,28,W,0,213);txt(740,196,chase,29,A,1,382);txt(1063,196,subrate,26,W,0,212)
for(let x of [522,948,1187])p('M'+x+' 189l7 7 -7 7 -7 -7Z',goldFace)
flare(482,47,155,'#ffe392');flare(1360,166,156,A)
}
if(index===1){
const violet=grad('#4f076c #260759 #36005a','h'),peach=grad('#ff355e #ff6132 #ffbc38','h'),hot=grad('#8b21ef #ec107e #ff4439','d'),melon='#ffcc9e'
let wave='M144 39C435 19 522 75 771 49S1240 52 1464 37Q1636 26 1780 53C1877 71 1854 194 1758 187Q1480 158 1271 181T828 179Q657 154 431 184Q309 201 140 179C49 168 46 46 144 39Z'
p(wave,peach)
clip(wave);p('M62 79Q122 3 466 49T1023 39T1476 74T1859 40V209H58Z',hot)
p('M61 87Q98 6 377 55T890 57T1390 46T1873 56V169Q1699 163 1336 173T748 162Q552 155 415 179T76 165Z',violet)
p('M1520 41Q1660 96 1617 191L1899 199V22Z',hot)
p('M66 26H309Q235 110 304 193H62Z',white)
end()
logo(170,110,160);pair(311,737,111,25,W,'#ffbe92',6,false,33,'#ff8b4f')
let bubble='M851 32C954 13 1120 18 1172 53S1165 180 1068 196C941 218 792 191 769 139S788 45 851 32Z'
p(bubble,hot,'#ffb793',2)
clip(bubble);for(let i=0;i<13;i++)p('M750 '+(40+8*i)+'Q1015 '+(-40+2*i)+' 1220 '+(67+2*i),'none',W,1,.16)
p('M767 77Q1062 217 1227 90V233H767Z',grad('#ff534733 #ffb634'));end()
txt(977,66,team,32,W,6,293);txt(975,122,sc,70,W,6,279);txt(971,171,ov+' OV',26,'#30064a',6,180)
bowl(1220,1540,112,W,melon,6,false,34,'#ff955e')
txt(1712,88,'CRR  '+crr,30,W,6,196);txt(1717,138,needLine,29,W,6,196)
flare(634,56,129,'#ff794a')
}
if(index===2){
const wine=grad('#29062f #5c1461 #2c083c'),pr=grad('#632273 #2c073b #50114b','h'),cream='#fff6df'
let body='M81 81Q115 80 118 48H1802Q1805 80 1839 81V151Q1805 152 1802 184H118Q115 152 81 151Z'
p(body,pr,gold,4)
clip(body);for(let n=0;n<106;n++){let x=70+17*n;p('M'+x+' 46q0 17 9 20q8 -3 8 -20m-17 140q0 -17 9 -20q8 3 8 20','none',gold,1,.19)}
for(let x of [791,1129]){e(x,115,73,97,'#2c063e',gold,2);for(let i=0;i<24;i++){group('translate('+x+' 115) rotate('+i*15+')');p('M0 0Q-15 -38 0 -83Q15 -38 0 0','none',gold,1,.46);end()}}
end()
pair(116,541,116,28,cream,A,6,false,34)
line(569,68,569,164,A,1.5);duo(655,114,'CRR',crr,cream,A,0,132,37)
let seal='M744 116Q786 80 793 49Q890 50 960 12Q1030 50 1127 49Q1134 80 1176 116Q1134 151 1127 182Q1030 182 960 219Q890 182 793 182Q786 151 744 116Z'
p(seal,wine,gold,5)
group('translate(960 116) scale(.953 .91) translate(-960 -116)');p(seal,'none',gold,1.3);end()
txt(960,71,team,31,cream,5,294);txt(960,123,sc,60,goldFace,0,292);txt(960,168,ov+' OV',24,cream,0,235)
for(let x of [799,1121,569,1344,1634])p('M'+x+' 105l7 11 -7 11 -7 -11Z',goldFace)
duo(1261,114,chaseNeed?'NEED':metric,chaseNeed?need+' OFF '+remaining:metricValue,cream,A,0,150,40)
line(1344,68,1344,163,A,1.5)
bowl(1365,1617,116,cream,A,1,false,38)
p('M1641 116Q1666 103 1666 73H1793Q1793 96 1823 100V132Q1793 136 1793 159H1666Q1666 129 1641 116Z',cream,gold,2);logo(1736,116,155)
flare(960,15,91,'#ffe4af');flare(1336,184,170,'#ffcc78')
}
if(index===3){
const blue=grad('#1370ff #042cbd #001376 #002bcd'),chrome=grad('#f7fdff #a9caff #f2fcff #86b2ef #f6ffff'),sky='#86eaff'
let body='M64 65Q144 40 339 48H1581Q1776 40 1856 65L1802 150Q1792 168 1720 168H200Q128 168 118 150Z'
p(body,blue,silver,4);clip(body)
p('M46 30H351Q219 101 355 182H46Z',chrome,silver,4)
p('M320 42Q220 107 333 173H743L774 38Z',grad('#062998 #010d4a','h'),silver,2)
p('M1160 39L1210 174H1598Q1699 109 1601 41Z',grad('#020d42 #093891','h'),silver,2)
p('M65 50H1869V78Q1525 141 960 91T65 109Z',grad('#ffffff66 #fff0'))
end()
logo(188,106,170)
pair(310,704,108,25,W,sky,1,true,37,sky)
bowl(1216,1545,108,W,sky,1,true,37,sky)
txt(1711,82,'CRR  '+crr,30,W,1,150);txt(1716,132,metric+'  '+metricValue,29,W,1,143)
p('M177 166L255 225H1665L1743 166Z',grad('#15285b #020b35'),silver,2)
txt(380,195,subrate,25,W,0,207);txt(626,195,chase,25,W,1,245)
e(960,111,239,98,grad('#0672fb #fff #53689e #f9ffff #257bff','d'),'#bfeaff',2)
e(960,111,229,90,blue,N,3)
e(960,111,220,83,'none','#5cceff',1,.8)
p('M741 91Q921 135 1179 91C1129 -2 793 -2 741 91Z',grad('#49b9ff99 #fff0'))
txt(960,62,team,34,W,4,287);txt(960,119,sc,73,chrome,4,310);txt(960,172,ov+' OV',26,W,0,213)
flare(754,66,66,'#6defef');flare(1161,143,85,'#64e1ff');flare(1641,47,125,'#6eeaff')
}
if(index===4){
let blue='#0744ae',icy='#0a3372',mid='#1061b1'
r(74,51,1772,128,grad('#fffffffa #e9faffed #bde6ffea'),64,W,3)
p('M149 175Q485 136 868 168T1760 170Q831 195 149 175', '#ffffff70')
logo(195,115,175)
p('M362 37H748Q806 37 778 92L744 158Q728 192 682 192H331Q281 192 298 143L328 66Q338 37 362 37Z',grad('#0fcfff #145ad5 #04266f','d'),W,3)
p('M357 40H733Q782 38 780 67Q594 40 309 128L331 62Q339 41 357 40Z','#ffffff33')
txt(443,93,team,37,W,6,193);txt(435,143,ov+' OV',32,W,6,156)
line(567,64,536,168,W,2)
txt(650,115,sc,62,W,6,167)
pair(793,1226,115,27,icy,mid,6,false,34,blue)
line(1254,72,1254,158,mid,1.4,.42)
bowl(1280,1587,115,icy,blue,6,false,34,blue)
r(1618,58,220,114,grad('#2178d7 #002868'),57,'#fff',2)
txt(1724,91,'CRR  '+crr,29,W,6,180);line(1644,115,1804,115,'#8cdfff')
txt(1723,140,needLine,29,W,6,196)
flare(537,37,166,'#93faff')
}
if(index===5){
let plum='#55134c',clay='#9f2467',cerise=grad('#6c1565 #da2779 #691663','d'),rose=grad('#ff998b #fff0c8 #eb7285 #944483 #ffd2bb #ffc887','h')
let shell='M69 115C69 67 109 44 211 38C396 29 548 39 688 57Q911 81 1110 53Q1712 4 1813 68C1877 111 1840 175 1762 182C1492 209 1312 170 1080 170S660 192 425 190C179 188 69 192 69 115Z'
p(shell,grad('#fff1eb #fefaff #e3d9f7','d'),rose,4);clip(shell)
for(let j=0;j<20;j++)stroke('M73 '+(75+j*4)+'Q221 '+(246+j*3)+' 644 '+(104+j*7)+'T1825 '+(100+j*7),'#fe72bd',1.1,.18)
p('M100 174Q291 131 488 168T1053 149T1438 163T1867 129L1854 217H83Z',rose,'none',1,.46)
p('M287 16Q394 102 294 218H16V0Z',white,rose,4)
p('M1602 23Q1505 153 1656 204H1920V32Z',cerise,rose,4)
end()
logo(210,112,183)
pair(367,748,112,23,plum,clay,1,false,37,clay)
bowl(1192,1514,111,plum,clay,6,false,34,clay)
txt(1704,89,'CRR  '+crr,28,W,6,192);txt(1708,138,needLine,29,W,6,196)
p('M694 41Q811 15 941 59C1110 118 1109 212 1266 183Q1101 250 949 167T694 41Z',rose)
p('M698 179C872 214 1023 -20 1231 46Q1066 76 1027 146T698 179Z',cerise)
let petal='M779 132C779 58 857 17 979 17C1091 17 1158 55 1158 106C1158 169 1070 212 960 212C857 212 779 190 779 132Z'
p(petal,grad('#ef398b #9d136e #52175e','d'),rose,5)
clip(petal)
for(let i=0;i<15;i++)stroke('M774 '+(153+3*i)+'Q952 '+(312-2*i)+' 1185 '+(83+i*6),'#ffbb99',1,.28)
p('M753 20H1169V42Q1057 103 753 101Z',grad('#fff6 #fff0'));end()
txt(966,62,team,33,W,6,253)
txt(966,120,sc,70,W,6,290);txt(966,175,oText,27,'#ffdfae',0,192)
silk(1042,23,'#ffc394',145);silk(465,38,'#ff9ca2',99)
}
if(index===6){
let sea='#033952',ice='#efffff',blue='#075883'
let shell='M75 117Q75 49 165 49H1755Q1845 49 1845 117Q1845 183 1755 183H165Q75 183 75 117Z'
p(shell,grad('#f5fffff9 #f4fdfdeb #a8d9eecf #e4f4fcf0'),W,3)
clip(shell);p('M0 0H1950V121Q1440 84 1126 113T50 109Z','#ffffff42');p('M1528 188Q1585 136 1555 44H1920V189Z',grad('#11669b #01385a'),W,2);end()
logo(189,116,172);line(296,79,296,153,blue,1.7)
pair(315,724,116,27,sea,blue,6,false,35,'#0375a2')
bowl(1186,1527,116,sea,blue,6,false,35,'#008eb1')
rate(1644,115,'CRR',crr,W,'#92f0ff',111,6);if(chaseNeed){txt(1778,94,'NEED',21,'#92f0ff',6,140,'middle',1.6);txt(1778,140,need+' OFF '+remaining,28,W,6,150)}else rate(1761,115,metric,metricValue,W,'#92f0ff',107,6)
line(1703,73,1703,158,'#77defc',1.4)
let gem='M770 56L843 22H1077L1150 56L1180 115L1145 178L1078 210H842L775 178L740 115Z'
p(gem,grad('#004e86 #078cbb #003975 #0d659c','d'),W,3)
clip(gem)
for(let k of [1,-1]){group('translate(960 0) scale('+k+' 1)');p('M110 22L147 109 211 57Z','#2ce6ff62');p('M147 109L230 130 187 58Z','#92f9ff77');p('M147 109L167 177 225 123Z','#0f2f7977');p('M147 109L112 200 169 180Z','#00dfff44');stroke('M117 15L147 109 213 59M147 109L225 123M147 109L112 205M147 109L188 187','#b2ffff',1,.55);end()}
p('M729 69Q992 127 1192 55V-3H727Z','#ffffff1c');end()
txt(960,61,team,36,W,6,272);txt(960,121,sc,70,W,6,270);txt(960,177,fullOvers,27,'#bdffff',0,220)
silk(1075,23,'#56f9ff',120);silk(768,167,'#99dfff')
}
// Dedicated over ribbon. Wides and no-balls retain their own spaces.
let y=[196,212,212,195,211,212,212][index],x=[1210,1192,1200,1206,1140,1188,1194][index]
let tone=['#0b1b37','#480a65','#421044','#061854','#033b88','#851750','#004565'][index]
let edge=[gold,'#ffa569',gold,silver,'#dfffff','#ffb6d8','#a3faff'][index]
if(index!==0&&index!==3){
 const path=index===2?'M1174 184H1701L1668 238H1208Z':'M'+(x-25)+' 181H'+(x+498)+'q-12 59 -65 59h-373q-45 0 -60 -59Z'
 p(path,grad(tone+' '+B,'h'),edge,2)
}
const v=raw.thisOver||[],many=v.length>10
const cells=v.slice(-10),n=Math.max(6,cells.length),cell=306/n
txt(x+67,y,many?'LAST 10':'THIS OVER',24,W,1,124,'middle',1)
for(let j=0;j<n;j++){
 const cx=x+145+cell*(j+.5),z=Math.min(40,cell-4),t=cells[j]
 const wkt=t==='W'||t==='OUT'||/^\d+W$/.test(t||''),hit=t==='4'||t==='6'
 e(cx,y,z/2,z/2,wkt?'#d50b44':hit?A:t?'#ffffff16':'none',t?'#fffb':'#fff5',1.7)
 if(t)txt(cx,y,t==='0'?'•':t,Math.min(28,z*.85),hit?N:W,1,z-3)
}
end()
}else{
const dark=['#061530','#250638','#26072d','#030d35','#eaf5ff','#fff3f9','#f0fbff'][index]
const light=index>=4
const inkText=['#f7faff','#fff6fd','#fff8df','#f6fcff','#062e68','#521245','#052f4a'][index]
const accent=['#ffdc86','#ffb475','#ffda84','#7deeff','#0759ac','#a51d64','#026887'][index]
const muted=['#c8d8f8','#efcef8','#e7cded','#bacdff','#295a8e','#86466e','#255f75'][index]
const top=[grad('#203e71 #061333'),grad('#8f1294 #e41b76 #ff6c35','h'),grad('#74206e #36083f'),grad('#358bff #0b39cc #081078'),grad('#10a6ed #0747ba #002569','d'),grad('#74175d #ca2a78 #8e195b','h'),grad('#046588 #063362 #007aa1','d')][index]
const surface=[grad('#172f55 #051631 #091324'),grad('#47055c #280a47 #1f0633'),grad('#451048 #210629 #360a38'),grad('#0e286c #030b26 #081743'),grad('#fbffff #ecf8ff #d8eafa'),grad('#fffbfd #fff2f7 #f1dded'),grad('#f6ffff #e3f6ff #d2eef4')][index]
const rim=[foilOrGold(),grad('#ffb742 #ff2061 #b651ff','h'),gold,silver,'#92dcff',grad('#ffd1ab #f78a9d #b84683 #ffc7b0','d'),silver][index]
function foilOrGold(){return grad('#bc7c26 #ffe396 #fff4cd #b57326 #ffdf73 #fffcdd','h')}
const matte=light?'#051838':'#ffffff',titleFont=[1,6,5,4,6,6,3][index]
function outline(w,h){
 const u=Math.min(h/2,62)
 return [
 'M0 0H'+w+'L'+(w-22)+' '+(h-25)+' '+(w-49)+' '+h+'H49L22 '+(h-25)+'Z',
 'M48 8Q'+(w*.2)+' -8 '+(w*.5)+' 7T'+(w-35)+' 6Q'+w+' 10 '+w+' 58V'+(h-56)+'Q'+w+' '+h+' '+(w-65)+' '+h+'H82Q0 '+h+' 0 '+(h-60)+'V60Q0 12 48 8Z',
 'M0 38Q34 35 38 0H'+(w-38)+'Q'+(w-34)+' 35 '+w+' 38V'+(h-38)+'Q'+(w-34)+' '+(h-35)+' '+(w-38)+' '+h+'H38Q34 '+(h-35)+' 0 '+(h-38)+'Z',
 'M0 27Q'+(w*.17)+' -10 '+(w*.47)+' 5Q'+(w*.82)+' -10 '+w+' 27L'+(w-28)+' '+(h-33)+'Q'+(w-30)+' '+h+' '+(w-110)+' '+h+'H110Q32 '+h+' 28 '+(h-33)+'Z',
 'M'+u+' 0H'+(w-u)+'Q'+w+' 0 '+w+' '+u+'V'+(h-u)+'Q'+w+' '+h+' '+(w-u)+' '+h+'H'+u+'Q0 '+h+' 0 '+(h-u)+'V'+u+'Q0 0 '+u+' 0Z',
 'M0 74Q0 0 127 0H'+(w-127)+'Q'+w+' 0 '+w+' 74V'+(h-57)+'Q'+w+' '+h+' '+(w-127)+' '+h+'H132Q0 '+h+' 0 '+(h-57)+'Z',
 'M0 59L46 0H'+(w-46)+'L'+w+' 59V'+(h-49)+'L'+(w-58)+' '+h+'H58L0 '+(h-49)+'Z'
 ][index]
}
// One clipping boundary and one fixed logo area per card.
function frame(x,y,w,h,title,tag=''){
 group('translate('+x+' '+y+')')
 let shape=outline(w,h)
 p(shape,surface,rim,4);clip(shape)
 r(0,0,w,88,top)
 if(index===0){lines(0,0,60,W,-40,89,1,12,.09);p('M0 0H37L10 88H0Z',gold);if(!state.__board)p('M'+(w-278)+' 0h18l-36 88h-18Z',gold)}
 if(index===1||index===5){
   for(let j=0;j<8;j++)stroke('M-10 '+(41+j*6)+'Q'+w*.4+' '+(-42+j*6)+' '+w+' '+(88+j*3),W,1.2,.19)
   p('M0 '+(h-24)+'Q'+w*.39+' '+(h+2)+' '+w*.7+' '+(h-14)+'T'+w+' '+(h-10)+'V'+h+'H0Z',rim)
 }
 if(index===2){for(let u of [45,w-62,w*.49])motif(u,27,1.1,'#ffda9a',26,.16)
 for(let i=26;i<w-30;i+=28)stroke('M'+i+' '+(h-2)+'q14 -22 28 0',gold,1,.52)}
 if(index===3||index===4){p('M0 0H'+w+'V46Q'+(w/2)+' 87 0 36Z','#ffffff20')
 for(let z=0;z<6;z++)stroke('M0 '+(h-z*3)+'Q'+w*.5+' '+(h+6)+' '+w+' '+(h-19+z*4),index===3?'#47c7ff':'#097ded',1,.4)}
 if(index===6){for(let a=0;a<8;a++)p('M'+(a*149)+' 0l65 83 118 -90Z',a%2?'#2ddaff24':'#91f7ff1d')}
 const badge='M'+(w-220)+' 0H'+w+'V89H'+(w-257)+(index===4||index===5?'Q'+(w-273)+' 23 '+(w-220)+' 0':'Z')
 if(!state.__board){p(badge,white,rim,2);logo(w-132,46,158)}
 line(0,88,w,88,rim,3,1);end()
 const titleW=tag?w*.48:w-346
 l(59,46,title,index===2?34:39,W,titleFont,titleW,.4)
 if(tag)rt(w-289,46,tag,28,'#ffffff',1,w-titleW-368,1)
 if(index!==5)silk(w*.43,88,light?'#bafaff':A,104)
}
const label=(x,y,v,w)=>txt(x,y,v,22,muted,1,w,'middle',1.4)
const bar=(x,y,w)=>r(x,y,w,2,matte,1,'none',1,.18)
function rowstats(y,w,vs){
 vs=vs.filter(v=>str(v[1]))
 if(!vs.length)return
 const step=(w-100)/vs.length
 vs.forEach(([a,v],j)=>{
 const cx=50+(j+.5)*step
 if(j)line(50+j*step,y-32,50+j*step,y+36,matte,1.5,.25)
 label(cx,y-23,a,step-16);txt(cx,y+18,v,39,inkText,0,step-22)
 })
}
const fmtOver=v=>v?.overs??overFromBalls(v?.balls)
const figure=v=>v?.wickets!=null&&v?.runs!=null?v.wickets+'/'+v.runs:''
const economy=v=>v?.economy??rateOf(v?.runs,v?.balls??ballsOf(v?.overs))
const teamFor=v=>str(v?.team)||''
const cleanJoin=(...parts)=>parts.map(str).filter(Boolean).join('   •   ')
const info=[state.stage,state.tournament,state.ground,state.date,state.time].map(str).filter(x=>x&&x!=='Match')
const detail=cleanJoin(...new Set(info))
const teams=cleanJoin(state.teamA,state.teamB)
if(state.__board){
 const b=state.__board,w=b.hero?1006:1320,h=b.hero?290:169+b.rows.length*48
 frame((1920-w)/2,b.hero?438:414-h/2,w,h,b.title,'')
 rt(w-58,46,b.tag,26,W,1,w*.45)
 if(b.hero){
  l(64,149,b.hero,45,inkText,6,470);l(64,213,b.team,29,muted,1,476)
  b.stats.forEach(([k,v],i)=>{const dx=405/b.stats.length,x=548+(i+.5)*dx
   label(x,151,k,dx-8);txt(x,201,v,41,accent,0,dx-10)})
 }else{
  r(45,101,w-90,46,top,6)
  ;[b.heads,...b.rows].forEach((row,j)=>{
   let x=45,y=124+j*48
   if(j%2)r(x,y-23,w-90,46,matte,4,'none',1,.08)
   row.forEach((v,n)=>{let dw=(w-90)*b.widths[n],c=!j?W:n===0?accent:inkText
    if(n===1)l(x+8,y,v,j?31:24,c,1,dw-16)
    else txt(x+dw/2,y,v,j?32:24,c,j?0:1,dw-10)
    x+=dw})
  })
 }
 end()
}else if(card==='xi'||/^i[1-4]$/.test(card)){
 const xi=card==='xi',a=xi?null:state.innings[card[1]]
 const title=xi?'PLAYING XI':a.title.toUpperCase()+'   /   '+display(a.score)+'   ('+display(a.overs)+' OV)'
 const left=xi?state.xiA:a.batting,right=xi?state.xiB:a.bowling
 const count=Math.max(1,left.length,right.length),height=Math.min(49,550/count)
 const w=1760,h=179+count*height+53
 frame(80,Math.round((778-h)/2)+13,w,h,title,xi?detail:cleanJoin(a.team,a.extras!=null?'EXTRAS '+a.extras:''))
 for(let j=0;j<2;j++){
  let rows=j?right:left,teamName=xi?(j?state.teamB:state.teamA):(j?a.versus:a.team)
  const x=43+j*849,wide=824
  r(x,101,wide,56,top,9)
  l(x+22,129,xi?teamName:(j?'BOWLING':'BATTING'),32,W,1,xi?wide-44:202,.7)
  if(!xi)rt(x+wide-19,129,teamName,31,W,1,wide-255)
  const cols=j?['O','M','R','W','ECON']:['R','B','4s','6s','SR']
  const xp=[441,516,590,662,762]
  if(!xi){l(x+17,176,'PLAYER',22,muted,1,365,1.3);cols.forEach((v,i)=>txt(x+xp[i],176,v,22,muted,1,76))}
  rows.forEach((row,n)=>{
   const cy=(xi?172:194)+(n+.5)*height,z=Math.min(33,height*.74)
   if(n%2===0)r(x,cy-height/2+1,wide,height-1,matte,4,'none',1,.065)
   if(xi){txt(x+44,cy,String(n+1).padStart(2,'0'),27,accent,1,57);l(x+91,cy,player(row),z,inkText,6,wide-113)}
   else{
    const vals=j?[fmtOver(row),row.maidens,row.runs,row.wickets,economy(row)]:row.status==='YET_TO_BAT'?['—','—','—','—','—']:[row.runs,row.balls,row.fours,row.sixes,row.sr??row.strikeRate??rateOf(row.runs,row.balls,100)]
    const star=!j&&(row.status==='NOT_OUT'||row.out===false||row.striker)&&row.status!=='YET_TO_BAT'
    l(x+15,cy,player(row)+(star?' *':''),z,inkText,1,382)
    vals.forEach((v,i)=>txt(x+xp[i],cy,display(v),z,i===(j?3:0)?accent:inkText,1,i===4?100:65))
   }
  })
 }
 line(w/2,107,w/2,h-20,matte,2,.19);end()
}else if(['striker','partner','bowler','last','newbat','newbowl','retbowl'].includes(card)){
 const bowl=['bowler','last','newbowl','retbowl'].includes(card),v=state[card]
 let title={striker:'STRIKER',partner:'NON-STRIKER',bowler:'CURRENT BOWLER',last:'PREVIOUS BOWLER',newbat:'NEW BATSMAN',newbowl:'NEW BOWLER',retbowl:'RETURNING BOWLER'}[card]
 const cr=(card==='newbat'||card==='newbowl')&&v.career&&(v.career.matches!=null||v.career.runs!=null||v.career.wickets!=null)?v.career:null
 frame(bowl?790:80,427,1050,327,title,cr?cleanJoin(teamFor(v),'CAREER RECORDS'):teamFor(v))
 if(bowl)ball(85,151,accent,1.58);else bat(85,151,accent,1.55)
 l(130,149,v.name,51,inkText,1,598)
 rt(991,149,cr&&!bowl?cr.runs+' RUNS':cr&&bowl?cr.wickets+' WKTS':bowl?figure(v):v.runs+' ('+v.balls+')',54,accent,0,237)
 bar(52,202,946)
 rowstats(256,1050,cr&&bowl?[['CAREER MATCHES',cr.matches],['CAREER RUNS',cr.runs],['THIS MATCH',figure(v)],['OVERS',fmtOver(v)]]:cr?[['CAREER MATCHES',cr.matches],['CAREER WICKETS',cr.wickets],['THIS MATCH',v.runs+' ('+v.balls+')'],['FOURS',v.fours],['SIXES',v.sixes]]:bowl?[['OVERS',fmtOver(v)],['MAIDENS',v.maidens],['ECONOMY',economy(v)],['DOTS',v.dots]]:[['RUNS',v.runs],['BALLS',v.balls],['FOURS',v.fours],['SIXES',v.sixes],['STRIKE RATE',rateOf(v.runs,v.balls,100)]])
 end()
}else if(card==='preview'){
 frame(250,281,1420,400,'MATCH PREVIEW',str(state.tournament)||str(state.stage)==='Match'&&''||'')
 txt(710,146,str(state.stage)==='Match'?'':str(state.stage),33,muted,0,1220)
 txt(338,224,state.teamA,58,inkText,1,538);txt(1082,224,state.teamB,58,inkText,1,538)
 e(710,224,55,55,top,rim,3);txt(710,224,'VS',38,W,4,78)
 bar(80,301,1260)
 txt(710,345,cleanJoin(state.ground,state.date,state.time)||str(state.toss)||str(state.tournament)||teams,35,accent,6,1250)
 end()
}else if(card==='stand'){
 const v=state.stand
 frame(245,451,1430,305,'CURRENT PARTNERSHIP',state.battingTeam)
 for(let i=0;i<2;i++){
 const x=i?1167:263,contrib=i?v.partB:v.partA
 txt(x,contrib!=null?161:188,i?v.b:v.a,41,inkText,1,392)
 if(contrib!=null)txt(x,224,contrib+' RUNS',33,accent,1,361)
 }
 for(let x of [489,941])line(x,122,x,260,matte,2,.24)
 txt(715,165,v.runs+' RUNS',56,accent,0,405)
 if(v.balls!=null)txt(715,232,'OFF '+v.balls+' BALLS',32,inkText,0,381)
 end()
}else if(card==='need'){
 frame(310,481,1300,271,'RUNS NEEDED',state.battingTeam)
 txt(650,152,need+' RUNS FROM '+remaining+' BALLS',54,accent,0,1146)
 txt(650,223,cleanJoin('TARGET '+tar,'CRR '+crr,rrr&&'RRR '+rrr),32,inkText,0,1096)
 end()
}else if(card==='ticker'){
 const ticker=str(raw.ticker||raw.tickerText)||str(state.result)||str(raw.summary)||str(state.toss)||detail||cleanJoin(team,sc,ov+' OV',tar?chase:'CRR '+crr)
 frame(90,573,1740,190,'MATCH UPDATE',teams)
 txt(870,138,ticker,40,inkText,1,1590);end()
}else if(card==='summary'){
 const rows=Object.values(state.innings).filter(x=>x.team&&x.score)
 const h=232+rows.length*89
 frame(302,751-h,1316,h,'MATCH SUMMARY',str(state.tournament))
 rows.forEach((v,i)=>{
 let y=140+89*i
 l(62,y,v.team,44,inkText,1,698);rt(1016,y,v.score,44,accent,0,206);rt(1251,y,v.overs!=null?v.overs+' OV':'',35,muted,1,182)
 bar(61,y+42,1192)
 })
 txt(658,h-62,state.result||raw.summary||teams,41,accent,1,1180)
 end()
}else if(card==='potm'||card==='duck'||card==='out'){
 const m=card==='potm',v=m?state.potm:state.out
 frame(278,437,1364,315,m?'PLAYER OF THE MATCH':card==='out'?'OUT BATSMAN':'DUCK',teamFor(v))
 txt(682,170,v.name,64,inkText,1,1180)
 txt(682,254,m?cleanJoin(v.detail,v.stat)||cleanJoin(v.runs!=null?v.runs+' RUNS':'',v.wickets!=null?v.wickets+' WICKETS':'')||str(state.tournament):cleanJoin((v.runs??0)+' RUNS',v.balls!=null?v.balls+' BALLS':'',v.status&&v.status!=='OUT'?v.status:''),37,accent,0,1164)
 end()
}else if(card==='recent'){
 const v=state.recent||state.out||{}
 frame(80,427,1050,327,'LAST WICKET',state.battingTeam)
 l(130,149,v.name,51,inkText,1,598);rt(991,149,(v.runs??'')+' ('+(v.balls??'')+')',54,accent,0,237)
 bar(52,202,946);txt(650,254,cleanJoin(v.how,v.fall&&'FALL OF WICKET '+v.fall),34,accent,0,946)
 end()
}else if(card==='overnow'){
 const v=state.overnow||{balls:state.raw?.thisOver||[],bowler:state.bowler?.name,total:''}
 frame(790,427,1050,327,'THIS OVER',v.bowler||'')
 txt(650,160,(v.balls||[]).join('   '),58,inkText,0,946)
 txt(650,254,(v.total??'')+' RUNS THIS OVER',34,accent,0,946)
 end()
}else throw Error('Unknown SixCast card')
}
return '<svg width="1920" height="1080" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;pointer-events:none"><defs>'+defs+'</defs><g style="filter:drop-shadow(0 4px 4px #0005)">'+s+'</g></svg>'
}
return {graphic,ready}
})()
