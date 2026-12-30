/* SixCast Club T10 • canvas renderer. No feed or controller credentials. */
'use strict';
(()=>{
const root=new URL('.',document.currentScript.src)
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k)
const arr=x=>Array.isArray(x)?x:[]
const good=x=>(typeof x==='string'&&!!x.trim()&&!/^(undefined|null|nan|n\/a|not available)$/i.test(x.trim()))||Number.isFinite(x)
const txt=x=>good(x)?String(x).trim().replace(/\s+/g,' ').slice(0,160).toUpperCase():'–'
const num=x=>good(x)&&Number.isFinite(+x)?+x:null
const join=(...a)=>a.filter(good).join('    /    ')
const overs=b=>num(b)==null?null:Math.floor(b/6)+'.'+b%6
const legal=o=>/^(\d+)(\.[0-5])?$/.test(String(o))?Math.floor(o)*6+Math.round((o%1)*10):null
const rate=(r,b,m=6,p=2)=>num(r)!=null&&num(b)>0?(m*r/b).toFixed(p):'–'
const total=r=>r.total??([r.catches,r.runOuts,r.stumpings].some(z=>num(z)!=null)?[r.catches,r.runOuts,r.stumpings].reduce((a,x)=>a+(num(x)||0),0):null)
const short=x=>txt(x).split(' ').filter(t=>t.length>2)[0]||txt(x)
function splitTeam(id){
 const a=txt(id).split(' ');if(a.length===1)return [abbr(id),a[0]]
 return [a.slice(0,-1).join(' '),a.at(-1)]
}
let c,t,logo,D,meta,now,battingTeam,opponent,league,score,before,change,wickAge
const logos=new Map()
let cup,loaded
function ready(){
 if(!loaded)loaded=Promise.all([image('emblem.png'),image('cup.png'),(async()=>{try{const face=new FontFace('VKGO','url("'+((window.VG_ASSETS&&VG_ASSETS['fonts/Oswald-Bold.ttf'])||new URL('fonts/Oswald-Bold.ttf',root))+'")');document.fonts.add(await face.load())}catch{}})(),...Object.entries({B:'BarlowCondensed',S:'SpaceGrotesk',M:'Montserrat',I:'Inter'}).map(async([k,f])=>{try{
 const face=new FontFace('VKG'+k,'url("'+((window.VG_ASSETS&&VG_ASSETS['fonts/'+f+'_700Bold.ttf'])||new URL('fonts/'+f+'_700Bold.ttf',root))+'")')
 document.fonts.add(await face.load())
 }catch{}})]).then(([img,cupImg])=>{logo=img;cup=cupImg}).catch(e=>{loaded=null;throw e})
 return loaded
}
async function image(file){const im=new Image();im.src=(window.VG_ASSETS&&VG_ASSETS[file])||new URL(file,root);await im.decode();return im}
function teamInfo(id){const z=meta.teams;return own(z,id)?z[id]:{}}
function abbr(id,code){
 const a=txt(id).split(' ')
 return txt(code||teamInfo(id)?.code||(a.length>1?a.map(s=>s[0]).join(''):a[0])).slice(0,5)
}
function color(id){return txt(id)===txt(D.teamB||opponent)?sky:gold}
function crest(id,x,y,s){
 const mark=teamInfo(id)?.crest,img=logos.get(mark)
 if(img){const k=s/Math.max(img.width,img.height);c.drawImage(img,x-k*img.width/2,y-k*img.height/2,k*img.width,k*img.height);return}
 move(x,y,()=>{
 const f=color(id)
 P('M0 -50L44 -36L39 13L0 50L-39 13L-44 -36Z',f,W,2.5)
 P('M0 -41L35 -30L30 9L0 39L-30 9L-35 -30Z',night)
 P('M-27 13L-17 22L21 -23L10 -27Z',f+'55')
 T(abbr(id),0,-3,38,W,'B','center',62,.06)
 },s/100)
}
function bind(d){
 D=d||{};meta=D.clubT10||D.aqua||{};now=D.innings?.[D.inn]||{}
 battingTeam=D.battingTeam||now.team||D.teamA;opponent=D.opponent||now.versus||D.teamB
 league=meta.tournament||D.tournament||D.stage||'VEKRA HINDU CUP S5 • FINAL';score=now.score
}
const W='#ffffff',N='#2e0511',min=Math.min,max=Math.max,pi=Math.PI;
function ease(a){a=max(0,min(1,a));return a*a*(3-2*a)}
function out(a){return 1-(1-max(0,min(1,a)))**4}
function save(fn){c.save();fn();c.restore()}
function move(x,y,fn,sc=1,sy=sc){save(()=>{c.translate(x,y);c.scale(sc,sy);fn()})}
function fade(a,fn){if(a>.001)save(()=>{c.globalAlpha*=min(a,1);fn()})}
function grad(x,y,u,v,...cols){let z=c.createLinearGradient(x,y,u,v);cols.forEach((v,i)=>z.addColorStop(i/(cols.length-1),v));return z}
const v=(a,b,...z)=>grad(0,a,0,b,...z),h=(a,b,...z)=>grad(a,0,b,0,...z);
function shape(p,f,b,w=1){if(f){c.fillStyle=f;c.fill(p)}if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke(p)}return p}
const P=(p,...a)=>shape(new Path2D(p),...a)
function R(x,y,w,h,r,...a){let p=new Path2D();if(p.roundRect)p.roundRect(x,y,w,h,r);else p.rect(x,y,w,h);return shape(p,...a)}
function C(x,y,r,...a){let p=new Path2D();p.arc(x,y,r,0,2*pi);return shape(p,...a)}
function L(x,y,x2,y2,f,w=1){P('M'+x+' '+y+'L'+x2+' '+y2,null,f,w)}
function arc(x,y,r,a,b,col,w){let p=new Path2D();p.arc(x,y,r,a,b);shape(p,null,col,w)}
function mask(p,fn){save(()=>{c.clip(p);fn()})}
function T(s,x,y,sz,f=W,font='B',al='center',width=999,sl=0){s=txt(s);c.font=sz+'px VKG'+font;let m=c.measureText(s);let k=min(1,width/m.width);save(()=>{c.translate(x,y);c.transform(k,0,-sl,1,0,0);c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=f;c.fillText(s,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)})}
const mango='#ffdf58',mint='#ffc447',iris='#fde2e3',ink='#4b0915';
const span=(a,b)=>ease((t-a)/(b-a)),between=(a,b,d,e)=>span(a,b)-span(d,e);
let compact=0,promo=0;
function glow(x,y,w,b,col){
move(x,y,()=>{let f=c.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');R(-1,-1,2,2,0,f)},w,b)}
function mark(x,y,w){c.drawImage(logo,x-w/2,y-w*.145,w,w*.291)}
function bevel(x,y,w,b,k=13){return new Path2D('M'+(x+k)+' '+y+'h'+(w-2*k)+'l'+k+' '+k+'v'+(b-2*k)+'l-'+k+' '+k+'h-'+(w-2*k)+'l-'+k+' -'+k+'v-'+(b-2*k)+'Z')}
function shell(x,y,w,b,col,sub,top='#fde2e3'){
let p=bevel(x,y,w,b,11);move(0,4,()=>shape(p,'#2e051176'));shape(p,col,top,1.7);
mask(p,()=>{R(x,y,w,4,0,sub);R(x,y+b-4,w,4,0,sub);L(x,y+b-7,x+w,y+b-7,'#ffffff32',1)});return p}
function shine(p,q,x,w,col='#ffffff3d'){if(q<=0||q>=1)return;mask(p,()=>{let a=x-110+(w+320)*q;let z=grad(a-104,280,a+95,345,'#ffffff00',col,'#ffffff00');R(a-210,0,420,420,0,z)})}
function seam(x,a=267,b=354){R(x,a,1.6,b-a,0,v(a,b,'#fde2e300','#fde2e3be','#fde2e300'))}
function batmark(x,y,sz=1){move(x,y,()=>{c.rotate(.63);R(-5,-6,10,22,2,mango);R(-1.8,-18,3.6,11,1,W);R(-5,6,10,3,0,'#d08220')},sz)}
function speed(x,y,a,col,n=6){move(x,y,()=>{for(let i=0;i<n;i++){P('M'+(i*9)+' 0l34 47 -34 47h3l35 -47l-35 -47Z',col)}},a,1)}
function edgemesh(x,y,dir=1){move(x,y,()=>{
 for(let i=0;i<12;i++){P('M'+(-30+i*9)+' -8Q'+(8+i*7)+' 67 '+(123+i*13)+' 116',null,'#fde2e329',1.3)}
 for(let i=0;i<19;i++)for(let j=0;j<7;j++){let s=1.45*(1-i/22);C(5+i*9+j*5,38+j*9,s,'#fde2e356')}
 },dir,1)}
function anchor(){
 let p=shell(65,256,439,110,h(65,504,'#8b121d','#650d18','#4d0a15','#94131e'),h(65,504,'#ff49b9','#fff4b9','#fdc132','#fbd8d9'));
 mask(p,()=>{
 glow(117,355,186,102,'#e38288ae');edgemesh(65,256);
 P('M274 370L346 253H505V370Z',h(283,505,'#600c18','#680d19','#b5353f'));
 for(let i=0;i<4;i++){L(286+i*7,370,349+i*7,251,'#fde2e350',1.4)}
 P('M69 361L101 334L190 364Z','#f9349a55');
 glow(399,264,106,42,'#fde2e368')
 })

 const [a,b]=splitTeam(battingTeam)
 crest(battingTeam,126,311,97)
 T(a,245,291,24,'#fde2e3','M','center',129);T(b,240,334,39,W,'I','center',133,.065)
 T(txt(now.overs)+'  OV',407,340,26,mango,'I','center',129)
 shine(p,span(.35,1.22),75,409)
}
function cap(){
 let p=P('M80 256L101 218H282L310 256Z',h(78,310,'#89121d','#510a16','#450814','#6e0e19'),'#f5b7ba',1.5);
 P('M84 252L104 221H123L104 252Z','#d6676e');P('M278 221L301 252H294L272 221Z','#e150ac');
 mark(195,237,119)
}
function body(){
 let w=1359*(1-compact)
 if(w<2)return;
 let p=shell(479,256,w+21,110,h(484,1840,'#6f0e1a','#440814','#660d18','#410813','#570b16','#85111d'),h(480,1858,'#fb67d0','#e38288','#fde2e3','#ffc447','#ffc447'));
 mask(p,()=>{
 glow(710,254,406,69,'#eb979c8a');glow(1260,364,403,52,'#d6676e88');glow(1810,320,191,85,'#e07b818a')
 for(let i=0;i<22;i++){let x=516+69*i;P('M'+x+' 255l-86 111h20l97 -111Z','#fff7ff05')}
 edgemesh(1860,256,-1);
 P('M898 260L918 360L1074 360L1094 260Z',v(260,364,'#a3202b','#83111c','#7a101b'))
 P('M898 260L918 360M1094 260L1074 360',null,'#fde2e38c',1.5)
 P('M1364 361L1404 260H1877V362Z',h(1364,1859,'#640d18','#80111c','#730f1a'))
 for(let j=0;j<4;j++)L(1367+j*5,363,1407+j*5,258,'#ffc44758',1.3)
 edgemesh(1864,250,-1);glow(1861,306,128,101,'#ffc44764')
 });shine(p,span(.66,1.61),450,1400)
}
function brandPulse(){
 let k=promo;if(!k)return;
 move(960,311,()=>{
 let extent=k*309;
 mask(R(-extent,-51,2*extent,102,0),()=>{
 P('M-350 -56H350L314 56H-317Z',h(-350,350,'#650d18','#9c1a25','#590b17','#5a0b17','#91131e','#680d19'))
 glow(0,49,327,36,'#e6898eb0')
 speed(-307,-47,1,'#fbd2d5b0',5);speed(307,-47,-1,'#ffc447a8',5);
 mark(0,0,267)
 })
 })
}
function wicket(k){
 if(k<=0)return;
 let x=960-897*k,age=wickAge;
 mask(R(x,246,1796*k,131,0),()=>{
 let p=shell(65,256,1795,110,h(65,1860,'#620c18','#e40767','#5c0c17','#440814','#6e0058','#e10057','#650d18'),h(65,1860,'#ff9f40','#ffe8a1','#ff79c6','#ffad59'));
 mask(p,()=>{
 for(let i=0;i<8;i++){
 let u=80+(i*319+age*182)%2530-290;
 T('WICKET',u,312,63,'#ff9fcd39','I','center',285,.14)
 }
 glow(960,261,388,75,'#ff5d579e')
 })
 for(let i of [-1,1])move(960,311,()=>{
 for(let j=0;j<6;j++){let u=295+26*j+(age*75%26);P('M'+u+' -51l-42 51l42 51h14l-42 -51l42 -51Z',j===1?mango:'#ffb5bd7a')}
 },i,1)
 fade(ease(age/.3),()=>{
 T('WICKET',960,318,88,'#430814','I','center',450,.115)
 T('WICKET',960,311,88,v(276,343,W,W,'#ffdf92'),'I','center',450,.115)
 })
 shine(p,ease((age-.27)/1.03),60,1800)
 })
}
const gold='#ffdb60',sky='#ffc447',soft='#fde2e3',ruby='#ff518b',paper='#fde2e3',night='#3b0713';
function chips(a,x,y,width,height,tail){
 const cells=tail?a.slice(-6):a,step=width/Math.max(6,cells.length),w=step*.83
 for(let i=0;i<Math.max(6,cells.length);i++){
 const l=good(cells[i])?txt(cells[i]):'',u=x+(i+.5)*step
 R(u-w/2,y-height/2,w,height,Math.min(6,w/3),l==='W'?'#fa1763':l==='4'||l==='6'?mango:l?'#fde2e3':'#27041035',l?null:'#e6898e',1.4)
 if(l)T(l==='0'?'•':l,u,y,height*.68,l==='W'?W:ink,'I','center',w*.89)
 }
}


function promoAt(age){
 if(age<120)return 0
 let q=(age-120)%150
 return ease(q/.55)-ease((q-3.0)/.58)
}
function size(cv){if(cv.width!==1920)cv.width=1920;if(cv.height!==1080)cv.height=1080}
function baseStrip(cv,d,age=2,opt={}){
 size(cv);bind(d);c=cv.getContext('2d')
 c.clearRect(0,884,1920,196)
 if(!good(score)||!good(battingTeam)||!good(now.overs))return false
 t=age;compact=1-out(t/.68);promo=0
 before=opt.before;change=before?ease((opt.elapsed??1)/.4):1;wickAge=opt.wicket??10
 const wick=ease(wickAge/.36)-ease((wickAge-1.8)/.5)
 save(()=>{
 c.translate(0,674)
 fade(1-wick,()=>{
 body()
 mask(R(503,249,1356*(1-compact),120,0),()=>{
 const [a,b]=splitTeam(opponent)
 T(a,1494,290,27,'#fde2e3','M','center',155);T(b,1487,333,35,W,'I','center',157,.055);crest(opponent,1633,311,94)
 const used=legal(now.overs),runs=parseInt(score),crr=now.crr??rate(runs,used)
 let chase=D.inn>=2&&num(D.need)>0&&num(D.remaining)!=null
 const projected=used&&+D.limit?Math.round(runs*6*D.limit/used):null
 const target=chase&&good(D.target)&&t%18>14.6
 const line1=target?'TARGET':chase?'NEED  '+D.need:projected!=null&&D.inn===1?'PROJECTED':'CRR'
 const line2=target?D.target:chase?'OFF  '+D.remaining:projected!=null&&D.inn===1?projected:crr
 fade(1-ease(promo*1.8),()=>{
 seam(708)
 ;[D.striker,D.partner].forEach((r,i)=>{
 const x=613+i*190
 if(!i&&r)batmark(527,290,.86)
 T(short(r?.name),x,289,31,W,'I','center',147)
 T(r?.runs,x-33,336,37,i?W:mango,'S','center',66);T('('+txt(r?.balls)+')',x+36,336,26,'#fde2e3','I','center',77)
 })
 
 })
 const z=D.bowler
 move(promo*18,0,()=>{
 T(short(z?.name),1100,290,30,W,'I','left',111)
 T(txt(z?.wickets)+'-'+txt(z?.runs),1294,290,31,mint,'S','right',76)
 T('('+txt(z?.overs??overs(z?.balls))+')',1368,290,23,'#fde2e3','I','right',68)
 chips(D.overnow?.balls||D.chips||[],1096,337,264,32,true)
 })
 if(promo>0)fade(ease((promo-.65)/.35),()=>{T(line1,575,291,21,W,'I','center',124);T(line2,575,334,23,mango,'I','center',124)})
 brandPulse()
 })
 anchor()
 })
 wicket(wick)
 })
 return true
}
const strip=(()=>{
let brand,player,pen
const digits={"4": "M2.737499999999997 103.49999999999999V56.98888888888888H-72.99999999999999V25.555555555555543L-8.820833333333326 -103.49999999999999H50.1875V25.299999999999997H73.0V56.98888888888888H50.1875V103.49999999999999ZM-34.37083333333333 25.299999999999997H2.737499999999997V-60.82222222222224Z", "6": "M0.4921348314606746 103.5Q-25.42696629213482 103.5 -41.66741573033707 94.92677070828331Q-57.907865168539324 86.35354141656663 -65.45393258426967 71.4435774309724Q-73.0 56.53361344537815 -73.0 37.39915966386555V-35.411164465786314Q-73.0 -55.042617046818734 -66.93033707865169 -70.44957983193278Q-60.860674157303364 -85.85654261704683 -45.11235955056179 -94.6782713085234Q-29.36404494382022 -103.49999999999999 0.1640449438202296 -103.49999999999999Q25.75505617977528 -103.49999999999999 40.51910112359551 -97.5360144057623Q55.28314606741574 -91.57202881152462 61.51685393258428 -80.14105642256904Q67.75056179775282 -68.71008403361346 67.75056179775282 -51.81212484993996Q67.75056179775282 -50.81812725090036 67.91460674157304 -49.9483793517407Q68.07865168539325 -49.078631452581035 68.07865168539325 -48.33313325330131H16.568539325842707Q16.568539325842707 -60.50960384153662 14.107865168539334 -66.34933973589436Q11.647191011235961 -72.1890756302521 0.4921348314606746 -72.1890756302521Q-7.05393258426966 -72.1890756302521 -10.826966292134827 -68.71008403361344Q-14.599999999999994 -65.23109243697478 -15.912359550561796 -56.53361344537814Q-17.224719101123597 -47.8361344537815 -17.224719101123597 -32.18067226890757V-14.288715486194477Q-13.2876404494382 -19.507202881152466 -4.429213483146064 -22.36494597839136Q4.429213483146071 -25.222689075630257 15.584269662921358 -25.47118847539015Q36.58202247191012 -25.968187274909965 49.213483146067425 -18.264705882352942Q61.84494382022473 -10.561224489795919 67.42247191011236 2.7334933973589415Q73.0 16.0282112845138 73.0 32.429171668667465Q73.0 53.5516206482593 66.43820224719101 69.57983193277312Q59.87640449438203 85.60804321728692 44.128089887640456 94.55402160864347Q28.379775280898883 103.5 0.4921348314606746 103.5ZM1.1483146067415788 72.93457382953181Q8.694382022471913 72.93457382953181 12.139325842696636 69.0828331332533Q15.584269662921358 65.23109243697479 16.73258426966293 57.65186074429772Q17.8808988764045 50.072629051620645 17.8808988764045 38.89015606242497Q17.8808988764045 28.950180072028814 17.060674157303374 21.7436974789916Q16.240449438202248 14.537214885954384 12.631460674157303 10.436974789915965Q9.022471910112358 6.3367346938775455 0.4921348314606746 6.3367346938775455Q-3.4449438202247222 6.3367346938775455 -7.05393258426966 7.5792316926770695Q-10.662921348314597 8.821728691476594 -13.287640449438193 10.685474189675872Q-15.912359550561789 12.549219687875151 -17.224719101123597 14.288715486194477V47.0906362545018Q-17.224719101123597 53.80012004801921 -15.748314606741573 59.76410564225691Q-14.27191011235955 65.7280912364946 -10.17078651685393 69.33133253301321Q-6.069662921348311 72.93457382953181 1.1483146067415788 72.93457382953181Z"};let manualOn=false;
const E=(()=>{
const themes=[
 ["ISPL 01 Gold","#ffce5d","#6b0e19","#2e0511","#fff2c1","Montserrat"],
 ["ISPL 02 Blue","#ffc447","#ee9ea3","#5a0b17","#fde2e3","Inter"],
 ["ISPL 03 Red","#ff5940","#e11d2b","#280410","#fde2e3","Barlow Condensed"],
 ["ISPL 04 Green","#ddfa8a","#ffc447","#ffc447","#fde2e3","Montserrat"],
 ["ISPL 05 Purple","#ffc447","#dc747b","#410813","#fde2e3","Oswald"]
];
let c,k=0,N,A,M,D,I,F,t=0,idx=0,pos=0,raf=0,run=false,last=0,end=12,seekMode=0;
const W="#ffffff",G="#ffcf44",B="#2e0511",pi=Math.PI,tau=pi*2,{sin,cos,min,max,abs}=Math;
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
function edgeText(x){let col=c.createLinearGradient(-x,0,1800-x,0);col.addColorStop(0,'#ffffff00');col.addColorStop(.045,'#ffffff');col.addColorStop(.924,'#ffffff');col.addColorStop(.985,'#ffffff00');return col} function wicket(msg,icon){
 const a=E(3.81,4.08),b=E(5.91,6.21),q=t-3.81;
 if(b>=1||a<=0)return;
 save(()=>{
 c.scale(1,110/104);c.beginPath();c.rect(1800*b,-2,1800*(a-b),110);c.clip();
 cut(0,0,1800,104,D);cut(0,0,1800,104);
 fill(0,0,1800,104,[v('#700e1a','#95141f','#380712'),v('#c9525a','#f2adb1','#80111c'),v('#f93023','#ee1631','#9b001c'),v('#ffc447','#ffc447','#ffc447'),h(0,1800,'#8b121d','#ad2b35','#8a121d','#a92630')][k]);
 for(let i=-1;i<8;i++){
 const x=i*270+q*112%270;
 if(k===0||k===4)for(let j=0;j<4;j++){let l=x+11*j;path([l,0,l+32,52,l,104,l+6,104,l+38,52,l+6,0],A+'50')}
 else if(k===2)slash(x,0,135,104,57,'#77042171');
 else oval(x,118,136,112,A+'39',13)
 }
 const pitch=({FINAL:290,WICKET:300,SIX:225,FOUR:260,'NO BALL':360,'RUN OUT':360})[msg];
 for(let i=0;i<11;i++){
 const x=i*pitch+145-q*(k===2?230:146);
 let rise=smooth((q-i*.037)/.22);
 if(x>-170&&x<1990)tx(msg,x,52+(1-rise)*100,72,edgeText(x),pitch-41)
 }
 shimmer(-64+q*925,0,104,.49);cut(1,1,1798,102,A,2.6)
 });
 if(!icon)return;let show=E(3.89,4.18)-E(5.65,6.02);
 if(icon==='crest')show=E(3.81,4.12);
  else if(icon)show=1-E(5.65,6.02);
  if(!show||manualOn)return;
 save(()=>{
  c.beginPath();c.rect(-60,-500,1920,494);c.clip();c.translate(147,170-360*show);
  save(()=>{cut(-139,-179,278,358,grad(-120,-182,112,128,D,M,D),0,2);cut(-139,-179,278,358,k===0?foil(-125,263):A,2.5,2);
   cut(-139,-179,278,358,undefined,0,2);for(let j=0;j<22;j++){
    let a=j*tau/22+q*.5;path([0,0,300*cos(a),300*sin(a),300*cos(a+.16),300*sin(a+.16)],'#fde2e313')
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
  if(icon==='crest'){
   let f=q/.88,ang=2*pi*smooth((f-.09)/.71);
   c.scale(.97+.05*cos(f*6),.97+.05*cos(f*6))
   c.rotate(-.12*sin(ang));let z=cos(ang);
   c.transform(max(.015,abs(z)),.05*sin(ang),0,1,0,0);
   c.drawImage(cup,-125,-125,250,250);return
  }
  const angle=tau*(E(4.02,4.76)+E(5.11,5.86)),z=cos(angle),si=sin(angle);
  if(q<.26){const a=smooth(q/.26);c.globalAlpha*=1-a;c.drawImage(cup,-125,-125,250,250);c.globalAlpha=show*a}
  gl(2,11,121,144,D+'d5');
  const points=[[-96,-101],[-50,-101],[-34,16],[-15,-101],[15,-101],[34,16],[50,-101],[96,-101],[60,101],[15,101],[0,-4],[-15,101],[-60,101]];
  function face(o,color){
    if(icon!=='W'){
     if(!digits[icon])return;
     save(()=>{c.transform(abs(z),si*.07,0,1,o*si,0);c.fillStyle=color;c.fill(new Path2D(digits[icon]))});return
    }
    path(points.flatMap(([x,y])=>[x*z+o*si-y*(k===2?.16:0),y+si*x*.07]),color)}
  for(let i=-16;i<16;i+=1.3)face(i*(z<0?-1:1),grad(0,-102,0,98,I,A,D,A,I));
  face(z<0?-16:16,k===0?grad(0,-113,40,90,'#fde2e3','#ffb532','#fff0b3','#ffbf26'):grad(5,-107,15,102,I,W,W,I))
 })
}

const ok=x=>typeof x==='number'?Number.isFinite(x):typeof x==='string'&&x.trim()!==''&&!/^(null|undefined|NaN|Data Not Available)$/i.test(x);
const join=(...x)=>x.filter(ok).join(' '),upper=x=>ok(x)?String(x).trim().toUpperCase():'';
function label(s,x,y,z,col,w,f='B',align='center'){
 if(!ok(s))return; s=String(s);x=+x;y=+y;z=+z;w=+w;
 save(()=>{
  c.font=z+'px '+(f==='O'?'VKGO, VKGB':'VKGB');c.textBaseline='alphabetic';c.textAlign=align;c.fillStyle=col;
  if(c.measureText(s).width>w*1.36&&s.length>6){
   z*=.87;c.font=z+'px '+(f==='O'?'VKGO, VKGB':'VKGB');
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
function choose(canvas,a,tm){k=a.ix;[N,A,M,D,I,F]=themes[k];c=canvas.getContext('2d');t=tm}
function newcomer(a,p){
 c.drawImage(a.player,0,0);
 label(upper(p.name),62,47,k===2?55:49,k===1||k===3?D:W,650,['M','I','R','M','O'][k],'left')
 label(p.line,63,116,32,k===2?I:A,1060,'B','left')
}
function eventLayer(cv,seconds,msg,icon){
 choose(cv,{ix:4},3.81+seconds)
 save(()=>{c.translate(65,410);c.scale(1794/1800,1);wicket(msg,icon)})
}
function playerLayer(cv,age,a,p){
 choose(cv,{ix:4},age)
 let show=smooth((age-.32)/.39)-smooth((age-2.88)/.32)
 if(show>0)save(()=>{c.translate(554,380);c.beginPath();c.rect(652.5*(1-show),0,1305*show,140);c.clip();newcomer(a,p);shimmer(-190+(age-.57)*1180,0,140,.30)})
}
return {eventLayer,playerLayer}})();
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function grad(g,x,y,x2,y2,colors){
 let fill=g.createLinearGradient(x,y,x2,y2)
 colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v))
 return fill
}
function pathFill(g,d,fill){g.fillStyle=fill;g.fill(new Path2D(d))}
function endMark(g,right,top,h,time=0,event=0,brandOpacity=1){
 g.save();g.translate(right,top);g.scale(.63,1);let b=h
 const geom=new Path2D('M-214 0 H-11 L0 11 V'+(b-11)+' L-11 '+b+' H-252Z')
 g.save();g.clip(geom)
 const panel=grad(g,-241,b,-4,4,['#7c101b','#5c0c17','#470914','#4d0a15','#80111c'])
 g.fillStyle=panel;g.fillRect(-255,0,259,b)
 g.fillStyle=grad(g,0,0,0,b,['#fde2e347','#e890950e','#29041004','#28041077']);g.fillRect(-255,0,259,b)
 for(let j=0;j<8;j++)pathFill(g,'M'+(-200+j*39)+' 0l-50 '+b+'h14l68 -'+b+'Z','#fde2e309')
 const q=(time+2.85)%4
 if(q<1.2){let center=-335+q*345; g.fillStyle=grad(g,center-46,0,center+48,27,['#fddfe100','#fde2e32d','#fddfe100']);g.fillRect(-255,0,255,b)}
 const edge=grad(g,-248,0,0,0,['#f3b2b5','#fde2e3','#ffc447'])
 g.fillStyle=edge;g.fillRect(-255,0,255,4);g.fillRect(-255,b-4,255,4)
 if(event>0){g.save();g.globalAlpha=event;g.fillStyle='#ffc447';g.fillRect(-255,0,255,1.55);g.fillRect(-255,b-1.55,255,1.55);g.restore()}
 g.lineWidth=2;g.strokeStyle='#ffc447';g.stroke(new Path2D('M-15 1H-11L-1 11V'+(b-11)+'L-11 '+(b-1)+'H-15'))
 g.restore()
 const diag=grad(g,0,0,0,b,['#ffc447','#fde2e3','#ffc447'])
 pathFill(g,'M-221 0H-213L-251 '+b+'H-259Z',diag)
 pathFill(g,'M-212 1H-208L-246 '+(b-2)+'H-250Z','#f4b4b894')
 pathFill(g,'M-228 0H-224L-262 '+b+'H-266Z','#ffc44782')
 g.imageSmoothingQuality='high'
 g.globalAlpha*=brandOpacity
 if(brandOpacity>0)g.drawImage(brand,-208,b/2-17.29,188,34.58)
 g.restore()
}
function playerDesign(){
 const cv=Object.assign(document.createElement('canvas'),{width:1305,height:140}),g=cv.getContext('2d')
 const clip=new Path2D('M0 16L16 0 H1289 L1305 16 V124 L1289 140 H16 L0 124Z')
 g.save();g.clip(clip)
 g.fillStyle=grad(g,0,0,1080,0,['#dc747b','#6a0e19','#410813','#6a0e19','#d15e66']);g.fillRect(0,0,1240,140)
 g.fillStyle='#410813';g.fillRect(0,92,1210,48)
 g.fillStyle='#ffc447';g.fillRect(0,91,1160,1)
 g.strokeStyle='#ffc447';g.lineWidth=4;g.stroke(clip)
 for(let i=0;i<5;i++)pathFill(g,'M'+(891+i*25)+' 0l48 46-48 46h12l48 -46-48 -46Z',['#ffc4472b','#ffc44743','#ffc4476b','#ffc44788','#ffc447bb'][i])
 g.restore()
 endMark(g,1305,0,140,0,1)
 return cv
}

const save=fn=>{pen.save();fn();pen.restore()}
const clamp=x=>Math.max(0,Math.min(x,1)),S=(x,w=1)=>smooth(x/w)
function word(s,x,y,font,col,max,sl=0){
 save(()=>{pen.translate(x,y);pen.transform(1,0,-sl,1,0,0);pen.font=font;pen.textAlign='center';pen.fillStyle=col;let m=pen.measureText('H');pen.fillText(String(s),0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,max)})
}
function flare(x,y,w,h,col,opacity=1){
 save(()=>{pen.globalAlpha*=clamp(opacity);pen.translate(x,y);pen.scale(w,h)
 let f=pen.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');pen.fillStyle=f;pen.fillRect(-1,-1,2,2)})
}
function stats(t,statseq){
 const j=statseq.findLastIndex(([start])=>t>=start)
 const [at,next]=statseq[j],prior=statseq[Math.max(j-1,0)][1],u=j&&at!==8&&at!==0?S(t-at,.40):1
 save(()=>{
 const panel=new Path2D('M899 414 L918 516 H1074 L1093 414 Z')
 pen.clip(panel)
 function face(row,dy){
 const [a,b,col]=row,primary=a.startsWith('NEED')
 const mix=primary?['#b5353f','#82111c','#650d18']:a==='PARTNERSHIP'?['#a53887','#670d18','#4f0a15']:a.endsWith('OVER')?['#95141f','#81111c','#550b16']:['#c0444d','#86111d','#5c0c17']
 pen.fillStyle=grad(pen,996,414+dy,996,516+dy,mix);pen.fillRect(896,414+dy,203,103)
 flare(990,420+dy,116,35,col,.14)
 word(a,996,443+dy,primary?'27px VKGI':'24px VKGB','#ffffff',162)
 word(b,996,489+dy,primary?'31px VKGI':'35px VKGS',col,145,.018)
 }
 if(u<1)face(prior,-u*104)
 face(next,(1-u)*104)
 if(u<1)flare(996,515-u*104,128,5,'#ffc447',.76)
 pen.fillStyle='#ffffff29';pen.fillRect(937,465,118,1)
 })
}
function scoreRoll(runs,w,age,add,balls){
 const accent=add===3?'#ffda83':add===5?'#fde2e3':add===1?'#fde2e3':'#ffc447'
 const u=add?S(age-.23,.75):1
 const val=runs-(add||0)*(1-u)
 save(()=>{
 pen.beginPath();pen.rect(325,416,172,62);pen.clip()
 if(add)flare(408,446,102,67,accent,.42*Math.sin(Math.PI*u))
 let f='48px VKGI'
 pen.font=f
 let base=String(runs),tail='/'+w,tw=pen.measureText(tail).width
 const dw=base.length>3?24:31,xx=411-(base.length*dw+tw)*.5
 word(tail,xx+base.length*dw+tw/2,446,f,'#ffffff',tw+1,.045)
 for(let i=0;i<base.length;i++){
 const power=10**(base.length-i-1),p=Math.floor(val/power),fraction=clamp((val-p*power)-(power-1))
 const x=xx+(i+.5)*dw
 word(p%10,x,446-65*fraction,f,'#ffffff',33,.045)
 if(fraction>0)word((p+1)%10,x,511-65*fraction,f,'#ffffff',33,.045)
 }
 })

 if(![1,2,3,5].includes(add)||age>1.38)return
 const lift=1-Math.pow(1-clamp(age/.25),3),fall=S(age-.94,.36)
 const ph=410-31*lift-3*S(age-.22,.59)+19*fall
 const strength=S(age,.14)-S(age-.97,.31)
 save(()=>{
 pen.beginPath();pen.rect(345,342,135,68);pen.clip()
 pen.globalAlpha=strength
 flare(411,ph,46,25,'#7a101b',.86)
 pen.translate(411,ph);const factor=.88+.12*lift
 pen.scale(factor,factor)
 pen.shadowColor='#270410';pen.shadowBlur=3;pen.shadowOffsetY=2
 word('+'+add,0,0,'38px VKGS',grad(pen,0,-13,0,13,['#ffffff',accent]),61,.055)
 })
 flare(411,410,54,4,accent,strength*.7)
 const beat=Math.sin(Math.PI*S(age-.68,.6))
 flare(579,490,55,28,accent,beat*.37)
 let ic=1096+(balls-.5)*44
 flare(ic,491,33,33,accent,beat*.56)
}
function polish(t,k){
 const x=68+((t+.65)%3.8)/3.8*1840
 save(()=>{
 pen.beginPath();pen.rect(75,407,1777-1355*k,118);pen.clip()
 flare(x,412,151,3,'#ffffff',.84);flare(x,413,42,7,'#ffc447',.57)
 flare(1930-x,519,104,3,'#fde2e3',.72)
 let q=(t+.10)%6
 if(q<1.95){
 const cx=-90+q*1090
 pen.fillStyle=grad(pen,cx-71,417,cx+65,478,['#ffffff00','#ffffff22','#ffffff00'])
 pen.fillRect(78,414,1766,102)
 }
 })
}
let scratch
return function strip(cv,d,t,opt={}){
 size(cv)
 brand=logo
 const r=opt.cache||{},fx=opt.fx,age=opt.seconds||0
 const n=d.innings?.[d.inn],m=String(n?.score).match(/^(\d+)\s*[-/]\s*(\d+)/)
 const target=cv.getContext('2d')
 target.clearRect(0,505,1920,575)
 if(!m)return false
 const runs=+m[1],wk=+m[2],used=legal(n.overs),z=d.stand
 if(r.lastData!==d||r.dirty||!r.base){
 scratch??=document.createElement('canvas')
 if(!baseStrip(scratch,d,2,{suppress:true}))return false
 r.base??=Object.assign(document.createElement('canvas'),{width:1920,height:196})
 const g=r.base.getContext('2d')
 g.clearRect(0,0,1920,196);g.drawImage(scratch,0,884,1920,196,0,0,1920,196)
 r.lastData=d
 }
 const chase=+d.inn>=2&&num(d.need)>0&&num(d.remaining)!=null
 const main=chase?['NEED '+d.need,'OFF '+d.remaining,'#ffc447']:used&&+d.limit&&+d.inn===1?['PROJECTED',String(Math.round(runs*6*d.limit/used)),'#ffc447']:['CRR',rate(runs,used),'#ffc447']
 const rows=[main]
 if(good(z?.runs))rows.push(['PARTNERSHIP',z.runs+(good(z.balls)?' ('+z.balls+')':' RUNS'),'#ffe381'],main)
 const last=d.lastOver??d.clubT10?.lastOver
 if(good(last?.total))rows.push(['LAST OVER',last.total+(num(last.wickets)>0?' / '+last.wickets+' WK':' RUNS'),'#ffc447'],main)
 if(good(d.overnow?.total))rows.push(['THIS OVER',d.overnow.total+' RUNS','#ffc447'],main)
 if(chase&&+d.remaining>0)rows.push(['REQ. RATE',rate(d.need,d.remaining),'#ffdb75'])
 if(rows.length>1&&rows.at(-1)===main)rows.pop()
 const slot=Math.floor(t/4),row=rows[slot%rows.length]
 if(r.slot!==slot){r.prevRow=r.row;r.slot=slot}
 r.row=row
 pen=target
 const k=fx?.player?smooth(age/.49)-smooth((age-3.19)/.51):0
 pen.save();pen.translate(0,520)
 save(()=>{
 const w=1796-1355*k
 pen.beginPath();pen.rect(63,210,w+3,321);pen.clip()
 if(!fx||fx.player)pen.drawImage(r.base,0,364);else return
 stats(t,r.prevRow&&r.prevRow!==row&&rows.length>1?[[0,r.prevRow],[4*slot,row]]:[[0,row]])
 scoreRoll(runs,wk,opt.elapsed??10,fx?0:opt.add,(d.overnow?.balls||d.chips||[]).length)
 polish(t,k)
 if(k<.999)endMark(pen,1859,410,110,t,0,fx&&!fx.player?S(age-2.4,.16):1)
 if(k>.001&&k<.999){
 const x=65+w,g=pen.createLinearGradient(x-70,0,x+5,0)
 g.addColorStop(0,'#ffc44700');g.addColorStop(.92,'#ffc447a0');g.addColorStop(1,'#ffffff')
 pen.fillStyle=g;pen.fillRect(x-70,410,74,110)
 }
 })
 if(fx?.player){
 player??=playerDesign()
 E.playerLayer(cv,age,{player},{name:String(fx.details.name).slice(0,75),line:fx.name+(fx.details.line?'    •    '+String(fx.details.line).slice(0,100):'')})
 }else if(fx&&age<2.41)E.eventLayer(cv,age,fx.name,({FINAL:'crest',FOUR:'4',SIX:'6',WICKET:'W'})[fx.name])
 pen.restore()
 return true
}

})()
window.VekraGoldArt={ready,strip,setCrest(k,img){logos.set(k,img)},clearCrests(){logos.clear()}}
})()

