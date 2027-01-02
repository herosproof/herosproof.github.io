/* Hero's Proof arcade kit: game sounds, music and small helpers. Needs /quest-kit/kit.js */
window.Pix=(function(){
'use strict';
var R={};
/* ---------- chip sounds ---------- */
function note(f,d,vol,delay,type,f2){if(!HP.snd.sfx)return;var c=HP.ctx();if(!c)return;try{var o=c.createOscillator(),g=c.createGain(),l=c.createBiquadFilter(),t=c.currentTime+(delay||0);l.type='lowpass';l.frequency.value=3600;o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(l);l.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.03);}catch(e){}}
var pk=0;
R.sfx={
  gem:function(n){pk=(pk+1)%4;note([784,880,988,880][pk],.05,.035);},
  power:function(){[392,523,659,784,1047].forEach(function(f,i){note(f,.1,.07,i*.05);});},
  scare:function(n){var k=Math.pow(1.122,n||0);[523,784,1047].forEach(function(f,i){note(f*k,.09,.08,i*.06);});},
  right:function(){[659,784,988,1319].forEach(function(f,i){note(f,i===3?.3:.11,.085,i*.09);});},
  wrong:function(){note(294,.16,.07,0,'square',220);note(220,.28,.07,.15,'square',147);},
  ouch:function(){note(620,.4,.09,0,'square',110);},
  treasure:function(){[988,1319,1568,1976].forEach(function(f,i){note(f,.09,.06,i*.05);});},
  stage:function(){[523,523,523,698,880].forEach(function(f,i){note(f,i>2?.24:.09,.08,[0,.1,.2,.32,.5][i]);});},
  win:function(){[523,659,784,1047,784,1047,1319].forEach(function(f,i){note(f,i===6?.5:.14,.08,i*.12);});},
  over:function(){[523,494,440,392,330].forEach(function(f,i){note(f,.24,.07,i*.2);});},
  tap:function(){note(660,.05,.05);},tick:function(){note(1047,.03,.03);}
};
/* ---------- music: Hero's Proof's own songs ---------- */
var A=null,vol=(window.HPVol?HPVol.music(.2):.2),want=false,ducked=false;
R.music=function(name){want=true;var src='/sneak-peek/arcade-kit/'+name+'.mp3';if(!A||A.dataset.n!==name){if(A)A.pause();A=new Audio(src);A.dataset.n=name;A.loop=true;}A.volume=ducked?vol*.25:vol;if(HP.snd.music&&!document.hidden)A.play().catch(function(){});};
R.stopMusic=function(){want=false;if(A)A.pause();};
R.duck=function(on){ducked=on;if(!A)return;var to=on?vol*.25:vol,n=0,from=A.volume,t=setInterval(function(){n++;A.volume=Math.max(0,Math.min(1,from+(to-from)*n/6));if(n>=6)clearInterval(t);},30);};
R.refresh=function(){if(!A)return;if(HP.snd.music&&want&&!document.hidden)A.play().catch(function(){});else A.pause();};
/* the live sound chip (chip.js): tune() starts a song, full() puts the melody in or takes it out */
var C=null,cid=null,cfull=true,CV=.34;/* the full version is played more softly than the beat-only one */function cvol(){return ducked?CV*.4:cfull?CV*.48:CV;}
R.tune=function(id){cid=id;if(A)A.pause();want=false;var c=HP.ctx();if(!c||!window.HPChip)return;if(!C){var g=c.createGain();g.gain.value=window.HPVol?HPVol.game()/50:1;g.connect(c.destination);C=HPChip.create(c,g);}C.full(cfull);if(C.id!==id){C.stop();C.use(id);C.id=null;}C.setVolume(cvol());if(HP.snd.music&&!document.hidden)C.play(id);};
R.full=function(on){cfull=on;if(C){C.full(on);C.setVolume(cvol());}};
R.chip=function(){return C;};
var s0=R.stopMusic,d0=R.duck,r0=R.refresh;
R.stopMusic=function(){s0();cid=null;if(C)C.stop();};R.duck=function(on){d0(on);if(C)C.setVolume(cvol());};
R.refresh=function(){r0();if(!cid)return;if(HP.snd.music&&!document.hidden)R.tune(cid);else if(C)C.stop();};
document.addEventListener('visibilitychange',R.refresh);
/* an svg icon drawn small enough to sit in the pixel world */
var IC={};R.icon=function(name,size){var k=name+size;if(IC[k])return IC[k];var c=IC[k]=document.createElement('canvas');c.width=c.height=size;var i=new Image();i.onload=function(){var x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,size,size);};i.src=window.HPI&&HPI.src?HPI.src(name):'/sneak-peek/icons/ui/'+name+'.webp';return c;};
return R;
})();
