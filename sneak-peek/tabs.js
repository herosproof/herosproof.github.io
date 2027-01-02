/* The four tabs at the bottom: Home, Play, Learn, My Room. Only on the main pages, never inside a game or the story. */
(function(){
  'use strict';
  var P='/sneak-peek',T=[['home','Home','ホーム','ui/home',P+'/'],['play','Play','あそぶ','words/videogame',P+'/#play'],['learn','Learn','まなぶ','ui/books',P+'/#learn'],['room','My Room','わたしの へや','ui/bed',P+'/hero-room/']];
  var n=document.createElement('nav');n.id='tabs';n.setAttribute('aria-label','Main menu メインメニュー');
  n.innerHTML='<div>'+T.map(function(t){return'<a href="'+t[4]+'" data-tab="'+t[0]+'"><img src="'+P+'/icons/'+t[3]+'.webp" alt=""><span>'+t[1]+'<span class="jp" lang="ja">'+t[2]+'</span></span></a>';}).join('')+'</div>';
  document.body.appendChild(n);
  window.HPTabs={on:function(k){n.querySelectorAll('a').forEach(function(a){if(a.dataset.tab===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}};
  HPTabs.on(document.documentElement.dataset.tab||'home');
  /* The heroes have no room before they come to Lumi's world (Larimarly, 2 Jan 2027): it opens when the story of Stage 1 is read to the end. Older progress keeps it open */
  var get=function(k){try{return JSON.parse(localStorage.getItem(k))||{};}catch(e){return{};}};
  var open=function(){for(var i=1;i<20;i++){var d=get('hp-sm-stage'+i);if(d.story||d.boss||(i>1&&Object.keys(d).some(function(k){return d[k];})))return true;}return false;};
  var inRoom=/\/hero-room\//.test(location.pathname),tab=n.querySelector('[data-tab=room]');
  var ruby=function(s){return s.replace(/([\u4e00-\u9fff々]+)\(([\u3040-\u30ff]+)\)/g,'<ruby>$1<rt>$2</rt></ruby>');},two=function(e,j){return e+'<span class="jp" lang="ja">'+ruby(j)+'</span>';};
  var D=null,ask=function(pic,h,t,a,b){if(D)D.remove();D=document.createElement('dialog');D.id='rdoor';D.innerHTML='<img src="'+P+'/icons/'+pic+'.webp" alt=""><h2>'+h+'</h2>'+(t?'<p>'+t+'</p>':'')+'<a class="y" href="'+a[1]+'">'+a[0]+'</a><button>'+b+'</button>';
    document.body.appendChild(D);if(inRoom)D.className='full';D.querySelector('button').onclick=function(){if(inRoom)location.href=P+'/';else D.close();};D.oncancel=function(e){if(inRoom){e.preventDefault();location.href=P+'/';}};D.showModal();};
  var shut=function(){ask('ui/lock',two('Your room isn’t open yet!','きみの へやには、まだ 入(はい)れないよ！'),two('Read the story to the end of Stage 1, and the door opens. You keep all your tickets!','ストーリーを ステージ1の さいごまで 読(よ)むと、ドアが 開(あ)くよ。あつめた チケットは、ちゃんと のこって いるよ！'),[two('GO TO THE STORY','ストーリーへ'),P+'/story-mode/'],inRoom?two('Home','ホームへ'):two('Not now','あとで'));};
  var paint=function(){var o=open();tab.classList.toggle('shut',!o);if(o)tab.removeAttribute('aria-label');else tab.setAttribute('aria-label','My Room, not open yet わたしの へや まだ はいれないよ');
    if(!o){if(inRoom&&!(D&&D.open))shut();return;}if(D&&D.open&&D.dataset.k!=='hi'&&!inRoom)D.close();
    if(!localStorage.getItem('hp-room-hi')){var had=!!localStorage.getItem('hp-room');if(inRoom||had)localStorage.setItem('hp-room-hi','1');else if(document.documentElement.dataset.tab==='home'||!document.documentElement.dataset.tab){localStorage.setItem('hp-room-hi','1');ask('ui/bed',two('Your room is open!','きみの へやの ドアが 開(あ)いたよ！'),'',[two('GO IN','入(はい)る'),P+'/hero-room/'],two('Later','あとで'));D.dataset.k='hi';}}};
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="/hero-room/"]');if(!a||open())return;e.preventDefault();e.stopPropagation();shut();},true);
  window.HPTabs.room=paint;paint();addEventListener('pageshow',function(e){if(e.persisted)paint();});
})();
