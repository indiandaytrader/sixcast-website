(()=>{
'use strict'
const script=document.currentScript,root=new URL('.',script.src),info=window.SixCastAlbums
const $=(sel,host=document)=>host.querySelector(sel),$$=(sel,host=document)=>Array.from(host.querySelectorAll(sel))
const grid=$('.grid[data-list="p"]'),local=script.hasAttribute('data-local')
if(!grid||!info||$('#sc12'))return
const {cues,packs,signature}=info
const data=script.hasAttribute('data-signature')?[...packs,...signature]:packs
const catalogue=document.createElement('section'),modal=document.createElement('dialog')
const path=(p,file)=>new URL((p.legacy?'../obs-showcase/':'media/')+p.key+'/'+file,root).href
const classes=p=>p.event?'Motion':p.legacy?'Signature':'Diamond'
const icon=n=>'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({play:'<path d="m7 4 13 8-13 8z" fill="currentColor"/>',photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 17 5-5 4 4 3-3 5 5"/><circle cx="15" cy="9" r="1"/>',close:'<path d="M5 5l14 14M19 5 5 19"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',open:'<path d="M5 19 19 5H7M19 5v12"/>'})[n]+'</svg>'
catalogue.id='sc12'
catalogue.setAttribute('aria-label','SixCast OBS packs')
grid.before(catalogue)
function tile(p){
 return '<button type="button" class="s12tile" data-key="'+p.key+'" style="--tone:'+p.accent+'"><span class="s12art"><img loading="lazy" decoding="async" width="768" height="432" src="'+path(p,'cover.webp')+'" alt=""><span class="s12flag">'+icon('photo')+Object.keys(p.layers).length+' photos'+'</span><span class="s12try">Try 1 Day FREE</span></span><span class="s12foot"><span><b>'+p.name+'</b><small>'+(p.event?'Video with '+p.event+' animations':'Score strip &amp; match cards')+'</small></span><i class="s12go" title="Open SixCast Studio">'+icon('open')+'</i></span></button>'
}
for(let key of ['Motion','Diamond','Signature']){
 const rows=data.filter(p=>classes(p)===key)
 if(!rows.length)continue
 const box=document.createElement('section')
 box.dataset.group=key
 box.innerHTML='<div class="s12head"><h2>'+(key==='Motion'?'Motion Collection':key==='Diamond'?'Diamond Collection':'Signature Four')+'</h2><small></small></div><div class="s12grid">'+rows.map(tile).join('')+'</div>'
 catalogue.append(box)
}
const find=$('#find'),filters=$$('.segments [data-cat]')
function sync(){
 const selected=filters.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.cat||'All',q=find?.value.trim().toLowerCase()||''
 for(const sec of catalogue.children){
  let count=0
  for(const btn of $$('[data-key]',sec)){
   let p=data.find(x=>x.key===btn.dataset.key)
   btn.hidden=!(selected==='All'||selected===classes(p))||!([classes(p),p.name,p.event].join(' ').toLowerCase().includes(q))
   if(!btn.hidden)count++
  }
  sec.hidden=!count
  $('.s12head small',sec).textContent=String(count).padStart(2,'0')+(count===1?' pack':' packs')
 }
 for(const pic of $$('.item .pic',grid)){if(!pic.querySelector('.s12try')){const b=document.createElement('span');b.className='s12try';b.textContent='Try 1 Day FREE';pic.append(b)}}
 catalogue.hidden=![...catalogue.children].some(v=>!v.hidden)
 let empty=grid.nextElementSibling
 if(empty?.matches('.empty'))empty.hidden=!catalogue.hidden||!!grid.childElementCount
}
filters.forEach(btn=>btn.addEventListener('click',()=>{
 if(local)filters.forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
 sync()
}))
find?.addEventListener('input',sync)
$$('.reset').forEach(b=>b.addEventListener('click',()=>{if(local){find.value='';filters[0].click()}sync()}))
new MutationObserver(sync).observe(grid,{childList:true})
sync()
modal.id='sc12viewer';modal.setAttribute('aria-labelledby','s12name')
modal.innerHTML=`<div class="s12title"><div><small></small><h2 id="s12name"></h2></div><div class="s12toggle"><button data-m="film">Video</button><button data-m="still">Photos</button></div><button type="button" aria-label="Close" class="s12close" autofocus>${icon('close')}</button></div>
<div class="s12player"><video muted playsinline controls preload="none" aria-label="Pack video"></video><button type="button" class="s12photo" aria-label="Zoom photo"><span><img alt=""><img alt="" class="s12base"></span></button></div>
<p class="s12error" hidden>Unable to play the video. <button>Retry</button> or choose Photos.</p>
<div class="s12pager"><button aria-label="Previous">${icon('left')}</button><strong aria-live="polite"></strong><button aria-label="Next">${icon('right')}</button></div>
<div class="s12options"><select aria-label="Jump to a preview"></select><a href="${local?'https://sixcast.in/':''}obs-studio.html">Open SixCast Studio ${icon('open')}</a></div>
<div class="s12note"></div>`
document.body.append(modal)
const get=q=>$(q,modal),video=get('video'),photo=get('.s12photo'),zoom=get('.s12photo span'),image=get('.s12photo img'),jump=get('select'),err=get('.s12error')
let pack,mode,index=0,entries=[],revision=0,drag=null,moved=false
function release(){
 ++revision;video.pause();video.removeAttribute('src');video.removeAttribute('poster');video.load();err.hidden=true
}
function mark(n){
 index=n;jump.value=String(n)
 get('.s12pager strong').textContent=(n+1)+' / '+entries.length+'   ·   '+entries[n].title
}
function go(n){
 n=(n+entries.length)%entries.length;mark(n)
 let {id,at}=entries[n]
 if(mode==='film'){
  const rev=++revision
  if(!video.hasAttribute('src')){video.poster=path(pack,'cover.webp');video.src=path(pack,'demo.mp4')}
  video.currentTime=at/25
  video.play().catch(e=>{if(rev===revision&&e.name!=='AbortError'&&e.name!=='NotAllowedError')err.hidden=false})
  return
 }
 const [x,y,w,h]=pack.layers[id]
 zoom.style.transform='none'
 zoom.style.transformOrigin=((x+w/2)/19.2)+'% '+((y+h/2)/10.8)+'%'
 photo.classList.remove('s12zoom')
 image.style.cssText='left:'+x/19.2+'%;top:'+y/10.8+'%;width:'+w/19.2+'%;height:'+h/10.8+'%'
 image.alt=pack.name+' – '+entries[n].title
 const base=get(".s12base");base.hidden=pack.legacy||!["striker","partner","last","bowler","stand","need","duck"].includes(id)
 if(!base.hidden){const [bx,by,bw,bh]=pack.layers.strip;base.style.cssText="left:"+bx/19.2+"%;top:"+by/10.8+"%;width:"+bw/19.2+"%;height:"+bh/10.8+"%";base.src=path(pack,"strip.webp")}
 image.src=path(pack,id+'.webp')
}
function choose(m,n=0){
 release();mode=m;const movie=m==='film'
 entries=movie?cues:cues.filter(c=>pack.layers[c.id])
 get('.s12toggle').hidden=!pack.event
 $$('[data-m]',modal).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===mode)))
 get('.s12title small').textContent=classes(pack)+'   /   '+(movie?pack.event+' animations':'Photo catalogue')
 video.hidden=!movie;photo.hidden=movie
 if(!movie)zoom.style.backgroundImage='url("'+new URL('grounds/match'+pack.bg+'.webp',root).href+'")'
 jump.replaceChildren(...entries.map((a,i)=>new Option((movie?new Date(a.at*40).toISOString().slice(14,19)+'   ·   ':String(i+1).padStart(2,'0')+'   ·   ')+a.title,i)))
 get('.s12note').textContent=movie?'Sample match data. Choose a chapter to jump to a card or animation.':'Sample match data. Tap to zoom, then drag to move. Use the arrows to browse.'
 go(Math.min(n,entries.length-1))
}
video.ontimeupdate=()=>{if(mode!=='film'||video.seeking||!entries.length)return;let n=0;while(n<entries.length-1&&entries[n+1].at<=video.currentTime*25+.01)n++;if(index!==n)mark(n)}
video.onerror=()=>{if(modal.open&&mode==='film'&&video.hasAttribute('src'))err.hidden=false}
get('.s12error button').onclick=()=>choose('film',index)
photo.onpointerdown=e=>{
 moved=false
 if(!photo.classList.contains('s12zoom'))return
 const [ox,oy]=zoom.style.transformOrigin.split(' ').map(parseFloat)
 drag=[e.clientX,e.clientY,ox,oy];photo.setPointerCapture(e.pointerId)
}
photo.onpointermove=e=>{
 if(!drag)return
 const [x,y,ox,oy]=drag,dx=x-e.clientX,dy=y-e.clientY
 if(!moved&&Math.hypot(dx,dy)<4)return
 moved=true
 const v=photo.clientWidth<620?1.7:.8
 const limit=x=>Math.min(100,Math.max(0,x))
 zoom.style.transformOrigin=limit(ox+100*dx/(photo.clientWidth*v))+'% '+limit(oy+100*dy/(photo.clientHeight*v))+'%'
}
photo.onpointerup=photo.onpointercancel=()=>drag=null
photo.onclick=e=>{
 if(moved){moved=false;return}
 let z=photo.classList.toggle('s12zoom')
 if(!z){zoom.style.transform='none';return}
 let rect=photo.getBoundingClientRect(),[x,y,w,h]=pack.layers[entries[index].id]
 let cx=e.detail?(e.clientX-rect.left)/rect.width:(x+w*.5)/1920
 let cy=(y+h*.5)/1080
 zoom.style.transformOrigin=(Math.min(.96,Math.max(.04,cx))*100)+'% '+(cy*100)+'%'
 zoom.style.transform='scale('+(rect.width<620?2.7:1.8)+')'
}
jump.onchange=()=>go(+jump.value)
get('.s12pager button').onclick=()=>go(index-1)
get('.s12pager button:last-child').onclick=()=>go(index+1)
$$('[data-m]',modal).forEach(b=>b.onclick=()=>{if(b.dataset.m!==mode)choose(b.dataset.m,index>27?0:index)})
catalogue.onclick=e=>{
 if(e.target.closest('.s12go')){location.href=(local?'https://sixcast.in/':'')+'obs-studio.html';return}
 const key=e.target.closest('[data-key]')?.dataset.key
 if(!key)return
 pack=data.find(p=>p.key===key);get('h2').textContent=pack.name
 modal.showModal();modal.scrollTop=0;document.documentElement.classList.add('s12locked')
 choose(pack.event?'film':'still')
}
get('.s12close').onclick=()=>modal.close()
modal.onclose=()=>{release();document.documentElement.classList.remove('s12locked');image.removeAttribute('src');zoom.style.backgroundImage='none'}
modal.addEventListener('keydown',e=>{if(/SELECT|VIDEO/.test(e.target.tagName))return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1))}})
modal.onclick=e=>{if(e.target===modal&&!(e.clientX>=modal.getBoundingClientRect().left&&e.clientX<=modal.getBoundingClientRect().right&&e.clientY>=modal.getBoundingClientRect().top&&e.clientY<=modal.getBoundingClientRect().bottom))modal.close()}
})()
