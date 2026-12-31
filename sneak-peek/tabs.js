/* The four tabs at the bottom: Home, Play, Learn, My Room. Only on the main pages, never inside a game or the story. */
(function(){
  'use strict';
  var P='/sneak-peek',T=[['home','Home','ホーム','ui/home',P+'/'],['play','Play','あそぶ','words/videogame',P+'/#play'],['learn','Learn','まなぶ','ui/books',P+'/#learn'],['room','My Room','わたしの へや','ui/bed',P+'/hero-room/']];
  var n=document.createElement('nav');n.id='tabs';n.setAttribute('aria-label','Main menu メインメニュー');
  n.innerHTML='<div>'+T.map(function(t){return'<a href="'+t[4]+'" data-tab="'+t[0]+'"><img src="'+P+'/icons/'+t[3]+'.webp" alt=""><span>'+t[1]+'<span class="jp" lang="ja">'+t[2]+'</span></span></a>';}).join('')+'</div>';
  document.body.appendChild(n);
  window.HPTabs={on:function(k){n.querySelectorAll('a').forEach(function(a){if(a.dataset.tab===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}};
  HPTabs.on(document.documentElement.dataset.tab||'home');
})();
