/* Word Quest: a friendly practice duel with Lumi. Pick the missing letters and her spell bounces back */
(function(){'use strict';
const{$,ruby,shuffle,store,calm,esc}=HP,A=HPArt,sfx=Pix.sfx,H=112;
/* the numbers of the old Word Quest: how long a spell takes (in beats of Lumi's song), the time for a battle, what each answer adds to the gauge */
const BEAT=60/113,DIFF={easy:{w:18,time:180,p:5,g:3.5,l:1.5,x:-1.5,m:-1,perf:.25},normal:{w:12,time:120,p:5,g:3.2,l:1.2,x:-2,m:-1.5,perf:.25},hard:{w:6,time:90,p:3,g:2,l:.7,x:-4.5,m:-3,perf:.45},extreme:{w:3,time:59,p:2.5,g:1.4,l:.2,x:-9,m:-6,perf:.45}},GOOD=.8;
const LV=[['easy','sprout','Easy','かんたん'],['normal','swords','Normal','ふつう'],['hard','fire','Hard','むずかしい'],['extreme','skull','Extreme','鬼(おに)']],LEN=[['battle','Battle','バトル'],['5','5 words','みじかい'],['10','10 words','ふつう']];
/* which words come at which level, and how often */
const MIX={easy:{easy:1},normal:{easy:.3,normal:.7},hard:{easy:.12,normal:.2,hard:.48,blend:.2},extreme:{easy:.04,normal:.1,hard:.24,extreme:.42,blend:.2}};
const cfg=HP.cfg('hp-wq2',{lv:'normal',len:'5'},{lv:'normal',len:'5'});cfg.hero=store.get('hp-hero','girl')==='boy'?'boy':'girl';/* the same Hero in every game */
const HERO=[['girl','Girl','おんなのこ'],['boy','Boy','おとこのこ']];
if(!DIFF[cfg.lv])cfg.lv='normal';if(!LEN.some(l=>l[0]===cfg.len))cfg.len='5';let G=null,clk=0;
const WD=[{id:'castle',song:'skip',land:['#7fb45c','#93c76c','#679c4b','#44703a'],path:['#ead7bb','#f4e8d2','#dcc6a4','#b79c7a']},{id:'forest',song:'lantern',land:['#4f9150','#62a65c','#3f7a45','#28533a'],path:['#dcc592','#e8d6a8','#ccb27c','#a98d58']},{id:'mountain',song:'chase',land:['#86594c','#966858','#70473f','#472a2c'],path:['#cfa585','#dcb698','#bd9070','#8f6549']},{id:'sky',song:'dash',land:['#dcebfb','#f1f8ff','#c4daf2','#7f9fcf'],path:['#b2cdec','#c6dcf4','#9cbbe0','#7f9fcf']}];
WD.length=1;WD.push({id:'space'});A.land('castle');const LAND={easy:0,normal:1,hard:1,extreme:1};
const ic=(n,z)=>`<img src="${PV.ui(n)}" alt=""${z?` width="${z}"`:''}>`;
/* Lumi's battle song: it repeats after 68 seconds without a gap */
let buf=null,node=null,gain=null,bgOn=false;
let song0=null,sgot=null;const getSong=()=>sgot||(sgot=fetch(PV.song).then(r=>r.arrayBuffer()).then(b=>{song0=b;}).catch(()=>{sgot=null;}));HPArt.ready(getSong);/* the pictures go first, the music follows */
/* gets the song ready while Lumi speaks, so it can start on time */
let dec=null;const prep=()=>{const c=HP.ctx();if(!buf&&!dec&&song0&&c)dec=c.decodeAudioData(song0).then(b=>{buf=b;song0=null;}).catch(()=>{});return dec;};
async function play(){const c=HP.ctx();if(!c||node||!bgOn||!HP.snd.music||document.hidden)return;try{if(!buf){await getSong();await prep();if(!buf||node||!bgOn)return;}gain=c.createGain();gain.gain.value=(window.HPVol?HPVol.music(.2):.2);gain.connect(c.destination);node=c.createBufferSource();node.buffer=buf;node.loop=true;node.loopStart=0;node.loopEnd=68;node.connect(gain);node.start();}catch(e){}}
/* Lumi's shout, played by the sound chip itself, so it starts exactly on time */
const BREATH=650,SH={};const fetchShout=u=>SH[u]||(SH[u]={raw:fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(()=>null)});
function readyShout(u){const h=fetchShout(u),c=HP.ctx();if(!h.dec&&c)h.dec=h.raw.then(b=>b&&c.decodeAudioData(b)).then(b=>{h.buf=b;}).catch(()=>{});}
function shout(u){const c=HP.ctx(),h=SH[u];if(c&&h&&h.buf){const n=c.createBufferSource(),k=c.createGain();k.gain.value=.27*(window.HPVol?HPVol.voice():1);/* as loud as her words; the clip itself is recorded 11 dB louder */n.buffer=h.buf;n.connect(k);k.connect(c.destination);n.start();}else{const a=new Audio(u);a.volume=.27*(window.HPVol?HPVol.voice():1);a.play().catch(()=>{});}}
fetchShout(PV.ready().url);
function hush(){try{node&&node.stop();}catch(e){}node=null;}
const music=on=>{bgOn=on;if(on)play();else hush();};document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else play();});
/* ---- the field ---- */
const cv=$('cv'),g=cv.getContext('2d');const VIEW=74,GROUND=107;let OY=0,Z=3,last=0,W=240,bg=null,bgk='';
function size(){const r=(cv.parentElement).getBoundingClientRect();if(!r.width||!r.height)return;const h=r.height-8,w=r.width-8;const near=cv.parentElement.id==='show',m=near?118:150,V=Math.max(near?VIEW:H,m*h/w);OY=(near?GROUND:H)-V;/* a tall window shows more sky, never a stretched picture *//* the title page looks from close by */W=Math.max(m,Math.round(V*w/h));/* as many pixels as the screen really has */Z=Math.max(2,Math.min(12,h*(devicePixelRatio||1)/V));const cw=Math.round(W*Z),ch=Math.round(V*Z);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;if(last&&(!G||G.wd))draw();}}
new ResizeObserver(size).observe($('field'));new ResizeObserver(size).observe($('show'));
function rnd(s){let a=s*9301+49297;return()=>(a=(a*9301+49297)%233280)/233280;}
/* Lumi's own purple space between the worlds: stars, clouds of light, floating shards and a floor of glowing glass */
function space(){const k='space'+W;if(bgk===k)return bg;bgk=k;bg=document.createElement('canvas');bg.width=W;bg.height=H;const x=bg.getContext('2d'),r=rnd(29),C=['#1a0f45','#24145c','#321c78','#452794','#5b36ad','#7449c2'];C.forEach((c,i)=>{x.fillStyle=c;const a=Math.round(76*i/6);x.fillRect(0,a,W,14);if(i)for(let q=0;q<W;q++)if((q+i)%2){x.fillRect(q,a-1,1,1);if(q%4<2)x.fillRect(q,a-3,1,1);}});
  const px=(a,b,c)=>{x.fillStyle=c;x.fillRect(a,b,1,1);};
  /* clouds of light */for(const[cx,cy,rx,ry,c]of[[W*.2,24,34,11,['#5a34b8','#7d50d6','#a878ee']],[W*.72,38,44,13,['#6a36b0','#a04fc8','#e08ae0']],[W*.5,12,26,7,['#3c2aa0','#4f4cc8','#7d8cf0']]])for(let b=-ry;b<=ry;b++)for(let a=-rx;a<=rx;a++){const d=Math.hypot(a/rx,b/ry)+Math.sin(a*.21+cy)*.16+Math.sin(b*.5+a*.09)*.14,q=(a+b)&1;if(d<.42-(q?.07:0))px(cx+a|0,cy+b|0,c[2]);else if(d<.68-(q?.09:0))px(cx+a|0,cy+b|0,c[1]);else if(d<.94-(q?.14:0))px(cx+a|0,cy+b|0,c[0]);}
  for(let i=0;i<W*.6;i++){x.globalAlpha=.4+r()*.6;px(r()*W|0,r()*70|0,['#fff','#ffe9a8','#d9c4ff'][i%3]);}x.globalAlpha=1;
  /* a far ringed planet and a moon */const pl=(cx,cy,q,a,b,c)=>{for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(i*i+j*j<=q*q+1)px(cx+i,cy+j,i+j<-q*.5?a:i+j>q*.7?c:b);};const qx=W-30|0;pl(qx,17,8,'#ffd9a0','#f2a45e','#b8607a');for(let i=-15;i<=15;i++){const y=Math.round(i*.22),h=Math.sqrt(1-(i/15.5)**2)*2.6;px(qx+i,17+y+Math.round(h),'#ffe9a8');if(Math.abs(i)>7)px(qx+i,17+y-Math.round(h),'#c79a86');}pl(18,14,4,'#e8dcff','#b7a2ea','#7d68c0');
  /* small floating islands */for(const[cx,cy,w]of[[W*.33|0,50,17],[W*.84|0,56,13]]){for(let i=-w;i<=w;i++){const h=Math.round((1-(i/w)**2)*w*.55+Math.sin(i*1.3)*1.2);x.fillStyle='#4a3390';x.fillRect(cx+i,cy+2,1,Math.max(1,h));x.fillStyle='#35246e';x.fillRect(cx+i,cy+2+Math.max(1,h-2),1,2);x.fillStyle='#8f74d8';x.fillRect(cx+i,cy,1,2);x.fillStyle='#b9a4f2';if(i%3)x.fillRect(cx+i,cy-1,1,1);}}
  /* the floor of glass tiles */const t0=73,t1=104;for(let y=t0;y<t1;y++){const v=(y-t0)/(t1-t0);for(let a=0;a<W;a++){const row=v<.3?0:v<.62?1:2,sc=.62+v*.5,u=(a-W/2)/(19*sc)+row*.5,e=Math.abs(u-Math.round(u))<.035/sc||y===t0+9||y===t0+19,odd=(Math.floor(u+.5)+row)&1;px(a,y,e?'#c7b0ff':odd?['#6d4fc4','#6447ba','#5b3fb0'][row]:['#7c5dd2','#7253c8','#684abe'][row]);}}
  x.fillStyle='#efe4ff';x.fillRect(0,t0,W,1);x.fillStyle='#2b1a66';x.fillRect(0,t0-1,W,1);x.fillStyle='#d6c4ff';x.fillRect(0,t1,W,2);x.fillStyle='#4a3299';x.fillRect(0,t1+2,W,2);x.fillStyle='#1a0f45';x.fillRect(0,t1+4,W,H);
  for(let i=0;i<W;i+=9+(r()*6|0)){const h=2+r()*4|0;x.fillStyle='#7d5fd0';for(let k=0;k<h;k++)x.fillRect(i+k*.4,t1+4+k,Math.max(1,4-k),1);}
  for(let i=0;i<W*.35;i++)px(r()*W|0,t0+2+r()*28|0,'#b79cf5');return bg;}
/* shards of crystal that float up and down behind the two */
function shards(){for(let i=0;i<7;i++){const x=(i*37+14)%W,y=30+(i*17)%32+(calm?0:Math.sin(clk*.9+i*1.7)*3),c=[['#ffd9f4','#f08ad0','#a83f98'],['#d8f4ff','#6cc6f2','#2f7fc0'],['#fff2b8','#ffc84a','#c07f1e'],['#ecdcff','#b48af5','#6a3fc0']][i%4],s=2.6+(i%3)*.9;light(x,y,s*3.4,c[1],.4);g.save();g.translate(x,y);g.rotate(Math.sin(clk*.5+i)*.25);const p=(a,q)=>{g.fillStyle=q;g.beginPath();a.forEach((v,k)=>k?g.lineTo(v[0]*s,v[1]*s):g.moveTo(v[0]*s,v[1]*s));g.closePath();g.fill();};p([[0,-2.3],[1.25,-.7],[1.05,1],[0,2.3],[-1.05,1],[-1.25,-.7]],'#3a1a70');p([[0,-1.9],[-.9,-.6],[-.75,.9],[0,1.9]],c[0]);p([[0,-1.9],[.9,-.6],[.75,.9],[0,1.9]],c[1]);p([[.2,1.4],[.75,.9],[.85,-.3],[.45,.2]],c[2]);g.restore();if(!calm&&(clk+i*.7)%3<.4)glint(x+s*.7,y-s,2.6,WH,clk*3,.9);}}
function back(wd){if(wd.id==='space')return space();const k=wd.id+W;if(bgk===k)return bg;bgk=k;bg=document.createElement('canvas');bg.width=W;bg.height=H;const x=bg.getContext('2d'),r=rnd(wd.id.length*7+3),L=wd.land,P=wd.path;x.fillStyle=L[0];x.fillRect(0,0,W,H);
  for(let i=0;i<W*1.5;i++){const a=r()*W|0,b=r()*H|0,n=1+r()*4|0;x.fillStyle=L[1+(r()*2|0)];x.fillRect(a,b,n,1);if(r()<.3)x.fillRect(a+1,b-1,1,1);}
  for(let i=0;i<W;i++){const u=Math.round(Math.sin(i*.09)*1.3+Math.sin(i*.31)),t=73+u,b=104+Math.round(Math.sin(i*.12+2)*1.4);x.fillStyle=L[3];x.fillRect(i,t-1,1,1);x.fillRect(i,b,1,1);x.fillStyle=P[3];x.fillRect(i,t,1,1);x.fillStyle=P[0];x.fillRect(i,t+1,1,b-t-1);x.fillStyle=P[1];x.fillRect(i,t+1,1,2);x.fillStyle=P[2];x.fillRect(i,b-2,1,2);}
  for(let i=0;i<W/3;i++){const a=r()*W|0,b=78+r()*22|0;x.fillStyle=P[1+(r()*2|0)];x.fillRect(a,b,2+r()*3|0,1);}return bg;}
const shade=(x,y,r)=>{g.fillStyle='rgba(40,20,50,.28)';g.beginPath();g.ellipse(x,y,r,r*.32,0,0,7);g.fill();};
function deco(wd,front){const n=Math.ceil(W/56),r=rnd(wd.id.length*13+5);for(let i=0;i<n;i++){const s=i*56+10+r()*26;if(!front){const k=(i*2+(r()*2|0))%5,p=A.PROPS[wd.id][k],w=48+r()*14|0,h=Math.round(w*p[3]/p[2]),c=A.prop(wd.id,k,w,h);if(c)g.drawImage(c,s-w/2|0,71-h,w,h);}else if(i%2){const k=10+(r()*5|0),p=A.PROPS[wd.id][k],w=15+r()*6|0,h=Math.round(w*p[3]/p[2]),c=A.prop(wd.id,k,w,h);if(c)g.drawImage(c,s|0,111-h,w,h);}}}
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

const PU='#8a3df0',LI='#d9b8ff',GO='#ffb02e',YE='#ffe680',WH='#ffffff',GY=97;A.fight();
const fighter=(who,f,x,y,o)=>{if(!A.fight(g,who,f,x,y,o))who==='lumi'?A.walk(g,who,o&&o.flip?'left':'right',0,x,y):A.person(g,who,'right',0,x,y,o);};
const hx=()=>Math.max(24,W*.13)|0,lx=()=>W-hx();
/* the spell: a ball of starlight. b = 1 on the way back */
function orb(x,y,r,b,c){
  light(x,y,r*2.5,PU,.75);light(x,y,r*1.5,GO,.9);light(x,y,r*.95,WH,1);
  for(const[col,ph]of[[LI,0],[GO,2.1],[WH,4.2]]){g.globalAlpha=.9;g.strokeStyle=col;g.lineWidth=1.1;g.beginPath();g.ellipse(x,y,r*1.35,r*.5,clk*3+ph,0,7);g.stroke();}g.globalAlpha=1;
  for(let i=1;i<8;i++){const q=i*(b?6.5:4.2);glint(x+(b?-q:q),y+Math.sin(i*2.1+clk*12)*r*.5,Math.max(.6,r*.42-i*.28),[WH,YE,LI,GO][i%4],clk*5+i,1-i/8);}
  glint(x,y,r*1.25,WH,clk*2.4,.95);
  if(c){g.save();g.textAlign='center';g.textBaseline='middle';g.font=`700 ${c.length>1?11:14}px 'Comic Relief',Fredoka,sans-serif`;g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#5a2a90';g.strokeText(c,x,y+.5);g.fillStyle=YE;g.fillText(c,x,y+.5);g.restore();}
}
function ring(x,y,R0,k,cols){g.save();for(let i=0;i<9;i++){const a=i*.698+.3,q0=R0*(.25+k*.75),q1=q0+R0*.42*(1-k);g.globalAlpha=1-k;g.strokeStyle=cols[i%cols.length];g.lineWidth=2;g.beginPath();g.moveTo(x+Math.cos(a)*q0,y+Math.sin(a)*q0);g.lineTo(x+Math.cos(a)*q1,y+Math.sin(a)*q1);g.stroke();}g.globalAlpha=(1-k)*.9;for(const m of[1,.72]){g.strokeStyle=cols[m<1?1:0];g.lineWidth=2.4*(1-k)+.4;g.beginPath();g.ellipse(x,y,R0*m*(.3+k),R0*m*(.3+k)*.8,0,0,7);g.stroke();}g.restore();}
const BACK=.24;/* how long the spell needs to fly back */
function draw(){
  const S=G||DEMO,wd=WD[LAND[S.lv]],HX=hx(),LX=lx(),y0=GY-22,since=v=>v==null?99:clk-v,sk=since(S.shake)<.22?(1-since(S.shake)/.22)*2.2:0;
  g.setTransform(Z,0,0,Z,Math.sin(clk*90)*sk*Z,Math.cos(clk*77)*sk*.6*Z-OY*Z);const pl=wd.id==='castle'&&A.place(g,'market',W,GY,OY);if(!pl){if(OY<0){g.fillStyle='#24145c';g.fillRect(0,OY,W,-OY);}g.imageSmoothingEnabled=false;g.drawImage(back(wd),0,0);g.imageSmoothingEnabled=true;wd.id==='space'?shards():deco(wd,0);}
  const oB=S.o;if(oB&&!calm){g.fillStyle='rgba(26,10,60,.16)';g.fillRect(-4,OY-4,W+8,H-OY+8);}
  const idle=calm?0:(clk/BEAT/2|0)%2,win=S.mode==='win',jo=a=>{const t=a%1.1;return calm?[10,0]:t<.45?[11,Math.sin(t/.45*3.14)*8]:[10,0];};
  shade(HX,GY,8);shade(LX,GY,8);
  if(S.mode==='walk'){const u=Math.min(1,since(S.at)/.9),x=-16+(HX+16)*u;A.person(g,S.hero,'right',u<1?(clk*8|0)%4:0,x,GY);A.walk(g,'lumi','left',u<1?(clk*8|0)%4:0,W+16-(W+16-LX)*u,GY);}
  else if(win){const p=jo(since(S.at)),q=jo(since(S.at)+.3);fighter(S.hero,p[0],HX,GY-p[1]);fighter('lumi',q[0],LX,GY-q[1],{flip:true});}
  else{
    const a=since(S.swing),h=since(S.hurt),c=since(S.cast),b=since(S.bonk);
    const hf=h<.18?8:h<.9?9:a<.06?4:a<.24?5:a<.55?6:idle,hb=h<.9&&!calm?Math.min(5,h*30)*(h>.6?(.9-h)/.3:1):0;
    const lf=b<.16?8:b<.75?(S.big?9:8):h<1&&h>.15?7:c<0?2:c<.1?4:c<.3?5:c<.42?6:idle,lb=b<.75&&!calm?Math.min(S.big?6:3,b*34)*(b>.5?(.75-b)/.25:1):0;
    fighter(S.hero,hf,HX-hb,GY);fighter('lumi',lf,LX+lb,GY,{flip:true});
    /* she gathers starlight before each spell */
    if(c<0&&c>-.4){const k=1+c/.4;for(let i=0;i<8;i++){const an=i*.785+clk*2,R=20*(1-k)+3;glint(LX-13+Math.cos(an)*R,GY-38+Math.sin(an)*R,2.4,[LI,GO,WH][i%3],clk*5,k);}light(LX-13,GY-38,12*k,PU,.8);light(LX-13,GY-38,7*k,GO,.9);}
  }
  if(oB){
    const sx=LX-25,ex=HX+19;
    if(oB.back!=null){const k=Math.min(1,(clk-oB.back)/BACK);orb(oB.x+(LX-17-oB.x)*k,oB.y+(y0-oB.y)*k-Math.sin(k*3.14)*9,8+k*2,1,oB.c);}
    else{const k=Math.min(1,Math.max(0,oB.k)),r=6+k*4.5;oB.x=sx+(ex-sx)*k;oB.y=y0-Math.sin(k*3.14)*5+(calm?0:Math.sin(clk*7)*1.1);orb(oB.x,oB.y,r,0);}
  }
  for(let i=booms.length;i--;){const b=booms[i],k=(clk-b.at)/.5;if(k>=1){booms.splice(i,1);continue;}light(b.x,b.y,b.r*(.8+k*.5),b.bad?'#5a18a8':PU,(1-k));if(!b.bad){light(b.x,b.y,b.r*.6,GO,1-k);light(b.x,b.y,b.r*.3,WH,1-k);glint(b.x,b.y,b.r*.62*(1-k*.6),WH,k*1.2,1-k);}else for(let q=0;q<5;q++)puff(b.x+Math.cos(q*1.3)*b.r*k*.7,b.y+Math.sin(q*1.3)*b.r*k*.6,8+k*7,(1-k)*.7);ring(b.x,b.y,b.r,k,b.bad?['#b48af0','#7a46c0']:[LI,GO,YE]);}
  if(!pl&&wd.id!=='space')deco(wd,1);for(const p of sparks){g.fillStyle=p.c;g.fillRect(p.x,p.y,2,2);}if(embers.length){g.save();for(const p of embers)glint(p.x,p.y,p.r*(.7+.3*Math.sin(clk*14+p.w)),p.c,p.w+clk*2,Math.min(1,p.t*1.8));g.restore();}
}
const booms=[],boom=(x,y,r,bad)=>booms.push({x,y,r,bad,at:clk});
const DEMO={lv:'normal',hero:'girl',mode:'play',o:null,cast:null};
function spells(S){/* what happens when a spell lands */
  const o=S.o;if(!o)return;
  if(o.back!=null&&clk-o.back>=BACK){S.o=null;S.bonk=clk;S.cheer=clk;boom(lx()-15,GY-22,S.big?38:26);shower(lx()-15,GY-22,S.big?40:20);if(G){sfx.scare(Math.min(6,G.combo));if(!calm&&S.big)S.shake=clk;}}
}
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;if(!HPF.open)clk+=dt;const S=G||DEMO;
  for(let i=sparks.length;i--;){const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;if((p.t-=dt)<=0)sparks.splice(i,1);}
  for(let i=embers.length;i--;){const p=embers[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.vy+=46*dt;if((p.t-=dt)<=0)embers.splice(i,1);}
  if(!G){DEMO.lv='normal';const t=clk%3.6;if(t<.1&&!DEMO.o&&!(clk-DEMO.d0<1)){DEMO.cast=clk+.4;DEMO.d0=clk;}if(DEMO.cast!=null&&clk>=DEMO.cast&&clk-DEMO.cast<.1&&!DEMO.o)DEMO.o={k:0};if(DEMO.o&&DEMO.o.back==null){DEMO.o.k+=dt/1.5;if(DEMO.o.k>.86){DEMO.o.back=clk;DEMO.o.c='a';DEMO.swing=clk;DEMO.big=1;}}}
  else if(!HPF.open)tick(dt);
  spells(S);draw();
}
/* ---- the game ---- */
const KEY=(l,n)=>'lumiRhythm6_'+(l||cfg.lv)+({battle:'',10:'_mini',5:'_mini5'})[n||cfg.len],tops=(l,n)=>{const t=store.get(KEY(l,n),[]);return Array.isArray(t)?t.filter(x=>x>0):[];};
/* one bag of words for each kind; a word comes back only when its bag is empty */
const bags={};function draw1(){let r=Math.random(),k='easy';for(const[a,b]of Object.entries(MIX[G.lv])){k=a;if((r-=b)<0)break;}const key=G.lv+k;if(!bags[key]||!bags[key].length)bags[key]=shuffle(DATA.words.filter(w=>w.r===k));let i=bags[key].findIndex(w=>!G.used.includes(w.t));if(i<0)i=0;const w=bags[key].splice(i,1)[0];G.used.push(w.t);if(G.used.length>25)G.used.shift();return w;}
/* where the blank is. Easy and Normal: the first letter. Hard and Extreme: inside the word */
function make(w){const hard=G.lv==='hard'||G.lv==='extreme',B=hard&&w.h?w.h[Math.random()*w.h.length|0]:w.f,[i,n,o,ph]=B,real=w.t.slice(i,i+n),up=real!==real.toLowerCase(),cs=s=>up?(real===real.toUpperCase()?s.toUpperCase():s[0].toUpperCase()+s.slice(1)):s;
  const bad=shuffle(o.filter(x=>x!==real.toLowerCase())).slice(0,3);return{w,i,n,ph,a:real,o:shuffle([real,...bad.map(cs)])};}
function begin(){
  HP.ctx();G={lv:cfg.lv,len:cfg.len,n:cfg.len==='battle'?0:+cfg.len,used:[],i:0,hero:cfg.hero,score:0,show:0,gauge:0,time:DIFF[cfg.lv].time,combo:0,best:0,right:0,done:0,perf:0,miss:[],o:null,mode:'walk',at:clk};
  for(const m of['title','res'])$(m).hidden=true;$('game').hidden=false;$('score').textContent=0;$('clk').hidden=!!G.n;$('gauge').hidden=!!G.n;gauge(0);hud();G.q=null;$('pic').hidden=false;$('w').innerHTML='&nbsp;';$('jp').innerHTML='&nbsp;';$('opts').className='';$('opts').innerHTML='<button></button>'.repeat(4);vis('hidden');size();prep();if(!G.n)readyShout(PV.ready().url);
  /* Ready? Go! only against the clock. With 5 or 10 words nothing is running yet, so the first word simply comes */
  if(G.n)return wait(950,()=>{G.mode='play';vis('');music(true);ask();});
  wait(950,()=>{G.mode='play';/* one clip: "Ready... GO!" It has its own channel, so the first word never cuts off its echo. Then a short breath before the song and the game */
    const v=HP.snd.voice,T=v?PV.ready():{go:900,end:1600};msg('READY?','いくよ！');if(v)shout(T.url);wait(T.go,()=>{msg('GO!','スタート！');wait(T.end-T.go+BREATH,()=>{msg();vis('');music(true);ask();});});});
}
const vis=v=>{for(const i of['word','opts','fast'])$(i).style.visibility=v;};
const wait=(ms,f)=>{const me=G;let left=ms,t=performance.now();const go=()=>{if(G!==me)return;const n=performance.now();if(!HPF.open&&!document.hidden)left-=n-t;t=n;left<=0?f():setTimeout(go,Math.min(100,left+5));};setTimeout(go,40);};
function msg(a,b){const m=$('msg');m.hidden=!a;$('combo').hidden=!!a;if(a)m.innerHTML=a+`<span class="jp">${ruby(b)}</span>`;}
function hud(){$('round').innerHTML=G.n?`<b>${Math.min(G.i+1,G.n)}</b>/${G.n}`:'';if(G.n)$('round').setAttribute('aria-label',`${G.i+1} of ${G.n}`);$('combo').textContent=G.combo>2?G.combo+' in a row! '+G.combo+'れんぞく':'';secs();}
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function secs(){if(G.n)return;const s=Math.ceil(G.time);if(s!==G.sec){G.sec=s;$('sec').textContent=mmss(s);$('clk').classList.toggle('low',s<=15);if(s<=5&&s>0)sfx.tick();}}
function gauge(v){G.gauge=Math.max(0,Math.min(100,G.gauge+v));$('gauge').querySelector('u').style.width=G.gauge+'%';$('gp').textContent=Math.round(G.gauge)+'%';}
const judge=(t,c)=>{const e=$('judge');e.textContent=t;e.style.color=c;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');};
function word(st){const q=G.q,t=q.w.t;$('w').innerHTML=esc(t.slice(0,q.i))+`<span class="b ${st||''}">${st?esc(q.a):q.n>1?'&nbsp;&nbsp;':'&nbsp;'}</span>`+esc(t.slice(q.i+q.n));}
function fit(){if(!G||!G.q)return;const w=$('w');w.style.fontSize='';const room=$('word').clientWidth-74-($('pic').hidden?0:$('pic').offsetWidth+14),n=w.scrollWidth;if(n>room)w.style.fontSize=parseFloat(getComputedStyle(w).fontSize)*room/n+'px';}
function ask(){
  const q=G.q=make(draw1()),w=q.w;G.t=0;G.open=true;hud();$('pic').hidden=!w.p;if(w.p){$('pic').src=PV.word(w.p);$('pic').onerror=()=>{$('pic').hidden=true;};}
  word();$('jp').innerHTML=ruby(w.j)+(w.k&&w.k!==w.j?`<small>${w.k}</small>`:'');$('opts').className='';$('opts').innerHTML=q.o.map((o,i)=>`<button type="button" data-o="${o}" aria-label="${o}">${o}</button>`).join('');$('fast').className='';$('fast').querySelector('u').style.width='100%';fit();
  G.askAt=clk;G.o={k:0};teach(q,()=>{G.hold=false;G.cast=clk+.12;});
}
/* phonics: Lumi says the sound of the missing letters two times, then the whole word. The spell (and the clock) only start with the word */
function teach(q,go){const me=G,n=G.sp=(G.sp||0)+1,on=()=>G===me&&G.sp===n,word=()=>{if(!on())return;PV.say(q.w.s);go&&go();};
  if(!HP.snd.voice||!q.ph||!PV.phon)return word();if(go){G.hold=true;G.cast=1e9;}
  PV.phon(q.ph,()=>on()&&wait(190,()=>on()&&PV.phon(q.ph,()=>on()&&wait(230,word))));}
function tick(dt){
  if(!G.n&&(G.mode==='play')&&G.q&&!G.hold){G.time=Math.max(0,G.time-dt);secs();}
  if(G.open&&!G.hold){const D=DIFF[G.lv],T=D.w*BEAT;G.t+=dt;const k=G.t/T;if(G.o&&clk>=G.cast)G.o.k=k;else if(G.o)G.o.k=0;$('fast').querySelector('u').style.width=Math.max(0,1-k)*100+'%';$('fast').className=k>GOOD?'late':k>D.perf?'good':'';if(k>=1)late();else if(!G.n&&G.time<=0)return over(false);}
  else if(!G.n&&G.time<=0&&G.mode==='play'&&!G.o)return over(G.gauge>=100);
  if(Math.round(G.show)!==G.score){G.show+=(G.score-G.show)*Math.min(1,dt*9)+.5;if(G.show>G.score)G.show=G.score;$('score').textContent=Math.round(G.show);}
}
/* every row of right answers fills the gauge a little more */
function streak(){const c=G.combo,b=c===5?[3,'5 COMBO!']:c===10?[6,'10 COMBO!']:c===20?[10,'20 COMBO!']:c>=30&&c%10===0?[6,'MAX POWER!']:0;if(!b)return;gauge(b[0]);sfx.power();wait(380,()=>judge(b[1],'#ffd34a'));if(G.lv==='extreme'&&c>=10&&!G.n)G.time+=.5;}
function pick(btn){
  if(!G||!G.open||HPF.open||clk-G.askAt<.2)return;const early=G.hold;G.hold=false;G.sp++;if(early)G.cast=clk;const q=G.q,D=DIFF[G.lv],k=G.t/(D.w*BEAT),o=btn.dataset.o;G.open=false;G.done++;$('opts').className='lk';
  if(o===q.a){if(early)PV.say(q.w.s);
    window.HPA&&HPA.right(q.w.t);G.right++;G.combo++;G.best=Math.max(G.best,G.combo);const p=k<=D.perf,late=k>GOOD;G.big=p;
    G.score+=Math.round((p?120:late?30:70)*(1+G.combo*(late?.02:.03)));if(p)G.perf++;judge(p?'PERFECT!':late?'LATE…':'GOOD!',p?'#ffe680':late?'#d9d28a':'#bfe4ff');gauge(p?D.p:late?D.l:D.g);sfx.right();
    btn.classList.add('ok');word('ok');G.swing=clk;G.o={x:G.o&&G.o.x||lx()-25,y:G.o&&G.o.y||GY-22,back:clk+.04,c:q.a,k:0};streak();hud();
    const end=G.gauge>=100&&!G.n;wait(end?500:G.lv==='extreme'?480:G.lv==='hard'?620:900,()=>end?finale():next());
  }else{btn.classList.add('no');missed(D.x,'MISS!');}
}
function missed(v,t){
  const q=G.q;G.combo=0;if(!G.miss.some(m=>m.w.t===q.w.t))G.miss.push(q);gauge(v);judge(t,'#ffb0c8');sfx.ouch();word('ok');for(const b of $('opts').children)b.classList.add(b.dataset.o===q.a?'ok':b.classList.contains('no')?'no':'dim');
  G.o=null;G.hurt=clk;if(!calm)G.shake=clk;boom(hx()+14,GY-22,24,true);hud();wait(G.lv==='extreme'?1000:1500,next);
}
function late(){G.open=false;G.done++;$('opts').className='lk';missed(DIFF[G.lv].m,'TOO SLOW!');}
function next(){G.i++;if(G.n?G.i>=G.n:G.time<=0)return G.n?finale():over(false);ask();}
function finale(){G.mode='win';G.at=clk;G.o=null;vis('hidden');msg(G.n?'GOOD JOB!':'YOU WIN!',G.n?'さいごまで できたね！':'ルミに みとめられた！');sfx.win();burst(hx(),GY-24,['#ffb02e','#fff','#d9b8ff'],20);shower(W/2,40,40);G.cheer=clk+99;G.cheer=clk;wait(2200,()=>over(true));}
function over(won,early){
  const S=G,D=DIFF[S.lv],acc=S.done?S.right/S.done:0,k=KEY(S.lv,S.len),list=tops(S.lv,S.len),old=list[0]||0;
  if(!S.n&&won)S.score+=Math.floor(S.time)*15;S.score=Math.round(S.score+S.gauge*4);const rec=S.score>old;if(S.score>0)store.set(k,[...list,S.score].sort((a,b)=>b-a).slice(0,5));
  const part=S.n?S.done/S.n:Math.max(S.gauge/100,1-S.time/D.time);let st=won?(acc>=.8?3:2):1;if(S.n&&won)st=acc>=.8?3:acc>=.5?2:1;if(early)st=HPF.stars(part,1,acc>=.8?3:acc>=.6?2:1);HPF.earn(early?Math.min(.99,part):1,1);window.HPA&&HPA.game('word',{won,early,clean:S.done>0&&S.right===S.done,gold:won&&S.lv==='extreme'&&(!S.n||acc>=.8)},$('res'));PV.next&&PV.next();
  G=null;$('game').hidden=true;music(false);const E=$('res');E.hidden=false;if(!won)sfx.treasure();const L=S.miss.slice(0,8);
  E.innerHTML=`<div class="sheet"><img class="lm" src="/sneak-peek/quest-kit/lumi/${won||early?'laugh':'happy'}.webp" alt="Lumi"><h2>${early?'Great effort!':won?(S.n?'Good job!':'You win!'):'So close!'}</h2><span class="jp">${early?'よく がんばったね！ また あそぼうね！':won?(S.n?'さいごまで できたね！':'かったね！ さすが、ほんものの ヒーロー！'):'もう すこし！ もういちど やってみよう！'}</span><div class="stars" role="img" aria-label="${st} of 3 stars">${[1,2,3].map(i=>`<img src="${PV.ui('star')}" class="${i<=st?'':'off'}" alt="">`).join('')}</div><div class="big">${S.score.toLocaleString()}</div>${rec?'<div class="nb">New best! しんきろく！</div>':`<span class="jp">Best さいこうきろく ${old.toLocaleString()}</span>`}<b>${S.right} / ${S.done} ・ PERFECT ${S.perf}${S.best>2?' ・ '+S.best+' in a row!':''}</b>
  <div class="row"><button class="lk-go" id="ag">AGAIN<span class="jp">もういちど</span></button><button class="lk-go fun" id="mn">MENU<span class="jp">メニュー</span></button></div>${L.length?`<b>Practice these<span class="jp">もういちど れんしゅう</span></b><div class="ml">${L.map((q,i)=>`<button data-i="${i}">${q.w.p?`<img src="${PV.word(q.w.p)}" alt="">`:''}<span>${esc(q.w.t)}<span class="jp">${ruby(q.w.j)}</span></span><img class="s" src="${PV.ui('sound')}" alt=""></button>`).join('')}</div>`:''}</div>`;
  E.scrollTop=0;E.onclick=e=>{const b=e.target.closest('[data-i]');if(b)PV.say(L[+b.dataset.i].w.s);};$('ag').onclick=begin;$('mn').onclick=menu;
}
function menu(){G=null;music(false);sfx.tap();$('res').hidden=$('game').hidden=true;$('title').hidden=false;home();}
const card=(k,o,h,on)=>`<button type="button" class="lk-c opt" data-k="${k}" data-v="${o[0]}" aria-pressed="${on}">${h}</button>`,lvc=o=>`<img src="${PV.ui(o[1])}" alt=""><span>${o[2]}<span class="jp">${ruby(o[3])}</span></span>`,lnc=o=>`<span>${o[1]}<span class="jp">${o[2]}</span></span>`;
function home(){if(G)return;$('show').append(cv);size();$('o-lv').innerHTML=LV.map(o=>card('lv',o,lvc(o),cfg.lv===o[0])).join('');$('o-len').innerHTML=LEN.map(o=>card('len',o,lnc(o),cfg.len===o[0])).join('');$('o-hero').innerHTML=HERO.map(o=>{const h=`<canvas width="132" height="132"></canvas><span>${o[1]}<span class="jp">${o[2]}</span></span>`;return card('hero',o,h,cfg.hero===o[0]);}).join('');A.ready(()=>document.querySelectorAll('#o-hero [data-v]').forEach(b=>{const x=b.querySelector('canvas').getContext('2d');x.setTransform(4.1,0,0,4.1,0,0);x.clearRect(0,0,40,40);A.person(x,b.dataset.v,'down',0,16,49);if(window.HPHero)b.querySelector('span').firstChild.data=HPHero.name(b.dataset.v);}));DEMO.hero=cfg.hero;store.set('hp-hero',cfg.hero);store.set('hp-wq2',cfg);}
$('title').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;cfg[b.dataset.k]=b.dataset.v;sfx.tap();home();const n=document.querySelector(`#title [data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`);n&&n.focus({preventScroll:true});};
$('go').onclick=()=>{$('field').prepend(cv);begin();};
$('opts').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b)pick(b);});$('opts').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(b);});
addEventListener('keydown',e=>{if(!G||!G.open||HPF.open||e.ctrlKey||e.metaKey)return;const B=[...$('opts').children],b=/^[1-4]$/.test(e.key)?B[e.key-1]:B.find(x=>x.dataset.o.toLowerCase()===e.key.toLowerCase());if(b){e.preventDefault();pick(b);}});
$('say').innerHTML=ic('sound');$('say').onclick=()=>{if(G&&G.q&&!G.hold)teach(G.q);};$('hm').innerHTML=ic('home');const sn=()=>{$('snd').innerHTML=ic(HP.snd.sfx?'sound':'mute');};sn();$('snd').onclick=()=>{const on=!HP.snd.sfx;HP.snd.sfx=HP.snd.voice=HP.snd.music=on;store.set('hp-kit-sound',HP.snd);sn();sfx.tap();};
$('ti').src=PV.ui('stopwatch');$('gi').src=PV.ui('swords');
$('fin').onclick=()=>HPF.ask(()=>{if(!G)return;G.done?over(false,true):menu();});
/* dialogs */
let SM='easy',SL='battle';const sc=()=>{$('sm').innerHTML=LV.map(o=>card('m',o,o[2],o[0]===SM)).join('');$('sl').innerHTML=LEN.map(o=>card('l',o,o[1],o[0]===SL)).join('');const t=tops(SM,SL);$('st').innerHTML=t.length?t.map((e,i)=>`<li><b>${i+1}</b><span>${(+e).toLocaleString()}</span></li>`).join(''):`<li class="no">No scores yet!<span class="jp">まだ スコアが ないよ</span></li>`;};
const box=(id,on,from,to)=>{$(id).hidden=!on;sfx.tap();$(on?to:from).focus({preventScroll:true});};
$('hb').onclick=()=>box('how',1,'hb','howx');$('howx').onclick=()=>box('how',0,'hb','howx');$('sb').onclick=()=>{SM=cfg.lv;SL=cfg.len;sc();box('scores',1,'sb','sx');};$('sx').onclick=()=>box('scores',0,'sb','sx');
$('how').onclick=e=>{if(e.target===$('how'))box('how',0,'hb','howx');};$('scores').onclick=e=>{const b=e.target.closest('[data-k]');if(b){if(b.dataset.k==='m')SM=b.dataset.v;else SL=b.dataset.v;sc();sfx.tap();}else if(e.target===$('scores'))box('scores',0,'sb','sx');};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('how').hidden)box('how',0,'hb','howx');if(!$('scores').hidden)box('scores',0,'sb','sx');});
document.querySelectorAll('[data-ui]').forEach(e=>e.src=PV.ui(e.dataset.ui));addEventListener('resize',()=>{size();fit();});
document.querySelectorAll('[data-r]').forEach(e=>e.innerHTML=ruby(e.dataset.r));home();requestAnimationFrame(frame);
const LD=$('load');LD&&LD.remove();window.__wq={g:()=>G,cfg,make,menu,over,set:w=>{G.q=null;const q=make(w);G.q=q;return q;}};
})();
