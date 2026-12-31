/* Hero's Proof · the Finish button. A round can stop at any time, and the score so far always counts.
   HPF.ask(yes, no)            opens the little page "Finish here?"; HPF.open is true meanwhile, so timers can wait
   HPF.stars(done, all, s)     fair stars for a short round: at most 2 when half was done, 1 before that. 3 needs the whole round
   HPF.earn(done, all)         puts tickets away quietly (nothing on the page shows them yet)
   HPF.words(n)                the kind words for the result page */
window.HPF=(function(){
  'use strict';
  let box=null,back=null;const me={open:false};
  const FLAG='<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="M3 1.500v13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 2.500h9l-2.200 3L13 8.500H4z" fill="currentColor"/></svg>';
  function close(){me.open=false;if(box)box.remove();box=null;if(back&&back.focus)try{back.focus({preventScroll:true});}catch(e){}}
  me.ask=function(yes,no){
    if(me.open)return;me.open=true;back=document.activeElement;if(back&&back.blur)back.blur();
    box=document.createElement('div');box.className='lk-fin';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','lk-fin-t');
    box.innerHTML='<div><img src="'+'/sneak-peek/quest-kit/lumi/happy.webp'+'" alt="Lumi"><h2 id="lk-fin-t">Finish here?<span class="jp">ここで おわる？</span></h2><p>You keep your score!<span class="jp">スコアは ちゃんと のこるよ！</span></p><button type="button" class="lk-go" data-f="no">KEEP PLAYING<span class="jp">つづける</span></button><button type="button" class="lk-go fun" data-f="yes">FINISH<span class="jp">おわる</span></button></div>';
    box.onclick=function(e){const b=e.target.closest('[data-f]');if(!b)return;close();if(b.dataset.f==='yes')yes();else if(no)no();};
    box.onkeydown=function(e){e.stopPropagation();if(e.key==='Escape'){close();if(no)no();}else if(e.key==='Tab'){const B=[...box.querySelectorAll('button')];e.preventDefault();B[document.activeElement===B[0]?1:0].focus();}};
    document.body.append(box);box.querySelector('button').focus({preventScroll:true});
  };
  me.stars=(done,all,s)=>done*2>=all?Math.min(2,s):1;
  me.earn=(done,all)=>{if(!window.HPW||!(done>0))return 0;return HPW.earn(done>=all?10:Math.max(1,Math.ceil(done/all*9)));};
  me.words=n=>({en:'Great effort!',jp:'よく がんばったね！',subEn:n?`You did ${n}! See you next time!`:'See you next time!',subJp:n?`${n}こ できたよ！ また あそぼうね！`:'また あそぼうね！'});
  me.button=(id,call)=>`<button type="button" class="lk-finb"${id?` id="${id}"`:''}${call?` onclick="${call}"`:''}>${FLAG}<span>Finish</span><span class="jp">おわる</span></button>`;
  document.querySelectorAll('[data-finish]').forEach(e=>{e.outerHTML=me.button(e.dataset.finish,e.dataset.call);});
  return me;
})();
