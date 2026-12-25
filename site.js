'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const icon=n=>'<svg class="icon" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const menu=$('#menu'), hamb=$('#hamb');
function navigation(show){hamb.setAttribute('aria-expanded',show);menu.classList.toggle('open',show);hamb.innerHTML=icon(show?'close':'menu')}
hamb.onclick=e=>{e.stopPropagation();navigation(!menu.classList.contains('open'))};
document.addEventListener('click',e=>{if(!hamb.contains(e.target)&&menu.classList.contains('open'))navigation(false)});
const names={'this-match':'This match',strip:'Score strip',team:'Team scorecard',batting:'Batting',bowling:'Bowling','team-score':'Team score','team-scorecard':'Scorecard',batsman:'Batter',bowler:'Bowler','strip-projected':'Projected','score-strip-projected':'Projected','batsman-career':'Batter','bowler-career':'Bowler','bowler-return':'Returning bowler','new-batsman':'New batter','new-bowler':'New bowler','new-batsman-career-card':'Batter','new-bowler-card':'Bowler','bowler-return-card':'Returning bowler','batsman-out':'Batter out','batsman-out-card':'Batter out','this-over':'This over',partnership:'Partnership',innings:'Innings',pause:'Break',result:'Result',four:'Four',six:'Six',wicket:'Wicket',freehit:'Free hit',fifty:'Fifty',hundred:'Hundred',hattrick:'Hat-trick',noball:'No ball',runout:'Run out',replay:'Replay'};
const forOBS=document.body.dataset.audience==='obs';
const cta='Get';
const keys=p=>Object.keys(p.views).filter(k=>!k.startsWith('plus'));
const card=(p,a)=>'<article class="item"><button class="tile" data-demo="'+(a?'a':'p')+p.id+'" aria-label="'+cta+', '+p.name+'">'+
 '<span class="pic"><img loading="lazy" class="photo" src="'+(a?'events/'+p.id+'/'+p.cover+'.webp':'assets/match'+p.bg+'.webp')+'" alt="">'+(a?'':'<img loading="lazy" class="mini" src="packs/'+p.id+'/strip.webp" alt="">')+
 '<span class="playicon">'+icon('play')+'</span></span><span class="info"><span><strong>'+p.name+'</strong><small>'+(a?'10 events':p.group+' · '+keys(p).length+' graphics')+'</small></span><span class="try">'+cta+'</span></span></button></article>';
let active='All';
function draw(){
 const q=$('#find')?.value.trim().toLowerCase()||'';
 $$('[data-list]').forEach(g=>{
  const a=g.dataset.list==='a',home=g.dataset.home==='1';
  let list=a?styles:home?[packs[0],packs[8],packs[18]]:packs.filter(p=>(active==='All'||p.group===active)&&p.name.toLowerCase().includes(q));
  if(home)list=list.slice(0,3);
  g.innerHTML=list.map(p=>card(p,a)).join('');g.nextElementSibling.hidden=!!list.length;
 })
}
function cat(c){active=c;$$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',c===b.dataset.cat));draw()}
$$('[data-cat]').forEach(b=>b.onclick=()=>cat(b.dataset.cat));
if($('#find'))$('#find').oninput=draw;
$$('.reset').forEach(b=>b.onclick=()=>{$('#find').value='';cat('All')});
draw();
const dialog=$('#demo'),film=$('#film'),screenBox=$('.screen'),layers=$('#layers'),switches=$('#switches'),toggle=$('#toggle'),theater=$('.theater'),notice=$('#notice');
let current=null,anim=false,view='',stage=0,videoKey='',rev=0;
function layer(k){
 const [x,y,w,h]=current.views[k];
 return '<img draggable="false" class="plate" src="packs/'+current.id+'/'+k+'.webp" alt="'+(names[k]||'Updated score')+'" style="left:'+x/19.2+'%;top:'+y/10.8+'%;width:'+w/19.2+'%;height:'+h/10.8+'%">';
}
function paint(){
 if(anim||!current)return;
 let html='';
 const score=view==='strip'&&stage!==0?'plus'+stage:'strip';
 if(view==='strip')html=layer(score);
 else{
 const rect=current.views[view];
 if(rect[1]+rect[3]<=current.views.strip[1]+8 && (view!=='innings'||current.id!==1)&&!['pause','result'].includes(view))html=layer('strip');
 html+=layer(view)
 }
 layers.innerHTML=html;
}
function message(s=''){notice.textContent=s;notice.hidden=!s}
function mark(on){toggle.innerHTML=icon(on?'pause':'play');toggle.setAttribute('aria-label',on?'Pause':'Play')}
film.onplay=()=>mark(true);film.onpause=()=>mark(false);
film.onerror=()=>{if(dialog.open&&film.getAttribute('src'))message('Playback unavailable. Press play to retry.')};
function start(){const v=++rev;message();film.play().catch(e=>{if(v===rev&&dialog.open&&e.name!=='AbortError'){mark(false);message('Press play to start')}})}
function run(src,poster){
 videoKey=src;film.poster=poster;film.src=src;film.muted=true;film.loop=false;start()
}
function update(t){
 $('#now').textContent=t;
 switches.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
}
function select(k){
 view=k;stage=0;
 update(names[k]);
 if(anim){
  layers.innerHTML='';
  run('events/'+current.id+'/'+k+'.mp4',['six','wicket','four','fifty','replay'].includes(k)?'events/'+current.id+'/'+k+'.webp':'assets/match'+({runout:2,hundred:0,hattrick:2,freehit:1,noball:4}[k]??0)+'.webp');
  return
 }
 paint();
 if(view==='strip'){
  run('assets/play5.mp4','assets/match5.webp')
 }else{
  run('assets/play'+current.bg+'.mp4','assets/match'+current.bg+'.webp');film.loop=true
 }
}
film.ontimeupdate=()=>{
 if(!current||anim||view!=='strip')return;
 const four=videoKey==='assets/play5.mp4';
 if(four&&film.currentTime>=1.82&&stage===0){stage=4;paint();update('Four · +4')}
 if(!four&&film.currentTime>=1.75&&stage===4){stage=6;paint();update('Six · +6')}
};
film.onended=()=>{
 if(!current)return;
 if(anim){mark(false);update(names[view]+' · Play again');return}
 if(view==='strip'){
  if(videoKey==='assets/play5.mp4'){stage=4;paint();run('assets/play1.mp4','assets/match1.webp')}
  else select('strip')
 }
};
function openDemo(code){
 anim=code[0]==='a';
 const p=(anim?styles:packs).find(x=>x.id===Number(code.slice(1)));if(!p)return;
 current=p;dialog.classList.remove('photoonly');
 $('#kind').textContent=forOBS?(anim?'OBS animation pack':'OBS graphics'):'SixCast mobile app';
 $('#demoName').textContent=p.name;
 if(forOBS){const q=$('#quote');q.href='https://sixcast.in/obs-studio.html';q.removeAttribute('target');q.innerHTML=icon('play')+' Login & Start FREE'}
 let items=anim?p.events:keys(p);
 switches.innerHTML=items.map(k=>'<button data-view="'+k+'">'+names[k]+'</button>').join('');
 if(!dialog.open)dialog.showModal();document.body.classList.add('locked');
 select(anim?p.cover:'strip');dialog.scrollTop=0;
}
function closeDemo(){if(dialog.open)dialog.close()}
dialog.addEventListener('close',()=>{
 rev++;current=null;film.pause();film.removeAttribute('src');film.removeAttribute('poster');film.load();dialog.classList.remove('expanded','photoonly');layers.innerHTML='';document.body.classList.remove('locked');message();
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 if(location.hash.startsWith('#try-'))history.replaceState(null,'',location.pathname+location.search)
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDemo()}});
$('#close').onclick=closeDemo;
switches.onclick=e=>{let b=e.target.closest('button');if(b)select(b.dataset.view)};
function pausePlay(){if(!current)return;if(!film.paused)film.pause();else if(film.ended||film.error)select(view);else start()}
toggle.onclick=pausePlay;screenBox.onclick=pausePlay;
$('#full').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(dialog.classList.contains('expanded')){dialog.classList.remove('expanded');return}
 try{await theater.requestFullscreen()}catch{dialog.classList.add('expanded')}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')navigation(false);if(dialog.open&&e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();pausePlay()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-demo]');if(b){
 const code=b.dataset.demo;history.replaceState(null,'','#try-'+code);openDemo(code)
 }
 const thumb=e.target.closest('[data-thumb]');if(thumb){
 dialog.classList.add('photoonly');$('#kind').textContent='SixCast';$('#demoName').textContent='Match thumbnail';layers.innerHTML='<img class="largeThumb" src="'+thumb.firstChild.src+'" alt="Match thumbnail">';dialog.showModal();document.body.classList.add('locked')
 }
});
function route(){if(/^#try-[pa]\d+$/.test(location.hash))openDemo(location.hash.slice(5));else if(dialog.open)closeDemo()}
window.addEventListener('hashchange',route);route();

/* Download for Windows button beside Download App (25 Dec 2026) */
(function(){
  var tools=document.querySelector('header .tools');
  if(!tools||document.querySelector('.scWinBtn'))return;
  var css=document.createElement('style');
  css.textContent='.scWinBtn{display:inline-flex;align-items:center;gap:12px;background:linear-gradient(180deg,#ffd94d,#ffb800);color:#111;padding:8px 20px;border-radius:14px;text-decoration:none;box-shadow:0 8px 24px rgba(255,190,0,.35);font-family:\'Segoe UI\',Arial,sans-serif;white-space:nowrap}'
    +'.scWinBtn .t1{display:block;font-weight:900;font-size:16px;line-height:1.15;text-align:left}'
    +'.scWinBtn .t2{display:block;font-weight:700;font-size:12px;opacity:.75;line-height:1.15;text-align:left}'
    +'.scWinBtnMenu{display:none}'
    +'@media(max-width:1080px){.scWinBtn{padding:7px 13px;gap:9px}.scWinBtn .t1{font-size:14px}.scWinBtn .t2{font-size:11px}.scWinBtn svg{width:21px;height:21px}}'
    +'@media(max-width:690px){header .tools .scWinBtn{display:none}.scWinBtnMenu{display:inline-flex;margin:10px 0}}';
  document.head.appendChild(css);
  var html='<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5.5 10.5 4.4v7.1H3zM12 4.2 21 3v8.5h-9zM3 13h7.5v7.1L3 19zM12 13h9v8.5l-9-1.2z"/></svg><span><span class="t1">Download for Windows</span><span class="t2">Easy Setup with Mini Controller</span></span>';
  var a=document.createElement('a');
  a.className='scWinBtn';a.href='https://sixcast.in/windows.html?v=2';a.innerHTML=html;
  var dl=tools.querySelector('a.btn.gold');
  if(dl)tools.insertBefore(a,dl);else tools.appendChild(a);
  var menu=document.querySelector('#menu');
  if(menu){var m=document.createElement('a');m.className='scWinBtn scWinBtnMenu';m.href='https://sixcast.in/windows.html?v=2';m.innerHTML=html;menu.appendChild(m);}
})();
