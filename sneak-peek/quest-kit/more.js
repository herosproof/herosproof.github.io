/* Hero's Proof · "there is more below"
   A floating, glowing arrow that shows whenever the page continues under the screen.
   Tap it to move down. It hides while you scroll, at the end of the page, while typing,
   under pop-ups, and never sits on top of something you draw on. */
(function(){
  function start(){
    var css=document.createElement('style');
    css.textContent='.hp-more{position:fixed;left:50%;bottom:16px;z-index:60;width:50px;height:50px;margin:0 0 0 -25px;padding:0;border-radius:50%;border:2px solid #fff3b0;background:linear-gradient(150deg,#ffe680,#e0a820);color:#4a1e08;display:grid;place-items:center;cursor:pointer;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s;-webkit-tap-highlight-color:transparent}'
      +'.hp-more.on{opacity:1;visibility:visible}.hp-more svg{width:26px;height:26px;display:block}'
      +'.hp-more-f{position:fixed;left:0;right:0;bottom:0;height:96px;z-index:59;pointer-events:none;opacity:0;transition:opacity .3s;background:linear-gradient(transparent,rgba(48,29,76,.95) 70%)}.hp-more-f.on{opacity:1}'
      +'.hp-more.on{animation:hpMoreBob 1.5s ease-in-out infinite}'
      +'.hp-more::after{content:"";position:absolute;inset:-2px;border-radius:50%;pointer-events:none;box-shadow:0 0 0 3px rgba(255,226,120,.55),0 0 24px 9px rgba(255,214,90,.85);animation:hpMoreGlow 1.5s ease-in-out infinite}'
      +'@keyframes hpMoreBob{0%,100%{transform:translateY(-3px)}50%{transform:translateY(6px)}}@keyframes hpMoreGlow{0%,100%{opacity:.35}50%{opacity:1}}'
      +'@media(prefers-reduced-motion:reduce){.hp-more.on,.hp-more::after{animation:none!important}}@media print{.hp-more{display:none}}';
    document.head.appendChild(css);
    var b=document.createElement('button');b.type='button';b.className='hp-more';b.tabIndex=-1;b.setAttribute('aria-label','Scroll down / したへ');
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15M5 12.500l7 7 7-7"/></svg>';
    document.body.appendChild(b);var fd=document.createElement('div');fd.className='hp-more-f';fd.setAttribute('aria-hidden','true');document.body.appendChild(fd);
    var moving=0,y0=scrollY;
    function shown(e){return e&&e.getClientRects().length>0;}
    /* the page ends where the footer begins: nobody needs an arrow to the small print */
    function pageEnd(){
      var end=document.documentElement.scrollHeight,f=document.querySelectorAll('footer');
      for(var i=0;i<f.length;i++)if(shown(f[i]))end=Math.min(end,f[i].getBoundingClientRect().top+scrollY);
      return end;
    }
    function check(){
      var side=null,bar=null,vh=innerHeight,ok=Date.now()-moving>700&&pageEnd()-(scrollY+vh)>70&&!document.documentElement.classList.contains('kb')&&!document.fullscreenElement;
      if(ok){
        /* bars stuck to the bottom (START, music): float just above their buttons */
        var bottom=vh,x=innerWidth/2,list=document.elementsFromPoint(innerWidth/2,vh-6);
        for(var i=0;i<list.length&&!bar;i++)for(var n=list[i];n&&n!==document.body&&n!==document.documentElement;n=n.parentElement){
          if(n===b||n===fd)break;var p=getComputedStyle(n);
          if((p.position==='fixed'||p.position==='sticky')&&p.pointerEvents!=='none'&&!(parseInt(p.zIndex,10)<0)&&n.getAttribute('aria-hidden')!=='true'){bar=n;break;}
        }
        if(bar){
          var r=bar.getBoundingClientRect();
          if(r.height>vh*.6)ok=false;                       /* a pop-up or full-screen game */
          else{var k=bar.querySelector('button,a');
            if(getComputedStyle(bar).position==='sticky'&&shown(k)){
              var q=k.getBoundingClientRect();bottom=q.top+8;
              if(q.right+74<innerWidth)side=q;               /* room next to START: sit there and cover nothing */
            }else bottom=r.top;
          }
        }
        if(ok){
          if(side){x=side.right+42;b.style.bottom=Math.round(vh-(side.top+side.bottom)/2-25)+'px';}
          else b.style.bottom=Math.round(vh-bottom+14)+'px';
          b.style.left=Math.round(x)+'px';
          var under=side?[]:document.elementsFromPoint(x,bottom-40);
          for(var j=0;j<under.length;j++)if(under[j]!==b&&under[j].closest('.svg-wrapper,input,textarea,video,[data-no-more]')){ok=false;break;}
        }
      }
      b.classList.toggle('on',ok);fd.style.bottom=ok&&bar&&!side?Math.max(0,Math.round(vh-bottom))+'px':0;fd.classList.toggle('on',ok&&!side);
    }
    addEventListener('scroll',function(){if(Math.abs(scrollY-y0)<4)return;y0=scrollY;moving=Date.now();b.classList.remove('on');fd.classList.remove('on');},{passive:true});
    b.addEventListener('click',function(){scrollBy({top:innerHeight*.7,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});
    setInterval(function(){if(!document.hidden)check();},350);
    setTimeout(check,900);
  }
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
