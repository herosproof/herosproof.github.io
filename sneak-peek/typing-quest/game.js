/* Typing Quest: type the word and Lumi's spell clears the fog around a guardian */
(function(){'use strict';
const{$,ruby,shuffle,store,calm,esc}=HP,A=HPArt,sfx=Pix.sfx,H=112,LIMIT=30,HINT=8;/* the whole word shows after HINT seconds */
const MODE=[['words','word','Words','ことば'],['gap','pencil','Fill the gap','あなうめ']],LEN=[['5','5 words','みじかい'],['10','10 words','ふつう'],['20','20 words','たっぷり']];
const cfg=HP.cfg('hp-tq2',{mode:'words',len:'5'},{len:'5'});cfg.hero=store.get('hp-hero','girl')==='boy'?'boy':'girl';/* the same Hero in every game */
const HERO=[['girl','Girl','おんなのこ'],['boy','Boy','おとこのこ']];
if(!LEN.some(l=>l[0]===cfg.len))cfg.len='5';let G=null,clk=0,lock=false;
const WD=[{id:'castle',song:'skip',land:['#7fb45c','#93c76c','#679c4b','#44703a'],path:['#ead7bb','#f4e8d2','#dcc6a4','#b79c7a']},{id:'forest',song:'lantern',land:['#4f9150','#62a65c','#3f7a45','#28533a'],path:['#dcc592','#e8d6a8','#ccb27c','#a98d58']},{id:'mountain',song:'chase',land:['#86594c','#966858','#70473f','#472a2c'],path:['#cfa585','#dcb698','#bd9070','#8f6549']},{id:'sky',song:'dash',land:['#dcebfb','#f1f8ff','#c4daf2','#7f9fcf'],path:['#b2cdec','#c6dcf4','#9cbbe0','#7f9fcf']}];
/* Typing Quest's own music, just as loud as it always was */
/* the pictures go first, the music follows */
const BG=new Audio();BG.preload='none';BG.src='exploria.mp3';A.ready(()=>{if(BG.paused)BG.preload='auto';});BG.loop=true;BG.volume=(window.HPVol?HPVol.music(.25):.25);let bgOn=false;const music=on=>{bgOn=on;if(on&&HP.snd.music&&!document.hidden)BG.play().catch(()=>{});else BG.pause();};document.addEventListener('visibilitychange',()=>music(bgOn));
const PL={castle:'market',forest:'village',mountain:'cave',sky:'harbour'};
const WHO=[['Mimic','ミミック'],['Golem','ゴーレム'],['Dragon','ドラゴン'],['General Winter','冬将軍(ふゆしょうぐん)']];
A.ready(()=>{WD.forEach(w=>A.land(w.id));A.load('foes');});
const ic=(n,z)=>`<img src="${PV.ui(n)}" alt=""${z?` width="${z}"`:''}>`;
/* ---- the field ---- */
const cv=$('cv'),g=cv.getContext('2d');const VIEW=92,GROUND=108;let OY=0,Z=3,last=0,W=240,bg=null,bgk='';
function size(){const r=(cv.parentElement).getBoundingClientRect();if(!r.width||!r.height)return;const h=r.height-8,w=r.width-8;const near=cv.parentElement.id==='show',m=near?156:150,V=Math.max(near?VIEW:H,m*h/w);OY=(near?GROUND:H)-V;/* a tall window shows more sky, never a stretched picture *//* the title page looks from close by */W=Math.max(m,Math.round(V*w/h));/* as many pixels as the screen really has */Z=Math.max(2,Math.min(12,h*(devicePixelRatio||1)/V));const cw=Math.round(W*Z),ch=Math.round(V*Z);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;if(last&&(!G||G.wd))draw();}}
new ResizeObserver(size).observe($('field'));new ResizeObserver(size).observe($('show'));
function rnd(s){let a=s*9301+49297;return()=>(a=(a*9301+49297)%233280)/233280;}
function back(wd){const k=wd.id+W;if(bgk===k)return bg;bgk=k;bg=document.createElement('canvas');bg.width=W;bg.height=H;const x=bg.getContext('2d'),r=rnd(wd.id.length*7+3),L=wd.land,P=wd.path;x.fillStyle=L[0];x.fillRect(0,0,W,H);
  for(let i=0;i<W*1.5;i++){const a=r()*W|0,b=r()*H|0,n=1+r()*4|0;x.fillStyle=L[1+(r()*2|0)];x.fillRect(a,b,n,1);if(r()<.3)x.fillRect(a+1,b-1,1,1);}
  for(let i=0;i<W;i++){const u=Math.round(Math.sin(i*.09)*1.3+Math.sin(i*.31)),t=73+u,b=104+Math.round(Math.sin(i*.12+2)*1.4);x.fillStyle=L[3];x.fillRect(i,t-1,1,1);x.fillRect(i,b,1,1);x.fillStyle=P[3];x.fillRect(i,t,1,1);x.fillStyle=P[0];x.fillRect(i,t+1,1,b-t-1);x.fillStyle=P[1];x.fillRect(i,t+1,1,2);x.fillStyle=P[2];x.fillRect(i,b-2,1,2);}
  for(let i=0;i<W/3;i++){const a=r()*W|0,b=78+r()*22|0;x.fillStyle=P[1+(r()*2|0)];x.fillRect(a,b,2+r()*3|0,1);}return bg;}
const shade=(x,y,r)=>{g.fillStyle='rgba(40,20,50,.28)';g.beginPath();g.ellipse(x,y,r,r*.32,0,0,7);g.fill();};
function deco(wd,front){const n=Math.ceil(W/56),r=rnd(wd.id.length*13+5);for(let i=0;i<n;i++){const s=i*56+10+r()*26;if(!front){const k=(i*2+(r()*2|0))%5,p=A.PROPS[wd.id][k],w=48+r()*14|0,h=Math.round(w*p[3]/p[2]),c=A.prop(wd.id,k,w,h);if(c)g.drawImage(c,s-w/2|0,71-h,w,h);}else if(i%2){const k=10+(r()*5|0),p=A.PROPS[wd.id][k],w=15+r()*6|0,h=Math.round(w*p[3]/p[2]),c=A.prop(wd.id,k,w,h);if(c)g.drawImage(c,s|0,111-h,w,h);}}}
const sparks=[];function burst(x,y,cols,n){for(let i=0;i<n;i++)sparks.push({x,y,vx:(Math.random()-.5)*110,vy:-20-Math.random()*70,t:.5+Math.random()*.4,c:cols[i%cols.length]});}
/* one soft puff, painted once */const PF=(()=>{const c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d');for(const[a,b,q,h]of[[36,38,32,'104,58,160'],[26,28,18,'170,126,226'],[46,26,15,'196,160,240']]){const d=x.createRadialGradient(a,b,0,a,b,q);d.addColorStop(0,`rgba(${h},.85)`);d.addColorStop(.55,`rgba(${h},.5)`);d.addColorStop(1,`rgba(${h},0)`);x.fillStyle=d;x.fillRect(0,0,72,72);}return c;})();
function puff(x,y,r,a){g.globalAlpha=a;g.drawImage(PF,x-r,y-r,r*2,r*2);g.globalAlpha=1;}
/* fog round a guardian: one puff group for each word that is left */
function fog(x,y,left,all){const f=left/all;for(let i=0;i<Math.round(11*f);i++){const a=i*2.4+clk*.5,R=14+(i%3)*8;puff(x+Math.cos(a)*R*1.25,y-27+Math.sin(a)*R*.95+Math.sin(clk*2+i)*1.5,15+(i%3)*4,.5);}}
function star(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.45:r,b=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(b)*q,Math.sin(b)*q);}g.closePath();g.fillStyle='#ffe04a';g.strokeStyle='#7a4a10';g.lineWidth=1.2;g.fill();g.stroke();g.restore();}
/* ---- magic ----
   the Hero's power is English: every right letter becomes a letter of light over the Heroes' heads.
   When the word is whole the letters fly into Lumi's star, and she sends them on as starlight: purple, white and orange-gold */
const PU='#8a3df0',LI='#d9b8ff',GO='#ffb02e',YE='#ffe680',WH='#ffffff';
const wide=n=>Math.min(12,(W-14)/n,130/n);
const spot=(i,n)=>{const w=wide(n),u=i-(n-1)/2,m=Math.max(45,6+w*n/2);return[m+u*w,35+u*u*.22*Math.min(1,7/n)+(calm?0:Math.sin(clk*3+i*.9)*1.4)];};
function letters(S){
  const L=S.lt;if(!L||!L.length)return;const n=S.ln,go=S.go;g.save();g.textAlign='center';g.textBaseline='middle';
  L.forEach((l,i)=>{let[x,y]=spot(l.i,n),a=Math.min(1,(clk-l.at)/.18),z=Math.min(13.5,wide(n)*1.45)*(1+(1-a)*.9),al=a;
    if(a<1){x=HX+6+(x-HX-6)*a;y=GY-30+(y-GY+30)*a;}
    if(go!=null){const u=Math.max(0,Math.min(1,(clk-go-l.i*.018)/.3)),e=u*u;x+=(LX+12.5-x)*e+Math.sin(u*3.14)*8;y+=(GY-38-y)*e;z*=1-e*.65;al=u>=1?0:1;}
    if(al<=0)return;g.globalAlpha=al;g.font=`700 ${z}px 'Comic Relief',Fredoka,sans-serif`;g.shadowColor='#ff9d1e';g.shadowBlur=4.6*Z;g.lineJoin='round';g.lineWidth=2.6;g.strokeStyle='#5a2a90';g.strokeText(l.c,x,y);g.shadowBlur=0;g.fillStyle=YE;g.fillText(l.c,x,y);});
  g.restore();
}
/* soft round light */
const LT={};function light(x,y,rad,c,a){let q=LT[c];if(!q){q=LT[c]=document.createElement('canvas');q.width=q.height=64;const k=q.getContext('2d'),d=k.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,c);d.addColorStop(.35,c+'aa');d.addColorStop(1,c+'00');k.fillStyle=d;k.fillRect(0,0,64,64);}g.globalAlpha=Math.max(0,Math.min(1,a));g.drawImage(q,x-rad,y-rad,rad*2,rad*2);g.globalAlpha=1;}
function heart(x,y,z,a){g.save();g.globalAlpha=a;g.translate(x,y);g.scale(z/5,z/5);g.beginPath();g.moveTo(0,5);g.bezierCurveTo(-9,-1,-5,-8,0,-3);g.bezierCurveTo(5,-8,9,-1,0,5);g.closePath();g.fillStyle='#ff6f9c';g.strokeStyle='#7a1f4a';g.lineWidth=1.6;g.fill();g.stroke();g.restore();}
/* a four-pointed glint */
function glint(x,y,rad,c,rot,a){g.save();g.globalAlpha=Math.max(0,Math.min(1,a));g.translate(x,y);g.rotate(rot||0);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const q=i%2?rad*.24:rad,b=i*Math.PI/4;g.lineTo(Math.cos(b)*q,Math.sin(b)*q);}g.closePath();g.fill();g.restore();}
const HIT=.16,LEN_B=.62;
function beam(S){
  const b=S.beam,t=clk-b.at,x0=LX+(t<.36?22.8:25.9),y0=GY-(t<.36?24.4:23),x1=S.fx-6,y1=GY-30,big=b.big,dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),an=Math.atan2(dy,dx),head=Math.min(1,t/HIT),fade=t>LEN_B-.2?Math.max(0,(LEN_B-t)/.2):1,tail=t>LEN_B-.2?1-fade:0,w=(big?1.5:1)*(calm?1:1+Math.sin(clk*46)*.09)*(.35+.65*fade);
  g.save();g.translate(x0,y0);g.rotate(an);const s0=d*tail*.7,s1=d*head,len=Math.max(1,s1-s0);
  const band=(h,c,al)=>{const G2=g.createLinearGradient(0,-h,0,h);G2.addColorStop(0,c+'00');G2.addColorStop(.5,c);G2.addColorStop(1,c+'00');g.globalAlpha=al*fade;g.fillStyle=G2;g.beginPath();g.moveTo(s0,-h*.35);g.quadraticCurveTo(s0+len*.25,-h,s1,-h);g.lineTo(s1,h);g.quadraticCurveTo(s0+len*.25,h,s0,h*.35);g.closePath();g.fill();};
  band(20*w,'#5a18c8',.85);band(14*w,PU,1);band(8.500*w,GO,1);band(5.5*w,YE,.9);band(3*w,WH,1);band(1.8*w,WH,1);
  /* two ribbons of starlight twisting round the beam */
  for(const[c,ph,h]of[[LI,0,11],[GO,Math.PI,11],[WH,Math.PI/2,7]]){g.globalAlpha=.9*fade;g.strokeStyle=c;g.lineWidth=1.3*w;g.beginPath();for(let q=s0;q<=s1;q+=3){const y=Math.sin(q*.16-clk*24+ph)*h*w*Math.min(1,(q-s0)/22+.15);q===s0?g.moveTo(q,y):g.lineTo(q,y);}g.stroke();}
  for(let i=0;i<(big?16:10);i++){const q=s0+((i*37.7+clk*210)%len),y=Math.sin(i*2.3+clk*6)*11*w;glint(q,y,2.2+(i%3)*1.3,[WH,YE,LI,GO][i%4],clk*4+i,fade);}
  if(head<1){light(s1,0,15*w,PU,.9);light(s1,0,10*w,GO,1);light(s1,0,6*w,WH,1);glint(s1,0,14*w,WH,clk*8,1);}
  g.restore();g.save();
  light(x0,y0,19*w,PU,.9*fade);light(x0,y0,12*w,GO,.95*fade);light(x0,y0,6*w,WH,fade);glint(x0,y0,13*w,WH,clk*3,fade);glint(x0,y0,9*w,YE,-clk*3+.4,fade);
  if(t>HIT){const k=(t-HIT)/(LEN_B-HIT),R0=(big?44:30);light(x1+6,y1,R0*(.8+k*.5),PU,(1-k)*1.1);light(x1+6,y1,R0*.62,GO,(1-k)*1.05);light(x1+6,y1,R0*.3,WH,(1-k)*1.1);
    for(let i=0;i<9;i++){const a=i*.698+.3,q0=R0*(.25+k*.75),q1=q0+R0*.42*(1-k);g.globalAlpha=(1-k);g.strokeStyle=[LI,GO,YE][i%3];g.lineWidth=2;g.beginPath();g.moveTo(x1+6+Math.cos(a)*q0,y1+Math.sin(a)*q0);g.lineTo(x1+6+Math.cos(a)*q1,y1+Math.sin(a)*q1);g.stroke();}
    g.globalAlpha=(1-k)*.9;for(const[c,m]of[[LI,1],[YE,.72]]){g.strokeStyle=c;g.lineWidth=2.4*(1-k)+.4;g.beginPath();g.ellipse(x1+6,y1,R0*m*(.3+k),R0*m*(.3+k)*.8,0,0,7);g.stroke();}
    glint(x1+6,y1,R0*.62*(1-k*.6),WH,k*1.2,(1-k)*.95);}
  g.restore();g.globalAlpha=1;
}
/* little lights that fall like stars after a hit */
const embers=[];function shower(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=25+Math.random()*75;embers.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,t:.7+Math.random()*.7,m:1.4,r:1.6+Math.random()*2.6,c:[LI,WH,GO,YE,PU][i%5],w:Math.random()*6});}}
/* time is up: the fog rolls over the Heroes */
function fogwave(S){const t=(clk-S.wave)/.75;if(t>1.5){S.wave=0;return;}const f=t>1?1.5-t:.5,x=S.fx-(S.fx-HX)*Math.min(1,t);for(let i=0;i<9;i++)puff(x+Math.cos(i*2.1+clk*3)*17,GY-20+Math.sin(i*1.7+clk*4)*17,13+(i%3)*4,Math.min(.8,f*1.7));}
const joy=a=>{const t=a%1.1;return calm?[10,0]:t<.45?[11,Math.sin(t/.45*3.14)*8]:[10,0];};
const HX=23,LX=57,GY=98;A.fight();A.guard();
/* battle poses, or the plain standing ones until the sheet has loaded */
const fighter=(who,f,x,y,o)=>{if(!A.fight(g,who,f,x,y,o))who==='lumi'?A.walk(g,who,'right',0,x,y,o):A.person(g,who,'right',0,x,y,o);};
function draw(){
  const S=G||DEMO,wd=S.wd;const sk=clk-S.shake<.22?(1-(clk-S.shake)/.22)*2.2:0;g.setTransform(Z,0,0,Z,Math.sin(clk*90)*sk*Z,Math.cos(clk*77)*sk*.6*Z-OY*Z);const pl=A.place(g,PL[wd.id],W,GY,OY);if(!pl){if(OY<0){g.fillStyle='#24145c';g.fillRect(0,OY,W,-OY);}g.imageSmoothingEnabled=false;g.drawImage(back(wd),0,0);g.imageSmoothingEnabled=true;deco(wd,0);}
  /* the field gets a little darker, so the light stands out */
  if(S.beam){const t=clk-S.beam.at,f=t>LEN_B-.2?Math.max(0,(LEN_B-t)/.2):Math.min(1,t/.06);g.fillStyle=`rgba(26,10,60,${.4*f*(S.beam.big?1.2:1)})`;g.fillRect(-4,OY-4,W+8,H-OY+8);}
  const bob=calm?0:Math.sin(clk*2.6)*.6,cel=S.mode==='free',hurt=clk-S.hurt<1.1;
  shade(HX,GY,8);shade(LX,GY,8);
  const idle=calm?0:(clk*1.7|0)%2,since=v=>clk-v,late=S.mode==='late'&&S.wave0?since(S.wave0):-1;
  if(cel){const p=joy(since(S.at)),q=joy(since(S.at)+.3);fighter(S.hero,p[0],HX,GY-p[1]);fighter('lumi',q[0],LX,GY-q[1]);}
  else if(S.mode==='walk'){A.person(g,S.hero,'right',(clk*7|0)%4,HX,GY);A.walk(g,'lumi','right',(clk*7|0)%4,LX,GY);}
  else{
    /* the Hero calls the letters with the sword up, holds it high while they fly to Lumi, then lowers it (never a thrust: Lumi stands right in front) */
    const lt=S.lt&&S.lt.length?S.lt[S.lt.length-1].at:-9,go=S.go!=null?S.go:-9;if(S.go!=null)S.sw=S.go;const w=since(S.sw==null?-9:S.sw);
    const h=late>=0?(late<.55?8:late<1.5?9:idle):w>-.2&&w<.3?3:w>=.3&&w<.75?6:since(lt)<.32?3:S.lt&&S.lt.length?2:idle;
    /* Lumi gathers the light in her star, then lets it go */
    const c=since(S.cast),l=late>=0?(late<.6?8:late<1.5?9:idle):S.beam?(c<.05?4:c<.36?5:6):c<LEN_B+.55&&c>0?7:S.go!=null?(since(S.go)>.3?4:since(S.go)>.12?3:2):idle;
    const kick=!calm&&S.beam?Math.max(0,1-c*3)*3:0,back=late>=.55&&late<1.5&&!calm?Math.min(4,(late-.55)*22):0;
    fighter(S.hero,h,HX-back,GY);fighter('lumi',l,LX-kick-back,GY);
  }
  /* the guardian */
  const x=S.fx,f=S.fk,hop=S.free?Math.abs(Math.sin(clk*7))*4:Math.abs(Math.sin(clk*3.2))*1.6,hit=clk-S.hit<.3,peek=clk-S.hit<.75;shade(x,GY,24);
  A.guard(g,f,S.free||peek?3:(clk*4|0)%2,x+(hit&&!calm?Math.sin(clk*40)*1.2:0),GY-(calm?0:hop),{flip:true});
  if(!S.free){if(peek){const q=(clk-S.hit)/.75;g.save();fog(x,GY,S.left*q*q,S.all);g.restore();}else fog(x,GY,S.left,S.all);}
  else for(let i=0;i<4;i++){const u=((clk-S.at)*.62+i*.27)%1.2;if(clk-S.at>i*.3&&u<1)heart(x-15+i*10+Math.sin(clk*3+i)*2,GY-52-u*24,3.4,1-u*u);}
  if(S.wave)fogwave(S);
  if(S.beam)beam(S);letters(S);
  if(!pl)deco(wd,1);for(const p of sparks){g.fillStyle=p.c;g.fillRect(p.x,p.y,2,2);}if(embers.length){g.save();for(const p of embers)glint(p.x,p.y,p.r*(.7+.3*Math.sin(clk*14+p.w)),p.c,p.w+clk*2,Math.min(1,p.t*1.8));g.restore();}
}
const DEMO={wd:WD[1],hero:'girl',fx:0,fk:1,left:4,all:5,lt:[],go:null,beam:null,shake:-9,cast:-9,hit:-9,hurt:-9,mode:'play'};
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;if(!HPF.open)clk+=dt;const S=G||DEMO;
  for(let i=sparks.length;i--;){const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;if((p.t-=dt)<=0)sparks.splice(i,1);}
  for(let i=embers.length;i--;){const p=embers[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.vy+=46*dt;if((p.t-=dt)<=0)embers.splice(i,1);}
  if(S.beam){const t=clk-S.beam.at;if(t>=HIT&&!S.beam.hit){S.beam.hit=1;S.hit=clk;if(!calm)S.shake=clk;shower(S.fx,GY-21,S.beam.big?46:24);if(S.after){const f=S.after;S.after=null;f();}}if(t>=LEN_B)S.beam=null;}
  if(!G){DEMO.fx=W-36;const t=clk%5.2,w='magic',k=Math.min(5,Math.floor((t-.6)/.26));if(t<.5){DEMO.lt=[];DEMO.go=null;}else if(t<2.4){DEMO.ln=5;while(DEMO.lt.length<k)DEMO.lt.push({c:w[DEMO.lt.length],i:DEMO.lt.length,at:clk});}else if(DEMO.go==null&&DEMO.lt.length===5){DEMO.go=clk;}if(DEMO.go!=null&&clk-DEMO.go>.36&&DEMO.lt.length){DEMO.lt=[];DEMO.cast=clk;DEMO.beam={at:clk};}}
  else if(!HPF.open)tick(dt);
  draw();
}
/* ---- the game ---- */
/* the five best rounds of each kind. 10 and 20 words carry on the lists that the old Typing Quest kept */
const KEY=(m,l)=>(m||cfg.mode)==='words'?'typingQuest_scores_'+({5:'short',10:'quick',20:'full'})[l||cfg.len]:'typingQuest_scores_gap'+(l||cfg.len),tops=(m,l)=>{const t=store.get(KEY(m,l),[]);return Array.isArray(t)?t:[];};
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const name=q=>/[A-Z]/.test(q.a)&&!/[.?!]$/.test(q.a.replace('U.K.',''));
function begin(){
  HP.ctx();const n=+cfg.len,src=cfg.mode==='gap'?DATA.gap:PV.pool(),seen=store.get('hp-tq2-seen-'+cfg.mode,[]);
  const pool=shuffle(src).sort((a,b)=>seen.indexOf(a.a)-seen.indexOf(b.a)),cap=cfg.mode==='words'?pool.filter(name).slice(0,n===5?1:n===10?2:4):[];/* names (countries, months, days…) come in every round */
  const qs=[...cap,...pool.filter(q=>cfg.mode!=='words'||!name(q))].slice(0,n);store.set('hp-tq2-seen-'+cfg.mode,[...seen.filter(s=>!qs.some(q=>q.a===s)),...qs.map(q=>q.a)].slice(-Math.floor(src.length*.7)));
  const per=n===5?[5]:n===10?[5,5]:[5,5,5,5],o=shuffle([0,1,2,3]);
  G={began:Date.now(),qs:shuffle(qs),n,i:0,per,k:0,order:o,hero:cfg.hero,score:0,show:0,hearts:3,combo:0,best:0,right:0,miss:[],freed:[],lt:[],go:null,beam:null,shake:-9,cast:-9,hit:-9,hurt:-9,fx:0,mode:'walk',t:0,typed:'',slips:0};
  for(const m of['title','res'])$(m).hidden=true;$('game').hidden=false;size();$('score').textContent=0;BG.currentTime=0;music(true);guard();hud();kb();$('inp').focus({preventScroll:true});
}
function guard(){const G0=G;G.wd=WD[G.order[G.k]];G.fk=G.order[G.k];G.all=G.left=G.per[G.k];G.free=false;G.mode='walk';G.fx=W+30;G.t=0;const w=WHO[G.fk];msg(w[0],w[1]+' が きた！');vis('hidden');wait(1300,()=>{msg();vis('');ask();});}
const vis=v=>{for(const i of['word','tiles','time'])$(i).style.visibility=v;};
const wait=(ms,f)=>{const me=G;let left=ms,t=performance.now();const go=()=>{if(G!==me)return;const n=performance.now();if(!HPF.open)left-=n-t;t=n;left<=0?f():setTimeout(go,Math.min(100,left+5));};setTimeout(go,60);};
function msg(a,b){const m=$('msg');m.hidden=!a;$('combo').hidden=!!a;if(a)m.innerHTML=a+`<span class="jp">${ruby(b)}</span>`;}
function hud(){$('round').innerHTML=`<b>${Math.min(G.i+1,G.n)}</b>/${G.n}`;$('round').setAttribute('aria-label',`${Math.min(G.i+1,G.n)} of ${G.n}`);$('hearts').innerHTML=[1,2,3].map(i=>`<img src="${PV.ui(i<=G.hearts?'heart_red':'heart_black')}" class="${i<=G.hearts?'':'off'}" alt="">`).join('');$('hearts').setAttribute('aria-label',G.hearts+' hearts');$('combo').textContent=G.combo>1?G.combo+' in a row! '+G.combo+'れんぞく':'';}
/* 10月(じゅうがつ): the reading belongs to the number too */
const month=j=>{const m=/^(\d+月)\(([^)]+)\)$/.exec(j);return m?`<ruby>${m[1]}<rt>${m[2]}</rt></ruby>`:ruby(j);};
function ask(){
  const q=G.q=G.qs[G.i];G.mode='play';G.t=0;G.typed='';G.ghost=0;G.slip=0;G.capAt=-1;G.caps=0;capHint(-1);$('time').className='';lock=false;G.lt=[];$('inp').value='';hud();$('tiles').classList.remove('done','reveal');
  $('pic').hidden=!q.p;$('pic').onerror=()=>{$('pic').hidden=true;};const nx=G.qs[G.i+1];if(nx&&nx.p)new Image().src=PV.word(nx.p);if(q.p)$('pic').src=PV.word(q.p);
  $('q').innerHTML=q.en?`<span class="en">${esc(q.en).replace('___','<u>&nbsp;</u>')}</span><span class="ja">${ruby(q.jp)}</span>`:month(q.jp);
  $('tiles').innerHTML=[...q.a].map((c,i)=>c===' '?`<span class="sp${i===mid(q.a)?' br':''}"></span>`:/[^a-z]/i.test(c)?`<span class="pu">${c}</span>`:`<span class="t" style="--i:${i}"></span>`).join('');fitTiles();paint();$('tip').innerHTML=G.i<1?ruby('★の ところで、答(こた)えの ヒントが 出(で)るよ'):'';
}
/* the space nearest to the middle: long phrases are broken there on a phone */
const mid=a=>{let b=-1;[...a].forEach((c,i)=>{if(c===' '&&(b<0||Math.abs(i-a.length/2)<Math.abs(b-a.length/2)))b=i;});return b;},lines=a=>{const b=mid(a);return b<0?[a]:[a.slice(0,b),a.slice(b+1)];};
function fitTiles(){if(!G||!G.q)return;const L=G.q.a.length>15&&$('tiles').clientWidth<560,n=L?Math.max(...lines(G.q.a).map(s=>s.length)):G.q.a.length,g0=n>10?3:5;$('tiles').classList.toggle('two',L);const w=Math.min(innerWidth>699?60:46,Math.floor(($('tiles').clientWidth-6-g0*(n-1))/n));$('tiles').style.setProperty('--w',w+'px');$('tiles').style.setProperty('--g',g0+'px');}
const plain=s=>s.replace(/[^a-z]/gi,'');
/* a capital in the answer must be typed as a capital; a small letter may be either */
const fits=(c,a)=>c===a||(a>='a'&&a<='z'&&c.toLowerCase()===a),big=c=>c>='A'&&c<='Z';
function paint(){const a=G.q.a,n=G.typed.length;let k=0;[...$('tiles').children].forEach((e,i)=>{if(!e.classList.contains('t'))return;const on=k<n;e.className='t'+(!on&&k===n&&G.capAt===k&&G.caps>=2?' up':'')+(on?' on':'')+(k===n&&!lock?' now':'')+(!on&&k<G.ghost?' hint':'');e.textContent=on||k<G.ghost?a[i]:'';k++;});if(G.q.en){const u=$('q').querySelector('u');u.textContent=lock?a:'';if(!lock)u.innerHTML='&nbsp;';}}
const tileAt=k=>[...$('tiles').querySelectorAll('.t')][k];
/* two misses on a capital: say so, and show how */
function capHint(m){const on=m>=0;$('cap').hidden=!on;if(on){$('cap').innerHTML=`<kbd>⇧ Shift</kbd><i>+</i><kbd>${plain(G.q.a)[m]}</kbd><span>Use a BIG letter!<span class="jp">${ruby('大文字(おおもじ)で うってね！')}</span></span>`;const e=tileAt(m);e&&e.classList.add('up');}else document.querySelectorAll('.t.up').forEach(e=>e.classList.remove('up'));}
$('inp').addEventListener('input',()=>{
  if(!G||G.mode!=='play'||lock||HPF.open)return;const raw=$('inp').value.normalize('NFKC');
  if(/[\u3040-\u30ff\u4e00-\u9fff]/.test(raw)){$('tip').innerHTML=ruby('キーボードを 英語(えいご)に かえてね！（A あ キー）');document.body.classList.contains('kb')&&msg('ABC','キーボードを 英語(えいご)に かえてね！');$('inp').value='';return;}
  if(!$('msg').hidden)msg();
  const v=plain(raw),lead=w=>{let k=0;const p=plain(w);while(k<v.length&&k<p.length&&fits(v[k],p[k]))k++;return k;};
  let a=plain(G.q.a),m=lead(G.q.a);if(G.q.o&&!G.ghost)for(const w of G.q.o){const k=lead(w);if(k>m){G.q=Object.assign({},G.q,{a:w,s:'word_'+w.toLowerCase().replace(/[^a-z0-9]+/g,'_')});a=plain(w);m=k;}}
  if(v.length>m){/* a wrong letter only shakes: no heart is lost */G.slip++;G.slips++;const e=tileAt(m);if(e){e.classList.remove('no');void e.offsetWidth;e.classList.add('no');}sfx.tick();$('inp').value=a.slice(0,m);if(big(a[m])){if(G.capAt!==m){G.capAt=m;G.caps=0;}if(++G.caps>=2)capHint(m);}}
  if(m!==G.typed.length){const more=m>G.typed.length;G.typed=a.slice(0,m);if(v.length===m||more){const s=v.length>m;paint();if(s){const e=tileAt(m);e&&e.classList.add('no');}}G.ln=a.length;G.go=null;G.lt=G.lt.filter(l=>l.i<m);for(let i=G.lt.length;i<m;i++)G.lt.push({c:a[i],i,at:clk});if(more){capHint(-1);sfx.gem();const e=tileAt(m-1);e&&e.classList.add('pop');}}
  if(m===a.length)good();
});
function good(){
  lock=true;paint();$('tiles').classList.add('done');const q=G.q,mult=G.combo>=8?2:G.combo>=5?1.5:G.combo>=3?1.2:1;G.score+=Math.round(Math.max(10,Math.floor((1-G.t/LIMIT)*100))*mult);G.right++;window.HPA&&HPA.right(q.a);G.combo=G.slip?0:G.combo+1;G.best=Math.max(G.best,G.combo);hud();sfx.right();PV.say(q.s);
  if(G.slip>2||G.ghost>=plain(q.a).length*.7)miss(q);G.mode='cast';const last=G.left===1;G.go=clk+.12;
  wait(470,()=>{G.lt=[];G.go=null;G.cast=clk;G.beam={at:clk,big:last||G.combo>=5};beamSound(last||G.combo>=5);G.after=()=>{G.left--;sfx.scare(G.combo);G.push=14;if(last){G.free=true;G.freed.push(G.fk);G.mode='free';G.at=clk;sfx.power();burst(G.fx,GY-24,['#ffb02e','#fff','#d9b8ff'],20);shower(G.fx,GY-24,40);msg('THANK YOU!',WHO[G.fk][1]+'の きりが はれた！');wait(2100,()=>{msg();G.k++;next(true);});}else wait(q.en?1500:900,()=>next());};});
}
/* a rising shimmer for the starlight */
function beamSound(big){if(!HP.snd.sfx)return;const c=HP.ctx();if(!c)return;const t=c.currentTime,n=(f,f2,d,v,ty,dl)=>{const o=c.createOscillator(),k=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+dl);o.frequency.exponentialRampToValueAtTime(f2,t+dl+d);k.gain.setValueAtTime(.0001,t+dl);k.gain.exponentialRampToValueAtTime(v,t+dl+.02);k.gain.exponentialRampToValueAtTime(.0001,t+dl+d);o.connect(k);k.connect(c.destination);o.start(t+dl);o.stop(t+dl+d+.05);};n(420,1500,.22,.05,'triangle',0);n(840,2600,.3,.03,'sine',.03);[1568,2093,2637,3136].forEach((f,i)=>n(f,f*1.01,.22,.028,'sine',.16+i*.05));if(big)n(110,52,.45,.12,'sine',.14);}
const miss=q=>{if(!G.miss.includes(q))G.miss.push(q);};
function next(newG){G.i++;if(G.i>=G.n)return over(true);newG?guard():ask();}
function late(){lock=true;G.mode='late';G.hearts--;G.combo=0;G.lt=[];G.wave=G.wave0=clk;wait(560,()=>{G.hurt=clk;G.shake=clk;sfx.ouch();});miss(G.q);G.typed=plain(G.q.a);paint();hud();PV.say(G.q.s);msg('It was “'+esc(G.q.a)+'”!','つぎは できるよ！');wait(2700,()=>{msg();if(G.hearts<=0)return over(false);G.left--;if(G.left<1){G.k++;next(true);}else next();});}
function tick(dt){
  const far=W-36,near=LX+42;
  if(G.mode==='walk')G.fx+=(far-G.fx)*Math.min(1,dt*3.4);
  if(G.mode==='play'){G.t+=dt;const f=Math.min(1,G.t/LIMIT);G.fx+=(far+(near-far)*f-G.fx)*Math.min(1,dt*3);$('clock').firstElementChild.style.width=(1-f)*100+'%';const l=Math.max(0,Math.ceil(LIMIT-G.t));if(G.sec!==l){G.sec=l;$('sec').textContent=l;$('time').classList.toggle('low',l<=5);if(l<=5&&l>0)sfx.tick();}
    if(G.t>=HINT&&!G.ghost){G.ghost=99;$('time').classList.add('shown');paint();$('tiles').classList.add('reveal');sfx.tick();}if(G.t>=LIMIT)late();}
  if(G.push>0){const d=Math.min(G.push,dt*60);G.push-=d;G.fx=Math.min(far+6,G.fx+d);}
  if(Math.round(G.show)!==G.score){G.show+=(G.score-G.show)*Math.min(1,dt*9)+.5;if(G.show>G.score)G.show=G.score;$('score').textContent=Math.round(G.show);}
}
function over(won,early){
  const S=G,done=S.right,sec=Math.round((Date.now()-S.began)/1000),list=tops(),old=list.length?list[0].score:0,clean=S.miss.length,perfect=won&&!clean&&!S.slips;if(perfect)S.score+=S.n===5?100:200;
  const rec=S.score>old;if(S.score>0){list.push({score:S.score,time:sec});list.sort((a,b)=>b.score-a.score||a.time-b.time);store.set(KEY(),list.slice(0,5));}let st=won?(clean===0?3:clean<=S.n*.3?2:1):HPF.stars(done,S.n,clean<=done*.3?2:1);HPF.earn(early?done:won?S.n:Math.max(1,done),S.n);window.HPA&&HPA.game('typing',{won,early,clean:!S.miss.length,gold:won&&S.n>=20&&S.hearts===3},$('res'));PV.next&&PV.next();
  G=null;lock=true;$('inp').blur();$('game').hidden=true;kb();const E=$('res');E.hidden=false;won?sfx.win():sfx.treasure();music(false);const L=S.miss.slice(0,8);
  E.innerHTML=`<div class="sheet"><img class="lm" src="/sneak-peek/quest-kit/lumi/${won||early?'laugh':'happy'}.webp" alt="Lumi"><h2>${won?'You did it!':'Great effort!'}</h2><span class="jp">${won?'やったね！ たすけてくれて ありがとう！':'よく がんばったね！ また あそぼうね！'}</span><div class="stars" role="img" aria-label="${st} of 3 stars">${[1,2,3].map(i=>`<img src="${PV.ui('star')}" class="${i<=st?'':'off'}" alt="">`).join('')}</div><div class="big">${S.score.toLocaleString()}</div>${rec?'<div class="nb">New best! しんきろく！</div>':`<span class="jp">Best さいこうきろく ${old.toLocaleString()}</span>`}${perfect?`<div class="pf">Perfect! +${S.n===5?100:200}<span class="jp">かんぺき！ ボーナス</span></div>`:''}<b>${done} / ${S.n} ・ ${mmss(sec)}${S.best>2?' ・ '+S.best+' in a row!':''}</b>${S.freed.length?'<canvas id="free"></canvas>':''}
  <div class="row"><button class="lk-go" id="ag">AGAIN<span class="jp">もういちど</span></button><button class="lk-go fun" id="mn">MENU<span class="jp">メニュー</span></button></div>${L.length?`<b>Practice these<span class="jp">もういちど れんしゅう</span></b><div class="ml">${L.map((q,i)=>`<button data-i="${i}">${q.p?`<img src="${PV.word(q.p)}" alt="">`:''}<span>${q.en?esc(q.en.replace('___',q.a)):q.a}<span class="jp">${ruby(q.jp)}</span></span><img class="s" src="${PV.ui('sound')}" alt=""></button>`).join('')}</div>`:''}</div>`;
  E.scrollTop=0;E.onclick=e=>{const b=e.target.closest('[data-i]');if(b)PV.say(L[+b.dataset.i].s);};$('ag').onclick=begin;$('mn').onclick=menu;
  const c=$('free');if(c){const w=c.clientWidth;c.width=w*2;c.height=148;const x=c.getContext('2d');x.scale(1.5,1.5);S.freed.forEach((f,i)=>A.foe(x,f,3,w*2/1.5/(S.freed.length+1)*(i+1),92,{k:1.7}));}
}
function menu(){G=null;music(false);sfx.tap();$('res').hidden=$('game').hidden=true;$('title').hidden=false;kb();home();}
function home(){if(G)return;$('show').append(cv);size();const c=(k,o,h)=>`<button type="button" class="lk-c opt" data-k="${k}" data-v="${o[0]}" aria-pressed="${cfg[k]===o[0]}">${h}</button>`;
  $('o-mode').innerHTML=MODE.map(o=>c('mode',o,`<img src="${PV.word(o[1])}" alt=""><span>${o[2]}<span class="jp">${o[3]}</span></span>`)).join('');$('o-len').innerHTML=LEN.map(o=>c('len',o,`<span>${o[1]}<span class="jp">${o[2]}</span></span>`)).join('');$('o-hero').innerHTML=HERO.map(o=>{const h=`<canvas width="132" height="132"></canvas><span>${o[1]}<span class="jp">${o[2]}</span></span>`;return c('hero',o,h);}).join('');A.ready(()=>document.querySelectorAll('#o-hero [data-v]').forEach(b=>{const x=b.querySelector('canvas').getContext('2d');x.setTransform(4.1,0,0,4.1,0,0);x.clearRect(0,0,40,40);A.person(x,b.dataset.v,'down',0,16,49);if(window.HPHero)b.querySelector('span').firstChild.data=HPHero.name(b.dataset.v);}));DEMO.hero=cfg.hero;store.set('hp-hero',cfg.hero);store.set('hp-tq2',cfg);}
$('title').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;cfg[b.dataset.k]=b.dataset.v;sfx.tap();home();const n=document.querySelector(`[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`);n&&n.focus({preventScroll:true});};
const sc=()=>{$('sl').innerHTML=LEN.map(o=>`<button type="button" class="lk-c opt" data-l="${o[0]}" aria-pressed="${o[0]===SL}">${o[1]}</button>`).join('');$('sm').innerHTML=MODE.map(o=>`<button type="button" class="lk-c opt" data-m="${o[0]}" aria-pressed="${o[0]===SM}">${o[2]}</button>`).join('');const t=tops(SM,SL);$('st').innerHTML=t.length?t.map((e,i)=>`<li><b>${i+1}</b><span>${(+e.score||0).toLocaleString()}</span><i>${mmss(+e.time||0)}</i></li>`).join(''):`<li class="no">No scores yet!<span class="jp">まだ スコアが ないよ</span></li>`;};let SM='words',SL='5';
const scores=on=>{$('scores').hidden=!on;sfx.tap();if(on){SM=cfg.mode;SL=cfg.len;sc();$('sx').focus();}else $('sb').focus();};$('sb').onclick=()=>scores(1);$('scores').onclick=e=>{const b=e.target.closest('[data-l],[data-m]');if(b){if(b.dataset.l)SL=b.dataset.l;else SM=b.dataset.m;sc();sfx.tap();}else if(e.target===$('scores')||e.target.id==='sx')scores(0);};
const how=on=>{$('how').hidden=!on;if(on)$('howx').focus({preventScroll:true});else $('hb').focus();sfx.tap();};$('hb').onclick=()=>how(1);$('howx').onclick=()=>how(0);$('how').onclick=e=>{if(e.target===$('how'))how(0);};addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('how').hidden)how(0);if(!$('scores').hidden)scores(0);});
document.querySelectorAll('[data-ui]').forEach(e=>e.src=PV.ui(e.dataset.ui));$('ti').src=PV.ui('stopwatch');
$('go').onclick=()=>{$('field').prepend(cv);begin();};
$('say').innerHTML=ic('sound');$('hm').innerHTML=ic('home');const sn=()=>{$('snd').innerHTML=ic(HP.snd.sfx?'sound':'mute');};sn();$('snd').onclick=()=>{const on=!HP.snd.sfx;HP.snd.sfx=HP.snd.voice=HP.snd.music=on;store.set('hp-kit-sound',HP.snd);sn();music(bgOn);sfx.tap();};
$('say').onclick=()=>{if(G&&G.q)PV.say(G.q.en&&!lock?G.q.h:G.q.s);$('inp').focus({preventScroll:true});};
$('fin').onclick=()=>HPF.ask(()=>{if(!G)return;G.right?over(false,true):menu();},()=>$('inp').focus({preventScroll:true}));
$('game').addEventListener('pointerdown',e=>{if(!e.target.closest('button')&&G){e.preventDefault();$('inp').focus({preventScroll:true});}});
addEventListener('keydown',e=>{if(G&&!HPF.open&&document.activeElement!==$('inp')&&/^[a-z]$/i.test(e.key))$('inp').focus({preventScroll:true});});
/* the on-screen keyboard: everything moves into the space above it */
function kb(){const v=window.visualViewport,phone=innerWidth<600&&matchMedia('(pointer:coarse)').matches;let h=v?v.height:innerHeight;const on=!!G&&(h<520||phone);if(on&&h>=520)h=Math.round(h*.5);/* on a phone, stay in the part that the keyboard never covers */document.documentElement.style.setProperty('--vh',h+'px');document.documentElement.style.setProperty('--top',(v?v.offsetTop:0)+'px');document.body.classList.toggle('kb',on);size();fitTiles();}
if(window.visualViewport){visualViewport.addEventListener('resize',kb);visualViewport.addEventListener('scroll',kb);}addEventListener('resize',kb);kb();
document.querySelectorAll('[data-r]').forEach(e=>e.innerHTML=ruby(e.dataset.r));home();requestAnimationFrame(frame);
const LD=$('load');LD&&LD.remove();
window.__tq={g:()=>G,over,cfg,LIMIT,menu,hud,set:q=>{G.qs[G.i]=q;ask();}};
})();
