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
