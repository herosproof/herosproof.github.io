/* The starry sky of the home page, the same on every page: 70 twinkling stars and sparkles behind everything.
   A page only needs <script src="/sneak-peek/quest-kit/stars.js" defer></script> (before haze.js). A page that already has the full sky keeps it; a thin one is filled up. */
(function(){
  'use strict';
  var G=['✦','✧','⋆','✴','★','✸','·','✦','✧'],K=['#f0d060','#c9a030','#d9c9a8','#f0d060','#c8a0e0','#f8f0c0'],R=Math.random,css=0;
  function sky(){
    if(!document.body)return;
    var A=Array.from(document.querySelectorAll('body>.starfield,body>.sf')),s=A.shift();
    A.forEach(function(x){x.remove();});
    if(s&&s.childElementCount>=60)return;
    if(!css++){var st=document.createElement('style');st.textContent='.starfield.sky{position:fixed;inset:0;overflow:hidden;pointer-events:none}.starfield.sky span{position:absolute;line-height:1;font-size:var(--sz);color:var(--col);text-shadow:0 0 6px var(--col);animation:skytw var(--d) ease-in-out infinite var(--delay)}@keyframes skytw{0%,100%{opacity:0;transform:scale(.3) rotate(0deg)}50%{opacity:.9;transform:scale(1) rotate(20deg)}}@media(prefers-reduced-motion:reduce){.starfield.sky span{animation:none!important;opacity:.6}}@media print{.starfield.sky{display:none}}';document.head.appendChild(st);}
    if(!s){s=document.createElement('div');s.setAttribute('aria-hidden','true');s.style.zIndex=-1;document.body.prepend(s);}
    s.className='starfield sky';
    var h='';for(var i=0;i<70;i++)h+='<span style="top:'+(R()*100).toFixed(1)+'%;left:'+(R()*100).toFixed(1)+'%;--d:'+(2+R()*5).toFixed(1)+'s;--delay:-'+(R()*7).toFixed(1)+'s;--sz:'+(R()*1.2+.5).toFixed(2)+'rem;--col:'+K[R()*6|0]+'">'+G[R()*9|0]+'</span>';
    s.innerHTML=h;
  }
  sky();addEventListener('load',sky);
})();
