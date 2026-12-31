/* Hero's Proof · coins and tickets, kept on this device.
   Coins: 5 to welcome you, 1 for each Story Mode stage whose boss you beat, and 1 today-only coin that is gone tomorrow.
   Tickets: for finishing games, 50 a day at most. They are counted quietly: set SHOW to true when there is something to buy with them.
   ON=false: coins are resting too. Nothing shows, nothing costs a coin, and they still add up. */
window.HPW=(function(){
  'use strict';
  const K='hp-wallet',CAP=50,SHOW=false,ON=false;
  const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
  const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
  function load(){
    const w=Object.assign({c:5,t:0,paid:[],day:'',dc:0,td:0},store.get(K,{}));let ch=false;
    if(w.day!==today()){w.day=today();w.dc=1;w.td=0;ch=true;}
    for(let i=0;i<40;i++){const s=store.get('hp-sm-stage'+i,null);if(s&&s.boss&&!w.paid.includes(i)){w.paid.push(i);w.c++;ch=true;}}
    if(ch)store.set(K,w);return w;
  }
  const save=w=>{store.set(K,w);paint();};
  const coins=()=>{const w=load();return w.c+w.dc;},tickets=()=>load().t;
  /* the today-only coin goes first */
  function spend(n){if(!ON)return true;const w=load();if(w.c+w.dc<n)return false;const d=Math.min(w.dc,n);w.dc-=d;w.c-=n-d;save(w);return true;}
  /* tickets for the shop: true when there were enough */
  function pay(n){const w=load();if(!(n>0)||w.t<n)return false;w.t-=n;save(w);return true;}
  /* gives back how many tickets were really added */
  function earn(n){const w=load(),k=Math.max(0,Math.min(n,CAP-w.td));w.t+=k;w.td+=k;save(w);return k;}
  const src=n=>window.HPI?HPI.src(n):'/sneak-peek/icons/words/'+n+'.webp';
  function paint(){if(!ON){document.querySelectorAll('[data-wallet]').forEach(e=>{e.hidden=true;e.style.display='none';});return;}const w=load(),c=w.c+w.dc;document.querySelectorAll('[data-wallet]').forEach(e=>{e.classList.add('lk-wal');const s=(k,n,one,many,jp)=>`<button type="button" data-w="${k}" aria-label="${n} ${k} ${jp}"><img src="${src(n>4?many:one)}" alt="">${n.toLocaleString('en-US')}</button>`;e.innerHTML=s('coins',c,'coin1','coins','コイン')+(SHOW?s('tickets',w.t,'ticket','tickets','チケット'):'');});}
  return{SHOW,ON,coins,tickets,spend,pay,earn,paint,daily:()=>load().dc,left:()=>CAP-load().td,CAP};
})();
