/* Hero's Proof · Quest kit: sound, voices, furigana, stars and saving for the newer quests */
window.HP=(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  /* 漢字(かんじ) → ruby */
  const ruby=s=>esc(s).replace(/([\u4e00-\u9fff々]+)\(([\u3040-\u30ff]+)\)/g,'<ruby>$1<rt>$2</rt></ruby>');
  const plain=s=>String(s).replace(/([\u4e00-\u9fff々]+)\([\u3040-\u30ff]+\)/g,'$1');
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  /* settings of a game: what was saved, else def. fresh = the new starting settings (1 Jan 2027): everybody gets them once, after that the player's own choice stays */
  const cfg=(key,def,fresh)=>{const c=Object.assign({},def,store.get(key,{})),d=store.get('hp-def',{});if(!d[key]){d[key]=1;store.set('hp-def',d);Object.assign(c,fresh);}return c;};
  const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
  const snd=Object.assign({music:true,sfx:true,voice:true},store.get('hp-kit-sound',{}));

  /* sound effects (made in the browser, no files) */
  let ac=null;
  const ctx=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}return ac;};
  function tone(f,type,dur,vol,delay,f2){if(!snd.sfx)return;const c=ctx();if(!c)return;try{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+(delay||0);o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02);}catch(e){}}
  const sfx={
    tap(){tone(520,'sine',.07,.14);},
    flip(){tone(420,'triangle',.08,.14,0,760);},
    good(n){const up=Math.pow(1.0595,Math.min(n||0,8));[660,880,1320].forEach((f,i)=>tone(f*up,'sine',.16,.16,i*.07));},
    soft(){tone(330,'sine',.16,.13,0,262);},
    start(){[523,659,784,1047].forEach((f,i)=>tone(f,'triangle',.2,.15,i*.1));},
    win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,'triangle',.24,.15,i*.13));},
    tick(){tone(880,'square',.04,.05);}
  };
  /* recorded words from Story Mode, with the device voice as a backup */
  let cur=null;
  const slug=w=>String(w).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');
  function tts(w){try{const u=new SpeechSynthesisUtterance(w.replace('→',', '));u.lang='en-US';u.rate=.88;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
  function speak(w){if(!snd.voice)return;try{if(cur)cur.pause();speechSynthesis.cancel();}catch(e){}
    let done=false;const back=()=>{if(!done){done=true;tts(w);}};
    const a=cur=new Audio('/story-mode/voice/lumi/word_'+slug(w)+'.mp3?v=2');a.onerror=()=>{if(a===cur)back();};
    const p=a.play();if(p)p.catch(e=>{if(e.name!=='AbortError'&&a===cur)back();});}
  /* quiet looping music */
  let bgm=null,want=false;
  function music(src,vol){want=true;if(!bgm){bgm=new Audio(src);bgm.loop=true;{const b=vol||.16;bgm.volume=window.HPVol?HPVol.music(b):b;}}if(snd.music)bgm.play().catch(()=>{});}
  function stopMusic(){want=false;if(bgm)bgm.pause();}
  document.addEventListener('visibilitychange',()=>{if(!bgm)return;if(document.hidden)bgm.pause();else if(want&&snd.music)bgm.play().catch(()=>{});});
  function soundButtons(el){
    const defs=[['music','🎵','Music おんがく'],['sfx','🔔','Sounds こうかおん'],['voice','🗣️','Voice こえ']];
    el.innerHTML=defs.map(d=>`<button class="ghost" data-s="${d[0]}" aria-label="${d[2]}"></button>`).join('');
    const paint=()=>el.querySelectorAll('button').forEach((b,i)=>{const on=snd[defs[i][0]];b.textContent=defs[i][1]+(on?' ON':' OFF');b.setAttribute('aria-pressed',on);b.style.opacity=on?1:.55;});
    el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.s;snd[k]=!snd[k];store.set('hp-kit-sound',snd);if(k==='music'&&bgm){if(snd.music&&want)bgm.play().catch(()=>{});else bgm.pause();}sfx.tap();paint();};
    paint();
  }
  function starfield(){const f=document.createElement('div');f.className='starfield';f.setAttribute('aria-hidden','true');const g=['✦','✧','⋆','✴','★','·'],c=['#fde68a','#c8a0e0','#fff6d0','#f0d060'];let h='';for(let i=0;i<46;i++)h+=`<span style="left:${(Math.random()*100).toFixed(1)}%;top:${(Math.random()*100).toFixed(1)}%;--d:${(2.5+Math.random()*4).toFixed(1)}s;--delay:-${(Math.random()*5).toFixed(1)}s;--sz:${(.5+Math.random()*.9).toFixed(2)}rem;--col:${c[i%4]}">${g[i%6]}</span>`;f.innerHTML=h;document.body.prepend(f);}
  function sparkle(el,n){if(calm||!el.animate)return;const r=el.getBoundingClientRect();for(let i=0;i<(n||8);i++){const s=document.createElement('span');s.className='spark';s.textContent=i%2?'✦':'★';s.style.left=r.left+r.width/2+'px';s.style.top=r.top+r.height/2+'px';document.body.append(s);const a=Math.random()*6.28,d=40+Math.random()*60;s.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(1.2) rotate(120deg)`,opacity:0}],{duration:650+Math.random()*250,easing:'ease-out'}).onfinish=()=>s.remove();}}
  /* could these two words be mistaken for each other on one board? */
  const parts=s=>plain(s||'').split(/[・／\/（）()、→]+/).map(x=>x.trim()).filter(Boolean);
  function clash(a,b){if(a.en===b.en)return true;const A=[a.a||a.en,a.b||a.en],B=[b.a||b.en,b.b||b.en];if(A.some(x=>B.includes(x)))return true;if(a.p&&a.p===b.p)return true;const pa=parts(a.jp),pb=parts(b.jp);return pa.some(x=>pb.includes(x));}
  const pic=o=>o.c?`<span class="sw" style="background:${o.c}"></span>`:o.n?`<span class="num">${o.n}</span>`:o.p?`<span class="em">${o.p}</span>`:'';
  const hasPic=o=>!!(o.c||o.n||o.p);
  return{$,calm,esc,ruby,plain,shuffle,store,cfg,snd,sfx,speak,music,stopMusic,soundButtons,starfield,sparkle,clash,pic,hasPic,ctx,lumi:f=>'/sneak-peek/quest-kit/lumi/'+f+'.webp'};
})();
