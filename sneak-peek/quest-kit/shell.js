/* Hero's Proof · shared game shell
   1) keyboard users can reach every tappable card
   2) .kb is set on <html> while a tablet's on-screen keyboard is open */
(function(){
  var root=document.documentElement;
  document.addEventListener('DOMContentLoaded',function(){
    document.querySelectorAll('[onclick]').forEach(function(el){
      if(/^(BUTTON|A|INPUT|SELECT)$/.test(el.tagName))return;
      if(!el.hasAttribute('role'))el.setAttribute('role','button');
      if(!el.hasAttribute('tabindex'))el.tabIndex=0;
      el.addEventListener('keydown',function(e){if(e.target===el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();el.click();}});
    });
  });
  var vv=window.visualViewport;if(!vv)return;
  var full=0,fw=0;
  function check(){
    if(fw!==window.innerWidth){fw=window.innerWidth;full=0;}
    var h=vv.height*vv.scale;full=Math.max(full,h);
    root.classList.toggle('kb',full-h>140);
  }
  vv.addEventListener('resize',check);check();
})();
