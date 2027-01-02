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
