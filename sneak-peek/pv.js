/* Sneak peek only: keeps its own save data, so real progress is never touched. Every key gets "pv:" in front. */
(function(){
  'use strict';
  var P='pv:',ROOT='/sneak-peek';window.PV=ROOT;
  function wrap(name){
    var R;try{R=window[name];if(!R)return;}catch(e){return;}
    var keys=function(){var a=[];for(var i=0;i<R.length;i++){var k=R.key(i);if(k.indexOf(P)===0)a.push(k.slice(P.length));}return a;};
    var api={getItem:function(k){return R.getItem(P+k);},setItem:function(k,v){R.setItem(P+k,v);},removeItem:function(k){R.removeItem(P+k);},key:function(i){var k=keys()[i];return k==null?null:k;},clear:function(){keys().forEach(function(k){R.removeItem(P+k);});}};
    var own=function(k){return typeof k==='string'&&!(k in api)&&k!=='length';};
    var X=new Proxy({},{get:function(t,k){if(k==='length')return keys().length;if(k in api)return api[k];if(!own(k))return undefined;var v=api.getItem(k);return v===null?undefined:v;},
      set:function(t,k,v){api.setItem(k,v);return true;},deleteProperty:function(t,k){api.removeItem(k);return true;},has:function(t,k){return own(k)?api.getItem(k)!==null:true;},
      ownKeys:function(){return keys();},getOwnPropertyDescriptor:function(t,k){var v=own(k)?api.getItem(k):null;return v===null?undefined:{value:v,writable:true,enumerable:true,configurable:true};}});
    try{Object.defineProperty(window,name,{configurable:true,get:function(){return X;}});}catch(e){}
    if(name==='localStorage')window.addEventListener('storage',function(e){if(e.storageArea!==R)return;e.stopImmediatePropagation();if(e.key!==null&&e.key.indexOf(P)!==0)return;window.dispatchEvent(new StorageEvent('storage',{key:e.key===null?null:e.key.slice(P.length),oldValue:e.oldValue,newValue:e.newValue,url:e.url}));},true);
  }
  wrap('localStorage');wrap('sessionStorage');
  /* voices that are not on the live site yet: played from this folder */
  var V=window.PVV||{},fix=function(u){if(typeof u!=='string')return u;var m=u.match(/^(?:https?:\/\/[^\/]+)?\/story-mode\/voice\/lumi\/([^?#]+)\.mp3/);return m&&V[m[1]]?ROOT+'/voice/lumi/'+m[1]+'.mp3':u;};
  var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
  if(d&&d.set)Object.defineProperty(HTMLMediaElement.prototype,'src',{configurable:true,enumerable:true,get:d.get,set:function(v){d.set.call(this,fix(v));}});
  var A=window.Audio;window.Audio=function(u){return u===undefined?new A():new A(fix(u));};window.Audio.prototype=A.prototype;
  var F=window.fetch;if(F)window.fetch=function(u,o){return F.call(window,fix(u),o);};
  /* pages that borrow their pictures from the live page have a <base>: keep #links and the address here */
  ['pushState','replaceState'].forEach(function(n){var f=history[n];history[n]=function(s,t,u){return f.call(history,s,t,u==null?u:new URL(u,location.href).href);};});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||!document.querySelector('base')||e.defaultPrevented)return;e.preventDefault();var id=a.getAttribute('href').slice(1);location.hash=id;},false);
  /* "+10 tickets" after a game */
  addEventListener('load',function(){
    if(!window.HPW||/hero-room|my-hero/.test(location.pathname))return;var earn=HPW.earn;
    HPW.earn=function(n){var k=earn(n);setTimeout(function(){
      var b=document.createElement('div');b.setAttribute('role','status');
      b.style.cssText='position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);z-index:85;display:flex;align-items:center;gap:9px;background:#2a1845;border:3px solid #ffd96a;border-radius:30px;padding:6px 20px 6px 10px;color:#ffd96a;font:700 1.2rem/1.15 Fredoka,"Zen Maru Gothic",sans-serif;box-shadow:0 6px 24px #0008;transition:opacity .4s;white-space:nowrap';
      b.innerHTML='<img src="'+ROOT+'/icons/words/ticket.webp" alt="" style="width:36px;height:36px;object-fit:contain"><span>'+(k?'+'+k+' tickets<span style="display:block;font:700 .78rem/1.4 \'Zen Maru Gothic\',sans-serif;color:#efe2ff">チケット '+k+'まい ゲット！</span>':'50 tickets today!<span style="display:block;font:700 .78rem/1.4 \'Zen Maru Gothic\',sans-serif;color:#efe2ff">きょうは もう いっぱい！ また あした</span>')+'</span>';
      document.body.appendChild(b);setTimeout(function(){b.style.opacity=0;setTimeout(function(){b.remove();},450);},3200);},500);return k;};
  });
})();

/* Hero's Proof · how loud things are, the same on every page. Load it first, before any other script.
   Story Mode keeps its own numbers in hpvn-opt2 (vm music, vv voices). Games: hp-vol.game, where 50 = the normal loudness.
   Beat Challenge never asks: there the music is the game. */
window.HPVol=window.HPVol||(function(){
  'use strict';
  var get=function(k){try{return JSON.parse(localStorage.getItem(k))||{};}catch(e){return{};}},put=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  /* once for everybody, 2 Jan 2027: story music on but very quiet, voices 90. Who had switched one off keeps it off */
  function first(){if(localStorage.getItem('hp-vol'))return;var s=get('hp-kit-sound'),o=get('hpvn-opt2');
    if(s.music===false)o.vm=0;else if(!o.vm)o.vm=10;if(!o._m)o._m=10;
    if(s.voice===false)o.vv=0;else if(o.vv==null||o.vv===100)o.vv=90;
    put('hpvn-opt2',o);put('hp-vol',{game:50});}
  try{first();}catch(e){}
  var num=function(v,d){return typeof v==='number'&&v>=0&&v<=100?v:d;};
  var R={game:function(){return num(get('hp-vol').game,50);},music:function(base){return Math.min(1,base*R.game()/50);},voice:function(){return num(get('hpvn-opt2').vv,90)/100;}};
  /* iPhone and iPad ignore the volume of a sound file: looping music goes through a gain there, so quiet music is really quiet */
  if(/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))try{
    var M=HTMLMediaElement.prototype,C=window.AudioContext||window.webkitAudioContext,cx=null,p0=M.play,wake=function(){if(cx&&cx.state!=='running')cx.resume();};
    Object.defineProperty(M,'volume',{configurable:true,get:function(){return this._hv==null?1:this._hv;},set:function(v){this._hv=v;if(this._hg)this._hg.gain.value=v;}});
    M.play=function(){if(this.loop&&this._hv!=null&&!this._hg&&C)try{cx=cx||new C();var n=cx.createMediaElementSource(this),g=cx.createGain();g.gain.value=this._hv;n.connect(g);g.connect(cx.destination);this._hg=g;}catch(e){}if(this._hg)wake();return p0.apply(this,arguments);};
    ['pointerup','touchend','click','keydown'].forEach(function(t){document.addEventListener(t,wake,true);});
  }catch(e){}
  /* every recorded voice and the device voice, unless the page chose a volume itself */
  var P=HTMLMediaElement.prototype,play=P.play,WB=/\/word-book\//.test(location.pathname);
  P.play=function(){try{if(this.volume===1&&(WB||/\/voice\//.test(this.currentSrc||this.src)||/\/voice\//.test(this.src)))this.volume=R.voice();}catch(e){}return play.apply(this,arguments);};
  try{var S=window.SpeechSynthesis&&SpeechSynthesis.prototype,sp=S&&S.speak;if(sp)S.speak=function(u){if(u.volume===1)u.volume=R.voice();return sp.call(this,u);};}catch(e){}
  return R;
})();
