'use strict';
/* Mini Controller BILKUL BAND — 27 Dec 2026 Bhanu bhai order.
   Koi login, koi poll, koi command, koi CricHeroes hit nahi.
   Design page par waisa hi dikhega, button kaam nahi karenge.
   Wapas chalu karna ho to backup wali asal file dalni hogi. */
(()=>{
 const msg='Mini Controller temporarily paused'
 const apply=()=>{
  document.querySelectorAll('button,input,select,textarea').forEach(el=>{el.disabled=true})
  const status=document.getElementById('status')
  if(status)status.textContent=msg
  const notice=document.getElementById('notice')
  if(notice)notice.textContent=msg
  const match=document.getElementById('match')
  if(match)match.textContent=msg
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply)
 else apply()
})();
