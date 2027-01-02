/* Maze Quest: listen, then run to the right answer. Every field is grown fresh: little islands of trees, houses and rocks, never a dead end. */
(function(){
'use strict';
const{$,ruby,shuffle,store,calm}=HP,Q=HPQ,ANY=Q.any,T=24,TOP=0,CX=9,CB=8,K='#40242a';
const OPT={
 hero:[['girl','Girl','女(おんな)の子(こ)'],['boy','Boy','男(おとこ)の子(こ)']],
 lv:[['words','Words','ことば'],['listen','Listen!','みじかい文(ぶん)を 聞(き)こう'],['which','Which one?','どれ？'],['where','Where? Who?','どこ？ だれ？'],['talk','Good answers','正(ただ)しい へんじ'],['gap','Fill the gap','ぴったりの ことば'],['fun','Maze Tag','めいろ おにごっこ']],
 n:[['4','4 questions','4もん ・ みじかい'],['8','8 questions','8もん ・ たっぷり']],
 /* two choices: q = how hard the questions are, sp = the maze (size, guardians, hearts) */
 q:[['easy','Easy','かんたん'],['mid','Normal','ふつう'],['hard','Hard','むずかしい'],['oni','Extreme','鬼(おに)']],
 sp:[['easy','Small','小(ちい)さい'],['mid','Medium','ふつう'],['hard','Big','大(おお)きい'],['oni','Huge','でっかい']]};
/* Small has to be the kindest and Huge the hardest: a tight maze needs fewer guardians than a wide one. How many fogs (n) in each of the four worlds. SIZE below: the maze in rooms [across, down] */
const TUNE={easy:{hero:4.9,fog:1.2,smart:.3,hearts:5,power:9,n:[1,1,1,2]},mid:{hero:5.7,fog:2.1,smart:.6,hearts:4,power:7,n:[1,2,2,2]},hard:{hero:6.7,fog:3.4,smart:.88,hearts:3,power:5.5,n:[2,2,3,3],up:.09},oni:{hero:7.8,fog:4.6,smart:.97,hearts:3,power:4.5,n:[4,5,5,6],up:.1}};
/* Hard and Oni: the guardians get faster in every new world (up), but never as fast as the Hero */
const pace=()=>1+Math.min(.45,G.wk*(G.S.up||0));
/* the maze is always square: this many rooms across and down, the same in every world and every mode. More rooms = smaller paths */
const SIZE={easy:5,mid:6,hard:7,oni:9};
const short=()=>cfg.n==='4'&&cfg.lv!=='fun';
const GOAL=()=>(cfg.lv==='fun'?{easy:2500,mid:4500,hard:7000,oni:10000}:{easy:7000,mid:8000,hard:9000,oni:10000})[cfg.sp]*(short()?.55:1);
const cfg=HP.cfg('hp-maze-cfg',{hero:'girl',lv:'words',sp:'mid',q:'mid',n:'4'},{sp:'mid',q:'mid',n:'4'});cfg.hero=store.get('hp-hero',cfg.hero);/* the same Hero in every game */for(const k in OPT)if(!OPT[k].some(o=>o[0]===cfg[k]))cfg[k]=OPT[k][0][0];
const bestKey=()=>'hp-maze2-hi-'+cfg.lv+'-'+cfg.sp+(short()?'-4':'')+(cfg.lv==='fun'||cfg.q===cfg.sp?'':'-q'+cfg.q),PICS=()=>cfg.lv==='words'||cfg.lv==='listen',/* on Easy every picture has its name */NAMES=()=>PICS()&&cfg.q==='easy',
/* Hard and Extreme: listen only, nothing written (unless Lumi's voice is turned off) */EARS=()=>HP.snd.voice&&(cfg.lv==='talk'?cfg.q==='oni':cfg.lv!=='gap'&&(cfg.q==='hard'||cfg.q==='oni')),SHOWN=q=>EARS()?'Listen!':q.en;
const WORLDS=[
 {id:'castle',song:'skip',path:['#ead7bb','#f4e8d2','#dcc6a4','#b79c7a'],land:['#7fb45c','#93c76c','#679c4b','#44703a'],en:'CASTLE TOWN',jp:'お城(しろ)の町(まち)',floor:['#efdcc3','#faeedb','#dcc4a2','#bfa181'],wall:['#9a86b4','#b19fca','#d2c4e4','#6f5a8c','#533f70'],gem:['#ffd02a','#fff6c0','#c98a08']},
 {id:'forest',song:'lantern',path:['#dcc592','#e8d6a8','#ccb27c','#a98d58'],land:['#4f9150','#62a65c','#3f7a45','#28533a'],en:'DEEP FOREST',jp:'ふかい 森(もり)',floor:['#e9d8ac','#f6eac8','#d6c08c','#b09a66'],wall:['#5c9f55','#77b968','#a8dc88','#3f7a45','#2f5f3a'],gem:['#2fd45e','#c9ffd6','#0f8a38']},
 {id:'mountain',song:'chase',path:['#cfa585','#dcb698','#bd9070','#8f6549'],land:['#86594c','#966858','#70473f','#472a2c'],en:'DRAGON MOUNTAIN',jp:'ドラゴンの 山(やま)',floor:['#b58c74','#c69e86','#9e765f','#7d5845'],wall:['#74484a','#8d5856','#b27866','#502f36','#3a2028'],gem:['#ff3d3d','#ffc4bc','#b01226']},
 {id:'sky',song:'dash',path:['#c6dcf4','#d6e7f9','#b2cdec','#8dafd9'],land:['#f1f8ff','#ffffff','#dcebfb','#7f9fcf'],en:'SNOWY SKY',jp:'雪(ゆき)の 空(そら)',floor:['#e2effc','#ffffff','#c4daf2','#9cbbe0'],wall:['#90b8e8','#bddaf8','#ffffff','#6690cc','#4a72ac'],gem:['#2f8dff','#cfe8ff','#124fb4']},
 /* Maze Tag: the forest of Larimarly's picture books, at night */
 {id:'candy',song:'skip',path:['#b99c8c','#c8ad9b','#a58878','#6b5468'],land:['#2f5f5c','#397069','#26504f','#142f3c'],en:'CANDY FOREST',jp:'キャンディーの 森(もり)',floor:['#d2b8a6','#e6d0be','#b89a88','#8a6c78'],wall:['#3a6f6a','#4f8a80','#79b3a0','#26504f','#1b3a40'],gem:['#ff6fb4','#ffe0f0','#c42a78']}];
const TAG=4,wi=k=>G&&G.fun?TAG:k%4;/* which of the worlds */
const COL=['#d8467a','#2f6fd0','#2c8f52','#b8640f'],DR=['up','down','left','right'];
/* ── pictures ── */
const cv=$('cv'),g=cv.getContext('2d'),A=HPArt,pv=A.pen,GOBLIN=4,FOG=9;
/* one canvas pixel = 1/3 of a game pixel, so the characters stay sharp */
let SS=3,now_=[0,0];/* SS: canvas pixels for one game pixel, as many as this screen can show */
const sizeTo=(w,h)=>{now_=[w,h];cv.width=w*SS;cv.height=h*SS;};
const LAMP=(()=>{const p=pv(14,17);p.rect(5,1,4,1,'#c98a2c').rect(3,3,8,2,'#d9962c').ell(6.5,9,4.5,4.6,'#ffe88a').ell(5.5,8,2,2.4,'#fffbe0').rect(3,13,8,2,'#d9962c').rect(6,2,2,1,'#c98a2c');return p.out();})();
const CHEST=(()=>{const p=pv(20,17);p.rect(2,3,16,12,'#9a5f34').ell(9.5,5,8,3.4,'#b87642').rect(2,8,16,2,'#ffd257').rect(4,3,2,12,'#ffd257').rect(14,3,2,12,'#ffd257').rect(8,7,4,5,'#fff0b0').rect(9,9,2,2,K);return p.out();})();
/* shards: a dark outline with a white rim round it, so they stand out on any ground or scenery */
const GEM=WORLDS.map(w=>[0,1].map(t=>{const p=pv(13,15);p.poly([[6,2],[10,7],[6,12],[2,7]],w.gem[0]).poly([[6,2],[6,7],[2,7]],w.gem[1]).poly([[6,12],[6,8],[10,8]],w.gem[2]).line(7,8,9,8,w.gem[2]);if(t)p.rect(4,4,2,2,'#fff').set(8,4,'#fff');const a=p.out(),c=document.createElement('canvas');c.width=13;c.height=15;const x=c.getContext('2d');for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])x.drawImage(a,i,j);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,13,15);x.globalCompositeOperation='source-over';x.drawImage(a,0,0);return c;}));
const R=(a,b)=>{let h=(a*73856093)^(b*19349663);h=Math.imul(h^(h>>>13),1540483477);return((h^(h>>>15))>>>0)/4294967296;};
const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
/* ── a field: an open place with islands to run around. No straight walls, no dead ends ── */
let W=9,H=9;
const SHAPES=['###/###/###','###/###','##/##/##','##/##','###/##.','.##/###','##/.#/.#','#../###','###/.#.','#/#/#','###','#/#','##'].map(s=>s.split('/').flatMap((r,y)=>[...r].map((c,x)=>c==='#'?[x,y]:0).filter(Boolean)));
function make(cw,ch){
  W=cw*2+1;H=ch*2+1;let rows,ok=false,n=0;const rnd=k=>Math.random()*k|0,at=(x,y)=>rows[y][x]==='#';
  const gapc=(x,y)=>Math.min(x-1,W-2-x)+Math.min(y-1,H-2-y);while(!ok&&n++<400){
    rows=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x&&y&&x<W-1&&y<H-1?'.':'#'));
    /* the edge bulges in here and there */
    for(let s=0;s<4;s++){const L=s<2?W:H;if(L<11||Math.random()<.35)continue;const len=1+rnd(Math.min(3,L-9)),p=4+rnd(L-7-len);for(let i=0;i<len;i++){if(s===0)rows[1][p+i]='#';if(s===1)rows[H-2][p+i]='#';if(s===2)rows[p+i][1]='#';if(s===3)rows[p+i][W-2]='#';}}
    const fits=(S,x,y)=>S.every(([a,b])=>{const X=x+a,Y=y+b;if(X<2||Y<2||X>W-3||Y>H-3)return false;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const U=X+i,V=Y+j;if(U>0&&V>0&&U<W-1&&V<H-1&&at(U,V))return false;}return true;}),put=(S,x,y)=>S.forEach(([a,b])=>rows[y+b][x+a]='#');
    let big=0;for(let i=0;i<90;i++){const k=rnd(i<30?6:SHAPES.length),S=SHAPES[k],x=2+rnd(W-4),y=2+rnd(H-4);if(k<3&&big>=(W*H>120?2:1))continue;if(fits(S,x,y)){put(S,x,y);if(k<3)big++;}}
    for(const S of[SHAPES[11],SHAPES[12],[[0,0]]])for(const i of shuffle([...Array(W*H).keys()]))if(fits(S,i%W,i/W|0))put(S,i%W,i/W|0);
    /* every path is one step wide: grow the islands wherever two paths lie side by side */
    const op=(x,y)=>!at(x,y),cnr=(x,y)=>(x===1||x===W-2)&&(y===1||y===H-2),ways=(x,y)=>op(x-1,y)+op(x+1,y)+op(x,y-1)+op(x,y+1),wide=()=>{const L=[];for(let y=1;y<H-2;y++)for(let x=1;x<W-2;x++)if(op(x,y)&&op(x+1,y)&&op(x,y+1)&&op(x+1,y+1))L.push([x,y]);return L;};
    const pinch=(x,y)=>{for(const[i,j]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const a=op(x+i,y+j),b=op(x+i+1,y+j),c=op(x+i,y+j+1),d=op(x+i+1,y+j+1);if(a===d&&b===c&&a!==b)return true;}return false;};
    /* joined up even without the four corners */
    const whole=()=>{let f=-1,n=0;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(op(x,y)&&!cnr(x,y)){n++;f=y*W+x;}const seen=new Set([f]),q=[f];while(q.length){const c=q.pop();for(const d of[1,-1,W,-W]){const k=c+d,X=k%W,Y=k/W|0;if(!seen.has(k)&&op(X,Y)&&!cnr(X,Y)){seen.add(k);q.push(k);}}}return seen.size===n;};
    let stuck=false;for(let L=wide();L.length&&!stuck;L=wide()){stuck=true;for(const[x,y]of shuffle(L)){for(const[a,b]of shuffle([[0,0],[1,0],[0,1],[1,1]])){const X=x+a,Y=y+b;if(cnr(X,Y)||gapc(X,Y)<2)continue;rows[Y][X]='#';const ok2=!pinch(X,Y)&&[[1,0],[-1,0],[0,1],[0,-1]].every(([i,j])=>!op(X+i,Y+j)||ways(X+i,Y+j)>1)&&whole();if(ok2){stuck=false;break;}rows[Y][X]='.';}if(!stuck)break;}}
    if(stuck||!whole())continue;
    /* everything joined up, and always two ways out */
    let first=-1,cnt=0;ok=true;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!at(x,y)){cnt++;if(first<0)first=y*W+x;if(!at(x-1,y)+!at(x+1,y)+!at(x,y-1)+!at(x,y+1)<2)ok=false;}
    if(ok){const seen=new Set([first]),q=[first];while(q.length){const c=q.pop();for(const d of[1,-1,W,-W])if(!seen.has(c+d)&&!at((c+d)%W,(c+d)/W|0)){seen.add(c+d);q.push(c+d);}}ok=seen.size===cnt;}
  }return rows;
}
/* smooth random hills, 0 to 1 */
const hills=(x,y,s)=>{x/=s;y/=s;const a=x|0,b=y|0,u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return(R(a,b)*(1-p)+R(a+1,b)*p)*(1-q)+(R(a,b+1)*(1-p)+R(a+1,b+1)*p)*q;};
/* the ground: soft round paths through grass, rock or snow */
const GP=36;
function paintField(rows,wd){
  const w=W*GP,h=H*GP,c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),I=q.createImageData(w,h),D=I.data,hex=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),pa=wd.path.map(hex),la=wd.land.map(hex);
  let m=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)m[y*w+x]=rows[y/GP|0][x/GP|0]==='#'?0:1;
  const blur=(s,r)=>{const o=new Float32Array(w*h),t=new Float32Array(w*h),n=2*r+1,cl=(v,a)=>v<0?0:v>a?a:v;for(let y=0;y<h;y++){let a=0;for(let i=-r;i<=r;i++)a+=s[y*w+cl(i,w-1)];for(let x=0;x<w;x++){t[y*w+x]=a/n;a+=s[y*w+cl(x+r+1,w-1)]-s[y*w+cl(x-r,w-1)];}}for(let x=0;x<w;x++){let a=0;for(let i=-r;i<=r;i++)a+=t[cl(i,h-1)*w+x];for(let y=0;y<h;y++){o[y*w+x]=a/n;a+=t[cl(y+r+1,h-1)*w+x]-t[cl(y-r,h-1)*w+x];}}return o;};
  m=blur(blur(m,9),7);const on=(x,y)=>y>=0&&y<h&&m[y*w+x]+(hills(x+50,y+90,13)-.5)*.2>.66;
  const P=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)P[y*w+x]=on(x,y)?1:0;
  const p=(x,y)=>x>=0&&y>=0&&x<w&&y<h?P[y*w+x]:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k;const hi=hills(x,y+400,26),sp=R(x,y);
    if(p(x,y)){
      if(wd.id==='castle'){const gx=x/11|0,gy=y/9|0;let a=9e9,b=9e9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=(gx+i+.25+R(gx+i+9,gy+j+3)*.5+((gy+j)&1?.4:0))*11,cy=(gy+j+.25+R(gy+j+5,gx+i+31)*.5)*9,d=Math.hypot(x-cx,(y-cy)*1.15);if(d<a){b=a;a=d;id=R(gx+i,gy+j+77);}else if(d<b)b=d;}k=b-a<1.5?pa[2]:id<.3?pa[1]:pa[0];if(b-a>=1.5&&b-a<2.6&&sp<.5)k=pa[1];}
      else{k=hi>.62?pa[1]:hi<.3?pa[2]:pa[0];if(sp<.018)k=pa[3];else if(sp>.97)k=pa[1];}
      if(!p(x,y-1)||!p(x,y-5))k=[0,1,2].map(i=>(k[i]+pa[3][i])/2);else if(!p(x-3,y))k=[0,1,2].map(i=>(k[i]*2+pa[3][i])/3);}
    else{k=hi>.6?la[1]:hi<.32?la[2]:la[0];if(sp<.05)k=la[2];else if(sp>.95)k=la[1];
      if(p(x,y+1)||p(x-1,y)||p(x+1,y))k=la[3];else if(p(x,y+4))k=la[2];else if(p(x,y-1))k=la[3];else if(p(x,y-3))k=la[1];}
    const o=(y*w+x)*4;D[o]=k[0];D[o+1]=k[1];D[o+2]=k[2];D[o+3]=255;}
  q.putImageData(I,0,0);
  /* tufts, pebbles and tiny flowers beside the path */
  const dot=(x,y,a,b,k)=>{q.fillStyle=k;q.fillRect(x,y,a,b);},FL={castle:['#ff9cc0','#fff','#ffe07a'],forest:['#fff','#ffe07a','#d9b8ff'],mountain:['#ffb84a','#ff7a4a','#f4d8a8'],sky:['#fff','#8fd0ff','#fff'],candy:['#ff9ccc','#8fd8ff','#ffe07a']}[wd.id];
  for(let i=0;i<W*H*2.2;i++){const x=R(i,11)*w|0,y=R(i,29)*h|0;if(x<4||y<8||x>w-8||y>h-6)continue;const edge=p(x,y)&&(!p(x-7,y)||!p(x+8,y)||!p(x,y+7));
    if(edge){const k=wd.land[3],l=wd.land[1];dot(x,y-4,2,5,k);dot(x+3,y-6,2,7,k);dot(x+6,y-3,2,4,k);dot(x,y-4,1,2,l);dot(x+3,y-6,1,3,l);if(i%5===0){const f=FL[i%2?0:1];dot(x+2,y-10,4,2,f);dot(x+1,y-9,6,2,f);dot(x+2,y-7,4,1,f);dot(x+3,y-9,2,2,FL[2]);}}
    else if(p(x,y)&&i%3===0){dot(x,y,5,3,wd.path[3]);dot(x,y-1,4,3,wd.path[1]);}
    else if(!p(x,y)&&!p(x,y-8)&&!p(x,y+6)){const k=wd.land[2],l=wd.land[1];dot(x,y-3,2,4,k);dot(x+3,y-5,2,6,k);dot(x+6,y-2,2,3,k);dot(x+3,y-5,1,2,l);}}
  return c;
}
/* dress the islands: the biggest thing that fits, then smaller ones. Each prop: {i, w, h, x middle, y feet} */
function dress(rows,wd){
  const out=[],S=A.PROPS[wd.id],use={},left=new Set(),k=(x,y)=>y*W+x,edge=(x,y)=>!x||!y||x===W-1||y===H-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(rows[y][x]==='#'&&!edge(x,y))left.add(k(x,y));
  const best=(bw,bh)=>{const L=[];for(let i=0;i<15;i++){if(bw*bh<2&&i<5)continue;if(bw>1&&bh>1&&i>9)continue;const[, ,w,h]=S[i],s=Math.min((bw*T+(bw>1?3:7))/w,(bh*T+13)/h,.43),a=w*s/(bw*T),b=h*s/(bh*T);if(a<.62||b<.6)continue;L.push([a*Math.min(1,b)-(use[i]||0)*(i<5?.6:.13)+Math.random()*.25,i,Math.round(w*s),Math.round(h*s)]);}return L.sort((a,b)=>b[0]-a[0])[0];};
  const add=(x,y,bw,bh)=>{const b=best(bw,bh);if(!b){if(bw>bh){const a=bw>>1;add(x,y,a,bh);add(x+a,y,bw-a,bh);}else if(bh>1){const a=bh>>1;add(x,y,bw,a);add(x,y+a,bw,bh-a);}return;}use[b[1]]=(use[b[1]]||0)+1;const spare=Math.max(0,bh*T-b[3]);out.push({i:b[1],w:b[2],h:b[3],x:Math.round((x+bw/2)*T+(bw*bh<2?Math.random()*4-2:0)),y:Math.round((y+bh)*T-1-spare*.42)});};
  while(left.size){let B=null;for(const c of left){const x=c%W,y=c/W|0;for(const[bw,bh]of[[3,3],[3,2],[2,3],[2,2],[1,3],[3,1],[1,2],[2,1],[1,1]]){if(B&&bw*bh<=B[4])continue;let ok=true;for(let j=0;j<bh&&ok;j++)for(let i=0;i<bw;i++)if(!left.has(k(x+i,y+j)))ok=false;if(ok)B=[x,y,bw,bh,bw*bh];}}
    for(let j=0;j<B[3];j++)for(let i=0;i<B[2];i++)left.delete(k(B[0]+i,B[1]+j));add(...B);}
  /* the edge of the field: bushes and rocks, leaving the four corners clear */
  const rim=(x,y,mw,mh)=>{const i=10+(Math.random()*5|0),[, ,w,h]=S[i],s=Math.min(mw/w,mh/h);out.push({i,w:Math.round(w*s),h:Math.round(h*s),x:Math.round(x),y:Math.round(y)});};
  for(let x=3;x<W-3;x++){if(Math.random()<.8)rim((x+.5)*T+Math.random()*6-3,T-2+Math.random()*2,27,23);if(Math.random()<.8)rim((x+.5)*T+Math.random()*6-3,H*T-CB+3,27,24);}
  for(let y=3;y<H-3;y++){if(Math.random()<.75)rim(13,(y+.9)*T,22,24);if(Math.random()<.75)rim(W*T-13,(y+.9)*T,22,24);}
  /* soft shadows under everything */const q=G&&G.field&&G.field.getContext('2d');if(q){q.fillStyle='rgba(30,20,40,.24)';for(const p of out){q.beginPath();q.ellipse(p.x*1.5,(p.y-1)*1.5,p.w*.78,p.w*.2+2,0,0,7);q.fill();}}
  return out;
}
/* ── state ── */
let G=null,paused=false,clk=0;
const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},opp={left:'right',right:'left',up:'down',down:'up'},wall=c=>G.rows[c/W|0][c%W]==='#',step=(c,d)=>{const n=c+dirs[d][0]+dirs[d][1]*W;return wall(n)?-1:n;},nbs=c=>DR.map(d=>[d,step(c,d)]).filter(a=>a[1]>=0),corners=()=>[W+1,2*W-2,(H-2)*W+1,(H-1)*W-2],gap=(a,b)=>Math.abs(a%W-b%W)+Math.abs((a/W|0)-(b/W|0));
/* no way into a safe corner by a locked side, or while its gauge is nearly empty (leaving is always fine) */
const shut=(a,b)=>!!(G.gates&&G.gates.some(g=>g.safe&&g.c===b&&G.hide!==g&&(g.left<REOPEN||g.lock[a]>0))),hstep=(c,d)=>{const n=step(c,d);return n>=0&&shut(c,n)?-1:n;};
function way(a,b,ban,me){const from={[a]:-1},q=[a];while(q.length){const c=q.shift();if(c===b){const p=[];for(let k=c;k!==a;k=from[k])p.unshift(k);return p;}for(const[,n]of nbs(c))if(!(n in from)&&!(me&&shut(c,n))&&(n===b||!ban||!ban.includes(n))){from[n]=c;q.push(n);}}return null;}
/* questions: {en, jp, say(), a:[right, wrong, wrong, wrong]} with answers {ic, t, say()} */
function questions(){
  const slugged=t=>()=>Q.say(t);
  if(cfg.lv==='words'){const used=new Set(),out=[],easy=cfg.q==='easy',top=cfg.q==='oni',seen=seenOf('words'),like=(x,y)=>(x.g>=0&&x.g===y.g)||HP.clash(x,y);
    const th={};MAZE_W.forEach(([ic,en,jp,k,nw,g])=>{if(!(easy&&nw)&&!(top&&!nw))(th[k]=th[k]||[]).push({ic,en,jp,g});});const kinds=Object.values(th).filter(l=>l.length>7);let go=0;
    while(out.length<+cfg.n){const l=ANY(kinds),o=ANY(l);if(used.has(o.en)||(++go<300&&seen.includes(o.en)))continue;const w=[];for(const x of shuffle(l))if(w.length<3&&!like(x,o)&&!w.some(y=>like(x,y)))w.push(x);if(w.length<3)continue;used.add(o.en);out.push({en:o.en,jp:o.jp,word:1,say:()=>Q.word(o.en),a:[o,...w].map(x=>({ic:x.ic,t:x.en,say:()=>Q.word(x.en)}))});}
    keep('words',seen,out,160);return out;}
  /* questions that have not come up lately go first */
  const all=bank(),seen=seenOf(cfg.lv),out=shuffle(all).sort((a,b)=>seen.indexOf(a[0])-seen.indexOf(b[0])).slice(0,+cfg.n);
  const L=shuffle(out).map(q=>{const gap=cfg.lv==='gap',full=gap?q[0].replace('___',q[2]):'';return{en:q[0],jp:q[1],say:gap?()=>Q.say(q[0].replace('___','…')):slugged(q[0]),a:q.slice(2).map((a,i)=>{const p=a.split(':');return gap?{t:a,say:i?()=>{}:()=>Q.say(full)}:cfg.lv==='talk'?{t:a,say:slugged(a)}:{ic:p[0],t:p[1],say:cfg.lv==='listen'?()=>Q.word(p[1]):slugged(p[1])};})};});
  keep(cfg.lv,seen,L,Math.max(8,all.length-12));return L;
}
/* harder levels ask harder questions */
const bank=()=>{const M=MAZE_Q,up=cfg.q==='hard',top=cfg.q==='oni';return cfg.lv==='talk'?(top?M.talk4:up?[...M.talk,...M.talk4]:M.talk):cfg.lv==='gap'?(top?[...M.gap4,...M.gap3]:up?[...M.gap5.slice(12),...M.gap4]:M.gap5):M[cfg.lv];};
const seenOf=k=>store.get('hp-maze-seen-'+k,[]),keep=(k,old,L,max)=>store.set('hp-maze-seen-'+k,[...old.filter(x=>!L.some(q=>q.en===x)),...L.map(q=>q.en)].slice(-max));
function begin(){
  HP.ctx();const S=TUNE[cfg.sp];document.body.classList.add('playing');document.body.classList.toggle('fun',cfg.lv==='fun');['title','res','pause'].forEach(i=>$(i).hidden=true);$('game').hidden=false;$('stage').append($('crt'));$('logo').hidden=true;$('hud').hidden=false;paused=false;
  G={fun:cfg.lv==='fun',S,score:0,show:0,i:0,n:short()?4:8,hearts:cfg.lv==='fun'?3:S.hearts,streak:0,miss:[],done:[],sparks:[],past:[],qs:cfg.lv==='fun'?[]:questions()};
  G.pal0=Math.random()*4|0;A.load('pals');Pix.sfx.stage();world(0);round();
}
function world(k){
  const wd=G.wd=WORLDS[wi(k)],lv=Math.min(3,k);A.land(wd.id);A.land(WORLDS[wi(k+1)].id);Pix.tune(wd.song);G.wk=k;G.gem=new Set();let cs,tries=0;
  /* the start: the room nearest the middle, marked on the floor for the whole world. Every gate must be reachable without passing another one */
  const cw=SIZE[cfg.sp],ch=cw;$('card').hidden=true;$('board').hidden=G.fun;reserve();
  do{G.rows=make(cw,ch);cs=corners();let b=null;for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){if(G.rows[y][x]==='#')continue;const d=Math.abs(x-(W-1)/2)+Math.abs(y-(H-1)/2)*1.1+(G.rows[y+1][x]==='#'?1.6:0),c=y*W+x;if(!cs.includes(c)&&(!b||d<b[0]))b=[d,c];}G.start=b[1];}while(++tries<400&&cs.some(c=>!way(G.start,c,cs.filter(o=>o!==c))));
  G.field=paintField(G.rows,wd);G.props=dress(G.rows,wd);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=y*W+x;if(G.rows[y][x]==='.'&&!cs.includes(c)&&c!==G.start)G.gem.add(c);}
  const n=G.fun?1:G.S.n[lv];
  G.homes=[];/* far from the start, and far from each other */while(G.homes.length<n){const d=c=>Math.min(gap(c,G.start)*1.15,...G.homes.map(h=>gap(c,h)))+Math.random()*1.5-(cs.some(k=>gap(k,c)<2)?2:0);G.homes.push([...G.gem].filter(c=>!G.homes.includes(c)).map(c=>[d(c),c]).sort((a,b)=>b[0]-a[0])[0][1]);}
  /* who is in the maze. There is only one of each in the story, so nobody with a name is here twice. Maze Tag: one forest friend, another one in every field. Questions: the guardian of this place, the Goblin from Big on, and small fog creatures */
  G.fogs=G.homes.map((c,i)=>({k:i%3,who:G.fun?5+(G.pal0+k)%4:!i?k%4:i===1&&/hard|oni/.test(cfg.sp)?GOBLIN:FOG,home:c}));
  G.lamps=[];if(n)for(let i=G.fun?(W*H>300?4:W*H>120?3:2):W*H>300?3:W*H>150?2:1;i>0;i--){const L=shuffle([...G.gem]).filter(c=>!G.homes.includes(c)&&gap(c,G.start)>1&&G.rows[(c/W|0)+1][c%W]!=='#').sort((a,b)=>Math.min(6,...G.lamps.map(l=>gap(b,l.c)))-Math.min(6,...G.lamps.map(l=>gap(a,l.c))));if(L.length)G.lamps.push({c:L[0],t:0});}G.lamps.forEach(l=>G.gem.delete(l.c));
  G.chest=null;G.chestAt=9+Math.random()*6;G.age=0;sizeTo(W*T-CX*2,H*T-CB);
}
function place(){const h=G.hero={c:G.start,to:G.start,t:0,dir:'down',want:null,face:'down',path:[],inv:0,walk:0,ox:0,oy:0};G.fogs.forEach((f,i)=>Object.assign(f,{c:f.home,to:f.home,t:0,dir:'down',prev:-1,wait:1.2+i*1.5,cured:0,back:0,flip:false}));G.lumi=null;G.lumiAt=G.age+9+Math.random()*4;G.power=0;G.chain=0;G.held=null;G.spot=null;return h;}
const later=(ms,f)=>{const me=G;setTimeout(()=>{const go=()=>{if(G!==me)return;if(paused)return setTimeout(go,200);f();};go();},ms);};
const boardClass=()=>'board'+(PICS()?' pics':' long')+(NAMES()?' named':'')+(cfg.lv==='gap'?' gap':'');
const signs=L=>L.map((a,i)=>`<button class="sign" data-i="${i}" style="--c:${a.col||COL[i]}"${PICS()?' tabindex="-1"':''}><u>${a.l||'A'}</u>${a.ic?`<img src="${HPI.src(a.ic)}" alt="">`:''}${PICS()?(NAMES()?`<span>${HP.esc(a.t)}</span>`:''):`<span>${HP.esc(a.t)}</span>${cfg.lv==='gap'?'':'<em>🔊</em>'}`}</button>`).join('');
/* keep room for the longest question of this game, so the map never changes size from one question to the next */
function reserve(){
  const B=$('board');B.style.minHeight='';if(!G||G.fun||getComputedStyle($('game')).display==='grid')return;
  const e=$('qe').textContent,h=$('signs').innerHTML,c=B.className,off=B.hidden,Q=G.qs;let m=0;B.hidden=false;B.className=boardClass();
  for(const q of Q){const a=[...q.a].sort((x,y)=>y.t.length-x.t.length);$('qe').textContent=q.en;$('signs').innerHTML=signs([a[0],a[2],a[1],a[3]]);m=Math.max(m,B.offsetHeight);}
  $('qe').textContent=e;$('signs').innerHTML=h;B.className=c;B.hidden=off;B.style.minHeight=m+'px';
}
function round(){
  place();G.qt=0;G.cheer=0;const cs=corners();hud();
  if(G.fun){G.gates=cs.map(c=>({c,safe:1,left:SAFE,lock:{}}));G.hide=null;$('board').hidden=true;$('card').hidden=true;fit();banner(G.wd.en,G.wd.jp+' ・ FIELD '+(G.wk+1)+(G.wk&&G.S.up&&pace()<1.45?' ⚡ スピードアップ！':''));G.mode='intro';later(1500,showStart);return;}
  const q=G.q=G.qs[G.i];let pos,t=0;do{pos=shuffle([0,1,2,3]);}while(G.past.slice(-2).filter(p=>p===pos[0]).length===2&&++t<50);G.past.push(pos[0]);
  /* A is always top left, B top right, C bottom left, D bottom right. Only the right answer moves */const al=pos;G.gates=[];q.a.forEach((a,i)=>G.gates[al[i]]={...a,c:cs[pos[i]],ok:i===0,l:'ABCD'[al[i]],col:COL[al[i]]});
  G.mode='card';G.jp=cfg.lv!=='words'&&!PICS()&&cfg.q==='easy';const pic=PICS(),talk=cfg.lv==='talk';
  $('board').hidden=false;$('board').className=boardClass();$('qe').textContent=SHOWN(q);
  $('signs').innerHTML=signs(G.gates);
  $('card').innerHTML=`<div class="cn">${G.i%(G.n/4)===0?G.wd.en:'QUESTION '+(G.i+1)}<span class="jp">${ruby(G.i%(G.n/4)===0?G.wd.jp+' ・ もんだい '+(G.i+1)+(G.i&&G.S.up?' ⚡ スピードアップ！':''):'もんだい '+(G.i+1))}</span></div>
   <div class="cq"><img src="${HP.lumi('happy')}" alt="Lumi"><div><b id="cb" class="${SHOWN(q).length<12?'xl':''}">${HP.esc(SHOWN(q))}</b><span class="jp" id="cj"${G.jp?'':' hidden'}>${ruby(q.jp)}</span></div></div>
   <div class="ct"><button class="rep" id="crep">🔊 Listen again<span class="jp">もういちど きく</span></button>${EARS()&&cfg.q==='oni'?'':`<button class="rep h" id="chint">💡<span class="jp">${EARS()?'ヒント':'にほんご'}</span></button>`}</div>
   <div class="ca ${pic?'pic':''}${NAMES()?' named':''}">${G.gates.map((a,i)=>`<${pic?'div':'button'} class="an" data-i="${i}" style="--c:${a.col}"><u>${a.l}</u>${a.ic?`<img src="${HPI.src(a.ic)}" alt="${pic?a.l:''}">`:''}${pic?(NAMES()?`<span>${HP.esc(a.t)}</span>`:''):`<span>${HP.esc(a.t)}</span>${cfg.lv==='gap'?'':'<em>🔊</em>'}`}</${pic?'div':'button'}>`).join('')}</div>
   ${pic||cfg.lv==='gap'?'':`<div class="tipx">${ruby('答(こた)えも タップすると 音(おと)が 聞(き)けるよ')}</div>`}<button class="go" id="cgo">GO!<span class="jp">めいろへ！</span></button>`;
  $('card').hidden=false;document.body.classList.add('reading');$('card').scrollTop=0;fit();$('cgo').focus({preventScroll:true});Pix.duck(true);later(calm?100:450,()=>{if(G.mode==='card')G.q.say();});
}
$('card').addEventListener('click',e=>{if(!G||G.mode!=='card')return;const b=e.target.closest('button');if(!b)return;if(b.id==='crep')G.q.say();else if(b.id==='chint'){G.jp=!G.jp;$('cj').hidden=!G.jp;if(EARS()){$('cb').textContent=G.jp?G.q.en:'Listen!';$('cb').className=$('cb').textContent.length<12?'xl':'';}Pix.sfx.tap();}else if(b.id==='cgo'){Q.hush();$('card').hidden=true;Pix.duck(false);Pix.sfx.tap();showStart();}else if(b.dataset.i&&cfg.lv!=='gap')G.gates[+b.dataset.i].say();});
/* spotlight on the Hero, so everyone knows where they begin */
function showStart(){document.body.classList.remove('reading');G.mode='show';G.showAt=clk;hud();Pix.sfx.stage();msg('START HERE!','ここから スタート！','tp');later(calm?900:1500,()=>{if(G.mode==='show'){G.mode='wait';msg('MOVE!','うごいてね！','tp');}});}
function msg(en,jp,cls){const m=$('msg');m.hidden=!en;m.className='msg '+(cls||'');if(en)m.innerHTML=`<b>${en}</b><span class="jp">${ruby(jp)}</span>`;
  if(en&&cls==='tp'&&G){const up=(G.start/W|0)>H/2-1;m.style.top=up?'6%':'auto';m.style.bottom=up?'auto':'5%';}else m.style.top=m.style.bottom='';}
function banner(en,jp){msg(en,jp,'mid');}
/* ── steering: turn early or a little late, both work ── */
function steer(d){
  if(!G||paused||!(G.mode==='wait'||G.mode==='run'||(G.mode==='show'&&clk-G.showAt>.35)))return;const h=G.hero;if(G.mode!=='run')start();h.path=[];h.want=d;
  if(h.t>0){if(d===opp[h.dir]){if(shut(h.to,h.c))return locked(G.gates.find(g=>g.c===h.c));[h.c,h.to]=[h.to,h.c];h.t=1-h.t;h.dir=d;}
    else if(d!==h.dir&&h.t<.5){const n=hstep(h.c,d);if(n>=0){h.ox=(h.to%W-h.c%W)*h.t;h.oy=((h.to/W|0)-(h.c/W|0))*h.t;h.to=n;h.t*=.6;h.dir=d;}}}
}
function start(){G.mode='run';msg();Pix.sfx.tick();}
function goTo(c){if(!G||wall(c)||paused||(G.mode!=='wait'&&G.mode!=='run'))return;if(G.mode==='wait')start();const h=G.hero;h.want=null;h.path=way(h.to,c,G.gates.filter(a=>!a.off&&a.c!==c).map(a=>a.c),1)||[];if(!h.path.length&&h.to!==c){const a=G.gates.find(a=>a.safe&&a.c===c);if(a)locked(a);}}
function heroNext(h){
  if(!h.want&&G.held&&!h.path.length)h.want=G.held;
  if(h.path.length){const n=h.path.shift(),e=nbs(h.c).find(a=>a[1]===n&&!shut(h.c,n));if(e){h.dir=e[0];h.to=n;return;}h.path=[];}
  if(h.want){const k=step(h.c,h.want);if(k>=0&&shut(h.c,k))locked(G.gates.find(g=>g.c===k));}
  let n=h.want?hstep(h.c,h.want):-1;if(n>=0){h.dir=h.want;h.to=n;return;}
  if(h.want&&h.dir){n=hstep(h.c,h.dir);if(n>=0){h.to=n;return;}}
  /* a bend with only one way on: keep the button down and the Hero runs round it (never into a corner by itself) */
  if(h.run&&G.held){const o=G.gates.some(a=>a.c===h.c)?[]:nbs(h.c).filter(a=>a[1]!==h.from&&!G.gates.some(q=>q.c===a[1]));if(o.length===1&&o[0][0]!==opp[G.held]){h.dir=o[0][0];h.to=o[0][1];return;}}
  h.run=0;h.to=h.c;if(!G.held)h.want=null;
}
let lockAt=-9;function locked(a){if(clk-lockAt<1.2)return;lockAt=clk;Pix.sfx.wrong();pop(a.left<REOPEN?'WAIT!':'LOCKED!',a.c);a.shake=clk;}
function fogNext(f){
  /* the Hero is in a safe corner: walk back home */
  if(G.hide){const p=f.c===f.home?null:way(f.c,f.home,G.gates.map(a=>a.c));f.prev=-1;if(!p||!p.length){f.to=f.c;f.dir='down';return;}f.to=p[0];f.dir=nbs(f.c).find(a=>a[1]===p[0])[0];return;}
  const gates=G.gates.map(a=>a.c),o=nbs(f.c).filter(a=>!gates.includes(a[1])),fw=o.filter(a=>a[1]!==f.prev),h=G.hero;let pick=null;
  if(!pick&&G.lumi&&!G.power){const p=way(f.c,G.lumi.to,gates.filter(c=>c!==G.lumi.to));if(p&&p.length)pick=o.find(a=>a[1]===p[0]);}
  if(!pick&&(G.fun?G.age%17<14:G.age%17<10)&&!G.power&&h.inv<=0&&!gates.includes(h.c)&&f.k!==2&&Math.random()<G.S.smart){let t=h.to;if(f.k===1)for(let i=0;i<2;i++){const n=step(t,h.dir);if(n>=0&&!gates.includes(n))t=n;}if(gates.includes(t))t=h.c;const p=way(f.c,t,gates);if(p&&p.length)pick=o.find(a=>a[1]===p[0]);}
  pick=pick||ANY(fw.length?fw:o.length?o:[[f.dir,f.c]]);f.prev=f.c;f.to=pick[1];f.dir=pick[0];
}
const pos=o=>[(o.c%W+(o.to%W-o.c%W)*o.t)*T,((o.c/W|0)+((o.to/W|0)-(o.c/W|0))*o.t)*T+TOP];
function pop(txt,c,big,jp){const s=document.createElement('span');s.className='pop'+(big?' big':'')+(big===2?' safe':'');s.textContent=txt;if(jp){const j=document.createElement('span');j.className='jp';j.innerHTML=ruby(jp);s.append(j);}s.style.left=big?'50%':Math.max(16,Math.min(84,((c%W+.5)*T-CX)/(W*T-CX*2)*100))+'%';s.style.top=big?'46%':Math.max(12,((c/W|0)*T-6)/(H*T-CB)*100)+'%';$('field').append(s);setTimeout(()=>s.remove(),big?1300:900);}
function pts(n,c,txt){G.score+=n;pop(txt||'+'+n,c);}
function burst(c,cols,n){if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,v=20+Math.random()*55;G.sparks.push({x:c%W*T+12,y:(c/W|0)*T+12+TOP,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,t:.5+Math.random()*.4,c:ANY(cols)});}}
let hs='',hh='';function hud(){const t=[Math.round(G.show),G.i,G.hearts,G.wk,G.gem.size].join();if(t===hs)return;hs=t;$('hs').textContent=Math.round(G.show).toLocaleString();if(G.fun)$('hq').innerHTML=`FIELD ${G.wk+1} <i class="gm" style="--g:${G.wd.gem[0]}"></i>${G.gem.size}`;else $('hq').textContent=Math.min(G.i+1,G.n)+' / '+G.n;const u=[G.hearts,G.fun].join();if(u===hh)return;hh=u;$('hh').innerHTML=Array.from({length:G.fun?Math.max(3,G.hearts):G.S.hearts},(_,i)=>`<img src="/sneak-peek/icons/ui/${i<G.hearts?'heart_red':'heart_black'}.webp" class="${i<G.hearts?'':'off'}" alt="">`).join('');$('hh').setAttribute('aria-label',G.hearts+' hearts');}
function update(dt){
  clk+=dt;if(!G||paused)return;G.show+=(G.score-G.show)*Math.min(1,dt*10);if(Math.abs(G.score-G.show)<1)G.show=G.score;hud();G.sparks=G.sparks.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;return(p.t-=dt)>0;});
  if(G.mode==='wait'&&G.held)steer(G.held);
  if(G.mode!=='run'||G.freeze>0){if(G.freeze>0)G.freeze-=dt;return;}
  G.age+=dt;G.qt+=dt;const h=G.hero;if(h.inv>0)h.inv-=dt;if(G.power>0&&(G.power-=dt)<=0){G.power=0;G.chain=0;G.fogs.forEach(f=>{if(f.cured<=0)f.wait=.7;});}
  h.ox*=Math.pow(.0005,dt);h.oy*=Math.pow(.0005,dt);let go=dt*G.S.hero,moved=false;
  while(go>0){if(h.to===h.c){heroNext(h);if(h.to===h.c)break;}moved=true;const r=1-h.t;if(go<r){h.t+=go;go=0;}else{go-=r;h.from=h.c;h.c=h.to;h.t=0;h.run=1;if(land())return;}}
  if(moved){h.walk+=dt*(6+G.S.hero);h.face=h.dir;}else h.walk=0;
  const near=h.t>.5?h.to:h.c;eat(near);if(G.mode!=='run')return;
  if(!G.chest&&G.age>G.chestAt&&gap(h.to,G.start)>1)G.chest={c:G.start,t:10};if(G.chest&&(G.chest.t-=dt)<=0){G.chest=null;G.chestAt=G.age+15;}
  for(const l of G.lamps)if(l.t>0)l.t-=dt;
  const[hx,hy]=pos(h);for(const f of G.fogs){
    if(f.cured>0){f.cured-=dt;if(f.cured<=0){f.c=f.to=f.home;f.t=0;f.prev=-1;f.wait=1.6;burst(f.home,['#c9aef2','#fff'],10);}continue;}
    /* the lantern: everyone stops where they are and sleeps */
    if(!G.power){if(f.wait>0){f.wait-=dt;continue;}
    if(f.c===f.to)fogNext(f);f.t+=dt*G.S.fog*pace()*(G.fun?{easy:1.35,mid:1.35,hard:1.25,oni:1.18}[cfg.sp]:1);if(f.t>=1){f.c=f.to;f.t=0;fogNext(f);}if(f.dir==='left')f.flip=true;if(f.dir==='right')f.flip=false;}
    const[x,y]=pos(f);if(Math.hypot(x-hx,y-hy)<(G.power?16:13)&&(G.power||!G.hide)){if(G.power){G.chain++;pts(200*G.chain,near,'BYE-BYE! +'+200*G.chain);Pix.sfx.scare(G.chain);burst(near,['#fff','#ffe07a','#d9b8ff'],16);f.cured=9;f.at=clk;G.freeze=.12;}else if(h.inv<=0){ouch(near,f.who>4);return;}}}
  if(G.fun){sanctuary(dt,near);lumiRun(dt,hx,hy);}
}
/* Maze Tag: every corner is a safe place. Step in and the guardians walk back towards their homes; the longer you stay, the further they go.
   The side you came in by then locks for one full gauge (5 seconds). The gauge fills up again while you are out, as fast as it ran down */
const SAFE=5,REOPEN=2;
function sanctuary(dt,near){
  const h=G.hero,a=G.gates.find(a=>a.c===near&&a.left>=REOPEN)||null,out=b=>{b.lock[b.ent]=SAFE;G.hide=null;};
  if(G.hide&&G.hide.c!==near)out(G.hide);
  if(a&&!G.hide){G.hide=a;a.ent=h.to===a.c&&h.c!==a.c?h.c:h.from;pop('SAFE!',0,2,'あんぜん！');Pix.sfx.treasure();burst(a.c,['#9dffb0','#fff','#ffe07a'],22);
    /* turn round straight away */if(!G.power)for(const f of G.fogs){if(f.cured>0||f.c===f.to||f.t<=0)continue;const w=c=>c===f.home?0:(way(c,f.home,G.gates.map(x=>x.c))||{length:99}).length;if(w(f.c)<w(f.to)){[f.c,f.to]=[f.to,f.c];f.t=1-f.t;f.dir=opp[f.dir];}}}
  /* time is up: out you go, by the side that is further from the guardians */
  if(G.hide){const b=G.hide;b.left-=dt;if(b.left<=0){b.left=0;out(b);pop('GO! GO!',0,1);Pix.sfx.wrong();h.path=[];h.want=null;
    if(h.c===b.c&&h.to===b.c){const d=n=>Math.min(9,...G.fogs.filter(f=>f.cured<=0).map(f=>gap(n,f.to))),e=nbs(b.c).sort((x,y)=>d(y[1])-d(x[1]))[0];h.dir=e[0];h.to=e[1];h.t=0;}else if(h.to===b.c){[h.c,h.to]=[h.to,h.c];h.t=1-h.t;h.dir=opp[h.dir];}}}
  for(const b of G.gates){if(G.hide!==b)b.left=Math.min(SAFE,b.left+dt);for(const k in b.lock)if(b.lock[k]>0)b.lock[k]-=dt;}
}
/* Maze Tag: Lumi runs out as a decoy and the guardians chase her. Bump into her for a heart (up to 5), or points */
function lumiRun(dt,hx,hy){
  let L=G.lumi;if(!L){if(G.age<G.lumiAt)return;const c=corners().sort((a,b)=>gap(b,G.hero.to)-gap(a,G.hero.to))[Math.random()<.7?0:1];L=G.lumi={c,to:c,t:0,dir:'down',prev:-1,age:0,walk:0};pop('LUMI!',c);Pix.sfx.treasure();burst(c,['#d9b8ff','#ffe07a','#fff'],14);}
  L.age+=dt;L.walk+=dt*9;const home=L.age>8;
  if(L.c===L.to){const o=nbs(L.c),far=n=>Math.min(9,...G.fogs.filter(f=>f.cured<=0).map(f=>gap(n,f.to)));let k;
    if(home){const p=corners().map(c=>way(L.c,c)).filter(Boolean).sort((a,b)=>a.length-b.length)[0];if(!p||!p.length){burst(L.c,['#d9b8ff','#fff'],10);G.lumi=null;G.lumiAt=G.age+15+Math.random()*6;return;}k=o.find(a=>a[1]===p[0]);}
    else k=o.map(a=>[a,far(a[1])+(a[1]===L.prev?-2.5:0)+Math.random()*1.2]).sort((a,b)=>b[1]-a[1])[0][0];L.prev=L.c;L.dir=k[0];L.to=k[1];}
  L.t+=dt*Math.min(4.8,G.S.hero*.76);if(L.t>=1){L.c=L.to;L.t=0;}
  const[x,y]=pos(L);if(Math.hypot(x-hx,y-hy)<15){burst(L.c,['#ff6f8f','#fff','#d9b8ff','#ffe07a'],24);Pix.sfx.power();if(G.hearts<5){G.hearts++;pts(100,L.c,'+1 HEART');}else pts(500,L.c,'+500');G.bye={x,y,at:clk};G.lumi=null;G.lumiAt=G.age+18+Math.random()*7;}
}
function eat(c){
  if(G.gem.delete(c)){G.score+=10;Pix.sfx.gem();if(!G.gem.size){pts(300,c,'ALL SHARDS! +300');Pix.sfx.treasure();burst(c,[G.wd.gem[0],G.wd.gem[1],'#fff'],24);if(G.fun){G.mode='open';G.cheer=clk;cheer();later(2100,()=>{world(G.wk+1);round();});}}}
  const l=G.lamps.find(l=>l.c===c&&l.t<=0);if(l){l.t=20;G.power=G.S.power;G.chain=0;pts(50,c);Pix.sfx.power();burst(c,['#ffe07a','#fff','#ffb03a'],16);}
  if(G.chest&&G.chest.c===c){G.chest=null;G.chestAt=G.age+18;Pix.sfx.treasure();burst(c,['#ffd34a','#fff','#ff8a3a'],20);if(G.fun)pts(500,c);else if(G.hearts<G.S.hearts){G.hearts++;pts(200,c,'+1 HEART');}else pts(300,c);}
}
function land(){
  const h=G.hero;eat(h.c);if(G.mode!=='run')return true;const a=G.gates.find(a=>!a.safe&&!a.off&&a.c===h.c);if(!a)return false;const b=$('signs').children[G.gates.indexOf(a)];h.path=[];h.want=null;
  if(a.ok){G.mode='open';b.classList.add('ok');a.open=1;G.streak=a===G.missed?0:G.streak+1;const fast=Math.max(0,Math.round((300-G.qt*10)/10)*10);pts(500+fast+(G.streak>1?G.streak*50:0),h.c);Pix.sfx.right();burst(h.c,['#ffd34a','#fff',a.col],28);G.done.push(G.q);window.HPA&&!G.fun&&HPA.right(cfg.lv==='words'?G.q.en:'',EARS());G.cheer=clk;cheer();
    $('qe').textContent=G.q.en;msg(PICS()?a.t:'GREAT!',G.q.jp,'mid ok');Pix.duck(true);later(420,()=>a.say());later(2500,()=>{Pix.duck(false);msg();G.i++;if(G.i>=G.n)return over(true);if(G.i%(G.n/4)===0)world(G.i/(G.n/4));round();});return true;}
  a.off=1;b.classList.add('no');G.streak=0;if(!G.miss.includes(G.q))G.miss.push(G.q);Pix.sfx.wrong();G.shake=clk;hurt();if(G.mode!=='end'){pop('NOT THIS ONE!',0,1);G.q.say();}return true;
}
function hurt(){G.hearts--;const h=G.hero;h.inv=2.4;G.power=0;hud();if(G.hearts<=0){G.mode='end';Pix.stopMusic();later(500,()=>Pix.sfx.over());G.sad=clk;cheer();later(2900,()=>over(false));return true;}G.hurtAt=clk;G.freeze=.7;return false;}
/* Lumi comes to stand beside the Hero, on the roomier side */
function cheer(){const h=G.hero,[x,y]=pos(h),n=h.t>.5?h.to:h.c,s=x<W*T/2?1:-1,free=k=>!wall(n+k),gt=!G.fun&&G.mode==='open',Y=Math.max(y,50);G.spot=null;
  if(gt){const X=(n%W)*T+41*s;G.spot={x:X,y:Y,x0:x,y0:y,at:clk};G.pal={x:X+34*s,y:Y+1,at:clk+.12};}else{G.pal={x:x+32*(free(s)||!free(-s)?s:-s),y:Y+1,at:clk+.12};if(Y!==y)G.spot={x,y:Y,x0:x,y0:y,at:clk};}G.lumi=null;}
/* which picture of a jump for joy, and how high: one leap, then the pose, then again */
const joy=a=>{if(a<0)return[0,0];const t=a%1.5;return calm?[3,0]:t<.14?[0,0]:t<.28?[1,3]:t<.52?[2,8-Math.abs(t-.4)*20]:t<.62?[1,2]:[3,0];},sad=a=>[4+(a<.45?0:a<.85?1:a<1.5?2:3),0];
/* caught: back to the start circle, and nothing moves until the player does */
function ouch(c,pal){Pix.sfx.ouch();G.shake=clk;burst(c,['#c9aef2','#9a72d8','#fff'],14);if(hurt()){pop('OH NO!',0,1);return;}pop(pal?'TAG!':'OUCH!',0,1);const inv=G.hero.inv;G.mode='hit';later(1000,()=>{const q=G.qt;place();G.qt=q;G.hero.inv=inv;showStart();});}
/* ── drawing ── */
function circle(x,y,r){g.save();g.translate(x,y);g.scale(1,.62);g.lineWidth=2;for(const[k,c]of[[r,'rgba(255,255,255,.95)'],[r-3,'rgba(160,90,230,.95)']]){g.strokeStyle=c;g.beginPath();g.arc(0,0,k,0,7);g.stroke();}g.rotate(clk*.6);g.fillStyle='rgba(255,226,120,.9)';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,k=i%2?r*.3:r*.72;g.lineTo(Math.cos(a)*k,Math.sin(a)*k);}g.fill();g.restore();}
function gate(a){
  const l=a.c%W<W/2,t=(a.c/W|0)<H/2,x=l?CX:a.c%W*T-CX,y=(t?1:(a.c/W|0)*T-CB)+TOP,f=(x1,y1,w,h,c)=>px(x+x1,y+y1,w,h,c);
  if(a.safe){const X=a.c%W*T+12,Y=(a.c/W|0)*T+14+TOP,rest=a.left<REOPEN&&G.hide!==a,inn=G.hide===a,pu=calm?.5:.5+.5*Math.sin(clk*4);
    if(!rest){const k=g.createRadialGradient(X,Y,3,X,Y,30);k.addColorStop(0,`rgba(150,255,170,${.55+pu*.25})`);k.addColorStop(1,'rgba(120,255,160,0)');g.fillStyle=k;g.fillRect(X-30,Y-30,60,60);}
    g.globalAlpha=rest?.25:1;circle(X,Y+2,16);g.globalAlpha=1;
    const ly=t?4:(H-1)*T+1+TOP;px(X-19,ly,38,13,K);px(X-18,ly+1,36,11,rest?'#6f6884':'#2fa35a');px(X-18,ly+1,36,2,rest?'#8d86a0':'#7fe39b');word(rest?'WAIT':'SAFE',X,ly+10);
    if(inn){const u=a.left/SAFE,by=t?Y+15:Y-40;px(X-24,by,48,9,K);px(X-23,by+1,46,7,'#4a3a5c');px(X-23,by+1,46*u,7,u>.5?'#4fd87a':u>.25?'#ffd34a':'#ff6a5a');px(X-23,by+1,46*u,2,'rgba(255,255,255,.5)');}
    else if(a.left<SAFE){const u=a.left/SAFE;px(X-15,Y+14,30,4,K);px(X-14,Y+15,28*u,2,rest?'#b5aec6':'#4fd87a');}
    return;}
  const on=a.open,c=a.off?'#7d7688':a.col,st=a.off?'#a39db0':'#ece4f4',sd=a.off?'#87819a':'#c3b4d8';
  f(2,44,44,4,'rgba(64,36,42,.28)');f(3,9,42,37,K);f(4,10,40,35,st);for(let j=0;j<5;j++)f(4,16+j*6,40,1,sd);for(let i=0;i<4;i++){f(2+i*12,3,9,8,K);f(3+i*12,4,7,7,st);}f(5,11,38,2,c);
  if(a.off){f(9,16,30,26,'#5a5468');for(let i=0;i<14;i++){f(16+i,20+i,3,3,'#fff');f(29-i,20+i,3,3,'#fff');}return;}
  if(a.ic){f(4,9,40,39,K);f(5,10,38,37,on?'#fff3b0':'#fffdf6');f(5,10,38,2,c);f(5,45,38,2,c);f(5,10,2,37,c);f(41,10,2,37,c);g.imageSmoothingEnabled=true;const nm=NAMES();g.drawImage(Pix.icon(a.ic,33*SS),nm?x+(l?13:7):x+7.5,nm?y+11:y+12,nm?27:33,nm?27:33);g.imageSmoothingEnabled=false;if(nm){f(5,37,38,10,c);let z=9;do{g.font=`600 ${z}px Fredoka,sans-serif`;}while(g.measureText(a.t).width>36&&(z-=.5)>5);g.textAlign='center';g.fillStyle='#fff';g.fillText(a.t,x+24,y+42+z*.35);}}
  else{f(10,17,28,29,K);f(11,18,26,27,on?'#fff3b0':c);if(!on){f(11,18,26,2,'rgba(255,255,255,.4)');f(23,18,2,27,K);f(19,33,2,3,'#ffd34a');f(27,33,2,3,'#ffd34a');}}
  const bx=l?0:32,by=t||a.ic?0:0;f(bx,by,16,16,K);f(bx+1,by+1,14,14,c);letter(a.l,x+bx+4,y+by+3);
}
/* the shut sides of the safe corners, drawn on top of everything on the ground */
function locks(){for(const a of G.gates){
  if(!a.safe)continue;const l=a.c%W<W/2,t=(a.c/W|0)<H/2;for(const sd of nbs(a.c).map(n=>n[1]).filter(n=>shut(n,a.c))){const hz=(sd/W|0)===(a.c/W|0),tx=a.c%W*T,ty=(a.c/W|0)*T+TOP,sx=hz?(l?tx+T+3:tx-3):tx+12,sy=hz?ty+12:(t?ty+T+3:ty-3),j=clk-(a.shake||-9)<.35?Math.round(Math.sin(clk*60)*2):0;
      /* the shut side: a glowing gate with a padlock */
      if(hz){px(sx-3+j,sy-13,6,26,K);px(sx-2+j,sy-12,4,24,'#e0508a');px(sx-2+j,sy-12,1,24,'#ffb0d0');}else{px(sx-13,sy-3+j,26,6,K);px(sx-12,sy-2+j,24,4,'#e0508a');px(sx-12,sy-2+j,24,1,'#ffb0d0');}
      /* the ring runs down and the number counts the seconds until this side opens again */
      const lk=a.lock[sd]||0,wt=G.hide!==a&&a.left<REOPEN?REOPEN-a.left:0,left=Math.max(lk,wt),u=Math.min(1,left/(lk>=wt?SAFE:REOPEN)),X1=sx+j;g.fillStyle=K;g.beginPath();g.arc(X1,sy,10.5,0,7);g.fill();g.fillStyle='#5a2a4e';g.beginPath();g.arc(X1,sy,9.5,0,7);g.fill();g.strokeStyle='#ffd34a';g.lineWidth=2.6;g.beginPath();g.arc(X1,sy,8.2,-Math.PI/2,-Math.PI/2+u*Math.PI*2);g.stroke();
      word(String(Math.ceil(left)),X1,sy+4.5);px(X1+4,sy-13,8,7,K);px(X1+6,sy-16,4,4,K);px(X1+7,sy-15,2,3,'#e8e0f4');px(X1+5,sy-12,6,5,'#ffd34a');px(X1+7,sy-10,2,2,K);
      }}}
const LT={A:['.XXXX.','XX..XX','XX..XX','XXXXXX','XX..XX','XX..XX','XX..XX','......'],B:['XXXXX.','XX..XX','XX..XX','XXXXX.','XX..XX','XX..XX','XXXXX.','......'],C:['.XXXX.','XX..XX','XX....','XX....','XX....','XX..XX','.XXXX.','......'],D:['XXXXX.','XX..XX','XX..XX','XX..XX','XX..XX','XX..XX','XXXXX.','......']};
function letter(l,x,y){LT[l].forEach((r,j)=>[...r].forEach((k,i)=>{if(k==='X')px(x+1+i,y+1+j,1,1,'#fff');}));}
const word=(s,x,y,c)=>{g.font="700 11px Fredoka,sans-serif";g.textAlign='center';g.fillStyle=c||'#fff';g.fillText(s,x+.5,y+.5);};
/* a sleepy little z */
const zed=(x,y,n)=>{const c=[['#40242a',1],['#fff',0]];for(const[k,o]of c){px(x-o,y-o,n+o*2,1+o*2,k);px(x-o,y+n-1-o,n+o*2,1+o*2,k);for(let i=1;i<n-1;i++)px(x+n-1-i-o,y+i-o,1+o*2,1+o*2,k);}};
const shade=(x,y,r)=>{g.fillStyle='rgba(50,26,50,.28)';g.beginPath();g.ellipse(x,y,r,r*.32,0,0,7);g.fill();},glow=(x,y,r)=>{const k=g.createRadialGradient(x,y,2,x,y,r);k.addColorStop(0,'rgba(255,232,140,.75)');k.addColorStop(1,'rgba(255,226,120,0)');g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
function draw(){
  if(!G)return demo();const w=W*T,h0=H*T+TOP;g.save();g.scale(SS,SS);g.translate(-CX,0);g.imageSmoothingEnabled=false;px(0,0,w,h0,G.wd.wall[0]);const sh=!calm&&clk-(G.shake||-9)<.3?Math.round(Math.sin(clk*70)*3):0;g.translate(sh,0);
  g.drawImage(G.field,0,TOP,W*T,H*T);const tw=clk*3|0,h=G.hero,X0=G.start%W*T+12,Y0=(G.start/W|0)*T+16+TOP;circle(X0,Y0,11);
  G.gates.forEach(gate);
  for(const l of G.lamps)if(l.t<=0){const x=l.c%W*T,y=(l.c/W|0)*T+TOP;g.globalAlpha=.28+.14*Math.sin(clk*6);g.fillStyle='#ffe07a';g.beginPath();g.arc(x+12,y+12,15,0,7);g.fill();g.globalAlpha=1;g.drawImage(LAMP,x+5,y+3+Math.round(Math.sin(clk*4)));}
  if(G.chest&&(G.chest.t>2.5||clk*8%2<1))g.drawImage(CHEST,G.chest.c%W*T+2,(G.chest.c/W|0)*T+4+TOP-Math.abs(Math.round(Math.sin(clk*5)*2)));
  const Q2=[],[hx,hy]=pos(h),lit=G.mode==='show'||G.mode==='wait'||G.mode==='card'||G.mode==='intro';
  const man=()=>{const fr=h.walk?(h.walk|0)%4:0,sp=G.spot,u=sp?Math.min(1,(clk-sp.at)/.22):0,X=(sp?sp.x0+(sp.x-sp.x0)*u:hx+h.ox*T)+12,Y=(sp?sp.y0+(sp.y-sp.y0)*u:hy+h.oy*T)+22,ow=clk-(G.hurtAt||-9),ps=G.mode==='open'?joy(clk-G.cheer):G.mode==='end'&&G.sad?sad(clk-G.sad):ow<(G.mode==='hit'?1.1:.7)?[ow<.5?4:5,0]:null;if(ps){shade(X,Y,9);A.pose(g,cfg.hero,ps[0],X,Y-ps[1]);return;}if(h.inv>0&&G.mode==='run'&&clk*12%2<1)return;shade(X,Y,9);
    if(G.power)glow(X,Y-16,26+Math.sin(clk*10));(h.walk?A.run:A.person)(g,cfg.hero,h.face,fr,X,Y);if(G.power)g.drawImage(LAMP,Math.round(X+(h.face==='left'?-20:7)),Math.round(Y-27),14,17);};
  /* shards are drawn after any scenery that reaches over them, so none can hide. The last few glow and get an arrow */
  if(G.front!==G.props){G.front=G.props;G.fy={};for(let c=0;c<W*H;c++){const x=c%W*T+12,y=(c/W|0)*T+12;let f=y-12;for(const p of G.props)if(Math.abs(p.x-x)<p.w/2+6&&p.y>y-7&&p.y-p.h<y+8)f=Math.max(f,p.y-21.9);G.fy[c]=f;}}
  const few=G.fun&&G.gem.size<=6&&G.mode==='run';for(const c of G.gem){const x=c%W,y=c/W|0;Q2.push({y:G.fy[c]-.02,d(){const X=x*T+12,Y=y*T+12+TOP;g.imageSmoothingEnabled=false;if(few){const u=calm?.5:(clk*1.2+x*.1)%1;g.strokeStyle=G.wd.gem[0];g.lineWidth=2;g.globalAlpha=1-u*.8;g.beginPath();g.arc(X,Y,8+u*8,0,7);g.stroke();g.globalAlpha=1;const b=calm?0:Math.round(Math.abs(Math.sin(clk*5))*3);for(const[o,k]of[[1,K],[0,'#fff']])for(let i=0;i<4;i++)px(X-4+i-o,Y-17+i-b-o,8-i*2+o*2,1+o*2,k);}g.drawImage(GEM[wi(G.wk)][(tw+x+y)%7===0?1:0],X-6,Y-7);}});}
  Q2.push({y:G.spot?G.spot.y+40:hy,d:man});for(const p of G.props)Q2.push({y:p.y-22,d(){const c=A.prop(G.wd.id,p.i,p.w,p.h);if(c)g.drawImage(c,Math.round(p.x-p.w/2),p.y-p.h,p.w,p.h);}});
  G.fogs.forEach((f,i)=>Q2.push({y:pos(f)[1]-.1,d(){const[x,y]=pos(f),X=x+12,Y=y+22,st=(clk*4+i|0)%2;if((G.mode==='end'||G.mode==='open')&&Math.hypot(x-hx,y-hy)<44)return;if(f.cured>0){const a=clk-f.at;if(a>1)return;g.globalAlpha=Math.min(1,(1-a)*2);A.foe(g,f.who,3,X,Y-(calm?0:a*16),{flip:f.flip,k:f.who===FOG?.84:1});g.globalAlpha=1;return;}shade(X,Y,11);
    if(G.power){const end=G.power<2&&!calm?Math.sin(clk*38)*.9:0;A.nap(g,f.who,calm?0:(clk*1.3+i|0)%2,X+end,Y,{flip:f.flip,k:f.who===FOG?.84:1});if(G.power>=2)for(let z=0;z<2;z++){const u=calm?.4+z*.3:(clk*.55+z*.5+i*.3)%1;g.globalAlpha=Math.min(1,(1-u)*2.5);zed(Math.round(X+8+u*9),Math.round(Y-24-u*18),4+Math.round(u*3));g.globalAlpha=1;}return;}
    if(f.wait>0&&G.mode==='run')g.globalAlpha=.65;if(G.mode==='end'||G.mode==='open')g.globalAlpha=.3;A.foe(g,f.who,st,X,Y-(calm?0:st),{flip:f.flip,k:f.who===FOG?.84:1});g.globalAlpha=1;}}));
  if(G.lumi)Q2.push({y:pos(G.lumi)[1]+.1,d(){const[x,y]=pos(G.lumi),X=x+12,Y=y+23;shade(X,Y,9);A.person(g,'lumi',G.lumi.dir,(G.lumi.walk|0)%4,X,Y-(calm?0:Math.abs(Math.sin(G.lumi.walk*1.6))*2));if(clk*6%2<1){px(X-16+(clk*37%30),Y-30+(clk*53%20),2,2,'#ffe07a');}}});
  if(G.pal&&(G.mode==='open'||G.mode==='end')){const a=clk-G.pal.at;if(a>0)Q2.push({y:G.pal.y+30,d(){const X=G.pal.x+12,Y=G.pal.y+22,p=G.mode==='open'?joy(a-.45):sad(a);shade(X,Y,9);g.globalAlpha=Math.min(1,a*6);if(a<.45&&G.mode==='open')A.walk(g,'lumi','down',0,X,Y);else A.pose(g,'lumi',p[0],X,Y-p[1]);g.globalAlpha=1;}});}
  if(G.bye){const a=clk-G.bye.at;if(a>1.1)G.bye=null;else Q2.push({y:G.bye.y,d(){const p=joy(a);g.globalAlpha=Math.min(1,(1.1-a)*4);A.pose(g,'lumi',p[0],G.bye.x+12,G.bye.y+22-p[1]);g.globalAlpha=1;}});}
  Q2.push({y:hy-.01,d(){if(G.fun)locks();}});
  Q2.sort((a,b)=>a.y-b.y).forEach(a=>a.d());g.imageSmoothingEnabled=false;for(const p of G.sparks)px(p.x,p.y,2,2,p.c);
  if(lit){const show=G.mode==='show',r=show&&!calm?Math.max(31,150-(clk-G.showAt)*330):31;g.fillStyle='rgba(28,14,50,'+(show?.72:G.mode==='wait'?.42:.6)+')';g.beginPath();g.rect(-4,0,w+8,h0);g.moveTo(X0+r,Y0-14);g.arc(X0,Y0-14,r,0,Math.PI*2);g.closePath();g.fill('evenodd');
    if(G.mode!=='card'&&G.mode!=='intro'){g.strokeStyle='#ffd34a';g.lineWidth=2;g.beginPath();g.arc(X0,Y0-14,r+1,0,7);g.stroke();const up=Y0>84,ay=up?Y0-56-(calm?0:Math.abs(Math.sin(clk*5))*7):Y0+24+(calm?0:Math.abs(Math.sin(clk*5))*7),d=up?1:-1;
      for(const[o,c]of[[1,K],[0,'#ffd34a']]){for(let i=0;i<9;i++)px(X0-9+i-o,ay+d*i-o,18-i*2+o*2,1+o*2,c);px(X0-4-o,ay-d*8-o-(d<0?0:0),8+o*2,8+o*2,c);}}}
  g.restore();
}
/* the title: a little chase that never ends */
let DF=null;const VW=160,VH=104,VY=38;/* the camera is close and runs along */function demo(){
  if(!DF){W=11;H=7;A.land('forest');A.load('pals');DF=paintField(['###########','###########','###########','###########','...........','###########','###########'].map(r=>[...r]),WORLDS[1]);}
  if(cv.width!==VW*SS||cv.height!==VH*SS)sizeTo(VW,VH);const y=118,p=(clk*50)%800,fw=p<430,x=fw?p-40:350-(p-430),cam=Math.max(0,Math.min(W*T-VW,x-(fw?VW*.72:VW*.5)));g.save();g.scale(SS,SS);g.translate(-Math.round(cam*SS)/SS,-VY);g.imageSmoothingEnabled=false;g.drawImage(DF,0,0,W*T,H*T);const deco=(L)=>{for(const[i,x,y,w]of L){const s=A.PROPS.forest[i],h=Math.round(w*s[3]/s[2]),c=A.prop('forest',i,w,h);if(c){shade(x,y,w*.45);g.drawImage(c,x-(w>>1),y-h,w,h);}}};deco([[0,30,95,74],[3,236,95,68],[6,74,92,42],[7,194,92,40],[10,96,97,28],[11,168,97,28]]);
  const fr=(clk*8|0)%4,t=(clk*4|0)%2;
  if(fw){for(let i=0;i<10;i++)if(i*24+8>x+14)g.drawImage(GEM[1][0],i*24+8,y-17);if(x<232)g.drawImage(LAMP,242,y-18);}
  [2,1,0].forEach(i=>{const k=[0,GOBLIN,FOG][i],X=fw?x-52-i*46:x-50-i*46;shade(X,y,12);A.foe(g,k,fw?t:2,X,y-(calm?0:t),{flip:!fw,k:k===FOG?.8:.95});});
  shade(x,y,9);if(!fw)glow(x,y-16,28);A.run(g,cfg.hero,fw?'right':'left',fr,x,y);if(!fw)g.drawImage(LAMP,x-24,y-28);deco([[12,22,163,34],[10,74,165,32],[4,132,166,54],[13,190,165,34],[11,240,164,32]]);g.restore();
}
/* the arrows take all the room the maze does not need: three wide columns, and on phones Finish sits in the empty corner */
const pad=$('pad');
function padFit(){
  if(!G||getComputedStyle(pad).display==='none')return;const gm=$('game'),B=gm.getBoundingClientRect(),side=getComputedStyle(gm).display==='grid',bd=$('board'),hud=$('hud').offsetHeight;let w,h;
  if(side){const tp=$('quit').parentNode.getBoundingClientRect(),bb=bd.getBoundingClientRect(),t=G.fun||bb.left>tp.right?tp.bottom:bb.bottom;w=Math.min(tp.width,440);h=Math.min(w*.85,B.bottom-t-16);}
  else{const S=$('stage').offsetHeight+pad.offsetHeight,full=Math.min(B.width-14,820)*1.03+hud+24;h=Math.max(Math.min(190,Math.max(104,S*.28)),Math.min(300,S-full));w=Math.max(180,Math.min(B.width-2,h*2.6,460));}
  h=Math.round(Math.max(96,h));w=Math.round(w);const q=document.body.style;q.setProperty('--pw',w+'px');q.setProperty('--ph',h+'px');document.body.classList.toggle('slim',h<190);
}
function fit(){
  padFit();const host=G?$('stage'):$('tstage'),r=host.getBoundingClientRect(),hh=G?$('hud').offsetHeight:0,w=G?W*T-CX*2:VW,h=G?H*T-CB:VH,k=G?1.03:h/w,cw=Math.floor(Math.min(r.width-14,(r.height-14-hh)/k,G?820:800)),s=Math.max(.6,cw/w);cv.style.width=Math.floor(w*s)+'px';cv.style.height=Math.floor(w*s*k)+'px';const n=Math.max(2,Math.min(6,Math.ceil(s*(devicePixelRatio||1)-.15)));if(n!==SS){SS=n;if(now_[0])sizeTo(...now_);}
}
addEventListener('resize',()=>{reserve();fit();setTimeout(()=>{reserve();fit();},250);});if(document.fonts)document.fonts.ready.then(()=>{if(G){reserve();fit();}});
let last=0;let mel=null;function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(document.hidden)return;
  /* the melody plays on the menu, in a pause and between stages; while running or reading there is only the beat */
  const full=!G||paused||['intro','open','end'].includes(G.mode);if(full!==mel)Pix.full(mel=full);update(dt);if($('res').hidden)draw();}
/* ── the end ── */
/* early = the player pressed Finish */
function over(won,early){
  const at=G.i;G.mode='end';Pix.stopMusic();msg();if(won){G.score+=G.hearts*200;Pix.sfx.win();}const sc=Math.round(G.score),hi=store.get(bestKey(),0),nb=sc>hi;if(nb)store.set(bestKey(),sc);
  document.body.classList.remove('playing');$('game').hidden=true;const E=$('res');/* tickets: 10 for all 8 questions; out of hearts 5 or more, by how far it went; stopping early never brings more than that */if(early&&!G.fun)HPW.earn(Math.max(1,Math.ceil(at*9/8)));else HPW.earn(won?Math.ceil(10*G.n/8):G.fun?5:Math.max(Math.ceil(5*G.n/8),Math.ceil(at*9/8)));if(window.HPA&&!G.fun)HPA.game('maze',{won,early,clean:!G.miss.length,gold:won&&cfg.q==='oni'&&cfg.sp==='oni'},$('res'));const hw=early&&HPF.words(at);E.hidden=false;const L=(G.miss.length?G.miss:G.done).slice(0,8);
  E.innerHTML=`<img class="lm" src="${HP.lumi(won||early?'laugh':'happy')}" alt="Lumi"><h2>${won?'You made it!':early?hw.en:'Good try!'}</h2><span class="jp">${ruby(early?hw.jp+' また あそぼうね！':won?'ぜんぶの 門(もん)を とおったよ！':'よく がんばったね！ もういちど いってみよう！')}</span><div class="big">${sc.toLocaleString()}</div>${nb?'<div class="nb">New best! しんきろく！</div>':`<span class="jp">Best さいこうきろく ${hi.toLocaleString()}</span>`}<b>${sc>GOAL()?"You beat Lumi's score!":"Lumi's score: "+GOAL().toLocaleString()}<span class="jp">${ruby(sc>GOAL()?'ルミの スコアに 勝(か)ったよ！':'ルミの スコアを めざそう！')}</span></b>
   <div class="row"><button class="lk-go" id="again">AGAIN${HPW.ON&&cfg.lv==='fun'?`<img class="cn1" src="${HPI.src('coin1')}" alt="1 coin">`:''}<span class="jp">もういちど</span></button><button class="lk-go fun" id="menu">MENU<span class="jp">メニュー</span></button></div>${L.length?`<b>${G.miss.length?'Look at these again':'Your answers'}<span class="jp">${ruby((G.miss.length?'もういちど 見(み)てみよう':'きみの 答(こた)え')+' ・ タップで 聞(き)けるよ')}</span></b><div class="rl">${L.map((q,i)=>`<button data-i="${i}">${q.a[0].ic?`<img src="${HPI.src(q.a[0].ic)}" alt="" width="34">`:''}<span>${HP.esc(q.en)}${PICS()?'':` <em>${HP.esc(q.a[0].t)}</em>`}<span class="jp">${ruby(q.jp)}</span></span>🔊</button>`).join('')}</div>`:''}`;
  setTimeout(()=>{if(!E.hidden)Pix.tune('dash');},won?1500:300);
  E.onclick=e=>{const b=e.target.closest('.rl button');if(b){const q=L[+b.dataset.i];q.say();if(!PICS())setTimeout(()=>{if(!E.hidden)q.a[0].say();},900+q.en.length*62);}};$('again').onclick=()=>{Pix.sfx.tap();play();};$('menu').onclick=()=>{Pix.sfx.tap();menu();};E.scrollTop=0;
}
/* the start pages: welcome → quest → level and Hero */
const LV={easy:['🌱','lk-easy'],mid:['⚔️','lk-normal'],hard:['🔥','lk-hard'],oni:['💀','lk-ext']},QI={words:'word',listen:'listen',which:'think',where:'map',talk:'speak',gap:'pencil',fun:'playinggames'},FROM={words:'小学生(しょうがくせい)から',listen:'小学生(しょうがくせい)から',which:'6年生(ねんせい)から',where:'中学生(ちゅうがくせい)から',talk:'中学生(ちゅうがくせい)から',gap:'中学生(ちゅうがくせい)から'};
let pgNow='home',pgBack='home';
/* a tiny picture of a real maze of each size */
const MINI={},mini=k=>{if(!MINI[k]){const n=SIZE[k],w=W,h=H,r=make(n,n),c=document.createElement('canvas'),x=c.getContext('2d'),m=r.length,z=Math.round(168/m);c.width=c.height=m*z;x.fillStyle='#4f7a3a';x.fillRect(0,0,m*z,m*z);x.fillStyle='#f3dfa6';r.forEach((l,j)=>[...l].forEach((q,i)=>{if(q!=='#')x.fillRect(i*z,j*z,z,z);}));MINI[k]=c.toDataURL();if(w){W=w;H=h;}}return `<img class="mini" src="${MINI[k]}" alt="">`;};
/* one line that says what this question level means */
const WHAT=()=>{const e=cfg.q,v=cfg.lv;if(v==='fun')return'';if(v==='gap')return{easy:'日本語(にほんご)つき',mid:'小学生(しょうがくせい)の 文(ぶん)',hard:'中学生(ちゅうがくせい)の 文(ぶん)',oni:'いちばん むずかしい 文(ぶん)'}[e];
  if(PICS())return{easy:'絵(え)に 名前(なまえ)が ついているよ',mid:'絵(え)だけで えらぼう',hard:'もじは 出(で)ないよ。よく 聞(き)いて！',oni:(v==='words'?'むずかしい ことば。':'')+'もじも ヒントも なし！'}[e];
  if(v==='talk')return{easy:'日本語(にほんご)つき',mid:'英語(えいご)だけ',hard:'むずかしい へんじも 出(で)るよ',oni:'むずかしい へんじ。しつもんは 聞(き)くだけ！'}[e];
  return{easy:'日本語(にほんご)つき',mid:'英語(えいご)だけ',hard:'しつもんは 聞(き)くだけ',oni:'聞(き)くだけ。ヒントも なし！'}[e];};
/* and one line about the maze */
const SAYS=()=>{const f=cfg.lv==='fun',h=n=>f?'':`ハート ${n}つ ・ `;return h(TUNE[cfg.sp].hearts)+{easy:'みちが 短(みじか)くて、ゆっくり',mid:'ちょうど いい はやさ',hard:'広(ひろ)くて はやい！',oni:'いちばん 広(ひろ)くて、いちばん はやい！'}[cfg.sp];};
function page(n){if(n==='coins')pgBack=pgNow==='coins'?pgBack:pgNow;pgNow=n;for(const k of['home','quest','level','coins'])$('p-'+k).hidden=k!==n;opts();if(n==='home')fit();$('p-'+n).scrollTop=0;}
function back(){Pix.sfx.tap();page(pgNow==='coins'?pgBack:pgNow==='level'&&cfg.lv!=='fun'?'quest':'home');}
function menu(){const was=G;G=null;hs=hh='';paused=false;Q.hush();Pix.stopMusic();Pix.duck(false);if(was)Pix.tune('dash');document.body.classList.remove('playing','fun','reading','paused');msg();document.querySelectorAll('.pop').forEach(p=>p.remove());['game','res','card'].forEach(i=>$(i).hidden=true);$('title').hidden=false;$('logo').hidden=false;$('hud').hidden=true;$('tstage').append($('crt'));W=11;H=7;page('home');}
const card=(k,v,on,c,h)=>`<button type="button" class="lk-c ${c}" data-k="${k}" data-v="${v}"${on==null?'':` aria-pressed="${on}"`}>${h}</button>`,named=o=>`${o[1]}<span class="jp">${ruby(o[2])}</span>`,
 qrow=(o,pill)=>`<img src="${HPI.src(QI[o[0]])}" alt=""><div>${named(o)}</div><span class="lk-pill">${pill}</span>`;
function opts(){
  $('quests').innerHTML=OPT.lv.filter(o=>o[0]!=='fun').map(o=>card('lv',o[0],null,'lk-row',qrow(o,ruby(FROM[o[0]])))).join('');
  const o=OPT.lv.find(o=>o[0]===cfg.lv);$('picked').innerHTML=card('back','',null,'lk-row',qrow(o,cfg.lv==='fun'&&HPW.ON?`<img src="${HPI.src('coin1')}" alt="coin">1`:ruby('変(か)える')));
  $('levels').innerHTML=OPT.q.map(o=>card('q',o[0],o[0]===cfg.q,'lk-lv '+LV[o[0]][1],`<i>${LV[o[0]][0]}</i>${named(o)}`)).join('');$('qbox').hidden=cfg.lv==='fun';
  $('sizes').innerHTML=OPT.sp.map(o=>card('sp',o[0],o[0]===cfg.sp,'lk-lv '+LV[o[0]][1],`<i>${mini(o[0])}</i>${named(o)}`)).join('');$('qwhat').innerHTML=ruby(WHAT());$('mwhat').innerHTML=ruby(SAYS());
  $('lens').innerHTML=OPT.n.map(o=>card('n',o[0],o[0]===cfg.n,'lk-len',named(o))).join('');$('lenbox').hidden=cfg.lv==='fun';
  $('heroes').innerHTML=OPT.hero.map(o=>card('hero',o[0],o[0]===cfg.hero,'hero',`<canvas class="spr" width="132" height="132"></canvas><div>${named(o)}</div>`)).join('');A.ready(()=>document.querySelectorAll('#heroes [data-v]').forEach(b=>{const x=b.querySelector('canvas').getContext('2d');x.setTransform(3,0,0,3,0,0);x.clearRect(0,0,44,44);x.imageSmoothingQuality='high';A.person(x,b.dataset.v,'down',0,22,43);if(window.HPHero)b.querySelector('div').firstChild.data=HPHero.name(b.dataset.v);}));
  $('hi').textContent=store.get(bestKey(),0).toLocaleString();$('lu').textContent=GOAL().toLocaleString();$('dcoin').textContent=HPW.daily()?'+1':'つかったよ';HPW.paint();(store.set('hp-hero',cfg.hero),store.set('hp-maze-cfg',cfg));}
document.querySelectorAll('[data-r]').forEach(e=>e.innerHTML=ruby(e.dataset.r));document.querySelectorAll('img[data-i]').forEach(e=>e.src=HPI.src(e.dataset.i));
$('title').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{k,v,go,w}=b.dataset;
  if(w){Pix.sfx.tap();if(pgNow!=='coins')page('coins');}
  else if(go){if(go==='quest'){Pix.sfx.tap();if(cfg.lv==='fun')cfg.lv=store.get('hp-maze-q','words');page('quest');}else back();}
  else if(k==='back')back();
  else if(k){Pix.sfx.tap();cfg[k]=v;if(k==='lv'){store.set('hp-maze-q',v);page('level');}else{opts();const n=document.querySelector(`#p-level [data-k="${k}"][data-v="${v}"]`);if(n)n.focus({preventScroll:true});}}});
if(!HPW.ON){const p=$('funb').querySelector('.lk-pill');p.className='lk-pill free';p.textContent='FREE';}
$('funb').onclick=()=>{Pix.sfx.tap();cfg.lv='fun';page('level');};
/* Maze Tag costs a coin when coins are on. No coin: show how to get one */
function play(){if(cfg.lv==='fun'&&!HPW.spend(1)){Pix.sfx.tap();if($('title').hidden)menu();page('coins');return;}begin();}
$('go').onclick=play;$('quit').onclick=()=>setPause(true);
/* stop now and keep the score. Nothing won yet: straight to the menu */
function finish(){if(!G||G.mode==='end')return;document.body.classList.remove('reading','paused');paused=false;$('pause').hidden=true;$('card').hidden=true;Pix.duck(false);if(G.score<1&&!G.i)return menu();over(false,true);}
function setPause(on){if(!G||G.mode==='end')return;paused=on;$('pause').hidden=!on;document.body.classList.toggle('paused',on);if(on){Q.hush();$('resume').focus();}Pix.duck(!on&&G.mode==='card');}
$('resume').onclick=()=>setPause(false);$('leave').onclick=()=>{setPause(false);finish();};$('fin').onclick=()=>{if(!G||G.mode==='end')return;setPause(true);$('pause').hidden=true;HPF.ask(finish,()=>setPause(false));};document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.mode!=='card'&&!HPF.open)setPause(true);});
function snds(){document.querySelectorAll('[data-snd]').forEach(b=>{const k=b.dataset.snd,on=k==='all'?HP.snd.sfx||HP.snd.music:HP.snd[k];b.classList.toggle('off',!on);b.setAttribute('aria-pressed',on);if(k==='all')b.textContent=on?'🔊':'🔇';});}
document.querySelectorAll('[data-snd]').forEach(b=>b.onclick=()=>{const k=b.dataset.snd;if(k==='all'){const on=!(HP.snd.sfx||HP.snd.music);HP.snd.sfx=HP.snd.voice=HP.snd.music=on;}else{HP.snd[k]=!HP.snd[k];if(k==='sfx')HP.snd.voice=HP.snd.sfx;}store.set('hp-kit-sound',HP.snd);snds();Pix.refresh();Pix.sfx.tap();});snds();
$('ask').onclick=()=>{if(G&&!paused)G.q.say();};$('signs').onclick=e=>{const b=e.target.closest('.sign');if(b&&G&&!PICS()&&cfg.lv!=='gap')G.gates[+b.dataset.i].say();};
/* arrow keys · thumb pad · swipe · tap a place */
const KEY={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'};
const down=[];addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p')return setPause(!paused);const d=KEY[e.key];if(!d||!G||paused||G.mode==='card'||G.mode==='end')return;e.preventDefault();if(!e.repeat){if(!down.includes(d))down.push(d);G.held=d;steer(d);}});addEventListener('keyup',e=>{const d=KEY[e.key],i=down.indexOf(d);if(i>=0)down.splice(i,1);if(G&&d===G.held){G.held=down[down.length-1]||null;if(G.held)steer(G.held);}});
/* one thumb stick for the arrow pad and the maze: after the first touch, a small slide in any direction turns the Hero,
   wherever the thumb is. The centre follows the thumb, so a turn never needs a long reach */
const st=$('stage'),SLIDE=9;let sk=null;
const lamp=d=>pad.querySelectorAll('i').forEach(i=>i.classList.toggle('on',!!d&&i.classList.contains(d))),
 turn=d=>{sk.d=d;if(G)G.held=d;steer(d);lamp(d);},
 slide=e=>{if(!sk||sk.id!==e.pointerId)return;const x=e.clientX-sk.x,y=e.clientY-sk.y,a=Math.abs(x),b=Math.abs(y),n=Math.hypot(x,y);if(n<(sk.pad||sk.d?SLIDE:13))return;
  if(Math.max(a,b)>Math.min(a,b)*1.2){const d=a>b?(x>0?'right':'left'):(y>0?'down':'up');if(d!==sk.d)turn(d);}
  sk.x=e.clientX-x/n*SLIDE;sk.y=e.clientY-y/n*SLIDE;},
 lift=e=>{if(!sk||sk.id!==e.pointerId)return;sk=null;if(G)G.held=null;lamp();};
pad.addEventListener('pointerdown',e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId);}catch(_){}sk={id:e.pointerId,x:e.clientX,y:e.clientY,d:null,pad:1};
 const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/r.width,y=(e.clientY-r.top-r.height/2)/r.height;if(Math.abs(x)>.165||Math.abs(y)>.04)turn(Math.abs(x)>.165?(x>0?'right':'left'):(y>0?'down':'up'));});
st.addEventListener('pointerdown',e=>{sk={id:e.pointerId,x:e.clientX,y:e.clientY,d:null};try{st.setPointerCapture(e.pointerId);}catch(_){}});
for(const el of[pad,st]){el.addEventListener('pointermove',slide);el.addEventListener('pointercancel',lift);}
pad.addEventListener('pointerup',lift);
st.addEventListener('pointerup',e=>{if(sk&&!sk.d&&G&&!paused){const r=cv.getBoundingClientRect(),k=(W*T-CX*2)/r.width,x=Math.floor(((e.clientX-r.left)*k+CX)/T),y=Math.floor(((e.clientY-r.top)*(H*T-CB)/r.height-TOP)/T);if(x>=0&&y>=0&&x<W&&y<H){const n=corners().find(q=>Math.abs(q%W-x)<2&&Math.abs((q/W|0)-y)<2);goTo(n||y*W+x);}}lift(e);});
document.addEventListener('contextmenu',e=>{if(document.body.classList.contains('playing'))e.preventDefault();});
menu();if(HPW.ON&&location.hash==='#coins')page('coins');requestAnimationFrame(frame);
/* music needs a first touch */addEventListener('pointerup',()=>{if(!G&&!$('title').hidden)Pix.tune('dash');},{once:true});
/* what everything does */
function how(on){const E=$('how');E.hidden=!on;if(!on)return;const row=(id,en,tag,txt,jp)=>`<li><i>${id==='lumi'?`<img src="${HP.lumi('laugh')}" alt="">`:id==='heart'?'<img src="/sneak-peek/icons/ui/heart_red.webp" alt="">':`<canvas data-p="${id}" width="132" height="132"></canvas>`}</i><div><b>${en}</b>${tag?`<em>${tag}</em>`:''}<p>${txt}</p><span class="jp">${ruby(jp)}</span></div></li>`;
  E.innerHTML=`<div class="cn">How to play<span class="jp">あそびかた</span></div><p class="h1st">Listen to the question. Run to the right answer!<span class="jp">${ruby('しつもんを 聞(き)いて、正(ただ)しい 答(こた)えまで 走(はし)ろう！')}</span></p><ul>${row('pad','Move','','Hold an arrow to run. You can also slide a finger on the maze, or tap a place.','やじるしを おしつづけると 走(はし)るよ。めいろを 指(ゆび)で なぞっても、行(い)きたい ところを タップしても OK！')}${row('heart','Hearts','','A wrong answer or getting caught costs one heart.','まちがえたり、つかまったり すると ハートが 1つ へるよ。')}${row('fog','Foggies','Quest','Little pieces of the purple fog. Don’t let them catch you!','紫(むらさき)の もやから 生(う)まれた、小(ちい)さな フォギーたち。つかまらないように にげよう！')}${row('gem','Crystal shards','','10 points each. Take them all for 300 more!','1つ 10点(てん)。ぜんぶ とると ＋300点(てん)！')}${row('lamp','Magic lantern','','Everyone falls asleep! Touch a sleeper: 200 points, and it disappears for a while.','みんな ねむるよ！ ねている あいてに さわると ＋200点(てん)。しばらく きえるよ。')}${row('chest','Treasure chest','','Maze Tag: 500 points. Quest: one heart back, or 300 points if your hearts are full.','「めいろ おにごっこ」では 500点(てん)。「えいごに ちょうせん」では ハートが 1つ もどるよ。ハートが まんたんなら 300点(てん)！')}${row('safe','Safe corners','Maze Tag','Nobody can catch you here, and everyone turns back. The side you came in by then locks for 5 seconds.','ここは あんぜん！ みんな もどって いくよ。入(はい)ってきた ほうの 入(い)り口(ぐち)は、5秒間(びょうかん) しまるよ。')}${row('lumi','Lumi','Maze Tag','They chase her, not you! Bump into her for a heart (up to 5), then 500 points.','みんなが、きみじゃなくて ルミを おいかけるよ。ルミに タッチすると ハート ＋1（5つまで）！ ハートが いっぱいなら 500点(てん)！')}</ul><button class="go" id="hok">OK!</button>`;
  E.querySelectorAll('canvas').forEach(c=>{const x=c.getContext('2d'),p=c.dataset.p;x.imageSmoothingEnabled=false;const im={gem:GEM[1][1],lamp:LAMP,chest:CHEST}[p],k=p==='gem'?10:6;if(p==='pad'){for(const[a,b,q]of[[48,4,0],[88,46,1],[48,88,2],[8,46,3]]){x.fillStyle='#5a3f98';x.beginPath();x.roundRect(a,b,38,38,9);x.fill();x.save();x.translate(a+19,b+19);x.rotate(q*Math.PI/2);x.fillStyle='#ffd34a';x.beginPath();x.moveTo(0,-10);x.lineTo(11,8);x.lineTo(-11,8);x.fill();x.restore();}}else if(p==='safe'){x.fillStyle='#40242a';x.fillRect(0,44,132,46);x.fillStyle='#2fa35a';x.fillRect(4,48,124,38);x.font="700 36px Fredoka,sans-serif";x.textAlign='center';x.fillStyle='#fff';x.fillText('SAFE',68,82);}else if(p==='fog')A.ready(()=>{x.imageSmoothingEnabled=false;A.foe(x,FOG,0,66,112,{k:2.6});});else if(p==='lamp')A.ready(()=>{x.imageSmoothingEnabled=true;A.nap(x,4,0,58,124,{k:2.3});x.imageSmoothingEnabled=false;x.drawImage(im,84,2,48,58);});else x.drawImage(im,66-im.width*k/2,66-im.height*k/2,im.width*k,im.height*k);});
  E.scrollTop=0;$('hok').onclick=()=>{Pix.sfx.tap();how(false);};}
$('howb').onclick=()=>{Pix.sfx.tap();how(true);};$('howp').onclick=()=>{Pix.sfx.tap();how(true);};
if(/[?&]debug/.test(location.search))window.__maze={g:()=>G,update,round2:place,make,corners,TUNE,cfg,goTo,lumiRun,world:k=>{world(k);round();},round,way,begin,over,draw,frame,setPause,size:()=>[W,H]};
})();
