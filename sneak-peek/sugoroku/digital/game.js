/* ── board: [type, x, y] in a picture 2352 wide (the play area is 2352 x 1344). S shard, Q quest, E encounter, B boss ── */
const PATH=[['S',162,918],['Q',147,719],['S',145,520],['E',143,322],['Q',144,125],['S',340,126],['E',536,127],['Q',732,127],['E',927,130],['Q',1122,130],['B',1363,150,'castle'],
['S',1624,127],['Q',1820,127],['E',2015,129],['Q',2210,131],['E',2218,337],['Q',2225,542],['S',2224,743],['Q',2228,945],['E',2200,1156],['S',1985,1224],['B',1745,1170,'forest'],
['Q',1510,1219],['E',1304,1224],['S',1101,1220],['Q',894,1221],['E',686,1220],['S',567,1023],['Q',513,825],['S',509,625],['Q',515,421],['E',721,415],['B',960,420,'mountain'],
['E',1194,418],['S',1390,419],['Q',1586,420],['S',1782,421],['E',1978,422],['Q',1985,625],['S',1980,833],['Q',1781,837],['E',1580,841],['Q',1382,841],['B',1130,780,'sky']];
const GOAL=PATH.length,START=[330,1190],END=[815,770];
const COLORS=['#e0483e','#2f7fe0','#37a34a','#f08a1c','#b04fd0','#1fa8a8'],HEROES={100:['hero-girl','Hero girl'],101:['hero-boy','Hero boy']},START_SHARDS=3,FACES=[100,101,37,42,38,29,52,51,54,41,47,45,17,44,34,48];
const BCOL={castle:'#d9a514',forest:'#3f8a38',mountain:'#c83030',sky:'#2858b8'};
const rnd=n=>Math.floor(Math.random()*n),shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a},wait=ms=>new Promise(r=>setTimeout(r,ms));
let SPEED=1; /* the test script sets this to 0 */
let S=store.get('game'),undo=[],busy=false,sound=store.get('sound')!==false;
const opt=Object.assign({deck:'easy',diff:'normal',mode:'short',set:'',real:{},players:[100,101,37,42].map(face=>({name:'',face}))},store.get('opt')||{});
/* devices that saved the first line-up (no hero portraits yet) get the new one */
if(opt.players.every(p=>!p.name)&&opt.players.map(p=>p.face).join()==='37,42,38,50')opt.players.forEach((p,i)=>p.face=[100,101,37,42][i]);
opt.players.forEach(p=>{if(!FACES.includes(p.face))p.face=FACES.find(f=>!opt.players.some(q=>q.face===f))});
const hasGame=()=>!!(S&&S.v===1&&!S.over);
const save=()=>store.set('game',S);
const real=k=>!!(S.real&&S.real[k]); /* is this part on the table instead of the screen? */
let viewP=null,viewD=0; /* whose cards the tray shows, and hand or helped */
function face(i){if(HEROES[i])return `background-image:url(img/${HEROES[i][0]}.jpg?v=2);background-size:cover;background-position:center`;const [mx,my]=CARDS[i].m,b=.46,w=1/b,cx=mx+.05,cy=(my/81.6-.075),h=b*425/680;return `background-image:url(${cardImg(i)});background-size:${w*100}% auto;background-position:${Math.max(0,Math.min(1,(cx-b/2)/(1-b)))*100}% ${Math.max(0,Math.min(1,(cy-h/2)/(1-h)))*100}%`}
const faceHtml=p=>`<span class="face" style="${face(p.face)};--c:${p.c}"></span>`;
const GEM='<img src="img/tile-shard.png" alt="shards">',CUP='<svg viewBox="0 0 24 24" role="img" aria-label="points"><path d="M6 2h12v7a6 6 0 0 1-12 0Z" fill="#f2b51d" stroke="#8a5a00" stroke-width="1.3"/><path d="M6 4H2.5c0 4 1.5 6 4 6.3M18 4h3.5c0 4-1.5 6-4 6.3" fill="none" stroke="#8a5a00" stroke-width="1.5"/><path d="M10.5 15h3v4h-3zM7 19h10v3H7z" fill="#c98a0c"/></svg>';

/* ── sound (same tones as the paper-board app) ── */
let AC;function tone(f,ty,d,v,at=0){if(!sound)return;try{AC=AC||new (window.AudioContext||webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={step:()=>tone(520,'sine',.07,.12),coin:()=>{tone(2600,'sine',.06,.12);tone(3900,'sine',.05,.08,.03)},good:()=>[523,784,1047].forEach((f,i)=>tone(f,'sine',.2,.18,i*.12)),bad:()=>{tone(280,'triangle',.15,.12);tone(200,'triangle',.18,.1,.12)},boss:()=>{tone(80,'sawtooth',.3,.16);tone(120,'square',.25,.1,.15)},win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,'sine',i===4?.6:.2,.2,i*.12))};
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/○+/g,' ').replace(/[^\x20-\x7e]/g,' '));u.lang='en-US';u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
const SPK=t=>'speechSynthesis' in window&&/[a-z]{2}/i.test(t)?`<button data-say="${esc(t)}">Listen <small>きく</small></button>`:'';

/* ── setup ── */
function openSetup(){go('setup');drawSetup()}
function drawSetup(){store.set('opt',opt);
  $('plist').innerHTML=opt.players.map((p,i)=>`<div class="prow"><button class="face" data-f="${i}" aria-label="Change character" style="${face(p.face)};--c:${COLORS[i]}"></button><input id="pn${i}" data-n="${i}" maxlength="10" aria-label="Player ${i+1} nickname" placeholder="Player ${i+1}" value="${esc(p.name)}">${opt.players.length>2?`<button class="x" data-x="${i}" aria-label="Remove">✕</button>`:''}</div>`).join('');
  for(const b of $('reals').children){const o=!!opt.real[b.dataset.r];b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)}
  $('setsel').disabled=!!opt.real.cards;
  $('p-add').disabled=opt.players.length>=6;
  document.querySelectorAll('#setup .seg').forEach(s=>{for(const b of s.children)b.classList.toggle('on',opt[s.dataset.opt]===b.dataset.v)});
  if(!sets.some(s=>s.id===opt.set&&setIds(s).length))opt.set='';
  $('setsel').innerHTML='<option value="">Original 56 cards / もとの56枚</option>'+sets.filter(s=>setIds(s).length).map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');$('setsel').value=opt.set}
$('plist').oninput=e=>{opt.players[e.target.dataset.n].name=e.target.value;store.set('opt',opt)};
$('plist').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x){opt.players.splice(+b.dataset.x,1);drawSetup()}
  if(b.dataset.f){const i=+b.dataset.f,m=modal(`<h2>Choose a character <small>キャラクターをえらぼう</small></h2><div class="faces">${FACES.map(f=>`<button class="face" data-c="${f}" aria-label="${HEROES[f]?HEROES[f][1]:CARDS[f].n}" ${opt.players.some((p,k)=>k!==i&&p.face===f)?'disabled':''} style="${face(f)};--c:${COLORS[i]}"></button>`).join('')}</div><button id="m-x">Close <small>とじる</small></button>`);$('m-x').onclick=closeModal;m.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{opt.players[i].face=+x.dataset.c;closeModal();drawSetup()})}};
$('p-add').onclick=()=>{opt.players.push({name:'',face:FACES.find(f=>!opt.players.some(p=>p.face===f))});drawSetup()};
document.querySelectorAll('#setup .seg').forEach(s=>s.onclick=e=>{const b=e.target.closest('button');if(b){opt[s.dataset.opt]=b.dataset.v;drawSetup()}});
$('reals').onclick=e=>{const b=e.target.closest('button');if(b){opt.real[b.dataset.r]=!opt.real[b.dataset.r];drawSetup()}};
$('setsel').onchange=e=>{opt.set=e.target.value;store.set('opt',opt)};

function newGame(){const set=sets.find(s=>s.id===opt.set),ids=setIds(set);let pile=[];while(pile.length<56)pile=pile.concat(shuffle(ids));
  S={v:1,deck:opt.deck,diff:opt.diff,mode:opt.mode,ov:set?JSON.parse(JSON.stringify(set.ov)):{},pile,qd:shuffle([...Array(60).keys()]),g:0,turn:0,die:6,real:{...opt.real},down:{},act:null,over:false,
    p:opt.players.map((p,i)=>({name:p.name.trim()||'Player '+(i+1),face:p.face,c:COLORS[i],pos:-1,sh:opt.real.shards?0:START_SHARDS,hand:[],done:[],xp:0,skip:false}))};
  if(!real('cards'))for(const p of S.p)for(let k=0;k<3;k++)p.hand.push(S.pile.pop());undo=[];viewP=null;viewD=0;save();go('game');draw();if(SPEED&&real('shards'))toast('Everyone, take 3 shards! みんな、かけらを3つずつ取(と)ろう！');if(SPEED)store.get('how')?turnHint():howTo(turnHint)}

/* ── rules ── */
const me=()=>S.p[S.turn],pts=p=>p.done.reduce((a,i)=>a+CARDS[i].p*5,p.xp||0),score=p=>pts(p)+p.sh;
const others=()=>S.p.map((_,i)=>i).filter(i=>i!==S.turn);
const addSh=(p,n)=>{if(!real('shards'))p.sh=Math.max(0,p.sh+n)},addG=n=>{S.g=Math.max(0,Math.min(100,S.g+n))},drawTo=p=>{if(!real('cards')&&S.pile.length)p.hand.push(S.pile.pop())};
function set(a){S.act=a;save();draw()}
async function roll(typed){if(busy||closing||S.act||S.over)return;busy=true;viewP=null;viewD=0;undo.push(JSON.stringify(S));if(undo.length>5)undo.shift();draw();
  let n=typeof typed==='number'?typed:1+rnd(6);if(!real('dice')){for(let k=0;k<9;k++){dieFace(1+rnd(6));sfx.step();await wait(70*SPEED)}S.die=n;dieFace(n);await wait(350*SPEED)}
  if(real('board')){busy=false;return set({t:'L'})}
  const p=me();chip(n);await cineIn();await wait(150*SPEED);
  while(n--){p.pos++;tokens();follow(260);chip(n);sfx.step();await wait(330*SPEED);if(p.pos>=GOAL)break;const t=PATH[p.pos];if(t[0]==='B'&&!S.down[t[3]])break}
  chip(-1);await wait(120*SPEED);busy=false;land()}
function land(){const p=me();if(p.pos>=GOAL){sfx.win();return set({t:'goal',z:zoom()})}
  tile(PATH[p.pos])}
const zoom=()=>real('board')?0:1; /* 1: first show the space, zoomed in, and what to do there */
function tile(T){const z=zoom();if(T[0]==='S'){sfx.coin();return set({t:'S',z})}if(T[0]==='E')return encounter(z);
  if(T[0]==='Q'){if(!S.qd.length)S.qd=shuffle([...Array(60).keys()]);return set({t:'Q',i:S.qd.pop(),r:false,z})}
  if(S.down[T[3]])return set({t:'free',k:T[3],z});sfx.boss();set({t:'B',k:T[3],c:rnd(BOSSES[T[3]][S.diff].length),r:false,z})}
function encounter(z=0){if(real('cards'))return set({t:'ER',z});set({z,t:real('shards')||me().hand.some(i=>CARDS[i].p<=me().sh)?'E':'Eno'})}
function endTurn(){S.act=null;viewP=null;viewD=0;if(S.mode==='short'&&S.g>=100||S.p.every(p=>p.pos>=GOAL))return finish();
  for(let k=0;k<20;k++){S.turn=(S.turn+1)%S.p.length;const p=me();if(p.pos>=GOAL)continue;if(p.skip){p.skip=false;toast(p.name+' rests this turn. 1回休(かいやす)み');continue}break}save();draw()}
function finish(){if(real('shards')&&!S.counted)return set({t:'cnt'});S.act={t:'over'};S.over=true;save();sfx.win();draw()}
const CATJ={Janken:'じゃんけん！',Special:'スペシャル！',Encounter:'であい！',Lucky:'ラッキー！',One:'もう一回(いっかい)！',Read:'読(よ)もう！',Swap:'こうかん！',Count:'ボードを数(かぞ)えよう！',Oops:'ざんねん…',English:'英語(えいご)で？'};
const quest=()=>QUESTS[S.deck][S.act.i];
/* what a quest card does once it is finished */
function doQuest(ok){const q=quest(),e=q.en,p=me();let m;if(!ok){sfx.bad();return endTurn()}
  if(/anken/.test(e)){const all=/Everyone/.test(e);if(real(all?'cards':'shards')){sfx.good();return endTurn()}return set({t:'J',i:S.act.i,all,a:null})}
  if(/Swap/.test(e)){if(real('cards')){sfx.good();return endTurn()}return set(/another player/.test(e)?{t:'W',a:null,o:null}:{t:'D'})}
  if(/Play an Encounter/.test(e))return encounter();
  if(m=/Take (\d) Crystal/.exec(e)){addSh(p,+m[1]);sfx.coin()}
  else if(/Draw 1 Encounter/.test(e)){sfx.good();if(!real('cards')&&S.pile.length){drawTo(p);return set({t:'N',c:p.hand[p.hand.length-1],old:null})}}
  else if(/player on your left/.test(e)){if(p.sh){addSh(p,-1);addSh(S.p[(S.turn+1)%S.p.length],1)}sfx.bad()}
  else if(/Everyone loses/.test(e)){S.p.forEach(x=>addSh(x,-1));sfx.bad()}
  else if(/Skip your next/.test(e)){p.skip=true;sfx.bad()}
  else if(/One more turn/.test(e)){sfx.good();S.act=null;save();draw();return toast('Roll again! もう一回(いっかい)ふろう！')}
  else{addG(q.effectVal);q.effectVal<0?sfx.bad():sfx.good()}
  endTurn()}
function janken(w){const a=S.act,e=quest().en,m=/gets (\d)/.exec(e),W=S.p[w];if(a.all)drawTo(W);else if(m)addSh(W,+m[1]);else{const L=S.p[w===S.turn?a.a:S.turn];if(L.sh){addSh(L,-1);addSh(W,1)}}sfx.coin();toast(W.name+' wins! 勝(か)ち！');endTurn()}
function payCard(){const p=me(),i=p.hand[S.act.h];p.hand.splice(S.act.h,1);addSh(p,-CARDS[i].p);p.done.push(i);addG(CARDS[i].p*5);drawTo(p);sfx.good();endTurn()}

/* ── drawing ── */
function dieFace(n){for(const c of document.querySelectorAll('.die'))dieOn(c.getContext('2d'),n)}
function dieOn(g,n){g.clearRect(0,0,120,120);rr(g,6,6,108,108,24);g.fillStyle='#fff';g.fill();g.lineWidth=6;g.strokeStyle='#7848a8';g.stroke();
  const P={1:[[60,60]],2:[[36,36],[84,84]],3:[[34,34],[60,60],[86,86]],4:[[36,36],[84,36],[36,84],[84,84]],5:[[34,34],[86,34],[60,60],[34,86],[86,86]],6:[[36,32],[84,32],[36,60],[84,60],[36,88],[84,88]]}[n];
  g.fillStyle=n===1?'#c83030':'#1e1235';for(const [x,y] of P){g.beginPath();g.arc(x,y,n===1?17:10.5,0,7);g.fill()}}
function tokens(){const at={};S.p.forEach((p,i)=>(at[p.pos]=at[p.pos]||[]).push(i));
  if($('toks').children.length!==S.p.length)$('toks').innerHTML=S.p.map(()=>'<span class="face tok"></span>').join('');
  S.p.forEach((p,i)=>{const [x,y]=p.pos<0?START:p.pos>=GOAL?END:PATH[p.pos].slice(1),a=at[p.pos],k=a.indexOf(i),n=a.length,r=n>1?(p.pos<0||p.pos>=GOAL?95:52):0,t=k/n*6.283-1.57,e=$('toks').children[i];
    e.style.cssText=`${face(p.face)};--c:${p.c};left:${(x+r*Math.cos(t))/23.52}%;top:${(y+r*Math.sin(t))/13.44}%`;e.className='face tok'+(i===S.turn&&!S.over?' me':'')})}
let handKey='';
function draw(){if(screen!=='game')return;const p=me();tokens();dieFace(S.die);
  $('downs').innerHTML=PATH.filter(t=>t[0]==='B'&&S.down[t[3]]).map(t=>`<span class="down" style="left:${t[1]/23.52}%;top:${t[2]/13.44}%">Saved!</span>`).join('');
  $('gnum').textContent=S.g+' / 100';$('gbar').style.width=S.g+'%';
  $('now').style.setProperty('--c',p.c);$('now').innerHTML=`${faceHtml(p)}<div><small>${ruby('今(いま)のプレイヤー')}</small><b>${esc(p.name)}</b><span class="stat gs">${GEM}${p.sh}</span><span class="stat">${CUP}${pts(p)}</span></div>${real('cards')?'':`<button id="mycards">Cards<small>${ruby('手(て)ふだ')}</small></button>`}`;
  $('roll').disabled=busy||!!S.act||S.over;$('undo').disabled=busy||!undo.length;$('snd').innerHTML=(sound?'Sound on':'Sound off')+' <small>'+ruby(sound?'音(おと)あり':'音(おと)なし')+'</small>';
  $('roll').hidden=real('dice');$('rnum').hidden=!real('dice');
  $('rnum').innerHTML=!real('dice')?'':real('board')?`<button class="big gold" data-n="1">I moved!<small>${ruby('コマを動(うご)かしたよ')}</small></button>`:`<p>${ruby('サイコロの数(かず)は？')} What did you roll?</p><div>${[1,2,3,4,5,6].map(n=>`<button class="gold" data-n="${n}">${n}</button>`).join('')}</div>`;
  for(const b of $('rnum').querySelectorAll('button'))b.disabled=busy||!!S.act||S.over;
  $('bh').hidden=real('board');$('tray').hidden=real('cards');$('stage').classList.toggle('nb',real('board'));$('game').classList.toggle('ns',real('shards'));$('game').classList.toggle('np',real('board')&&real('cards'));
  const vi=viewP===null?S.turn:viewP,v=S.p[vi],list=viewD?v.done:v.hand;$('tray').style.setProperty('--c',v.c);
  $('tname').innerHTML=faceHtml(v)+`<span>${esc(v.name)}'s cards <small>カード</small></span>`;[...$('tseg').children].forEach((b,k)=>{b.classList.toggle('on',k===viewD);b.firstChild.textContent=(k?'Helped ':'Hand ')+(k?v.done:v.hand).length});
  const key=vi+':'+viewD+':'+list.join();if(key!==handKey){handKey=key;$('hand').innerHTML=list.length?'':`<p class="tip">No cards here yet. まだカードがないよ。</p>`;list.forEach(i=>{const b=document.createElement('button');b.className='cb';b.append(cardEl(i,S.ov[i],420));b.onclick=()=>peek(i);$('hand').append(b)})}
  $('plrs').innerHTML=S.p.map((x,i)=>`<button class="pl${i===S.turn?' me':''}${i===vi?' see':''}" data-p="${i}">${faceHtml(x)}<span class="nm">${esc(x.name)}${x.pos>=GOAL?' ★':x.skip?' zzz':''}</span><span class="stat gs">${GEM}${x.sh}</span><span class="stat">${CUP}${pts(x)}</span>${real('cards')?'':`<span class="minis">${x.hand.map(c=>`<i style="background-image:url(${cardImg(c)});background-position:45% ${Math.max(0,(CARDS[c].m[1]/81.6-.36)/.46)*100+7}%;--k:${CARDS[c].p>1?'#8a5cc4':'#c9901c'}"></i>`).join('')}</span>`}</button>`).join('');
  if(S.act&&!busy)showAct();else{closeModal();$('sheet').hidden=true;if(!busy)cineOut()}}
/* ── camera: the board opens to the whole screen, follows the piece, then zooms in on its space ── */
let cineOn=false,closing=false,last=null;
const spot=p=>(p.pos<0?START:p.pos>=GOAL?END:PATH[p.pos].slice(1)).map(v=>v/2352); /* both in board widths */
const wide=()=>innerWidth>innerHeight*1.05;
const bw=()=>$('bh').clientWidth||innerWidth;
new ResizeObserver(()=>{const w=$('bh').clientWidth;if(w)$('board').style.setProperty('--bw',w+'px');if(cineOn&&last&&!closing)full(0),cam(...last.slice(0,2),0)}).observe($('bh'));
addEventListener('resize',()=>{if(cineOn&&last&&!closing){full(0);cam(last[0],last[1],0)}});
function full(ms){const b=$('board').style;b.transition=ms?`left ${ms}ms cubic-bezier(.45,.05,.25,1),top ${ms}ms cubic-bezier(.45,.05,.25,1),width ${ms}ms cubic-bezier(.45,.05,.25,1),height ${ms}ms cubic-bezier(.45,.05,.25,1)`:'none';b.left=b.top='0px';b.width=innerWidth+'px';b.height=innerHeight+'px'}
/* k: how many times wider than the short side of the screen one space should look; ax, ay: where on the screen it sits */
function cam(p,near,ms){last=[p,near];$('world').classList.toggle('near',near===true);if(near!==true)$('world').classList.remove('spot');if(p==='all'){const W=bw(),L=wide(),V=L?Math.min(innerWidth*.64,innerHeight*1.75)-16:innerWidth-8,k=V/W,w=$('world').style;w.transition=ms?`transform ${ms}ms cubic-bezier(.45,.05,.25,1)`:'none';w.transform=`translate(${L?(innerWidth*.64-V)/2+4:4}px,${L?(innerHeight-V/1.75)/2:Math.max(8,(innerHeight*.5-V/1.75)/2)}px) scale(${k})`;return}
  const [x,y]=spot(p),W=bw(),m=Math.min(innerWidth,innerHeight),s=m*(near?(wide()?.4:.34):.19)/(W*.078),ax=near?(wide()?.27:.5):.5,ay=near?(wide()?.5:.27):.46,w=$('world').style,B=W*s,H=B/1.75,L=wide();
  /* stay on the board: no empty space, except under the panel */
  const fit=(t,v,b,free,top=0)=>b<v-top?Math.max(top,(v-b)/2):Math.min(top,free?t:Math.max(v-b,t)),tx=fit(innerWidth*ax-x*B,innerWidth,B,near&&L),ty=fit(innerHeight*ay-y*B,innerHeight,H,near&&!L,near?0:Math.min(92,innerHeight*.17));
  w.transition=ms?`transform ${ms}ms cubic-bezier(.45,.05,.25,1)`:'none';w.transform=`translate(${tx}px,${ty}px) scale(${s})`}
const follow=ms=>{if(cineOn)cam(me(),false,ms*SPEED)};
async function cineIn(){if(cineOn||real('board'))return;cineOn=true;const r=$('bh').getBoundingClientRect(),b=$('board').style,c=$('cine');
  document.documentElement.classList.add('lock');c.hidden=false;c.append($('board'));b.transition='none';b.left=r.left+'px';b.top=r.top+'px';b.width=r.width+'px';b.height=r.height+'px';$('world').style.transition='none';$('world').style.transform='none';
  c.offsetWidth;c.classList.add('on');full(650*SPEED);cam(me(),false,650*SPEED);await wait(650*SPEED)}
async function cineOut(){if(!cineOn||closing)return;closing=true;$('world').classList.remove('spot');const done=()=>{$('ring').hidden=true;$('bh').append($('board'));$('board').removeAttribute('style');$('board').style.setProperty('--bw',bw()+'px');$('world').removeAttribute('style');$('world').classList.remove('near','spot');$('cine').hidden=true;$('cine').classList.remove('on');document.documentElement.classList.remove('lock');cineOn=closing=false;last=null};
  if(!SPEED||screen!=='game')return done();
  const r=$('bh').getBoundingClientRect(),b=$('board').style;b.transition='left .6s cubic-bezier(.45,.05,.25,1),top .6s cubic-bezier(.45,.05,.25,1),width .6s cubic-bezier(.45,.05,.25,1),height .6s cubic-bezier(.45,.05,.25,1)';b.left=r.left+'px';b.top=r.top+'px';b.width=r.width+'px';b.height=r.height+'px';
  $('world').style.transition='transform .6s cubic-bezier(.45,.05,.25,1)';$('world').style.transform='translate(0px,0px) scale(1)';$('cine').classList.remove('on');await wait(620);done()}
function chip(n){const c=$('chip');c.hidden=n<0;if(n<0)return;$('chipt').innerHTML=n?`<b>${n}</b> to go! <small>あと${n}マス</small>`:`Stop! <small>とまった！</small>`}
/* the counting quest needs the whole board in view */
function countBoard(){const a=S.act,q=quest(),s=$('sheet');closeModal();s.style.setProperty('--b','#c83030');s.innerHTML=`<h2>${esc(q.cat)} <small>${ruby('ボードを数(かぞ)えよう！')}</small></h2><p class="en">${ruby(q.en)}</p><p class="jp">${ruby(q.jp)}</p><div class="btns">${btn('no','Skip','スキップ')}${btn('k','Did it!','できた！','green')}</div>`;s.classList.add('slim');
  const show=()=>{if(S.act!==a||screen!=='game')return;cam('all',0,600*SPEED);s.hidden=false};cineOn?show():cineIn().then(show);on('k',()=>doQuest(true));on('no',()=>doQuest(false))}
/* what kind of space is this, and what do I do here? */
function space(){const a=S.act,p=me(),rs=real('shards'),T=PATH[p.pos]||[],B=a.k?BOSSES[a.k]:null,nm=esc(p.name);closeModal();
  const X={S:['img/tile-shard.png','Shard Space','かけらのマス',rs?'Take 1 crystal shard from the pile!':`${nm} gets 1 crystal shard!`,'クリスタルのかけらを1つもらおう！','Take it!','もらう','#7848a8'],
   Q:['img/tile-quest.png','Quest Space','クエストのマス','Draw a Quest Card and do the challenge!','クエストカードを引(ひ)いて、チャレンジしよう！','Draw a card','カードを引(ひ)く','#c83030'],
   E:['img/back.jpg','Encounter Space','であいのマス','Choose one of your cards. Pay the shards, then answer in English!','手(て)ふだを1枚(まい)えらぼう。かけらを払(はら)って、英語(えいご)で答(こた)えてね！','Choose a card','カードをえらぶ','#c9901c'],
   Eno:['img/back.jpg','Encounter Space','であいのマス',`You don't have enough shards. Collect more for next time!`,'かけらが足(た)りないよ。次(つぎ)までに集(あつ)めよう！','OK','つぎへ','#c9901c'],
   B:[`img/boss-${a.k}.png`,B?`${esc(B.name)} is here!`:'','ボスのマス','Everyone, work together and beat the challenge!','みんなで力(ちから)を合(あ)わせて、ボスのチャレンジをクリアしよう！','Challenge!','いどむ！',BCOL[a.k]],
   free:[`img/boss-${a.k}.png`,'You can pass!','通(とお)っていいよ！',`${B?esc(B.name):'This guardian'} is your friend now.`,'もう仲間(なかま)になったよ。','OK','つぎへ',BCOL[a.k]],
   goal:['img/tile-shard.png','GOAL!','ゴール！',`${nm} made it!`,'やったね！ ゴールしたよ！','Yay!','やったー！','#c9901c']};X.ER=X.E;
  const [im,en,jp,e2,j2,be,bj,c]=X[a.t],s=$('sheet');
  s.classList.remove('slim');s.style.setProperty('--b',c);s.innerHTML=`<img src="${im}" alt="" class="${a.t==='S'||a.t==='Q'?'mul':''}"><h2>${en} <small>${ruby(jp)}</small></h2><p class="en">${e2}</p><p class="jp">${ruby(j2)}</p><button id="z" class="big gold">${be}<small>${ruby(bj)}</small></button>`;
  const show=()=>{if(S.act!==a||!a.z||screen!=='game')return;cam(p,true,600*SPEED);const r=$('ring');r.hidden=false;const [x,y]=spot(p);r.style.left=x*100+'%';r.style.top=y*175+'%';r.style.setProperty('--b',c);r.offsetWidth;$('world').classList.add('spot');s.hidden=false};
  s.hidden=true;cineOn?show():cineIn().then(show);
  $('z').onclick=()=>{if(busy)return;if(a.t==='S'){addSh(p,1);sfx.coin();return endTurn()}if(a.t==='Eno'||a.t==='free'||a.t==='goal')return endTurn();a.z=0;s.hidden=true;$('world').classList.remove('spot');save();showAct()}}
function peek(i){if(S.act||busy)return;const b=modal('<div class="solo"></div><button id="m-x">Close <small>とじる</small></button>');b.querySelector('.solo').append(cardEl(i,S.ov[i],630));$('m-x').onclick=closeModal}
const btn=(id,en,jp,cls='')=>`<button id="${id}" class="${cls}">${en} <small>${ruby(jp)}</small></button>`;
const on=(id,f)=>{const e=$(id);if(e)e.onclick=()=>{if(!busy)f()}};
function cardPick(b,hand,ok,pick){const g=b.querySelector('.pick');hand.forEach((i,k)=>{const x=document.createElement('button');x.className='cb';x.disabled=!ok(i);x.append(cardEl(i,S.ov[i],420));x.onclick=()=>pick(k);g.append(x)})}
const who=(ids)=>`<div class="who">${ids.map(i=>`<button data-w="${i}">${faceHtml(S.p[i])}${esc(S.p[i].name)}</button>`).join('')}</div>`;
const onWho=(b,f)=>b.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>f(+x.dataset.w));
/* the answer opens lower down: glide to it, so nobody has to scroll */
function toAnswer(){const b=$('box'),a=b.querySelector('.ans');if(!a)return;a.classList.add('pop');requestAnimationFrame(()=>{const end=b.scrollHeight-b.clientHeight,top=a.offsetTop-b.offsetTop-14;b.scrollTo({top:Math.max(0,Math.min(end,a.offsetParent===b?a.offsetTop-14:top)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})})}
function showAct(){const a=S.act,p=me(),rs=real('shards');let b;$('sheet').hidden=true;if(a.z)return space();

  if(a.t==='L'){const nb=PATH.filter(t=>t[0]==='B'&&!S.down[t[3]])[0];b=modal(`<h2>${real('dice')?'':`You rolled ${S.die}! `}Where did you land? <small>${ruby('どのマスに止(と)まった？')}</small></h2><div class="land">${[['S','Shard','かけら','tile-shard'],['Q','Quest','クエスト','tile-quest'],['E','Encounter','であい','back']].map(x=>`<button data-l="${x[0]}"><img src="img/${x[3]}.${x[3]==='back'?'jpg':'png'}" alt="">${x[1]} <small>${x[2]}</small></button>`).join('')}${nb?`<button data-l="B"><img src="img/boss-${nb[3]}.png" alt="">${esc(BOSSES[nb[3]].name)} <small>ボス</small></button>`:''}<button data-l="X">Nothing <small>${ruby('倒(たお)したボス')}</small></button>${nb?'':'<button data-l="G">GOAL! <small>ゴール</small></button>'}</div>`);
    b.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{const l=x.dataset.l;if(l==='X')endTurn();else if(l==='G'){p.pos=GOAL;land()}else tile(l==='B'?nb:[l])})}
  if(a.t==='N'){b=modal(`<h2>${a.old===null?'You got a new card!':'Swapped! Here is your new card.'} <small>${ruby('新(あたら)しいカードだよ！')}</small></h2><div class="solo"></div>${a.old===null?'':`<div class="tip">${esc(CARDS[a.old].n)} went back into the deck. ${ruby('山(やま)にもどったよ。')}</div>`}<div class="btns">${btn('k','OK','つぎへ','gold')}</div>`,{color:'#c9901c'});b.querySelector('.solo').append(cardEl(a.c,S.ov[a.c],630));on('k',endTurn)}
  if(a.t==='ER'){const can=n=>rs||p.sh>=n;b=modal(`<h2>Play an Encounter Card! <small>${ruby('手(て)ふだからカードを1枚(まい)出(だ)そう')}</small></h2><div class="en">Pay the shards, then answer in English!</div><div class="jp">${ruby('かけらを払(はら)って、英語(えいご)で答(こた)えよう！ できたら、カードを押(お)してね。')}</div><div class="land"><button data-n="1" ${can(1)?'':'disabled'} style="background:#f3dc94">1 shard <small>かけら1つ → 5 points</small></button><button data-n="2" ${can(2)?'':'disabled'} style="background:#d5bdf0">2 shards <small>かけら2つ → 10 points</small></button></div><div class="btns">${btn('no',"I can't play",'出(だ)せない')}</div><div class="tip">Then draw a new card. ${ruby('そのあと、新(あたら)しいカードを1枚(まい)引(ひ)こう。')}</div>`,{color:'#c9901c'});b.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>{const n=+x.dataset.n;addSh(p,-n);p.xp=(p.xp||0)+n*5;addG(n*5);sfx.good();endTurn()});on('no',endTurn)}
  if(a.t==='cnt'){b=modal(`<h2>Count your shards! <small>${ruby('のこったかけらを数(かぞ)えよう')}</small></h2><div class="rank">${S.p.map((x,i)=>`<div style="background:#fff">${faceHtml(x)}<span class="nm">${esc(x.name)}</span><button data-c="${i}" data-d="-1" aria-label="Less">−</button><strong>${x.sh}</strong><button data-c="${i}" data-d="1" aria-label="More">＋</button></div>`).join('')}</div><div class="btns">${btn('k','Show the results','けっか','gold')}</div>`,{color:'#c9901c'});b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{const q=S.p[x.dataset.c];q.sh=Math.max(0,q.sh+ +x.dataset.d);sfx.coin();save();draw()});on('k',()=>{S.counted=true;finish()})}
  if(a.t==='S'){modal(`<h2>Crystal Shard! <small>クリスタルのかけら！</small></h2><img class="gem" src="img/tile-shard.png" alt=""><div class="en">${rs?'Take 1 shard from the pile!':esc(p.name)+' gets 1 shard!'}</div><div class="jp">かけらを1つもらおう！</div><div class="btns">${btn('k','OK','もらう','gold')}</div>`);on('k',()=>{addSh(p,1);sfx.coin();endTurn()})}
  if(a.t==='free'){modal(`<h2>You can pass! <small>${ruby('通(とお)っていいよ！')}</small></h2><div class="en">This guardian is your friend now.</div><div class="jp">${ruby('この守護者(しゅごしゃ)は、もう仲間(なかま)だよ。')}</div><div class="btns">${btn('k','OK','つぎへ','gold')}</div>`);on('k',endTurn)}
  if(a.t==='goal'){modal(`<h2>GOAL! <small>ゴール！</small></h2><div class="en">${esc(p.name)} made it!</div><div class="jp">ゴールしたよ！</div><div class="btns">${btn('k','Yay!','やったー！','gold')}</div>`);on('k',endTurn)}
  if(a.t==='Q'&&/Count the board/.test(quest().cat)&&!real('board'))return countBoard();
  if(a.t==='Q'){const q=quest(),auto=/Take \d|Draw 1|player on your left|Everyone loses|Skip your next|One more turn|Swap|anken|Play an/.test(q.en)||q.effectVal<0;
    modal(`<h2>${esc(q.cat)} <small>${ruby(CATJ[(/[A-Z][a-z]+/.exec(q.cat)||[''])[0]]||'')}</small></h2><div class="en">${ruby(q.en)}</div>${q.word?`<div class="word">${esc(q.word)}</div>`:''}<div class="jp">${ruby(q.jp)}</div>${q.answer&&a.r?`<div class="ans">${esc(q.answer)}</div>`:''}${q.effectVal>0?`<div class="pay">Gauge ゲージ +${q.effectVal}</div>`:''}
     <div class="btns">${q.answer&&!a.r?btn('an','Answer','こたえを見(み)る'):''}${q.word&&/^[A-Za-z]{2,}$/.test(q.word)?SPK(q.word.toLowerCase()):''}${auto?btn('k','OK','つぎへ','gold'):btn('no','Skip','スキップ')+btn('k','Did it!','できた！','green')}</div>`,{color:'#c83030'});
    on('an',()=>{a.r=true;save();draw();sfx.coin();toAnswer()});on('k',()=>doQuest(true));on('no',()=>doQuest(false))}
  if(a.t==='Eno'){modal(`<h2>Not enough shards <small>${ruby('かけらが足(た)りない…')}</small></h2><div class="en">Collect more shards for next time!</div><div class="jp">${ruby('次(つぎ)までに、かけらを集(あつ)めよう！')}</div><div class="btns">${btn('k','OK','つぎへ','gold')}</div>`);on('k',endTurn)}
  if(a.t==='E'){b=modal(`<h2>Choose a card <small>${ruby('であいカードを1枚(まい)えらぼう')}</small></h2><div class="pay">${rs?`Can you pay the shards? ${ruby('かけらを払(はら)える？')}`:`${esc(p.name)} has ${p.sh} shard${p.sh===1?'':'s'}. かけら ${p.sh}つ`}</div><div class="pick"></div>${rs?btn('no',"I can't pay",'払(はら)えない'):''}`,{wide:true,color:'#c9901c'});cardPick(b,p.hand,i=>rs||CARDS[i].p<=p.sh,h=>set({t:'EC',h}));on('no',endTurn)}
  if(a.t==='EC'){const i=p.hand[a.h],c=Object.assign({},CARDS[i],S.ov[i]);b=modal(`<div class="solo"></div><div class="jp">${ruby('大(おお)きな声(こえ)で答(こた)えよう！')} Answer in English!</div>${rs?`<div class="pay">Pay ${c.p} shard${c.p>1?'s':''}. ${ruby(`かけらを${c.p}つ払(はら)おう`)}</div>`:''}<div class="btns">${btn('no','Back','もどる')}${SPK(c.q.replace(/\n/g,' '))}${btn('k','Did it!','できた！','green')}</div>`,{color:'#c9901c'});b.querySelector('.solo').append(cardEl(i,S.ov[i],700));on('no',()=>set({t:'E'}));on('k',payCard)}
  if(a.t==='B'){const B=BOSSES[a.k],c=B[S.diff][a.c],tr=c.type==='translate';
    modal(`<h2 style="color:${BCOL[a.k]}">${esc(B.name)} <small>${ruby('みんなで力(ちから)を合(あ)わせよう！')}</small></h2><img class="bossimg" src="img/boss-${a.k}.png" alt=""><div class="en">${ruby(c.en)}</div>${c.showMenu?'<img class="menuimg" src="img/boss-menu.png" alt="Menu">':''}<div class="jp">${ruby(c.jp)}</div>${tr&&a.r?`<div class="ans">${esc(/日本語→/.test(c.flag)?c.answerEn:c.answerJp.replace(/\([ぁ-ゖー]+\)/g,''))}</div>`:''}
     <div class="btns">${tr&&!a.r?btn('an','Answer','こたえを見(み)る'):''}${btn('no','Another one','ほかの問題(もんだい)')}${btn('k','Victory!','勝利(しょうり)！','gold')}</div>`,{color:BCOL[a.k]});
    on('an',()=>{a.r=true;save();draw();sfx.coin();toAnswer()});on('no',()=>{const n=B[S.diff].length;set({t:'B',k:a.k,c:(a.c+1+rnd(n-1))%n,r:false})});
    on('k',()=>{S.down[a.k]=true;addG(20);S.p.forEach(x=>addSh(x,1));sfx.win();toast('Gauge +20! Everyone gets 1 shard! みんな、かけらを1つもらおう！');endTurn()})}
  if(a.t==='J'){const q=quest();if(!a.all&&a.a===null){b=modal(`<h2>Janken! <small>じゃんけん！</small></h2><div class="en">${ruby(q.en.split('\n\n')[1])}</div><div class="jp">${ruby('だれとじゃんけんする？')} Who do you play with?</div>${who(others())}`,{color:'#c83030'});onWho(b,w=>set({...a,a:w}))}
    else{b=modal(`<h2>Rock, scissors, paper! <small>じゃんけん、ぽん！</small></h2><div class="en">Who won?</div><div class="jp">${ruby('だれが勝(か)った？')}</div>${who(a.all?S.p.map((_,i)=>i):[S.turn,a.a])}`,{color:'#c83030'});onWho(b,janken)}}
  if(a.t==='D'){b=modal(`<h2>Swap with the pile <small>${ruby('山(やま)に返(かえ)すカードをえらぼう')}</small></h2><div class="en">Choose a card to put back. You get a new one!</div><div class="jp">${ruby('かわりに、新(あたら)しいカードをもらえるよ！')}</div><div class="pick"></div>`,{wide:true});cardPick(b,p.hand,()=>true,h=>{const old=p.hand[h];S.pile.unshift(old);p.hand[h]=S.pile.pop();sfx.good();set({t:'N',c:p.hand[h],old})})}
  if(a.t==='W'){if(a.a===null){b=modal(`<h2>Your card to give <small>${ruby('わたすカードをえらぼう')}</small></h2><div class="pick"></div>`,{wide:true});cardPick(b,p.hand,()=>true,h=>set({...a,a:h}))}
    else if(a.o===null){b=modal(`<h2>Who will you swap with? <small>${ruby("だれと交換(こうかん)する？")}</small></h2>${who(others().filter(i=>S.p[i].hand.length))}`);onWho(b,o=>set({...a,o}))}
    else{const o=S.p[a.o];b=modal(`<h2>${esc(o.name)}, choose a card to give <small>${ruby('わたすカードをえらんでね')}</small></h2><div class="pick"></div>`,{wide:true});cardPick(b,o.hand,()=>true,h=>{[p.hand[a.a],o.hand[h]]=[o.hand[h],p.hand[a.a]];sfx.good();endTurn()})}}
  if(a.t==='over'){const r=[...S.p].sort((x,y)=>score(y)-score(x));modal(`<h2>${S.g>=100?'The world is saved!':'Great adventure!'} <small>${ruby(S.g>=100?'世界(せかい)が元(もと)どおり！みんなのおかげ！':'みんな、よくがんばったね！')}</small></h2><img src="img/tile-shard.png" class="gem" alt=""><div class="rank">${r.map(x=>`<div><strong>${1+r.filter(y=>score(y)>score(x)).length}</strong>${faceHtml(x)}<span class="nm">${esc(x.name)}</span><span class="stat">${CUP}${pts(x)}</span><span class="stat gs">${GEM}${x.sh}</span><strong>${score(x)}</strong></div>`).join('')}</div><div class="btns">${btn('hm','Home','ホーム')}${btn('k','Play again','もう一回(いっかい)','gold')}</div>`,{color:'#c9901c'});/* the zoomed-in map covers the whole screen: put it away, or it stays on top */on('hm',()=>{go('home');cineOut()});on('k',()=>{openSetup();cineOut()})}}

/* ── how to play ── */
function howTo(then){const it=(im,en,jp,m)=>`<li><img src="img/${im}" alt="" ${m?'class="mul"':''}><div><b>${en}</b><span>${ruby(jp)}</span></div></li>`,st=(n,en,jp)=>`<li><i>${n}</i><div><b>${en}</b><span>${ruby(jp)}</span></div></li>`;
  modal(`<h2>How to play <small>あそびかた</small></h2><div class="goalbox"><b>Fill the World Recovery gauge to 100 together! The player with the most points wins.</b><span>${ruby('みんなで世界回復(せかいかいふく)ゲージを100にしよう！ ポイントがいちばん多(おお)い人(ひと)が勝(か)ち！')}</span></div>
   <div class="startbox"><img src="img/tile-shard.png" alt="" class="mul"><div><b>Everyone starts with 3 crystal shards and 3 Encounter Cards.</b><span>${ruby('みんな、クリスタルのかけら3つと、であいカード3枚(まい)でスタート！')}</span></div></div>
   <ol class="how">${st(1,'Tap Roll! Your piece moves.','「Roll!」をタップすると、コマが進(すす)むよ。')}${st(2,'The board zooms in. See where you stopped!','ボードが大(おお)きくなるよ。どのマスに止(と)まったかな？')}${st(3,'Do the challenge in English.','英語(えいご)でチャレンジしよう。')}${st(4,'Then the next player rolls.','次(つぎ)の人(ひと)の番(ばん)だよ。')}</ol>
   <h3>Spaces <small>マスのしゅるい</small></h3><ul class="how two">${it('tile-shard.png','Shard: take 1 crystal shard.','かけらを1つもらう。',1)}${it('tile-quest.png','Quest: draw a card and do it!','カードを引(ひ)いてチャレンジ！',1)}${it('back.jpg','Encounter: pay shards, play a card, and answer the question!','かけらを払(はら)ってカードを出(だ)し、質問(しつもん)に答(こた)えよう！')}${it('boss-castle.png','Boss: stop here and work together!','ここでストップ！みんなで力(ちから)を合(あ)わせよう！')}</ul>
   <div class="btns"><button id="h-x" class="gold">Got it! <small>わかった！</small></button></div>`,{wide:true});$('h-x').onclick=()=>{store.set('how',1);closeModal();then&&then()}}
const tall=matchMedia('(orientation:portrait)');let turned=false;
function turnHint(){if(turned||real('board')||!tall.matches)return;turned=true;
  modal(`<div class="turn" aria-hidden="true"><i></i></div><h2>Turn your device sideways! <small>${ruby('横(よこ)向(む)きにしてみよう！')}</small></h2><p class="en">The board is bigger that way.</p><p class="jp">${ruby('ボードが大(おお)きく見(み)えるよ。たて向(む)きのままでもあそべるよ。')}</p><div class="btns"><button id="t-x" class="gold">OK <small>わかった</small></button></div>`);
  const x=()=>{tall.removeEventListener('change',x);if($('t-x')){closeModal();if(screen==='game')draw()}};$('t-x').onclick=x;tall.addEventListener('change',x)}
function myCards(){const v=S.p[viewP===null?S.turn:viewP],b=modal(`<h2>${esc(v.name)}'s cards <small>${ruby('手(て)ふだ')}</small></h2><div class="pick"></div><button id="m-x">Close <small>とじる</small></button>`,{wide:true,color:v.c});v.hand.forEach(i=>b.querySelector('.pick').append(cardEl(i,S.ov[i],420)));$('m-x').onclick=closeModal}
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fullScreen(){const d=document.documentElement;try{const r=fsEl()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(d.requestFullscreen||d.webkitRequestFullscreen).call(d);r&&r.catch&&r.catch(()=>{})}catch(e){}}

/* ── stars ── */
for(let i=0;i<70;i++){const e=document.createElement('span'),pick=a=>a[rnd(a.length)];e.textContent=pick(['✦','✧','⋆','✴','★','✸','·','✦','✧']);
  e.style.cssText=`top:${Math.random()*100}%;left:${Math.random()*100}%;--d:${2+Math.random()*5}s;--delay:-${Math.random()*7}s;--sz:${(Math.random()*1.2+.5).toFixed(2)}rem;--col:${pick(['#f0d060','#c9a030','#d9c9a8','#f0d060','#c8a0e0','#f8f0c0'])}`;$('stars').append(e)}

/* ── buttons ── */
document.addEventListener('click',e=>{const b=e.target.closest('[data-go],[data-say]');if(!b)return;b.dataset.go?go(b.dataset.go):speak(b.dataset.say)});
$('b-new').onclick=openSetup;$('b-cont').onclick=()=>{go('game');draw()};$('b-start').onclick=newGame;$('b-how').onclick=$('s-how').onclick=()=>howTo();$('g-how').onclick=()=>{if(!busy&&!S.act)howTo()};$('now').onclick=e=>{if(e.target.closest('#mycards')&&!busy&&!S.act)myCards()};
$('fs').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);$('fs').onclick=fullScreen;$('roll').onclick=()=>roll();
$('rnum').onclick=e=>{const b=e.target.closest('[data-n]');if(b)roll(+b.dataset.n)};
$('plrs').onclick=e=>{const b=e.target.closest('[data-p]');if(b&&!busy){viewP=+b.dataset.p;draw()}};
$('tseg').onclick=e=>{const b=e.target.closest('[data-v]');if(b){viewD=+b.dataset.v;draw()}};
$('undo').onclick=()=>{if(busy||!undo.length)return;S=JSON.parse(undo.pop());handKey='';save();draw();toast('Went back one roll. 1つ前(まえ)にもどったよ')};
$('snd').onclick=()=>{sound=!sound;store.set('sound',sound);draw()};$('quit').onclick=()=>{if(!busy&&!closing)go('home')};
$('endb').onclick=()=>{if(busy)return;modal(`<h2>End the game now? <small>${ruby('ここで終(お)わる？')}</small></h2><div class="btns">${btn('no','Keep playing','つづける')}${btn('k','End','おわる','gold')}</div>`);on('no',()=>{closeModal();draw()});on('k',finish)};
for(const id of ['home','setup','game','maker']){const w=document.createTreeWalker($(id),4),l=[];while(w.nextNode())if(/\([ぁ-ゖァ-ヺー]+\)/.test(w.currentNode.data))l.push(w.currentNode);for(const n of l){const e=document.createElement('span');e.className='rb';e.innerHTML=ruby(n.data);n.replaceWith(e)}}
const start=d=>{if(d&&d.S)S=d.S;const s=d&&d.screen;if(s==='game'&&S){go('game');draw()}else if(s==='maker')go('maker');else if(s==='setup')openSetup();else go('home')};
start({screen:location.hash==='#cards'?'maker':location.hash==='#play'&&!hasGame()?'setup':'home'});
addEventListener('hashchange',()=>{if(location.hash==='#cards'&&!busy)go('maker')});
