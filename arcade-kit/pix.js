/* Hero's Proof arcade kit: bitmap font (from IT CHICK's arcade), game sounds, chip music and steering.  Needs /quest-kit/kit.js */
window.Pix=(function(){
'use strict';
var R={};
/* ---------- bitmap font ----------
   Capitals and digits are 7 rows tall; lowercase has a 5-row x-height and 2-row descenders (9 rows in all).
   Each glyph is rows joined by "/", "#" = ink. Widths vary (i is 1 pixel, m is 5), with 1 pixel between letters. */
var F = {
A:".###./#...#/#...#/#####/#...#/#...#/#...#", B:"####./#...#/#...#/####./#...#/#...#/####.", C:".###./#...#/#..../#..../#..../#...#/.###.",
D:"####./#...#/#...#/#...#/#...#/#...#/####.", E:"#####/#..../#..../####./#..../#..../#####", F:"#####/#..../#..../####./#..../#..../#....",
G:".###./#...#/#..../#.###/#...#/#...#/.####", H:"#...#/#...#/#...#/#####/#...#/#...#/#...#", I:"###/.#./.#./.#./.#./.#./###",
J:"..###/...#./...#./...#./#..#./#..#./.##..", K:"#...#/#..#./#.#../##.../#.#../#..#./#...#", L:"#..../#..../#..../#..../#..../#..../#####",
M:"#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#", N:"#...#/#...#/##..#/#.#.#/#..##/#...#/#...#", O:".###./#...#/#...#/#...#/#...#/#...#/.###.",
P:"####./#...#/#...#/####./#..../#..../#....", Q:".###./#...#/#...#/#...#/#.#.#/#..#./.##.#", R:"####./#...#/#...#/####./#.#../#..#./#...#",
S:".####/#..../#..../.###./....#/....#/####.", T:"#####/..#../..#../..#../..#../..#../..#..", U:"#...#/#...#/#...#/#...#/#...#/#...#/.###.",
V:"#...#/#...#/#...#/#...#/#...#/.#.#./..#..", W:"#...#/#...#/#...#/#.#.#/#.#.#/#.#.#/.#.#.", X:"#...#/#...#/.#.#./..#../.#.#./#...#/#...#",
Y:"#...#/#...#/.#.#./..#../..#../..#../..#..", Z:"#####/....#/...#./..#../.#.../#..../#####",
"0":".###./#...#/#..##/#.#.#/##..#/#...#/.###.", "1":"..#../.##../..#../..#../..#../..#../.###.", "2":".###./#...#/....#/...#./..#../.#.../#####",
"3":"####./....#/....#/.###./....#/....#/####.", "4":"...#./..##./.#.#./#..#./#####/...#./...#.", "5":"#####/#..../####./....#/....#/#...#/.###.",
"6":".###./#..../#..../####./#...#/#...#/.###.", "7":"#####/....#/...#./..#../.#.../.#.../.#...", "8":".###./#...#/#...#/.###./#...#/#...#/.###.",
"9":".###./#...#/#...#/.####/....#/....#/.###.",
a:"...../...../.###./....#/.####/#...#/.####", b:"#..../#..../####./#...#/#...#/#...#/####.", c:"...../...../.###./#..../#..../#..../.###.",
d:"....#/....#/.####/#...#/#...#/#...#/.####", e:"...../...../.###./#...#/#####/#..../.###.", f:"..##/.#../####/.#../.#../.#../.#..",
g:"...../...../.####/#...#/#...#/#...#/.####/....#/.###.", h:"#..../#..../####./#...#/#...#/#...#/#...#", i:"#/./#/#/#/#/#",
j:"..#/.../..#/..#/..#/..#/..#/..#/##.", k:"#.../#.../#..#/#.#./##../#.#./#..#", l:"#./#./#./#./#./#./.#",
m:"...../...../##.#./#.#.#/#.#.#/#.#.#/#.#.#", n:"...../...../####./#...#/#...#/#...#/#...#", o:"...../...../.###./#...#/#...#/#...#/.###.",
p:"...../...../####./#...#/#...#/#...#/####./#..../#....", q:"...../...../.####/#...#/#...#/#...#/.####/....#/....#",
r:"..../..../#.##/##../#.../#.../#...", s:"...../...../.####/#..../.###./....#/####.", t:".#../.#../####/.#../.#../.#../..##",
u:"...../...../#...#/#...#/#...#/#...#/.####", v:"...../...../#...#/#...#/#...#/.#.#./..#..", w:"...../...../#...#/#...#/#.#.#/#.#.#/.#.#.",
x:"...../...../#...#/.#.#./..#../.#.#./#...#", y:"...../...../#...#/#...#/#...#/#...#/.####/....#/.###.", z:"...../...../#####/...#./..#../.#.../#####",
" ":"../../../../../../..", ".":"././././././#", ",":"../../../../../.#/.#/#.", ":":"./#/./././#/.", ";":"../.#/../../../.#/#.",
"!":"#/#/#/#/#/./#", "?":".###./#...#/....#/...#./..#../...../..#..", "-":".../.../.../###/.../.../...", "+":"...../..#../..#../#####/..#../..#../.....",
"/":"....#/...#./...#./..#../.#.../.#.../#....", "(":".#/#./#./#./#./#./.#", ")":"#./.#/.#/.#/.#/.#/#.", "'":"#/#/./././././", "\"":"#.#/#.#/.../.../.../.../...",
"<":"...#/..#./.#../#.../.#../..#./...#", ">":"#.../.#../..#./...#/..#./.#../#...", "=":"..../..../####/..../####/..../....",
"*":"...../#.#.#/.###./#####/.###./#.#.#/.....", "%":"##..#/##.#./...#./..#../.#.../.#.##/#..##", "#":".#.#./#####/.#.#./.#.#./#####/.#.#./.....",
"×":"...../...../#...#/.#.#./..#../.#.#./#...#", "°":".#./#.#/.#./.../.../.../...",
/* icons, picked with characters nobody types: ♥ heart, ● ball, ✓ tick, ✗ cross, ★ star, ▶ play, ◀ back, ⏸ pause, ▲ ▼ arrows, ▪ new line */
"♥":".#.#./#####/#####/.###./..#../...../.....", "●":"...../.###./#####/#####/#####/.###./.....", "✓":"...../....#/...##/#.##./###../.#.../.....",
"✗":"...../#...#/.#.#./..#../.#.#./#...#/.....", "★":"..#../..#../#####/.###./.#.#./#...#/.....", "▶":"#..../##.../###../####./###../##.../#....",
"◀":"....#/...##/..###/.####/..###/...##/....#", "⏸":"...../##.##/##.##/##.##/##.##/##.##/.....",
"▲":"...../..#../.###./#####/...../...../.....", "▼":"...../...../#####/.###./..#../...../.....",
/* code marks (Bug Hunt): underscore sits on the descender row */
"_":"...../...../...../...../...../...../...../#####", "[":"##/#./#./#./#./#./##", "]":"##/.#/.#/.#/.#/.#/##",
"{":".##/.#./.#./#../.#./.#./.##", "}":"##./.#./.#./..#/.#./.#./##.", "|":"#/#/#/#/#/#/#", "▪":"..../..../.##./.##./..../..../...."
};
var ALIAS = {"’":"'", "‘":"'", "“":"\"", "”":"\"", "–":"-", "—":"-", "…":"...", "·":".", "→":">", "←":"<", " ":" "};
var GL = {};
(function(){ for (var ch in F){ var rows = F[ch].split("/"), px = [];
  for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) if (rows[y][x] === "#") px.push(x, y);
  GL[ch] = {w: rows[0].length, px: px}; } })();
R.LINE = 10;   /* line height at scale 1: 7 rows, 2 for descenders, 1 gap */
function glyph(ch){ return GL[ch] || GL[ch.toUpperCase()] || GL["?"]; }
function norm(s){ s = String(s); var o = ""; for (var i = 0; i < s.length; i++){ var c = s[i]; o += ALIAS[c] != null ? ALIAS[c] : c; } return o; }
R.measure = function(s, scale){ s = norm(s); var w = 0; for (var i = 0; i < s.length; i++) w += glyph(s[i]).w + 1; return Math.max(0, w - 1) * (scale || 1); };
/* each (string, color, scale, shadow) is drawn once to a small canvas, then copied; the cache is cleared when it grows large */
var TC = {}, TCn = 0;
function textCanvas(s, color, scale, shadow){
  var k = s + "\u0001" + color + "\u0001" + scale + "\u0001" + (shadow || ""), c = TC[k]; if (c) return c;
  if (TCn > 400){ TC = {}; TCn = 0; }
  var t = norm(s), sh = shadow ? 1 : 0, w = R.measure(t, 1) + sh, h = 9 + sh;
  c = document.createElement("canvas"); c.width = Math.max(1, w * scale); c.height = h * scale; var g = c.getContext("2d");
  function ink(col, ox, oy){ g.fillStyle = col; var x = 0; for (var i = 0; i < t.length; i++){ var G = glyph(t[i]); for (var j = 0; j < G.px.length; j += 2) g.fillRect((x + G.px[j] + ox) * scale, (G.px[j + 1] + oy) * scale, scale, scale); x += G.w + 1; } }
  if (shadow) ink(shadow, 1, 1); ink(color, 0, 0);
  TC[k] = c; TCn++; return c;
}
/* Retro.text(ctx, "Hello", x, y, color, {align:"left"|"center"|"right", scale:1, shadow:"#000"}); y is the top of the capitals */
R.text = function(g, s, x, y, color, o){
  if (s == null || s === "") return 0; o = o || {}; var sc = o.scale || 1, c = textCanvas(String(s), color || "#fff", sc, o.shadow);
  var w = c.width; x = Math.round(o.align === "center" ? x - (w - (o.shadow ? sc : 0)) / 2 : o.align === "right" ? x - w : x);
  g.drawImage(c, x, Math.round(y)); return w;
};
R.textCanvas = function(s, color, scale, shadow){ return textCanvas(String(s), color, scale || 1, shadow); };
/* splits text into lines that fit maxW pixels (memoized) */
var WC = {};
R.wrap = function(s, maxW, scale){
  var k = s + "\u0001" + maxW + "\u0001" + (scale || 1); if (WC[k]) return WC[k];
  var words = String(s).split(/\s+/), lines = [], cur = "";
  words.forEach(function(w){ var t = cur ? cur + " " + w : w; if (cur && R.measure(t, scale) > maxW){ lines.push(cur); cur = w; } else cur = t; });
  if (cur) lines.push(cur); return (WC[k] = lines);
};
/* ---------- chip sounds ---------- */
function note(f,d,vol,delay,type,f2){if(!HP.snd.sfx)return;var c=HP.ctx();if(!c)return;try{var o=c.createOscillator(),g=c.createGain(),l=c.createBiquadFilter(),t=c.currentTime+(delay||0);l.type='lowpass';l.frequency.value=3600;o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(l);l.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.03);}catch(e){}}
var pk=0;
R.sfx={
  gem:function(n){pk=(pk+1)%4;note([784,880,988,880][pk],.05,.035);},
  power:function(){[392,523,659,784,1047].forEach(function(f,i){note(f,.1,.07,i*.05);});},
  scare:function(n){var k=Math.pow(1.122,n||0);[523,784,1047].forEach(function(f,i){note(f*k,.09,.08,i*.06);});},
  right:function(){[659,784,988,1319].forEach(function(f,i){note(f,i===3?.3:.11,.085,i*.09);});},
  wrong:function(){note(294,.16,.07,0,'square',220);note(220,.28,.07,.15,'square',147);},
  ouch:function(){note(620,.4,.09,0,'square',110);},
  treasure:function(){[988,1319,1568,1976].forEach(function(f,i){note(f,.09,.06,i*.05);});},
  stage:function(){[523,523,523,698,880].forEach(function(f,i){note(f,i>2?.24:.09,.08,[0,.1,.2,.32,.5][i]);});},
  win:function(){[523,659,784,1047,784,1047,1319].forEach(function(f,i){note(f,i===6?.5:.14,.08,i*.12);});},
  over:function(){[523,494,440,392,330].forEach(function(f,i){note(f,.24,.07,i*.2);});},
  tap:function(){note(660,.05,.05);},tick:function(){note(1047,.03,.03);}
};
/* ---------- chip music (made live, no files) ---------- */
var out=null,song=null,vol=.5;
R.music=function(id){song=id;var c=HP.ctx();if(!c||!window.ChipMusic)return;if(!out){out=c.createGain();out.connect(c.destination);}out.gain.value=vol;if(HP.snd.music&&!document.hidden)ChipMusic.start(c,out,id);};
R.stopMusic=function(){song=null;if(window.ChipMusic)ChipMusic.stop();};
R.duck=function(on){if(out){var t=HP.ctx().currentTime;out.gain.setTargetAtTime(on?vol*.3:vol,t,.12);}};
R.refresh=function(){if(!window.ChipMusic)return;if(HP.snd.music&&song&&!document.hidden)R.music(song);else ChipMusic.stop();};
document.addEventListener('visibilitychange',R.refresh);
/* draws an svg icon small, so it sits in the pixel world */
var IC={};R.icon=function(name,size){var k=name+size;if(IC[k])return IC[k];var c=IC[k]=document.createElement('canvas');c.width=c.height=size;var i=new Image();i.onload=function(){var x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,size,size);};i.src='/icons/'+name+'.svg';return c;};
R.pad6=function(n){return('000000'+Math.max(0,Math.round(n))).slice(-6);};
return R;
})();
