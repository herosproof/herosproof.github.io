/* Speaking Quest: hearing and checking. This is the engine Speaking Quest always had: it decides whether what you said was right.
   SpeechRecognition needs the microphone for itself on phones and tablets, so a recording is always made separately */
window.SQ=(function(){'use strict';
const log=/[?&]debug=1/.test(location.search)?m=>console.log('[speaking]',m):()=>{};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
const NAUGHTY=/\b(f+u+c*k\w*|sh+i+t\w*|bitch\w*|asshole|arse|cunt\w*|dick\w*|pussy|bastard|nigg\w*|slut|whore|sexy?|penis|vagina|boobs?|damn|crap)\b/i;
function isNaughty(t){t=String(t||'');return NAUGHTY.test(t)||t.indexOf('*')>=0;}
function anyNaughty(alts){return (alts||[]).some(isNaughty);}
function listenOnce(onResult){
  if(!SR){onResult([],'no-sr');return;}
  const r=new SR();r.lang='en-US';r.interimResults=false;r.maxAlternatives=4;
  let got=false,err=null;
  r.onresult=e=>{got=true;const a=[].map.call(e.results[0],x=>x.transcript);log('SR heard: '+a.join(' | '));onResult(a);};
  r.onerror=e=>{err=(e&&e.error)||'error';log('SR error: '+err);};
  r.onend=()=>{if(!got)onResult([],err||'no-speech');};
  try{r.start();}catch(e){log('SR start failed: '+e);onResult([],'start-failed');}
  return r;
}
const CONTR={"i'm":"i am","im":"i am","you're":"you are","youre":"you are","he's":"he is","hes":"he is","she's":"she is","shes":"she is","it's":"it is","its":"it is","that's":"that is","thats":"that is","what's":"what is","whats":"what is","who's":"who is","whos":"who is","we're":"we are","they're":"they are","let's":"let us","lets":"let us","don't":"do not","dont":"do not","doesn't":"does not","doesnt":"does not","isn't":"is not","isnt":"is not","aren't":"are not","arent":"are not","can't":"can not","cant":"can not","cannot":"can not","won't":"will not","wont":"will not","didn't":"did not","didnt":"did not","wasn't":"was not","wasnt":"was not","weren't":"were not","werent":"were not","where's":"where is","wheres":"where is","here's":"here is","heres":"here is","we'd":"we would","wed":"we would","i'd":"i would"};
const NUMW={"0":"zero","1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","11":"eleven","12":"twelve","20":"twenty","30":"thirty","100":"hundred"};
function normEn(s){
  s=String(s||'').toLowerCase().replace(/[\u2019\u2018\u00b4`]/g,"'");
  s=s.replace(/[^a-z0-9'\s]/g,' ').replace(/\s+/g,' ').trim();
  return s.split(' ').map(w=>CONTR[w]||NUMW[w]||w).join(' ');
}
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;
  let prev=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const cur=[i];
    for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    prev=cur;}
  return prev[n];}
/* an important word must be there, or something that sounds close to it: "vet" is not "doctor", but "docter" is */
const SMALL=/^(a|an|the|is|are|am|was|were|to|of|at|in|on|it|i|and|for|do|does|did|not|will|would|us|has|have|my|so|too|very|please)$/;
function keyWords(tt,st){const rest=st.filter(x=>!tt.includes(x));return tt.every(w=>SMALL.test(w)||st.includes(w)||rest.some(x=>lev(x,w)/Math.max(x.length,w.length)<=0.62));}
function fuzzyPass(alts,item){
  const targets=(item.accept||[item.en]).map(normEn);
  for(let k=0;k<alts.length;k++){const s=normEn(alts[k]);if(!s)continue;
    for(let j=0;j<targets.length;j++){const t=targets[j];
      if(s===t)return true;
      const sq=s.replace(/[' ]/g,''),tq=t.replace(/[' ]/g,'');
      if(sq===tq)return true; /* "everyday" vs "every day" etc. */
      const st=s.split(' '),tt=t.split(' ');
      if(tq.length>5&&lev(sq,tq)/tq.length<=0.18&&(st.length!==tt.length||keyWords(tt,st)))return true; /* small mishears pass */
      const bag={};
      st.forEach(w=>bag[w]=(bag[w]||0)+1);
      let hit=0;tt.forEach(w=>{if(bag[w]>0){bag[w]--;hit++;}});
      if(hit/tt.length>=0.8&&st.length<=tt.length+3&&keyWords(tt,st))return true;
    }}
  return false;
}
return{SR,listenOnce,normEn,fuzzyPass,anyNaughty};
})();
