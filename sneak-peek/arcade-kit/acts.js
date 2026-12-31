/* The small heroes show what they can do. ONE setting for the whole site: change SCENE and every preview changes. */
window.HPActs=(function(){
  'use strict';
  var SCENE='/sneak-peek/arcade-kit/scene-tower.webp',bg=new Image(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;bg.src=SCENE;
  /* the setting, cut to any canvas: the ground is always at the bottom */
  function back(g,w,h,zoom){g.setTransform(1,0,0,1,0,0);g.fillStyle='#453477';g.fillRect(0,0,w,h);if(!bg.naturalWidth)return;
    var W=bg.naturalWidth/(zoom||1),H=W*h/w;if(H>bg.naturalHeight){H=bg.naturalHeight;W=H*w/h;}g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(bg,(bg.naturalWidth-W)/2,bg.naturalHeight-H,W,H,0,0,w,h);}
  /* one after the other: say hello, run four ways, fight, jump, win */
  function act(A,g,h,t,x,y){
    var P=still?0:(t/2600|0)%8,f=t/2600%1,n=t/1000,L=h==='lumi',r=(n*9|0)%4;
    if(P===0)(L?A.walk:A.person)(g,h,still||f<.5?'down':'up',still?0:(n*6|0)%4,x,y);
    else if(P<5){var d=['right','left','down','up'][P-1];if(L)A.person(g,h,d,r,x,y-Math.abs(Math.sin(n*14))*1.5);else A.run(g,h,d,r,x,y);}
    else if(P===5)A.fight(g,h,f<.35?(n*4|0)%2:f<.5?2+(n*8|0)%2:f<.62?4:f<.8?5+(f>.7?1:0):7,x,y);
    else if(P===6){var j=f*2%1,q=j<.15?0:j<.75?1+(j>.45?1:0):0;A.pose(g,h,q,x,y-(q?Math.sin((j-.15)/.6*Math.PI)*8:0));}
    else A.pose(g,h,3,x,y);
  }
  /* list: [[who,x,y,size],...] in canvas pixels */
  function show(cv,t,list,zoom){var A=HPArt,g=cv.getContext('2d');back(g,cv.width,cv.height,zoom);list.forEach(function(p){g.setTransform(p[3],0,0,p[3],0,0);g.imageSmoothingEnabled=true;act(A,g,p[0],t,p[1]/p[3],p[2]/p[3]);});}
  return{back:back,act:act,show:show,still:still,bg:bg};
})();
