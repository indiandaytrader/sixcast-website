/* OBS/vMix add-on. Existing Studio owns links, provider data, event queue and manual commands. */
'use strict';
(()=>{
 const host=window.SCMotion,art=window.SCFiveArt,base=new URL('.',document.currentScript.src)
 if(!host||!art||!window.SCApex)throw Error('Load Five after SC ISPL and any prior themes and before SC Manual live')
 if(host.fiveInstalled)return
 const names=['five-royal-garnet', 'five-volt-carbon', 'five-tidal-blue', 'five-prism-flare', 'five-copper-dial']
 const ids=Object.fromEntries(names.map(k=>['obs-'+k,k])),has=id=>names.includes(id)
 let resources,live,version=0,installed=false
 window.SCNative??={}
 for(const [tpl,key] of Object.entries(ids))window.SCNative[tpl]=async(cv,b)=>{
  const m=names.indexOf(key)+1
  await load().catch(()=>null)
  SCBoardArt.series(cv,art.build(cv,m,{}),m,b,true)
 }
 async function load(){
  const image=async file=>{const img=new Image();img.src=new URL(file,base);await img.decode();return img}
  const font=async (face,file)=>{
   const ff=new FontFace(face+'Face','url('+new URL('fonts/'+file+'.ttf',base)+')',{weight:'700'})
   await ff.load();document.fonts.add(ff)
  }
  return resources ||= Promise.all([image('fixed.png'),image('emblem.png'),font('B','barlow-condensed/BarlowCondensed_700Bold'),font('I','inter/Inter_700Bold'),font('M','montserrat/Montserrat_700Bold')])
   .then(([logo,emblem])=>({logo,emblem})).catch(e=>{resources=null;throw e})
 }
 function stop(){
  ++version
  if(!live)return
  cancelAnimationFrame(live.frame)
  live.cv.getContext('2d').clearRect(0,0,1920,1080);live=null
 }
 function draw(r,now){
  const age=(now-r.start)/1000
  const busy=document.getElementById('anim')?.classList.contains('show')
  if(busy||r.cv.style.visibility==='hidden'||r.cv.style.opacity==='0'){
    if(age>=120&&(age-120)%150<4.04)r.skip=Math.floor((age-120)/150)
    if(!busy)return
  }
  const promo=r.skip===Math.floor((age-120)/150)?0:art.promoAt(age)
  r.renderer.strip(r.v,age,promo,r.old,(now-r.changed)/1000)
  r.last=now
 }
 function loop(r,now){
  if(live!==r)return
  if(!r.allowed()){stop();return}
  r.frame=requestAnimationFrame(ms=>loop(r,ms))
  const age=(now-r.start)/1000,promoWin=age>=120&&(age-120)%150<4.1
  const active=age<3||now-r.changed<2000||promoWin||document.getElementById('anim')?.classList.contains('show')
  if(!document.hidden&&now-r.last>=(active?50:200))draw(r,now)
 }
 async function update(cv,key,s,allowed=()=>true){
  const scope=[s?.matchId,s?.innings,s?.battingTeam].join('|')
  if(live&&(live.cv!==cv||live.key!==key||live.scope!==scope))stop()
  if(!live)host.stop()
  else live.allowed=allowed
  const seq=++version,assets=await load()
  if(seq!==version||!allowed())return
  const v=art.normalize(s,SCApex.model(s))
  if(!v){stop();cv.getContext('2d').clearRect(0,0,1920,1080);return}
  const now=performance.now()
  if(!live){
   if(cv.width!==1920||cv.height!==1080){cv.width=1920;cv.height=1080}
   const renderer=art.build(cv,names.indexOf(key)+1,assets)
   live={cv,key,scope,renderer,v,balls:Number(s.balls),start:now,last:-Infinity,changed:-Infinity,allowed}
   loop(live,now)
  }else{
   if(v.score!==live.v.score){live.old=live.v.score;live.changed=now}
   live.v=v;live.balls=Number(s.balls);draw(live,now)
  }
 }
 async function render(cv,key,k,d,page=0){
  cv.width=1920;cv.height=1080
  if(!d||!SCData.valid(k,d,page)||(k==='need'&&![2,4].includes(+d.inn)))return cv
  const pen=art.build(cv,names.indexOf(key)+1,await load())
  let row
  if(k!=='xi'&&!/^i[1-4]$/.test(k)&&!['striker','partner','newbat','out','duck','recent','bowler','newbowl','last','retbowl'].includes(k)){
   row=SCApex.content(k,d,page)
   const info=window.SCMotionProfiles?.profile(k,d)
   if(info)row=[info.title,info.tag,info.name,info.value,info.rows.map(pair=>pair.join(' '))]
  }
  pen.card(k,d,row);return cv
 }
 window.SCFive={
  has,
  enrich(s,d){
   if(!s||!d)return
   d.fiveMax=Number(s.maxOvers??s.totalOvers)||0
   for(const [num,inn] of Object.entries(d.innings||{})){
    const raw=+num===+d.inn?s:s.inningsList?.find(r=>+r.innings===+num)
    const e=raw?.extras
    if(e&&typeof e==='object'){
     inn.extraLine=[[e.wides??e.wide??e.wd,'WD'],[e.noBalls??e.nb,'NB'],[e.byes??e.b,'B'],[e.legByes??e.lb,'LB'],[e.penalty,'P']].filter(([n])=>+n>0).map(pair=>pair.join(' ')).join('   •   ')
    }
   }
  },
  motion(id,k,out=false){
    if(!has(id))return null
    const right=['bowler','newbowl','last','retbowl'].includes(k)
    const left=['striker','partner','newbat','out','recent','duck'].includes(k)
    const end={opacity:1,transform:'none'}
    const off={opacity:0,transform:left?'translateX(-610px)':right?'translateX(610px)':'translateY(28px)'}
    return out?[end,off]:[off,end]
  }
 }
 window.SCMotion={...host,ids:{...ids,...host.ids},fiveInstalled:true,
  install(){
   if(installed)return
   host.install();Object.assign(SCData.ids,ids)
   const original=SCCards.render,previous=SCCards.pages
   SCCards.render=(cv,key,...args)=>has(key)?render(cv,key,...args):original(cv,key,...args)
   SCCards.pages=(key,...args)=>has(key)?SCApex.pages(key,...args):previous(key,...args)
   installed=true
  },
  update(cv,key,...args){if(has(key))return update(cv,key,...args);stop();return host.update(cv,key,...args)},
  stop(){stop();host.stop()},
  render(cv,key,...args){return has(key)?render(cv,key,...args):host.render(cv,key,...args)},
  pages(key,...args){return has(key)?SCApex.pages(key,...args):host.pages(key,...args)}
 }
})()
