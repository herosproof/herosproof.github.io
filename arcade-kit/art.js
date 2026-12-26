/* Hero's Proof arcade · pixel characters, drawn in code. One letter = one pixel. */
window.HPArt=(function(){
'use strict';
const PAL={K:'#2b1a1e',S:'#ffdfc0',s:'#f0b896',P:'#f79c8c',E:'#33201c',W:'#fffdf4',m:'#c4584c',G:'#ffd34a',g:'#e09a2a',T:'#7a4a30',t:'#54301f',
 /* boy */ H:'#6e3f26',h:'#a3673c',R:'#d8402f',r:'#9c2622',B:'#34508c',b:'#243a6a',
 /* girl */ L:'#8f5230',l:'#c07f48',C:'#fbe9cf',c:'#d9b98f',D:'#c23f63',d:'#8e2a4a',
 /* lumi */ U:'#6b3aa8',u:'#44227a',V:'#52308c',v:'#8f5fd0',O:'#f58a3a',o:'#ffb667',Y:'#ffe07a'};
const mir=a=>a.map(r=>r+[...r].reverse().join(''));
const LEGS=['....KTTTKKTTTK....','....KKKKKKKKKK....'],LEGA=['....KTTTKKKKK.....','....KKKKK.........'],LEGB=['.....KKKKKTTTK....','.........KKKKK....'];
const boyF=mir(['.....KKKK','...KKHHhh','.KKHHhhHH','.KHHhhHHH','KHHhHHHHH','KHHHHHHHH','KHHHHSHHH','KHHSHSSHS','KHSSSSSSS','.KSSWESSS','.KSSEESSS','.KSPEESSS','..KSSSSSm','..KKKSSSS','.KRRRKKKK','KRRRRRRGG','KRRrBBBGG','KSSrBBBBB','.KKrgggGG','..KKBBBBB']);
const boyB=mir(['.....KKKK','...KKHHHH','.KKHHhhHH','.KHHhHHHH','KHHhHHHHH','KHHHHHHHH','KHHHHHHHH','KHHHHHHHH','KHHHHHHHH','.KHHHHHHH','.KHHHHHHH','.KKHHHHHH','..KKHHKHH','..KRKKRKK','.KRRRRRRR','KRRRRRRRR','KRRRRRRRR','KRRRRRrRR','.KRRRRrRR','..KKrrrrr']);
const boyS=['.....KKKKKK.......','...KKHhhHHHKK.....','..KHHhhHHHHHHK....','.KHHhHHHHHHHHHK...','KHHhHHHHHHHHHHK...','KHHHHHHHHHHHHHHK..','KHHHHHHHHHSHHSHK..','KHHHHHHHHSSSSSSK..','.KHHHHsSSSSSESSK..','.KHHHHSsSSSSESSSK.','.KHHHHHSSSSSESSK..','..KHHHHSSSSPSSSK..','...KKHHSSSSSSSK...','.....KKKSSSSKK....','....KRRRKKKKK.....','...KRRRRRRGGK.....','..KRRRRRrBBBK.....','.KRRRRRrBSSBK.....','.KRRRRrKggGgK.....','..KKKK.KBBBBK.....'];
const girlF=mir(['.....KKKK','...KKLLll','..KLLllLL','.KLLllLLL','.KLllLLLL','KLLlLLLLL','KLLLLLLLS','KLLLLLSSS','KLLSSSSSS','KLLSWESSS','KLLSEESSS','KLLPEESSS','KLLSSSSSm','KLLKKSSSS','KLKCCKKKK','KLCCCCCGG','KLCCDDDGG','KKSCDDDDD','..KKDDDDD','..KDDDDDD']);
const girlB=mir(['.....KKKK','...KKLLLL','..KLLllLL','.KLLlLLLL','.KLlLLLLL','KLLLLLLLL','KLLLLLLLL','KLLLLLLLL','KLLLLLLLL','KLLLLDDLD','KLLLLDPDd','KLLLLDDLL','KLLLLLLLL','KLLLLLLLL','KLLLLLLLL','KCLLLLLLL','KCCLLLLLL','KKCCLLLLL','..KKCCLLL','..KDDDKKK']);
const girlS=['.....KKKKKK.......','...KKLllLLLKK.....','..KLLllLLLLLLK....','.KLLlLLLLLLLLLK...','KLLlLLLLLLLLLLK...','KLLLLLLLLLLLLLLK..','KLLLLLLLLLLSSSLK..','KLLLLLLLLSSSSSSK..','KLLLLLSSSSSSESSK..','KLLLLLsSSSSSESSSK.','KLLLLLLSSSSSESSK..','KLLLLLLSSSSPSSSK..','KLLLLLLSSSSSSSK...','KLLLLLKKSSSSKK....','KLLLLKCCKKKKK.....','KLLLKCCCCCGGK.....','.KLLKCCCcDDDK.....','.KLLKCCcDSSDK.....','..KKKKKDDDDDK.....','.....KDDDDDDK.....'];
const SLEG=[['.....KTTK.KTTK....','.....KKKK.KKKK....'],['......KTTTTK......','......KKKKKK......'],['....KTTK...KTTK...','....KKKK...KKKK...']];
const lumi=mir(['..........K','.........KU','.........KU','........KUU','........KUv','.......KUUv','.......KUUU','......KUUUU','......KgGGY','.KKKKKKgGYY','KUUUvvUUUUU','.KKuuuuuuuu','...KKKKKKKK','..KOOooOOOO','..KOOOSOOSS','.KOOSSSSSSS','.KOOSWESSSS','.KOOSEESSSS','.KOOPEESSSS','.KOOSSSSSSm','.KOOKKSSSSS','..KKUUKYYKY','..KUUUUYYYG','.KUUUVVVKYK','.KSKVVVVGGG','..KKVVVVVVV','...KVVVVVVV','....KKTTKKK','.....KKKK..']);
function sprite(rows,pal){const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const x=c.getContext('2d'),p=Object.assign({},PAL,pal);rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const k=p[r[i]];if(k){x.fillStyle=k;x.fillRect(i,j,1,1);}}});return c;}
function flip(c){const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const q=o.getContext('2d');q.translate(c.width,0);q.scale(-1,1);q.drawImage(c,0,0);return o;}
const walk=(b,l)=>l.map(x=>sprite(b.concat(x)));
function hero(f,b,s){const F=walk(f,[LEGS,LEGA,LEGS,LEGB]),B=walk(b,[LEGS,LEGA,LEGS,LEGB]),S=walk(s,[SLEG[0],SLEG[1],SLEG[2],SLEG[1]]);return{down:F,up:B,right:S,left:S.map(flip)};}
/* fog monster: a dome with a wavy hem; eyes look where it is going */
function fog(body,dark,light,t,dir,scared){const c=document.createElement('canvas');c.width=20;c.height=21;const x=c.getContext('2d'),M=(i,j)=>{if(i<1||i>18||j<1||j>19)return false;const dx=(i-9.5)/8.6;if(j<10)return dx*dx+((j-10)/9)**2<=1;const hem=17+Math.round(1.6*Math.sin((i+(t?3:0))*1.05));return Math.abs(dx)<=1&&j<=hem;};
  for(let j=0;j<21;j++)for(let i=0;i<20;i++){if(M(i,j)){const l=-(i-9.5)*.5-(j-9)*.8;x.fillStyle=l>7.5?light:l<-6?dark:body;x.fillRect(i,j,1,1);}else if(M(i-1,j)||M(i+1,j)||M(i,j-1)||M(i,j+1)){x.fillStyle=PAL.K;x.fillRect(i,j,1,1);}}
  const r=(a,b,w,h,k)=>{x.fillStyle=k;x.fillRect(a,b,w,h);};
  if(scared){r(5,8,3,3,'#fff');r(12,8,3,3,'#fff');r(6,9,1,1,PAL.K);r(13,9,1,1,PAL.K);[5,7,9,11,13].forEach((a,k)=>r(a,14+(k%2),2,1,'#fff'));}
  else{const ex=dir==='left'?-1:dir==='right'?1:0,ey=dir==='up'?-1:dir==='down'?1:0;for(const a of[4,11]){r(a+ex,7+ey,5,1,'#ffe680');r(a+ex,8+ey,5,3,'#ffe680');r(a+1+ex,11+ey,3,1,'#ffe680');r(a+(ex>0?3:ex<0?0:1.5|0)+ex,8+ey+(ey>0?1:0),2,3,PAL.K);}r(8+ex,14+ey,4,1,PAL.K);}
  return c;}
return{PAL,mir,sprite,flip,boy:()=>hero(boyF,boyB,boyS),girl:()=>hero(girlF,girlB,girlS),lumi:()=>sprite(lumi),fog};
})();
