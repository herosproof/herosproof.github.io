/* Hero's Proof · Hero's Room. Everything is kept on this device.
   Reads  hp-sm-stage{n}.boss  (a finished story stage brings its gift; an area's last stage brings its window view)
          hp-awards, through quest-kit/award.js   medals 1 bronze 2 silver 3 gold, and big trophies
   Saves  hp-room = {v:1, own:[shop things], at:{id:[x,y,on]}, off:[ids in the chest], view, top:[5 trophies]}
   The room is drawn in the room picture's own pixels, 2048 x 2048. */
(()=>{'use strict';
const $=i=>document.getElementById(i),T=HRT,SH=HRS,A=HPArt,K=HPHero,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
/* kind: floor · flat (lies on the floor) · small (stands on furniture or on the floor) · wall · air.  tops: where small things can stand, in parts of the picture */
const D={
 bed:{en:'Bed',jp:'ベッド',kind:'floor',slot:'bed',h:470,at:[335,1262],top:[-.22,.4,.62,.42]},
 desk:{en:'Desk',jp:'つくえ',kind:'floor',slot:'desk',h:330,at:[1225,1252],top:[-.43,.43,.95,.74]},
 mirror:{en:'Mirror',jp:'かがみ',kind:'floor',h:520,at:[838,1262],keep:1},
 chest:{en:'Treasure chest',jp:'たからばこ',kind:'floor',h:262,at:[1580,1258],top:[-.42,.42,.94,.84],keep:1},
 table:{en:'Round table',jp:'まるい テーブル',kind:'floor',slot:'table',h:330,at:[1690,1640],top:[-.4,.4,.93,.7]},
 plant:{en:'Flower pot',jp:'はなの はち',kind:'floor',h:330,at:[215,1700],price:40},
 lantern:{en:'Lantern',jp:'ランタン',kind:'floor',h:470,at:[1975,1262],price:40},
 rug:{en:'Red rug',jp:'あかい ラグ',kind:'flat',h:330,at:[1000,1760],price:30},
 rugblue:{en:'Blue rug',jp:'あおい ラグ',kind:'flat',h:330,at:[1000,1760],price:30},
 ruggreen:{en:'Green rug',jp:'みどりの ラグ',kind:'flat',h:330,at:[1000,1760],price:30},
 rugpurple:{en:'Purple rug',jp:'むらさきの ラグ',kind:'flat',h:330,at:[1000,1760],price:30},
 bedforest:{en:'Forest bed',jp:'もりの ベッド',kind:'floor',h:470,at:[345,1262],price:80,slot:'bed',top:[-.02,.38,.6,.42]},
 bedcastle:{en:'Castle bed',jp:'おしろの ベッド',kind:'floor',h:676,at:[345,1392],price:80,slot:'bed',top:[-.02,.3,.42,.28]},
 deskstudy:{en:'Study desk',jp:'べんきょう づくえ',kind:'floor',h:405,at:[1225,1262],price:80,slot:'desk',top:[-.44,.44,.64,.47]},
 deskmage:{en:'Mage’s desk',jp:'まほうつかいの つくえ',kind:'floor',h:385,at:[1225,1262],price:80,slot:'desk',top:[-.44,.44,.7,.56],put:{storybook:[1478,1040,'chest'],shogi:[.43,.57]}},
 tabletea:{en:'Tea table',jp:'おちゃの テーブル',kind:'floor',h:340,at:[1690,1650],price:80,slot:'table',top:[-.38,.38,.82,.56],put:{bread:[-.31,.6],scone:[.02,.54]}},
 kotatsu:{en:'Kotatsu',jp:'こたつ',kind:'floor',h:300,at:[1690,1650],price:80,slot:'table',top:[-.28,.28,.84,.5],put:{bread:[-.29,.56],scone:[.27,.56]}},
 rugpaw:{en:'Cat paw rug',jp:'にくきゅう ラグ',kind:'flat',h:372,at:[1000,1770],price:30},
 rugcheck:{en:'Checkered rug',jp:'チェックの ラグ',kind:'flat',h:330,at:[1000,1760],price:30},
 globe:{en:'Globe',jp:'ちきゅうぎ',kind:'small',h:168,at:[1226,1000,'desk'],price:40},
 books:{en:'Pile of books',jp:'ほんの やま',kind:'small',h:118,at:[1688,1044,'chest'],price:40},
 jar:{en:'Cookie jar',jp:'クッキーの びん',kind:'small',h:128,at:[1702,1372,'table'],price:40},
 bear:{en:'Teddy bear',jp:'くまの ぬいぐるみ',kind:'small',h:190,at:[440,1850],price:40},
 flag:{en:'Star flag',jp:'ほしの はた',kind:'wall',h:240,at:[700,1062],price:30},
 clock:{en:'Wall clock',jp:'かべどけい',kind:'wall',h:158,at:[806,226],price:30},
 garland:{en:'Star garland',jp:'ほしの かざり',kind:'wall',h:184,at:[420,330],price:30},
 lavender:{en:'Dried lavender',jp:'ラベンダーの はなたば',kind:'wall',h:208,at:[1984,640],price:30},
 painthero:{en:'Hero painting',jp:'たてと けんの え',kind:'wall',h:142,at:[395,984],price:30},
 paintcastle:{en:'Castle painting',jp:'おしろの え',kind:'wall',h:132,at:[552,980],price:30},
 storybook:{en:'Lumi’s picture book',jp:'ルミの えほん',kind:'small',h:142,at:[1098,996,'desk'],st:0},
 guardmap:{en:'Lumi’s map',jp:'ルミの ちず',kind:'wall',h:180,at:[893,600],st:2},
 bread:{en:'Bread basket',jp:'パンの かご',kind:'small',h:128,at:[1622,1408,'table'],st:3},
 scone:{en:'Chikuwa scone',jp:'ちくわ スコーン',kind:'small',h:92,at:[1775,1402,'table'],st:4},
 kettle:{en:'The Elf’s kettle',jp:'エルフの やかん',kind:'small',h:122,at:[1585,1036,'chest'],st:5},
 tree:{en:'Golem’s little tree',jp:'ゴーレムの ちいさな き',kind:'floor',h:240,at:[1955,1530],st:6},
 cloud:{en:'A quiet little cloud',jp:'しずかな くも',kind:'air',h:122,at:[505,1490],st:7},
 cape:{en:'The cape with a hole',jp:'あなの あいた マント',kind:'wall',h:196,at:[1812,1124],st:8},
 kite:{en:'A small kite',jp:'ちいさな たこ',kind:'wall',h:230,at:[893,392],st:9},
 shogi:{en:'A warm shogi piece',jp:'あたたかい しょうぎの こま',kind:'small',h:86,at:[1355,990,'desk'],st:10},
 cat:{en:'Lumi’s black cat',jp:'ルミの くろねこ',kind:'small',h:112,at:[395,1062,'bed'],st:11}};
/* walls and floors */
const LOOK={wood:['Wooden room','きの へや',0],castle:['Stone castle','いしの おしろ',100],pastel:['Soft pastel','パステルの へや',100],night:['Starry night','ほしぞらの へや',100]};
const VIEW={space:['Lumi’s star sky','ルミの ほしぞら'],castle:['Castle Area','おしろエリア',4],forest:['Forest Area','もりエリア',6],mountain:['Mountain Area','やまエリア',8],sky:['Sky Area','そらエリア',10]};
const GAME={word:['Word Quest','ワード クエスト'],speaking:['Speaking Quest','スピーキング クエスト'],typing:['Typing Quest','タイピング クエスト'],writing:['Writing Quest','ライティング クエスト'],beat:['Beat Challenge','ビート チャレンジ'],star:['Star Catch','スター キャッチ'],spell:['Spell Builder','スペル ビルダー'],maze:['Maze Quest','めいろ クエスト'],memory:['Memory Quest','しんけいすいじゃく'],sugoroku:['Sugoroku','すごろく']};
const GOLD={word:['Win on Extreme.','「おに」で かとう。'],speaking:['Win the Anchor Trial.','「いかりの しれん」に かとう。'],typing:['Type 20 words and keep all your hearts.','ハートを へらさず 20ご うとう。'],writing:['Finish the hardest level.','いちばん むずかしい レベルを クリアしよう。'],beat:['Finish a song at 1.25x speed.','1.25ばいの はやさで さいごまで。'],star:['Finish Sound Twins with no mistakes.','「にている おと」を まちがえずに クリアしよう。'],spell:['Finish 10 spells on Hard.','「むずかしい」で 10こ つくろう。'],maze:['Finish Extreme questions in a Huge maze.','「おに」の もんだいと「とても おおきい」めいろを クリアしよう。'],memory:['Finish Memory with 8 pairs.','「しんけいすいじゃく」を 8くみで クリアしよう。'],sugoroku:['Win three games.','3かい かとう。']};
const TIER=[,['Bronze','どう'],['Silver','ぎん'],['Gold','きん']];
const PIC={guard:'crystals',never:'daruma'},tp=n=>'t-'+(PIC[n]||n),SILVER={memory:['Get three stars.','ほしを 3つ とろう。'],beat:['Finish a song at 1x speed.','1ばいの はやさで さいごまで。']};
/* how far the player is: [now, goal] */
const FAR={guard:()=>[[4,6,8,10].filter(done).length,4],cup:()=>[Object.keys(AW.m).length,10],crown:()=>[Object.values(AW.m).filter(v=>v>2).length,10],book:()=>{const n=HPA.words();return[n,n<100?100:n<300?300:500];},mic:()=>[AW.say||0,100],ear:()=>[AW.hear||0,50],compass:()=>[(AW.days||[]).length,7]};
const TRO={proof:['Hero’s Proof','ゆうしゃの あかし','Finish Story Mode.','ストーリーを さいごまで すすめよう。'],guard:['Guardian’s Friend','しゅごしゃの ともだち','Save every guardian.','しゅごしゃを ぜんいん たすけよう。'],cup:['All-Rounder','なんでも ヒーロー','Win a medal in all ten games.','10この ゲーム ぜんぶで メダルを とろう。'],crown:['Golden Hero','きんの ヒーロー','Win all ten gold medals.','きんメダルを 10こ ぜんぶ とろう。'],book:['Word Collector','たんご コレクター','Get 100 different words right.','ちがう たんごに 100こ せいかいしよう。'],mic:['Brave Voice','ゆうきの こえ','Say 100 words out loud.','こえに だして 100かい いおう。'],ear:['Sharp Ears','すごい みみ','Get 50 listening questions right.','ききとり もんだいに 50かい せいかいしよう。'],never:['Never Give Up','あきらめない こころ','Lose, try again, and win.','まけても もう いちど やって クリアしよう。'],compass:['Seven Adventures','ななつの ぼうけん','Play on seven different days.','ちがう ひに 7かい あそぼう。'],handmirror:['My Style','わたしの スタイル','Make your hero.','じぶんの ヒーローを つくろう。']};
/* ── what the player has ── */
const done=n=>!!(get('hp-sm-stage'+n,0)||{}).boss;let R,AW;
function load(){const r=get('hp-room',0)||{};R={v:1,own:[],at:{},off:[],view:'space',look:'wood',top:[],kt:[],...r};AW=HPA.sync();const old=R.kt||[];for(const t of Object.keys(TRO))if(AW.t[t]&&!old.includes(t)){old.push(t);if(!R.top.includes(t)&&R.top.length<5)R.top.push(t);}R.kt=old;if(!VIEW[R.view]||VIEW[R.view][2]&&!done(VIEW[R.view][2]))R.view='space';if(!LOOK[R.look]||LOOK[R.look][2]&&!R.own.includes('look:'+R.look))R.look='wood';R.top=R.top.filter(t=>AW.t[t]&&T[tp(t)]);put('hp-room',R);}
const save=()=>put('hp-room',R),has=i=>{const d=D[i];return d.st!=null?done(d.st):d.price?R.own.includes(i):true;},shown=()=>Object.keys(D).filter(i=>has(i)&&!R.off.includes(i));
load();
/* ── pictures ── */
const im=s=>{const i=new Image();i.src=s;return i;},BGS={},bg=k=>BGS[k]||(BGS[k]=im('/sneak-peek/hero-room/room'+(k==='wood'?'':'-'+k)+'.webp?v=2')),VW=im('/sneak-peek/hero-room/views.webp?v=1'),AT=im('/sneak-peek/hero-room/things.webp?v=4');let hit=null;
/* ── where things are ── */
const cv=$('room'),g=cv.getContext('2d'),stand=i=>has(i)&&!R.off.includes(i),swap=on=>stand(on)?on:Object.keys(D).find(k=>D[k].slot&&D[k].slot===D[on].slot&&stand(k)),at=i=>{const p=R.at[i]||D[i].at;let[x,y,on]=p;if(on){const n=swap(on),b=D[on];if(!n)return[x,1420+(x%7)*30,null];if(n===on){const q=R.at[on]||b.at;x+=q[0]-b.at[0];y+=q[1]-b.at[1];}else{const c=D[n],q=R.at[n]||c.at,s=c.put&&!R.at[i]&&c.put[i];if(s&&s[2]&&stand(s[2])){const t=R.at[s[2]]||D[s[2]].at;return[s[0]+t[0]-D[s[2]].at[0],s[1]+t[1]-D[s[2]].at[1],s[2]];}if(s&&!s[2])return[q[0]+s[0]*wide(n),q[1]-s[1]*c.h,n];const u=v=>Math.max(0,Math.min(1,v)),X=u(((x-b.at[0])/wide(on)-b.top[0])/(b.top[1]-b.top[0])),Y=u(((b.at[1]-y)/b.h-b.top[3])/(b.top[2]-b.top[3]));x=q[0]+(c.top[0]+X*(c.top[1]-c.top[0]))*wide(n);y=q[1]-(c.top[3]+Y*(c.top[2]-c.top[3]))*c.h;}on=n;}return[x,y,on];};
const pic=i=>i==='cat'?(catUp?'cat':'catsleep'):i,wide=i=>{const b=T[pic(i)];return D[i].h*(i==='cat'&&catUp?1.55:1)*b[2]/b[3];},high=i=>D[i].h*(i==='cat'&&catUp?1.55:1);
let catUp=false,mode='',sel=null,drag=null,cam={x:0,y:0,w:2048},to={...cam},tm=0;
const SHELF={x:985,y:110,w:1000},WIN={x:60,y:120,w:720};
const box=i=>{const[x,y]=at(i),w=wide(i),h=high(i);return[x-w/2,y-h,w,h];};
/* the two heroes: the player's own one goes where the player taps */
const P={girl:{x:860,y:1650,d:'down',f:0},boy:{x:1130,y:1650,d:'down',f:0}},HZ=10.3;
function walk(dt){for(const h of['girl','boy']){const p=P[h];if(p.tx==null)continue;const dx=p.tx-p.x,dy=p.ty-p.y,l=Math.hypot(dx,dy),s=520*dt;if(l<=s||still){p.x=p.tx;p.y=p.ty;p.tx=null;p.d='down';p.f=0;if(p.then){const t=p.then;p.then=null;t();}}else{p.x+=dx/l*s;p.y+=dy/l*s;p.d=Math.abs(dx)>Math.abs(dy)*.8?(dx>0?'right':'left'):dy>0?'down':'up';p.f=(tm*8|0)%4;}}}
function send(h,x,y,then){const p=P[h];p.tx=Math.max(95,Math.min(1950,x));p.ty=Math.max(1330,Math.min(1985,y));p.then=then;}
let idle=6;function wander(dt){if(mode||still)return;idle-=dt;if(idle>0)return;idle=5+Math.random()*7;const h=K.me()==='girl'?'boy':'girl',o=P[K.me()];if(P[h].tx!=null)return;let x=250+Math.random()*1500,y=1450+Math.random()*430;if(Math.abs(x-o.x)<230&&Math.abs(y-o.y)<120)x+=x<1000?420:-420;send(h,x,y);}
const shade=(x,y,w,h=34)=>{g.fillStyle='rgba(50,22,8,.3)';g.beginPath();g.ellipse(x,y-6,w/2,h/2,0,0,7);g.fill();};
const img=(n,x,y,w,h,a)=>{const b=T[n];if(a!=null)g.globalAlpha=a;g.drawImage(AT,b[0],b[1],b[2],b[3],x,y,w,h);g.globalAlpha=1;};
function person(h){const p=P[h];shade(p.x,p.y,250,54);g.save();g.translate(p.x,p.y);g.scale(HZ,HZ);if(p.cheer>0)A.pose(g,h,p.cheer>.75?0:p.cheer>.35?2:3,0,p.cheer>.35&&p.cheer<=.75?-4:0);else A.person(g,h,p.d,p.f,0,0);g.restore();}
function thing(i){const[x,y]=at(i),w=wide(i),h=high(i),k=D[i].kind;let yy=y;if(k==='air'){yy+=still?0:Math.sin(tm*1.3)*10;shade(x,y+128,w*.7,24);}else if(k==='floor'||k==='small'&&!at(i)[2])shade(x,y,w*.98);
 if(drag&&drag.i===i){g.save();g.shadowColor='#fff6c0';g.shadowBlur=26*scale();}if(i==='kite'&&!still){g.save();g.translate(x,y-h);g.rotate(Math.sin(tm*1.1)*.025);img(i,-w/2,0,w,h);g.restore();}else img(pic(i),x-w/2,yy-h,w,h);if(drag&&drag.i===i)g.restore();
 if(i==='mirror')reflect(x,y,w,h);if(sel===i&&mode==='move'){g.strokeStyle='#fff';g.lineWidth=9;g.setLineDash([26,18]);g.strokeRect(x-w/2-10,yy-h-10,w+20,h+20);g.setLineDash([]);}}
/* whoever stands in front of the mirror can see themselves in it */
function reflect(x,y,w,h){for(const n of['girl','boy']){const p=P[n],dx=p.x-x;if(Math.abs(dx)>260||p.y-y>420||p.y<y)continue;g.save();g.beginPath();g.rect(x-w*.262,y-h*.868,w*.524,h*.667);g.clip();g.translate(x-dx*.12,y-h*.13+(p.y-y)*.05);g.scale(HZ*.8,HZ*.8);g.globalAlpha=.85;const d={up:'down',down:'up',left:'left',right:'right'}[p.d];A.person(g,n,d,p.f,0,0);g.globalAlpha=1;g.restore();g.save();g.globalAlpha=.16;g.fillStyle='#bfe6ff';g.fillRect(x-w*.262,y-h*.868,w*.524,h*.667);g.restore();}}
const scale=()=>cv.width/cam.w;
function shelf(){SH.games.forEach((n,i)=>{const[a,b]=SH.cols[i%5],[c,d]=SH.rows[1+(i/5|0)],t=AW.m[n],q=T['m-'+(['bronze','bronze','silver','gold'][t||0])+'-'+n],z=Math.min((b-a-8)/q[2],(d-c-6)/q[3]),w=q[2]*z,h=q[3]*z;if(t)img('m-'+[0,'bronze','silver','gold'][t]+'-'+n,(a+b-w)/2,c+(d-c-h)/2,w,h);else ghost('m-bronze-'+n,(a+b-w)/2,c+(d-c-h)/2,w,h);});
 const x0=SH.cols[0][0],x1=SH.cols[4][1],y1=SH.rows[0][1];for(let i=0;i<5;i++){const t=R.top[i],cx=x0+(x1-x0)*(i+.5)/5;if(!t){ghost('t-cup',cx-48,y1-128,96,126);continue;}const q=T[tp(t)],z=Math.min(196/q[3],150/q[2]);img(tp(t),cx-q[2]*z/2,y1-q[3]*z-2,q[2]*z,q[3]*z);}}
const GH={};function ghost(n,x,y,w,h){let c=GH[n];if(!c){const b=T[n];c=GH[n]=document.createElement('canvas');c.width=b[2];c.height=b[3];const q=c.getContext('2d');q.drawImage(AT,b[0],b[1],b[2],b[3],0,0,b[2],b[3]);q.globalCompositeOperation='source-in';q.fillStyle='#ffdca0';q.fillRect(0,0,b[2],b[3]);}g.globalAlpha=.15;g.drawImage(c,x,y,w,h);g.globalAlpha=1;}
const got=()=>AT.complete&&AT.naturalWidth;
function draw(){const s=scale();g.setTransform(s,0,0,s,-cam.x*s,-cam.y*s);g.imageSmoothingEnabled=false;const v=Object.keys(VIEW).indexOf(R.view);g.drawImage(VW,v*68,0,68,71,214,282,408,426);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(BG,0,0,2048,2048);const G=got();if(G)shelf();
 const L=G?shown():[],z=i=>{const[,y,on]=at(i);return on?(R.at[on]||D[on].at)[1]+.5+y/1e5:D[i].kind==='air'?y+128:y;};for(const i of L)if(D[i].kind==='wall'&&(i!==sel||mode!=='move'))thing(i);for(const i of L)if(D[i].kind==='flat')thing(i);
 const Q=L.filter(i=>!/wall|flat/.test(D[i].kind)).map(i=>[z(i),()=>thing(i)]);if(ready)for(const h of['girl','boy'])Q.push([P[h].y,()=>person(h)]);Q.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());if(G&&mode==='move'&&sel&&D[sel].kind==='wall')thing(sel);}
let BG=bg(R.look);/* the old room stays until the new one is here */
function paper(k){R.look=k;save();const i=bg(k);i.decode().catch(()=>{}).then(()=>{if(R.look===k&&i.naturalWidth)BG=i;});}
let ready=false,last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;tm+=dt;walk(dt);wander(dt);for(const h of['girl','boy'])if(P[h].cheer>0)P[h].cheer-=dt/1.6;for(const k of['x','y','w']){const d=to[k]-cam[k];cam[k]=still||Math.abs(d)<.6?to[k]:cam[k]+d*Math.min(1,dt*9);}draw();requestAnimationFrame(loop);}
function size(){const w=cv.clientWidth,d=Math.min(2.5,devicePixelRatio||1);if(w&&cv.width!==Math.round(w*d)){cv.width=cv.height=Math.round(w*d);}}addEventListener('resize',size);
/* ── the card under the room ── */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),two=(e,j)=>`${e}<span class="jp">${j}</span>`,TIX='<img class="tk" src="/sneak-peek/icons/words/ticket.webp" alt="">';
const thumb=(n,px=74,sh)=>{const b=T[n],z=Math.min(px/b[2],px/b[3]);return`<i class="th${sh?' sh':''}" style="width:${b[2]*z}px;height:${b[3]*z}px;background-size:${1800*z}px auto;background-position:${-b[0]*z}px ${-b[1]*z}px"></i>`;};
const card=(h)=>{document.body.classList.toggle('shop',h.includes('"shh"'));$('panel').innerHTML=h;$('panel').scrollTop=0;};
/* one bed, one desk, one table and one rug at a time: the old one waits in the chest */
function front(n){const d=D[n];if(d.kind!=='flat'&&!d.slot)return;for(const i in D)if(i!==n&&has(i)&&!R.off.includes(i)&&(d.slot?D[i].slot===d.slot:D[i].kind==='flat'))R.off.push(i);}
const back='<button class="b" data-do="home">'+two('Back','もどる')+'</button>';
function home(){mode='';sel=null;to={x:0,y:0,w:2048};cv.style.touchAction='';$('hero').textContent=K.name(K.me());tick();card(`<div class="btns"><button class="b go" data-do="move">${two('MOVE THINGS','もようがえ')}</button><button class="b go fun" data-do="shop">${two('TICKET SHOP','チケットの おみせ')}</button></div><p class="tip">${two('Tap the mirror, the shelf or the window!','かがみや たなや まどを タップしよう！')}</p>`);}
const tick=()=>{$('tix').innerHTML=TIX+HPW.tickets();};
function info(i){const d=D[i];sel=null;const src=d.st!=null?two('From the story: Stage '+d.st,'ストーリーの ステージ '+d.st+'から'):d.price?two('From the ticket shop','チケットの おみせから'):two('In the room from the start','さいしょから ある もの');
 card(`<div class="it">${thumb(i==='cat'?pic(i):i,96)}<div><b>${two(d.en,d.jp)}</b><small>${src}</small></div></div><div class="btns">${i==='storybook'?`<button class="b go" data-do="words">${two('OPEN THE WORD BOOK','たんごの ほんを ひらく')}</button>`:''}${back}</div>`);}
function shelfCard(k,n){let h;if(k==='m'){const t=AW.m[n]||0;h=`<div class="it">${thumb('m-'+(['bronze','bronze','silver','gold'][t])+'-'+n,96,!t)}<div><b>${two(GAME[n][0],GAME[n][1])}</b><small>${t?two(TIER[t][0]+' medal',TIER[t][1]+'メダル'):two('No medal yet','まだ ないよ')}</small></div></div><ol class="how">${[['Finish the game once.','いちど クリアしよう。'],SILVER[n]||['Finish with no mistakes.','まちがえずに クリアしよう。'],GOLD[n]].map((x,i)=>`<li class="${t>i?'ok':''}">${thumb('m-'+['bronze','silver','gold'][i]+'-'+n,34)}<span>${two(x[0],x[1])}</span>${t>i?'<em>✓</em>':''}</li>`).join('')}</ol>`;}
 else{const t=TRO[n],w=AW.t[n],p=T[tp(n)],on=R.top.includes(n),fa=!w||n==='book'?FAR[n]&&FAR[n]():0;if(n==='proof'&&w)badge();h=`<div class="it">${thumb(tp(n),96,!w)}<div><b>${two(t[0],t[1])}</b><small>${n==='book'?two('Get '+fa[1]+' different words right.','ちがう たんごに '+fa[1]+'こ せいかいしよう。'):two(t[2],t[3])}</small></div></div>${fa?`<div class="far" role="img" aria-label="${fa[0]} of ${fa[1]}"><i style="width:${Math.min(100,fa[0]/fa[1]*100)}%"></i><b>${Math.min(fa[0],fa[1])} / ${fa[1]}</b></div>`:''}${n==='proof'&&w?`<div class="btns"><button class="b go fun" data-do="badge">${two('LOOK CLOSER','よく みる')}</button></div>`:''}${w&&p?`<div class="btns"><button class="b go" data-do="${on?'down':'up'}" data-n="${n}"${!on&&R.top.length>4?' disabled':''}>${on?two('TAKE IT DOWN','たなから おろす'):R.top.length>4?two('The shelf is full','たなが いっぱい'):two('PUT IT ON THE SHELF','たなに かざる')}</button></div>`:''}`;}
 card(h+`<div class="btns"><button class="b" data-do="shelf">${two('All trophies','トロフィー ぜんぶ')}</button>${back}</div>`);}
/* the real Hero's Proof, as big as the screen lets it be */
function badge(){if($('bdg'))return;const d=document.createElement('button');d.id='bdg';d.type='button';d.setAttribute('aria-label','The Hero’s Proof. Tap to close とじる');d.innerHTML='<img src="/sneak-peek/hero-room/badge.webp?v=1" alt="Hero’s Proof 勇者の証"><span>'+two('You are a true hero!','きみは ほんものの ヒーローだ！')+'</span>';d.onclick=()=>d.remove();document.body.append(d);d.focus({preventScroll:true});}
function trophies(){mode='shelf';to={...SHELF};const n=Object.keys(AW.m).filter(k=>AW.m[k]).length;card(`<h2>${two('Big trophies','おおきな トロフィー')}</h2><div class="gr five">${Object.keys(TRO).map(k=>`<button data-do="tro" data-n="${k}" aria-label="${TRO[k][0]}" class="${R.top.includes(k)?'on':''}">${thumb(tp(k),58,!AW.t[k])}</button>`).join('')}</div><p class="tip">${two('Medals: '+n+' of 10. Tap one on the shelf!','メダルは 10こちゅう '+n+'こ。たなの メダルを タップしよう！')}</p><div class="btns">${back}</div>`);}
function windowCard(){mode='window';to={...WIN};card(`<h2>${two('Window view','まどの けしき')}</h2><div class="gr five">${Object.entries(VIEW).map(([k,v],i)=>{const o=!v[2]||done(v[2]);return`<button data-do="view" data-n="${k}" class="vw ${R.view===k?'on':''}" aria-label="${v[0]}"${o?'':' disabled'}><i style="background-position:${i*25}% 0"></i>${o?'':'<u>🔒</u>'}</button>`;}).join('')}</div><p class="tip" id="vn">${two(VIEW[R.view][0],VIEW[R.view][1])}</p><p class="tip">${two('Finish the story of an area to open its view.','エリアの ストーリーを おわらせると ふえるよ。')}</p><div class="btns">${back}</div>`);}
const GRP=[['Beds','ベッド',i=>D[i].slot==='bed'],['Desks and tables','つくえと テーブル',i=>D[i].slot&&D[i].slot!=='bed'],['Rugs','ラグ',i=>D[i].kind==='flat'],['Small things','ちいさな もの',i=>!D[i].slot&&!/flat|wall/.test(D[i].kind)],['Wall things','かべに かざる もの',i=>D[i].kind==='wall']];
const lookPic=(k,z=72)=>`<i class="th lk" style="width:${z}px;height:${z}px;background-position:${Object.keys(LOOK).indexOf(k)*100/3}% 0"></i>`;
function shop(m){mode='shop';to={x:0,y:0,w:2048};const cell=(k,p,a,o,n)=>`<button data-do="${n}" data-n="${k}" class="${o?'got':''}"${o?' disabled':''}>${p}<b>${two(a[0],a[1])}</b><span class="pr">${o?'✓':TIX+a[2]}</span></button>`;
 card(`<div class="shh"><h2>${two('Ticket shop','チケットの おみせ')}</h2>${back}</div>${m||`<p class="tip">${two('Clothes and colors are in the mirror.','ふくと いろは かがみで かえられるよ。')}</p>`}`+GRP.map(q=>`<h3>${two(q[0],q[1])}</h3><div class="gr shop">${Object.keys(D).filter(i=>D[i].price&&q[2](i)).map(i=>cell(i,thumb(i,72),[D[i].en,D[i].jp,D[i].price],R.own.includes(i),'buy')).join('')}</div>`).join('')+`<h3>${two('Walls and floors','かべと ゆか')}</h3><div class="gr shop">${Object.keys(LOOK).filter(k=>LOOK[k][2]).map(k=>cell(k,lookPic(k),LOOK[k],R.own.includes('look:'+k),'buylook')).join('')}</div>`);tick();}
function askLook(k){const n=HPW.tickets(),p=LOOK[k][2],ok=n>=p,i=bg(k);i.decode().catch(()=>{}).then(()=>{if(mode==='shop'&&$('panel').querySelector('[data-n="'+k+'"][data-do=paylook]'))BG=i;});card(`<div class="it">${lookPic(k,96)}<div><b>${two(LOOK[k][0],LOOK[k][1])}</b><small class="pr">${TIX}${p}</small></div></div><div class="btns"><button class="b go" data-do="paylook" data-n="${k}"${ok?'':' disabled'}>${ok?two('GET IT!','こうかんする！'):two((p-n)+' more tickets','あと '+(p-n)+'まい')}</button><button class="b" data-do="nolook">${two('Not now','やめる')}</button></div>`);}
function ask(i){const n=HPW.tickets(),p=D[i].price,ok=n>=p;card(`<div class="it">${thumb(i,110)}<div><b>${two(D[i].en,D[i].jp)}</b><small class="pr">${TIX}${p}</small></div></div><div class="btns"><button class="b go" data-do="pay" data-n="${i}"${ok?'':' disabled'}>${ok?two('GET IT!','こうかんする！'):two((p-n)+' more tickets','あと '+(p-n)+'まい')}</button><button class="b" data-do="shop">${two('Not now','やめる')}</button></div>`);}
function move(fresh){mode='move';to={x:0,y:0,w:2048};cv.style.touchAction='none';const off=Object.keys(D).filter(i=>has(i)&&R.off.includes(i));card(`<h2>${two('Move things','もようがえ')}</h2><p class="tip${fresh===1?' good':''}">${fresh===1?two('It’s here! Drag it where you like.','とどいたよ！ すきな ばしょに うごかそう。'):two('Drag a thing to move it.','ものを ゆびで うごかそう。')}</p><div class="btns"><button class="b" data-do="stow"${sel&&!D[sel].keep?'':' disabled'}>${two('PUT IN THE CHEST','はこに しまう')}</button><button class="b go" data-do="home">${two('DONE','できた')}</button></div><h3>${two('In the chest','はこの なか')}</h3>${off.length?`<div class="gr five">${off.map(i=>`<button data-do="out" data-n="${i}" aria-label="${D[i].en}">${thumb(i==='cat'?'catsleep':i,56)}</button>`).join('')}</div>`:`<p class="tip">${two('Nothing now.','いまは からっぽ。')}</p>`}${R.own.some(o=>/^look:/.test(o))?`<h3>${two('Walls and floor','かべと ゆか')}</h3><div class="gr five">${Object.keys(LOOK).filter(k=>!LOOK[k][2]||R.own.includes('look:'+k)).map(k=>`<button data-do="paper" data-n="${k}" class="${R.look===k?'on':''}" aria-label="${LOOK[k][0]}">${lookPic(k,56)}</button>`).join('')}</div>`:''}<button class="lnk" data-do="reset">${two('Put everything back','さいしょの ばしょに もどす')}</button>`);}
/* mirror: the hero maker is its own page, opened over the room */
function maker(){const d=document.createElement('div');d.id='maker';d.innerHTML=`<button class="b go">← ${two('My room','へやに もどる')}</button><iframe src="${document.documentElement.dataset.maker||'/sneak-peek/my-hero/'}" title="My Hero"></iframe>`;document.body.append(d);document.body.classList.add('in');d.firstChild.onclick=()=>{d.remove();document.body.classList.remove('in');load();home();HPA.show();};}
/* ── touching the room ── */
const pt=e=>{const r=cv.getBoundingClientRect();return[cam.x+(e.clientX-r.left)/r.width*cam.w,cam.y+(e.clientY-r.top)/r.height*cam.w];};
const solid=(i,x,y,pad=0)=>{const b=box(i),q=T[pic(i)];if(x<b[0]-pad||y<b[1]-pad||x>b[0]+b[2]+pad||y>b[1]+b[3]+pad)return false;if(!hit||pad)return true;const u=Math.min(q[2]-1,Math.max(0,(x-b[0])/b[2]*q[2]|0)),v=Math.min(q[3]-1,Math.max(0,(y-b[1])/b[3]*q[3]|0));for(let a=-14;a<=14;a+=7)for(let c=-14;c<=14;c+=7){const X=Math.max(0,Math.min(q[2]-1,u+a)),Y=Math.max(0,Math.min(q[3]-1,v+c));if(hit[(q[1]+Y)*1800+q[0]+X]>60)return true;}return false;};
const rank=i=>{const[,y,on]=at(i);return D[i].kind==='flat'?y-9000:D[i].kind==='wall'?y-5000:on?(R.at[on]||D[on].at)[1]+1:y;};
const find=(x,y)=>{const L=shown().sort((a,b)=>rank(b)-rank(a));return L.find(i=>D[i].kind==='small'&&solid(i,x,y,8))||L.find(i=>solid(i,x,y));};
cv.addEventListener('pointerdown',e=>{if(mode!=='move')return;const[x,y]=pt(e),i=find(x,y);if(!i){if(sel){sel=null;move();}return;}cv.setPointerCapture(e.pointerId);const a=at(i);drag={i,dx:a[0]-x,dy:a[1]-y};sel=i;});
cv.addEventListener('pointermove',e=>{if(!drag)return;const[x,y]=pt(e);place(drag.i,x+drag.dx,y+drag.dy);});
const end=()=>{if(!drag)return;drag=null;save();move();};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
function place(i,x,y){const d=D[i],w=wide(i),h=high(i);x=Math.max(w/2-10,Math.min(2058-w/2,x));
 if(d.kind==='wall')y=Math.max(h+90,Math.min(1140,y));else if(d.kind==='air')y=Math.max(h+60,Math.min(1840,y));else if(d.kind==='flat')y=Math.max(1230+h*.7,Math.min(2030,y));
 else if(d.kind==='small'){for(const b of shown().filter(b=>D[b].top).sort((a,c)=>at(c)[1]-at(a)[1])){const t=D[b].top,[bx,by]=at(b),bw=wide(b),bh=high(b);if(x>bx+t[0]*bw&&x<bx+t[1]*bw&&y>by-t[2]*bh-46&&y<by-t[3]*bh+60){const q=R.at[b]||D[b].at;y=Math.max(by-t[2]*bh+6,Math.min(by-t[3]*bh,y));R.at[i]=[Math.round(x-q[0]+D[b].at[0]),Math.round(y-q[1]+D[b].at[1]),b];return;}}y=Math.max(1250,Math.min(2030,y));}
 else y=Math.max(1235,Math.min(2030,y));R.at[i]=[Math.round(x),Math.round(y)];}
cv.addEventListener('click',e=>{if(mode==='move')return;const[x,y]=pt(e);tap(x,y);});
function tap(x,y){if(mode==='shelf'){for(let i=0;i<10;i++){const[a,b]=SH.cols[i%5],[c,d]=SH.rows[1+(i/5|0)];if(x>a-14&&x<b+14&&y>c-10&&y<d+10)return shelfCard('m',SH.games[i]);}if(y>SH.rows[0][0]-30&&y<SH.rows[0][1]+12){const t=R.top[Math.floor((x-SH.cols[0][0])/(SH.cols[4][1]-SH.cols[0][0])*5)];return t?shelfCard('t',t):trophies();}return;}
 if(mode==='window')return;if(mode==='shop')return;
 for(const h of['girl','boy']){const p=P[h];if(Math.abs(x-p.x)<115&&y<p.y+10&&y>p.y-400&&!shown().some(i=>D[i].kind==='floor'&&at(i)[1]>p.y&&solid(i,x,y))){p.tx=null;p.d='down';p.cheer=1;return;}}
 const i=find(x,y);if(i==='mirror'){const m=at('mirror');return send(K.me(),m[0],Math.max(1400,m[1]+170),()=>{P[K.me()].d='up';setTimeout(maker,still?0:650);});}if(i==='chest')return move();if(i==='cat'){catUp=!catUp;return info(i);}if(i&&D[i].kind!=='flat')return info(i);
 if(x>SHELF.x+20&&x<1950&&y>130&&y<930)return trophies();if(x>80&&x<760&&y>160&&y<830)return windowCard();if(y>1290){send(K.me(),x,y);}}
$('panel').onclick=e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const n=b.dataset.n;({home,badge,move:()=>{sel=null;move();},shop:()=>shop(),shelf:trophies,tro:()=>shelfCard('t',n),up:()=>{R.top=[...R.top,n].slice(0,5);save();shelfCard('t',n);},down:()=>{R.top=R.top.filter(t=>t!==n);save();shelfCard('t',n);},view:()=>{R.view=n;save();windowCard();},buy:()=>ask(n),pay:()=>{if(!R.own.includes(n)&&HPW.pay(D[n].price)){R.own.push(n);front(n);save();if(D[n].kind==='flat'||D[n].slot)shop(`<p class="tip good">${two('It’s in your room!','へやに とどいたよ！')}</p>`);else{sel=n;tick();move(1);}}},buylook:()=>askLook(n),nolook:()=>{BG=bg(R.look);shop();},paper:()=>{paper(n);move();},paylook:()=>{if(!R.own.includes('look:'+n)&&HPW.pay(LOOK[n][2])){R.own.push('look:'+n);paper(n);shop(`<p class="tip good">${two('Your room has a new look!','へやが かわったよ！')}</p>`);}},out:()=>{R.off=R.off.filter(i=>i!==n);front(n);sel=n;save();move();},stow:()=>{if(sel&&!D[sel].keep){R.off.push(sel);sel=null;save();move();}},reset:()=>{R.at={};sel=null;save();move();},words:()=>{const u=document.documentElement.dataset.words;if(u)open(u,'_blank');}}[b.dataset.do]||(()=>{}))();};
/* the same things for a keyboard or a screen reader */
$('keys').innerHTML=[['mirror','Mirror: change your look かがみ'],['shelf','Shelf たな'],['window','Window まど']].map(k=>`<button data-k="${k[0]}">${k[1]}</button>`).join('');$('keys').onclick=e=>{const k=e.target.dataset.k;if(k==='mirror')maker();else if(k==='shelf')trophies();else if(k==='window')windowCard();};
K.on(()=>{if($('hero'))$('hero').textContent=K.name(K.me());});
window.HPRoom={reload(){load();BG=bg(R.look);home();HPA.show();},state:()=>({R,AW,P,cam,mode}),tap,D};
AT.onload=()=>{try{const c=document.createElement('canvas');c.width=AT.naturalWidth;c.height=AT.naturalHeight;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(AT,0,0);const d=q.getImageData(0,0,c.width,c.height).data;hit=new Uint8Array(d.length/4);for(let i=0;i<hit.length;i++)hit[i]=d[i*4+3];}catch(e){}};
A.ready(()=>{ready=true;});size();home();/* the room itself comes first; the things and the heroes step in as soon as they are here */
Promise.all([bg(R.look),VW].map(i=>i.decode().catch(()=>{}))).then(()=>{size();$('wait').remove();requestAnimationFrame(loop);HPA.show();});
})();
