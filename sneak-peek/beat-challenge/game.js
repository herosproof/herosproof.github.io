/* Beat Challenge: say every word right on the beat, while Lumi and the Heroes dance */
(function(){'use strict';
const{$,ruby,shuffle,store,calm,esc}=HP,A=HPArt,sfx=Pix.sfx,H=112;
const HERO=[['girl','Girl','おんなのこ'],['boy','Boy','おとこのこ']];
const SPEED=[.5,.75,.9,1,1.1,1.25];
const cfg={};cfg.hero=store.get('hp-hero','girl')==='boy'?'boy':'girl';cfg.speed=+store.get('hp_beat_speed',1);if(!SPEED.includes(cfg.speed))cfg.speed=1;
let G=null,clk=0;
/* when each word comes, in seconds of the song: 6 rounds of 8 words. show: when the cards of a round appear */
const T={intro:2.496584,show:[2.808657,8.045562,13.27791,18.537594,23.781332,29.020514],outro:34.266065,
  beat:[5.41459,5.745011,6.067769,6.399148,6.723822,7.049454,7.379396,7.702761,10.658849,10.98927,11.312029,11.643407,11.968081,12.293713,12.623655,12.94702,15.906567,16.236988,16.559747,16.891125,17.215799,17.541431,17.871373,18.194738,21.153768,21.484189,21.806947,22.138326,22.463,22.788632,23.118574,23.441939,26.397594,26.728014,27.050773,27.382152,27.706826,28.032458,28.3624,28.685764,31.63795,31.96837,32.291129,32.622508,32.947182,33.272814,33.602756,33.92612]},N=8,R=6,STEP=.3275;
/* every beat of the song, also between the words, for the dancing */
const beatAt=t=>(t-T.beat[0])/STEP+64;
const WD=[{id:'castle',song:'skip',land:['#7fb45c','#93c76c','#679c4b','#44703a'],path:['#ead7bb','#f4e8d2','#dcc6a4','#b79c7a']},{id:'forest',song:'lantern',land:['#4f9150','#62a65c','#3f7a45','#28533a'],path:['#dcc592','#e8d6a8','#ccb27c','#a98d58']},{id:'mountain',song:'chase',land:['#86594c','#966858','#70473f','#472a2c'],path:['#cfa585','#dcb698','#bd9070','#8f6549']},{id:'sky',song:'dash',land:['#dcebfb','#f1f8ff','#c4daf2','#7f9fcf'],path:['#b2cdec','#c6dcf4','#9cbbe0','#7f9fcf']}];
A.ready(()=>WD.forEach(w=>A.land(w.id)));
const ic=n=>`<img src="${PV.ui(n)}" alt="">`,src=p=>p&&p.slice(0,2)==='u:'?PV.ui(p.slice(2)):p&&p.slice(0,5)==='data:'?p:PV.word(p);
/* a picture for a word: painted, or the photo or emoji of your own set */
const face=w=>w.img?`<img src="${esc(w.img)}" alt="">`:w.pic?`<img src="${esc(src(w.pic))}" alt="">`:w.icon?`<span class="em">${esc(w.icon)}</span>`:`<span class="em abc">${esc((w.en||'?')[0].toUpperCase())}</span>`;
/* ---- the field ---- */
const cv=$('cv'),g=cv.getContext('2d');const VIEW=74,GROUND=107;let OY=0,Z=3,last=0,W=240,bg=null,bgk='';
function size(){const r=(cv.parentElement).getBoundingClientRect();if(!r.width||!r.height)return;const h=r.height-8,w=r.width-8;const near=cv.parentElement.id==='show',m=near?118:150,V=Math.max(near?VIEW:H,m*h/w);OY=(near?GROUND:H)-V;/* a tall window shows more sky, never a stretched picture *//* the title page looks from close by */W=Math.max(m,Math.round(V*w/h));/* as many pixels as the screen really has */Z=Math.max(2,Math.min(12,h*(devicePixelRatio||1)/V));const cw=Math.round(W*Z),ch=Math.round(V*Z);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;if(last&&(!G||G.wd))draw();}}
new ResizeObserver(size).observe($('field'));new ResizeObserver(size).observe($('show'));
function rnd(s){let a=s*9301+49297;return()=>(a=(a*9301+49297)%233280)/233280;}
function back(wd){const k=wd.id+W;if(bgk===k)return bg;bgk=k;bg=document.createElement('canvas');bg.width=W;bg.height=H;const x=bg.getContext('2d'),r=rnd(wd.id.length*7+3),L=wd.land,P=wd.path;x.fillStyle=L[0];x.fillRect(0,0,W,H);
  for(let i=0;i<W*1.5;i++){const a=r()*W|0,b=r()*H|0,n=1+r()*4|0;x.fillStyle=L[1+(r()*2|0)];x.fillRect(a,b,n,1);if(r()<.3)x.fillRect(a+1,b-1,1,1);}
  for(let i=0;i<W;i++){const u=Math.round(Math.sin(i*.09)*1.3+Math.sin(i*.31)),t=73+u,b=104+Math.round(Math.sin(i*.12+2)*1.4);x.fillStyle=L[3];x.fillRect(i,t-1,1,1);x.fillRect(i,b,1,1);x.fillStyle=P[3];x.fillRect(i,t,1,1);x.fillStyle=P[0];x.fillRect(i,t+1,1,b-t-1);x.fillStyle=P[1];x.fillRect(i,t+1,1,2);x.fillStyle=P[2];x.fillRect(i,b-2,1,2);}
  for(let i=0;i<W/3;i++){const a=r()*W|0,b=78+r()*22|0;x.fillStyle=P[1+(r()*2|0)];x.fillRect(a,b,2+r()*3|0,1);}return bg;}
const shade=(x,y,r)=>{g.fillStyle='rgba(40,20,50,.28)';g.beginPath();g.ellipse(x,y,r,r*.32,0,0,7);g.fill();};
function deco(wd,front){const n=Math.ceil(W/56),r=rnd(wd.id.length*13+5);for(let i=0;i<n;i++){const s=i*56+10+r()*26;if(!front){const k=(i*2+(r()*2|0))%5,p=A.PROPS[wd.id][k],w=48+r()*14|0,h=Math.round(w*p[3]/p[2]),c=A.prop(wd.id,k,w,h);if(c)g.drawImage(c,s-w/2|0,71-h,w,h);}else if(i%2){const k=10+(r()*5|0),p=A.PROPS[wd.id][k],w=15+r()*6|0,h=Math.round(w*p[3]/p[2]),c=A.prop(wd.id,k,w,h);if(c&&Math.abs(s+w/2-W/2)>26)g.drawImage(c,s|0,111-h,w,h);}}}
const sparks=[];function burst(x,y,cols,n){for(let i=0;i<n;i++)sparks.push({x,y,vx:(Math.random()-.5)*110,vy:-20-Math.random()*70,t:.5+Math.random()*.4,c:cols[i%cols.length]});}
/* one soft puff, painted once */const PF=(()=>{const c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d');for(const[a,b,q,h]of[[36,38,32,'104,58,160'],[26,28,18,'170,126,226'],[46,26,15,'196,160,240']]){const d=x.createRadialGradient(a,b,0,a,b,q);d.addColorStop(0,`rgba(${h},.85)`);d.addColorStop(.55,`rgba(${h},.5)`);d.addColorStop(1,`rgba(${h},0)`);x.fillStyle=d;x.fillRect(0,0,72,72);}return c;})();
function puff(x,y,r,a){g.globalAlpha=a;g.drawImage(PF,x-r,y-r,r*2,r*2);g.globalAlpha=1;}
/* soft round light */
const LT={};function light(x,y,rad,c,a){let q=LT[c];if(!q){q=LT[c]=document.createElement('canvas');q.width=q.height=64;const k=q.getContext('2d'),d=k.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,c);d.addColorStop(.35,c+'aa');d.addColorStop(1,c+'00');k.fillStyle=d;k.fillRect(0,0,64,64);}g.globalAlpha=Math.max(0,Math.min(1,a));g.drawImage(q,x-rad,y-rad,rad*2,rad*2);g.globalAlpha=1;}
function heart(x,y,z,a){g.save();g.globalAlpha=a;g.translate(x,y);g.scale(z/5,z/5);g.beginPath();g.moveTo(0,5);g.bezierCurveTo(-9,-1,-5,-8,0,-3);g.bezierCurveTo(5,-8,9,-1,0,5);g.closePath();g.fillStyle='#ff6f9c';g.strokeStyle='#7a1f4a';g.lineWidth=1.6;g.fill();g.stroke();g.restore();}
/* a four-pointed glint */
function glint(x,y,rad,c,rot,a){g.save();g.globalAlpha=Math.max(0,Math.min(1,a));g.translate(x,y);g.rotate(rot||0);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const q=i%2?rad*.24:rad,b=i*Math.PI/4;g.lineTo(Math.cos(b)*q,Math.sin(b)*q);}g.closePath();g.fill();g.restore();}
/* little lights that fall like stars after a hit */
const embers=[];function shower(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=25+Math.random()*75;embers.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,t:.7+Math.random()*.7,m:1.4,r:1.6+Math.random()*2.6,c:[LI,WH,GO,YE,PU][i%5],w:Math.random()*6});}}


const PU='#8a3df0',LI='#d9b8ff',GO='#ffb02e',YE='#ffe680',WH='#ffffff',GY=95;A.fight();
const fighter=(who,f,x,y,o)=>{if(!A.fight(g,who,f,x,y,o))who==='lumi'?A.walk(g,who,o&&o.flip?'left':'right',0,x,y):A.person(g,who,'right',0,x,y,o);};
/* ---- the dance: one pose for each beat ---- */
const STEPS={hero:[[10,3,0],[0,0,0],[11,7,0],[1,0,0],[10,3,1],[0,0,1],[11,7,1],[1,0,1]],side:[[0,0,0],[11,6,0],[1,0,0],[10,3,0],[0,0,1],[11,6,1],[1,0,1],[10,3,1]],lumi:[[2,0,0],[10,4,0],[3,0,0],[11,7,0],[2,0,1],[10,4,1],[3,0,1],[11,7,1]]};
const COL=['#ff6fb0','#ffd23a','#58c8ff','#9b7bff'];
function dancer(who,k,x,y,b,mv,big){const s=STEPS[k][((b|0)%8+8)%8],u=b-Math.floor(b),hop=mv?Math.sin(Math.min(1,u/.8)*Math.PI)*s[1]:0,lean=mv?((b|0)%2?1:-1)*2*Math.sin(u*3.14):0;shade(x,y,big?9:8);fighter(who,mv?s[0]:(calm?0:(clk*1.6|0)%2),Math.round(x+lean),y-hop,{flip:!!s[2]!==(k==='side')});}
function spot(x,y,c,a,sw){/* a beam from the ceiling */const tx=x+sw;g.save();const q=g.createLinearGradient(0,0,0,y);q.addColorStop(0,c);q.addColorStop(1,c+'22');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.moveTo(tx-3,-4);g.lineTo(tx+3,-4);g.lineTo(x+19,y);g.ellipse(x,y,19,6,0,0,Math.PI);g.closePath();g.fill();g.restore();light(x,y,24,c,a*1.5);}
function tile(x,y,w,c,a){g.save();g.globalAlpha=a;g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.ellipse(x,y,w,w*.3,0,0,7);g.fill();g.stroke();g.restore();}
function musicNote(x,y,z,c,a,two){g.save();g.globalAlpha=Math.max(0,Math.min(1,a));g.translate(x,y);g.scale(z,z);g.lineJoin='round';for(const p of[1,0]){g.fillStyle=g.strokeStyle=p?'#3a1c66':c;g.lineWidth=p?3.4:1.5;const d=(a,b)=>{g.beginPath();g.ellipse(a,b,2.4,1.8,-.4,0,7);g.fill();if(p){g.lineWidth=2;g.stroke();g.lineWidth=3.4;}g.beginPath();g.moveTo(a+2,b);g.lineTo(a+2,b-9);g.stroke();};d(0,0);if(two){d(7,-1);g.beginPath();g.moveTo(2,-9);g.lineTo(9,-10);g.stroke();}else{g.beginPath();g.moveTo(2,-9);g.quadraticCurveTo(6,-7,5,-3.5);g.stroke();}}g.restore();}
const notes=[];function toss(x,y,n){for(let i=0;i<n;i++)notes.push({x:x+(Math.random()-.5)*20,y,vx:(Math.random()-.5)*36,vy:-26-Math.random()*22,t:1.5,c:COL[(Math.random()*4)|0],z:.75+Math.random()*.45,two:Math.random()<.5});}
function big(w,t){/* the word of this beat, big above the stage */const a=Math.min(1,t/.08),z=1+Math.max(0,.35-t*2);const n=w.length,s=Math.min(17,(W-24)/n/.58);g.save();g.translate(W/2,17);g.scale(z,z);g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';g.font=`700 ${s}px 'Comic Relief',Fredoka,sans-serif`;g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#4a2080';g.strokeText(w,0,0);g.fillStyle=YE;g.fillText(w,0,0);g.restore();}
/* all four places are fetched at the start, so none pops in late */
['festival','hall','bakery','harbour'].forEach(A.scene);
function draw(){const S=G||DEMO,wd=WD[S.land%4],b=S.b,mv=S.mv,u=b-Math.floor(b),hit=mv?Math.pow(1-u,2):0,i=((b|0)%4+4)%4;g.setTransform(Z,0,0,Z,0,-OY*Z);const pl=A.place(g,['festival','hall','bakery','harbour'][S.land%4],W,GY,OY);if(!pl){if(OY<0){g.fillStyle='#24145c';g.fillRect(0,OY,W,-OY);}g.imageSmoothingEnabled=false;g.drawImage(back(wd),0,0);g.imageSmoothingEnabled=true;deco(wd,0);}g.fillStyle='rgba(24,8,62,.3)';g.fillRect(0,OY,W,H-OY);
  const x=W/2,gap=Math.min(56,W*.29),X=[x-gap,x,x+gap],Y=[88,97,88],sw=calm||!mv?0:Math.sin(b*Math.PI/4)*18;
  for(let k=0;k<3;k++){const c=COL[(k+i)%4];spot(X[k],Y[k],c,.2+hit*.2,(k-1)*8+sw*(k-1||.6));tile(X[k],Y[k],k===1?21:17,c,.45+hit*.45);}
  const o=S.hero==='boy'?'girl':'boy';dancer('lumi','lumi',X[0],Y[0],b,mv);dancer(o,'side',X[2],Y[2],b,mv);dancer(S.hero,'hero',X[1],Y[1],b,mv,1);if(!pl)deco(wd,1);
  for(const p of notes)musicNote(p.x,p.y,p.z,p.c,p.t*1.4,p.two);if(embers.length)for(const p of embers)glint(p.x,p.y,p.r*(.7+.3*Math.sin(clk*14+p.w)),p.c,p.w+clk*2,Math.min(1,p.t*1.8));
  if(S.word&&S.wt<.62)big(S.word,S.wt);}
const DEMO={hero:cfg.hero,land:0,b:0,mv:true};
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;if(!HPF.open)clk+=dt;for(let i=embers.length;i--;){const p=embers[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.vy+=46*dt;if((p.t-=dt)<=0)embers.splice(i,1);}for(let i=notes.length;i--;){const p=notes[i];p.x+=p.vx*dt;p.y+=p.vy*dt;if((p.t-=dt)<=0)notes.splice(i,1);}
  if(G)step(now);else{DEMO.mv=!calm;const o=DEMO.b|0;DEMO.b=clk/.46;DEMO.land=(DEMO.b/24|0)%4;if((DEMO.b|0)!==o&&!calm&&(DEMO.b|0)%2===0)toss(W/2+(Math.random()-.5)*W*.7,60,1);}draw();}
/* ---- the song. Its clock moves in little jumps on some phones, so the time between is filled in ---- */
const au=new Audio();au.preload='auto';au.preservesPitch=au.mozPreservesPitch=au.webkitPreservesPitch=true;
let ct=0,cn=0;function time(now){const c=au.currentTime;if(c!==ct){ct=c;cn=now;}return au.paused?c:c+Math.min(.12,(now-cn)/1000)*au.playbackRate;}
/* ---- the game ---- */
const show=id=>{for(const m of['title','pick','game','res'])$(m).hidden=m!==id;};
const item=w=>w;
function deal(W0){const out=[];let bag=[],p=null;for(let i=0;i<N*R;i++){if(!bag.length)bag=shuffle(W0);let k=bag.findIndex(w=>w!==p);if(k<0)k=0;p=bag.splice(k,1)[0];out.push(p);}return out;}
function start(set){HP.ctx();sfx.tap();$('sheet').hidden=true;PV.stop();const ws=set.words.length>16?shuffle(set.words):set.words;
  G={set,qs:deal(ws),hero:cfg.hero,r:-1,k:-1,done:0,land:0,b:0,mv:false,wt:9,state:'intro'};$('field').prepend(cv);$('grid8').innerHTML='';show('game');size();hud();talk(1);
  const me=G;PV.song().then(u=>{if(G!==me)return;if(!au.src)au.src=u;au.currentTime=0;ct=-1;au.playbackRate=cfg.speed;const p=au.play();if(p)p.catch(()=>{if(G===me)note('Tap here to start the music!','ここを おして、おんがくを スタート！',()=>au.play());});});}
function note(a,b,f){$('talk').hidden=false;$('talk').innerHTML=`<div class="tk"><button type="button" class="lk-go">${a}<span class="jp">${ruby(b)}</span></button></div>`;$('talk').querySelector('button').onclick=()=>{f();talk(1);};}
/* Lumi before the song, and again at the end while the last notes play */
const SAY={1:['lumi-whistle','Say the word when you hear the beat! Don\'t mess up the rhythm!','ビートが 聞(き)こえたら、ことばを 言(い)ってね！ リズムを くずさないで！'],2:['lumi/heheh','Phew! How did you do? Nice rhythm, hero!','ふぅ〜！ どうだったかな？ ナイスリズム、ヒーロー！']};
function talk(on){const t=$('talk');t.hidden=!on;if(on){const[p,a,b]=SAY[on];t.innerHTML=`<div class="tk"><img src="${p==='lumi-whistle'?'lumi-whistle.webp':'/sneak-peek/quest-kit/lumi/heheh.webp'}" alt="Lumi"><div><b>${a}</b><span class="jp">${ruby(b)}</span></div></div>`;}}
function hud(){$('round').innerHTML=`<b>${Math.max(1,G.r+1)}</b>/${R}`;$('round').setAttribute('aria-label',`Round ${Math.max(1,G.r+1)} of ${R}`);$('stars').innerHTML=ic('star')+`<b>${G.done}</b>`;}
function deck(r){const cs=G.qs.slice(r*N,r*N+N);$('grid8').innerHTML=cs.map(w=>{const l=Math.max(...(w.en||'').split(' ').map(x=>x.length),1);return`<div class="cell" style="--l:${l};--j:${Math.max(3,[...(w.jp||'').replace(/\([^)]*\)/g,'')].length)}"><div class="fc">${face(w)}</div><b>${esc(w.en||'')}</b><span class="jp">${esc(w.jp||'').replace(/(.)ボール$/,'$1<wbr>ボール')}</span></div>`;}).join('');$('grid8').className='';void $('grid8').offsetWidth;$('grid8').className='in';}
function step(now){const S=G;if(S.state==='end')return;const t=time(now);if(HPF.open)return;S.mv=!au.paused&&!calm;S.b=beatAt(t);
  if(au.ended||(au.duration&&t>=au.duration-.06)){S.done=R;S.state='end';return over(true);}
  if(t>=T.outro){if(S.state!=='outro'){S.state='outro';S.done=R;S.word='';hud();$('grid8').innerHTML='';talk(2);shower(W/2,60,26);}if(!calm&&S.b-(S.nt||0)>1){S.nt=S.b;toss(W/2+(Math.random()-.5)*W*.8,58,1);}return;}
  if(t<T.intro)return;if(S.state==='intro'){S.state='play';talk(0);}
  let r=-1;for(let i=0;i<R;i++)if(t>=T.show[i])r=i;if(r<0)return;
  if(r!==S.r){if(S.r>=0){S.done=r;}S.r=r;S.land=r;S.k=-1;S.word='';deck(r);hud();}
  let k=-1;for(let i=0;i<N;i++)if(t>=T.beat[r*N+i])k=i;const cells=$('grid8').children;
  if(k>=0)S.wt=(t-T.beat[r*N+k])/au.playbackRate;
  if(k!==S.k){for(let i=0;i<N;i++){cells[i].classList.toggle('lit',i<=k);cells[i].classList.toggle('now',i===k);}S.k=k;S.word=S.qs[r*N+k].en||'';toss(W/2+(k%2?1:-1)*W*.3,52,1);if(k===N-1){S.done=r+1;hud();shower(W/2,60,16);const h=$('stars');h.classList.remove('pp');void h.offsetWidth;h.classList.add('pp');}}
  if(k===N-1&&S.wt>.5)for(const c of cells)c.classList.remove('now');}
/* ---- the end ---- */
function over(won){const S=G,r=S.done,L=[...new Set(S.qs.slice(0,Math.max(1,r)*N))];au.pause();HPF.earn(r,R);window.HPA&&HPA.game('beat',{won,early:!won,clean:cfg.speed>=1,gold:cfg.speed>=1.25},$('res'));const st=won?3:HPF.stars(r,R,3);G=null;
  show('res');won?sfx.win():sfx.treasure();const E=$('res');
  E.innerHTML=`<div class="sheet"><img class="lm" src="/sneak-peek/quest-kit/lumi/${won?'laugh':'happy'}.webp" alt="Lumi"><h2>${won?'Nice rhythm, hero!':'Great effort!'}</h2><span class="jp">${ruby(won?'ナイスリズム、ヒーロー！':`${r}ラウンド できたよ！ また あそぼうね！`)}</span><div class="stars" role="img" aria-label="${st} of 3 stars">${[1,2,3].map(i=>`<img src="${PV.ui('star')}" class="${i<=st?'':'off'}" alt="">`).join('')}</div><b>${r} / ${R} rounds</b>
  <div class="row"><button class="lk-go" id="ag">AGAIN<span class="jp">もういちど</span></button><button class="lk-go fun" id="mn">NEW WORDS<span class="jp">ことばを えらぶ</span></button></div>${chips(L)}<button class="hb2" id="hm2">Menu<span class="jp">メニュー</span></button></div>`;E.scrollTop=0;E.onclick=e=>{const b=e.target.closest('[data-i]');if(b)sayW(L[+b.dataset.i]);};$('ag').onclick=()=>start(S.set);$('mn').onclick=()=>{PV.stop();sfx.tap();pick();};$('hm2').onclick=()=>{PV.stop();sfx.tap();show('title');home();};}
const sayW=w=>{if(w.en)PV.say(w.s||'word_'+w.en.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,''),w.en);},chips=L=>`<div class="ch">${L.map((w,i)=>`<button type="button" data-i="${i}"><span class="fc">${face(w)}</span><span><b>${esc(w.en||'')}</b><span class="jp">${esc(w.jp||'')}</span></span></button>`).join('')}</div>`;
function stop(){au.pause();G=null;PV.stop();}
$('fin').onclick=()=>{if(!G||HPF.open||G.state==='end')return;const run=!au.paused;au.pause();HPF.ask(()=>{if(!G)return;if(G.done)over(G.done===R);else{stop();sfx.tap();show('title');home();}},()=>{if(G&&run)au.play().catch(()=>{});});};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G&&!au.paused){G.wait=1;au.pause();}}else if(G&&G.wait){G.wait=0;if(!HPF.open)note('Keep going!','つづける',()=>{au.play();});}});

/* ---- choosing words ---- */
const LS='hp_beat_custom_v1';let mine=store.get(LS,[]);if(!Array.isArray(mine))mine=[];const keep=a=>{try{localStorage.setItem(LS,JSON.stringify(a));return true;}catch(e){return false;}};
const SETS=DATA.map(s=>({id:s[0],name:s[1],jp:s[2],pic:s[3],words:s[4].map(w=>({en:w[0],jp:w[1],pic:w[2],s:w[3]}))})),MIX={id:'mix',name:'All mixed',jp:'ぜんぶ ミックス',pic:'u:sparkles',words:SETS.flatMap(s=>s.words)};
function pick(){show('pick');const c=(s,i,m)=>`<div class="lk-c pk${m?' me':''}"><button type="button" data-p="${i}">${`<span class="fc">${m?face({icon:s.emoji&&s.emoji!=='⭐'?s.emoji:'',pic:'star'}):face(s)}</span>`}<span><b>${esc(s.name)}</b><span class="jp">${esc(s.jp||'')}</span></span></button>${m?`<button type="button" class="ed" data-e="${i}" aria-label="Edit なおす">${ic('pencil')}</button>`:''}</div>`;
  $('grid').innerHTML=c(MIX,'mix')+SETS.map((s,i)=>c(s,i)).join('')+mine.map((s,i)=>c(s,'m'+i,1)).join('')+`<div class="lk-c pk new"><button type="button" data-p="new"><span class="fc"><i>+</i></span><span><b>Make your own</b><span class="jp">じぶんで つくる</span></span></button></div>`;$('pick').querySelector('.scr').scrollTop=0;}
$('grid').onclick=e=>{const d=e.target.closest('[data-e]');if(d){sfx.tap();return edit(mine[+d.dataset.e.slice(1)]);}const b=e.target.closest('[data-p]');if(!b)return;sfx.tap();const p=b.dataset.p;if(p==='new')return edit();sheet(p==='mix'?MIX:p[0]==='m'?mine[+p.slice(1)]:SETS[+p]);};
let cur=null;function sheet(s){cur=s;$('sheet').innerHTML=`<div class="hs"><h2>${esc(s.name)}<span class="jp">${esc(s.jp||'')}</span></h2><p>Tap a word to listen.<span class="jp">${ruby('おすと 声(こえ)が 聞(き)けるよ')}</span></p><div class="scr">${chips(s.words)}</div><button class="lk-go" id="go">START<span class="jp">はじめる</span></button><button class="hb2" id="sx">Back<span class="jp">もどる</span></button></div>`;$('sheet').hidden=false;$('sheet').onclick=e=>{const b=e.target.closest('[data-i]');if(b)sayW(s.words[+b.dataset.i]);else if(e.target===$('sheet'))shut();};$('go').onclick=()=>start(s);$('sx').onclick=shut;$('go').focus({preventScroll:true});}
function shut(){$('sheet').hidden=true;PV.stop();sfx.tap();}
/* ---- your own set, kept only on this device ---- */
function shrink(f,cb){const r=new FileReader();r.onerror=()=>cb(null);r.onload=()=>{const m=new Image();m.onerror=()=>cb(null);m.onload=()=>{const k=Math.min(1,160/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.round(m.width*k)||1;c.height=Math.round(m.height*k)||1;c.getContext('2d').drawImage(m,0,0,c.width,c.height);cb(c.toDataURL('image/webp',.85));};m.src=r.result;};r.readAsDataURL(f);}
const ALL=()=>{const o={};MIX.words.forEach(w=>o[w.en.toLowerCase()]=w);return o;};
function edit(s){const E=$('sheet'),rows=(s?s.words:[{},{},{},{}]).map(w=>Object.assign({},w)),K=ALL();E.onclick=null;
  E.innerHTML=`<div class="hs bd"><h2>${s?'Change your set':'Make your own set'}<span class="jp">${ruby(s?'セットを なおす':'じぶんの セットを つくろう')}</span></h2><label>Name <span class="jp">${ruby('名前(なまえ)')}</span><input id="bn" maxlength="24" placeholder="My Words" autocomplete="off" value="${esc(s?s.name:'')}"></label><div class="scr"><div id="bw"></div><button type="button" class="add" id="ba"><i>+</i> Add a word<span class="jp">ことばを ふやす</span></button></div><p id="be" role="alert"></p><div class="row"><button class="lk-go fun" id="bc">CANCEL<span class="jp">やめる</span></button><button class="lk-go" id="bs">SAVE<span class="jp">ほぞん</span></button></div>${s?`<button class="hb2" id="bd">Delete this set<span class="jp">${ruby('この セットを 消(け)す')}</span></button>`:''}<p class="sm2">Saved only on this device.<span class="jp">${ruby('この 端末(たんまつ)だけに ほぞんされるよ')}</span></p></div>`;E.hidden=false;
  const W0=$('bw'),add=w=>{const d=document.createElement('div');d.className='wr';d.w=w;d.innerHTML=`<button type="button" class="ph" aria-label="Picture しゃしん"></button><div><input class="a" maxlength="20" placeholder="English" autocapitalize="off" autocomplete="off" value="${esc(w.en||'')}"><input class="b" maxlength="20" placeholder="にほんご" autocomplete="off" value="${esc(w.jp||'')}"></div><button type="button" class="x" aria-label="Remove けす">×</button><input type="file" accept="image/*" hidden>`;const P=d.querySelector('.ph'),f=d.querySelector('[type=file]'),a=d.querySelector('.a'),b=d.querySelector('.b'),pt=()=>{P.innerHTML=w.img||w.pic||w.icon?face(w):ic('camera');};pt();
      /* a word that the site knows gets its picture and its Japanese by itself */
      a.oninput=()=>{const k=K[a.value.trim().toLowerCase()];w.pic=k?k.pic:'';if(k&&!b.value)b.value=k.jp;pt();};P.onclick=()=>f.click();f.onchange=()=>{const q=f.files[0];if(q)shrink(q,u=>{if(u){w.img=u;pt();}else err('I cannot read that picture.','その しゃしんは つかえないみたい');});f.value='';};d.querySelector('.x').onclick=()=>d.remove();W0.append(d);return a;},err=(a,b)=>{$('be').innerHTML=a+`<span class="jp">${ruby(b)}</span>`;};
  rows.forEach(add);$('ba').onclick=()=>{sfx.tap();add({}).focus();};$('bc').onclick=shut;if(s){let sure=0;$('bd').onclick=()=>{if(!sure){sure=1;$('bd').innerHTML='Tap again to delete<span class="jp">もういちど おすと きえるよ</span>';return;}mine=mine.filter(x=>x.id!==s.id);keep(mine);shut();pick();};}
  $('bs').onclick=()=>{const name=$('bn').value.trim(),ws=[...W0.children].map(d=>{const w={en:d.querySelector('.a').value.trim(),jp:d.querySelector('.b').value.trim()};for(const k of['img','pic','icon'])if(d.w[k])w[k]=d.w[k];return w;}).filter(w=>w.en||w.img);if(!name)return err('Please give your set a name.','名前(なまえ)を 入(い)れてね');if(ws.length<2)return err('Please add 2 words or more.','ことばを 2つ いじょう 入(い)れてね');const n=Object.assign({jp:'',emoji:'⭐'},s,{id:s?s.id:'custom_'+Date.now(),name,words:ws}),a=s?mine.map(x=>x.id===s.id?n:x):[...mine,n];if(!keep(a))return err('Too big to save. Try fewer pictures.','ほぞんできないよ。しゃしんを へらしてね');mine=a;sfx.right();E.hidden=true;pick();sheet(n);};}
$('back').onclick=()=>{sfx.tap();show('title');home();};$('go1').onclick=()=>{sfx.tap();pick();};
/* ---- the title page ---- */
function home(){$('show').append(cv);size();DEMO.hero=cfg.hero;$('o-hero').innerHTML=HERO.map(o=>`<button type="button" class="lk-c opt" data-v="${o[0]}" aria-pressed="${cfg.hero===o[0]}"><canvas width="132" height="132"></canvas><span>${o[1]}<span class="jp">${o[2]}</span></span></button>`).join('');A.ready(()=>document.querySelectorAll('#o-hero [data-v]').forEach(b=>{const x=b.querySelector('canvas').getContext('2d');x.setTransform(4.1,0,0,4.1,0,0);x.clearRect(0,0,40,40);A.person(x,b.dataset.v,'down',0,16,49);if(window.HPHero)b.querySelector('span').firstChild.data=HPHero.name(b.dataset.v);}));store.set('hp-hero',cfg.hero);
  $('o-speed').innerHTML=SPEED.map(s=>`<button type="button" class="lk-c" data-x="${s}" aria-pressed="${cfg.speed===s}">${s}×</button>`).join('');}
$('title').onclick=e=>{const h=e.target.closest('[data-v]'),x=e.target.closest('[data-x]');if(h)cfg.hero=h.dataset.v;else if(x){cfg.speed=+x.dataset.x;store.set('hp_beat_speed',cfg.speed);}else return;sfx.tap();home();};
$('hm').innerHTML=ic('home');const sn=()=>{$('snd').innerHTML=ic(HP.snd.sfx?'sound':'mute');};sn();$('snd').onclick=()=>{HP.snd.sfx=!HP.snd.sfx;store.set('hp-kit-sound',HP.snd);sn();sfx.tap();};
const box=(on)=>{$('how').hidden=!on;sfx.tap();$(on?'howx':'hb').focus();};$('hb').onclick=()=>box(1);$('howx').onclick=()=>box(0);$('how').onclick=e=>{if(e.target===$('how'))box(0);};addEventListener('keydown',e=>{if(e.key==='Escape'){$('how').hidden=true;if(!$('sheet').hidden&&!$('bn'))shut();}});
document.querySelectorAll('[data-ui]').forEach(e=>e.src=src(e.dataset.ui));document.querySelectorAll('[data-r]').forEach(e=>e.innerHTML=ruby(e.dataset.r));addEventListener('resize',()=>size());home();requestAnimationFrame(frame);
const LD=$('load');LD&&LD.remove();window.__bt={g:()=>G,start,over,au,T,SETS,seek:t=>{au.currentTime=t;}};
})();
