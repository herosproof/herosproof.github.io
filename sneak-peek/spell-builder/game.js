/* Spell Builder: put the words in order, and the sentence becomes a spell that clears the fog round a guardian */
(function(){'use strict';
const{$,ruby,shuffle,store,calm,esc}=HP,A=HPArt,sfx=Pix.sfx;
const LV=[['easy','sprout','Easy','かんたん'],['mid','swords','Normal','ふつう'],['hard','fire','Hard','むずかしい']],LEN=[['5','5 spells','みじかい'],['10','10 spells','ふつう']];
const HERO=[['girl','Girl','おんなのこ'],['boy','Boy','おとこのこ']];
const cfg=HP.cfg('hp-sb2',{lv:'mid',len:'5'},{lv:'mid',len:'5'});if(!LV.some(l=>l[0]===cfg.lv))cfg.lv='mid';if(!LEN.some(l=>l[0]===cfg.len))cfg.len='5';cfg.hero=store.get('hp-hero','girl')==='boy'?'boy':'girl';let G=null,clk=0;
const WD=[{id:'castle',song:'skip',land:['#7fb45c','#93c76c','#679c4b','#44703a'],path:['#ead7bb','#f4e8d2','#dcc6a4','#b79c7a']},{id:'forest',song:'lantern',land:['#4f9150','#62a65c','#3f7a45','#28533a'],path:['#dcc592','#e8d6a8','#ccb27c','#a98d58']},{id:'mountain',song:'chase',land:['#86594c','#966858','#70473f','#472a2c'],path:['#cfa585','#dcb698','#bd9070','#8f6549']},{id:'sky',song:'dash',land:['#dcebfb','#f1f8ff','#c4daf2','#7f9fcf'],path:['#b2cdec','#c6dcf4','#9cbbe0','#7f9fcf']}];
/* the words of each level: how many cards a sentence has */
const SIZE={easy:[3,4],mid:[4,6],hard:[6,9]};
const PL=['treasure','village','harbour','inn'];
const WHO=[['Mimic','ミミック'],['Golem','ゴーレム'],['Dragon','ドラゴン'],['General Winter','冬将軍(ふゆしょうぐん)']];
A.ready(()=>WD.forEach(w=>A.land(w.id)));const ic=n=>`<img src="${PV.ui(n)}" alt="">`;
/* ---- the field ---- */
const cv=$('cv'),g=cv.getContext('2d');let OY=0,Z=3,K=2,last=0,W=240,H=112,GY=99,bg=null,bk='';
function size(){const q=cv.parentElement,r=q.getBoundingClientRect(),near=q.id==='show';if(!r.width||!r.height)return;const h=r.height-8,w=r.width-8;K=near?Math.min(h/86,w/158):Math.min(w/172,h/128);W=Math.round(w/K);H=Math.round(h/K);GY=H-13;Z=Math.max(2,Math.min(12,K*(devicePixelRatio||1)));const cw=Math.round(W*Z),ch=Math.round(H*Z);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;if(G&&G.orbs)place();if(last&&(!G||G.wd))draw();}}
new ResizeObserver(size).observe($('field'));new ResizeObserver(size).observe($('show'));
function rnd(s){let a=s*9301+49297;return()=>(a=(a*9301+49297)%233280)/233280;}
function back(wd){const key=wd.id+W+'_'+H;if(bk===key)return bg;bk=key;bg=document.createElement('canvas');bg.width=W;bg.height=H;const x=bg.getContext('2d'),r=rnd(wd.id.length*7+3),y0=H-34,C=['#1c1450','#241a60','#2f2272','#3d2c86','#4f3a9a','#6a4fb0'];C.forEach((c,i)=>{x.fillStyle=c;const a=Math.round(y0*i/6),b=Math.round(y0*(i+1)/6)+1;x.fillRect(0,a,W,b-a);if(i)for(let q=0;q<W;q+=2)x.fillRect(q,a-1-(q>>1)%2,1,1);});
  for(let i=0;i<W*H/170;i++){x.fillStyle=['#fff','#ffe9a8','#c9b4ff'][i%3];x.globalAlpha=.35+r()*.6;x.fillRect(r()*W|0,r()*(y0-14)|0,1,1);}x.globalAlpha=1;
  /* the moon */const mx=W-20,my=19;for(const[c,q]of[['#fff3c4',11],['#ffe48a',9.6]]){x.fillStyle=c;for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++)if(i*i+j*j<=q*q)x.fillRect(mx+i,my+j,1,1);}x.fillStyle='#f0c860';for(const[a,b,q]of[[-3,-3,2],[3,2,2.6],[-4,4,1.5]])for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(i*i+j*j<=q*q)x.fillRect(mx+a+i,my+b+j,1,1);
  /* far hills */x.fillStyle='#2b2066';for(let i=0;i<W;i++){const h=10+Math.sin(i*.05)*5+Math.sin(i*.13+1)*3;x.fillRect(i,y0-h|0,1,h+2);}
  const LN=wd.land,PT=wd.path;x.fillStyle=LN[0];x.fillRect(0,y0,W,H-y0);for(let i=0;i<W;i++){x.fillStyle=LN[1+(r()*2|0)];x.fillRect(r()*W|0,y0+r()*30|0,1+r()*3|0,1);}for(let i=0;i<W;i++){const t=H-23+Math.round(Math.sin(i*.09)*1.2),b=H-5+Math.round(Math.sin(i*.12+2));x.fillStyle=LN[3];x.fillRect(i,t-1,1,1);x.fillRect(i,b,1,1);x.fillStyle=PT[3];x.fillRect(i,t,1,1);x.fillStyle=PT[0];x.fillRect(i,t+1,1,b-t-1);x.fillStyle=PT[1];x.fillRect(i,t+1,1,2);x.fillStyle=PT[2];x.fillRect(i,b-2,1,2);}return bg;}
function deco(wd){const n=Math.ceil(W/46),r=rnd(wd.id.length*13+5);g.save();for(let i=0;i<n;i++){const k=5+((i*2+(r()*2|0))%5),p=A.PROPS[wd.id][k],w=22+r()*8|0,h=Math.round(w*p[3]/p[2]),c=A.prop(wd.id,k,w,h);if(c)g.drawImage(c,(i*46+4+r()*20)|0,H-25-h,w,h);}g.restore();}
const shade=(x,y,r)=>{g.fillStyle='rgba(40,20,50,.28)';g.beginPath();g.ellipse(x,y,r,r*.32,0,0,7);g.fill();};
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
const rows=t=>{if(t.length<=17)return[t];let b=0;[...t].forEach((c,i)=>{if(c===' '&&Math.abs(i-t.length/2)<Math.abs(b-t.length/2))b=i;});return b?[t.slice(0,b),t.slice(b+1)]:[t];};
const wide=S=>Math.min(9.5,(W-12)/Math.max(...S.rw.map(r=>r.length))),spot=(i,S)=>{let r=0,k=i;while(k>S.rw[r].length&&r<S.rw.length-1){k-=S.rw[r].length+1;r++;}const w=wide(S),n=S.rw[r].length,m=Math.max(6+w*n/2,Math.min(W-6-w*n/2,W*(cv.parentElement.id==='show'?.34:.46)));return[m+(k-(n-1)/2)*w,(cv.parentElement.id==='show'?10:GY-(S.rw.length>1?93:84)+r*15)+(calm?0:Math.sin(clk*3+i*.5)*1)];};
function letters(S){
  const L=S.lt;if(!L||!L.length)return;const go=S.go;g.save();g.textAlign='center';g.textBaseline='middle';
  L.forEach((l,i)=>{let[x,y]=spot(l.i,S),a=Math.min(1,(clk-l.at)/.18),z=Math.min(13.5,wide(S)*1.6)*(1+(1-a)*.9),al=a;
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
const HX=20,LX=55;A.fight();A.guard();
/* battle poses, or the plain standing ones until the sheet has loaded */
const fighter=(who,f,x,y,o)=>{if(!A.fight(g,who,f,x,y,o))who==='lumi'?A.walk(g,who,'right',0,x,y,o):A.person(g,who,'right',0,x,y,o);};
/* bolts of light from the sword to a word, and little words of praise */
const bolts=[],pops=[],pop=(t,x,y,z,c)=>pops.push({t,x:Math.max(18,Math.min(W-18,x)),y,z:z||7,c:c||YE,at:clk});
function magic(){for(const b of bolts){const t=(clk-b.at)/.26;if(t>1)continue;const h=Math.min(1,t*2.4),f=1-Math.max(0,t-.4)/.6,x0=HX+13,y0=GY-39,x=x0+(b.x-x0)*h,y=y0+(b.y-y0)*h;g.save();g.lineCap='round';for(const[c,w]of[[PU,7],[GO,4],[YE,2.4],[WH,1.2]]){g.globalAlpha=f*(w>6?.6:1);g.strokeStyle=c;g.lineWidth=w*f;g.beginPath();g.moveTo(x0+(x-x0)*Math.max(0,t-.35),y0+(y-y0)*Math.max(0,t-.35));g.lineTo(x,y);g.stroke();}g.restore();light(x0,y0,10,GO,f);glint(x,y,11*f,WH,clk*6,1);}
  g.save();g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(const p of pops){const u=clk-p.at;if(u>.9)continue;g.globalAlpha=Math.min(1,(1-u/.9)*2);g.font=`700 ${p.z}px Fredoka,sans-serif`;g.lineWidth=2.6;g.strokeStyle='#4a2080';g.strokeText(p.t,p.x,p.y-u*13);g.fillStyle=p.c;g.fillText(p.t,p.x,p.y-u*13);}g.restore();while(bolts.length&&clk-bolts[0].at>.3)bolts.shift();while(pops.length&&clk-pops[0].at>.9)pops.shift();}
function draw(){
  const S=G||DEMO,wd=S.wd;const sk=clk-S.shake<.22?(1-(clk-S.shake)/.22)*2.2:0;g.setTransform(Z,0,0,Z,Math.sin(clk*90)*sk*Z,Math.cos(clk*77)*sk*.6*Z-OY*Z);const pl=A.place(g,PL[S.fk],W,GY);if(!pl){g.imageSmoothingEnabled=false;g.drawImage(back(wd),0,0);g.imageSmoothingEnabled=true;deco(wd);}else{g.fillStyle='rgba(22,10,54,.34)';g.fillRect(-4,-4,W+8,H+8);}
  /* the field gets a little darker, so the light stands out */
  if(S.beam){const t=clk-S.beam.at,f=t>LEN_B-.2?Math.max(0,(LEN_B-t)/.2):Math.min(1,t/.06);g.fillStyle=`rgba(26,10,60,${.4*f*(S.beam.big?1.2:1)})`;g.fillRect(-4,-4,W+8,H+8);}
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
    const kick=!calm&&S.beam?Math.max(0,1-c*3)*3:0,back=late>=.55&&late<1.5&&!calm?Math.min(1,(late-.55)*22):0;
    fighter(S.hero,h,HX-back,GY);fighter('lumi',l,LX-kick-back,GY);
  }
  /* the fog that creeps along the ground */
  if(S.D>.06&&!S.free)for(let i=0;i<8;i++){const u=i/8;if(u>S.D*1.1)break;puff(S.fx-16-u*(S.fx-HX-26)+Math.sin(clk*1.3+i)*3,GY-9-(i%3)*7+Math.sin(clk*1.7+i*2)*2,13+(i%3)*4,.62);}
  /* the guardian */
  const x=S.fx,f=S.fk,hop=S.free?Math.abs(Math.sin(clk*7))*4:Math.abs(Math.sin(clk*3.2))*1.6,hit=clk-S.hit<.3,peek=clk-S.hit<.75;shade(x,GY,24);
  A.guard(g,f,S.free||peek?3:(clk*4|0)%2,x+(hit&&!calm?Math.sin(clk*40)*1.2:0),GY-(calm?0:hop),{flip:true});
  if(!S.free){if(peek){const q=(clk-S.hit)/.75;g.save();fog(x,GY,S.left*q*q,S.all);g.restore();}else fog(x,GY,S.left,S.all);}
  else for(let i=0;i<4;i++){const u=((clk-S.at)*.62+i*.27)%1.2;if(clk-S.at>i*.3&&u<1)heart(x-15+i*10+Math.sin(clk*3+i)*2,GY-52-u*24,3.4,1-u*u);}
  if(S.wave)fogwave(S);
  if(S.beam)beam(S);letters(S);
  magic();for(const p of sparks){g.fillStyle=p.c;g.fillRect(p.x,p.y,2,2);}if(embers.length){g.save();for(const p of embers)glint(p.x,p.y,p.r*(.7+.3*Math.sin(clk*14+p.w)),p.c,p.w+clk*2,Math.min(1,p.t*1.8));g.restore();}
}const DEMO={wd:WD[1],hero:cfg.hero,fx:0,fk:1,left:4,all:5,lt:[],rw:['I like magic!'],go:null,beam:null,shake:-9,cast:-9,hit:-9,hurt:-9,mode:'play'};
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;if(!HPF.open)clk+=dt;const S=G||DEMO;
  for(let i=sparks.length;i--;){const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;if((p.t-=dt)<=0)sparks.splice(i,1);}
  for(let i=embers.length;i--;){const p=embers[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.vy+=46*dt;if((p.t-=dt)<=0)embers.splice(i,1);}
  if(S.beam){const t=clk-S.beam.at;if(t>=HIT&&!S.beam.hit){S.beam.hit=1;S.hit=clk;if(!calm)S.shake=clk;shower(S.fx,GY-21,S.beam.big?46:24);if(S.after){const f=S.after;S.after=null;f();}}if(t>=LEN_B)S.beam=null;}
  if(!G){DEMO.fx=W-34;const t=clk%6.4,w='I like magic!',k=[0,2,7,13][Math.max(0,Math.min(3,Math.floor((t-.3)/.8)))];if(t<.3){DEMO.lt=[];DEMO.go=null;DEMO.rw=rows(w);}else if(t<3.6){while(DEMO.lt.length<k)DEMO.lt.push({c:w[DEMO.lt.length],i:DEMO.lt.length,at:clk});}else if(DEMO.go==null&&DEMO.lt.length)DEMO.go=clk;if(DEMO.go!=null&&clk-DEMO.go>.5&&DEMO.lt.length){DEMO.lt=[];DEMO.cast=clk;DEMO.beam={at:clk};}}
  else if(!HPF.open)tick(dt);
  draw();
}
/* ---- the game ---- */
const show=id=>{for(const m of['title','pick','game','res'])$(m).hidden=m!==id;};
const norm=a=>a.join(' ').toLowerCase().replace(/[.,!?]/g,'').replace(/’/g,"'").trim();
/* other word orders that are also good English */
const ALSO={'he is very big and very kind':['he is very kind and very big'],'she is proud and strong':['she is strong and proud'],'he is quiet and cool':['he is cool and quiet'],'which is real this or that':['which is real that or this'],'my name is lumi':['lumi is my name'],'i am asking you now':['now i am asking you'],
 'my best memory was the steak':['the steak was my best memory'],'the true power of heroes is working together':['working together is the true power of heroes'],'dragon ate it in one bite':['in one bite dragon ate it'],'what is that light':['what light is that'],'which do you like dogs or cats':['which do you like cats or dogs'],'a panda is black and white':['a panda is white and black'],'a farmer grows rice and vegetables':['a farmer grows vegetables and rice'],
 'there is a bank near the station':['near the station there is a bank'],'there are two cats under the table':['under the table there are two cats'],'if it rains we will stay home':['we will stay home if it rains'],'when i was little i lived in nara':['i lived in nara when i was little'],"my father's brother is my uncle":["my uncle is my father's brother"],"it's cold please close the door":["please close the door it's cold"],
 'the cat is in the box':['in the box is the cat']};
/* the time or the place may also come first (At night I do my homework), and please may stand at either end */
const TAIL=/^(.*?) (every \w+|yesterday|tomorrow|today|then|last \w+|at night|at seven|at seven o'clock|on monday|on tuesday|in summer|in winter|in may|after dinner|before dinner|after school|in the library|in the kitchen|in the bathroom|in my bedroom|in the gym|at the library|at the bakery|at the supermarket|at the station|at the airport|at the aquarium|in the hospital)$/;
const all_=s=>{const a=norm(s.c),q=/\?$/.test(s.e),m=q?null:a.match(TAIL),p=a.match(/^(.*) please$/),r=a.match(/^please (.*)$/);return[a,...(ALSO[a]||[]),...(m?[m[2]+' '+m[1]]:[]),...(p?['please '+p[1]]:[]),...(r?[r[1]+' please']:[])];};
const right=(w,s)=>all_(s).includes(norm(w));
const KEEP=/^(I|I'm|Lumi|Mimic|Golem|Dragon|General|Winter|Japan|King|Elf|Wumble's|Wumble|Woodcutter's|Woodcutters|Fairy's|Fairys|Castle|Area|I!)$/;

const bossOf=s=>({castle:0,forest:1,mountain:2,sky:3})[s]??(Math.random()*4|0),any=a=>a[Math.random()*a.length|0];
function start(st){HP.ctx();sfx.tap();const n=+cfg.len,[lo,hi]=SIZE[cfg.lv],off=p=>Math.max(0,lo-p.c.length,p.c.length-hi),src=HP_LINES.topics.filter(s=>st===-1||s.id===st).flatMap(s=>s.p).filter(p=>p.c.length>2&&p.c.length<10).sort((a,b)=>off(a)-off(b)),seen=store.get('hp-sb2-seen',[]),
  /* only the sentences of this level; a small theme borrows the nearest ones */all=src.filter((p,i)=>!off(p)||i<n+2);
  const qs=shuffle(all).sort((a,b)=>seen.indexOf(a.e)-seen.indexOf(b.e)).slice(0,n).sort((a,b)=>a.c.length-b.c.length);store.set('hp-sb2-seen',[...seen.filter(e=>!qs.some(q=>q.e===e)),...qs.map(q=>q.e)].slice(-110));
  const m=qs.length,per=m>7?[Math.ceil(m/2),m>>1]:[m],b=bossOf(st);
  G={st,qs,n:m,i:0,per,k:0,order:[b,(b+1+(Math.random()*3|0))%4],hero:cfg.hero,stars:0,bad:0,hints:0,miss:[],log:[],lt:[],rw:[''],go:null,beam:null,shake:-9,cast:-9,hit:-9,hurt:-9,fx:0,mode:'walk',combo:0,pts:0,D:0,help:0,orbs:null,lv:cfg.lv};
  $('field').prepend(cv);show('game');size();$('slots').innerHTML='';$('bank').innerHTML='';guard();hud();}
const far=()=>W-34,near=()=>LX+47;
function guard(){G.wd=WD[G.order[G.k]];G.fk=G.order[G.k];G.all=G.left=G.per[G.k];G.free=false;G.D=0;G.mode='walk';G.fx=W+34;Pix.tune(G.wd.song);const w=WHO[G.fk];msg(w[0],w[1]+'を きりから 助(たす)けよう！');vis('hidden');wait(1500,()=>{msg();vis('');ask();});}
const vis=v=>{for(const i of['sp','bank','tools'])$(i).style.visibility=v;};
const wait=(ms,f)=>{const me=G;let left=ms,t=performance.now();const go=()=>{if(G!==me)return;const n=performance.now();if(!HPF.open)left-=n-t;t=n;left<=0?f():setTimeout(go,Math.min(100,left+5));};setTimeout(go,60);};
function msg(a,b){const m=$('msg');m.hidden=!a;if(a)m.innerHTML=a+`<span class="jp">${ruby(b)}</span>`;}

function hud(){$('round').innerHTML=`<b>${Math.min(G.i+1,G.n)}</b>/${G.n}`;$('round').setAttribute('aria-label',`${Math.min(G.i+1,G.n)} of ${G.n}`);$('pts').textContent=G.pts;$('stars').innerHTML=ic('star')+`<b>${G.stars}</b>`;}
function ask(){const s=G.s=G.qs[G.i],hard=G.lv==='hard';G.mode='play';G.lock=false;G.err=0;G.run=0;G.put=[];G.lt=[];G.go=null;G.hinted=false;G.helper=null;G.t0=clk;hud();
  let c=s.c.slice();G.end='';if(hard){const l=c[c.length-1],m=l.match(/[.!?]$/);G.end=m?m[0]:'';c[c.length-1]=l.replace(/[.!?]$/,'');if(!KEEP.test(c[0].replace(/,$/,'')))c[0]=c[0][0].toLowerCase()+c[0].slice(1);}
  G.c=c;G.ways=all_(s);/* seconds until the fog arrives */G.time=G.lv==='easy'?0:hard?8+c.length*2.7:13+c.length*4;
  let w=c.map((t,i)=>({t,k:i}));if(hard&&s.t){const t=s.t;w.push({t:KEEP.test(t)?t:t[0].toLowerCase()+t.slice(1),k:-1});}
  let m,n=0;do{m=shuffle(w);}while(m.slice(0,c.length).every((x,i)=>x.t===c[i])&&++n<20);G.w=m;$('ja').innerHTML=(s.pic?`<img src="${PV.word(s.pic)}" alt="">`:'')+`<span>${ruby(s.j)}</span>`;note('Shoot the words in order!','ことばを じゅんばんに うとう！');
  $('bank').innerHTML=m.map((x,i)=>`<button type="button" class="w c${i%5}" data-w="${i}">${esc(x.t)}</button>`).join('');G.orbs=m.map((x,i)=>({el:$('bank').children[i],at:clk+i*.07,ph:Math.random()*6}));place();line();}
/* where the words float: rows over the Heroes. They fly out of the fog to their places */
function place(){const B=$('bank'),bw=B.clientWidth,bh=Math.max(60,(GY-61)*K);B.style.height=bh+'px';const O=G.orbs.map(o=>Object.assign(o,{w:o.el.offsetWidth,h:o.el.offsetHeight})),gap=9,tot=O.reduce((a,o)=>a+o.w+gap,0),most=Math.max(1,Math.floor(bh/(O[0].h+5)));let R=Math.min(most,Math.max(Math.ceil(tot/(bw*.8)),O.length>4?3:2)),rs;
  for(;;R++){rs=[];const goal=tot/R;let row=[],w=0;for(const o of O){if(row.length&&(w+o.w>bw-8||w+o.w/2>goal&&rs.length<R-1)){rs.push(row);row=[];w=0;}row.push(o);w+=o.w+gap;}rs.push(row);if(rs.length<=R||R>9)break;}
  const n=rs.length,sp=n>1?Math.min(O[0].h+44,(bh-O[0].h)/(n-1)):0,y0=Math.max(5,(bh-O[0].h-sp*(n-1))/2);rs.forEach((row,i)=>{const w=row.reduce((a,o)=>a+o.w,0),free=Math.max(0,bw-w),g0=Math.min(34,free/(row.length+1)),slack=(free-g0*(row.length-1))/2;let x=slack;row.forEach(o=>{o.x=x;o.y=y0+i*sp;o.s=Math.max(0,slack-4);o.d=i%2?-1:1;x+=o.w+g0;});});}
function float(){if(!G||!G.orbs)return;const sp=G.lv==='hard'?1:G.lv==='mid'?.5:.12,sx=(G.fx)*K,sy=(GY-34)*K;for(const o of G.orbs){if(o.gone)continue;const u=Math.max(0,Math.min(1,(clk-o.at)/.45)),e=1-(1-u)**3,t=clk-G.t0,x=o.x+(calm?0:Math.sin(t*(.35+.35*sp))*o.d*o.s*sp),y=o.y+(calm?0:Math.sin(clk*2+o.ph)*3.5);o.px=x;o.py=y;o.el.style.transform=`translate(${(sx+(x-sx)*e).toFixed(1)}px,${(sy+(y-sy)*e-(1-e)*e*90).toFixed(1)}px) scale(${.2+.8*e})`;o.el.style.opacity=u?1:0;}
  const h=G.helper;if(h){const u=(clk-h.at)/8;if(u>1||G.mode!=='play'){h.el.remove();G.helper=null;}else h.el.style.transform=`translate(${(u*($('bank').clientWidth+60)-60).toFixed(1)}px,${(($('bank').clientHeight-54)*(.5+.42*Math.sin(u*9))).toFixed(1)}px) rotate(${Math.sin(clk*3)*12}deg)`;}}
const words=()=>G.put.map(i=>G.w[i].t),fits=t=>{const p=norm([...words(),t]);return G.ways.some(w=>w===p||w.startsWith(p+' '));},nextUp=()=>G.w.findIndex((x,i)=>!G.put.includes(i)&&fits(x.t));
function line(){const n=G.c.length;$('slots').innerHTML=Array.from({length:n},(_,i)=>i<G.put.length?`<span class="w${G.won?' won':''}${i===G.put.length-1&&!G.won?' new':''}">${esc(G.w[G.put[i]].t)}</span>`:`<span class="slot${i===G.put.length?' next':''}"></span>`).join('')+(G.end?`<b class="end">${G.end}</b>`:'');}
function note(a,b,c){$('note').className=c||'';$('note').innerHTML=a+(b?`<span class="jp">${ruby(b)}</span>`:'');}
function ting(n){if(!HP.snd.sfx)return;try{const c=HP.ctx(),o=c.createOscillator(),v=c.createGain(),t=c.currentTime,f=523*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,n)]/12);o.type='triangle';o.frequency.setValueAtTime(f*.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);v.gain.setValueAtTime(.14,t);v.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(v);v.connect(c.destination);o.start(t);o.stop(t+.3);}catch(e){}}
function hit(i){if(!G||G.lock||HPF.open||G.mode!=='play'||G.put.includes(i))return;const o=G.orbs[i],x=(o.px+o.w/2)/K+1,y=(o.py+o.h/2)/K+1;
  if(!fits(G.w[i].t)){sfx.wrong();o.el.classList.remove('no');void o.el.offsetWidth;o.el.classList.add('no');G.err++;G.bad++;G.combo=0;G.D=Math.min(1,G.D+(G.time?.13:0));if(!calm)G.shake=clk;note('Not yet! Another word!','まだだよ。ほかの ことばは？','no');if(G.err===2)miss();if(G.err>=3)glow();return;}
  G.put.push(i);G.run++;G.combo++;G.sw=clk;bolts.push({x,y,at:clk});shower(x,y,16);ting(G.combo-1);const p=10*Math.min(10,G.combo);G.pts+=p;pop(G.combo>2?'x'+G.combo:'+'+p,x,y,7+Math.min(6,G.combo),G.combo>5?'#ffb0e0':YE);$('pts').textContent=G.pts;G.D=Math.max(0,G.D-.1);o.gone=1;o.el.style.visibility='hidden';o.el.classList.remove('hintme');line();
  if(G.put.length===G.c.length)cast();else{if(G.combo===5||G.combo===12||G.combo===20)note(G.combo+' in a row!',G.combo+'れんぞく！ すごい！','ok');else if(G.err<3&&!G.hinted)note('');if(G.err>=3)glow();}}
$('bank').onpointerdown=e=>{const b=e.target.closest('[data-w]'),s=e.target.closest('.hs2');if(b){e.preventDefault();hit(+b.dataset.w);}else if(s)helpHit();};
$('bank').onclick=e=>{if(e.detail)return;const b=e.target.closest('[data-w]');if(b)hit(+b.dataset.w);else if(e.target.closest('.hs2'))helpHit();};
/* now and then a star flies by: tap it, and it blows the fog back and shows the next word */
function helpHit(){const h=G&&G.helper;if(!h||G.lock)return;h.el.remove();G.helper=null;G.pts+=50;G.D=0;hud();sfx.power();shower(W/2,(GY-61)/2,40);pop('FOG GONE!',W/2,GY-70,12);glow();}
function glow(){const i=nextUp(),b=i>=0&&$('bank').querySelector(`[data-w="${i}"]`);$('bank').querySelectorAll('.hintme').forEach(x=>x.classList.remove('hintme'));if(b)b.classList.add('hintme');}
const miss=()=>{if(!G.miss.includes(G.s))G.miss.push(G.s);};
function cast(){const s=G.s,clean=!G.err&&!G.hinted;G.lock=true;$('field').classList.remove('warn');G.orbs.forEach(o=>{if(!o.gone){o.gone=1;o.el.style.visibility='hidden';}});G.log.push(s);const quick=G.time?Math.round((1-G.D)*100):0;G.pts+=100+quick;if(clean)G.stars++;hud();
  const same=norm(words())===norm(s.c),t=same?s.e:(q=>q[0].toUpperCase()+q.slice(1))(words().map((w,i)=>{w=w.replace(/[.,!?]$/,'');return i&&!KEEP.test(w)&&w!=='OK'&&!/^(Guam|Italy|Japan|Kyoto|Nara|Yokohama|English|Monday|Tuesday|Friday|May)$/.test(w)?w[0].toLowerCase()+w.slice(1):w;}).join(' '))+(s.e.match(/[.!?]$/)||['.'])[0];G.won=true;line();G.won=false;const f=$('slots').querySelector('.w');if(f&&G.end)f.textContent=f.textContent[0].toUpperCase()+f.textContent.slice(1);
  sfx.right();PV.say(s.s,s.e);note(any(['Perfect spell!','Your magic is strong!','Amazing!']),'すごい まほう！','ok');G.mode='cast';const last=G.left===1;G.rw=rows(t);G.lt=[...t].map((c,i)=>({c,i,at:clk+i*.018}));
  wait(Math.max(900,Math.min(2100,s.e.length*58)),()=>{G.go=clk;wait(620,()=>{G.lt=[];G.go=null;G.cast=clk;const big=last||clean;G.beam={at:clk,big};beamSound(big);G.after=()=>{G.left--;G.D=0;sfx.scare(3);G.push=12;pop('+'+(100+quick),G.fx-14,GY-66,12);
    if(last){G.free=true;G.mode='free';G.at=clk;sfx.power();burst(G.fx,GY-24,['#ffb02e','#fff','#d9b8ff'],20);shower(G.fx,GY-24,40);msg('THANK YOU!',WHO[G.fk][1]+'の きりが はれた！');wait(2200,()=>{msg();G.k++;next(true);});}else wait(900,()=>next());};});});}
/* a rising shimmer for the starlight */
function beamSound(big){if(!HP.snd.sfx)return;const c=HP.ctx();if(!c)return;const t=c.currentTime,n=(f,f2,d,v,ty,dl)=>{const o=c.createOscillator(),k=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+dl);o.frequency.exponentialRampToValueAtTime(f2,t+dl+d);k.gain.setValueAtTime(.0001,t+dl);k.gain.exponentialRampToValueAtTime(v,t+dl+.02);k.gain.exponentialRampToValueAtTime(.0001,t+dl+d);o.connect(k);k.connect(c.destination);o.start(t+dl);o.stop(t+dl+d+.05);};n(420,1500,.22,.05,'triangle',0);n(840,2600,.3,.03,'sine',.03);[1568,2093,2637,3136].forEach((f,i)=>n(f,f*1.01,.22,.028,'sine',.16+i*.05));if(big)n(110,52,.45,.12,'sine',.14);}
function next(g){G.i++;if(G.i>=G.n)return over(true);g?guard():ask();}
/* the fog reached the Heroes: it rolls over them, then they push it back. Nobody loses a turn */
function covered(){G.mode='late';G.wave=G.wave0=clk;G.err=Math.max(G.err,3);G.bad++;G.combo=0;miss();sfx.ouch();$('field').classList.remove('warn');note('The fog got you! Keep going!','きりに つつまれた！ まけないで！','no');wait(1500,()=>{G.D=.25;G.mode='play';glow();});}
function tick(dt){if(G.mode==='walk')G.fx+=(far()-G.fx)*Math.min(1,dt*3.4);else{if(G.mode==='play'&&G.time){G.D+=dt/G.time*(clk-G.t0>1.2);$('field').classList.toggle('warn',G.D>.66);if(G.D>=1)covered();else if(!G.helper&&!G.helped&&G.i%2===1&&clk-G.t0>2.5){G.helped=G.i;const b=document.createElement('button');b.type='button';b.className='hs2';b.setAttribute('aria-label','Star!');b.innerHTML=ic('star');$('bank').append(b);G.helper={el:b,at:clk};}}if(G.helped!==G.i)G.helped=0;
    const to=far()-(far()-near())*G.D;if(G.push>0){const d=Math.min(G.push,dt*60);G.push-=d;G.fx=Math.min(far()+8,G.fx+d);}else G.fx+=(to-G.fx)*Math.min(1,dt*3);}float();}
$('hear').onclick=()=>{if(G&&G.s)PV.say(G.s.s,G.s.e);};
$('hint').onclick=()=>{if(!G||G.lock||G.mode!=='play'||HPF.open)return;sfx.tap();G.hints++;G.hinted=true;glow();note('Shoot the shining word!','光(ひか)っている ことばだよ！');};
/* ---- the end ---- */
const best=()=>'hp-spell-best-'+cfg.lv+'-'+(G?G.st:0);
function over(won,early){const S=G,b=S.bad+S.hints*.5,st=won?(b<=S.n*.2?3:b<=S.n*.7?2:1):HPF.stars(S.i,S.n,b<=S.i*.4?2:1),k=best(),L=S.miss.length?S.miss:S.log;if(won&&st>store.get(k,0))store.set(k,st);const pk=k+'-p',nb=won&&S.pts>store.get(pk,0);if(nb)store.set(pk,S.pts);HPF.earn(early?S.log.length:S.n,S.n);window.HPA&&HPA.game('spell',{won,early,clean:!b,gold:won&&cfg.lv==='hard'&&S.n>=10},$('res'));Pix.stopMusic();G=null;show('res');won?sfx.win():sfx.treasure();const E=$('res');
  E.innerHTML=`<div class="sheet"><img class="lm" src="/sneak-peek/quest-kit/lumi/${won?'laugh':'happy'}.webp" alt="Lumi"><h2>${won?'The fog is gone!':'Great effort!'}</h2><span class="jp">${ruby(won?'きりが はれたよ！ きみの じゅもんは さいこう！':'よく がんばったね！ また あそぼうね！')}</span><div class="stars" role="img" aria-label="${st} of 3 stars">${[1,2,3].map(i=>`<img src="${PV.ui('star')}" class="${i<=st?'':'off'}" alt="">`).join('')}</div><b>${S.pts} points</b><span class="jp">${S.log.length} / ${S.n} spells</span>${nb?'<span class="nb">New best! さいこう きろく！</span>':''}
  <div class="row"><button class="lk-go" id="ag">AGAIN<span class="jp">もういちど</span></button><button class="lk-go fun" id="mn">MENU<span class="jp">メニュー</span></button></div>${L.length?`<b>${S.miss.length?'Say these again':'Your spells'}<span class="jp">${ruby('タップで 音(おと)')}</span></b><div class="ml">${L.map((q,i)=>`<button data-i="${i}">${q.pic?`<img src="${PV.word(q.pic)}" alt="">`:''}<span>${esc(q.e)}<span class="jp">${ruby(q.j)}</span></span><img class="s" src="${PV.ui('sound')}" alt=""></button>`).join('')}</div>`:''}</div>`;E.scrollTop=0;E.onclick=e=>{const b=e.target.closest('[data-i]');if(b)PV.say(L[+b.dataset.i].s,L[+b.dataset.i].e);};$('ag').onclick=()=>start(S.st);$('mn').onclick=menu;}
function menu(){G=null;PV.stop();Pix.stopMusic();sfx.tap();show('title');home();}
/* ---- choosing ---- */
function pick(){sfx.tap();const c=(i,a,b,p)=>{const st=store.get('hp-spell-best-'+cfg.lv+'-'+i,0);return`<button type="button" class="lk-c pk" data-p="${i}"><img src="${PV.word(p)}" alt=""><span>${a}<span class="jp">${ruby(b)}</span>${st?`<i>${'★'.repeat(st)}</i>`:''}</span></button>`;};$('grid').innerHTML=c(-1,'All mixed','ぜんぶ ミックス','magic')+HP_LINES.SEC.map((h,k)=>`<h3>${h[0]}<span class="jp">${ruby(h[1])}</span></h3>`+HP_LINES.topics.filter(s=>s.sec===k).map(s=>c(s.id,esc(s.en),s.jp,s.pic)).join('')).join('');show('pick');$('pick').querySelector('.scr').scrollTop=0;}
$('grid').onclick=e=>{const b=e.target.closest('[data-p]');if(b)start(b.dataset.p==='-1'?-1:b.dataset.p);};$('back').onclick=()=>{sfx.tap();show('title');home();};$('go').onclick=pick;
const card=(k,o,h)=>`<button type="button" class="lk-c opt" data-k="${k}" data-v="${o[0]}" aria-pressed="${cfg[k]===o[0]}">${h}</button>`;
function home(){$('show').append(cv);size();DEMO.hero=cfg.hero;$('o-lv').innerHTML=LV.map(o=>card('lv',o,`${ic(o[1])}<span>${o[2]}<span class="jp">${o[3]}</span></span>`)).join('');$('o-len').innerHTML=LEN.map(o=>card('len',o,`<span>${o[1]}<span class="jp">${o[2]}</span></span>`)).join('');$('o-hero').innerHTML=HERO.map(o=>card('hero',o,`<canvas width="132" height="132"></canvas><span>${o[1]}<span class="jp">${o[2]}</span></span>`)).join('');A.ready(()=>document.querySelectorAll('#o-hero [data-v]').forEach(b=>{const x=b.querySelector('canvas').getContext('2d');x.setTransform(4.1,0,0,4.1,0,0);x.clearRect(0,0,40,40);A.person(x,b.dataset.v,'down',0,16,49);if(window.HPHero)b.querySelector('span').firstChild.data=HPHero.name(b.dataset.v);}));store.set('hp-hero',cfg.hero);store.set('hp-sb2',{lv:cfg.lv,len:cfg.len});}
$('title').onclick=e=>{const b=e.target.closest('[data-k]');if(b){cfg[b.dataset.k]=b.dataset.v;sfx.tap();home();}};
$('hm').innerHTML=ic('home');const sn=()=>{$('snd').innerHTML=ic(HP.snd.sfx?'sound':'mute');};sn();$('snd').onclick=()=>{const on=!HP.snd.sfx;HP.snd.sfx=HP.snd.voice=HP.snd.music=on;store.set('hp-kit-sound',HP.snd);sn();sfx.tap();};
$('fin').onclick=()=>{if(G)HPF.ask(()=>{if(!G)return;G.log.length?over(false,true):menu();});};
const box=on=>{$('how').hidden=!on;sfx.tap();$(on?'howx':'hb').focus();};$('hb').onclick=()=>box(1);$('howx').onclick=()=>box(0);$('how').onclick=e=>{if(e.target===$('how'))box(0);};addEventListener('keydown',e=>{if(e.key==='Escape')$('how').hidden=true;});
document.querySelectorAll('[data-ui]').forEach(e=>e.src=PV.ui(e.dataset.ui));document.querySelectorAll('[data-r]').forEach(e=>e.innerHTML=ruby(e.dataset.r));addEventListener('resize',()=>size());home();requestAnimationFrame(frame);
const LD=$('load');LD&&LD.remove();window.__sb={g:()=>G,start,over,right};
})();
