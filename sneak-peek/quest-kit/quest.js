/* Hero's Proof · shared pieces for the picture quests (needs kit.js first) */
window.HPQ=(function(){
  'use strict';
  const{$,ruby,sfx,lumi}=HP,IMG='/sneak-peek/memory-quest/img/';
  /* drifting leaves, snow, embers or stardust behind the game */
  const dust={kind:'magic',p:[]};
  (function(){const c=$('dust');if(!c)return;const x=c.getContext('2d');let w,h,last=0;const size=()=>{w=innerWidth;h=innerHeight;c.width=w;c.height=h;};size();addEventListener('resize',size);
    const LOOK={forest:['#bfe86a','#8fd05a','#ffe98a'],sky:['#fff','#dff1ff','#fff'],mountain:['#ffb45a','#ff8a4a','#ffe08a'],castle:['#ffd6ec','#ffe98a','#fff'],classroom:['#fff0b8','#fff','#ffe08a'],magic:['#e6b8ff','#ffe98a','#b98cff']};
    for(let i=0;i<26;i++)dust.p.push({x:Math.random(),y:Math.random(),s:2+Math.random()*4,v:.3+Math.random()*.7,a:Math.random()*6.3,c:i%3});
    function frame(t){requestAnimationFrame(frame);if(!document.body.classList.contains('playing')||t-last<33)return;const dt=Math.min(60,t-last)/1000;last=t;x.clearRect(0,0,w,h);const k=dust.kind,up=k==='mountain'||k==='magic'||k==='classroom'?-1:1,col=LOOK[k]||LOOK.magic;
      for(const p of dust.p){p.a+=dt*(.6+p.v);p.y+=up*dt*p.v*.05;p.x+=Math.sin(p.a)*dt*.014;if(p.y>1.03)p.y=-.03;if(p.y<-.03)p.y=1.03;x.fillStyle=col[p.c];x.globalAlpha=.35+.45*Math.sin(p.a*2)**2;x.beginPath();x.ellipse(p.x*w,p.y*h,p.s*(k==='forest'||k==='castle'?1.3:.7),p.s*.65,p.a,0,7);x.fill();}}
    if(!HP.calm)requestAnimationFrame(frame);})();
  function scene(a){$('scene').style.backgroundImage=`url(${IMG}${a}.webp)`;dust.kind=a;}
  const ahead=a=>{(new Image()).src=IMG+a+'.webp';};
  /* Lumi's speech bubble */
  function tip(face,en,jp){const L=$('pl');L.src=lumi(face);L.classList.remove('hop');void L.offsetWidth;L.classList.add('hop');$('pe').textContent=en;$('pj').innerHTML=ruby(jp);}
  function opts(el,list,cfg,key,cb){el.innerHTML=list.map(o=>`<button class="opt" data-v="${o[0]}" aria-pressed="${String(cfg[key])===String(o[0])}">${o[1]?`<i>${o[1]}</i>`:''}<b>${o[2]}</b><span class="jp">${ruby(o[3]||'')}</span></button>`).join('');
    el.onclick=e=>{const b=e.target.closest('.opt');if(!b)return;cfg[key]=b.dataset.v;sfx.tap();cb();};}
  /* voices: Lumi's recordings when they exist, the device's English voice when they don't */
  let cur=null;const slug=w=>String(w).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');
  function hush(){try{if(cur){cur.onerror=null;cur.pause();cur=null;}speechSynthesis.cancel();}catch(e){}}
  function tts(t,rate){if(!HP.snd.voice)return;hush();try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=rate||.85;const v=speechSynthesis.getVoices().filter(v=>/^en[-_]US/i.test(v.lang));if(v.length)u.voice=v.find(x=>/Samantha|Google US|Aria|Jenny/i.test(x.name))||v[0];speechSynthesis.speak(u);}catch(e){}}
  function file(kind,t){if(!HP.snd.voice)return;hush();let done=false;const back=()=>{if(!done){done=true;tts(t);}},a=cur=new Audio('/story-mode/voice/lumi/'+kind+'_'+slug(t)+'.mp3?v=2');a.onerror=()=>{if(a===cur)back();};const p=a.play();if(p)p.catch(e=>{if(e.name!=='AbortError'&&a===cur)back();});}
  const say=t=>file('say',t),word=t=>file('word',t);
  function hearts(el,n,max){el.innerHTML=Array.from({length:max},(_,i)=>`<span class="${i<n?'':'off'}">❤️</span>`).join('');el.setAttribute('aria-label',n+' hearts');}
  function pips(el,n,total){if(el.querySelectorAll('.pip').length!==total)el.innerHTML='<span class="leaf cur">'+'<span class="pip"></span>'.repeat(total)+'</span>';el.querySelectorAll('.pip').forEach((p,i)=>p.classList.toggle('on',i<n));el.setAttribute('aria-label',n+' of '+total);}
  function ringAt(el){if(HP.calm)return;const r=el.getBoundingClientRect(),z=Math.max(r.width,r.height,90)*1.5,i=new Image();i.src=IMG+'circle.webp';i.className='fx';i.style.cssText=`left:${r.left+r.width/2-z/2}px;top:${r.top+r.height/2-z/2}px;width:${z}px;height:${z}px`;document.body.append(i);i.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1) rotate(70deg)',opacity:1,offset:.45},{transform:'scale(1.25) rotate(130deg)',opacity:0}],{duration:850,easing:'ease-out'}).onfinish=()=>i.remove();}
  function cast(en,jp,then){const d=document.createElement('div');d.className='cast';d.innerHTML=`<img src="${IMG}circle.webp" alt=""><div>${en}<span class="jp">${ruby(jp)}</span></div>`;document.body.append(d);setTimeout(()=>{d.remove();then();},HP.calm?700:1600);}
  function enter(area,vol){HP.ctx();sfx.start();HP.music('/music/assets/audio/lofi-remix.mp3',vol||.1);$('title').hidden=true;$('play').hidden=false;$('panel').hidden=true;$('game').hidden=false;scene(area);document.body.classList.add('playing');window.scrollTo(0,0);}
  function leave(){hush();HP.stopMusic();sfx.tap();document.querySelectorAll('.cast').forEach(e=>e.remove());$('play').hidden=true;$('title').hidden=false;document.body.classList.remove('playing');window.scrollTo(0,0);}
  /* the page after a game: stars, words to look at again, and two big buttons */
  function result(o){
    if(o.stars>1)sfx.win();else sfx.good(0);tip(o.stars>1?'laugh':'happy',o.en,o.jp);$('game').hidden=true;
    const p=$('panel'),seen={},list=(o.list||[]).filter(x=>!seen[x.en]&&(seen[x.en]=1)).slice(0,10);
    p.innerHTML=`<img class="win" src="${lumi(o.stars>1?'laugh':'happy')}" alt="Lumi"><h2>${o.title}<span class="jp">${ruby(o.titleJp)}</span></h2><div class="stars" role="img" aria-label="${o.stars} of 3 stars">${[1,2,3].map(i=>`<span class="${i<=o.stars?'on':''}" style="animation-delay:${i*.22}s">⭐</span>`).join('')}</div>${o.note?`<p>${o.note}</p>`:''}
      ${list.length?`<p><b>${o.listEn||'Look at these again'}</b><span class="jp">${ruby(o.listJp||'もういちど 見(み)てみよう（タップで 聞(き)けるよ）')}</span></p><div class="list">${list.map((x,i)=>`<button class="li" data-i="${i}">${x.pic||''}<span><b>${HP.esc(x.en)}</b>${x.jp?`<span class="jp">${ruby(x.jp)}</span>`:''}</span><u>🔊</u></button>`).join('')}</div>`:''}
      <div class="row"><button class="btn" id="again">▶ PLAY AGAIN<span class="jp">もういちど</span></button><button class="btn p" id="menu">MENU<span class="jp">メニュー</span></button></div>`;
    p.hidden=false;window.scrollTo(0,0);
    p.onclick=e=>{const l=e.target.closest('.li');if(l){const x=list[+l.dataset.i];(x.play||say)(x.say||x.en);}};
    $('again').onclick=o.again;$('menu').onclick=o.menu;$('again').focus({preventScroll:true});
  }
  document.querySelectorAll('[data-ruby]').forEach(e=>{e.innerHTML=ruby(e.textContent);});
  if(!document.querySelector('.starfield'))HP.starfield();
  if($('snd'))HP.soundButtons($('snd'));
  return{scene,ahead,tip,opts,tts,say,word,hush,hearts,pips,ringAt,cast,enter,leave,result,any:a=>a[Math.floor(Math.random()*a.length)]};
})();
