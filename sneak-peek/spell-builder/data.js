/* Spell Builder: pictures and voices. The sentences are in /quest-kit/lines.js */
(function(){'use strict';
/* pictures, and Lumi's recorded voice (the device voice helps out when a clip is missing) */
let cur=null;const slug=w=>w.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');
const tts=t=>{PV.stop();if(!HP.snd.voice)return;try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.82;speechSynthesis.speak(u);}catch(e){}};
const file=(k,t)=>{PV.stop();if(!HP.snd.voice)return;const a=cur=new Audio('/story-mode/voice/lumi/'+k+'.mp3');let d=0;const back=()=>{if(!d&&cur===a){d=1;tts(t);}};a.onerror=back;const p=a.play();if(p)p.catch(e=>{if(e.name!=='AbortError')back();});};
window.PV={ui:n=>'/sneak-peek/icons/ui/'+n+'.webp',word:n=>'/sneak-peek/icons/words/'+n+'.webp',tts,stop(){if(cur){cur.pause();cur=null;}try{speechSynthesis.cancel();}catch(e){}},
  say:(k,t)=>file(k,t)};
HP.starfield();
})();
