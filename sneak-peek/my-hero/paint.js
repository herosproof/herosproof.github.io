/* paints a hero (hair, eyes, skin, clothes) on a 1207 x 2346 canvas. Same engine as the hero maker; made from my-hero/index.html */
window.HPPaint=(()=>{const R=Math.random,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),K=HPHero,HC=K.HAIR,EC=K.EYES,SK=K.SKINS,SKS=K.SWATCH,ST=K.STYLES,
TB={s:['Hair','かみがた'],c:['Color','かみの いろ'],e:['Eyes','めの いろ'],k:['Skin','はだの いろ'],o:['Clothes','ふく'],t:['Top','うわぎ'],p:['Cape','マント'],x:['Extras','こもの']};
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),CP={girl:{t:[37,84,118,146],p:[45,98,214,240]},boy:{t:[38,53,75,88],p:[28,54,92,112]}};
const I={},im=n=>I[n]||(I[n]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='/sneak-peek/my-hero/paint/'+n+(n.startsWith('cloth-')?'.webp?v=2':'.webp');}));
const pal=HPHero.pal;
function lut(K,X){const T=[];for(let v=0;v<256;v++){let n=0;while(n<2&&v>X[n+1])n++;T.push(mix(K[n],K[n+1],Math.max(0,Math.min(1,(v-X[n])/(X[n+1]-X[n])))));}return T;}
const px=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';if(i)g.drawImage(i,0,0,w,h);return[c,g,g.getImageData(0,0,w,h)];};
function tint(i,T,w,h){const[c,g,D]=px(i,w,h),d=D.data;for(let q=0;q<d.length;q+=4)if(d[q+3]){const t=T[d[q]];d[q]=t[0];d[q+1]=t[1];d[q+2]=t[2];}g.putImageData(D,0,0);return c;}
/* Every head is one whole painting (hair and face together); masks say which part is hair, skin or eye, and only the colors change. */
const EY={girl:[[237,410,42,42],[376,408,44,44]],boy:[[222,404,40,42],[351,396,44,44]]},SX=[0,.36,.66,1,1.14],B0=.35*254+.5*214+.15*176;
const SL={};for(const t in SK)SL[t]=Array.from({length:301},(_,i)=>{const L=i/250;let n=0;while(n<3&&L>SX[n+1])n++;return mix(SK[t][n],SK[t][n+1],Math.max(0,Math.min(1,(L-SX[n])/(SX[n+1]-SX[n]))));});
const st=(v,a,b)=>v<=a?0:v>=b?1:(v-a)/(b-a);
/* one skin pixel in another tone: the ink lines stay dark, the blush stays */
function skin(d,q,t,o){const R0=d[q],G0=d[q+1],B1=d[q+2],i=Math.min(300,Math.round((.35*R0+.5*G0+.15*B1)/B0*250)),a=SL[t][i],b=SL.medium[i],c=Math.max(0,Math.min(60,R0-G0-b[0]+b[1]))*(t==='tan'||t==='deep'?.8:1);o[0]=a[0]+c*.35;o[1]=a[1]-c*.55;o[2]=a[2]-c*.35;}
/* one expression: its skin follows the skin tone, its irises the eye color, eye whites and mouth stay as painted */
function expr(i,k,ET,t,w,h){const[c,g,D]=px(i,w,h),d=D.data,m=px(k,w,h)[2].data,u=[0,0,0];for(let q=0;q<d.length;q+=4)if(d[q+3]){const o=m[q]/255,e=m[q+1]/255,l=Math.round((d[q]+d[q+1]+d[q+2])/3);if(o<1){skin(d,q,t,u);for(let j=0;j<3;j++)d[q+j]=u[j]+(d[q+j]-u[j])*o;}if(e>.01)for(let j=0;j<3;j++)d[q+j]+=(ET[l][j]-d[q+j])*e;}g.putImageData(D,0,0);return c;}
const OF={girl:[222,33],boy:[297,44]},DX={girl:0,boy:55},WH={girl:[1207,2346],boy:[1096,2346]},END={'girl-own':'bf','girl-sidebraid':'f','boy-sidebraid':'f'};
/* other clothes: their paintings; and the things on the head: where each stands on the painting (the short hair), how much higher the hair goes and how much wider it is */
const OB={school:'casual-',day:'casual-',knight:'knight-',kimono:'kimono-'},XP={'girl-clip':[598,266,101,109],'girl-bow':[339,132,378,199],'girl-glasses':[395,387,265,107],'girl-crown':[425,111,207,138],'girl-cat':[365,166,326,262],'girl-phones':[331,183,392,341],'boy-clip':[666,299,109,94],'boy-bow':[415,132,355,196],'boy-glasses':[457,392,269,112],'boy-crown':[481,105,228,147],'boy-cat':[425,170,322,242],'boy-phones':[401,179,403,347]},
XT={girl:{own:-18,short:-2,bob:-14,curls:-12,afro:-36,boxbraids:-18,buns:-4,sidebraid:-20,ponytail:-8},boy:{own:-32,short:-10,bob:-18,curls:-36,afro:-44,boxbraids:-18,buns:-4,sidebraid:-24,ponytail:-38}},XW={girl:{own:1.06,short:1.06,bob:1.06,curls:1.12,afro:1.3,boxbraids:1.08,buns:1.05,sidebraid:1.06,ponytail:1.06},boy:{own:1.12,short:1.08,bob:1.12,curls:1.14,afro:1.3,boxbraids:1.14,buns:1.1,sidebraid:1.12,ponytail:1.12}};
function extra(t,i,hr,v){const[x,y,w,h]=XP[hr+'-'+v.x],up=XT[hr][v.s]||0,wide=XW[hr][v.s]||1,big=v.s==='afro';
 if(v.x==='crown'||v.x==='bow')t.drawImage(i,x,y+up+(big?8:0));
 else if(v.x==='cat'){const k=w*wide;t.drawImage(i,x-(k-w)/2,y+up,k,h-up);}
 else if(v.x==='phones'){const c=hr==='girl'?124:150;t.drawImage(i,0,0,w,c,x,y+up,w,c-up+.5);t.drawImage(i,0,c,w,h-c,x,y+c,w,h-c);}
 else t.drawImage(i,x+(v.x==='clip'&&big?14:0),y-(v.x==='clip'&&big?20:0));}
async function paint(cv,hr,v,run){const own=v.o==='hero'||!OB[v.o],w=600,h=732,[W,H]=WH[hr],[ox,oy]=OF[hr],id=hr+'-'+v.s,en=END[id]||'',fx=v.f&&v.f!=='smile',bo=(own?v.f==='shout'?'shout-':'body-':OB[v.o])+hr,[fm,fb,fk]=fx?await Promise.all([im('face-'+hr+'-'+v.f),im('face-'+hr+'-'+v.f+'-b'),v.f==='shout'?null:im('face-'+hr+'-'+v.f+'-m')]):[],L=await Promise.all([id,id+'-m',id+(fx?'-hn':'-h'),bo,bo+'-m'].concat(id==='girl-own'?['girl-own-r','girl-own-f']:[]).map(im)),ev=!own&&id==='girl-own'?'s':'',eb=en.includes('b')?await im('end-'+id+'-b'+ev):null,ef=en.includes('f')?await im('end-'+id+'-f'+ev):null,xi=v.x&&v.x!=='none'?await im('x-'+hr+'-'+v.x):null;if(run&&!run()||!L[0]||!L[3])return;
 const CK=await im('cloth-'+(v.f==='shout'&&own?'shout-':'')+hr);if(run&&!run())return;const cl=g=>!own||!v[g]||v[g]==='own'?null:lut(HPHero.CLOTH[v[g]].map(hex),CP[hr][g]).map((c,i)=>i<CP[hr][g][0]?c.map(q=>q*i/CP[hr][g][0]):c),Tt=cl('t'),Tp=cl('p'),C=Tt||Tp?px(CK,W,H)[2].data:null;
 const HT=lut(pal(HC,v.c,v.ch),[45,140,205,250]),ET=lut(pal(EC,v.e,v.eh),[20,75,135,215]),u=[0,0,0],ey=EY[hr];
 const[hc,hg,HD]=px(L[0],w,h),m=px(L[1],w,h)[2].data,d=HD.data,[bc,bg,BD]=px(L[3],W,H),n=px(L[4],W,H)[2].data,b=BD.data,[fc,fg,FD]=px(null,W,H),f=FD.data;
 for(let q=0;q<b.length;q+=4)if(b[q+3]){if(C)for(const[k,U]of[[0,Tt],[1,Tp]]){const w=U&&C[q+k]/255;if(w>.01){const c=U[Math.round(b[q]*.3+b[q+1]*.59+b[q+2]*.11)];for(let j=0;j<3;j++)b[q+j]+=(c[j]-b[q+j])*w;}}const t=n[q]/255;if(t>.01){skin(b,q,v.k,u);for(let j=0;j<3;j++)b[q+j]+=(u[j]-b[q+j])*t;}
  const p=q/4,x=p%W-ox,y=(p/W|0)-oy;let lk=0;if(x>=0&&x<w&&y>=0&&y<h)lk=m[(y*w+x)*4+2]/255;f[q]=b[q];f[q+1]=b[q+1];f[q+2]=b[q+2];f[q+3]=b[q+3]*n[q+1]/255*(1-lk);}
 for(let q=0;q<d.length;q+=4){if(!d[q+3])continue;const a=m[q]/255,e=m[q+1]/255,l=Math.round((d[q]+d[q+1]+d[q+2])/3),c=[d[q],d[q+1],d[q+2]];
  if(a<.995){skin(d,q,v.k,u);const p=q/4,x=p%w,y=p/w|0;let K=0;if(y>(hr==='girl'?377:368))for(const k of ey)if(((x-k[0])/k[2])**2+((y-k[1])/k[3])**2<1)K=1-st(Math.max(...c)-Math.min(...c),20,50);for(let j=0;j<3;j++)c[j]=u[j]+(c[j]-u[j])*K;}
  for(let j=0;j<3;j++){c[j]+=(HT[l][j]-c[j])*a;if(e>.01)c[j]+=(ET[l][j]-c[j])*e;d[q+j]=c[j];}}
 hg.putImageData(HD,0,0);bg.putImageData(BD,0,0);fg.putImageData(FD,0,0);
 const t=cv.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,cv.width,cv.height);t.imageSmoothingQuality='high';{const z=cv.width/1207;t.setTransform(z,0,0,z,DX[hr]*z,0);}
 if(eb)t.drawImage(tint(eb,HT,W,H),0,0);t.drawImage(bc,0,0);t.drawImage(hc,ox,oy);if(fx)for(const i of[fk?expr(fm,fk,ET,v.k,w,h):px(fm,w,h)[0],tint(fb,HT,w,h)]){const g=i.getContext('2d'),Q=g.getImageData(0,0,w,h),z=Q.data;for(let k=3;k<z.length;k+=4)if(z[k])z[k]*=1-m[k-3]/255;g.putImageData(Q,0,0);t.drawImage(i,ox,oy);}if(xi&&v.x==='glasses'){extra(t,xi,hr,v);for(let q=3;q<d.length;q+=4)d[q]*=m[q-3]/255;hg.putImageData(HD,0,0);t.drawImage(hc,ox,oy);}t.drawImage(tint(L[2],HT,w,h),ox,oy);if(L[5])t.drawImage(L[5],ox,oy,w,h);t.drawImage(fc,0,0);if(L[6])t.drawImage(tint(L[6],HT,w,h),ox,oy);if(ef)t.drawImage(tint(ef,HT,W,H),0,0);if(xi&&v.x!=='glasses')extra(t,xi,hr,v);
 if(bo==='shout-girl'){for(let q=3;q<b.length;q+=4)b[q]*=n[q-1]/255;bg.putImageData(BD,0,0);t.drawImage(bc,0,0);}}

return{paint:paint,OF:OF,DX:DX};})();
