/* Maze Quest: an arcade maze. Run to the gate with the right answer, eat gems, dodge the fog.
   Steering and maze shapes follow Coop Corners from IT CHICK Academy's arcade. Questions: questions.js */
(function(){
'use strict';
const{$,ruby,shuffle,store,calm}=HP,Q=HPQ,CP=ChickPix,T=20,W=13,H=15,HUD=16,VW=W*T,VH=H*T+HUD;
const ANY=Q.any;
/* ── choices on the title screen ── */
const OPT={
 hero:[['girl','Girl Hero','女(おんな)の子(こ)'],['boy','Boy Hero','男(おとこ)の子(こ)']],
 lv:[['words','Find it!','えで さがそう'],['ask','Where? Who?','どこ？ だれ？'],['talk','Good answers','正(ただ)しい へんじ・中学(ちゅうがく)'],['fun','Just for fun','もんだい なし！']],
 sp:[['easy','Easy','やさしい'],['mid','Normal','ふつう'],['hard','Hard','むずかしい']]};
const TUNE={easy:{hero:4.7,fog:[1.9],smart:.55,hearts:5,power:8},mid:{hero:5.3,fog:[3,2.7],smart:.8,hearts:4,power:6.5},hard:{hero:5.9,fog:[4.1,3.8,3.5],smart:.92,hearts:3,power:5}};
const LUM_Q={easy:9500,mid:11000,hard:12500},LUM_F={easy:4000,mid:7000,hard:10000},LUMI={get easy(){return(cfg.lv==='fun'?LUM_F:LUM_Q).easy;},get mid(){return(cfg.lv==='fun'?LUM_F:LUM_Q).mid;},get hard(){return(cfg.lv==='fun'?LUM_F:LUM_Q).hard;}};
const cfg=Object.assign({hero:'girl',lv:'words',sp:'easy'},store.get('hp-maze-cfg',{}));for(const k in OPT)if(!OPT[k].some(o=>o[0]===cfg[k]))cfg[k]=OPT[k][0][0];
const bestKey=()=>'hp-maze-hi-'+cfg.lv+'-'+cfg.sp;
/* ── worlds ── */
const WORLDS=[
 {id:'castle',en:'CASTLE TOWN',jp:'お城(しろ)の町(まち)',song:'quiz',floor:['#ecd9c0','#f7ead6','#d9c09e','#b99a78','#8f7f9c'],wall:['#8f7aa8','#a892c2','#c6b4dc','#64507e','#4a3862'],gem:['#ff6fa0','#ffd0e0','#c43a6c']},
 {id:'forest',en:'DEEP FOREST',jp:'ふかい森(もり)',song:'pop',gem:['#ffd34a','#fff3b8','#d08a1c']},
 {id:'mountain',en:'DRAGON MOUNTAIN',jp:'ドラゴンの山(やま)',song:'drive',floor:['#a8806a','#b98f77','#926c58','#74503f','#5a3a34'],wall:['#6a3f42','#83504e','#a56a5c','#48282f','#331a24'],gem:['#ff8a3a','#ffe08a','#c84a18'],lava:1},
 {id:'sky',en:'SNOWY SKY',jp:'雪(ゆき)の空(そら)',song:'keys',floor:['#dcebfa','#ffffff','#bcd4ee','#94b4d8','#7a9cc8'],wall:['#8ab4e4','#b8d8f6','#ffffff','#5c88c0','#42689c'],gem:['#5fd8f0','#e0fbff','#2690b8'],snow:1}];
const COL=['#d8467a','#2f6fd0','#2c8f52'],FOG=[['#7a4ac0','#52308c','#b48af0'],['#3f6fb8','#27487e','#8ab4ec'],['#7c7488','#565062','#b8b0c4']],SCARED=['#4a86e8','#2c5cb0','#a8d0ff'];
/* ── mazes (from Coop Corners) # wall · gem o lamp S start ── */
const MAZES=[
["#############","#A..o......B#","#.###.#.###.#","#...........#","#.#.##.##.#.#","#.#.......#.#","#.##.#.#.##.#","#....#S#....#","#.##.#.#.##.#","#.#.......#.#","#.#.##.##.#.#","#...........#","#.###.#.###.#","#C......o..D#","#############"],
["#############","#A.........B#","#.#.##.##.#.#","#o#.......#o#","#...#.#.#...#","#.#.#.#.#.#.#","#.#...#...#.#","#.###.S.###.#","#.#...#...#.#","#.#.#.#.#.#.#","#...#.#.#...#","#o#.......#o#","#.#.##.##.#.#","#C.........D#","#############"],
["#############","#A....o....B#","#.##.###.##.#","#...........#","#.#.##.##.#.#","#.#.#...#.#.#","#...#.#.#...#","###...S...###","#...#.#.#...#","#.#.#...#.#.#","#.#.##.##.#.#","#...........#","#.##.###.##.#","#C....o....D#","#############"],
["#############","#A..o......B#","#.#.#.#.#.#.#","#.#.#.#.#.#.#","#.#.......#.#","#...#####...#","#.#.......#.#","#.#.##S##.#.#","#.#.......#.#","#...#####...#","#.#.......#.#","#.#.#.#.#.#.#","#.#.#.#.#.#.#","#C......o..D#","#############"],
["#############","#A.........B#","#.##.#.#.##.#","#o...#.#...o#","##.#.....#.##","#..#.###.#..#","#.##.....##.#","#....#S#....#","#.##.....##.#","#..#.###.#..#","##.#.....#.##","#o...#.#...o#","#.##.#.#.##.#","#C.........D#","#############"]];
const EASY=["#############","#A.........B#","#.##.###.##.#","#...........#","#.#.##.##.#.#","#...#...#...#","#.#...#...#.#","#.###.S.###.#","#.#...#...#.#","#...#...#...#","#.#.##.##.#.#","#...........#","#.##.###.##.#","#C....o....D#","#############"];
const CORNERS=[[1,1],[W-2,1],[1,H-2],[W-2,H-2]].map(c=>c[1]*W+c[0]);
/* ── screen ── */
const cv=$('cv'),g=cv.getContext('2d');cv.width=VW;cv.height=VH;g.imageSmoothingEnabled=false;
const HERO={boy:HPArt.boy(),girl:HPArt.girl()},LUM=HPArt.lumi(),FOGS=FOG.map(p=>{const o={};for(const d of['up','down','left','right'])o[d]=[0,1].map(t=>HPArt.fog(...p,t,d));return o;}),BLUE=[0,1].map(t=>HPArt.fog(...SCARED,t,'down',1)),PALE=[0,1].map(t=>HPArt.fog('#e8f0ff','#b8c8e8','#ffffff',t,'down',1));
const LAMP=HPArt.sprite(['....KK....','...KggK...','..KKKKKK..','..KgGGgK..','.KKKKKKKK.','.KYWWYYYK.','.KYWYYYYK.','.KYYYYYYK.','.KGYYYYGK.','.KKGGGGKK.','.KgGGGGgK.','..KKKKKK..']);
const CHEST=HPArt.sprite(['..KKKKKKKK..','.KTTTTTTTTK.','KTTTTTTTTTTK','KTTTGGGGTTTK','KKKKGWWGKKKK','KTTKGWgGKTTK','KTTKKggKKTTK','KTTTKKKKTTTK','KttttttttttK','KKKKKKKKKKKK']);
const HEART=HPArt.sprite(['.KK.KK.','KRRKRRK','KRWRRRK','KRRRRRK','.KRRRK.','..KRK..','...K...']),HEART0=HPArt.sprite(['.KK.KK.','KuuKuuK','KuuuuuK','KuuuuuK','.KuuuK.','..KuK..','...K...']);
const gems=WORLDS.map(w=>{const p={A:w.gem[0],B:w.gem[1],C:w.gem[2]};return[HPArt.sprite(['..K..','.KBK.','KBAAK','KAACK','.KCK.','..K..'],p),HPArt.sprite(['..K..','.KBK.','KBBAK','KBAAK','.KAK.','..K..'],p)];});
const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h);};
/* paint a world once, then copy it every frame */
function paintField(rows,wd){
  const c=document.createElement('canvas');c.width=VW;c.height=H*T;const q=c.getContext('2d'),w=(x,y)=>x<0||y<0||x>=W||y>=H||rows[y][x]==='#',P=(x,y,a,b,k)=>{q.fillStyle=k;q.fillRect(x,y,a,b);},R=CP.hash;
  if(wd.id==='forest'){CP.use(q);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x*T,Y=y*T;if(w(x,y))(x*7+y*3)%5?CP.grass(X,Y,x*3+y):CP.flowers(X,Y,x*3+y);else CP.pathTile(X,Y,x+y*3,[!w(x,y-1),!w(x+1,y),!w(x,y+1),!w(x-1,y)]);}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(w(x,y)){const h=R(x*5+3,y*3);if((h<.5&&w(x,y-1))||y===0||y===H-1)CP.tree(X0(x),y*T,x+y);else CP.bush(X0(x),y*T);}return c;}
  const f=wd.floor,k=wd.wall,K='#2b1a1e';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x*T,Y=y*T;if(w(x,y))continue;P(X,Y,T,T,f[0]);
    if(wd.id==='castle')for(let j=0;j<4;j++)for(let i=0;i<3;i++){const a=X+((j%2?-3:0)+i*8),b=Y+j*5;q.save();q.beginPath();q.rect(X,Y,T,T);q.clip();P(a+1,b+1,6,3,R(a,b)<.4?f[1]:R(b,a)<.3?f[2]:f[0]);P(a+7,b,1,5,f[2]);P(a,b+4,8,1,f[2]);q.restore();}
    else for(let n=0;n<6;n++){const a=X+2+(R(X+n*7,Y)*15|0),b=Y+2+(R(Y+n*5,X)*15|0);P(a,b,n%2?2:3,1,n%3?f[1]:f[2]);if(n<2)P(a,b+1,2,1,f[2]);}
    if(w(x,y-1)){P(X,Y,T,4,f[3]);P(X,Y+4,T,1,f[2]);}if(w(x-1,y))P(X,Y,2,T,f[2]);}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!w(x,y))continue;const X=x*T,Y=y*T,u=!w(x,y-1),d=!w(x,y+1),l=!w(x-1,y),r=!w(x+1,y);
    P(X,Y,T,T,k[0]);
    for(let n=0;n<5;n++){const a=X+2+(R(X+n*11,Y+1)*15|0),b=Y+2+(R(Y+n*3,X+2)*(d?8:15)|0);P(a,b,3,1,k[1]);P(a+1,b+1,1,1,n%2?k[3]:k[1]);}
    if(d){P(X,Y+12,T,8,k[3]);P(X,Y+11,T,1,k[4]);if(wd.snow){P(X,Y+9,T,2,k[2]);for(let i=1;i<T;i+=5)P(X+i,Y+12,2,2+(R(X+i,Y)*4|0),'#e8f6ff');}else for(let j=0;j<2;j++){P(X,Y+15+j*4,T,1,k[4]);for(let i=j?5:0;i<T;i+=10)P(X+i,Y+12+j*4,1,4,k[4]);}}
    if(u){P(X,Y,T,2,k[2]);P(X,Y+2,T,1,k[1]);}if(l)P(X,Y,1,d?12:T,k[2]);if(r)P(X+T-1,Y,1,T,k[4]);
    if(wd.lava&&R(x*3,y*5)<.34){const a=X+4+(R(x,y)*6|0),b=Y+3;[[0,0],[1,1],[2,1],[3,2],[3,3],[4,4],[5,4],[6,5]].forEach((e,i)=>P(a+e[0],b+e[1],1,1,i%2?'#ffb03a':'#ff6a1e'));}
    if(wd.id==='castle'&&!d&&R(x*9,y*2)<.4){CP.use(q);CP.bush(X,Y-1);}
    if(u)P(X,Y-1,T,1,K);if(d)P(X,Y+T,T,1,K);if(l)P(X-1,Y,1,T,K);if(r)P(X+T,Y,1,T,K);}
  return c;
}
const X0=x=>x*T;
/* ── game state ── */
let G=null,paused=false,clk=0,demo={t:0};
const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},opp={left:'right',right:'left',up:'down',down:'up'};
const wall=c=>G.rows[c/W|0][c%W]==='#';
const step=(c,d)=>{const n=c+dirs[d][0]+dirs[d][1]*W;return wall(n)?-1:n;};
const nbs=c=>Object.keys(dirs).map(d=>[d,step(c,d)]).filter(a=>a[1]>=0);
function way(a,b,ban){const from={[a]:-1},q=[a];while(q.length){const c=q.shift();if(c===b){const p=[];for(let k=c;k!==a;k=from[k])p.unshift(k);return p;}for(const[,n]of nbs(c))if(!(n in from)&&(n===b||!ban||!ban.includes(n))){from[n]=c;q.push(n);}}return null;}
function begin(){
  const fun=cfg.lv==='fun';HP.ctx();document.body.classList.add('playing');$('title').hidden=true;$('res').hidden=true;$('game').hidden=false;$('pause').hidden=true;$('board').hidden=false;$('stage').append($('crt'));paused=false;
  G={fun,S:TUNE[cfg.sp],score:0,show:0,i:0,n:fun?99:8,hearts:TUNE[cfg.sp].hearts,streak:0,miss:[],done:[],pops:[],sparks:[],mode:'wait',ban:null,past:[]};
  G.qs=fun?[]:shuffle(MAZE_Q[cfg.lv]).slice(0,8);Pix.sfx.stage();world(0);fit();ask();
}
function world(k){
  const wd=G.wd=WORLDS[k%4];G.wk=k;let r;if(k===0&&cfg.sp!=='hard')r=EASY;else{const p=MAZES.map((_,i)=>i).filter(i=>i!==G.last);G.last=ANY(p);r=MAZES[G.last];}
  G.rows=r;G.field=paintField(r,wd);G.gem=new Set();G.lamps=[];r.forEach((s,y)=>{for(let x=0;x<W;x++){const c=y*W+x;if(s[x]==='.')G.gem.add(c);if(s[x]==='o')G.lamps.push({c,t:0});if(s[x]==='S')G.start=c;}});
  G.left=G.gem.size;G.hero={c:G.start,to:G.start,t:0,dir:'down',want:null,face:'down',path:[],inv:0,walk:0};
  const n=Math.min(3,G.S.fog.length+(G.fun?Math.floor(k/3):0)),ports=[7*W+1,7*W+11,1*W+6,13*W+6].filter(c=>!wall(c)&&c!==G.start);
  const pt=ports.length>=n?shuffle(ports):shuffle(ports.concat([3*W+1,3*W+11,11*W+1,11*W+11]));
  G.fogs=Array.from({length:n},(_,i)=>({k:i,c:pt[i],to:pt[i],t:0,home:pt[i],dir:'down',prev:-1,wait:.8+i*1.2,v:(G.S.fog[i]||G.S.fog[G.S.fog.length-1])*(G.fun?1+Math.min(.35,k*.05):1)}));
  G.power=0;G.chain=0;G.chest=null;G.chestAt=12+Math.random()*8;G.age=0;G.ban={en:wd.en,jp:wd.jp,t:1.9};Pix.music(wd.song);
}
function ask(){
  const fun=G.fun;G.mode='wait';G.qt=0;G.held=null;G.hero.want=null;G.hero.path=[];
  if(fun){G.gates=CORNERS.map(c=>({c,tent:1}));$('qe').textContent='Take every gem!';$('qj').innerHTML=ruby('ぜんぶの 宝石(ほうせき)を あつめよう！');$('signs').hidden=true;$('board').className='board';fit();return;}
  const q=G.q=G.qs[G.i];let pos,tries=0;const here=G.hero.to;
  do{pos=shuffle([0,1,2,3]);}while((CORNERS[pos[0]]===here||G.past.slice(-2).filter(p=>p===pos[0]).length===2||(CORNERS.includes(here)&&CORNERS[pos[3]]!==here))&&++tries<200);G.past.push(pos[0]);
  /* she steps out of the gate she just used, which is now Lumi's tent */
  const al=shuffle([0,1,2]);G.gates=[];[2,3,4].forEach((k,i)=>{const a=q[k],p=cfg.lv==='talk'?[null,a]:a.split(':');G.gates[al[i]]={c:CORNERS[pos[i]],ok:i===0,ic:p[0],t:p[1],l:'ABC'[al[i]],col:COL[al[i]]};});G.gates.push({c:CORNERS[pos[3]],tent:1});
  $('board').className='board'+(cfg.lv==='talk'?' long':'');$('qe').textContent=q[0];G.jp=cfg.sp==='easy'&&cfg.lv!=='talk';$('qj').innerHTML=G.jp?ruby(q[1]):'';$('qj').hidden=!G.jp;
  $('signs').hidden=false;$('signs').innerHTML=G.gates.slice(0,3).map((a,i)=>`<button class="sign" data-i="${i}" style="--c:${a.col}"><u>${a.l}</u><span>${HP.esc(a.t)}</span></button>`).join('');
  fit();const me=G,i=G.i;Pix.duck(true);setTimeout(()=>{if(G===me&&G.i===i){Q.tts(q[0]);setTimeout(()=>Pix.duck(false),2600);}},calm?200:G.ban?1500:350);
}
/* ── steering: a turn can be asked for early, or a little late ── */
function steer(d){
  if(!G||paused||G.mode==='end'||G.mode==='open')return;const h=G.hero;if(G.mode==='wait'){G.mode='run';Pix.sfx.tick();}
  h.path=[];h.want=d;
  if(h.t>0){if(d===opp[h.dir]){[h.c,h.to]=[h.to,h.c];h.t=1-h.t;h.dir=d;}
    else if(d!==h.dir&&h.t<.42){const n=step(h.c,d);if(n>=0){h.ox=(h.to%W-h.c%W)*h.t;h.oy=((h.to/W|0)-(h.c/W|0))*h.t;h.to=n;h.t*=.5;h.dir=d;}}}
}
function goTo(c){if(!G||wall(c)||G.mode==='end'||G.mode==='open')return;if(G.mode==='wait')G.mode='run';const h=G.hero,ban=G.gates.filter(a=>!a.tent&&!a.off&&a.c!==c).map(a=>a.c);h.want=null;h.path=way(h.to,c,ban)||[];}
function heroNext(h){
  if(h.path.length){const n=h.path.shift(),e=nbs(h.c).find(a=>a[1]===n);if(e){h.dir=e[0];h.to=n;return;}h.path=[];}
  let n=h.want?step(h.c,h.want):-1;if(n>=0){h.dir=h.want;h.to=n;return;}
  if(h.want&&h.dir){n=step(h.c,h.dir);if(n>=0){h.to=n;return;}}h.to=h.c;if(!G.held)h.want=null;
}
function fogNext(f){
  const gates=G.gates.map(a=>a.c),o=nbs(f.c).filter(a=>!gates.includes(a[1])),fw=o.filter(a=>a[1]!==f.prev),h=G.hero;let pick=null;
  const hunt=G.age%19<13&&!G.power&&h.inv<=0&&!gates.includes(h.c);
  if(hunt&&Math.random()<G.S.smart&&f.k!==2){let t=h.to;if(f.k===1)for(let i=0;i<3;i++){const n=step(t,h.dir);if(n>=0&&!gates.includes(n))t=n;}if(gates.includes(t))t=h.c;const p=way(f.c,t,gates);if(p&&p.length)pick=o.find(a=>a[1]===p[0]);}
  if(!pick&&G.power){const far=a=>Math.abs(a%W-h.to%W)+Math.abs((a/W|0)-(h.to/W|0));pick=o.slice().sort((a,b)=>far(b[1])-far(a[1]))[0];}
  pick=pick||ANY(fw.length?fw:o.length?o:[[f.dir,f.c]]);f.prev=f.c;f.to=pick[1];f.dir=pick[0];
}
const pos=o=>[(o.c%W+(o.to%W-o.c%W)*o.t)*T,((o.c/W|0)+((o.to/W|0)-(o.c/W|0))*o.t)*T];
function pts(n,c,txt){G.score+=n;if(c!=null)G.pops.push({x:c%W*T+10,y:(c/W|0)*T+HUD,t:0,s:txt||'+'+n});}
function burst(c,cols,n){if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,v=20+Math.random()*50;G.sparks.push({x:c%W*T+10,y:(c/W|0)*T+10+HUD,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,t:.5+Math.random()*.4,c:ANY(cols)});}}
function update(dt){
  clk+=dt;if(!G||paused)return;G.show+=(G.score-G.show)*Math.min(1,dt*10);if(G.ban&&(G.ban.t-=dt)<=0)G.ban=null;G.pops=G.pops.filter(p=>(p.t+=dt)<.9);G.sparks=G.sparks.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;return(p.t-=dt)>0;});
  if(G.mode!=='run'||G.freeze>0){if(G.freeze>0)G.freeze-=dt;return;}
  G.age+=dt;G.qt+=dt;const h=G.hero;if(h.inv>0)h.inv-=dt;if(G.power>0&&(G.power-=dt)<=0){G.power=0;G.chain=0;}
  h.ox=(h.ox||0)*Math.pow(.0005,dt);h.oy=(h.oy||0)*Math.pow(.0005,dt);let go=dt*G.S.hero,moved=false;
  while(go>0){if(h.to===h.c){heroNext(h);if(h.to===h.c)break;}moved=true;const r=1-h.t;if(go<r){h.t+=go;go=0;}else{go-=r;h.c=h.to;h.t=0;if(land())return;}}
  if(moved){h.walk+=dt*9;h.face=h.dir;}else h.walk=0;
  const near=h.t>.5?h.to:h.c;eat(near);if(G.mode!=='run')return;
  if(!G.chest&&G.age>G.chestAt&&!G.gem.has(G.start)&&h.to!==G.start)G.chest={c:G.start,t:9};if(G.chest&&(G.chest.t-=dt)<=0){G.chest=null;G.chestAt=G.age+18;}
  for(const l of G.lamps)if(l.t>0)l.t-=dt;
  const[hx,hy]=pos(h);for(const f of G.fogs){
    if(f.wait>0){f.wait-=dt;continue;}
    if(f.home2){f.t+=dt*9;if(f.t>=1){f.c=f.to;f.t=0;const p=way(f.c,f.home);if(p&&p.length)f.to=p[0];else{f.home2=false;f.wait=2;f.to=f.c;}}continue;}
    if(f.c===f.to)fogNext(f);f.t+=dt*f.v*(G.power?.6:1);if(f.t>=1){f.c=f.to;f.t=0;fogNext(f);}
    const[x,y]=pos(f),safe=G.gates.some(a=>a.tent&&a.c===near);
    if(Math.hypot(x-hx,y-hy)<12&&!safe){if(G.power){G.chain++;pts(200*G.chain,near);Pix.sfx.scare(G.chain);burst(near,['#fff','#a8d0ff','#4a86e8'],10);f.home2=true;f.t=0;f.to=f.c=f.t>.5?f.to:f.c;G.freeze=.12;}
      else if(h.inv<=0){ouch(near);return;}}}
}
function eat(c){
  if(G.gem.delete(c)){G.score+=10;Pix.sfx.gem();if(!G.gem.size){pts(500,c,'ALL GEMS! +500');Pix.sfx.treasure();burst(c,[G.wd.gem[0],G.wd.gem[1],'#fff'],24);if(G.fun)clearField();}}
  const l=G.lamps.find(l=>l.c===c&&l.t<=0);if(l){l.t=25;G.power=G.S.power;G.chain=0;pts(50,c);Pix.sfx.power();burst(c,['#ffe07a','#fff','#ffb03a'],16);G.fogs.forEach(f=>{if(!f.home2&&f.t<.5&&f.to!==f.c){[f.c,f.to]=[f.to,f.c];f.t=1-f.t;}});}
  if(G.chest&&G.chest.c===c){G.chest=null;G.chestAt=G.age+20;Pix.sfx.treasure();burst(c,['#ffd34a','#fff','#ff8a3a'],20);if(G.hearts<G.S.hearts){G.hearts++;pts(300,c,'+1 HEART');}else pts(500,c);}
}
function clearField(){G.mode='open';const me=G;setTimeout(()=>{if(G===me){Pix.sfx.stage();world(G.wk+1);ask();}},1100);}
function land(){
  const h=G.hero;eat(h.c);if(G.mode!=='run')return true;const a=G.gates.find(a=>!a.tent&&!a.off&&a.c===h.c);if(!a)return false;
  const b=$('signs').children[G.gates.indexOf(a)];h.path=[];h.want=null;
  if(a.ok){G.mode='open';b.classList.add('ok');a.open=1;const fast=Math.max(0,Math.round((300-G.qt*15)/10)*10);G.streak=a.bad?0:G.streak+1;pts(500+fast+(G.streak>1?G.streak*100:0),h.c);Pix.sfx.right();burst(h.c,['#ffd34a','#fff',a.col],26);G.done.push(G.q);G.cheer=clk;h.face='down';
    $('qj').hidden=false;$('qj').innerHTML=ruby(G.q[1]);const me=G;Pix.duck(true);setTimeout(()=>{if(G===me)cfg.lv==='talk'?Q.tts(a.t):Q.word(a.t);},420);
    setTimeout(()=>{if(G!==me)return;Pix.duck(false);G.i++;if(G.i>=G.n)return over(true);if(G.i%2===0){Pix.sfx.stage();world(G.i/2);}ask();},2300);return true;}
  a.off=1;b.classList.add('no');G.streak=0;if(!G.miss.includes(G.q))G.miss.push(G.q);Pix.sfx.wrong();G.shake=clk;hurt(h.c,'NOT THIS GATE!');$('qj').hidden=false;$('qj').innerHTML=ruby(G.q[1]);return true;
}
function hurt(c,txt){G.hearts--;G.pops.push({x:VW/2,y:VH/2,t:-.5,s:txt,big:1});const h=G.hero;h.inv=2.2;G.power=0;if(G.hearts<=0){G.mode='end';const me=G;Pix.stopMusic();setTimeout(()=>{if(G===me){Pix.sfx.over();}},500);setTimeout(()=>{if(G===me)over(false);},1700);return true;}G.freeze=.6;return false;}
function ouch(c){Pix.sfx.ouch();G.shake=clk;const h=G.hero;burst(c,['#b48af0','#7a4ac0','#fff'],14);if(hurt(c,'OUCH!'))return;h.c=h.to=G.start;h.t=0;h.path=[];h.want=null;h.ox=h.oy=0;h.face='down';G.fogs.forEach((f,i)=>{f.c=f.to=f.home;f.t=0;f.home2=false;f.wait=1+i*.8;});}
/* ── drawing ── */
const text=(s,x,y,c,o)=>Pix.text(g,s,x,y,c,o);
function gate(a){
  const cx=a.c%W*T,cy=(a.c/W|0)*T+HUD,l=cx<VW/2,t=cy<VH/2,x=l?0:cx,y=t?HUD:cy;  /* a 40 × 40 building over the corner */
  const f=(x1,y1,w,h,c)=>px(x+x1,y+y1,w,h,c),K='#2b1a1e';
  if(a.tent){f(2,34,36,6,'rgba(43,26,30,.25)');for(let j=0;j<30;j++){const w=6+j*1.05|0;f(20-w-1,6+j,w*2+2,1,K);if(j){f(20-w,6+j,w*2,1,j%8<4?'#8f5fd0':'#6b3aa8');}}f(12,36,16,1,K);for(let j=0;j<18;j++){const w=2+j*.45|0;f(20-w,18+j,w*2,1,'#ffe07a');}f(19,0,2,8,K);f(21,1,8,5,'#ffd34a');f(21,1,8,1,K);f(21,6,8,1,K);f(29,1,1,6,K);g.drawImage(LUM,0,0,22,LUM.height,x+9,y+12,22,LUM.height);return;}
  const on=a.open,c=a.off?'#6f6878':a.col;f(1,37,38,3,'rgba(43,26,30,.25)');
  f(2,7,36,31,K);f(3,8,34,29,a.off?'#8a8494':'#d9cfe4');for(let j=0;j<5;j++)for(let i=0;i<4;i++)f(3+((j%2?4:0)+i*9)%33,8+j*6,1,6,'#a89bbc');for(let j=1;j<5;j++)f(3,8+j*6,34,1,'#a89bbc');
  for(let i=0;i<4;i++){f(1+i*10,2,8,7,K);f(2+i*10,3,6,6,a.off?'#8a8494':'#efe6f6');}
  f(9,13,22,25,K);f(10,14,20,24,on?'#fff3b0':c);if(!on){f(10,14,20,1,'rgba(255,255,255,.4)');f(19,29,2,9,K);f(16,32,2,2,'#ffd34a');f(22,32,2,2,'#ffd34a');}
  if(a.off){text('✗',x+20,y+18,'#fffcf0',{align:'center',scale:2,shadow:K});return;}
  if(a.ic){f(5,8,30,30,K);f(6,9,28,28,on?'#fff3b0':'#fffcf0');f(6,9,28,1,c);f(6,36,28,1,c);f(6,9,1,28,c);f(33,9,1,28,c);g.drawImage(Pix.icon(a.ic,24),x+8,y+11);const bx=l?0:27,by=t?0:28;f(bx,by,13,12,K);f(bx+1,by+1,11,10,c);text(a.l,x+bx+7,y+by+3,'#fffcf0',{align:'center'});}
  else if(!on){f(11,12,18,18,K);f(12,13,16,16,'#fffcf0');text(a.l,x+20.5,y+14,a.col,{align:'center',scale:2});}
}
function draw(){
  g.save();px(0,0,VW,VH,'#1c1636');
  if(!G){drawDemo();g.restore();return;}
  const sh=!calm&&clk-(G.shake||-9)<.3?Math.round(Math.sin(clk*70)*3):0;g.translate(sh,0);
  g.drawImage(G.field,0,HUD);const tw=(clk*3|0);
  for(const c of G.gem){const x=c%W,y=c/W|0;g.drawImage(gems[G.wk%4][(tw+x+y)%7===0?1:0],x*T+8,y*T+7+HUD);}
  for(const l of G.lamps)if(l.t<=0){const x=l.c%W*T,y=(l.c/W|0)*T+HUD;g.globalAlpha=.28+.14*Math.sin(clk*6);g.fillStyle='#ffe07a';g.beginPath();g.arc(x+10,y+10,12,0,7);g.fill();g.globalAlpha=1;g.drawImage(LAMP,x+5,y+3+Math.round(Math.sin(clk*4)));}
  if(G.chest&&(G.chest.t>2.5||clk*8%2<1))g.drawImage(CHEST,G.chest.c%W*T+4,(G.chest.c/W|0)*T+5+HUD-Math.abs(Math.round(Math.sin(clk*5)*2)));
  G.gates.forEach(gate);
  const h=G.hero,A=[];A.push({y:pos(h)[1],d(){const[x,y]=pos(h),s=HERO[cfg.hero],ch=G.mode==='open';const fr=ch?0:h.walk?(h.walk|0)%4:0,hop=ch&&!calm?Math.abs(Math.sin((clk-G.cheer)*9))*7|0:0,X=Math.round(x+1+(h.ox||0)*T),Y=Math.round(y-5+HUD+(h.oy||0)*T);
    if(h.inv>0&&clk*12%2<1)return;px(X+3,Y+20,12,3,'rgba(43,26,30,.28)');if(G.power){g.globalAlpha=.35;g.fillStyle='#ffe07a';g.beginPath();g.arc(X+9,Y+11,15+Math.sin(clk*10),0,7);g.fill();g.globalAlpha=1;}g.drawImage(s[ch?'down':h.face][fr],X,Y-hop-(fr%2?1:0));}});
  G.fogs.forEach(f=>A.push({y:pos(f)[1],d(){const[x,y]=pos(f),b=calm?0:Math.round(Math.sin(clk*5+f.k*2)),t=(clk*5|0)%2,Y=y-2+HUD+b;if(f.home2){px(x+5,Y+7,4,5,'#fffcf0');px(x+11,Y+7,4,5,'#fffcf0');px(x+7,Y+9,2,2,'#2b1a1e');px(x+13,Y+9,2,2,'#2b1a1e');return;}
    px(x+4,y+17+HUD,12,2,'rgba(43,26,30,.28)');const s=G.power?(G.power<2&&clk*6%2<1?PALE:BLUE)[t]:FOGS[f.k][f.dir][t];g.globalAlpha=f.wait>0?.55:1;g.drawImage(s,Math.round(x),Math.round(Y));g.globalAlpha=1;}}));
  A.sort((a,b)=>a.y-b.y).forEach(a=>a.d());
  for(const p of G.sparks)px(p.x,p.y,2,2,p.c);
  for(const p of G.pops)if(p.t<.9)p.big?text(p.s,VW/2,VH/2-6,'#ffd34a',{align:'center',scale:2,shadow:'#2b1a1e'}):text(p.s,Math.max(30,Math.min(VW-30,p.x)),p.y-Math.max(0,p.t)*14,'#fffcf0',{align:'center',shadow:'#2b1a1e'});
  g.translate(-sh,0);hud();
  if(G.mode==='wait'){if(G.ban){band(54);text(G.ban.en,VW/2,VH/2-14,'#ffd34a',{align:'center',scale:2,shadow:'#2b1a1e'});text(G.fun?'FIELD '+(G.wk+1):'QUESTION '+(G.i+1),VW/2,VH/2+10,'#fffcf0',{align:'center'});}
    else{band(34);if(calm||clk*2.4%2<1.5)text('MOVE TO START!',VW/2,VH/2-3,'#ffd34a',{align:'center',scale:1.5|0||1,shadow:'#2b1a1e'});}}
  g.restore();
}
const band=h=>{px(0,VH/2-h/2,VW,h,'rgba(28,22,54,.86)');px(0,VH/2-h/2,VW,2,'#ffd34a');px(0,VH/2+h/2-2,VW,2,'#ffd34a');};
function hud(){px(0,0,VW,HUD,'#1c1636');text(Pix.pad6(G.show),5,5,'#ffd34a');text(G.fun?'FIELD '+(G.wk+1):(Math.min(G.i+1,G.n))+'/'+G.n,VW/2,5,'#fffcf0',{align:'center'});if(G.streak>1)text('×'+G.streak,VW/2+22,5,'#ff8a3a');for(let i=0;i<G.S.hearts;i++)g.drawImage(i<G.hearts?HEART:HEART0,VW-9-(G.S.hearts-1-i)*9,5);
  if(G.power){px(0,HUD-2,VW*G.power/G.S.power,2,'#ffe07a');}}
/* the title: a little chase that never ends */
let demoField=null;
function drawDemo(){
  demoField=demoField||paintField(['#############','#############','#############','#############','#############','#############','#############','#...........#','#############','#############','#############','#############','#############','#############','#############'].map((r,y)=>y===7?'.............':r),WORLDS[1]);
  g.drawImage(demoField,0,3*T,VW,9*T,0,0,VW,VW>0?9*T:0);const y=4*T;
  const w1=text;px(0,0,VW,74,'rgba(28,22,54,.62)');text('MAZE',VW/2,12,'#fffcf0',{align:'center',scale:4,shadow:'#2b1a1e'});text('QUEST',VW/2,45,'#ffd34a',{align:'center',scale:3,shadow:'#2b1a1e'});
  const p=(clk*58)%(VW*2+220),fwd=p<VW+110,x=fwd?p-60:VW+50-(p-VW-110),fr=(clk*9|0)%4;
  if(fwd)for(let i=0;i<13;i++)if(i*T+8>x+14)g.drawImage(gems[1][0],i*T+8,y+7);
  if(fwd&&x<VW-26)g.drawImage(LAMP,VW-16,y+4);
  g.drawImage(HERO[cfg.hero][fwd?'right':'left'][fr],x|0,y-5-(fr%2));
  for(let i=0;i<3;i++){const fx=fwd?x-30-i*24:x-34-i*24,t=(clk*5|0)%2;g.drawImage(fwd?FOGS[i].right[t]:BLUE[t],fx|0,y-3+Math.round(Math.sin(clk*5+i)));}
  px(0,y+27,VW,34,'rgba(28,22,54,.72)');text('Run to the right answer!',VW/2,y+34,'#fffcf0',{align:'center',shadow:'#2b1a1e'});text("Don't let the fog catch you!",VW/2,y+48,'#fffcf0',{align:'center',shadow:'#2b1a1e'});
}
/* ── fitting the screen ── */
function fit(){
  const c=$('crt'),host=G?$('stage'):$('tstage'),r=host.getBoundingClientRect(),h=G?VH:9*T;if(cv.height!==h){cv.height=h;g.imageSmoothingEnabled=false;}
  const s=Math.max(.6,Math.min((r.width-10)/VW,(r.height-10)/h));cv.style.width=Math.floor(VW*s)+'px';cv.style.height=Math.floor(h*s)+'px';
}
addEventListener('resize',()=>{fit();setTimeout(fit,250);});
let last=0;function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(document.hidden)return;update(dt);if($('res').hidden)draw();}
/* ── end of a game ── */
function over(won){
  G.mode='end';Pix.stopMusic();if(won){G.score+=G.hearts*200;Pix.sfx.win();}const sc=Math.round(G.score),hi=store.get(bestKey(),0),nb=sc>hi;if(nb)store.set(bestKey(),sc);const beat=sc>LUMI[cfg.sp];
  document.body.classList.remove('playing');$('game').hidden=true;const R=$('res');R.hidden=false;const L=(G.miss.length?G.miss:G.done).slice(0,8),A=q=>cfg.lv==='talk'?q[2]:q[2].split(':')[1];
  R.innerHTML=`<canvas id="rc" width="70" height="34" style="width:210px;height:102px"></canvas><h2>${won?'YOU MADE IT!':'GAME OVER'}</h2><span class="jp">${ruby(won?'ぜんぶの 門(もん)を とおったよ！':G.fun?'よく がんばったね！':'おしい！ もういちど いってみよう！')}</span><div class="big">${sc.toLocaleString()}</div>${nb?'<div class="nb">NEW BEST! さいこうきろく！</div>':`<span class="jp">Best さいこう ${hi.toLocaleString()}</span>`}${won?`<span class="jp">Hearts ❤️ × ${G.hearts} = +${G.hearts*200}</span>`:''}<b>${beat?"You beat Lumi's score!":"Lumi's score: "+LUMI[cfg.sp].toLocaleString()}</b>
   <div class="row"><button class="go" id="again">AGAIN<span class="jp">もういちど</span></button><button class="go b" id="menu">MENU<span class="jp">メニュー</span></button></div>${L.length?`<b>${G.miss.length?'Look at these again':'Your answers'}<span class="jp">${ruby('タップで 音(おと)')}</span></b><div class="rl">${L.map((q,i)=>`<button data-i="${i}"><span>${HP.esc(q[0])} <em>${HP.esc(A(q))}</em></span>🔊</button>`).join('')}</div>`:''}`;
  const x=$('rc').getContext('2d');x.drawImage(HERO[cfg.hero].down[0],16,10);x.drawImage(LUM,38,4);
  R.onclick=e=>{const b=e.target.closest('.rl button');if(b){const q=L[+b.dataset.i];Q.tts(q[0]+' '+A(q));}};$('again').onclick=()=>{Pix.sfx.tap();begin();};$('menu').onclick=()=>{Pix.sfx.tap();menu();};R.scrollTop=0;
}
function menu(){G=null;paused=false;Q.hush();Pix.stopMusic();document.body.classList.remove('playing');$('game').hidden=true;$('res').hidden=true;$('title').hidden=false;$('tstage').append($('crt'));opts();fit();}
function opts(){
  for(const k in OPT){const o=OPT[k].find(o=>o[0]===cfg[k]);$('s-'+k).innerHTML=o[1]+'<span class="jp">'+ruby(o[2])+'</span>';}
  $('hi').textContent=store.get(bestKey(),0).toLocaleString();$('lu').textContent=LUMI[cfg.sp].toLocaleString();store.set('hp-maze-cfg',cfg);
}
document.querySelectorAll('.sel button').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.k,L=OPT[k],i=L.findIndex(o=>o[0]===cfg[k]);cfg[k]=L[(i+(+b.dataset.d)+L.length)%L.length][0];Pix.sfx.tap();opts();});
$('go').onclick=begin;$('quit').onclick=()=>setPause(true);
function setPause(on){if(!G||G.mode==='end')return;paused=on;$('pause').hidden=!on;if(on){Q.hush();Pix.duck(true);$('resume').focus();}else Pix.duck(false);}
$('resume').onclick=()=>setPause(false);$('leave').onclick=menu;document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true);});
/* music and sound buttons (title and game) */
function snds(){document.querySelectorAll('[data-snd]').forEach(b=>{b.classList.toggle('off',!HP.snd[b.dataset.snd]);b.setAttribute('aria-pressed',HP.snd[b.dataset.snd]);});}
document.querySelectorAll('[data-snd]').forEach(b=>b.onclick=()=>{const k=b.dataset.snd;HP.snd[k]=!HP.snd[k];if(k==='sfx')HP.snd.voice=HP.snd.sfx;store.set('hp-kit-sound',HP.snd);snds();Pix.refresh();Pix.sfx.tap();});snds();
$('ask').onclick=()=>{if(!G||paused)return;if(!G.fun){Q.tts(G.q[0]);$('qj').hidden=false;$('qj').innerHTML=ruby(G.q[1]);fit();}};
$('signs').onclick=e=>{const b=e.target.closest('.sign');if(b&&G){const t=G.gates[+b.dataset.i].t;cfg.lv==='talk'?Q.tts(t):Q.word(t);}};
/* keys · thumb pad (slide between arrows) · swipe on the maze · tap a place */
const KEY={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'};
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p')return setPause(!paused);const d=KEY[e.key];if(!d||!G||paused)return;e.preventDefault();if(!e.repeat){G.held=d;steer(d);}});addEventListener('keyup',e=>{if(G&&KEY[e.key]===G.held)G.held=null;});
const pad=$('pad');let pd=null;function padAt(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.hypot(x,y)<12)return;const d=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');if(d!==pd){pd=d;if(G)G.held=d;steer(d);pad.querySelectorAll('i').forEach(i=>i.classList.toggle('on',i.className.startsWith(d)));}}
const padUp=()=>{pd=null;if(G)G.held=null;pad.querySelectorAll('i').forEach(i=>i.classList.remove('on'));};
pad.addEventListener('pointerdown',e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId);}catch(_){}padAt(e);});pad.addEventListener('pointermove',e=>{if(e.buttons)padAt(e);});pad.addEventListener('pointerup',padUp);pad.addEventListener('pointercancel',padUp);
const st=$('stage');let s0=null;st.addEventListener('pointerdown',e=>{s0={x:e.clientX,y:e.clientY};try{st.setPointerCapture(e.pointerId);}catch(_){}});
st.addEventListener('pointermove',e=>{if(!s0||!e.buttons)return;const x=e.clientX-s0.x,y=e.clientY-s0.y;if(Math.max(Math.abs(x),Math.abs(y))<16)return;const d=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');if(G&&d!==s0.d)steer(d);s0={x:e.clientX,y:e.clientY,d,m:1};});
st.addEventListener('pointerup',e=>{if(s0&&!s0.m&&G&&!paused){const r=cv.getBoundingClientRect(),k=VW/r.width,x=(e.clientX-r.left)*k/T|0,y=((e.clientY-r.top)*k-HUD)/T|0;if(x>=0&&y>=0&&x<W&&y<H){let c=y*W+x;const near=CORNERS.find(q=>Math.abs(q%W-x)<2&&Math.abs((q/W|0)-y)<2);if(near)c=near;goTo(c);}}s0=null;});
document.addEventListener('contextmenu',e=>{if(document.body.classList.contains('playing'))e.preventDefault();});
{const x=$('lum').getContext('2d');x.drawImage(LUM,0,0);}
menu();requestAnimationFrame(frame);
if(/[?&]debug/.test(location.search))window.__maze={g:()=>G,cfg,goTo,world:k=>{world(k);ask();},step,way};
})();
