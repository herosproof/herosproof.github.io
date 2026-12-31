/* Purple haze: wherever words stand right on the starry sky (no box under them), a soft purple cloud lies between them and the stars.
   It finds the words by itself, so a new page only needs <script src="/sneak-peek/quest-kit/haze.js" defer></script>. The clouds never cover anything but the sky. */
(function(){
  'use strict';
  var LS=new Map(),busy=0,again=false;
  function sky(){return document.querySelector('body>.starfield,body>.sf');}
  function boxed(e,seen){ /* is there a box or picture under these words? */
    for(var p=e;p&&p!==document.body;p=p.parentElement){
      if(seen.has(p)){if(seen.get(p))return true;continue;}
      var c=getComputedStyle(p),a=c.backgroundColor.match(/[\d.]+/g)||[],r=(a.length<4||+a[3]>.92)&&c.backgroundColor!=='transparent'||c.backgroundImage!=='none'&&c.webkitBackgroundClip!=='text';
      if(c.visibility==='hidden'||+c.opacity===0)r=true;
      seen.set(p,r);if(r)return true;
    }return false;
  }
  function root(e,m){for(var p=e;p&&p!==document.body;p=p.parentElement){if(!m.has(p)){var c=getComputedStyle(p);m.set(p,c.position==='fixed'||/auto|scroll/.test(c.overflowY)&&p.scrollHeight>p.clientHeight+2);}if(m.get(p))return p;}return document.body;}
  function layer(p,s){var L=LS.get(p);if(L&&L.isConnected)return L;L=document.createElement('div');L.className='haze';L.setAttribute('aria-hidden','true');L.style.cssText='position:absolute;left:0;top:0;width:0;height:0;margin:0;padding:0;pointer-events:none;z-index:'+(p===document.body?getComputedStyle(s).zIndex:-1);
    if(p===document.body)s.after(L);else{var c=getComputedStyle(p);if(c.position==='static')p.style.position='relative';p.style.isolation='isolate';p.prepend(L);}LS.set(p,L);return L;}
  function draw(){
    var s=sky();if(!s||document.hidden)return;
    var seen=new Map(),roots=new Map(),all=new Map(),w=document.createTreeWalker(document.body,4,{acceptNode:function(n){return n.data.trim()&&!s.contains(n)?1:2;}}),n,r=document.createRange();
    while(n=w.nextNode()){
      var e=n.parentElement;if(!e||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName)||!e.getClientRects().length||boxed(e,seen))continue;
      var b=e;while(b.parentElement!==document.body&&/^(inline|ruby|contents)/.test(getComputedStyle(b).display))b=b.parentElement;
      r.selectNodeContents(n);var q=r.getBoundingClientRect();if(q.width<2||q.height<2)continue;
      /* the cloud lies in the part of the page that scrolls with the words */
      var R0=root(b,roots),k=layer(R0,s),G=all.get(k);if(!G)all.set(k,G=new Map());var o=k.getBoundingClientRect();
      var g=G.get(b),x=q.left-o.left,y=q.top-o.top,X=x+q.width,Y=y+q.height;
      if(!g)G.set(b,[x,y,X,Y]);else{g[0]=Math.min(g[0],x);g[1]=Math.min(g[1],y);g[2]=Math.max(g[2],X);g[3]=Math.max(g[3],Y);}
    }
    LS.forEach(function(k){fill(k,all.get(k)||new Map());});
  }
  function fill(L,G){
    /* lines that belong together share one cloud */
    var R=Array.from(G.values()).sort(function(a,b){return a[1]-b[1];}),M=[];
    R.forEach(function(a){var m=M.find(function(b){return a[1]-b[3]<22&&a[1]>=b[1]-4&&Math.min(a[2],b[2])-Math.max(a[0],b[0])>-26;});
      if(m){m[0]=Math.min(m[0],a[0]);m[2]=Math.max(m[2],a[2]);m[3]=Math.max(m[3],a[3]);}else M.push(a.slice());});
    var W=L.parentElement.clientWidth,h=M.map(function(a){var x=Math.max(-10,a[0]-20),X=Math.min(W+10,a[2]+20);return'<i style="left:'+Math.round(x)+'px;top:'+Math.round(a[1]-12)+'px;width:'+Math.round(X-x)+'px;height:'+Math.round(a[3]-a[1]+24)+'px"></i>';}).join('');
    if(h!==L.h){L.h=h;L.innerHTML=h;}
  }
  function ask(){if(busy){again=true;return;}busy=setTimeout(function(){busy=0;draw();if(again){again=false;ask();}},180);}
  function go(){
    var st=document.createElement('style');st.textContent='.haze i{position:absolute;border-radius:26px;background:#46306fe6;filter:blur(9px)}@media print{.haze{display:none}}';document.head.appendChild(st);
    draw();new ResizeObserver(ask).observe(document.body);
    new MutationObserver(function(m){if(m.some(function(x){return!(x.target.closest&&x.target.closest('.haze,.starfield,.sf'));}))ask();}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','open']});
    addEventListener('load',ask);addEventListener('resize',ask);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ask);
  }
  if(document.body)go();else addEventListener('DOMContentLoaded',go);
})();
