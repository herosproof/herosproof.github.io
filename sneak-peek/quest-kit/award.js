/* Hero's Proof · medals and trophies, kept on this device. The Hero's Room shows them.
   HPA.game(id,{won,early,clean,gold},el)  call when a round ends; el = the result page, so the card waits until it can be seen
   HPA.right(word,heard)  a right answer: the word goes into hp-words, and heard=1 counts for Sharp Ears
   HPA.say()              one thing said out loud
   HPA.sync()             looks at the story and the hero; HPA.show(el) shows what is new
   Saves hp-awards={m:{word:1..3},t:{proof:1},say,hear,days:[],lost:{},n:[new ones]} and hp-words={dog:3} (times right) */
window.HPA=(function(){
  'use strict';
  const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d;}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const G='word speaking typing writing beat star spell maze memory sugoroku'.split(' '),TR='proof guard cup crown book mic ear never compass handmirror'.split(' ');
  const NAME={word:['Word Quest','ワード クエスト'],speaking:['Speaking Quest','スピーキング クエスト'],typing:['Typing Quest','タイピング クエスト'],writing:['Writing Quest','ライティング クエスト'],beat:['Beat Challenge','ビート チャレンジ'],star:['Star Catch','スター キャッチ'],spell:['Spell Builder','スペル ビルダー'],maze:['Maze Quest','めいろ クエスト'],memory:['Memory Quest','しんけいすいじゃく'],sugoroku:['Sugoroku','すごろく']};
  const TIER=[,['Bronze medal','どうメダル'],['Silver medal','ぎんメダル'],['Gold medal','きんメダル']];
  const TROPHY={proof:['Hero’s Proof','ゆうしゃの あかし'],guard:['Guardian’s Friend','しゅごしゃの ともだち'],cup:['All-Rounder','なんでも ヒーロー'],crown:['Golden Hero','きんの ヒーロー'],book:['Word Collector','たんご コレクター'],mic:['Brave Voice','ゆうきの こえ'],ear:['Sharp Ears','すごい みみ'],never:['Never Give Up','あきらめない こころ'],compass:['Seven Adventures','ななつの ぼうけん'],handmirror:['My Style','わたしの スタイル']};
  const load=()=>{const a=Object.assign({m:{},t:{},say:0,hear:0,days:[],lost:{},n:[]},get('hp-awards',{}));return a;},save=a=>put('hp-awards',a);
  const words=()=>Object.keys(get('hp-words',{})).length,stage=n=>!!(get('hp-sm-stage'+n,{})||{}).boss;
  const cup=(a,t,v)=>{v=v||1;if((a.t[t]||0)<v){a.t[t]=v;a.n.push('t-'+t+'-'+v);}};
  /* every trophy that can be read from what is saved */
  function check(a){
    if(stage(11))cup(a,'proof');if([4,6,8,10].every(stage))cup(a,'guard');if(get('hp-my-hero',null))cup(a,'handmirror');
    if(G.every(g=>a.m[g]))cup(a,'cup');if(G.every(g=>a.m[g]>2))cup(a,'crown');const w=words();if(w>=100)cup(a,'book',w>=500?3:w>=300?2:1);
    if(a.say>=100)cup(a,'mic');if(a.hear>=50)cup(a,'ear');if(a.days.length>=7)cup(a,'compass');}
  function game(id,r,el){
    if(!G.includes(id))return;const a=load(),d=new Date(),day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(!a.days.includes(day)&&a.days.length<7)a.days.push(day);
    if(r.won){const t=r.gold?3:r.clean?2:1;if((a.m[id]||0)<t){a.m[id]=t;a.n=a.n.filter(n=>!n.startsWith('m-'+id+'-'));a.n.push('m-'+id+'-'+t);}if(a.lost[id])cup(a,'never');}
    else if(!r.early)a.lost[id]=1;
    check(a);save(a);show(el);}
  const clean=w=>String(w||'').toLowerCase().replace(/[’]/g,"'").replace(/[^a-z' -]/g,'').trim();
  function right(w,heard){w=clean(w);if(w){const W=get('hp-words',{});W[w]=(W[w]||0)+1;put('hp-words',W);}if(heard){const a=load();a.hear++;save(a);}}
  function say(){const a=load();a.say++;save(a);}
  function sync(){const a=load();check(a);save(a);return a;}
  /* ── the card ── */
  const CSS='.hpa,.hpa *{box-sizing:border-box}.hpa{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:18px;background:rgba(24,12,44,.72);font-family:Fredoka,"Zen Maru Gothic",sans-serif;animation:hpa-f .2s}.hpa>div{width:min(100%,340px);max-height:100%;overflow:auto;text-align:center;background:linear-gradient(150deg,#fffaf0,#f0e0ba);border:3px solid #fff6e0;box-shadow:0 0 0 3px #c09010,0 18px 60px rgba(10,0,30,.7);border-radius:24px;padding:16px 18px 20px;color:#33204f}.hpa i{display:block;width:176px;height:176px;margin:4px auto;background:url(/sneak-peek/quest-kit/awards.webp?v=1) no-repeat;background-size:1000% 400%;animation:hpa-p .55s cubic-bezier(.2,1.6,.4,1)}.hpa h2{margin:0;font:700 1.55rem/1.15 Fredoka,sans-serif;color:#6a35a0}.hpa b{display:block;margin-top:4px;font:700 1.25rem/1.2 Fredoka,sans-serif}.hpa .jp{display:block;font:700 .92rem/1.5 "Zen Maru Gothic",sans-serif;color:#6b4326}.hpa button{width:100%;min-height:58px;margin-top:14px;border:3px solid #5c2810;border-radius:18px;background:linear-gradient(#ffe98c,#f7c23c);box-shadow:0 5px 0 #b57d12;color:#33204f;font:700 1.25rem/1.15 Fredoka,sans-serif;cursor:pointer}.hpa button .jp{color:#5c2810;font-size:.84rem}@keyframes hpa-f{from{opacity:0}}@keyframes hpa-p{from{transform:scale(0) rotate(-20deg)}}@media(max-height:480px){.hpa i{width:112px;height:112px}.hpa button{min-height:46px;margin-top:8px}.hpa>div{padding:10px 18px 14px}}@media(prefers-reduced-motion:reduce){.hpa,.hpa i{animation:none}}';
  let box=null,tm=0;
  function show(el){clearTimeout(tm);tm=setTimeout(()=>{if(!box&&!(el&&(el.hidden||!el.offsetParent&&getComputedStyle(el).position!=='fixed')))next();},el?1100:300);}
  function next(){const a=load(),n=a.n[0];if(!n)return;const p=n.split('-'),md=p[0]==='m',v=+p[2]||1,i=md?G.indexOf(p[1]):TR.indexOf(p[1]),done=()=>{const b=load();b.n=b.n.filter(x=>x!==n);save(b);};if(i<0||md&&!TIER[v]){done();return next();}
    if(!document.getElementById('hpa-css')){const s=document.createElement('style');s.id='hpa-css';s.textContent=CSS;document.head.append(s);}
    const t=md?TIER[v]:TROPHY[p[1]],back=document.activeElement;box=document.createElement('div');box.className='hpa';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','hpa-t');
    box.innerHTML='<div><h2 id="hpa-t">'+(md?'New medal!<span class="jp">あたらしい メダル！</span>':'New trophy!<span class="jp">あたらしい トロフィー！</span>')+'</h2><i style="background-position:'+i/9*100+'% '+(md?v-1:3)/3*100+'%"></i><b>'+t[0]+'<span class="jp">'+t[1]+'</span></b>'+(md?'<span class="jp">'+NAME[p[1]][1]+'</span>':'')+'<button type="button">Hooray!<span class="jp">やった！</span></button></div>';
    const close=()=>{done();box.remove();box=null;if(load().n.length)next();else if(back&&back.focus)try{back.focus({preventScroll:true});}catch(e){}};
    box.querySelector('button').onclick=close;box.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')close();else if(e.key==='Tab')e.preventDefault();};document.body.append(box);box.querySelector('button').focus({preventScroll:true});
    try{if(window.HP&&HP.sparkle)HP.sparkle(box.querySelector('i'),16);if(window.HP&&HP.snd&&HP.snd.sfx&&window.Pix&&Pix.sfx&&Pix.sfx.treasure)Pix.sfx.treasure();}catch(e){}}
  return{game,right,say,sync,show,words,load,GAMES:G,TROPHIES:TR,NAME,TROPHY,open:()=>!!box};
})();
