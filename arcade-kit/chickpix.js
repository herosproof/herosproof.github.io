/* IT CHICK Academy · shared pixel art for the chick's world (ChickPix).
   Factored out of shared/intro.js ("The way to school") so the intro and the Chick Code lab (shared/chickcode.js) draw
   with the same palette, sprites and tiles: a 160 x 120 canvas of 8 x 6 tiles, 20 px each, everything drawn in code.
   Use: ChickPix.use(ctx, map) once per canvas / map, then call the painters (grass, pathTile, bush, tree, pond...). */
(function(){
"use strict";
var W = 160, H = 120, T = 20;
var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
var C = {K:"#3b2419", F:"#8c5c3e", Y:"#ffd65c", y:"#ecaa3e", O:"#f28434", P:"#f6968c", W:"#fffcf0",
  g1:"#a9d18e", g2:"#9fca85", gd:"#7fb26c", gl:"#c6e4ab",
  p1:"#f0e2c4", pe:"#dcc59c", pd:"#c4a77c", pl:"#fff6e0",
  bd:"#3f7a46", bm:"#5e9e58", bl:"#86c072", bs:"#b9e19c", trunk:"#8c5c3e",
  wd:"#5b93c6", wm:"#86b9e0", wl:"#cfe7f7",
  wall:"#f8edd8", wall2:"#ead8b8", roof:"#7a3f2c", roof2:"#94523a", roof3:"#5e2f21", win:"#9cc0d8", win2:"#cfe3ef", door:"#8c5c3e", door2:"#6e4630", pot:"#d9644a",
  fp:"#f6968c", fl:"#c0a8cc", fw:"#fffcf0", fc:"#ffd65c",
  H:"#4a2e24", h:"#6b4535", S:"#f8dcc8", s:"#ecbfa6", E:"#2b1a12", Cr:"#f6ead2", c:"#e2cfae", V:"#3e2a22", v:"#5a3e32", T:"#8a5a3c", t:"#6e4630", L:"#4a2e24", B:"#5a3328", b:"#7a4a3a", M:"#d9a640"};

/* ---------- sprites (strings, one character per pixel) ---------- */
var CHICK = [
"........KK.K........",
".......KYYKYK.......",
"........KYYK........",
"......KKKYYKKK......",
"....KKYYYYYYYYKK....",
"...KYYYYYYYYYYYYK...",
"..KYYYYYYYYYYYYYYK..",
"..KYYFFFYYYYFFFYYK..",
".KYYFWKYFFFFWKYFYYK.",
".KYYFYKYFYYFYKYFYYK.",
".KPYYFFFYOOYFFFYYPK.",
"KYKYYYYYYOOYYYYYYKYK",
".KYKYYYYYYYYYYYYYKYK",
"..KKYYYYYYYYYYYYKK..",
"..KYYYYYYYYYYYYYYK..",
"..KyYYYYYYYYYYYYyK..",
"...KyYYYYYYYYYYyK...",
"....KyyYYYYYYyyK....",
".....KKKKKKKKKK.....",
"......KOK..KOK......"];
/* Mugi, standing (20 x 32): since 26 Dec 2026 the same Mugi as at the start of the Arcade (MUGI_HI below: art by the owner with Gemini), cut to the size the games use. Single-letter palette keys; "Cr" is written as "C" here. */
var MUGI = [
"......KKKKKKKK......",
"....KKHHHHHHHHKK....",
"...KHHhhhHHHHHHHK...",
"..KHHhHHHHHHHHHHHK..",
"..KHHHHHHHHHHHHHHK..",
".KHHHHHHHHHHHHHHHHK.",
".KHHHSSHHHHHHSSHHHK.",
".KHHSSSSSHHSSSSSHHK.",
".KHHSFFFSSSSFFFSHHK.",
".KHHFSWEFFFFWESFHHK.",
".KHHFSEEFSSFEESFHHK.",
".KHHSFFFSSSSFFFSHHK.",
".KHHSPPSSssSSPPSHHK.",
"KHHHHHSSSSSSSSHHHHHK",
"KHHHHHKKsSSsKKHHHHHK",
"KKKKKCVWWVVWWVCKKKKK",
"...KCCVVVVVVVVCCK...",
"...KCCVVVVVVVVCCK...",
"...KCCVVVVVVVVCCK...",
"...KcCVvVvVvVvCcK...",
"...KSKCCcCCcCCKSK...",
"....KKTTTTTTTTKK....",
"....KTTTTTTTTTTK....",
"...KTTTTTttTTTTTK...",
"...KTTTTTttTTTTTK...",
"...KTTTTTttTTTTTK...",
"..KTTTTTtKKtTTTTTK..",
"..KTTTTttKKttTTTTK..",
"..KKKKKKKKKKKKKKKK..",
"....KMMK....KMMK....",
"...KLLLLK..KLLLLK...",
"...KKKKKK..KKKKKK..."];
function variant(base, edits){ var g = base.slice(); edits.forEach(function(e){ var r = g[e[0]].split(""); for (var i = 0; i < e[2].length; i++) if (e[2][i] !== "_") r[e[1] + i] = e[2][i]; g[e[0]] = r.join(""); }); return g; }
/* Mugi blinks and smiles (25 Dec 2026): the same drawing with other eyes. */
var MUGI_BLINK = variant(MUGI, [[9, 5, "SSS"], [10, 5, "SEE"], [9, 12, "SSS"], [10, 12, "EES"]]), MUGI_HAPPY = variant(MUGI, [[9, 5, "SES"], [10, 5, "ESE"], [9, 12, "SES"], [10, 12, "ESE"]]);
/* Mugi at the start of the Arcade (28 x 32): standing, and saying hello with one hand. Art by the owner with Gemini (25 Dec 2026), the seam of the trousers put in the middle. */
var MUGI_HI = [
"..........KKKKKKKK..........",
"........KKHHHHHHHHKK........",
".......KHHhhhHHHHHHHK.......",
"......KHHhHHHHHHHHHHHK......",
"......KHHHHHHHHHHHHHHK......",
".....KHHHHHHHHHHHHHHHHK.....",
".....KHHHSSHHHHHHSSHHHK.....",
".....KHHSSSSSHHSSSSSHHK.....",
".....KHHSFFFSSSSFFFSHHK.....",
".....KHHFSWEFFFFWESFHHK.....",
".....KHHFSEEFSSFEESFHHK.....",
".....KHHSFFFSSSSFFFSHHK.....",
".....KHHSPPSSssSSPPSHHK.....",
"....KHHHHHSSSSSSSSHHHHHK....",
"...KHHHHHHKKsSSsKKHHHHHHK...",
"....KKKKKCVWWVVWWVCKKKKK....",
".......KCCVVVVVVVVCCK.......",
".......KCCVVVVVVVVCCK.......",
".......KCCVVVVVVVVCCK.......",
".......KcCVvVvVvVvCcK.......",
".......KSKCCcCCcCCKSK.......",
"........KKTTTTTTTTKK........",
"........KTTTTTTTTTTK........",
".......KTTTTTttTTTTTK.......",
".......KTTTTTttTTTTTK.......",
".......KTTTTTttTTTTTK.......",
"......KTTTTTtKKtTTTTTK......",
"......KTTTTttKKttTTTTK......",
"......KKKKKKKKKKKKKKKK......",
"........KMMK....KMMK........",
".......KLLLLK..KLLLLK.......",
".......KKKKKK..KKKKKK......."];
var MUGI_HI_WAVE = [
  [[11, 0, ".....KHHSFFFSSSSFFFSHHKKK..."], [12, 0, ".....KHHSPPSSssSSPPSHHKSSK.."], [13, 0, "....KHHHHHSSSSSSSSHHHHKSSK.."], [14, 0, "...KHHHHHHKKsSSsKKHHHKKCcK.."], [15, 0, "....KKKKKCVWWVVWWVCKKKCCK..."], [16, 0, ".......KCCVVVVVVVVCCKCCcK..."], [17, 0, ".......KCCVVVVVVVVKCCCcK...."], [18, 0, ".......KCCVVVVVVVVKKKKK....."], [19, 0, ".......KcCVvVvVvVvK........."], [20, 0, ".......KSKCCcCCcCCK........."], [21, 0, "........KKTTTTTTTTK........."]],
  [[11, 0, ".....KHHSFFFSSSSFFFSHHK.KK.."], [12, 0, ".....KHHSPPSSssSSPPSHHKKSSK."], [13, 0, "....KHHHHHSSSSSSSSHHHHHKSSK."], [14, 0, "...KHHHHHHKKsSSsKKHHHHKKCcK."], [15, 0, "....KKKKKCVWWVVWWVCKKKKCCK.."], [16, 0, ".......KCCVVVVVVVVCCKKCCcK.."], [17, 0, ".......KCCVVVVVVVVKCCCCcK..."], [18, 0, ".......KCCVVVVVVVVKKKKKK...."], [19, 0, ".......KcCVvVvVvVvK........."], [20, 0, ".......KSKCCcCCcCCK........."], [21, 0, "........KKTTTTTTTTK........."]],
  [[9, 0, ".....KHHFSESFFFFSESFHHK....."], [10, 0, ".....KHHFESEFSSFESEFHHK....."], [11, 0, ".....KHHSFFFSSSSFFFSHHK..KK."], [12, 0, ".....KHHSPPSSPPSSPPSHHK.KSSK"], [13, 0, "....KHHHHHSSSSSSSSHHHHHKKSSK"], [14, 0, "...KHHHHHHKKsSSsKKHHHHHKCCK."], [15, 0, "....KKKKKCVWWVVWWVCKKKKCCcK."], [16, 0, ".......KCCVVVVVVVVCCKKCCcK.."], [17, 0, ".......KCCVVVVVVVVKCCCCcK..."], [18, 0, ".......KCCVVVVVVVVKKKKKK...."], [19, 0, ".......KcCVvVvVvVvK........."], [20, 0, ".......KSKCCcCCcCCK........."], [21, 0, "........KKTTTTTTTTK........."]],
  [[9, 0, ".....KHHFSESFFFFSESFHHK....."], [10, 0, ".....KHHFESEFSSFESEFHHK..KK."], [11, 0, ".....KHHSFFFSSSSFFFSHHK.KSSK"], [12, 0, ".....KHHSPPSSPPSSPPSHHK.KSSK"], [13, 0, "....KHHHHHSSSSSSSSHHHHHKCCK."], [14, 0, "...KHHHHHHKKsSSsKKHHHHHKCCK."], [15, 0, "....KKKKKCVWWVVWWVCKKKKCCcK."], [16, 0, ".......KCCVVVVVVVVCCKKCCcK.."], [17, 0, ".......KCCVVVVVVVVKCCCCcK..."], [18, 0, ".......KCCVVVVVVVVKKKKKK...."], [19, 0, ".......KcCVvVvVvVvK........."], [20, 0, ".......KSKCCcCCcCCK........."], [21, 0, "........KKTTTTTTTTK........."]]];
var CHICK_STEP = variant(CHICK, [[19, 6, "..KOK.KOK..."]]);
var CHICK_HAPPY = variant(CHICK, [[8, 5, "WKY"], [9, 5, "KYK"], [8, 12, "WKY"], [9, 12, "KYK"]]);
var CHICK_WINGS = variant(CHICK_HAPPY, [[9, 0, "K"], [10, 0, "KY"], [9, 19, "K"], [10, 18, "YK"], [11, 0, ".K"], [11, 18, "K."]]);
var CHICK_BONK = variant(CHICK, [[8, 5, "YKY"], [9, 5, "KYK"], [8, 12, "YKY"], [9, 12, "KYK"]]);

function sprite(rows){
  var c = document.createElement("canvas"); c.width = rows[0].length; c.height = rows.length; var x = c.getContext("2d");
  rows.forEach(function(r, j){ for (var i = 0; i < r.length; i++){ var k = r[i]; if (k === ".") continue; var col = k === "C" ? C.Cr : C[k]; if (!col) continue; x.fillStyle = col; x.fillRect(i, j, 1, 1); } });
  return c;
}
var SP = {};
function sprites(){
  if (SP.chick) return;
  SP.chick = sprite(CHICK); SP.step = sprite(CHICK_STEP); SP.happy = sprite(CHICK_HAPPY); SP.wings = sprite(CHICK_WINGS); SP.bonk = sprite(CHICK_BONK);
  SP.mugi = sprite(MUGI); SP.mugiBlink = sprite(MUGI_BLINK); SP.mugiHappy = sprite(MUGI_HAPPY); SP.mugiHi = sprite(MUGI_HI); SP.mugiWave = MUGI_HI_WAVE.map(function(d){ return sprite(MUGI_HI.map(function(r, i){ var e = d.filter(function(q){ return q[0] === i; })[0]; return e ? e[2] : r; })); });
}

/* ---------- tiles, drawn with a tiny pixel pen ---------- */
var g, lvlRef = {map: []};
function px(x, y, w, h, c){ g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); }
function inE(x, y, rx, ry){ return (x*x)/(rx*rx) + (y*y)/(ry*ry) <= 1.02; }
function blob(cx, cy, rx, ry, fill, line){
  for (var y = -ry; y <= ry; y++) for (var x = -rx; x <= rx; x++){
    if (!inE(x, y, rx, ry)) continue;
    var edge = !inE(x+1, y, rx, ry) || !inE(x-1, y, rx, ry) || !inE(x, y+1, rx, ry) || !inE(x, y-1, rx, ry);
    px(cx + x, cy + y, 1, 1, edge && line ? line : fill);
  }
}
function shadow(cx, cy, rx, ry){ g.globalAlpha = .22; blob(cx, cy, rx, ry, C.K); g.globalAlpha = 1; }
function hash(a, b){ var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function grass(X, Y, s){
  px(X, Y, T, T, C.g1);
  for (var by = 0; by < T; by += 4) for (var bx = 0; bx < T; bx += 4) if (hash(X + bx + s, Y + by) < .32) px(X + bx, Y + by, 4, 4, C.g2);
  for (var i = 0; i < 3; i++){ var a = 2 + Math.floor(hash(X + i, Y + s) * 15), b = 3 + Math.floor(hash(Y + i * 3, X + s) * 14);
    px(X + a, Y + b, 1, 1, C.gd); px(X + a + 2, Y + b, 1, 1, C.gd); px(X + a + 1, Y + b + 1, 1, 1, C.gd); px(X + a + 1, Y + b - 1, 1, 1, C.gl); }
}
function pathTile(X, Y, s, open){   // open = [up, right, down, left]: true where the next tile is also path
  px(X, Y, T, T, C.p1);
  for (var i = 0; i < 3; i++){ var a = 3 + Math.floor(hash(X + i * 5, Y + s) * 13), b = 3 + Math.floor(hash(Y + i * 7, X) * 13); px(X + a, Y + b, 2, 1, C.pl); px(X + a + 1, Y + b + 1, 1, 1, C.pe); }
  var e = [[X, Y, T, 2, X, Y, 1, 0], [X + T - 2, Y, 2, T, X + T - 1, Y, 0, 1], [X, Y + T - 2, T, 2, X, Y + T - 1, 1, 0], [X, Y, 2, T, X, Y, 0, 1]];
  for (var k = 0; k < 4; k++){
    if (open[k]) continue; var q = e[k];
    px(q[0], q[1], q[2], q[3], C.pe); px(q[4], q[5], q[6] ? T : 1, q[7] ? T : 1, C.pd);
    for (var j = 2; j < T - 2; j += 4){ var off = Math.floor(hash(X + j, Y + k) * 2); if (q[6]) px(X + j + off, q[5] + (k === 0 ? 1 : -1) * 0, 2, 1, C.g1); else px(q[4] + (k === 3 ? 0 : 0), Y + j + off, 1, 2, C.g1); }
  }
  // rounded outside corners
  if (!open[0] && !open[3]){ px(X, Y, 3, 1, C.g1); px(X, Y + 1, 1, 2, C.g1); px(X + 1, Y + 1, 1, 1, C.pd); }
  if (!open[0] && !open[1]){ px(X + T - 3, Y, 3, 1, C.g1); px(X + T - 1, Y + 1, 1, 2, C.g1); px(X + T - 2, Y + 1, 1, 1, C.pd); }
  if (!open[2] && !open[3]){ px(X, Y + T - 1, 3, 1, C.g1); px(X, Y + T - 3, 1, 2, C.g1); px(X + 1, Y + T - 2, 1, 1, C.pd); }
  if (!open[2] && !open[1]){ px(X + T - 3, Y + T - 1, 3, 1, C.g1); px(X + T - 1, Y + T - 3, 1, 2, C.g1); px(X + T - 2, Y + T - 2, 1, 1, C.pd); }
}
function bush(X, Y){
  shadow(X + 10, Y + 16, 8, 2);
  blob(X + 10, Y + 11, 8, 6, C.bd, C.K); blob(X + 9, Y + 10, 6, 4, C.bm); blob(X + 7, Y + 8, 3, 2, C.bl);
  px(X + 6, Y + 7, 1, 1, C.bs); px(X + 12, Y + 9, 1, 1, C.bl); px(X + 14, Y + 11, 1, 1, C.bm); px(X + 4, Y + 12, 1, 1, C.bm);
}
/* The trees of the whole app (24 Dec 2026, the owner liked the leafy ones of the unit maps best): leaves in clumps, light at the top left. Each kind is painted once and then copied.
   tree(X, Y, v, P): a tile of 20 x 20, the foot at Y + 18; v = 0 or 1, its shape; P = [dark, middle, light, shine] for other seasons. bigTree(x, foot, P): 46 wide, 52 high */
var TREES = {};
function leafy(key, w, h, B, P, trunkAt, s){ if (TREES[key]) return TREES[key]; var c = document.createElement("canvas"), q = c.getContext("2d"), M = [], x, y, i; c.width = w; c.height = h;
  function dot(x, y, col){ q.fillStyle = col; q.fillRect(x, y, 1, 1); M[y * w + x] = 1; } function rnd(a, b){ var r = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return r - Math.floor(r); }
  for (y = trunkAt[1]; y < trunkAt[1] + trunkAt[3]; y++) for (x = trunkAt[0]; x < trunkAt[0] + trunkAt[2]; x++) dot(x, y, x === trunkAt[0] ? "#a8744f" : x === trunkAt[0] + trunkAt[2] - 1 ? "#6e4630" : C.trunk);
  for (y = 0; y < h; y++) for (x = 0; x < w; x++){ var b = null; for (i = 0; i < B.length; i++){ var dx = (x - B[i][0]) / B[i][2], dy = (y - B[i][1]) / B[i][3], r = 1 - .1 * rnd(Math.round(Math.atan2(dy, dx) * 3.2), i + s); if (dx * dx + dy * dy < r * r) b = [dx, dy]; } if (b){ var t = -b[0] * .45 - b[1] * .8 + (rnd(x >> 1, (y >> 1) + s) - .5) * .42; dot(x, y, t > .62 ? P[3] : t > .2 ? P[2] : t > -.36 ? P[1] : P[0]); } }
  q.fillStyle = C.K; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (!M[y * w + x] && (x && M[y * w + x - 1] || x < w - 1 && M[y * w + x + 1] || y && M[(y - 1) * w + x] || M[(y + 1) * w + x])) q.fillRect(x, y, 1, 1);
  return TREES[key] = c; }
function stampAt(im, x, y){ var sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(x), Math.round(y)); g.imageSmoothingEnabled = sm; }
function tree(X, Y, v, P){ v = Math.abs(Math.round(v || 0)) % 2; P = P || (v ? ["#4a7f3e", "#639a48", "#86b85c", "#a9d478"] : [C.bd, "#55934f", "#74b062", "#98cc7c"]); shadow(Math.round(X) + 10, Math.round(Y) + 18, 7, 2);
  stampAt(leafy("t" + v + P, 22, 23, v ? [[6.5, 9, 5.5, 5], [15, 10.5, 5, 4.5], [11, 12.5, 6, 3], [12, 6, 6.5, 5]] : [[6, 10, 5, 4.5], [15.5, 10, 5, 4.5], [10.5, 12, 6, 3.5], [10.5, 6, 7, 5]], P, [9, 14, 4, 7], v * 7), X - 1, Y - 3); }
function bigTree(x, foot, P){ P = P || [C.bd, C.bm, C.bl, C.bs]; shadow(x, foot, 13, 3); stampAt(leafy("b" + P, 50, 55, [[12, 24, 11, 10], [38, 24, 11, 10], [25, 28, 16, 8], [15, 13, 12, 10], [35, 14, 12, 10], [25, 9, 12, 8], [25, 19, 13, 9]], P, [21, 32, 8, 21], 3), x - 25, foot - 53); }
function flowers(X, Y, s){
  grass(X, Y, s);
  [[4, 5, C.fp], [13, 3, C.fl], [9, 12, C.fw], [15, 14, C.fp]].forEach(function(f){
    var x = X + f[0], y = Y + f[1]; px(x, y + 3, 1, 2, C.bd); px(x - 1, y + 1, 3, 1, f[2]); px(x, y, 1, 3, f[2]); px(x, y + 1, 1, 1, C.fc);
  });
}
function puddle(X, Y, s, open, t){
  pathTile(X, Y, s, open);
  blob(X + 10, Y + 11, 8, 5, C.wm, C.K); blob(X + 10, Y + 12, 6, 3, C.wd);
  px(X + 5, Y + 9, 4, 1, C.wl); px(X + 7, Y + 10, 2, 1, C.wl); px(X + 12, Y + 14, 3, 1, C.wl);
  if (!RM && Math.floor(t / 700) % 3 === 0) px(X + 14, Y + 9, 1, 1, C.W);
}
/* one irregular puddle over every "p" tile, drawn once per map as metaballs: each tile adds a soft blob, and wherever the
   blobs add up past 1 is water. That gives one organic shape with a single outline, deeper water in the middle, and glints. */
var pondCache = {};
function pond(t){
  var key = lvlRef.map.join("");
  if (!(key in pondCache)){
    var balls = [];
    lvlRef.map.forEach(function(r, y){ for (var x = 0; x < r.length; x++) if (r[x] === "p"){
      balls.push([x * T + 10 + (hash(x, y) - .5) * 3, y * T + 10 + (hash(y, x) - .5) * 2, 7.5 + hash(x + 7, y) * 1.5]);
      if (r[x + 1] === "p") balls.push([x * T + 20, y * T + 10 + (hash(x, y + 9) - .5) * 3, 6.5]);                         // smooth the join to the right
      if (lvlRef.map[y + 1] && lvlRef.map[y + 1][x] === "p") balls.push([x * T + 10 + (hash(x + 9, y) - .5) * 3, y * T + 20, 6.5]);   // and below
    } });
    if (!balls.length){ pondCache[key] = null; return; }
    var field = function(x, y){ var f = 0; balls.forEach(function(b){ var dx = (x - b[0]) / 1.15, dy = y - b[1]; f += b[2] * b[2] / (dx * dx + dy * dy + 1); }); return f; };
    var c = document.createElement("canvas"); c.width = W; c.height = H; var q = c.getContext("2d"), inside = function(x, y){ return field(x, y) > 1.15; };
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++){
      if (!inside(x, y)) continue;
      var edge = !inside(x + 1, y) || !inside(x - 1, y) || !inside(x, y + 1) || !inside(x, y - 1), f = field(x, y);
      q.fillStyle = edge ? C.K : f > 2.6 ? C.wd : f > 1.6 && !inside(x, y - 2) ? C.wl : C.wm; q.fillRect(x, y, 1, 1);
    }
    balls.forEach(function(b){ q.fillStyle = C.wl; q.fillRect(Math.round(b[0]) - 5, Math.round(b[1]) - 3, 4, 1); });
    pondCache[key] = {c:c, balls:balls};
  }
  var P = pondCache[key]; if (!P) return;
  g.drawImage(P.c, 0, 0);
  if (!RM) P.balls.forEach(function(b, i){ if (Math.floor(t / 650 + i * 1.7) % 4 === 0) px(Math.round(b[0]) + 4, Math.round(b[1]) - 1, 1, 1, C.W); });
}
/* ---------- the IT CHICK Academy (painted anew 26 Dec 2026, owner: nicer than the plain house) ---------- */
function ob(x, y, w, h, c){ px(x - 1, y - 1, w + 2, h + 2, "#3b2419"); px(x, y, w, h, c); }
var RF = ["#e08a5c", "#d2643f", "#c2573a", "#a8482f"];
/* the head of the Academy, from the logo: a round face with glasses, book-shaped brackets beside it */
function crest(cx, cy, r){ blob(cx, cy, r, r, "#fff6e0", "#3b2419"); var s = r > 6 ? ["..YY.Y..", "...YY...", ".YYYYYY.", "YYYYYYYY", "YFFYYFFY", "YFKYYKFY", "PFFOOFFP", "YYYOOYYY", ".YYYYYY."] : [".YY..", "YYYYY", "KYYYK", "YYOYY", ".YYY."], pal = {Y: "#ffd65c", F: "#8c5c3e", K: "#2b1a12", O: "#f28434", P: "#f6968c"}; s.forEach(function(q, b){ for (var a = 0; a < q.length; a++) if (pal[q[a]]) px(cx - (q.length >> 1) + a, cy - (s.length >> 1) + b, 1, 1, pal[q[a]]); }); }
function bracket(x, y, d, n){ for (var k = 0; k < n * 2 - 1; k++){ var o = n - 1 - Math.abs(k - n + 1); px(x + (d < 0 ? n - 1 - o : o), y + k, 2, 1, "#8c4a2e"); } }
/* a tall window with a round top and warm light; books or curtains inside */
function arch(x, y, w, h, k){ ob(x + 2, y, w - 4, 4, "#ffe07a"); ob(x, y + 3, w, h - 3, "#ffe07a"); px(x + 1, y + 2, w - 2, 2, "#ffe07a"); px(x, y + 2, 1, 1, "#3b2419"); px(x + w - 1, y + 2, 1, 1, "#3b2419"); px(x + 2, y + 1, 2, 3, "#fff6cc"); if (k) for (var i = 0; i < w - 1; i += 2) px(x + i, y + h - 4 - (i % 3), 2, 4 + (i % 3), ["#c0503c", "#4a7fb5", "#5e9e58", "#8a5a9e"][(i / 2) % 4]); px(x + (w >> 1), y, 1, h, "#8c5c3e"); px(x, y + (h >> 1) + 1, w, 1, "#8c5c3e"); }
function wall(x, y, w, h, s){ ob(x, y, w, h, "#fbeccb"); for (var r = 3; r < h - 2; r += 5) for (var c = 2 + (r + s) % 3 * 3; c < w - 4; c += 9) px(x + c, y + r, 4, 1, "#ecd6a8"); px(x + w - 3, y, 3, h, "#ecd6a8"); px(x, y + h - 4, w, 4, "#c9b8a6"); px(x, y + h - 4, w, 1, "#a8968a"); for (c = 4; c < w; c += 7) px(x + c, y + h - 3, 1, 3, "#a8968a"); }
function eaves(x, y, w, n, k){ for (var i = 0; i < n; i++){ var a = Math.round(x + i * k), b = Math.round(w - i * k * 2); px(a - 1, y - i, b + 2, 1, "#3b2419"); px(a, y - i, b, 1, RF[i % 4 === 0 ? 3 : i > n - 3 ? 0 : i % 2 ? 1 : 2]); } px(Math.round(x + n * k) - 1, y - n, Math.round(w - n * k * 2) + 2, 1, "#3b2419"); px(x - 2, y, w + 4, 2, "#3b2419"); px(x - 1, y, w + 2, 1, "#ffd65c"); }
/* cx = the middle of the door, y = the foot of the steps; about 104 wide and 84 high. t = seconds (flag, smoke), faces = up to two pictures of friends for the windows */
function academy(cx, y, t, faces){ cx = Math.round(cx); y = Math.round(y); var i, f = RM ? 0 : Math.floor((t || 0) * 3) % 2, G = y - 3; shadow(cx, y - 1, 52, 4);
  /* the turret on the left */
  wall(cx - 50, G - 41, 18, 41, 1); for (i = 0; i < 21; i++){ var w = Math.round(12 - i * .56); px(cx - 41 - w - 1, G - 42 - i, w * 2 + 3, 1, "#3b2419"); px(cx - 41 - w, G - 42 - i, w * 2 + 1, 1, RF[i % 5 === 0 ? 3 : i % 5 > 2 ? 1 : 2]); px(cx - 41 - w, G - 42 - i, Math.max(1, w >> 1), 1, RF[i % 5 === 0 ? 2 : 0]); } px(cx - 54, G - 42, 27, 2, "#3b2419"); px(cx - 53, G - 42, 25, 1, "#ffd65c");
  px(cx - 41, G - 73, 1, 10, "#3b2419"); for (i = 0; i < 9; i++) px(cx - 40 + i, G - 73 + (i > 4 ? f : 0), 1, 6 - (i > 6 ? 2 : 0), i % 9 < 1 ? "#3b2419" : "#ffd65c"); arch(cx - 45, G - 34, 8, 12); px(cx - 46, G - 21, 10, 2, "#3b2419"); px(cx - 45, G - 21, 8, 1, "#a87650"); [0, 3, 6].forEach(function(q, k){ px(cx - 45 + q, G - 23, 2, 2, ["#f6968c", "#fffcf0", "#ffd65c"][k]); });
  /* the observatory on the right */
  wall(cx + 32, G - 29, 19, 29, 2); for (i = 0; i <= 12; i++){ w = Math.round(Math.sqrt(1 - i * i / 169) * 11); px(cx + 41 - w - 1, G - 31 - i, w * 2 + 3, 1, "#3b2419"); px(cx + 41 - w, G - 31 - i, w * 2 + 1, 1, "#4f9aa0"); px(cx + 41 - w + 1, G - 31 - i, Math.max(1, Math.round(w * .5)), 1, "#7cc4c2"); px(cx + 41 + w - 2, G - 31 - i, 3, 1, "#357278"); } px(cx + 41 - 5, G - 44, 11, 1, "#3b2419"); px(cx + 29, G - 31, 25, 2, "#3b2419"); px(cx + 30, G - 31, 23, 1, "#ffd65c");
  px(cx + 41, G - 43, 5, 11, "#241a3c"); px(cx + 42, G - 41, 1, 1, "#fff6d6"); px(cx + 44, G - 38, 1, 1, "#ffd65c"); for (i = 0; i < 9; i++){ px(cx + 43 + i, G - 41 - i, 5, 4, "#3b2419"); } for (i = 0; i < 9; i++) px(cx + 44 + i, G - 40 - i, 3, 2, i > 6 ? "#ffd65c" : "#8a5a9e"); blob(cx + 41, G - 17, 5, 5, "#ffe07a", "#3b2419"); px(cx + 41, G - 21, 1, 9, "#8c5c3e"); px(cx + 37, G - 17, 9, 1, "#8c5c3e"); px(cx + 38, G - 20, 2, 2, "#fff6cc");
  /* the two wings with the library windows */
  ob(cx + 21, G - 47, 6, 14, "#b87a60"); px(cx + 20, G - 49, 8, 2, "#3b2419"); px(cx + 21, G - 48, 6, 1, "#8c4234"); [-33, 15].forEach(function(d, k){ wall(cx + d, G - 26, 19, 26, k); eaves(cx + d - 2, G - 27, 23, 11, k ? .2 : .2); arch(cx + d + 4, G - 21, 11, 15, !(faces && faces[k])); if (faces && faces[k]){ var im = faces[k]; g.save(); g.beginPath(); g.rect(cx + d + 4, G - 17, 11, 11); g.clip(); g.drawImage(im, 0, 0, im.width, 13, Math.round(cx + d + 9.5 - im.width / 2), G - 16, im.width, 13); g.restore(); } });
  /* the hall in the middle: gable with a gold edge, the chick of the logo, the door under an open book */
  wall(cx - 15, G - 41, 31, 41, 0); for (i = 0; i < 21; i++){ w = Math.round(20 - i * .95); px(cx - w - 1, G - 41 - i, w * 2 + 3, 1, "#3b2419"); px(cx - w, G - 41 - i, w * 2 + 1, 1, "#ffd65c"); px(cx - w + 2, G - 41 - i, Math.max(0, w * 2 - 3), 1, "#3b2419"); px(cx - w + 3, G - 41 - i, Math.max(0, w * 2 - 5), 1, "#fbeccb"); } px(cx - 21, G - 41, 43, 2, "#3b2419"); px(cx - 20, G - 41, 41, 1, "#ffd65c");
  crest(cx, G - 43, 8); bracket(cx - 14, G - 34, -1, 3); bracket(cx + 11, G - 34, 1, 3); px(cx - 6, G - 32, 13, 1, "#ecd6a8");
  px(cx, G - 68, 1, 7, "#3b2419"); px(cx - 4, G - 65, 9, 1, "#3b2419"); ["..kk....", ".kYYk...", "kOYYYkk.", ".kYYYYYk", ".kYYYYk.", "..kkkk.."].forEach(function(q, b){ for (var a = 0; a < 8; a++) if (q[a] !== ".") px(cx - 3 + a, G - 74 + b, 1, 1, {k: "#3b2419", Y: "#ffd65c", O: "#f28434"}[q[a]]); });
  ob(cx - 7, G - 17, 15, 17, "#6e4630"); ob(cx - 5, G - 20, 11, 4, "#6e4630"); px(cx - 5, G - 18, 11, 3, "#ffe07a"); px(cx - 3, G - 19, 7, 1, "#ffe07a"); px(cx - 7, G - 15, 15, 1, "#3b2419"); px(cx - 7, G - 14, 7, 14, "#a86a3e"); px(cx + 1, G - 14, 7, 14, "#a86a3e"); px(cx, G - 14, 1, 14, "#3b2419"); [-6, 2].forEach(function(d){ px(cx + d, G - 12, 5, 4, "#8c5232"); px(cx + d, G - 6, 5, 4, "#8c5232"); }); px(cx - 2, G - 7, 1, 2, "#ffd65c"); px(cx + 2, G - 7, 1, 2, "#ffd65c");
  px(cx - 12, G - 25, 25, 4, "#3b2419"); px(cx - 11, G - 23, 23, 2, "#c0503c"); [-1, 1].forEach(function(d){ for (i = 0; i < 11; i++){ var X = d < 0 ? cx - 1 - i : cx + 1 + i, q = i < 2 ? 1 : i < 5 ? 0 : i < 9 ? 0 : 1; px(X, G - 28 + q, 1, 5, "#fffdf4"); px(X, G - 29 + q, 1, 1, "#3b2419"); if (i > 1 && i < 10){ px(X, G - 26 + q, 1, 1, "#c9b8a6"); } } }); px(cx, G - 27, 1, 5, "#3b2419"); px(cx - 13, G - 28, 1, 6, "#3b2419"); px(cx + 13, G - 28, 1, 6, "#3b2419");
  /* steps, lanterns, ivy, hedges */
  ob(cx - 10, G, 21, 2, "#d8cabb"); ob(cx - 13, G + 2, 27, 2, "#c9b8a6"); px(cx - 13, G + 2, 27, 1, "#e6dccf"); [-12, 11].forEach(function(d){ ob(cx + d, G - 15, 2, 4, "#ffe07a"); px(cx + d - 1, G - 17, 4, 1, "#3b2419"); });
  [[-49, -6, 5], [-47, -11, 4], [-49, -15, 3], [-46, -4, 4], [-49, -20, 2], [-35, -3, 4], [-34, -8, 2]].forEach(function(q){ blob(cx + q[0], G + q[1], q[2] - 1, q[2] - 1, "#4e8f4a", null); px(cx + q[0] - 1, G + q[1] - 1, 1, 1, "#86c072"); }); [[-26, 7], [-19, 5], [21, 5], [28, 7], [44, 6]].forEach(function(q, k){ blob(cx + q[0], G - 1, q[1], 4, "#5e9e58", "#2f5a38"); px(cx + q[0] - 3, G - 3, 3, 1, "#8cc878"); px(cx + q[0] + 1, G - 2, 1, 1, ["#f6968c", "#ffd65c", "#fffcf0"][k % 3]); px(cx + q[0] - 1, G, 1, 1, ["#ffd65c", "#fffcf0", "#f6968c"][k % 3]); });
  for (i = 0; i < 3; i++){ var u = ((RM ? .3 : (t || 0) * .3) + i / 3) % 1, r = Math.round(1.5 + u * 3); blob(Math.round(cx + 24 + Math.sin(u * 4 + i) * 2 + u * 5), Math.round(G - 52 - u * 16), r, Math.max(1, Math.round(r * .8)), "#fffcf4", null); } }
/* the same Academy, small: for the maps of the welcome and of Chick Code (X, Y = top left; as wide and high as its tiles) */
function building(X, Y, w, h){ var c = Math.round(X + w / 2), G = Math.round(Y + h) - 1, i, hw = Math.min(11, Math.round(w * .19)), side = Math.round(w / 2) - 1, top = Math.min(h - 13, 25), low = Math.min(17, h - 12); shadow(c, G, side, 2);
  [[c - side, side - hw + 1], [c + hw, side - hw + 1]].forEach(function(b, k){ wall(b[0], G - low, b[1], low, k); for (i = 0; i < 7; i++){ px(b[0] - 2 + (k ? 0 : i >> 1), G - low - 1 - i, b[1] + 3 - (i >> 1), 1, "#3b2419"); px(b[0] - 1 + (k ? 0 : i >> 1), G - low - 1 - i, b[1] + 1 - (i >> 1), 1, RF[i ? i % 3 : 3]); } px(b[0] - 1 + (k ? 0 : 3), G - low - 8, b[1] - 1, 1, "#3b2419"); var n = b[1] > 26 ? 2 : 1; for (i = 0; i < n; i++){ var wx = Math.round(b[0] + b[1] * (i + .5) / n) - 4; ob(wx, G - low + 4, 8, 8, "#ffe07a"); px(wx + 1, G - low + 3, 6, 1, "#3b2419"); px(wx + 4, G - low + 4, 1, 8, "#8c5c3e"); px(wx, G - low + 8, 8, 1, "#8c5c3e"); px(wx + 1, G - low + 5, 2, 2, "#fff6cc"); } });
  wall(c - hw, G - top + 1, hw * 2, top - 1, 0); for (i = 0; i < 12; i++){ var q = Math.max(0, Math.round((hw + 3) * (1 - i / 12))); px(c - q - 1, G - top - i, q * 2 + 2, 1, "#3b2419"); px(c - q, G - top - i, q * 2, 1, i < 1 ? "#ffd65c" : RF[i % 4]); } crest(c, G - top + 2, 5); px(c, G - top - 13, 1, 2, "#ffd65c");
  ob(c - 5, G - 11, 10, 11, "#a86a3e"); px(c - 4, G - 13, 8, 1, "#3b2419"); px(c - 4, G - 12, 8, 2, "#ffe07a"); px(c, G - 10, 1, 10, "#3b2419"); px(c - 2, G - 5, 1, 1, "#ffd65c"); px(c + 2, G - 5, 1, 1, "#ffd65c"); [c - hw - 3, c + hw + 2].forEach(function(p){ blob(p, G - 2, 3, 3, "#5e9e58", "#2f5a38"); px(p - 1, G - 3, 1, 1, "#f6968c"); }); }
function goal(X, Y, t){
  var on = RM || Math.floor(t / 300) % 2;
  px(X + 9, Y + 3, 2, 14, on ? C.W : C.Y); px(X + 3, Y + 9, 14, 2, on ? C.W : C.Y); px(X + 7, Y + 7, 6, 6, C.Y); px(X + 8, Y + 8, 4, 4, C.W);
  if (on){ px(X + 4, Y + 4, 1, 1, C.Y); px(X + 15, Y + 15, 1, 1, C.Y); } else { px(X + 15, Y + 4, 1, 1, C.Y); px(X + 4, Y + 15, 1, 1, C.Y); }
}

/* a barley grain lying on the path (Chick Code: things to pick up and count) */
function grain(X, Y, t){
  var b = RM ? 0 : (Math.floor(t / 450) % 2);
  shadow(X + 10, Y + 15, 3, 1);
  px(X + 8, Y + 7 - b, 4, 7, C.K); px(X + 7, Y + 9 - b, 6, 3, C.K);
  px(X + 9, Y + 8 - b, 2, 5, C.M); px(X + 8, Y + 10 - b, 4, 1, C.M); px(X + 9, Y + 8 - b, 1, 2, C.Y);
  px(X + 10, Y + 4 - b, 1, 3, C.K); px(X + 12, Y + 5 - b, 1, 2, C.K); px(X + 7, Y + 5 - b, 1, 2, C.K);
}
/* a wound ball of yarn (Dec 2026), for Coop Corners, the Dye Shed and the Arcade home: a round ball with a soft dark-brown
   outline, wound strands as bands in two crossing directions (a lighter and a darker shade of the yarn's color), a small
   highlight, and a short loose thread end at the bottom right. Two sizes: 12 x 12 (Coop Corners) and 10 x 10 (the Dye Shed).
   K outline, A the yarn color, L lighter strand, D darker strand, d shadow strand, H highlight, T the thread end. */
var YARN12 = ["...KKKKK....", "..KLDLLDK...", ".KLHDLDLAK..", "KLLLDADLALK.", "KDDDDADLAAK.", "KLLAAADLAAK.", "KDDDDDAAAdK.",
  "KLLLLLAdAdK.", ".KAAAAAAdK..", "..KLAddAKT..", "...KKKKK.T..", "..........TT"];
var YARN10 = ["..KKKKK...", ".KDLDLAK..", "KLHLDLADK.", "KLLLDLADK.", "KDDDADADK.", "KLLLDDAAK.", "KAAAAAddK.", ".KDDDAAKT.", "..KKKKK.T.", ".........T"];
var YK0 = "#5a3826", yarnC = {}, rgbQ = null;
function rgbOf(col){
  var m = /^#([0-9a-f]{6})$/i.exec(col);
  if (!m){ try { rgbQ = rgbQ || document.createElement("canvas").getContext("2d"); rgbQ.fillStyle = "#000"; rgbQ.fillStyle = col; m = /^#([0-9a-f]{6})$/i.exec(rgbQ.fillStyle); } catch(e){} }
  if (!m) return [128, 128, 128];
  var n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
function mixTo(col, to, t){ var a = rgbOf(col); return "rgb(" + a.map(function(v, i){ return Math.round(v + (to[i] - v) * t); }).join(",") + ")"; }
/* yarn(color, 12 | 10, flat, outline): a cached sprite canvas. flat: one plain color (the Dye Shed's contrast rounds judge
   it as it is). outline: another outline color (the Dye Shed's dark brown, so the ball reads on its brown barn wall) */
function yarn(col, size, flat, outline){
  var rows = size === 10 ? YARN10 : YARN12, YK = outline || YK0, k = col + "|" + rows.length + (flat ? "f" : "") + YK;
  if (yarnC[k]) return yarnC[k];
  var dk = mixTo(col, [0, 0, 0], .3), pal = flat ? {K: YK, A: col, L: col, D: col, d: col, H: col, T: col} :
    {K: YK, A: col, L: mixTo(col, [255, 255, 255], .34), D: dk, d: mixTo(col, [0, 0, 0], .46), H: C.W, T: dk};
  var c = document.createElement("canvas"); c.width = rows[0].length; c.height = rows.length; var q = c.getContext("2d");
  rows.forEach(function(r, j){ for (var i = 0; i < r.length; i++){ var p = pal[r[i]]; if (!p) continue; q.fillStyle = p; q.fillRect(i, j, 1, 1); } });
  return (yarnC[k] = c);
}
window.ChickPix = {bigTree: bigTree, academy: academy, W: W, YARN12: YARN12, YARN10: YARN10, yarn: yarn, H: H, T: T, RM: RM, C: C, SP: SP, CHICK: CHICK, MUGI: MUGI, PATHS: null,
  use: function(ctx, map){ g = ctx; if (map) lvlRef = {map: map}; }, setMap: function(map){ lvlRef = {map: map}; },
  sprite: sprite, sprites: function(){ sprites(); return SP; }, variant: variant,
  px: px, blob: blob, shadow: shadow, hash: hash, grass: grass, pathTile: pathTile, bush: bush, tree: tree, flowers: flowers,
  puddle: puddle, pond: pond, building: building, crest: crest, goal: goal, grain: grain};
})();
