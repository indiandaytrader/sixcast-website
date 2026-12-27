// SixCast League. No external network dependencies.
(() => {
'use strict'
const Z=1.5, W=1280,H=720,pi=Math.PI
const can=document.getElementById('cv'),A={};let c=can.getContext('2d',{alpha:true})
const createCanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height})
const params=new URLSearchParams(location.search),defaultKey=document.body.dataset.card||'01'
let attached=false,state={},data={},dirty=true,demoMode=false

const clamp=x=>Math.min(1,Math.max(0,x)),e=x=>1-(1-clamp(x))**3,sm=x=>clamp(x)**2*(3-2*clamp(x)),f=(x,y,w,h,C)=>{c.fillStyle=C;c.fillRect(x,y,w,h)}
function save(fn){c.save();fn();c.restore()}
function alpha(a,fn){if(a>.001)save(()=>{c.globalAlpha*=clamp(a);fn()})}
function grad(x,y,u,v,...st){let g=c.createLinearGradient(x,y,u,v);st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(st.length-1),s));return g}
const vg=(...a)=>grad(0,607,0,693,...a),hg=(a,b,...st)=>grad(a,0,b,0,...st)
function line(x,y,u,v,w,C){c.strokeStyle=C;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function shape(p,C,edge,w=1){if(C){c.fillStyle=C;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}}
function poly(a,C,edge,w){let p=new Path2D();p.moveTo(a[0],a[1]);for(let k=2;k<a.length;k+=2)p.lineTo(a[k],a[k+1]);p.closePath();shape(p,C,edge,w)}
function clip(p,fn){save(()=>{c.clip(p);fn()})}
function rect(x,y,w,h,fn){save(()=>{c.beginPath();c.rect(x,y,w,h);c.clip();fn()})}
function path(a){return new Path2D(a)}
function spot(x,y,r,h,C){save(()=>{c.translate(x,y);c.scale(r,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,C);g.addColorStop(1,C.slice(0,7)+'00');f(-1,-1,2,2,g)})}
function tx(s,x,y,h,wt=500,col='#fff',max=220,scale=1,anchor=0,shadow=1){
if(!valid(s))return 0
s=String(s).replace(/[‒–—−‑]/g,'-'); if(trace)trace.push(s)
c.font='80px '+(typeof wt==='string'?wt:'T'+wt)
let m=c.measureText(s),sy=h/(Math.max(1,m.actualBoundingBoxDescent+m.actualBoundingBoxAscent)),width=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,sx=Math.min(sy*scale,max/width),w=width*sx
if(!Number.isFinite(w)||w<=0||h<=0||max<=0)return 0

save(()=>{c.translate(x-w*(anchor+1)/2+m.actualBoundingBoxLeft*sx,y-h/2+m.actualBoundingBoxAscent*sy);c.scale(sx,sy)
if(shadow){c.fillStyle='#06041b73';c.fillText(s,1/sx,1.5/sy)}
c.fillStyle=col;c.fillText(s,0,0)});return w}
function starPts(x,y,r,ratio=.45){let a=[];for(let k=0;k<10;k++){let u=k*pi/5,rr=k%2?r*ratio:r;a.push(x+rr*Math.sin(u),y-rr*Math.cos(u))}return a}
const bar=path('M23 693 L23 681 Q23 657 37 640 L68 607 H1212 L1243 640 Q1257 657 1257 681 V693 Z')
const WHITE='#ffffff',dark='#0d0b14'
function underlay(event=false){
f(20,605,1240,90,event?vg('#6a73af',[.06,'#575fa0'],[.205,'#303b7c'],[.26,'#1d296a'],[.56,'#0c1447'],[.83,'#030728'],'#0a113b'):vg('#6f95e0',[.053,'#5574bc'],[.089,'#354f85'],[.39,'#22375f'],[.68,'#142648'],'#0c1830'))
spot(611,609,625,80,event?'#08062064':'#18223b5e')
for(let j=0;j<7;j++)for(let i=0;i<64;i++){let x=i*21+j%2*11,y=612+j*14;let a=.012+.036*(.5+.5*Math.sin((x+y*.8)*.009));poly(starPts(x,y,4.9), 'rgba(195,214,255,'+a+')')}
if(event)return
for(let [x,w] of [[21,294],[809,450]]){
f(x,607,w,87,vg('#ee3376',[.045,'#e91a62'],[.08,'#dc004c'],[.47,'#c10040'],[.9,'#a40136'],'#970331'))
f(x,607,w,87,hg(x,x+w,'#5e002b35','#ff00571a','#9f003f13'))
f(x,607,w,1.2,'#ffc1d857')
}
line(315,607,315,692,1.1,'#5363a3')

}
function bat(x,y){
save(()=>{c.translate(x,y);c.rotate(.7854);c.beginPath();c.roundRect?c.roundRect(-2.9,-5.6,5.8,15.5,1.2):c.rect(-2.9,-5.6,5.8,15.5);c.fillStyle='#fff';c.fill();f(-.93,-11.6,1.86,7,WHITE);f(-1,-8,2,.7,'#b3bcd2')})}
function player(x,name,r,b,s,space=0){
tx(name,x,631.8,20.1,450,WHITE,204-37*space,.99)
let a=valid(r)?Math.min(String(r).length*18.6,72):0,d=valid(b)?Math.min(String(b).length*11.5,54):0,w=a+d+7
tx(r,x-w/2+a/2,671,28.2,600,WHITE,a,1.08)
tx(b,x+w/2-d/2,674.2,21.8,450,WHITE,d+.7,.93)
if(s)bat(x-w/2-24+10*space,675)
}
function whiteBox(w){f(809,607,w,86,vg('#fcf9f6',[.36,'#fffffe'],[.65,'#dbdbdc'],[.96,'#a6a5a7'],'#909193'));line(809,607,809,693,1,'#fff9')}
let trace=null
const gold='#ffce41'
const valid=v=>v!==null&&v!==undefined&&String(v).trim()!==''
function isChase(d){return d.innings===2&&[d.target,d.need,d.left].every(valid)}
function devents(a,n=6){
let out=[],legal=0
for(let ball of a){if(legal>=n)break
let raw=typeof ball==='object'?ball?.label:ball;if(!valid(raw))continue;let v=String(raw).toUpperCase().trim().replace('WIDE','WD').replace('NO BALL','NB').replace('NO-BALL','NB');if(v==='.'||v==='DOT')v='0'
let counts=!(/WD|NB/.test(v)) && ball?.legal!==false
if(counts)legal++
out.push(v)}
return {out,legal,slots:out.length+Math.max(0,n-legal)}
}
function ballBoxes(items,x,y,w,h,n=6,big=false){
let {out,slots}=devents(items,n)
const gap=Math.min(big?7:3.5,w/slots*.18),sz=Math.min(h,(w+gap)/slots-gap),bw=sz+gap
let x0=x+(w-(bw*slots-gap))/2
for(let i=0;i<slots;i++){
let a=out[i]||'',u=x0+i*bw,q=['4','6'].includes(a),r=a==='W',extra=/WD|NB/.test(a)
f(u,y-h/2,sz,h,r?'#bb0029':q?'#395a94':extra?'#112853':a?WHITE:'#62002526')
c.strokeStyle='#ffffffd5';c.lineWidth=big?1.3:.95;c.strokeRect(u,y-h/2,sz,h)
if(a==='0'){c.beginPath();c.arc(u+sz/2,y,Math.min(sz,h)*.3,0,2*pi);c.fillStyle=dark;c.fill()}
else if(a)tx(a,u+sz/2,y,h*(extra?.52:.64),500,r||q||extra?WHITE:dark,Math.max(1,sz-3),.99,0,0)
}}
const pink=(y,h)=>grad(0,y,0,y+h,'#ee3376',[.045,'#e91a62'],[.08,'#dc004c'],[.47,'#c10040'],[.9,'#a40136'],'#970331')
const silver=(y,h)=>grad(0,y,0,y+h,'#fcf9f6',[.36,'#fffffe'],[.65,'#dbdbdc'],[.96,'#a6a5a7'],'#909193')
function navy(x,y,w,h){
f(x,y,w,h,grad(0,y,0,y+h,'#6f95e0',[.053,'#5574bc'],[.089,'#354f85'],[.39,'#22375f'],[.68,'#142648'],'#0c1830'))
spot(x+w/2,y,w*.58,h,'#18223b5e')
for(let j=0;j<h/14;j++)for(let i=0;i<w/21+1;i++){let X=x+i*21+j%2*11,Y=y+7+j*14;poly(starPts(X,Y,4.9),'rgba(195,214,255,'+(.013+.032*(.5+.5*Math.sin((X+Y*.8)*.009)))+')')}}

// One official wordmark inside the live strip. Shine is clipped to the ink.
const brandTime=t=>t<60?-1:(t-60)%90
function brandSpace(t){
 const u=brandTime(t)
 return sm(u/.55)*sm((5-u)/.55)
}
function insideBrand(t){
 const w=122,u=brandTime(t),phase=u-1.5
 const a=sm((u-.28)/.55)*sm((4.72-u)/.55)
 if(a<=0)return
 if(!A.mark){
   A.mark=createCanvas(366,120)
   const ctx=A.mark.getContext('2d')
   ctx.imageSmoothingQuality='high'
   const src=createCanvas(4910,1536)
   // The standard card badge and the on-strip mark share one source.
   badgeToCanvas(src.getContext('2d'),2455,768,4910)
   ctx.drawImage(src,0,3,366,114)
 }
 const pulse=phase>=0&&phase<1.3?Math.sin(phase/1.3*pi):0
 save(()=>{
    c.translate(562,650)
    const k=(.91+.09*a)*(1+.034*pulse)
    c.scale(k,k);c.globalAlpha*=a
    c.drawImage(A.mark,-61,-20,w,40)
    if(pulse>0){
       const layer=A.shine||(A.shine=createCanvas(366,120)),ctx=layer.getContext('2d')
       ctx.clearRect(0,0,366,120);ctx.drawImage(A.mark,0,0)
       ctx.save();ctx.globalCompositeOperation='source-in'
       const x=phase/1.3*526-80,g=ctx.createLinearGradient(x-54,0,x+54,35)
       g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#ffffffe0');g.addColorStop(1,'#ffffff00')
       ctx.fillStyle=g;ctx.fillRect(0,0,366,120);ctx.restore()
       c.drawImage(layer,-61,-20,w,40)
    }
 })
}

function badge(center,y,width=88){badgeToCanvas(c,center,y,width)}
function badgeToCanvas(c,center,y,width){
  const save=fn=>{c.save();fn();c.restore()}
  const shape=(p,color)=>{c.fillStyle=color;c.fill(p)}
  const grad=(x,y,u,v,...st)=>{const g=c.createLinearGradient(x,y,u,v);st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(st.length-1),s));return g}
  save(()=>{
    const z=width/4910
    c.translate(center-width/2,y-768*z)
    c.scale(z,z)
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
    let source=A.raster
    const target=4096*c.getTransform().a
    while(source.width>=Math.max(32,target*2)){
      let sz=source.width/2
      if(!A['rs'+sz]){
        let mm=createCanvas(sz,source.height/2),cc=mm.getContext('2d')
        cc.drawImage(source,0,0,sz,source.height/2);A['rs'+sz]=mm
      }
      source=A['rs'+sz]
    }
    c.drawImage(source,0,0,4096,1536)
    const ink=grad(0,536,0,1078,'#ffda43',[.58,'#ffce2d'],[.60,'#ffbe19'],'#fcb013')
    save(()=>{
      c.translate(3976,1078)
      c.transform(1,0,-.274,1,0,0)
      const shapeRect=(x,y,w,h)=>{
        c.beginPath();c.roundRect?c.roundRect(x,y,w,h,14):c.rect(x,y,w,h);c.fillStyle=ink;c.fill()
      }
      shapeRect(0,-117,136,117)
      shapeRect(190,-417,140,417)
      shapeRect(190,-570,140,103)
      shape(path('M385 -404 Q385 -417 399 -417 L513 -417 Q523 -417 523 -404 L523 -383 Q560 -423 632 -423 L682 -423 Q832 -423 832 -282 L832 -14 Q832 0 818 0 H705 Q691 0 691 -14 V-247 Q691 -316 623 -316 H593 Q525 -316 525 -246 V-14 Q525 0 511 0 H399 Q385 0 385 -14 Z'),ink)
    })
  })
}
function tab(x,y,w,title,t=0,showLogo=false){
save(()=>{c.translate(x,y);let z=w/2
let p=path('M-'+z+' 0 v-23 l7 -7 H'+(z-7)+' l7 7 V0Z')
shape(p,hg(-z,z,'#030d2b','#153660','#020d29'),hg(-z,z,'#bc8625','#fff2b5','#c78a23'),1.14)
let mid=z-123
if(title){
line(mid,-27,mid,-3,.85,'#f3f1ff');tx(title,(-z+mid)*.5,-15,16.4,'B',WHITE,w-146,1,0,0)
badge(mid+61,-15)
}else if(showLogo){
badge(0,-15)
}
clip(p,()=>{let d=(t+.18)%4.8/1.3
if(d<1){save(()=>{c.transform(1,0,-.45,1,-z-50+d*(w+100),0);f(-50,-31,100,31,hg(-50,50,'#ffffff00','#c5defd2b','#ffffff00'))})}})
f(-z,-.8,w,1.3,'#ffde7c')
})
}
function full(d,t,noTab=false){
clip(bar,()=>{
underlay();logo(d.team,77.5)
tx(d.team,122,634.2,21.6,500,WHITE,63,1,-1)
tx(d.opp?'v '+d.opp:'',122,673.5,22.6,450,WHITE,72,.96,-1)
tx(d.total,245,632.5,31.5,700,WHITE,115,1.06)
tx(d.ov,251,673,24.5,450,WHITE,109,.99)
const space=brandSpace(t)
alpha(1-space,()=>{line(565,617,565,687,1.4,'#c70b50');line(566.3,617,566.3,687,.7,'#092145')})
player(440-space*32,...d.a,space);player(687+space*29,...d.b,space);whiteBox(132)
if(isChase(d)){
tx('TARGET '+d.target,875,632,19.4,500,dark,118,.99,0,0)
tx('NEED '+d.need+' OFF '+d.left,875,670,19.4,600,dark,119,.99,0,0)
line(1166,619,1166,686,1,'#f8709a')
tx(valid(d.rate)?'CRR':'',1203,634,18,450,WHITE,45);tx(d.rate,1204,671,23.5,600,WHITE,63)
}else{
tx(valid(d.rate)?'RUN RATE':'',875,632,20,450,dark,120,.96,0,0);tx(d.rate,875,671,28,600,dark,116,1.1,0,0)
logo(d.opp,1206)}
tx(d.bowler,949,632,19.5,450,WHITE,106,1,-1)
tx(d.fig,1157,632,19.5,600,WHITE,94,.99,1)
ballBoxes(d.balls,949,671.5,208,28,d.overLimit||6)
})
shape(bar,null,'#ffffff3d',.65);if(!noTab)insideBrand(t)
}
function shell(x,y,w,h,cut=40){
let r=x+w,l=Math.min(h*.9,cut*1.57)
return path('M'+x+' '+(y+h)+'V'+(y+l)+' Q'+x+' '+(y+cut*.95)+' '+(x+cut*.36)+' '+(y+cut*.65)+' L'+(x+cut)+' '+y+' H'+(r-cut)+' L'+(r-cut*.36)+' '+(y+cut*.65)+' Q'+r+' '+(y+cut*.95)+' '+r+' '+(y+l)+' V'+(y+h)+' Z')
}
function dataCells(stats,x,y,w,h,fh=15,vh=22){
let items=stats.filter(a=>valid(a[1]))
items.forEach(([k,v],i)=>{
let cw=w/items.length,cx=x+(i+.5)*cw
if(i)line(x+i*cw,y+4,x+i*cw,y+h-3,1,'#ca2159')
tx(k,cx,y+h*.25,fh,450,WHITE,cw-8);tx(v,cx,y+h*.73,vh,600,WHITE,cw-9)
})
}
function small(id,d,t,p){
let right=id>=5,w=590,x=right?1257-w:23,top=585,h=108,bw=199
let a=right?x+w-bw:x,mid=right?x:x+bw,mw=w-bw
let q=shell(x,top,w,h)
clip(q,()=>{
navy(x,top,w,h);f(a,top,bw,h,pink(top,h))
let centre=a+bw/2+(right?-6:6)
tx(opponents(d),centre,607,19,500,WHITE,129)
tx(d.total,centre,644,34,700,WHITE,163)
tx(d.ov,centre-32,677,18.5,450,WHITE,88);tx(valid(d.ov)?'OVERS':'',centre+23,677,18.5,450,WHITE,54)
let pad=right?37:12,extra=right?12:37
let nmw=mw-pad-extra
let style=valid(p.style)
tx(p.name,mid+pad,607,21.5,600,WHITE,nmw-57,1,-1)
tx(p.team,mid+mw-extra,607,17.5,450,WHITE,49,1,1)
if(style)tx(p.style,mid+mw/2,631.5,15,450,WHITE,mw-44)
dataCells(p.stats,mid+7,style?641:627,mw-14,style?51:64,style?14:16,style?20:22)
line(mid+(right?mw:0),top,mid+(right?mw:0),693,1,'#768ac8')
})
shape(q,null,'#ffffff3d',.65)
tab(mid+mw/2+(right?13:-13),top,Math.min(344,mw-47),p.title,t)
}
function compact(d,t){
let q=shell(23,607,488,86)
clip(q,()=>{navy(23,607,488,86);f(23,607,289,86,pink(607,86));logo(d.team,77.5)
tx(d.team,122,634.2,21.6,500,WHITE,63,1,-1);tx(d.opp?'v '+d.opp:'',122,673.5,22.6,450,WHITE,72,.96,-1)
tx(d.total,245,632.5,31.5,700,WHITE,115,1.06);tx(d.ov,251,673,24.5,450,WHITE,109,.99)
tx(valid(d.rate)?'RUN RATE':'',406,632,19.5,450);tx(d.rate,406,671,28,600)})
tab(267,607,125,null,t,true)
}
function cap(x,y,w,h,txt,a,b,logo1=a,logo2=b){
let q=shell(x,y,w,h,h*.48)
clip(q,()=>{
navy(x,y,w,h);let rim=w*.209
for(let u of [x,x+w-rim])f(u,y,rim,h,pink(y,h))
for(let [n,k] of [[logo1,x+46],[logo2,x+w-46]]){let im=emblem(n);if(!im)continue;let sz=Math.min((h-9)/im.height,54/im.width)
c.drawImage(im,k-im.width*sz/2,y+(h-im.height*sz)/2,im.width*sz,im.height*sz)}
tx(a,x+rim/2+29,y+h/2,24,600,WHITE,rim-90)
tx(b,x+w-rim/2-29,y+h/2,24,600,WHITE,rim-90)
tx(txt,x+w*.5,y+h/2,26,600,WHITE,w-2*rim-35)
});shape(q,null,'#ffffff38',.75)
}
function body(x,y,w,h,rows=0){
let p=path('M'+x+' '+y+' h'+w+' v'+h+' h-'+w+' Z')
clip(p,()=>{navy(x,y,w,h)
if(rows)for(let i=1;i<rows;i++){let yy=y+h*i/rows;line(x+12,yy,x+w-12,yy,.85,'#92aad447')}
});shape(p,null,'#ffffff38',.8)
}
function footer(x,y,w,h,str,left,right){
f(x,y,w,h,pink(y,h))
if(left&&right){
let edge=w*.235
f(x+edge,y,w-2*edge,h,silver(y,h))
tx(str,x+w/2,y+h/2,22.4,600,dark,w-2*edge-22,1,0,0)
tx(left,x+edge/2,y+h/2,20.5,500,WHITE,edge-14)
tx(right,x+w-edge/2,y+h/2,20.5,500,WHITE,edge-14)
}else tx(str,x+w/2,y+h/2,22.5,500,WHITE,w-44)
}
function move(id,d,t,u,p){
if(u<=0)return full(d,t)
if(u>=1)return small(id,d,t,p)
let right=id>=5,dx=right?667:23,w=590,bw=199,x0=right?1058:23
let m=sm((u-.18)/.55),q=sm((u-.73)/.27),k=sm(u/.18)
let left=23+(dx-23)*m,W=1234+(w-1234)*m,y=607-22*m
let sh=shell(left,y,W,693-y,45-5*m)
let mix=(a,b,f=m)=>a+(b-a)*f
clip(sh,()=>{
navy(left,y,W,693-y)
alpha(1-k,()=>full(d,t,true))
let x=mix(23,x0),sw=mix(292,bw),cx=mix(245,x0+bw/2+(right?-6:6))
f(x,y,sw,693-y,pink(y,693-y))
alpha(1-k,()=>{logo(d.team,77.5);tx(d.team,122,634.2,21.6,500,WHITE,63,1,-1)
tx(d.opp?'v '+d.opp:'',122,673.5,22.6,450,WHITE,72,.96,-1)})
tx(d.total,cx,mix(632.5,644),mix(31.5,34),700,WHITE,mix(115,163),mix(1.06,1))
let shift=sm((u-.59)/.26)
tx(d.ov,cx+6*(1-m)-32*shift,mix(673,677),mix(24.5,18.5),450,WHITE,90)
alpha(sm((shift-.52)/.48),()=>tx(valid(d.ov)?'OVERS':'',cx+23,677,18.5,450,WHITE,54))
alpha(shift,()=>tx(opponents(d),cx,607+1*(1-shift),19,500,WHITE,129))
let px=right?dx:dx+bw
alpha(q,()=>rect(px,585,w-bw,108,()=>small(id,d,t,p)))
alpha(Math.sin(Math.PI*u),()=>spot(left+W*.5,y-15+140*u,W*.7,14,'#419aff36'))
})
shape(sh,null,'#ffffff3d',.65)
alpha(1-k,()=>insideBrand(t))
let cen=(right?dx:dx+bw)+(w-bw)/2+(right?13:-13)
alpha(q,()=>rect(0,530,1280,55,()=>tab(cen,585+30*(1-q),344,p.title,t)))
}

const arr=x=>Array.isArray(x)?x:[]
const txt=v=>valid(v)?String(v).trim():''
const upper=v=>txt(v).toUpperCase()
const lineUp=(...a)=>a.filter(valid).join(' ')
const or=(v,other)=>valid(v)?v:other
const tag=(label,v)=>valid(v)?label+' '+v:''
const oversLabel=v=>valid(v)?v+' OVERS':''
const num=v=>valid(v)&&Number.isFinite(Number(v))?Number(v):null
const oppList=()=>arr(state.teams).filter(x=>x&&x.code)
const teamBy=code=>oppList().find(x=>x.code===code)||{}
const fullName=code=>upper(teamBy(code).name||code)
const opponents=d=>[d.team,d.opp].filter(valid).join(' v ')
const figs=b=>or(b?.figures,[b?.overs,b?.maidens,b?.runs,b?.wickets].every(valid)?[b.overs,b.maidens,b.runs,b.wickets].join('-'):'')
const sr=b=>or(b.strikeRate,num(b.runs)!=null&&num(b.balls)>0?(100*b.runs/b.balls).toFixed(2):'')
const batting=b=>lineUp(b?.runs,valid(b?.balls)?'('+b.balls+')':'')
function count(overs,limit){
 let m=txt(overs).match(/^(\d+)(?:\.(\d+))?$/)
 if(!m||Number(m[2]||0)>=limit)return null
 return Number(m[1])*limit+Number(m[2]||0)
}
function normalise(v={}){
 const overLimit=Number.isInteger(v.ballsPerOver)&&v.ballsPerOver>0&&v.ballsPerOver<=24?v.ballsPerOver:6
 const elapsed=count(v.overs,overLimit),runs=num(txt(v.score).split(/[-–/]/)[0])
 const charge=(num(v.target)!=null&&runs!==null)?Math.max(0,v.target-runs):null
 const bat=i=>{let b=arr(v.batters)[i]||{};return [upper(b.name),b.runs,b.balls,b.striker===true]}
 return {team:txt(v.battingTeam),opp:txt(v.bowlingTeam),innings:Number(v.innings),total:txt(v.score),ov:v.overs,a:bat(0),b:bat(1),bowler:upper(v.bowler?.name),fig:figs(v.bowler),balls:arr(v.deliveries),overLimit,rate:or(v.runRate,elapsed&&runs!=null?(runs*overLimit/elapsed).toFixed(2):''),target:num(v.target),need:or(num(v.needed),charge),left:or(num(v.remaining),num(v.maxLegalBalls)!=null&&elapsed!==null?Math.max(0,v.maxLegalBalls-elapsed):null)}
}
const profiles={3:['newBatsman','NEW BATSMAN'],3.5:['returningBatsman','RETURNING BATSMAN'],4:['outBatsman','OUT'],5:['newBowler','NEW BOWLER'],6:['returningBowler','RETURNING BOWLER']}
function profile(id,d){
 let [key,title]=profiles[id],p=state.profiles?.[key]||{},stats,style=p.style
 if(id===3)stats=[['MATCHES',p.matches],['RUNS',p.runs],['AVG',p.average],['SR',sr(p)],['HS',p.highest]]
 else if(id===5)stats=[['MATCHES',p.matches],['WICKETS',p.wickets],['ECON',p.economy],['BEST',p.best]]
 else if(id===6)stats=[['O-M-R-W',figs(p)],['PREVIOUS OVER',[valid(p.previousRuns)?p.previousRuns+' RUNS':'',valid(p.previousWickets)?p.previousWickets+' WKTS':''].filter(Boolean).join(' / ')]]
 else{
   stats=[['RUNS',p.runs],['BALLS',p.balls],['FOURS',p.fours],['SIXES',p.sixes],['SR',sr(p)]]
   if(id===4)style=lineUp(p.dismissal,valid(p.bowler)&&!txt(p.dismissal).toLowerCase().includes(txt(p.bowler).toLowerCase())?tag('b',p.bowler):'')
 }
 return {title,name:upper(p.name),team:p.team||(id>=5?d.opp:d.team),stats,style}
}
let crestCache=new Map()
function emblem(code){
 const uri=teamBy(code).logo
 if(typeof uri==='string'&&/^data:image\/(png|webp|jpeg);base64,/.test(uri)){
   if(!crestCache.has(uri)){
    if(crestCache.size>12)crestCache.clear()
    let img=new Image();crestCache.set(uri,null);img.onload=()=>{crestCache.set(uri,img);dirty=true};img.src=uri
   }
   return crestCache.get(uri)
 }
 return demoMode&&['TSK','LAKR','MINY','WF'].includes(code)?A[code]:null
}
function logo(n,x){
 let l=emblem(n);if(!l)return
 let z=Math.min(70/l.width,60/l.height,1)
 c.drawImage(l,x-l.width*z/2,650-l.height*z/2,l.width*z,l.height*z)
}
function scorecard(t){
 let sc=state.scorecard,bat=arr(sc.batting).filter(Boolean),bowl=arr(sc.bowling).filter(Boolean)
 let x=150,w=980,y=65,rh=Math.min(25.7,474/Math.max(1,bat.length+bowl.length))
 tab(640,y,358,'TEAM SCORECARD',t)
 cap(x,y,w,57,fullName(sc.team),sc.team,sc.opponent)
 y+=57
function row(a,y,h,head=false,bowl=false){
let clr=head?dark:WHITE
if(head)f(x,y,w,h,silver(y,h))
let offsets=bowl?[20,440,555,652,749,846,934]:[20,282,534,625,713,804,919]
let sizes=bowl?[388,111,79,79,78,71,83]:[248,202,70,70,70,68,105]
a.forEach((val,i)=>tx(val,x+offsets[i],y+h/2,head?15.2:Math.min(16.8,rh*.75),head||i===2?600:450,clr,sizes[i],1,i===0||(!bowl&&i===1)?-1:0,!head))
}
row(['BATTING','DISMISSAL','R','B','4s','6s','SR'],y,29,true)
 y+=29;if(bat.length)body(x,y,w,rh*bat.length,bat.length)
 for(let b of bat){row([upper(b.name),b.dismissal,b.runs,b.balls,b.fours,b.sixes,sr(b)],y,rh);y+=rh}
 row(['BOWLING','O','M','R','W','ECON'],y,29,true,true)
 y+=29;if(bowl.length)body(x,y,w,rh*bowl.length,bowl.length)
 for(let b of bowl){
   let n=count(b.overs,data.overLimit)
   row([upper(b.name),b.overs,b.maidens,b.runs,b.wickets,or(b.economy,n&&num(b.runs)!=null?(b.runs*data.overLimit/n).toFixed(2):'')],y,rh,false,true);y+=rh
 }
 footer(x,y,w,46,tag('TOTAL  ',sc.total),tag('EXTRAS  ',sc.extras),oversLabel(sc.overs))
}
function xi(t){
 const teams=oppList(),firstTeam=fullName(teams[0].code),secondTeam=fullName(teams[1].code)
 const [A11,B11]=teams.map(a=>arr(a.players).slice(0,11).map(upper))
let x=173,w=934,y=89
tab(640,y,334,'PLAYING XI',t);cap(x,y,w,60,'PLAYING XI',teams[0].code,teams[1].code)
y+=60;f(x,y,w,41,silver(y,41))
tx(firstTeam,x+w*.25,y+20,20,500,dark,420,1,0,0)
tx(secondTeam,x+w*.75,y+20,20,500,dark,420,1,0,0)
y+=41;body(x,y,w,429,11);line(640,y,640,y+429,1.4,'#c70b50')
for(let [j,list] of [A11,B11].entries()){
for(let [idx,name] of list.entries()){
let u=x+j*w/2,cy=y+idx*39+19.5
tx(idx+1,u+41,cy,19,450,WHITE,35)
tx(name,u+82,cy,20,500,WHITE,w/2-102,1,-1)
}}
footer(x,y+429,w,43,upper(state.venue),state.matchType,oversLabel(state.overs))
}
function infoBoard(id,t){
 let [a,b]=oppList().map(v=>v.code),title,head,list=[],foot=[]
 if(id===8){
  let q=state.interval;a=q.team;b=q.opponent;title='INNINGS BREAK';head=fullName(a)
  list=[['SCORE',q.score,oversLabel(q.overs)],['TOP BATSMAN',upper(q.topBatter),q.batting],['TOP BOWLER',upper(q.topBowler),q.bowling]]
  foot=[tag('TARGET  ',q.target),b,oversLabel(q.chaseOvers)]
 }else if(id===13){
  title='MATCH PREVIEW';head=state.headline||[a,b].join(' v ')
  const first=[a,b].includes(state.batFirst)?state.batFirst:null
  list=[[first?'BATTING FIRST':'TEAM 1',fullName(first||a)],[first?'FIELDING FIRST':'TEAM 2',fullName(first===b?a:b)],['VENUE',upper(state.venue)]]
  foot=[upper(state.toss),state.matchType,oversLabel(state.overs)]
 }else if(id===15){
  title='MATCH SUMMARY';head=upper(state.venue)
  for(let q of arr(state.summary.innings).slice(0,2)){
    list.push([fullName(q.team),q.score,oversLabel(q.overs)],[upper(q.batter),q.batting,lineUp(upper(q.bowler),q.bowling)])
  }
  foot=[upper(state.summary.result)]
 }else{
  const p=state.award;title='PLAYER OF THE MATCH';head=upper(p.name)
  list=[['TEAM',fullName(p.team)],['BATTING',p.batting,tag('SR  ',p.strikeRate)],['BOWLING',p.bowling,tag('ECON  ',p.economy)]]
  foot=[fullName(p.team)]
 }
 list=list.filter(row=>valid(row[1])||valid(row[2]))
let x=181,w=918,h=65+list.length*64+52,y=349-h/2
tab(640,y,378,title,t)
cap(x,y,w,65,head,a,b);y+=65
body(x,y,w,64*list.length,list.length)
for(let [l,n,s] of list){
tx(l,x+26,y+32,21.3,450,WHITE,341,1,-1)
if(valid(s)){tx(n,x+530,y+32,26,600,WHITE,261);tx(s,x+w-26,y+32,20.5,500,WHITE,217,1,1)}
else tx(n,x+w-26,y+32,24.5,600,WHITE,517,1,1)
y+=64}
footer(x,y,w,52,...foot)
}
function band(id,d,t){
 let p=state.partnership||{},last=state.lastWicket||{}
 let data={
  9:['PARTNERSHIP',[upper(p.first?.name),batting(p.first)],[valid(p.runs)?p.runs+' RUNS':'',valid(p.balls)?p.balls+' BALLS':''],[upper(p.second?.name),batting(p.second)]],
  10:['LAST WICKET',[upper(last.name),batting(last)],['FALL OF WICKET',last.score],[last.dismissal,oversLabel(last.over)]],
  11:['THIS OVER',[d.bowler,d.fig],['',''],['THIS OVER',valid(state.live?.overRuns)?state.live.overRuns+' RUNS':'']],
  12:['TARGET '+d.target,['NEED',d.need],['BALLS LEFT',d.left],['REQUIRED RATE',d.left>0?(d.need*d.overLimit/d.left).toFixed(2):'']],
  17:['MATCH BREAK',[opponents(d),d.total],['MATCH PAUSED',upper(state.pause)],['OVERS',d.ov]]
 }
let [title,left,mid,right]=data[id]
let x=82,w=1116,y=602,h=91,edge=id===11?302:317
let q=shell(x,y,w,h)
clip(q,()=>{
navy(x,y,w,h)
for(let u of [x,x+w-edge])f(u,y,edge,h,pink(y,h))
for(let [a,cx] of [[left,x+edge/2+14],[right,x+w-edge/2-14]]){
tx(a[0],cx,y+25,20.6,450,WHITE,edge-72);tx(a[1],cx,y+65,28.5,600,WHITE,edge-54)}
if(id===11)ballBoxes(d.balls,x+edge+18,y+h/2,w-2*edge-36,50,d.overLimit,true)
else {tx(mid[0],640,y+25,21.5,450,WHITE,w-2*edge-34);tx(mid[1],640,y+65,28,600,WHITE,w-2*edge-34)}
});shape(q,null,'#ffffff40',.7)
tab(640,y,353,title,t)
}

// Public keys are deliberately independent of numeric card indices in the host app.
const keys={'00':0,'01':1,'02':2,'03':3,'03b':3.5,'04':4,'05':5,'06':6,'07':7,'08':8,'09':9,'10':10,'11':11,'12':12,'13':13,'14':14,'15':15,'16':16,'17':17,'18':1}
function available(id){
 const live=valid(data.total)&&valid(data.team)
 if(id===0)return true
 if(id===1||id===2||id===17)return live
 if(profiles[id])return live&&valid(profile(id,data).name)
 if(id===7)return state.scorecard&&arr(state.scorecard.batting).length<=11&&arr(state.scorecard.bowling).length<=11&&!!(arr(state.scorecard.batting).length+arr(state.scorecard.bowling).length)
 if(id===8)return state.interval?.completed===true&&valid(state.interval.score)
 if(id===9){
   const p=state.partnership||{},names=new Set([data.a[0],data.b[0]].filter(Boolean))
   return valid(p.runs)&&valid(p.balls)&&names.size===2&&names.has(upper(p.first?.name))&&names.has(upper(p.second?.name))&&upper(p.first?.name)!==upper(p.second?.name)
 }
 if(id===10)return valid(state.lastWicket?.name)
 if(id===11)return valid(data.bowler)||data.balls.length>0
 if(id===12)return isChase(data)&&data.left>0&&data.need>0
 if(id===13)return oppList().length>=2
 if(id===14)return oppList().length>=2&&oppList().slice(0,2).every(team=>arr(team.players).length>0)
 if(id===15)return arr(state.summary?.innings).length>0
 return id===16&&valid(state.award?.name)
}
function gem(x,y,r){
save(()=>{c.translate(x,y);c.scale(r/53,r/53)
let b=starPts(0,0,53,.455)
let g=grad(0,-52,0,43,'#ff155f','#eb005e','#a30029','#e80042')
poly(b,g,'#f21162',1)
for(let k=0;k<10;k++){
let j=(k+1)%10,x=b[k*2],y=b[k*2+1],x1=b[j*2],y1=b[j*2+1]
let C=['#e60052','#fc3883','#c40043','#ff2472','#ba0031','#8b0020','#d40040','#ec0961','#fc478a','#ff2274'][k]
poly([0,0,x,y,x1,y1],grad(x,y,0,0,C,[.48,C],k<3||k>6?'#ff558f':'#b00022'),C,.5)
poly([x,y,x1,y1,x1*.84,y1*.84,x*.84,y*.84],k%2?'#aa003b99':'#ff96b74a')
line(0,0,x*.95,y*.95,.8,k%2?'#40001247':'#ffb2d854')
poly([x*.9,y*.9,x*.35+x1*.43,y*.35+y1*.43,x*.29,y*.29],k%2?'#ff477e49':'#8200263d')
}
spot(7,-11,33,18,'#ff93d42e')
})
}
function stripe(s){
for(let side of [1,-1])save(()=>{
if(side<0){c.translate(1280,0);c.scale(-1,1)}
c.translate(-140*(1-s),0)
poly([121,606,138,606,64,694,47,694],vg('#ffffff','#fffeff','#888892'))
poly([138,606,173,606,99,694,64,694],vg('#e31862','#be003f','#8b002b','#c80747'))
for(let i=0;i<11;i++)for(let j=0;j<2;j++){
let x=139-i*7.8+j*16.5,y=614+i*9.3-j%2*1.1;poly(starPts(x,y,3.7),'#ffaccbcd')}
})
}
const glyph={
' ':[11,''],
N:[45,'M0 65V0H14L31 34V0H45V65H31L14 31V65Z'],
B:[43,'M0 0H34L42 8V27L37 32L43 38V57L35 65H0Z M15 13V26H26L28 24V15L26 13Z M15 39V52H26L28 50V41L26 39Z'],
A:[47,'M0 65L12 0H35L47 65H32L30 52H17L15 65Z M19 39H28L23.5 13Z'],
L:[38,'M0 0H15V51H38V65H0Z'],
S:[42,'M0 8L8 0H34L42 8V23H27V16L25 14H16L14 16V21L42 36V57L34 65H8L0 57V43H14V49L16 51H25L27 49V44L0 29Z'],
I:[15,'M0 0H15V65H0Z'],
X:[45,'M0 0H15L22.5 18L30 0H45L30 33L45 65H30L22.5 47L15 65H0L15 33Z'],
W:[73,'M0 0H15L22 38L30 0H43L51 38L58 0H73L60 65H43L36.5 33L30 65H13Z'],
C:[42,'M0 8L8 0H34L42 8V24H27V16L25 14H17L15 16V49L17 51H25L27 49V42H42V57L34 65H8L0 57Z'],
K:[43,'M0 0H15V24L28 15V0H42V24L32 31L43 42V65H28V47L21 39L15 43V65H0Z'],
E:[42,'M0 0H42V14H15V26H36V39H15V51H42V65H0Z'],
T:[42,'M0 0H42V14H28V65H14V14H0Z'],
F:[41,'M0 0H41V14H15V27H36V41H15V65H0Z'],
O:[42,'M0 8L8 0H34L42 8V57L34 65H8L0 57Z M15 16V49L17 51H25L27 49V16L25 14H17Z'],
U:[42,'M0 0H15V49L17 51H25L27 49V0H42V57L34 65H8L0 57Z'],
R:[43,'M0 0H34L42 8V33L35 40L43 65H28L21 43H15V65H0Z M15 14V29H25L27 27V16L25 14Z']}
function title(str){
let w=0,letters=[]
for(let ch of str){let [l,d]=glyph[ch];letters.push([w,path(d)]);w+=l+10}
let wid={SIX:122,FOUR:227,WICKET:307,"NO BALL":294,"RUN OUT":301}[str]
save(()=>{c.translate(640-wid/2,614.5);c.scale(wid/(w-10),str==='FOUR'?1.105:1)
if(str==='FOUR')c.translate(0,-3.5)
for(let [offset,p] of letters) save(()=>{c.translate(offset,0);save(()=>{c.translate(0,2.4);shape(p,'#080a25')})
shape(p,grad(0,0,0,65,'#ffffff',[.31,'#fdfefe'],[.65,'#dddee4'],'#a3a5af'),'#f2f4ff4d',.55)})
})
}
function flash(a,word){
let leave=sm((a-2.14)/.46),wipe=sm((a-.26)/.23)*(1-sm((a-2.64)/.28))
alpha(wipe,()=>{underlay(true);stripe(e((a-.36)/.29)*(1-sm((a-2.29)/.35)))})
let m=sm((a-.215)/.43),n=e((a-.56)/.51)
let l=(1-leave)
let big=sm(a/.34)*(1-sm((a-2.69)/.31))
if(a>.55&&leave<1){
let q=clamp((a-.55)/.29)*(1-leave)
rect(640-164*q,605,328*q,92,()=>title(word))}
let d=393*m*l,rad=(54-18*m)*big
if(rad>.1){gem(640-d,654,rad);if(d>1)gem(640+d,654,rad)}
let d2=282*n*l,r2=53*e((a-.36)/.34)*(1-sm((a-2.68)/.3))
if(r2>.1){gem(640-d2,653,r2);if(d2>1)gem(640+d2,653,r2)}
for(let b of [.12,2.02,2.44]){
let v=(a-b)/(b===2.02?.8:.61)
if(v>0&&v<1)alpha(Math.sin(pi*v),()=>{
let y=738-v*179
c.globalCompositeOperation='screen'
spot(640,y,980,55,'#006cffeb');spot(610,y+11,620,8,'#2398ff9c')
for(let i=0;i<5;i++)spot(640,y-25+i*12,920,2.6,'#357bffa6')
})}
}

// Same in-bar cue paths and timing as the League preview. Never send these to the generic full-screen player.
let cues=[],begin=0,pending=[],held=false
function resetCues(){cues=[];pending=[];begin=0;held=false}
function event(word){
 word=String(word).toUpperCase().replace(/[^A-Z]/g,'')
 if(word==='RUNOUT')word='RUN OUT'
 if(word==='NOBALL')word='NO BALL'
 if(!['FOUR','SIX','WICKET','RUN OUT','NO BALL'].includes(word)||!attached||!available(1))return false
 if(!cues.length){
   begin=clock();on=1;start=begin-1;stop=Infinity;fadeAt=-100
 }
 cues.push(word);dirty=true;return true
}
function inBar(t,age,word){
 full(data,t)
 clip(bar,()=>{
   flash(age,word)
   f(20,607,1240,1,'#ffffff21');f(20,692,1240,1,'#00000035')
 })
 shape(bar,null,'#ffffff3d',.65)
}
function page(id,t){
 if(id===1)full(data,t)
 if(id===2)compact(data,t)
 if(id===7)scorecard(t)
 if(id===14)xi(t)
 if([8,13,15,16].includes(id))infoBoard(id,t)
 if([9,10,11,12,17].includes(id))band(id,data,t)
}
let on=0,start=0,stop=Infinity,epoch=0,last=-1,stamp=null,started=false,hadData=false,serial=0,labels=[],buffer=null,fadeAt=-100
const clock=()=>performance.now()/1000
const fallback=()=>available(1)?1:0
function snapshot(now){
 if(!on)return
 buffer=buffer||createCanvas(1920,1080)
 let old=buffer.getContext('2d')
 old.clearRect(0,0,1920,1080);old.drawImage(can,0,0)
 fadeAt=now
}
function select(key='01',seconds=0){
 const index=String(key).padStart(2,'0'),id=keys[index]
 if(id===undefined||!available(id))return false
 if(cues.length&&id>1){pending.push([key,seconds]);return true}
 if(id===0)resetCues()
 if(id===1)pending=[]
 const now=clock(),prev=on
 if(id===on&&id===1)return true
 if(prev===1&&profiles[id]){
    fadeAt=-100
 }else if(id===1&&profiles[prev]){
    stop=Math.min(stop,now+Math.min(.54,now-start));dirty=true;return true
 }else if(id!==on||!profiles[id])snapshot(now)
 on=id;start=now
 stop=profiles[id]?now+8.08:(id>1&&Number(seconds)>0?now+Number(seconds)+.76:Infinity)
 dirty=true;return true
}
function receive(msg,example=false){
 if(!msg||typeof msg!=='object'||Array.isArray(msg))return false
 if(msg.clear===true){
   select('00');state={};data=normalise();hadData=false;stamp=null;demoMode=false;dirty=true;return true
 }
 const src=msg.state||(!msg.command?msg:null)
 if(src){
   if(!src||typeof src!=='object'||Array.isArray(src))return false
   demoMode=example
   const changed=hadData&&(src.matchId!==state.matchId||src.live?.innings!==state.live?.innings)
   state=src;data=normalise(state.live||{});dirty=true
   if(changed||!hadData){
      resetCues();stamp=null;hadData=true;epoch=clock()
      if(on!==0){on=0;fadeAt=-100}
      if(!select(defaultKey))select(String(fallback()))
   }else if(!available(on)){on=fallback();stop=Infinity;fadeAt=-100}
 }
 let command=msg.command
 if(command){
    let token=valid(command.id)?String(command.id):null
    if(token!==null&&token===stamp)return true
    if(!select(command.card,command.seconds))return false
    stamp=token
 }
 return true
}
function frame(now){
 if(cues.length&&now-begin>=3){
   cues.shift();begin=now;dirty=true
 }
 if(!cues.length&&pending.length&&on===1)select(...pending.shift())
 if(now>=stop){
    if(profiles[on]){on=fallback();stop=Infinity;fadeAt=-100}
    else select(String(fallback()))
    dirty=true
 }
 let age=now-start,t=now-epoch,fade=now-fadeAt
 if(!dirty&&now-last<.031)return
 if(!cues.length&&!dirty&&fade>.43&&age>.6&&stop-now>.6){
    if(!on)return
    if(on===1){
      const inWindow=u=>brandTime(u)>=0&&brandTime(u)<=5
      if(!inWindow(t)&&!inWindow(last-epoch))return
    }
    else if((t+.18)%4.8>1.4&&now-last<.21)return
 }
 last=now;dirty=false;serial++
 c.resetTransform();c.clearRect(0,0,1920,1080);c.scale(Z,Z)
 trace=[]
 if(cues.length){
   inBar(t,now-begin,cues[0]);labels=[cues[0]];trace=null;return
 }
 if(fade>=0&&fade<.38&&buffer)alpha(1-sm(fade/.38),()=>c.drawImage(buffer,0,0,W,H))
 if(profiles[on]){
    const progress=clamp(Math.min(age,stop-now)/.54)
    move(on,data,t,progress,profile(on,data))
 }else if(on){
    let val=on===1?(fade<.38?sm(fade/.38):e((age+.01)/.45)):sm(Math.min(age,stop-now)/.38)
    if(val>.0001)alpha(Math.min(1,val*2),()=>{
      if(val<1){const pivot=on===2?267:640;c.translate(pivot*(1-val),0);c.scale(val,1)}
      page(on,t)
    })
 }
 labels=trace;trace=null
}
function tick(){
 try{if(attached)frame(clock())}catch(e){console.error('SixCast frame',e);c.resetTransform();c.clearRect(0,0,1920,1080);on=0;stop=Infinity;dirty=false}
 requestAnimationFrame(tick)
}
async function boot(){
 const assets=window.LeagueAssets
 await Promise.all([...Object.entries(assets.fonts).map(async ([family,b64])=>{
    const face=await new FontFace(family,'url(data:font/ttf;base64,'+b64+')').load()
    document.fonts.add(face)
 }),...Object.entries(assets.graphics).map(async ([name,src])=>{
    const img=new Image();img.src=src;await img.decode();A[name]=img
 })])
 started=true;epoch=start=clock();data=normalise(state.live||{})
 tick()
 window.dispatchEvent(new Event('sixcast-ready'))
}
data=normalise()
// Synchronous offscreen pass. Always restore the original score context.
function drawBoard(cv,b,sc){
 const prev=c,prevState=state
 try{
  c=cv.getContext('2d');c.save();c.scale(Z,Z)
  if(sc){state={...state,scorecard:sc};scorecard(2);return}
  if(b.k==='ticker'){
   const p=shell(52,520,1176,71,32)
   clip(p,()=>{navy(52,520,1176,71);f(52,520,249,71,pink(520,71))
    tx(b.title,186,555,21,600,WHITE,185);tx(b.hero,754,555,24,600,WHITE,823)})
   shape(p,null,'#ffffff55',1);return
  }
  if(b.side){
   const x=b.right?669:26,y=417,w=585
   cap(x,y,w,47,b.title,'','','','')
   body(x,y+47,w,111)
   tx(upper(b.hero),x+24,y+78,24,600,WHITE,w-48,1,-1)
   dataCells(b.stats,x+14,y+101,w-28,49,14,19)
   return
  }
  let w=b.hero?670:934,x=640-w/2,y=b.hero?330:75+(10-b.rows.length)*16
  cap(x,y,w,55,b.title,'','','','')
  y+=55
  if(b.hero){
   body(x,y,w,114)
   tx(b.hero,x+25,y+41,31,700,WHITE,327,1,-1)
   tx(b.team,x+25,y+81,19,450,WHITE,327,1,-1)
   b.stats.forEach(([k,v],j)=>{const step=290/b.stats.length,u=x+350+(j+.5)*step
    tx(k,u,y+39,15,600,WHITE,step-6);tx(v,u,y+75,27,700,WHITE,step-5)})
   y+=114
  }else{
   f(x,y,w,32,silver(y,32));body(x,y+32,w,38*b.rows.length,b.rows.length)
   ;[b.heads,...b.rows].forEach((row,j)=>{
    let u=x+12;row.forEach((v,i)=>{let z=(w-24)*b.widths[i]
     tx(v,u+(i===1?6:z/2),y+(j?13+j*38:16),j?21:16,!j||i===5?600:450,j?WHITE:dark,z-8,1,i===1?-1:0,j>0)
     u+=z})
   })
   y+=32+38*b.rows.length
  }
  footer(x,y,w,34,b.tag||b.title)
 }finally{c.restore();state=prevState;c=prev}
}
const api=window.SCLeagueCanvas={drawBoard,
 update:state=>receive({state}),receive:msg=>receive(msg),
 show:select,hide:()=>select('00'),strip:()=>select('01'),clear:()=>receive({clear:true}),
 status:()=>({ready:started,card:on,event:cues[0]||null,serial,labels:labels.slice(),elapsed:clock()-start,deliveries:devents(data.balls,data.overLimit)}),
 release:()=>{if(!attached)return
   resetCues();attached=false;on=0;hadData=false;fadeAt=-100;stop=Infinity;state={};buffer=null
   c.resetTransform();c.clearRect(0,0,1920,1080)
 },
 confirmRunOut:()=>{const i=cues.lastIndexOf('WICKET');if(i>=0)cues[i]='RUN OUT'},
 event, busy:()=>cues.length>0,
 hold:value=>{held=value;if(on>1&&!profiles[on])stop=value?Infinity:clock()+5},
 attach:()=>{attached=true}
}
api.ready=boot()
})()
