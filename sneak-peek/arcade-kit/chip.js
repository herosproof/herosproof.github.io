/* Hero's Proof sound chip: original tunes, written as notes and played live. No audio files.
   Six channels: melody, harmony, sparkle (arpeggio), bass, drums, magic. Take the melody out and the rest keeps going in time. */
(function(root){
'use strict';
/* Notes are "name/length in 16ths"; - is a rest. Every line of a section is one bar of 16. */
const SONGS={
 /* set = the mix chosen on the mixing board; trim evens out the loudness between songs */
 dash:{set:{mix:{melody:0.45,harmony:0.6,sparkle:0.1,bass:1.11,drums:0.42,magic:0.49},tempo:0.85,echo:0,lead:'p50'},trim:0.88,name:'Crystal Dash',jp:'クリスタル・ダッシュ',mood:'Bright and brave. The main adventure tune.',bpm:150,lead:'p25',bass:'octave',arp:'up',kit:'drive',order:'A B A C B',
  A:{c:'Eb Bb Cm Ab Eb Bb Ab Bb',m:`Eb5/3 G5/3 Bb5/4 G5/2 F5/2 Eb5/2
F5/3 Eb5/3 D5/4 Bb4/4 -/2
Eb5/3 G5/3 C6/4 Bb5/2 G5/2 F5/2
G5/4 F5/2 Eb5/2 C5/6 -/2
Eb5/3 G5/3 Bb5/4 G5/2 F5/2 Eb5/2
F5/3 G5/3 F5/2 D5/2 Bb4/2 D5/2 F5/2
Eb5/2 F5/2 G5/2 Ab5/2 C6/4 Ab5/4
Bb5/6 Ab5/2 F5/4 D5/2 F5/2`},
  B:{c:'Ab Bb Gm Cm Ab Bb Eb Bb7',big:1,m:`C6/4 Bb5/2 Ab5/2 G5/4 Eb5/4
F5/4 G5/2 Ab5/2 Bb5/6 -/2
Bb5/4 Ab5/2 G5/2 F5/4 D5/4
Eb5/3 F5/3 G5/8 -/2
C6/4 Bb5/2 Ab5/2 G5/2 Ab5/2 C6/4
D6/4 C6/2 Bb5/2 F5/4 Bb5/4
Eb6/3 D6/3 Bb5/4 G5/2 Bb5/4
Ab5/2 G5/2 F5/2 D5/2 F5/4 Bb5/4`},
  C:{c:'Cm Gm Ab Eb Fm Cm Ab Bb',calm:1,m:`G5/6 Eb5/2 C5/8
D5/6 F5/2 Bb5/8
C6/6 Bb5/2 Ab5/4 Eb5/4
G5/12 -/4
Ab5/3 G5/3 F5/2 C6/8
G5/3 F5/3 Eb5/2 C5/8
Eb5/2 F5/2 Ab5/2 C6/2 Eb6/8
D6/4 Bb5/4 F5/2 Ab5/2 Bb5/4`}},
 lantern:{set:{mix:{melody:0.14,harmony:0.37,sparkle:0.11,bass:0.8,drums:0.64,magic:0.33},tempo:1.0,echo:0,lead:'bell'},trim:1.1,name:'Lantern Night',jp:'ランタンの夜',mood:'Mysterious and magical, with a steady dance beat.',bpm:128,lead:'bell',bass:'pump',arp:'wave',kit:'four',order:'A A B A B',
  A:{c:'Cm Ab Eb Bb Cm Ab Eb Bb',m:`G5/4 Eb5/2 F5/2 G5/6 -/2
C6/4 Bb5/2 G5/2 Eb5/6 -/2
G5/4 F5/2 Eb5/2 Bb5/6 -/2
F5/3 D5/3 F5/2 Bb5/6 -/2
G5/4 Eb5/2 F5/2 G5/4 C6/4
Eb6/4 D6/2 C6/2 Ab5/6 -/2
Bb5/3 C6/3 Bb5/2 G5/4 Eb5/4
F5/6 D5/2 F5/4 D5/4`},
  B:{c:'Ab Bb Cm Gm Ab Bb Eb G7',big:1,m:`C6/3 C6/3 Bb5/2 C6/4 Eb6/4
D6/3 D6/3 C6/2 Bb5/4 F5/4
G5/3 C6/3 Eb6/2 D6/4 C6/4
Bb5/8 G5/4 D5/4
Ab5/2 Bb5/2 C6/2 Eb6/2 C6/4 Ab5/4
Bb5/2 C6/2 D6/2 F6/2 D6/4 Bb5/4
G6/6 F6/2 Eb6/4 Bb5/4
D6/4 B5/4 G5/4 B5/4`}},
 chase:{set:{mix:{melody:0.21,harmony:0.31,sparkle:0.09,bass:0.97,drums:1.02,magic:0.29},tempo:0.7,echo:0,lead:'p12'},trim:0.84,name:'Guardian Chase',jp:'守護者(しゅごしゃ)チェイス',mood:'Fast and cheeky. Run, run, run!',bpm:168,lead:'p12',bass:'gallop',arp:'down',kit:'break',order:'A A B C A B',
  A:{c:'Cm Cm Ab Bb Cm Cm Fm G7',m:`C5/2 -/1 C5/1 Eb5/2 G5/2 F#5/2 G5/2 Eb5/2 C5/2
C6/2 Bb5/2 G5/2 Eb5/2 F5/3 Eb5/3 D5/2
C5/2 -/1 C5/1 Eb5/2 Ab5/2 G5/2 Ab5/2 Eb5/2 C5/2
D6/2 C6/2 Bb5/2 F5/2 Ab5/3 G5/3 F5/2
C5/2 -/1 C5/1 Eb5/2 G5/2 F#5/2 G5/2 Eb5/2 C5/2
C6/2 D6/2 Eb6/4 D6/2 C6/2 Bb5/2 G5/2
Ab5/3 C6/3 F6/2 Eb6/2 C6/2 Ab5/4
G5/2 B5/2 D6/2 F6/2 Eb6/2 D6/2 B5/4`},
  B:{c:'Ab Bb Cm Eb Fm Ab G G7',big:1,m:`Eb6/6 C6/2 Ab5/4 C6/4
D6/6 Bb5/2 F5/4 Bb5/4
Eb6/3 D6/3 C6/2 G5/8
Bb5/3 C6/3 Bb5/2 G5/8
Ab5/4 C6/4 F6/4 Eb6/4
Eb6/3 D6/3 C6/2 Ab5/4 C6/4
D6/12 B5/2 D6/2
G6/4 F6/2 D6/2 B5/4 G5/4`},
  C:{c:'Cm Ab Eb Bb Cm Ab Eb Bb',calm:1,m:`G5/8 Eb5/8
C5/8 Eb5/8
Bb5/8 G5/8
F5/12 -/4
G5/8 C6/8
Eb6/8 C6/8
Bb5/4 C6/4 Bb5/4 G5/4
F5/4 D5/4 Bb4/4 D5/4`}},
 skip:{set:{mix:{melody:0.07,harmony:0.15,sparkle:0.05,bass:0.79,drums:0.43,magic:0.22},tempo:0.78,echo:0,lead:'bell'},trim:1.6,name:'Storybook Skip',jp:'えほんの さんぽ',mood:'Bouncy and sweet, like skipping through town.',bpm:138,swing:.3,lead:'p50',bass:'oompah',arp:'skip',kit:'shuffle',order:'A A B A B',
  A:{c:'Bb Gm Eb F Bb Gm Cm:F Bb',m:`D5/2 F5/2 Bb5/4 A5/2 Bb5/2 F5/4
G5/2 A5/2 Bb5/4 D6/4 Bb5/4
G5/2 Bb5/2 Eb6/4 D6/2 C6/2 Bb5/4
A5/4 C6/2 A5/2 F5/6 -/2
D5/2 F5/2 Bb5/4 A5/2 Bb5/2 F5/4
G5/2 A5/2 Bb5/4 D6/2 Eb6/2 D6/4
C6/2 Bb5/2 G5/2 Eb5/2 F5/2 A5/2 C6/4
Bb5/4 F5/2 D5/2 Bb4/4 -/4`},
  B:{c:'Eb F Dm Gm Cm F Bb F7',big:1,m:`Eb6/6 D6/2 Bb5/4 G5/4
C6/6 Bb5/2 A5/4 F5/4
D6/4 A5/2 F5/2 A5/4 D6/4
Bb5/8 G5/4 D5/4
Eb5/2 G5/2 C6/2 Eb6/2 D6/2 C6/2 G5/4
F5/2 A5/2 C6/2 F6/2 Eb6/2 C6/2 A5/4
D6/3 Bb5/3 F5/2 D5/2 F5/2 Bb5/4
C6/4 A5/4 C6/2 D6/2 Eb6/4`}}};
/* k kick · s snare · h hat · o open hat (x = hit, . = none), one bar of 16 */
const KITS={
 drive:{k:'x..x..x.x..x..x.',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',o:'..............x.',fill:'x...x.x.x.xxxxxx'},
 four:{k:'x...x...x...x...',s:'....x.......x..x',h:'..x...x...x...x.',o:'......x.......x.',fill:'....x.....x.xxxx'},
 break:{k:'x..x......x..x..',s:'....x..x.x..x..x',h:'x.x.x.x.x.x.x.x.',o:'......x.........',fill:'x.xxx.xxx.xxxxxx'},
 shuffle:{k:'x.....x.x.......',s:'....x.......x...',h:'x..xx..xx..xx..x',o:'',fill:'....x..xx..xx.xx'}};
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>{const m=/^([A-G])([b#]?)(\d)$/.exec(n);return SEMI[m[1]]+(m[2]==='b'?-1:m[2]==='#'?1:0)+12*(+m[3]+1);},hz=m=>440*Math.pow(2,(m-69)/12);
const chord=n=>{const m=/^([A-G][b#]?)(m?)(7?)$/.exec(n),r=midi(m[1]+'3')%12,t=[0,m[2]?3:4,7];if(m[3])t.push(10);return{r,t:t.map(x=>r+x)};};
/* turn a song into a flat list of bars: {chords (one per 16th), melody notes, section info} */
function build(id){const S=SONGS[id],bars=[];S.order.split(' ').forEach((k,si,all)=>{const P=S[k],C=P.c.split(' '),M=P.m.trim().split('\n');M.forEach((l,i)=>{const cs=C[i].split(':').map(chord),notes=[];let t=0;for(const x of l.trim().split(/\s+/)){const[n,d]=x.split('/');if(n!=='-')notes.push({t,d:+d,m:midi(n)});t+=+d;}if(t!==16)console.warn(id,k,i+1,'has',t);
   bars.push({ch:s=>cs[Math.floor(s/16*cs.length)],notes,big:!!P.big,calm:!!P.calm,first:i===0,last:i===M.length-1,i,sec:k,start:si===0});});});return bars;}
const CH=['melody','harmony','sparkle','bass','drums','magic'],MIX={melody:.8,harmony:.6,sparkle:.6,bass:.62,drums:.62,magic:.8};
function Chip(ctx,out){
  const C={ctx,mix:Object.assign({},MIX),mute:{},tempo:1,echo:.28,lead:null,playing:false,id:null,on:null},bus={},an={};
  const master=ctx.createGain(),comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.16;master.gain.value=.55;master.connect(comp);comp.connect(out||ctx.destination);C.master=master;
  const dl=ctx.createDelay(1.5),fb=ctx.createGain(),wet=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;fb.gain.value=.36;wet.gain.value=C.echo;dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(master);
  for(const c of CH){const g=ctx.createGain(),a=ctx.createAnalyser();a.fftSize=512;g.gain.value=C.mix[c];g.connect(a);a.connect(master);if(c==='melody'||c==='magic'||c==='sparkle'){const s=ctx.createGain();s.gain.value=c==='sparkle'?.35:c==='magic'?.9:.55;g.connect(s);s.connect(dl);}bus[c]=g;an[c]=a;}
  C.analyser=an;
  const waves={},pulse=d=>waves[d]||(waves[d]=(()=>{const n=24,re=new Float32Array(n),im=new Float32Array(n);for(let i=1;i<n;i++)im[i]=2/(i*Math.PI)*Math.sin(i*Math.PI*d);return ctx.createPeriodicWave(re,im);})());
  const nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),nd=nb.getChannelData(0);{let r=1,v=0;for(let i=0;i<nd.length;i++){if(i%2===0){r=(r*16807)%2147483647;v=r/1073741823-1;}nd[i]=v;}}
  function tone(c,type,f,t,d,vol,o){o=o||{};const x=ctx.createOscillator(),g=ctx.createGain();if(typeof type==='number')x.setPeriodicWave(pulse(type));else x.type=type;x.frequency.setValueAtTime(f,t);if(o.to)x.frequency.exponentialRampToValueAtTime(o.to,t+(o.gl||d));if(o.vib&&d>.22){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.007,t+Math.min(d,.35));l.connect(lg);lg.connect(x.frequency);l.start(t);l.stop(t+d+.05);}
    const a=o.a||.004,s=o.s==null?.7:o.s;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(Math.max(.0008,vol*s),t+a+(o.dk||.07));g.gain.setValueAtTime(Math.max(.0008,vol*s),t+Math.max(a+(o.dk||.07),d-.02));g.gain.exponentialRampToValueAtTime(.0005,t+Math.max(a+(o.dk||.07),d-.02)+(o.r||.03));
    x.connect(g);g.connect(bus[c]);x.start(t);x.stop(t+Math.max(a+(o.dk||.07),d)+(o.r||.03)+.03);}
  function bell(c,f,t,d,vol){tone(c,'triangle',f,t,d,vol,{s:.25,dk:d*.7,r:.12});tone(c,'sine',f*2,t,d*.6,vol*.4,{s:.1,dk:d*.4,r:.08});if(f<1700)tone(c,'sine',f*5.4,t,.05,vol*.16,{s:.05,dk:.04});}
  function noise(t,d,vol,f,type,q){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=nb;s.loop=true;b.type=type||'highpass';b.frequency.value=f;b.Q.value=q||.7;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(b);b.connect(g);g.connect(bus.drums);s.start(t,(t*7.3)%.8);s.stop(t+d+.02);}
  const D={k(t){tone('drums','sine',165,t,.15,.95,{to:44,gl:.09,s:.35,dk:.09});tone('drums','square',90,t,.018,.16);},s(t,v){noise(t,.15,.5*(v||1),1700,'bandpass',.6);tone('drums','triangle',235,t,.07,.4*(v||1),{to:140,s:.2,dk:.05});},h(t,v){noise(t,.035,.17*(v||1),7600);},o(t){noise(t,.17,.15,6800);},crash(t){noise(t,.9,.2,5200);noise(t,.4,.12,2600,'bandpass');}};
  /* one 16th step of the song */
  function step(S,bars,b,s,t,L){
    const B=bars[b],c=B.ch(s),R=36+(c.r+12-3)%12+3-12+12,near=(m,lo)=>{while(m<lo)m+=12;while(m>=lo+12)m-=12;return m;},root=near(36+c.r,38),calm=B.calm,big=B.big;
    /* melody and its shadow */
    for(const n of B.notes)if(n.t===s){const d=n.d*L*.94,type=C.lead||S.lead,f=hz(n.m);
      if(type==='bell')bell('melody',f,t,Math.max(d,.22),.66);else tone('melody',{p12:.125,p25:.25,p50:.5}[type],f,t,d,.7,{s:.62,vib:1});
      if(n.d>=2){let h=n.m-3;const set=c.t.map(x=>x%12);while(!set.includes(((h%12)+12)%12))h--;tone('harmony',.5,hz(h),t,d,.42,{s:.55});}}
    /* bass */
    const bs=(m,len,v)=>{tone('bass','triangle',hz(m),t,len*L*.9,.62*(v||1),{s:.75});tone('bass',.5,hz(m),t,len*L*.8,.07*(v||1),{s:.4});};
    if(calm){if(s===0)bs(root,6);if(s===8)bs(root+7>50?root-5:root+7,6);}
    else if(S.bass==='octave'){if(s%2===0)bs(root+(s%4===2?12:0),1.7,s%8===0?1.1:.9);}
    else if(S.bass==='gallop'){if(s%4!==1)bs(root+(s===14?7:s===10?12:0),s%4===0?1.7:.85,s%4===0?1.1:.85);}
    else if(S.bass==='pump'){if(s%4===2)bs(root+12,1.8);if(s%8===0)bs(root,1.6,1.1);if(s===15)bs(root+7,.9,.8);}
    else if(S.bass==='oompah'){if(s===0)bs(root,3);if(s===8)bs(near(root+7,34),3);if(s===14)bs(near(root+4+(c.t[1]-c.r===3?-1:0),36),1.6,.8);}
    /* arpeggio */
    const T=[...c.t.slice(0,3),c.t[0]+12,c.t[1]+12,c.t[2]+12].map(x=>x+60),sp=(m,v,d)=>tone('sparkle',calm?.25:.125,hz(m),t,(d||.9)*L,(v||1)*.52,{s:.34,dk:.06});
    if(S.arp==='up'){if(!calm||s%2===0)sp(T[[0,1,2,3,4,3,2,1][calm?s/2%8:s%8]],s%4===0?1.2:.9);}
    else if(S.arp==='down'){if(!calm||s%2===0)sp(T[[5,3,2,4,3,1,3,2][calm?s/2%8:s%8]],s%4===0?1.2:.85);}
    else if(S.arp==='wave'){if(s%2===0||big)sp(T[[0,2,3,4,5,4,3,2,1,2,3,5,4,3,2,1][s]],s%4===2?1.25:.85,1.4);}
    else if(s%4===0||s%4===3)sp(T[[2,3,4,3,5,4,3,2][Math.floor(s/2)]],s%4===0?1.1:.8,1.2);
    /* chord stabs on the off-beat keep the drive when the melody is out */
    if(!calm&&(S.kit==='shuffle'?s===4||s===12:s===6||s===12||(big&&s===2)))c.t.slice(0,3).forEach(x=>tone('sparkle',.5,hz(near(x+60,58)),t,1.5*L,.17,{s:.4}));
    /* drums */
    const kit=KITS[S.kit],hit=(p,i)=>p&&p[i]==='x',fill=B.last&&s>=8;
    if(calm){if(s===0||(B.i>3&&s===8))D.k(t);if(s%4===0&&B.i>3)D.h(t,.8);if(fill&&hit(kit.fill,s))D.s(t,.35+s*.035);}
    else{if(hit(kit.k,s)&&!(fill&&s>12))D.k(t);if(fill?hit(kit.fill,s):hit(kit.s,s))D.s(t,fill?.55+(s-8)*.05:(s%4?.35:1));if(hit(kit.h,s))D.h(t,s%4===2?1.25:.8);if(hit(kit.o,s))D.o(t);}
    if(B.first&&s===0&&!B.start)D.crash(t);
    /* magic: glittering run into each new part, a bell on the way, a rising whoosh */
    const G=[0,1,2,3,4,5,6,7,8,9].map(i=>T[i%3]+12*Math.floor(i/3)-12);
    if(B.last&&s>=6)bell('magic',hz(G[s-6]),t,.3,.2+(s-6)*.012);
    if(B.i%4===1&&(s===10||s===12||s===14))bell('magic',hz(T[[3,5,4][(s-10)/2]]+12),t,.45,.32);
    if(calm&&s%8===4)bell('magic',hz(T[(B.i+s/4)%6]+12),t,.7,.27);
    if(B.last&&s===8)tone('magic','sine',300,t,8*L,.045,{to:2400,s:1,a:.3});
    if(B.first&&s===0)[0,2,3].forEach((k,i)=>bell('magic',hz(T[k]+12),t+i*.03,1.1,.2));
  }
  let timer=null,pos=0,at=0,bars=null;
  const len=()=>60/(SONGS[C.id].bpm*C.tempo)/4;
  function pump(){const S=SONGS[C.id];while(at<ctx.currentTime+.18){const b=Math.floor(pos/16)%bars.length,s=pos%16,L=len(),sw=S.swing&&s%2?S.swing*L:0;step(S,bars,b,s,at+sw,L);if(C.on)C.on(b,s,at,bars);at+=L;pos++;}}
  C.set=(c,v)=>{if(v!=null)C.mix[c]=v;bus[c].gain.setTargetAtTime(C.mute[c]?0:C.mix[c],ctx.currentTime,.06);};
  C.muted=(c,m,slow)=>{C.mute[c]=m;bus[c].gain.setTargetAtTime(m?0:C.mix[c],ctx.currentTime,slow||.06);};
  /* the game's switch: full = with the tune, not full = beat, bass, sparkle and magic only */
  C.full=on=>{for(const c of['melody','harmony'])C.muted(c,!on,.12);};
  C.setEcho=v=>{C.echo=v;wet.gain.setTargetAtTime(v,ctx.currentTime,.05);};let vol=.55;const level=()=>master.gain.setTargetAtTime(vol*((SONGS[C.id]||{}).trim||1),ctx.currentTime,.08);C.setVolume=v=>{vol=v;level();};
  /* use a song's own chosen mix */
  C.use=id=>{const s=SONGS[id].set;C.id=id;for(const c of CH)C.set(c,s.mix[c]);C.lead=s.lead;C.tempo=s.tempo;C.setEcho(s.echo);level();};
  const tune=()=>dl.delayTime.setTargetAtTime(Math.min(1.4,len()*3),ctx.currentTime,.05);C.setTempo=v=>{C.tempo=v;if(C.id)tune();};
  C.play=(id,from)=>{const same=C.id===id;if(C.playing&&same&&from==null)return;C.stop();C.id=id;bars=build(id);C.bars=bars;pos=from==null?(same?pos-pos%16:0):from*16;at=ctx.currentTime+.06;tune();C.playing=true;level();pump();timer=setInterval(pump,45);};
  C.stop=()=>{clearInterval(timer);timer=null;C.playing=false;};C.rewind=()=>{pos=0;};C.where=()=>pos;
  /* render straight into an offline context (used for tests) */
  C.render=(id,n)=>{C.use(id);master.gain.value=.55*(SONGS[id].trim||1);bars=build(id);dl.delayTime.value=len()*3;let t=.02;const S=SONGS[id];n=n||bars.length;for(let p=0;p<n*16;p++){const L=len();step(S,bars,Math.floor(p/16)%bars.length,p%16,t+(S.swing&&p%2?S.swing*L:0),L);t+=L;}return t;};
  return C;
}
root.HPChip={SONGS,CH,MIX,build,midi,hz,create:Chip};
})(window);
