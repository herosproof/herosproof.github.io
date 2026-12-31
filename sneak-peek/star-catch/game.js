/* Star Catch: break the wall with a ball of light, and catch only the right pieces */
(function(){'use strict';
const{$,ruby,shuffle,store,calm,esc}=HP,A=HPArt,sfx=Pix.sfx;
const MODE=[['abc','abc','ABC','アルファベット'],['color','palette','Colors','色(いろ)'],['word','picture','Words','聞(き)いて 絵(え)を キャッチ'],['twin','ear','Sound twins','light？ right？']],ABC=[['up','','A → a','小文字(こもじ)を キャッチ'],['low','','a → A','大文字(おおもじ)を キャッチ'],['both','','A と a','りょうほう キャッチ'],['ord','','A B C …','じゅんばんに キャッチ']],SP=[['slow','','Slow','ゆっくり'],['mid','','Normal','ふつう'],['fast','','Fast','はやい']],LEN=[['5','5 walls','みじかい'],['10','10 walls','ふつう']],BALL={slow:150,mid:195,fast:245},FALLS={slow:52,mid:68,fast:88},LIFE={slow:5,mid:5,fast:4},NEED=3;
const TWIN={
 lr:['L / R','「ラ行(ぎょう)」の 音(おと)',[['light','光(ひかり)','right','右(みぎ)'],['long','長(なが)い','wrong','まちがった'],['lock','カギをかける','rock','岩(いわ)'],['lead','みちびく','read','読(よ)む'],['play','遊(あそ)ぶ','pray','いのる'],['glass','コップ','grass','草(くさ)'],['fly','飛(と)ぶ','fry','油(あぶら)であげる'],['cloud','雲(くも)','crowd','人(ひと)ごみ']]],
 bv:['B / V','「バ行(ぎょう)」の 音(おと)',[['best','いちばん良(よ)い','vest','ベスト（ふく）'],['boat','ボート','vote','投票(とうひょう)する'],['berry','ベリー','very','とても'],['ban','禁止(きんし)する','van','ワゴン車(しゃ)'],['base','ベース','vase','花(か)びん']]],
 th:['TH / S','「サ行(ぎょう)」の 音(おと)',[['think','考(かんが)える','sink','しずむ'],['mouth','口(くち)','mouse','ネズミ'],['thick','あつい（ぶあつい）','sick','病気(びょうき)の'],['path','道(みち)','pass','通(とお)る'],['thing','もの','sing','歌(うた)う']]],
 vo:['Vowels','「ア・イ・ウ」の 音(おと)',[['ship','船(ふね)','sheep','ヒツジ'],['hat','ぼうし','hot','暑(あつ)い'],['cap','ぼうし（キャップ）','cup','カップ'],['walk','歩(ある)く','work','働(はたら)く'],['food','食(た)べ物(もの)','foot','足(あし)'],['cat','ネコ','cut','切(き)る'],['bag','かばん','bug','虫(むし)']]],
 num:['Numbers','13 と 30',[['thirteen','13','thirty','30'],['fourteen','14','forty','40'],['fifteen','15','fifty','50'],['sixteen','16','sixty','60'],['eighteen','18','eighty','80']]]};
const COLORS=['red','blue','yellow','green','pink','purple','orange','brown','black','white'],COLJ={red:'赤(あか)',blue:'青(あお)',yellow:'黄色(きいろ)',green:'みどり',pink:'ピンク',purple:'むらさき',orange:'オレンジ',brown:'茶色(ちゃいろ)',black:'黒(くろ)',white:'白(しろ)'},HEX={red:'#e8383c',blue:'#2f6fe0',yellow:'#ffd92e',green:'#35a84c',pink:'#ff9cc8',purple:'#8a4ad0',orange:'#ff8f1f',brown:'#8a5a32',black:'#2a2630',white:'#ffffff'};
const HERO=[['girl','Girl','おんなのこ'],['boy','Boy','おとこのこ']];
const AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),NEAR={B:'DPR',D:'BPO',P:'BDQ',Q:'OPG',M:'NW',N:'MU',U:'VN',V:'UW',W:'VM',E:'FC',F:'ET',C:'GO',G:'CQ',O:'CQ',I:'JT',L:'KT',J:'IG'};
const cfg=Object.assign({mode:'abc',abc:'up',pair:'lr',th:'animals',sp:'slow',len:'5'},store.get('hp-star2',{}));if(!LEN.some(l=>l[0]===cfg.len))cfg.len='5';cfg.hero=store.get('hp-hero','girl')==='boy'?'boy':'girl';let G=null,clk=0,MD=cfg.mode;
const ic=n=>`<img src="${PV.ui(n)}" alt="">`,any=a=>a[Math.random()*a.length|0],some=(a,n)=>shuffle(a).slice(0,n);
/* ---- each wall: the pieces to catch (ok), the pieces to leave (no), what Lumi says, what is written ---- */
function rounds(m,sub,N){
  if(m==='abc'){const half=any([0,13]),run=sub==='ord'?AZ.slice(half,half+N):some(AZ,N),f=sub==='low'?x=>x:x=>x.toLowerCase();return run.map((c,i)=>{const bad=AZ.filter(x=>x!==c&&!((c==='I'&&x==='L')||(c==='L'&&x==='I'))),L=[...new Set([...[...(NEAR[c]||'')].filter(x=>bad.includes(x)),...shuffle(bad)])].slice(0,7),big=sub==='both'||sub==='ord'?x=>[{t:x},{t:x.toLowerCase()}]:x=>[{t:f(x)}];
    return{ok:big(c),no:L.flatMap(big),say:()=>PV.letter(c.toLowerCase()),want:sub==='ord'?(i?run.slice(Math.max(0,i-3),i).join(' ')+' ':'')+'<u>?</u>':sub==='both'?`${c} ${c.toLowerCase()}`:`${sub==='up'?c:c.toLowerCase()} → <u>?</u>`,en:c+' '+c.toLowerCase(),jp:''};});}
  if(m==='color')return some(COLORS,N).map(c=>({ok:[{c}],no:some(COLORS.filter(x=>x!==c),6).map(c=>({c})),say:()=>PV.say(c),want:c,hide:cfg.sp!=='slow',en:c,jp:COLJ[c],sw:HEX[c]}));
  if(m==='word'){const l=DATA.find(t=>t.id===sub).w,run=some(l,N);while(run.length<N)run.push(any(l.filter(x=>x!==run[run.length-1])));return run.map(o=>({ok:[{o}],no:some(l.filter(x=>x!==o&&x.p!==o.p),5).map(o=>({o})),say:()=>PV.say(o.en),want:o.en,hide:true,en:o.en,jp:o.jp,o}));}
  const T=TWIN[sub][2],run=[];while(run.length<N)run.push(...shuffle(T));return run.slice(0,N).map(p=>{const k=Math.random()<.5?0:2,j=2-k,v=t=>PV.both(p[0],p[2])?PV.say(t):PV.tts(t);return{ok:[{t:p[k]}],no:[{t:p[j]}],say:()=>v(p[k]),both:()=>v(p[j]),want:p[k],hide:true,en:p[k],jp:p[k+1],other:p[j]};});}
/* ---- the field. 1 = one game pixel; the Hero is 43 high ---- */
const cv=$('cv'),g=cv.getContext('2d');let Z=3,K=1,last=0,W=270,H=320,bg=null,bk='';
const PLACE={abc:'tower',color:'meadow',word:'market',twin:'cave'};
function size(){const q=cv.parentElement,r=q.getBoundingClientRect(),near=q.id==='show';if(!r.width||!r.height)return;const h=r.height-8,w=r.width-8;K=near?h/138:Math.min(w/270,h/(w>h*1.2?262:300));W=Math.round(w/K);H=Math.round(h/K);Z=Math.max(1.5,Math.min(12,K*(devicePixelRatio||1)));const cw=Math.round(W*Z),ch=Math.round(H*Z);if(cv.width!==cw||cv.height!==ch){const o=G&&G.B&&G.fw&&G.fw!==W;cv.width=cw;cv.height=ch;if(o)refit();if(last)draw();}}
new ResizeObserver(size).observe($('field'));new ResizeObserver(size).observe($('show'));
const GY=()=>H-15,PY=()=>GY()-49,shade=(x,y,r)=>{g.fillStyle='rgba(14,8,36,.4)';g.beginPath();g.ellipse(x,y,r,r*.32,0,0,7);g.fill();};
/* a painted place: the floor of the picture lies under the Hero's feet */
function back(n){const m=A.scene(n),key=n+W+'_'+H+'_'+Z+!!m;if(bk===key)return bg;bk=key;bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const x=bg.getContext('2d');x.scale(Z,Z);x.fillStyle='#2f2272';x.fillRect(0,0,W,H);if(m){const F=n==='harbour'?.74:.82,ih=Math.max(GY()/F,W*9/16),iw=ih*16/9;x.imageSmoothingQuality='high';x.drawImage(m,(W-iw)/2,GY()-F*ih,iw,ih);const d=x.createLinearGradient(0,0,0,H);d.addColorStop(0,'rgba(22,10,54,.5)');d.addColorStop(.72,'rgba(22,10,54,.3)');d.addColorStop(.86,'rgba(22,10,54,0)');x.fillStyle=d;x.fillRect(0,0,W,H);}return bg;}
/* soft round light */
const LT={};function light(x,y,rad,c,a){let q=LT[c];if(!q){q=LT[c]=document.createElement('canvas');q.width=q.height=64;const k=q.getContext('2d'),d=k.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,c);d.addColorStop(.35,c+'aa');d.addColorStop(1,c+'00');k.fillStyle=d;k.fillRect(0,0,64,64);}g.globalAlpha=Math.max(0,Math.min(1,a));g.drawImage(q,x-rad,y-rad,rad*2,rad*2);g.globalAlpha=1;}
function heart(x,y,z,a){g.save();g.globalAlpha=a;g.translate(x,y);g.scale(z/5,z/5);g.beginPath();g.moveTo(0,5);g.bezierCurveTo(-9,-1,-5,-8,0,-3);g.bezierCurveTo(5,-8,9,-1,0,5);g.closePath();g.fillStyle='#ff6f9c';g.strokeStyle='#7a1f4a';g.lineWidth=1.6;g.fill();g.stroke();g.restore();}
/* a four-pointed glint */
function glint(x,y,rad,c,rot,a){g.save();g.globalAlpha=Math.max(0,Math.min(1,a));g.translate(x,y);g.rotate(rot||0);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const q=i%2?rad*.24:rad,b=i*Math.PI/4;g.lineTo(Math.cos(b)*q,Math.sin(b)*q);}g.closePath();g.fill();g.restore();}
const PU='#8a3df0',LI='#d9b8ff',GO='#ffb02e',YE='#ffe680',WH='#ffffff';
const pics={},pic=n=>{let m=pics[n];if(!m){m=pics[n]=new Image();m.src=PV.word(n);}return m.complete&&m.naturalWidth?m:null;};
const burst=[],pops=[],bits=[];function shower(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=25+Math.random()*80;burst.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,t:.5+Math.random()*.6,r:2+Math.random()*3,c:[LI,WH,GO,YE][i%4],w:Math.random()*6});}}
/* ---- the wall: every tile is a piece that can be caught. Tile = {x,y,w,h, d what is on it, ok, k: magic '' boom wide multi heart} ---- */
const HUES=[['#ffd0ea','#f088c4','#b0488c','#6a2060'],['#d6c2ff','#9a74f0','#6440b8','#3a2078'],['#c4ecff','#62bdf0','#2c78bc','#184878'],['#c8f8d8','#5ed08c','#2c8a58','#175238'],['#fff0b0','#ffc548','#c07a18','#74430c'],['#ffd8b8','#ff9a58','#c05a24','#6e2c10']];
const mix=(h,t,a)=>{const n=parseInt(h.slice(1),16),q=[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(t-v)*a));return`rgb(${q})`;},CK={};
const tone=c=>CK[c]||(CK[c]=[mix(HEX[c],255,.45),HEX[c],mix(HEX[c],0,.28),mix(HEX[c],0,.62)]);
const TS={abc:[31,22,6],color:[31,20,6],word:[42,34,4],twin:[52,22,6]};
const SHAPE=[()=>1,(c,q)=>(c+q)%4!==3,(c,q,n)=>Math.abs(c-(n-1)/2)<n/2-(q>3?q-3:0),(c,q)=>q%3!==2||c%2===0,(c,q,n)=>c!==(n>>1)||q%2,(c,q,n)=>Math.abs(Math.abs(c-(n-1)/2)-n/4)+Math.abs(q-2)*.5<n/4+.6];
function grid(m){const[a,h,r]=TS[m],n=Math.max(4,Math.floor((W-10)/a)),cw=(W-10)/n;return{n,cw,h,r:H<290?Math.max(3,r-1):r};}
const face=(r,m)=>{const p=m==='twin'?.5:.3,ok=Math.random()<p;return{d:any(ok?r.ok:r.no),ok};};
function wall(r,m,i){const{n,cw,h,r:R}=grid(m),P=SHAPE[i%SHAPE.length],B=[];for(let q=0;q<R;q++)for(let c=0;c<n;c++)if(P(c,q,n))B.push(Object.assign({x:5+c*cw+.7,y:7+q*(h+1.4),w:cw-1.4,h,c:q%6,k:'',at:clk+q*.06+c*.02},face(r,m)));
  const least=NEED+3;shuffle(B.filter(b=>!b.ok)).slice(0,Math.max(0,least-B.filter(b=>b.ok).length)).forEach(b=>{b.ok=true;b.d=any(r.ok);});return B;}
/* the screen was turned: the tiles move to their new places */
function refit(){const k=W/G.fw;G.fw=W;for(const b of G.B){b.x=5+(b.x-5)*k;b.w*=k;}for(const p of[...G.P,...G.balls])p.x*=k;}
function tile(x,y,w,h,d,hue,o){const C=d&&d.c?tone(d.c):HUES[hue],lit=o&&o.hit;g.fillStyle=C[3];g.fillRect(x-.7,y-.7,w+1.4,h+1.4);g.fillStyle=lit?'#fff':C[1];g.fillRect(x,y,w,h);g.fillStyle=C[0];g.fillRect(x,y,w,1.6);g.fillRect(x,y,1.6,h);g.fillStyle=C[2];g.fillRect(x,y+h-1.8,w,1.8);g.fillRect(x+w-1.8,y+1,1.8,h-1);
  if(d&&d.c){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x+4,y+3.6,5,1.8);return;}
  g.fillStyle=lit?'#fff':'#fff9ea';g.fillRect(x+2.6,y+2.6,w-5.2,h-5.6);if(!d)return;
  if(d.t){let z=Math.min(h*.86,(w-5)/Math.max(1,d.t.length)*1.78);g.font=`700 ${z}px 'Comic Relief',Fredoka,sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#33204f';g.fillText(d.t,x+w/2,y+h/2+z*(d.t.length>1||/[gjpqy]/.test(d.t)?.2:.31));}
  else if(d.o){const m=pic(d.o.p),z=Math.min(w-6,h-6);if(m){g.imageSmoothingQuality='high';g.drawImage(m,x+(w-z)/2,y+(h-z)/2,z,z);}}}
/* magic tiles: always good to catch */
const MH={boom:0,wide:4,multi:2,heart:0};
function icon(k,x,y,p){g.save();g.translate(x,y);g.scale(p,p);if(k==='boom'){glint(0,0,8,'#ff8a2a',clk,1);glint(0,0,6,YE,clk+.8,1);}else if(k==='heart')heart(0,0,5.6,1);else if(k==='wide'){g.fillStyle='#5a2f10';g.fillRect(-9,-2.6,18,5.2);g.fillStyle='#ffd34a';g.fillRect(-7.8,-1.4,15.6,2.8);}else for(const a of[-5.6,0,5.6]){g.fillStyle='#12386a';g.beginPath();g.arc(a,0,3.2,0,7);g.fill();g.fillStyle='#8fd8ff';g.beginPath();g.arc(a,0,2.1,0,7);g.fill();}g.restore();}
function block(b){const u=clk-b.at;if(u<0)return;const e=calm?1:Math.min(1,u/.26),y=b.y-(1-e)*(1-e)*50;g.globalAlpha=e;if(b.k){tile(b.x,y,b.w,b.h,null,MH[b.k]);icon(b.k,b.x+b.w/2,y+b.h/2,(calm?1:1+Math.sin(clk*6+b.x)*.1)*Math.min(1,b.h/22));}else tile(b.x,y,b.w,b.h,b.d,b.c);g.globalAlpha=1;if(b.ok&&G&&cfg.sp==='slow'&&clk-G.t0>14&&!calm)glint(b.x+b.w-3,b.y+3,4+2*Math.sin(clk*5),WH,clk,1);}
/* ---- shield, ball, pieces ---- */
const PW=S=>clk<(S.wide||0)?78:cfg.sp==='slow'?54:cfg.sp==='fast'?42:48,R0=4;
function shield(S){const w=PW(S),x=S.x*W,y=PY(),b=Math.max(0,1-(clk-(S.bump||-9))/.16)*2;g.save();g.translate(x,y+b);g.lineCap='round';for(const[c,l]of[['#2c1060',7.4],['#9a6cff',5.4],['#ffe48a',2.3]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(-w/2+3,2);g.quadraticCurveTo(0,-2.6,w/2-3,2);g.stroke();}glint(-w/2+2,2,5,YE,clk*2,1);glint(w/2-2,2,5,YE,-clk*2,1);g.restore();}
function ball(b){if(!calm&&b.tr)b.tr.forEach((p,i)=>glint(p[0],p[1],1.4+i*.45,[LI,YE,GO][i%3],clk*5+i,i/b.tr.length*.7));light(b.x,b.y,13,PU,.85);light(b.x,b.y,9,GO,1);g.fillStyle='#5a2a90';g.beginPath();g.arc(b.x,b.y,R0+1,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(b.x,b.y,R0,0,7);g.fill();g.fillStyle='#ffe99a';g.beginPath();g.arc(b.x+.6,b.y+.8,R0*.6,0,7);g.fill();}
function piece(p){g.save();g.globalAlpha=p.a==null?1:p.a;light(p.x,p.y,Math.max(p.w,p.h)*.85,'#ffffff',.5*(p.a==null?1:p.a));g.globalAlpha=p.a==null?1:p.a;g.translate(p.x,p.y+(calm?0:Math.sin(clk*5+p.q)*.8));if(!calm)g.rotate(Math.sin(clk*3+p.q)*.09);if(p.k){tile(-p.w/2,-p.h/2,p.w,p.h,null,MH[p.k]);icon(p.k,0,0,Math.min(1,p.h/20));}else tile(-p.w/2,-p.h/2,p.w,p.h,p.d,p.c);g.restore();}
function draw(){const S=G||DEMO,sk=!calm&&clk-(S.quake||-9)<.25?(1-(clk-S.quake)/.25)*2.4:0;g.setTransform(1,0,0,1,0,0);g.drawImage(back(S.place),0,0);g.setTransform(Z,0,0,Z,Math.sin(clk*90)*sk*Z,Math.cos(clk*77)*sk*Z);
  for(const b of S.B)block(b);const x=S.x*W,y=GY(),since=v=>v==null?99:clk-v,yay=since(S.yay),oops=since(S.oops);shade(x,y,10);
  {const w=PW(S),y0=PY()-5;light(x,y0,w*.5,PU,.75);light(x,y0,w*.3,GO,.5);}
  if(yay<1.2){const t=yay%1.1;A.fight(g,S.hero,calm||t>.45?10:11,x,y-(calm||t>.45?0:Math.sin(t/.45*3.14)*9),{flip:S.dir<0});}
  else if(oops<.8)A.fight(g,S.hero,9,x+(calm?0:Math.sin(clk*40)*1.5),y,{flip:S.dir<0});
  else if(Math.abs(S.vx||0)>.04)A.person(g,S.hero,S.dir<0?'left':'right',(clk*9|0)%4,x,y);
  else if(!A.fight(g,S.hero,2+(calm?0:(clk*2|0)%2),x,y,{flip:S.dir<0}))A.person(g,S.hero,'down',0,x,y);
  shield(S);for(const p of S.P)piece(p);for(const b of S.balls)ball(b);
  for(const p of bits){g.save();g.globalAlpha=Math.min(1,p.t*2.5);g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/2,p.s,p.s*.7);g.restore();}
  for(const p of burst)glint(p.x,p.y,p.r*(.7+.3*Math.sin(clk*14+p.w)),p.c,p.w+clk*2,Math.min(1,p.t*1.8));
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(const p of pops){const u=clk-p.at;g.globalAlpha=Math.max(0,Math.min(1,(1-u/.9)*2));g.font=`700 ${p.z}px Fredoka,sans-serif`;g.lineWidth=3.4;g.strokeStyle='#4a2080';g.strokeText(p.t,p.x,p.y-u*20);g.fillStyle=p.c;g.fillText(p.t,p.x,p.y-u*20);}g.globalAlpha=1;}
const pop=(t,x,y,z,c)=>pops.push({t,x:Math.max(26,Math.min(W-26,x)),y,z:z||12,c:c||YE,at:clk});
function crumble(b,n){const C=b.d&&b.d.c&&!b.k?tone(b.d.c):HUES[b.k?MH[b.k]:b.c];for(let i=0;i<(n||6);i++)bits.push({x:b.x+Math.random()*b.w,y:b.y+Math.random()*b.h,vx:(Math.random()-.5)*110,vy:-20-Math.random()*70,s:2.4+Math.random()*3.6,a:Math.random()*6,w:(Math.random()-.5)*14,t:.4+Math.random()*.4,c:C[i%3]});}
/* ---- one tile breaks: its piece falls ---- */
function smash(S,b){const i=S.B.indexOf(b);if(i<0)return;S.B.splice(i,1);S.combo++;crumble(b);S.on&&S.on('tile',b);const x=b.x+b.w/2,y=b.y+b.h/2;
  if(b.k==='boom'){S.quake=clk;shower(x,y,20);S.B.filter(o=>Math.hypot(o.x+o.w/2-x,o.y+o.h/2-y)<40).forEach(o=>smash(S,o));return;}
  S.P.push({d:b.d,ok:b.ok,k:b.k,c:b.c,x,y,w:Math.min(b.w,b.d&&b.d.t&&b.d.t.length>1?b.w:b.h*1.12),h:b.h*.94,at:clk,q:Math.random()*6});}
function aim2(b,v,a){b.vx=Math.sin(a)*v;b.vy=-Math.cos(a)*v;}
function physics(S,dt,v){const w=PW(S),px=S.x*W,py=PY(),R=R0,at=b=>S.B.find(o=>clk-o.at>.2&&b.x>o.x-R&&b.x<o.x+o.w+R&&b.y>o.y-R&&b.y<o.y+o.h+R);
  for(let i=S.balls.length;i--;){const b=S.balls[i];if(b.hold){b.x=px;b.y=py-R-3;b.tr=[];continue;}const n=Math.max(1,Math.ceil(v*dt/2.4)),h=dt/n;for(let q=0;q<n;q++){
      b.x+=b.vx*h;if(b.x<R&&b.vx<0||b.x>W-R&&b.vx>0){b.vx*=-1;S.on&&S.on('side');}let o=at(b);if(o){b.x-=b.vx*h;b.vx*=-1;smash(S,o);}
      b.y+=b.vy*h;if(b.y<R&&b.vy<0){b.vy*=-1;S.on&&S.on('side');}o=at(b);if(o){b.y-=b.vy*h;b.vy*=-1;smash(S,o);}
      if(b.vy>0&&b.y>py-R-1&&b.y<py+7&&Math.abs(b.x-px)<w/2+R){let a=Math.max(-1,Math.min(1,(b.x-px)/(w/2)))*1.05;const t=S.help&&S.help();if(t){a=Math.max(-1.1,Math.min(1.1,Math.atan2(t.x+t.w/2-b.x,b.y-(t.y+t.h))));}if(Math.abs(a)<.09)a=(Math.random()<.5?-1:1)*.12;aim2(b,v,a);b.y=py-R-1;S.bump=clk;S.combo=0;S.on&&S.on('shield');}}
    if(Math.abs(b.vy)<v*.24)b.vy=(b.vy<0?-1:1)*v*.32;const k=v/Math.hypot(b.vx,b.vy);b.vx*=k;b.vy*=k;b.tr=[...(b.tr||[]),[b.x,b.y]].slice(-9);if(b.y>H+8){S.balls.splice(i,1);S.on&&S.on('drop',b);}}}
/* the film on the first page */
const DEMO={place:'tower',hero:cfg.hero,x:.5,dir:1,P:[],B:[],balls:[],combo:0,k:0};
function demo(dt){const D=DEMO;D.hero=cfg.hero;if(D.W!==W||D.B.length<D.n0*.45){D.W=W;const r=rounds('abc','low',1)[0];D.k++;D.P=[];D.B=wall(r,'abc',D.k).filter(b=>b.y<50);D.n0=D.B.length;}
  if(!D.balls.length){D.balls=[{x:D.x*W,y:PY()-8}];aim2(D.balls[0],105,.6);}const b=D.balls[0];move(D,(b.x+Math.sin(clk*2)*12)/W,dt);physics(D,dt,105);for(const p of D.P){p.y+=dt*40;if(!p.off&&p.y>PY()&&Math.abs(p.x-D.x*W)<22){p.off=1;shower(p.x,p.y,8);}}D.P=D.P.filter(p=>!p.off&&p.y<H+20);}
function move(S,to,dt){const lim=19/W,o=S.x;to=Math.max(lim,Math.min(1-lim,to));const d=to-S.x,v=Math.min(Math.abs(d),dt*Math.max(1.1,Math.abs(d)*16));S.x+=Math.sign(d)*v;S.vx=(S.x-o)/Math.max(dt,.001);if(Math.abs(d)>.012)S.dir=Math.sign(d);}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-last)/1000);last=now;if(document.hidden||HPF.open||!$('how').hidden)return;clk+=dt;for(let i=burst.length;i--;){const p=burst[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dt;if((p.t-=dt)<=0)burst.splice(i,1);}for(let i=bits.length;i--;){const p=bits[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.a+=p.w*dt;if((p.t-=dt)<=0)bits.splice(i,1);}for(let i=pops.length;i--;)if(clk-pops[i].at>.9)pops.splice(i,1);if(G)tick(dt);else if($('title').hidden)return;else if(!calm)demo(dt);else if(!DEMO.B.length)demo(0);draw();}
/* ---- the game ---- */
const show=id=>{for(const m of['title','pick','game','res'])$(m).hidden=m!==id;};
const wait=(ms,f)=>{const me=G;let left=ms,t=performance.now();const go=()=>{if(G!==me)return;const n=performance.now();if(!HPF.open&&!document.hidden)left-=n-t;t=n;left<=0?f():setTimeout(go,Math.min(100,left+5));};setTimeout(go,40);};
function start(m,sub){HP.ctx();sfx.tap();const rs=rounds(m,sub,+cfg.len),L=LIFE[cfg.sp];G={m,sub,rs,n:rs.length,i:0,place:PLACE[m],hero:cfg.hero,P:[],B:[],balls:[],combo:0,pts:0,streak:0,life:L,max:L,x:.5,tx:.5,dir:1,lost:0,got:0,miss:[],log:[],run:false,on:event,t0:0,help:()=>clk-G.t0>9?any(G.B.filter(b=>b.ok)):null};$('field').prepend(cv);show('game');size();G.fw=W;Pix.tune(['lantern','skip','lantern','dash'][['abc','color','word','twin'].indexOf(m)]);Pix.duck(true);hud();$('want').innerHTML='';lumi('neutral');note('','');wait(350,next);}
const lumi=n=>{const i=$('lf');i.src=i.src.replace(/\w+\.webp/,n+'.webp');};
function hud(){$('round').innerHTML=`<b>${Math.min(G.i+1,G.n)}</b>/${G.n}`;$('round').setAttribute('aria-label',`${Math.min(G.i+1,G.n)} of ${G.n}`);$('pts').textContent=G.pts;$('hearts').innerHTML=Array.from({length:G.max},(_,i)=>`<img src="${PV.ui('heart')}" class="${i<G.life?'':'off'}" alt="">`).join('');$('hearts').setAttribute('aria-label',G.life+' hearts');$('got').innerHTML=Array.from({length:NEED},(_,i)=>`<i class="${i<G.got?'on':''}"></i>`).join('');}
const want=on=>{const r=G.r;$('want').innerHTML='<span>'+(r.hide&&!on?'<u>?</u>':r.want.includes('<u>')&&on?esc(r.en):r.want)+'</span>'+(on&&r.jp?`<small>${ruby(r.jp)}</small>`:'');};
function note(a,b,c){$('note').className=c||'';$('note').innerHTML=a+(b?`<span class="jp">${ruby(b)}</span>`:'');}
const RULE={abc:['Catch this letter!','この 文字(もじ)だけ キャッチ！'],ord:['Catch the next letter!','つぎの 文字(もじ)だけ キャッチ！'],color:['Catch the color you hear!','聞(き)こえた 色(いろ)だけ キャッチ！'],word:['Catch the word you hear!','聞(き)こえた ものだけ キャッチ！'],twin:['Catch the word you hear!','聞(き)こえた ことばだけ キャッチ！']};
function next(){G.r=G.rs[G.i];G.got=0;hud();want();lumi('happy');const T=RULE[G.sub==='ord'?'ord':G.m];note(T[0],T[1]);G.B=wall(G.r,G.m,G.i);
  const F=shuffle(G.B.filter(b=>!b.ok)),K=['boom',G.i%2?'multi':'wide'];if(G.life<G.max&&G.i%2)K.push('heart');if(G.B.length>30)K.push(G.i%2?'boom':'multi');K.forEach((k,i)=>{if(F[i]){F[i].k=k;F[i].d=null;}});
  G.P=[];G.combo=0;G.t0=clk;G.run=true;G.balls=[{hold:1}];G.wide=0;sfx.gem();wait(450,()=>{G.r.say();serve();});}
/* the ball waits on the shield for a tap; after a while it flies by itself */
function serve(){G.held=clk;G.tip=true;}
function launch(){if(!G||!G.run||!G.tip||clk-G.held<.25)return;const b=G.balls.find(b=>b.hold);if(!b)return;b.hold=0;G.tip=false;aim2(b,BALL[cfg.sp],(Math.random()<.5?-1:1)*(.2+Math.random()*.4));ting(4);}
/* a short bright note for each tile: higher and higher in a row */
function ting(n){if(!HP.snd.sfx)return;try{const c=HP.ctx(),o=c.createOscillator(),v=c.createGain(),t=c.currentTime,f=523*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,n)]/12);o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(.11,t);v.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(v);v.connect(c.destination);o.start(t);o.stop(t+.2);}catch(e){}}
function event(k,b){if(!G)return;if(k==='tile'){G.pts+=10*Math.min(8,G.combo);$('pts').textContent=G.pts;ting(G.combo-1);if(b.k==='boom')sfx.scare(1);if(G.combo>3)pop('x'+G.combo,b.x+b.w/2,b.y+b.h/2,10+Math.min(8,G.combo),G.combo>6?'#ffb0e0':YE);}
  else if(k==='shield')ting(0);else if(k==='drop'&&!G.balls.length&&G.run)dropped();}
/* the last ball is lost: one heart */
function dropped(){G.combo=0;G.streak=0;hurt('The ball got away!','ボールが おちちゃった！ ハートが 1つ へったよ');if(!G.life)return;wait(700,()=>{if(!G||!G.run)return;G.balls=[{hold:1}];serve();});}
function hurt(a,b){G.life--;G.lost++;G.oops=clk;if(!calm)G.quake=clk;sfx.ouch();pop('−1',G.x*W,PY()-14,18,'#ff8fb0');lumi('shock');note(a,b,'no');hud();if(!G.life){G.run=false;wait(1100,()=>over(false));}}
const since2=()=>G.oops==null?99:clk-G.oops;
function tick(dt){if(G.key)G.tx+=G.key*dt*1.25;G.tx=Math.max(0,Math.min(1,G.tx));move(G,G.tx,dt);const v=BALL[cfg.sp];if(G.run||G.balls.some(b=>b.hold))physics(G,dt,v);if(G.tip&&clk-G.held>3.5)launch();
  const px=G.x*W,w=PW(G);for(const p of G.P){if(p.off)continue;if(p.a!=null){p.a-=dt*2.6;if(p.a<=0)p.off=true;continue;}if(!G.run){p.a=1;continue;}p.y+=dt*FALLS[cfg.sp]*Math.min(1,.25+(clk-p.at)/.5);p.x=Math.max(p.w/2+1,Math.min(W-p.w/2-1,p.x));
    /* a right piece may touch the whole shield; a wrong one only counts when it lands on the Hero */
    const d=Math.abs(p.x-px),good=p.ok||p.k;if(good?p.y>PY()-4&&p.y<GY()-4&&d<w/2+p.w*.3:p.y>PY()+12&&p.y<GY()-6&&d<8+p.w*.12&&since2()>1.3){p.off=true;catchIt(p);if(!G)return;}else if(p.y>H+p.h)p.off=true;}
  G.P=G.P.filter(p=>!p.off);if(G.run)refill();}
/* always enough right tiles: new ones drop into the empty places */
function refill(){const have=G.B.filter(b=>b.ok).length+G.P.filter(p=>p.ok&&p.a==null).length;if(have>=NEED-G.got+1)return;const t=wall(G.r,G.m,0).filter(n=>!G.B.some(b=>Math.abs(b.x-n.x)<4&&Math.abs(b.y-n.y)<4)&&!G.balls.some(b=>Math.abs(b.x-n.x-n.w/2)<n.w&&Math.abs(b.y-n.y-n.h/2)<n.h*1.5));shuffle(t).slice(0,12).forEach((b,i)=>{b.at=clk+i*.04;if(i<5){b.ok=true;b.d=any(G.r.ok);}G.B.push(b);});sfx.gem();}
const miss=()=>{if(!G.miss.includes(G.r))G.miss.push(G.r);};
function catchIt(p){const r=G.r;if(p.k){sfx.power();shower(p.x,p.y,16);G.pts+=50;if(p.k==='wide'){G.wide=clk+12;pop('WIDE!',p.x,p.y-12,16);}else if(p.k==='heart'){G.life=Math.min(G.max,G.life+1);pop('+1',p.x,p.y-12,18,'#ffb0d0');}else{pop('3 BALLS!',p.x,p.y-12,16,'#b8e8ff');const f=G.balls.find(q=>!q.hold);if(f)for(const a of[-.5,.5]){const n={x:f.x,y:f.y};aim2(n,BALL[cfg.sp],Math.atan2(f.vx,-f.vy)+a);G.balls.push(n);}}hud();return;}
  if(!p.ok){G.streak=0;miss();r.slip=1;const what=p.d.t||p.d.c||p.d.o.en;if(r.both)r.both();else if(G.m!=='abc')wait(450,()=>G&&G.run&&r.say());const a=`That was “${esc(what)}”!`;if(cfg.sp==='slow'){sfx.wrong();G.oops=clk;G.pts=Math.max(0,G.pts-50);pop('−50',p.x,p.y-12,16,'#ff8fb0');lumi('troubled');note(a,'ちがう ものは よけてね！','no');hud();}else hurt(a,'ちがう ものを とっちゃった！ ハートが 1つ へったよ');return;}
  G.got++;G.streak++;G.t0=clk;const n=100*Math.min(5,G.streak);G.pts+=n;pop('+'+n,p.x,p.y-12,18);shower(p.x,p.y,22);sfx.right();lumi('laugh');hud();if(G.got<NEED){note(G.streak>2?G.streak+' in a row!':any(['Nice catch!','Yes!','Good!']),G.streak>2?G.streak+'れんぞく！ すごい！':'ナイスキャッチ！','ok');if(G.m!=='abc'||G.got===1)r.say();return;}
  /* the wall is won: what is left of it bursts */
  G.run=false;G.yay=clk;G.log.push(r);window.HPA&&HPA.right(G.m==='abc'?'':r.en,G.m!=='abc'&&r.hide);G.balls=[];want(true);note('Wall clear!','クリア！','ok');sfx.power();r.say();G.B.slice().sort((a,b)=>b.y-a.y||a.x-b.x).forEach((b,i)=>wait(120+i*22,()=>{if(!G)return;const k=G.B.indexOf(b);if(k>=0){G.B.splice(k,1);crumble(b,3);G.pts+=5;$('pts').textContent=G.pts;}}));wait(Math.max(1700,500+G.B.length*22),()=>{G.i++;G.i>=G.n?over(true):next();});}
/* ---- the end ---- */
const best=(m,s,sp)=>['hp-star-best',m,m==='color'?'c':s,sp||cfg.sp].join('-');
function over(won,early){const S=G,b=S.lost,st=won?(b<1?3:b<3?2:1):HPF.stars(S.i,S.n,b<2?2:1),k=best(S.m,S.sub),L=S.miss.length?S.miss:S.log.length?S.log:[S.r];if(won&&st>store.get(k,0))store.set(k,st);const pk=k+'-p3',nb=S.pts>store.get(pk,0);if(nb)store.set(pk,S.pts);HPF.earn(early||!won?S.log.length:S.n,S.n);window.HPA&&HPA.game('star',{won,early,clean:!S.miss.length,gold:won&&S.m==='twin'&&!S.miss.length},$('res'));Pix.stopMusic();Pix.duck(false);G=null;show('res');won?sfx.win():early?sfx.treasure():sfx.over();const E=$('res'),out=!won&&!early;
  E.innerHTML=`<div class="sheet"><img class="lm" src="/sneak-peek/quest-kit/lumi/${won?'laugh':out?'troubled':'happy'}.webp" alt="Lumi"><h2>${won?'Star catcher!':out?'So close!':'Great effort!'}</h2><span class="jp">${ruby(won?'ぜんぶ クリア！ すごい！':out?'ハートが なくなっちゃった… もう一回(いっかい) ちょうせんしよう！':'よく がんばったね！ また あそぼうね！')}</span><div class="stars" role="img" aria-label="${st} of 3 stars">${[1,2,3].map(i=>`<img src="${PV.ui('star')}" class="${i<=st?'':'off'}" alt="">`).join('')}</div><b class="big">${S.pts}</b><span class="jp">${S.log.length} / ${S.n} walls</span>${nb?'<span class="nb">New best! さいこう きろく！</span>':''}
  <div class="row"><button class="lk-go" id="ag">AGAIN<span class="jp">もういちど</span></button><button class="lk-go fun" id="mn">MENU<span class="jp">メニュー</span></button></div>${L.length?`<b>${S.miss.length?'Listen to these again':'You caught'}<span class="jp">${ruby('タップで 音(おと)')}</span></b><div class="ml">${L.map((r,i)=>`<button data-i="${i}">${r.o?`<img src="${PV.word(r.o.p)}" alt="">`:r.sw?`<i class="sw" style="background:${r.sw}"></i>`:''}<span>${esc(r.en)}${r.jp?`<span class="jp">${ruby(r.jp)}</span>`:''}</span><img class="s" src="${PV.ui('sound')}" alt=""></button>`).join('')}</div>`:''}</div>`;E.scrollTop=0;E.onclick=e=>{const b=e.target.closest('[data-i]');if(b)L[+b.dataset.i].say();};$('ag').onclick=()=>start(S.m,S.sub);$('mn').onclick=menu;}
function menu(){G=null;PV.stop();Pix.stopMusic();Pix.duck(false);sfx.tap();show('title');home();}
/* slide a finger or the mouse, or use the arrow keys */
const FD=$('field'),aim=e=>{if(!G)return;const r=FD.getBoundingClientRect();G.tx=(e.clientX-r.left)/r.width;};FD.addEventListener('pointerdown',e=>{aim(e);launch();try{FD.setPointerCapture(e.pointerId);}catch(x){}});FD.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)aim(e);});
const KEY={ArrowLeft:-1,ArrowRight:1,a:-1,d:1};addEventListener('keydown',e=>{if(e.key==='Escape')$('how').hidden=true;if(!G||HPF.open)return;if(KEY[e.key]){e.preventDefault();if(!G.key)G.tx=G.x;G.key=KEY[e.key];}else if((e.key===' '||e.key==='ArrowUp')&&G.r&&e.target===document.body){e.preventDefault();launch();}});addEventListener('keyup',e=>{if(G&&KEY[e.key]===G.key)G.key=0;});
$('hear').onclick=()=>{if(G&&G.r)G.r.say();};
/* ---- choosing ---- */
const SUB={abc:()=>ABC.map(o=>[o[0],'',o[2],o[3]]),word:()=>DATA.map(t=>[t.id,t.pic,t.en,t.jp]),twin:()=>Object.entries(TWIN).map(([k,v])=>[k,'',v[0],v[1]])};
function pick(m){sfx.tap();MD=cfg.mode=m;save();$('ptitle').innerHTML={abc:'ABC',color:'Colors',word:'Choose words',twin:'Sound twins'}[m]+`<span class="jp">${ruby({abc:'アルファベット',color:'色(いろ)',word:'ことばを えらぼう',twin:'にている 音(おと)'}[m])}</span>`;
  $('o-sp').innerHTML=SP.map(o=>`<button type="button" class="lk-c opt" data-s="${o[0]}" aria-pressed="${cfg.sp===o[0]}"><span>${o[2]}<span class="jp">${o[3]}</span></span></button>`).join('');$('o-len').innerHTML=LEN.map(o=>`<button type="button" class="lk-c opt" data-l="${o[0]}" aria-pressed="${cfg.len===o[0]}"><span>${o[1]}<span class="jp">${o[2]}</span></span></button>`).join('');
  $('o-hero').innerHTML=HERO.map(o=>`<button type="button" class="lk-c opt" data-h="${o[0]}" aria-pressed="${cfg.hero===o[0]}"><canvas width="132" height="132"></canvas><span>${o[1]}<span class="jp">${o[2]}</span></span></button>`).join('');A.ready(()=>document.querySelectorAll('#o-hero [data-h]').forEach(b=>{const x=b.querySelector('canvas').getContext('2d');x.setTransform(4.1,0,0,4.1,0,0);x.clearRect(0,0,40,40);A.person(x,b.dataset.h,'down',0,16,49);if(window.HPHero)b.querySelector('span').firstChild.data=HPHero.name(b.dataset.h);}));$('grid').innerHTML=(SUB[m]?SUB[m]():[['c','','START','はじめる']]).map(o=>{const b=store.get(best(m,o[0]),0);return`<button type="button" class="lk-c pk${m==='color'?' go':''}" data-p="${o[0]}">${o[1]?`<img src="${PV.word(o[1])}" alt="">`:''}<span>${o[2]}<span class="jp">${ruby(o[3])}</span></span>${m==='color'?'':b?`<i>${'★'.repeat(b)}</i>`:''}</button>`;}).join('');show('pick');}
const save=()=>store.set('hp-star2',cfg);$('pick').onclick=e=>{const s=e.target.closest('[data-s]'),l=e.target.closest('[data-l]'),p=e.target.closest('[data-p]'),h=e.target.closest('[data-h]');if(h){cfg.hero=h.dataset.h;store.set('hp-hero',cfg.hero);pick(MD);}else if(s){cfg.sp=s.dataset.s;pick(MD);}else if(l){cfg.len=l.dataset.l;pick(MD);}else if(p)start(MD,p.dataset.p);};$('back').onclick=e=>{e.stopPropagation();sfx.tap();show('title');home();};
function home(){$('show').append(cv);size();$('modes').innerHTML=MODE.map(o=>`<button type="button" class="lk-c md" data-m="${o[0]}">${ic(o[1])}<span>${o[2]}<span class="jp">${ruby(o[3])}</span></span></button>`).join('');}
$('title').onclick=e=>{const m=e.target.closest('[data-m]');if(m)pick(m.dataset.m);};
$('hm').innerHTML=ic('home');const sn=()=>{$('snd').innerHTML=ic(HP.snd.sfx?'sound':'mute');};sn();$('snd').onclick=()=>{const on=!HP.snd.sfx;HP.snd.sfx=HP.snd.voice=HP.snd.music=on;store.set('hp-kit-sound',HP.snd);sn();sfx.tap();};
$('fin').onclick=()=>{if(G)HPF.ask(()=>{if(!G)return;G.log.length?over(false,true):menu();});};
const box=on=>{$('how').hidden=!on;sfx.tap();$(on?'howx':'hb').focus();};$('hb').onclick=()=>box(1);$('howx').onclick=()=>box(0);$('how').onclick=e=>{if(e.target===$('how'))box(0);};
document.querySelectorAll('[data-ui]').forEach(e=>e.src=PV.ui(e.dataset.ui));document.querySelectorAll('[data-r]').forEach(e=>e.innerHTML=ruby(e.dataset.r));addEventListener('resize',()=>size());home();requestAnimationFrame(frame);
const LD=$('load');LD&&LD.remove();window.__sc={g:()=>G,W:()=>W,H:()=>H,py:()=>PY(),start,over,TWIN,rounds,cfg};
})();
