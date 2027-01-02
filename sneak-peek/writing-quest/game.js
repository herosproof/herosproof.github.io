/* Writing Quest: write the word by hand, and its picture appears in your own magic picture book */
(function(){'use strict';
const{$,ruby,shuffle,store,calm,esc}=HP,sfx=Pix.sfx;
const LV=[['easy','sprout','Easy','かんたん','3 letters'],['normal','swords','Normal','ふつう','4-5'],['hard','fire','Hard','むずかしい','6-7'],['extreme','skull','Extreme','鬼(おに)','8-10']],LEN=[['5','5 words','みじかい'],['10','10 words','ふつう']];
/* seconds for one word. The example to trace appears when half of the time is left */
const TIME={easy:30,normal:30,hard:45,extreme:60};
const levelOf=a=>{const n=a.length;return n<4?'easy':n<6?'normal':n<8?'hard':'extreme';};
const cfg=HP.cfg('hp-wr2',{lv:'normal',len:'5'},{lv:'normal',len:'5'});if(!TIME[cfg.lv])cfg.lv='normal';if(!LEN.some(l=>l[0]===cfg.len))cfg.len='5';let G=null,lock=true,TH='';
const ic=n=>`<img src="${PV.ui(n)}" alt="">`,NS='http://www.w3.org/2000/svg';
/* the song Writing Quest always had, just as loud */
const BG=new Audio(PV.song);BG.loop=true;BG.volume=(window.HPVol?HPVol.music(.25):.25);let bgOn=false;const music=on=>{bgOn=on;if(on&&HP.snd.music&&!document.hidden)BG.play().catch(()=>{});else BG.pause();};document.addEventListener('visibilitychange',()=>music(bgOn));
/* ---- ink ---- */
const pts2=s=>s.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1));
/* a smooth line through the points, or a dot */
function path(s){if(s.length<2)return`M${pts2(s)[0]}l.01 0`;let d='M'+pts2(s)[0];for(let i=1;i<s.length-1;i++)d+=`Q${s[i][0].toFixed(1)} ${s[i][1].toFixed(1)} ${((s[i][0]+s[i+1][0])/2).toFixed(1)} ${((s[i][1]+s[i+1][1])/2).toFixed(1)}`;return d+'L'+pts2(s)[s.length-1];}
/* somebody's handwriting as a small picture */
function hand(S,cls){let a=1e9,b=-1e9,c=1e9,d=-1e9;S.forEach(s=>s.forEach(p=>{a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);}));const w=b-a,h=d-c,m=Math.max(w,h)*.06+4,k=Math.max(w/22,h/9,2.5);return`<svg class="hw ${cls||''}" viewBox="${a-m} ${c-m} ${w+m*2} ${h+m*2}" preserveAspectRatio="xMidYMid meet"><path d="${S.map(path).join('')}" stroke-width="${Math.min(k,h/6+2)}"/></svg>`;}
const sv=$('sv');let ink=[],cur=null,W=300,H=200,X=48,BASE=124;
/* the four lines fit the word: big letters for short words, smaller ones for long words */
function lines(){const r=$('paper').getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;sv.setAttribute('viewBox',`0 0 ${W} ${H}`);const n=G&&G.q?G.q.a.length:4;X=Math.min(H*.33,W*.92/(n*1.17));BASE=H/2+X*.52;
  const y=[BASE-X*1.75,BASE-X,BASE,BASE+X*.68],c=['#8fb9da','#a9cbe4','#e58a86','#8fb9da'];sv.innerHTML=y.map((v,i)=>`<line x1="10" x2="${W-10}" y1="${v}" y2="${v}" stroke="${c[i]}" stroke-width="${i===2?2.6:2}"${i===1?' stroke-dasharray="9 7"':''}/>`).join('')+`<text id="gd" x="${W/2}" y="${BASE}" text-anchor="middle"></text><g id="ink"></g><g id="mk"></g>`;guide();redraw();}
function guide(){const t=$('gd');if(!t||!G||!G.q)return;t.textContent=G.q.a;t.style.fontSize=X/.5+'px';t.setAttribute('class',G.hint?'on':'');const w=t.getComputedTextLength?t.getComputedTextLength():0,room=W*.94;t.style.letterSpacing='';const n=G.q.a.length,sp=Math.min(X*.16,(room-w)/n);if(w)t.style.letterSpacing=sp+'px';}
const redraw=()=>{const g=$('ink');if(g)g.innerHTML=ink.map(s=>`<path d="${path(s)}" stroke-width="${pen()}"/>`).join('');};
const pen=()=>Math.max(5,Math.min(11,X*.13));
const at=e=>{const r=sv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];};
$('paper').addEventListener('pointerdown',e=>{if(!G||lock||HPF.open||cur||e.button>0)return;e.preventDefault();try{$('paper').setPointerCapture(e.pointerId);}catch(x){}marks();$('here').hidden=true;cur={id:e.pointerId,s:[at(e)]};ink.push(cur.s);const p=document.createElementNS(NS,'path');p.setAttribute('stroke-width',pen());$('ink').append(p);cur.p=p;p.setAttribute('d',path(cur.s));});
$('paper').addEventListener('pointermove',e=>{if(!cur||cur.id!==e.pointerId)return;for(const v of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]){const p=at(v),l=cur.s[cur.s.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>1.5)cur.s.push(p);}cur.p.setAttribute('d',path(cur.s));});
const up=e=>{if(cur&&cur.id===e.pointerId)cur=null;};for(const n of['pointerup','pointercancel'])$('paper').addEventListener(n,up);
function marks(L){$('mk').innerHTML=(L||[]).map(b=>{const cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2;return`<ellipse cx="${cx}" cy="${cy}" rx="${(b.maxX-b.minX)*.78+10}" ry="${(b.maxY-b.minY)*.72+8}" transform="rotate(-4 ${cx} ${cy})"/>`;}).join('');if(!L)note();}
function wipe(){ink=[];cur=null;redraw();if($('mk'))marks();}
function note(a,b,ok){const n=$('note');n.hidden=!a;n.className=ok?'ok':'';if(a)n.innerHTML=a+(b?`<span class="jp">${ruby(b)}</span>`:'');}
/* ---- reading the handwriting ---- */
/* the recognizer was tuned on a page 200 high, so the ink goes there first */
const norm=()=>{const k=48/X;return ink.map(s=>s.map(p=>[p[0]*k,(p[1]-BASE)*k+124]));},back=b=>{const k=X/48;return{minX:b.minX*k,maxX:b.maxX*k,minY:(b.minY-124)*k+BASE,maxY:(b.maxY-124)*k+BASE};};
/* joined-up writing cannot be cut into letters: then only look whether it could be the word */
const NEED={f:2,i:2,j:2,k:2,t:2,x:2};
function joined(S,word){const n=word.length,w=W*48/X;let a=1e9,b=-1e9,c=1e9,d=-1e9,v=0,h=0,good=0;const B=[];
  S.forEach(s=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;s.forEach((p,i)=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);if(i){v+=Math.abs(p[1]-s[i-1][1]);h+=Math.abs(p[0]-s[i-1][0]);}});a=Math.min(a,x0);b=Math.max(b,x1);c=Math.min(c,y0);d=Math.max(d,y1);B.push([x0,x1]);if((y1-y0>8||x1-x0>8)&&(y1-y0>5||y1-y0>(x1-x0)*.25))good++;});
  const seg=(b-a)/n,gaps=[];for(let i=0;i<n;i++){const s0=a+i*seg,s1=s0+seg;if(!B.some(q=>q[1]>=s0&&q[0]<=s1))gaps.push({minX:s0,maxX:s1,minY:c,maxY:d});}
  const need=Math.max(Math.floor([...word].reduce((t,l)=>t+(NEED[l]||1),0)*.75),n);
  if((n-gaps.length)/n<.8)return{gaps,m:['Write all the letters!','ぜんぶの 文字(もじ)を 書(か)いて！']};
  if(b-a<n*26)return{gaps:[],m:['Leave some space between letters!','文字(もじ)と 文字(もじ)の 間(あいだ)を あけてね！']};
  if(d-c<34)return{gaps:[],m:['Write bigger!','もっと 大(おお)きく 書(か)いて！']};
  if(S.length<need||good<Math.max(Math.ceil(n*.7),Math.min(3,n)))return{gaps:[],m:['Write one letter at a time!','1文字(もじ)ずつ 書(か)いてね！']};
  if(h&&v/h<.3||d<76||c>124)return{gaps:[],m:['Write on the lines!','線(せん)の 上(うえ)に 書(か)いてね！']};return null;}
/* a capital must look like a capital, where the two shapes differ */
const DIFF='ABDEFGHJLMNQRT';
function check(){const w=G.q.a,S=norm();let r=null;try{r=HPReco.judgeWord(S,w);}catch(e){}
  if(!r){const j=joined(S,w);return j?{marks:j.gaps.slice(0,3).map(back),en:j.m[0],jp:j.m[1]}:null;}
  const bad=r.letters.filter(l=>!l.pass);if(bad.length){const f=bad[0],i=r.letters.indexOf(f);return{marks:bad.map(l=>back(l.box)),en:`Look at letter ${i+1}: it should be “${w[i]}”`,jp:`${i+1}文字(もじ)めを 見(み)てね。「${w[i]}」だよ！`};}
  const c=r.letters.findIndex((l,i)=>DIFF.includes(w[i])&&l.small*1.12<l.big);if(c>=0)return{marks:[back(r.letters[c].box)],en:`Use a BIG “${w[c]}”!`,jp:'大文字(おおもじ)で 書(か)いてね！'};return null;}
/* ---- the game ---- */
const KEY=(l,n)=>`writingQuest_scores_${l||cfg.lv}${n||cfg.len}`,tops=(l,n)=>{const t=store.get(KEY(l,n),[]);return Array.isArray(t)?t:[];},mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const show=id=>{for(const m of['title','pick','game','res','mybook'])$(m).hidden=m!==id;};
const wait=(ms,f)=>{const me=G;let left=ms,t=performance.now();const go=()=>{if(G!==me)return;const n=performance.now();if(!HPF.open&&!document.hidden)left-=n-t;t=n;left<=0?f():setTimeout(go,Math.min(100,left+5));};setTimeout(go,40);};
/* the words of one theme at this level. A small group borrows from the level next to it */
function pool(){const o=LV.map(l=>l[0]),i=o.indexOf(cfg.lv),p=PV.pool(cfg.lv,TH);for(const d of[-1,1])if(p.length<+cfg.len&&o[i+d])p.push(...shuffle(PV.pool(o[i+d],TH)).slice(0,+cfg.len-p.length));return p;}
function begin(){HP.ctx();const n=+cfg.len,src=pool(),seen=store.get('hp-wr2-seen',[]);const qs=shuffle(src).sort((a,b)=>seen.indexOf(a.a)-seen.indexOf(b.a)).slice(0,n);store.set('hp-wr2-seen',[...seen.filter(s=>!qs.some(q=>q.a===s)),...qs.map(q=>q.a)].slice(-260));
  G={began:Date.now(),lv:cfg.lv,n,qs:shuffle(qs),i:0,score:0,hearts:3,right:0,combo:0,best:0,miss:[],page:[],T:TIME[cfg.lv],t:0};show('game');BG.currentTime=0;music(true);$('book').innerHTML=G.qs.map(()=>'<span></span>').join('');$('book').className='n'+n;ask();}
function hud(){$('round').innerHTML=`<b>${Math.min(G.i+1,G.n)}</b>/${G.n}`;$('round').setAttribute('aria-label',`${G.i+1} of ${G.n}`);$('hearts').innerHTML=[1,2,3].map(i=>`<img src="${PV.ui(i<=G.hearts?'heart_red':'heart_black')}" class="${i<=G.hearts?'':'off'}" alt="">`).join('');$('hearts').setAttribute('aria-label',G.hearts+' hearts');$('score').textContent=G.score.toLocaleString();$('book').setAttribute('aria-label',G.page.length+' pictures');[...$('book').children].forEach((e,i)=>e.classList.toggle('now',i===G.i));}
/* one line for every letter. Easy and Normal, and words that share their Japanese with another word, show the first letter */
const blanks=q=>{const f=q.same||G.lv==='easy'||G.lv==='normal';return`<i class="bl" aria-label="${q.a.length} letters">${[...q.a].map((c,i)=>`<u>${f&&!i?c:''}</u>`).join('')}</i>`;};
function ask(){const q=G.q=G.qs[G.i];G.t=0;G.hint=0;G.tries=0;G.sec=-1;lock=false;$('pic').src=PV.word(q.p);$('q').innerHTML=`<span>${ruby(q.jp)}</span>`+blanks(q);$('time').className='';$('here').hidden=G.i>0;ink=[];hud();lines();wipe();const nx=G.qs[G.i+1];if(nx)new Image().src=PV.word(nx.p);}
let last=0;function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;if(!G||lock||HPF.open||document.hidden)return;G.t+=dt;const l=Math.max(0,Math.ceil(G.T-G.t));$('clock').firstElementChild.style.width=Math.max(0,1-G.t/G.T)*100+'%';if(l!==G.sec){G.sec=l;$('sec').textContent=l;$('time').classList.toggle('low',l<=5);if(l<=5&&l>0)sfx.tick();}if(G.t>=G.T/2&&!G.hint)hint(true);if(G.t>=G.T)fail(['Time is up!','時間切(じかんぎ)れ！']);}
function hint(){if(!G||lock)return;if(!G.hint){G.hint=1;PV.say(G.q.s);sfx.tick();}$('time').classList.add('shown');guide();$('here').hidden=true;}
function done(){if(!G||lock||HPF.open)return;if(!ink.length){note('Write something first!','まず 何(なに)か 書(か)いてね！');return;}
  lock=true;note('Lumi is reading…','ルミが 読(よ)んでいるよ…');setTimeout(()=>{if(!G)return;const e=check();lock=false;note();judged(e);},30);}
function judged(e){if(!e)return good();marks(e.marks);if(G.tries++<1){sfx.wrong();note(e.en+' <i>Free try!</i>',e.jp+' もう いちど！');return;}fail([e.en,e.jp],true);}
const small=()=>ink.map(s=>s.filter((p,i)=>i%2===0||i===s.length-1).map(p=>[Math.round(p[0]),Math.round(p[1])]));
function good(){lock=true;const q=G.q,s=small();G.right++;window.HPA&&HPA.right(q.a);G.combo=G.tries||G.hint?0:G.combo+1;G.best=Math.max(G.best,G.combo);const p=Math.max(10,Math.floor((1-G.t/G.T)*100))+(G.hint?0:20);G.score+=p;G.page.push({w:q.a,p:q.p,s});keep({w:q.a,p:q.p,s,t:Date.now()});$('paper').classList.add('win');$('gd').setAttribute('class','');marks();note(`Great! +${p}`,'できた！',true);sfx.right();PV.say(q.s);hud();fly(q,s);wait(1900,next);}
/* the picture jumps out of the paper and into the book */
function fly(q,s){const slot=$('book').children[G.i],put=()=>{slot.innerHTML=`<img src="${PV.word(q.p)}" alt="">${hand(s)}`;slot.classList.add('in');sfx.treasure();HP.sparkle(slot,10);};if(calm||!slot.animate)return put();const a=$('paper').getBoundingClientRect(),b=slot.getBoundingClientRect(),i=new Image(),z=Math.min(150,a.height*.8);i.src=PV.word(q.p);i.className='flyer';i.style.cssText=`width:${z}px;height:${z}px;left:${a.left+a.width/2-z/2}px;top:${a.top+a.height/2-z/2}px`;document.body.append(i);HP.sparkle($('paper'),14);
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2),k=b.width/z*.8;i.animate([{transform:'scale(0) rotate(-12deg)',opacity:0,offset:0},{transform:'scale(1.12) rotate(4deg)',opacity:1,offset:.28},{transform:'scale(1)',opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(${k})`,opacity:1,offset:1}],{duration:1150,easing:'ease-in-out'}).onfinish=()=>{i.remove();if(G)put();};}
function fail(m,shown){lock=true;cur=null;G.hearts--;G.combo=0;G.miss.push(G.q);G.hint=1;guide();$('gd').setAttribute('class','on ans');note(`${m[0]} <b>${esc(G.q.a)}</b>`,m[1]);sfx.ouch();PV.say(G.q.s);const slot=$('book').children[G.i];slot.classList.add('x');hud();wait(shown?3000:2600,next);}
function next(){$('paper').classList.remove('win');note();if(G.hearts<=0)return over(false);G.i++;if(G.i>=G.n)return over(true);ask();}
/* ---- the book ---- */
const BK='wq_gallery',book=()=>{const b=store.get(BK,[]);return Array.isArray(b)?b:[];};function keep(e){const b=book();b.unshift(e);store.set(BK,b.slice(0,60));}
const cardOf=e=>`<figure><span>${e.p?`<img src="${PV.word(e.p)}" alt="">`:''}</span>${hand(e.s)}<figcaption>${esc(e.w)}</figcaption></figure>`;
function openBook(){show('mybook');const b=book();$('pages').innerHTML=b.length?b.map(cardOf).join(''):'<p class="no">Write some words to fill your book!<span class="jp">ことばを かくと、ここに たまるよ！</span></p>';$('wipe').hidden=!b.length;for(const i of $('pages').querySelectorAll('img'))i.onerror=()=>i.remove();sfx.tap();}
$('bb').onclick=openBook;$('bk').onclick=()=>{show('title');sfx.tap();};let sure=0;$('wipe').onclick=()=>{if(!sure){sure=1;$('wipe').innerHTML='Really? Tap again<span class="jp">ほんとうに？ もういちど タップ</span>';setTimeout(()=>{sure=0;$('wipe').innerHTML='Delete all<span class="jp">ぜんぶ けす</span>';},3000);return;}store.set(BK,[]);sure=0;openBook();};
/* ---- the end ---- */
function over(won,early){const S=G,sec=Math.round((Date.now()-S.began)/1000),list=tops(S.lv,String(S.n)),old=list.length?list[0].score:0,clean=!S.miss.length,rec=S.score>old;if(S.score>0){list.push({score:S.score,time:sec});list.sort((a,b)=>b.score-a.score||a.time-b.time);store.set(KEY(S.lv,String(S.n)),list.slice(0,5));}
  const tried=S.right+S.miss.length;let st=won?(clean?3:S.miss.length<=S.n*.3?2:1):HPF.stars(tried,S.n,S.right>=tried*.7?2:1);HPF.earn(early?tried:won?S.n:Math.max(1,tried),S.n);window.HPA&&HPA.game('writing',{won,early,clean,gold:won&&S.lv==='extreme'},$('res'));PV.next&&PV.next();G=null;lock=true;music(false);show('res');won?sfx.win():sfx.treasure();const E=$('res'),L=S.miss;
  E.innerHTML=`<div class="sheet"><h2>${won?'You did it!':'Great effort!'}</h2><span class="jp">${won?'すてきな ほんに なったよ！':'よく がんばったね！ また あそぼうね！'}</span><div class="stars" role="img" aria-label="${st} of 3 stars">${[1,2,3].map(i=>`<img src="${PV.ui('star')}" class="${i<=st?'':'off'}" alt="">`).join('')}</div>${S.page.length?`<div class="spread c${S.page.length>5?10:5}">${S.page.map(cardOf).join('')}</div>`:'<img class="lm" src="/sneak-peek/quest-kit/lumi/happy.webp" alt="Lumi">'}<div class="big">${S.score.toLocaleString()}</div>${rec?'<div class="nb">New best! しんきろく！</div>':`<span class="jp">Best さいこうきろく ${old.toLocaleString()}</span>`}<b>${S.right} / ${S.n} ・ ${mmss(sec)}</b>
  <div class="row"><button class="lk-go" id="ag">AGAIN<span class="jp">もういちど</span></button><button class="lk-go fun" id="mn">MENU<span class="jp">メニュー</span></button></div>${L.length?`<b>Practice these<span class="jp">もういちど れんしゅう</span></b><div class="ml">${L.map((q,i)=>`<button data-i="${i}"><img src="${PV.word(q.p)}" alt=""><span>${esc(q.a)}<span class="jp">${ruby(q.jp)}</span></span><img class="s" src="${PV.ui('sound')}" alt=""></button>`).join('')}</div>`:''}</div>`;E.scrollTop=0;E.onclick=e=>{const b=e.target.closest('[data-i]');if(b)PV.say(L[+b.dataset.i].s);};$('ag').onclick=begin;$('mn').onclick=menu;}
function menu(){G=null;lock=true;music(false);sfx.tap();show('title');home();}
/* ---- title ---- */
const card=(k,o,h,on)=>`<button type="button" class="lk-c opt" data-k="${k}" data-v="${o[0]}" aria-pressed="${on}">${h}</button>`,lvc=o=>`${ic(o[1])}<span>${o[2]}<span class="jp">${ruby(o[3])}</span><small>${o[4]}</small></span>`,lnc=o=>`<span>${o[1]}<span class="jp">${o[2]}</span></span>`;
function home(){$('o-lv').innerHTML=LV.map(o=>card('lv',o,lvc(o),cfg.lv===o[0])).join('');$('o-len').innerHTML=LEN.map(o=>card('len',o,lnc(o),cfg.len===o[0])).join('');store.set('hp-wr2',cfg);}
/* the title shows a word being written, and its picture appearing */
const CAT=[[[62,50],[48,44],[36,56],[36,74],[48,86],[62,80]],[[110,56],[98,46],[84,54],[82,72],[92,86],[106,80],[111,58]],[[111,46],[111,74],[119,85]],[[146,16],[146,50],[146,86]],[[130,46],[162,46]]];
$('show').innerHTML=`<svg viewBox="0 0 200 122" preserveAspectRatio="xMidYMid meet"><line x1="6" x2="194" y1="16" y2="16" stroke="#8fb9da" stroke-width="1.2"/><line x1="6" x2="194" y1="46" y2="46" stroke="#a9cbe4" stroke-width="1.2" stroke-dasharray="6 5"/><line x1="6" x2="194" y1="86" y2="86" stroke="#e58a86" stroke-width="1.6"/><line x1="6" x2="194" y1="113" y2="113" stroke="#8fb9da" stroke-width="1.2"/><g class="dm">${CAT.map((s,i)=>`<path pathLength="1" style="--i:${i}" d="${path(s)}"/>`).join('')}</g></svg><img src="${PV.word('cat')}" alt="">`;
$('title').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;cfg[b.dataset.k]=b.dataset.v;sfx.tap();home();const n=document.querySelector(`#title [data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`);n&&n.focus({preventScroll:true});};
function pick(){sfx.tap();const c=(i,a,b,p)=>`<button type="button" class="lk-c pk" data-p="${i}"><img src="${PV.word(p)}" alt=""><span>${a}<span class="jp">${ruby(b)}</span></span></button>`;$('grid').innerHTML=c('','All mixed','ぜんぶ ミックス','pencil')+PV.themes.filter(t=>PV.pool(cfg.lv,t[0]).length>3).map(t=>c(t[0],t[1],t[2],t[3])).join('');show('pick');$('pick').querySelector('.scr').scrollTop=0;}
$('grid').onclick=e=>{const b=e.target.closest('[data-p]');if(b){TH=b.dataset.p;begin();}};$('back').onclick=()=>{sfx.tap();show('title');};$('go').onclick=pick;$('t-undo').onclick=()=>{if(!G||lock)return;ink.pop();redraw();marks();sfx.tap();};$('t-clear').onclick=()=>{if(!G||lock)return;wipe();sfx.tap();};$('t-hint').onclick=()=>hint();$('t-done').onclick=done;
$('say').innerHTML=ic('sound');$('say').onclick=()=>{if(G&&G.q)PV.say(G.q.s);};$('hm').innerHTML=ic('home');$('ti').src=PV.ui('stopwatch');const sn=()=>{$('snd').innerHTML=ic(HP.snd.sfx?'sound':'mute');};sn();$('snd').onclick=()=>{const on=!HP.snd.sfx;HP.snd.sfx=HP.snd.voice=HP.snd.music=on;store.set('hp-kit-sound',HP.snd);sn();sfx.tap();};
$('fin').onclick=()=>HPF.ask(()=>{if(!G)return;G.right+G.miss.length?over(false,true):menu();});
let SM='normal',SL='5';const sc=()=>{$('sm').innerHTML=LV.map(o=>card('m',o,o[2],o[0]===SM)).join('');$('sl').innerHTML=LEN.map(o=>card('l',o,o[1],o[0]===SL)).join('');const t=tops(SM,SL);$('st').innerHTML=t.length?t.map((e,i)=>`<li><b>${i+1}</b><span>${(+e.score||0).toLocaleString()}</span><i>${mmss(+e.time||0)}</i></li>`).join(''):`<li class="no">No scores yet!<span class="jp">まだ スコアが ないよ</span></li>`;};
const box=(id,on,from,to)=>{$(id).hidden=!on;sfx.tap();$(on?to:from).focus({preventScroll:true});};
$('hb').onclick=()=>box('how',1,'hb','howx');$('howx').onclick=()=>box('how',0,'hb','howx');$('sb').onclick=()=>{SM=cfg.lv;SL=cfg.len;sc();box('scores',1,'sb','sx');};$('sx').onclick=()=>box('scores',0,'sb','sx');
$('how').onclick=e=>{if(e.target===$('how'))box('how',0,'hb','howx');};$('scores').onclick=e=>{const b=e.target.closest('[data-k]');if(b){if(b.dataset.k==='m')SM=b.dataset.v;else SL=b.dataset.v;sc();sfx.tap();}else if(e.target===$('scores'))box('scores',0,'sb','sx');};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('how').hidden)box('how',0,'hb','howx');if(!$('scores').hidden)box('scores',0,'sb','sx');});
document.querySelectorAll('[data-ui]').forEach(e=>e.src=PV.ui(e.dataset.ui));
/* the tablet was turned: the ink moves with the lines */
addEventListener('resize',()=>{if(!G||!G.q)return;const k0=X,b0=BASE,w0=W;lines();const k=X/k0;ink=ink.map(s=>s.map(p=>[(p[0]-w0/2)*k+W/2,(p[1]-b0)*k+BASE]));redraw();});if(document.fonts)document.fonts.ready.then(()=>{if(G)guide();});
document.querySelectorAll('[data-r]').forEach(e=>e.innerHTML=ruby(e.dataset.r));home();requestAnimationFrame(frame);
const LD=$('load');LD&&LD.remove();window.__wr={g:()=>G,cfg,levelOf,set:S=>{ink=S;redraw();},check,geo:()=>[W,H,X,BASE],begin,over,menu};
})();
