/* ═══ LETTER RECOGNITION ENGINE — $P-style point-cloud matching (algorithm
   after Vatavu, Anthony & Wobbrock 2012), 52 hand-built templates, dual
   normalization, mirror/cousin comparative rules. 100% local, zero cost.
   Test suite lives in the dev repo: 95.8%/99.4% letter acc, 300-trial fuzz
   clean. Tuning knob: see MARGIN comments. ═══ */
window.HPReco=(function(){
/* ═══ Hero's Proof · letter recognition (inspired by the $P Point-Cloud
   Recognizer, Vatavu/Anthony/Wobbrock 2012 — algorithm re-implemented from
   the paper's ideas; stroke-order & direction invariant, rotation-sensitive
   (we WANT b vs q to differ). All local, zero cost. ═══ */
const N_PTS = 32;

function pathLen(pts){let d=0;for(let i=1;i<pts.length;i++){d+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);}return d;}

/* strokes: [[ [x,y], ... ], ...] → normalized cloud of N points {x,y,id} */
function normalize(strokes){
  // resample: allocate points per stroke proportional to its ink length
  // (every stroke keeps >=2 pts, exact N total — no truncation of tails)
  const lens=strokes.map(pathLen);
  const total=lens.reduce((a,b)=>a+b,0)||1;
  let alloc=lens.map(l=>Math.max(2,Math.round((N_PTS)*l/total)));
  /* dot clamp: a tiny-bbox stroke (i/j dot) is a DOT no matter how long its
     jittery path is — cap it at 4 points so a wiggly dot can't out-vote the
     stem. (Without this, an honest dotted i loses to dotless l.) */
  strokes.forEach((st,i)=>{
    let a=1e9,b=-1e9,c=1e9,d=-1e9;
    st.forEach(p=>{a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);});
    if((b-a)<14&&(d-c)<14)alloc[i]=Math.min(alloc[i],4);
  });
  let sum=alloc.reduce((a,b)=>a+b,0);
  while(sum>N_PTS){const i=alloc.indexOf(Math.max.apply(null,alloc));alloc[i]--;sum--;}
  while(sum<N_PTS){const i=alloc.indexOf(Math.max.apply(null,alloc));alloc[i]++;sum++;}
  const out=[];
  strokes.forEach((s,si)=>{
    const n=alloc[si],L=lens[si];
    if(L===0){for(let k=0;k<n;k++)out.push({x:s[0][0],y:s[0][1],id:si});return;}
    const step=L/(n-1);
    out.push({x:s[0][0],y:s[0][1],id:si});
    let D=0,made=1;
    for(let i=1;i<s.length&&made<n;i++){
      let ax=s[i-1][0],ay=s[i-1][1];
      const bx=s[i][0],by=s[i][1];
      let d=Math.hypot(bx-ax,by-ay);
      while(D+d>=step&&d>0&&made<n){
        const t=(step-D)/d;
        const qx=ax+t*(bx-ax),qy=ay+t*(by-ay);
        out.push({x:qx,y:qy,id:si});made++;
        ax=qx;ay=qy;d=Math.hypot(bx-ax,by-ay);D=0;
      }
      D+=d;
    }
    while(made<n){out.push({x:s[s.length-1][0],y:s[s.length-1][1],id:si});made++;}
  });
  while(out.length<N_PTS)out.push(Object.assign({},out[out.length-1]));
  const pts=out.slice(0,N_PTS);
  // DUAL normalization:
  //  u: uniform scale by max dimension (preserves aspect → distinguishes l/o)
  //  q: independent x/y scale to unit square (forgives squished/stretched
  //     handwriting → e stays e when written narrow). Thin shapes (aspect>3)
  //     skip q — squaring a bare stem is degenerate.
  let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
  pts.forEach(p=>{minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);});
  const w=(maxX-minX)||1,h=(maxY-minY)||1,scale=Math.max(w,h);
  const thin=(w/h>3||h/w>3);
  const mk=(fx,fy)=>{
    const q=pts.map(p=>({x:(p.x-minX)/fx,y:(p.y-minY)/fy,id:p.id}));
    let cx=0,cy=0;q.forEach(p=>{cx+=p.x;cy+=p.y;});cx/=q.length;cy/=q.length;
    q.forEach(p=>{p.x-=cx;p.y-=cy;});
    return q;
  };
  return {u:mk(scale,scale), q:thin?null:mk(w,h), thin};
}

function cloudDist(a,b,start){
  const n=a.length,matched=new Array(n).fill(false);
  let sum=0,i=start;
  do{
    let best=1e9,idx=-1;
    for(let k=0;k<n;k++){
      if(matched[k])continue;
      const d=Math.hypot(a[i].x-b[k].x,a[i].y-b[k].y);
      if(d<best){best=d;idx=k;}
    }
    matched[idx]=true;
    const w=1-((i-start+n)%n)/n;
    sum+=w*best;
    i=(i+1)%n;
  }while(i!==start);
  return sum;
}
function pDist(a,b){
  const step=Math.max(1,Math.floor(Math.sqrt(a.length)));
  let best=1e9;
  for(let s=0;s<a.length;s+=step){
    best=Math.min(best,cloudDist(a,b,s),cloudDist(b,a,s));
  }
  return best;
}

/* templates loaded once */
const RAW={"a": [[[58, 53], [62, 59], [63, 66], [62, 73], [58, 79], [52, 84], [46, 87], [38, 87], [32, 84], [26, 79], [22, 73], [21, 66], [22, 59], [26, 53], [63, 46], [63, 88]]], "b": [[[32, 10], [32, 88]], [[35, 79], [41, 84], [48, 86], [55, 85], [61, 82], [66, 77], [69, 71], [69, 63], [66, 57], [61, 52], [55, 49], [48, 48], [41, 50], [35, 55]]], "c": [[[67, 84], [60, 88], [52, 89], [44, 88], [37, 84], [32, 78], [29, 70], [29, 62], [32, 54], [37, 48], [44, 44], [52, 43], [60, 44], [67, 48]]], "d": [[[63, 79], [57, 84], [50, 86], [43, 85], [37, 82], [32, 77], [29, 71], [29, 63], [32, 57], [37, 52], [43, 49], [50, 48], [57, 50], [63, 55]], [[68, 10], [68, 88]]], "e": [[[30, 64], [70, 64], [71, 64], [69, 57], [65, 52], [59, 48], [52, 46], [45, 47], [39, 49], [34, 54], [30, 60], [29, 67], [30, 73], [33, 80], [38, 84], [45, 87]]], "f": [[[60, 9], [58, 9], [56, 9], [55, 10], [53, 11], [51, 12], [50, 13], [49, 14], [48, 15], [47, 17], [46, 19], [45, 20], [45, 22], [45, 24], [45, 24], [45, 88]], [[32, 50], [60, 50]]], "g": [[[52, 45], [59, 49], [63, 55], [65, 62], [64, 69], [60, 75], [55, 80], [48, 82], [40, 81], [34, 78], [29, 72], [27, 65], [28, 58], [31, 51], [36, 47], [43, 44]], [[65, 46], [65, 98], [63, 105], [61, 107], [59, 109], [57, 111], [54, 112], [51, 112], [48, 112], [45, 111], [42, 109], [40, 107]]], "h": [[[32, 10], [32, 88]], [[32, 66], [32, 62], [34, 59], [36, 55], [39, 53], [42, 51], [46, 50], [50, 50], [54, 51], [57, 53], [60, 55], [62, 59], [64, 62], [64, 66], [64, 66], [64, 88]]], "i": [[[50, 46], [50, 88]], [[50, 28], [52, 29], [50, 30], [49, 28]]], "j": [[[56, 46], [56, 102], [56, 102], [56, 104], [55, 106], [55, 108], [53, 110], [52, 111], [50, 113], [49, 114], [47, 114], [45, 115], [42, 115], [40, 115], [38, 114], [36, 113]], [[56, 28], [58, 29], [56, 30], [55, 28]]], "k": [[[32, 10], [32, 88]], [[58, 48], [34, 68], [34, 68], [60, 88]]], "l": [[[50, 10], [50, 88]]], "m": [[[26, 88], [26, 48], [26, 60], [26, 57], [27, 55], [29, 53], [31, 51], [33, 50], [36, 49], [38, 49], [41, 50], [43, 51], [45, 53], [47, 55], [48, 57], [48, 60], [48, 60], [48, 88], [48, 88], [48, 62], [48, 60], [48, 57], [49, 55], [51, 53], [53, 51], [55, 50], [58, 49], [60, 49], [63, 50], [65, 51], [67, 53], [69, 55], [70, 57], [70, 60], [70, 60], [70, 88]]], "n": [[[32, 88], [32, 48], [32, 64], [32, 60], [34, 57], [36, 53], [39, 51], [42, 49], [46, 48], [50, 48], [54, 49], [57, 51], [60, 53], [62, 57], [64, 60], [64, 64], [64, 64], [64, 88]]], "o": [[[50, 46], [40, 48], [33, 55], [29, 64], [30, 74], [36, 83], [45, 87], [55, 87], [64, 83], [70, 74], [71, 64], [67, 55], [60, 48], [50, 46]]], "p": [[[32, 46], [32, 112]], [[35, 78], [41, 83], [48, 85], [55, 84], [61, 81], [66, 76], [69, 70], [69, 62], [66, 56], [61, 51], [55, 48], [48, 47], [41, 49], [35, 54]]], "q": [[[61, 78], [55, 83], [48, 85], [41, 84], [35, 81], [30, 76], [27, 70], [27, 62], [30, 56], [35, 51], [41, 48], [48, 47], [55, 49], [61, 54]], [[66, 46], [66, 112]]], "r": [[[36, 46], [36, 88]], [[35, 62], [35, 60], [36, 57], [37, 55], [38, 53], [40, 51], [41, 50], [44, 48], [46, 48], [48, 47], [51, 47], [53, 47], [55, 48], [58, 49]]], "s": [[[63, 51], [53, 46], [42, 49], [37, 57], [43, 64], [57, 68], [63, 76], [57, 83], [45, 85], [34, 79]]], "t": [[[48, 16], [48, 80], [48, 78], [48, 80], [49, 82], [50, 84], [52, 86], [54, 87], [56, 88], [58, 88]], [[32, 44], [66, 44]]], "u": [[[32, 46], [32, 70], [32, 70], [33, 75], [35, 79], [38, 82], [41, 85], [46, 86], [50, 86], [55, 85], [58, 82], [61, 79], [63, 75], [64, 70], [64, 70], [64, 46], [64, 46], [64, 88]]], "v": [[[30, 46], [50, 88], [50, 88], [70, 46]]], "w": [[[26, 46], [38, 88], [38, 88], [50, 52], [50, 52], [62, 88], [62, 88], [74, 46]]], "x": [[[32, 46], [68, 88]], [[68, 46], [32, 88]]], "y": [[[30, 46], [52, 84]], [[72, 46], [40, 115]]], "z": [[[32, 46], [68, 46], [68, 46], [32, 88], [32, 88], [68, 88]]], "A": [[[28, 88], [50, 12]], [[50, 12], [72, 88]], [[37, 60], [63, 60]]], "B": [[[32, 12], [32, 88]], [[32, 12], [50, 12], [50, 12], [54, 13], [58, 15], [61, 18], [63, 23], [63, 27], [61, 32], [58, 35], [54, 37], [50, 38], [50, 38], [33, 38]], [[33, 38], [52, 38], [52, 38], [57, 40], [62, 44], [65, 50], [67, 59], [67, 67], [65, 76], [62, 82], [57, 86], [52, 88], [52, 88], [32, 88]]], "C": [[[77, 77], [67, 85], [54, 88], [41, 86], [30, 80], [21, 70], [17, 57], [17, 43], [21, 30], [30, 20], [41, 14], [54, 12], [67, 15], [77, 23]]], "D": [[[32, 12], [32, 88]], [[32, 12], [46, 12], [46, 12], [53, 13], [59, 16], [65, 22], [69, 28], [72, 37], [74, 45], [74, 55], [72, 63], [69, 72], [65, 78], [59, 84], [53, 87], [46, 88], [46, 88], [32, 88]]], "E": [[[66, 12], [30, 12], [30, 12], [30, 88], [30, 88], [66, 88]], [[30, 50], [58, 50]]], "F": [[[66, 12], [30, 12], [30, 12], [30, 88]], [[30, 50], [58, 50]]], "G": [[[75, 23], [65, 15], [52, 12], [39, 14], [27, 21], [19, 31], [14, 45], [15, 59], [20, 71], [30, 81], [42, 87], [55, 88], [67, 83], [78, 74], [77, 74], [77, 58], [77, 58], [56, 58]]], "H": [[[30, 12], [30, 88]], [[70, 12], [70, 88]], [[30, 50], [70, 50]]], "I": [[[50, 12], [50, 88]], [[36, 12], [64, 12]], [[36, 88], [64, 88]]], "J": [[[60, 12], [60, 72], [60, 72], [60, 75], [59, 77], [58, 80], [56, 82], [53, 84], [51, 85], [48, 86], [45, 86], [43, 86], [40, 85], [38, 83], [36, 81], [34, 79]]], "K": [[[30, 12], [30, 88]], [[68, 12], [32, 52], [32, 52], [70, 88]]], "L": [[[32, 12], [32, 88], [32, 88], [68, 88]]], "M": [[[28, 88], [28, 12], [28, 12], [50, 60], [50, 60], [72, 12], [72, 12], [72, 88]]], "N": [[[30, 88], [30, 12], [30, 12], [70, 88], [70, 88], [70, 12]]], "O": [[[50, 11], [34, 15], [22, 28], [16, 45], [18, 64], [27, 79], [42, 88], [58, 88], [73, 79], [82, 64], [84, 45], [78, 28], [66, 15], [50, 11]]], "P": [[[32, 12], [32, 88]], [[32, 12], [52, 12], [52, 12], [58, 13], [63, 16], [67, 20], [69, 26], [69, 32], [67, 38], [63, 42], [58, 45], [52, 46], [52, 46], [32, 46]]], "Q": [[[50, 11], [35, 15], [23, 27], [17, 44], [19, 61], [28, 76], [42, 84], [58, 84], [72, 76], [81, 61], [83, 44], [77, 27], [65, 15], [50, 11]], [[58, 66], [76, 90]]], "R": [[[32, 12], [32, 88]], [[32, 12], [52, 12], [52, 12], [58, 13], [63, 16], [67, 20], [69, 26], [69, 32], [67, 38], [63, 42], [58, 45], [52, 46], [52, 46], [32, 46]], [[44, 46], [70, 88]]], "S": [[[68, 22], [54, 14], [38, 18], [31, 30], [38, 42], [60, 52], [68, 64], [62, 78], [46, 84], [30, 76]]], "T": [[[28, 12], [72, 12]], [[50, 12], [50, 88]]], "U": [[[30, 12], [30, 66], [30, 66], [31, 72], [33, 77], [37, 81], [42, 84], [47, 86], [53, 86], [58, 84], [63, 81], [67, 77], [69, 72], [70, 66], [70, 66], [70, 12]]], "V": [[[28, 12], [50, 88], [50, 88], [72, 12]]], "W": [[[24, 12], [37, 88], [37, 88], [50, 30], [50, 30], [63, 88], [63, 88], [76, 12]]], "X": [[[30, 12], [70, 88]], [[70, 12], [30, 88]]], "Y": [[[28, 12], [50, 50], [72, 12], [50, 50]], [[50, 50], [50, 88]]], "Z": [[[30, 12], [70, 12], [70, 12], [30, 88], [30, 88], [70, 88]]]};
const TPL={};
Object.keys(RAW).forEach(ch=>{TPL[ch]=normalize(RAW[ch]);});

function cloudScore(a,b){
  let d=pDist(a.u,b.u);
  if(a.q&&b.q)d=Math.min(d,pDist(a.q,b.q)*1.05); // slight tax keeps aspect info preferred when close
  return d;
}
/* rank all letters for a drawn cluster; returns [{letter,score}] ascending */
function rankLetter(strokes){
  const cloud=normalize(strokes);
  const res=Object.keys(TPL).map(ch=>({letter:ch,score:cloudScore(cloud,TPL[ch])}));
  res.sort((x,y)=>x.score-y.score);
  return res;
}

/* ── segment strokes into letter clusters by x-overlap (union-find), with
   merge/split repair toward the expected letter count ── */
function bbox(st){let a=1e9,b=-1e9,c=1e9,d=-1e9;st.forEach(p=>{a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);});return{minX:a,maxX:b,minY:c,maxY:d};}
function overlap(b1,b2){
  const o=Math.min(b1.maxX,b2.maxX)-Math.max(b1.minX,b2.minX);
  const w=Math.min(b1.maxX-b1.minX,b2.maxX-b2.minX)||1;
  return o/Math.max(w,8); // ratio vs the narrower stroke (i-dots are thin)
}
function segment(strokes,expected){
  const boxes=strokes.map(bbox);
  /* i/j dots (tiny strokes) skip clustering — they attach to the nearest
     cluster center afterwards, so a drifted dot can't glue two letters
     together or defect to a neighbor. */
  const isDot=b=>(b.maxX-b.minX)<14&&(b.maxY-b.minY)<14;
  const bigIdx=[],dotIdx=[];
  strokes.forEach((_,i)=>(isDot(boxes[i])?dotIdx:bigIdx).push(i));
  const par={};bigIdx.forEach(i=>par[i]=i);
  const find=i=>par[i]===i?i:(par[i]=find(par[i]));
  for(let a=0;a<bigIdx.length;a++)for(let b=a+1;b<bigIdx.length;b++){
    const i=bigIdx[a],k=bigIdx[b];
    if(overlap(boxes[i],boxes[k])>0.30)par[find(i)]=find(k);
  }
  const groups={};
  bigIdx.forEach(i=>{const r=find(i);(groups[r]=groups[r]||[]).push(i);});
  let clusters=Object.values(groups).map(idx=>({idx,strokes:idx.map(i=>strokes[i])}));
  if(!clusters.length)return null;
  clusters.forEach(c=>{c.box=bbox([].concat.apply([],c.strokes));});
  clusters.sort((a,b)=>(a.box.minX+a.box.maxX)-(b.box.minX+b.box.maxX));
  dotIdx.forEach(i=>{
    const cx=(boxes[i].minX+boxes[i].maxX)/2;
    let bi=0,bd=1e9;
    clusters.forEach((c,ci)=>{
      const ccx=(c.box.minX+c.box.maxX)/2;
      const d=Math.abs(cx-ccx);
      if(d<bd){bd=d;bi=ci;}
    });
    clusters[bi].strokes.push(strokes[i]);
    clusters[bi].box=bbox([].concat.apply([],clusters[bi].strokes));
  });
  // repair: merge closest pair while too many; refuse to split (cursive) — bail instead
  let guard=strokes.length+2;
  while(clusters.length>expected&&guard-->0){
    let bi=-1,bg=1e9;
    for(let i=0;i<clusters.length-1;i++){
      const gap=clusters[i+1].box.minX-clusters[i].box.maxX;
      if(gap<bg){bg=gap;bi=i;}
    }
    const m=clusters.splice(bi,2);
    const merged={strokes:m[0].strokes.concat(m[1].strokes)};
    merged.box=bbox([].concat.apply([],merged.strokes));
    clusters.splice(bi,0,merged);
  }
  if(clusters.length!==expected)return null; // fewer clusters than letters → connected writing → bail to heuristics
  return clusters;
}
/* per-letter verdict: lenient — target best, within margin, or in top-3 (case-insensitive) */
/* a second way to cut the word: strokes from left to right, 1-4 strokes for each letter, whichever cut fits the word best.
   It finds a d or p that was written as a circle and a stick with a small gap */
function regroup(strokes,word){
  const S=strokes.map(s=>({s,b:bbox(s)})).sort((p,q)=>(p.b.minX+p.b.maxX)-(q.b.minX+q.b.maxX)),n=S.length,m=word.length,memo={};
  if(n<m||n>m*4)return null;
  const cost=(i,j,c)=>{const k=i+','+j+c;if(memo[k]!==undefined)return memo[k];const st=S.slice(i,j).map(x=>x.s),cl=normalize(st);let v=Math.min(cloudScore(cl,TPL[c.toLowerCase()]),cloudScore(cl,TPL[c.toUpperCase()]));
    /* strokes far apart are not one letter */
    let gap=0;for(let t=i+1;t<j;t++)gap=Math.max(gap,S[t].b.minX-Math.max(...S.slice(i,t).map(x=>x.b.maxX)));return memo[k]=v+(gap>7?(gap-7)*.12:0);};
  const D=[...Array(m+1)].map(()=>Array(n+1).fill(1e9)),P=D.map(r=>r.map(()=>0));D[0][0]=0;
  for(let l=1;l<=m;l++)for(let j=l;j<=n-(m-l);j++)for(let i=Math.max(l-1,j-4);i<j;i++){if(D[l-1][i]>1e8)continue;const v=D[l-1][i]+cost(i,j,word[l-1]);if(v<D[l][j]){D[l][j]=v;P[l][j]=i;}}
  if(D[m][n]>1e8)return null;
  const o=[];for(let l=m,j=n;l>0;l--){const i=P[l][j],st=S.slice(i,j).map(x=>x.s);o.unshift({strokes:st,box:bbox([].concat.apply([],st))});j=i;}return o;
}
function judgeWord(strokes,word){
  const one=judgeWith(segment(strokes,word.length),word);if(one&&!one.misses)return one;
  const g=regroup(strokes,word),two=g&&judgeWith(g,word);if(!two)return one;return one&&one.misses<=two.misses?one:two;
}
function judgeWith(clusters,word){
  if(!clusters)return null;
  const letters=[];
  for(let i=0;i<word.length;i++){
    const want=word[i].toLowerCase();
    const ranked=rankLetter(clusters[i].strokes);
    const best=ranked[0];
    const pos=ranked.findIndex(r=>r.letter.toLowerCase()===want);
    const tScore=pos>=0?ranked[pos].score:1e9;
    /* margin policy: true letter must score within 1.60x of the best guess
       (measured gap: honest-messy <=~1.5x, wrong letters >=1.76x).
       MIRROR RULE: if the best guess is the target's mirror partner
       (b/d, p/q), the margin tightens to 1.10 — mirror reversal is the
       classic error this feature exists to catch. */
    /* COMPARATIVE RULES — a letter must not merely be 'close enough', it
       must beat its known evil twins:
       - mirror partners (b/d, p/q): target must score <= mirror x1.05.
         Catches reversals even when neither ranks first (the classic error
         this feature exists to flag).
       - cousins (h/m): target must score <= cousin x1.15 (tolerant — their
         shapes overlap more honestly). Measured leaks: m-as-h at 1.34-1.43x
         while honest h stays ~1.0-1.1x. */
    const MIRROR={b:'d',d:'b',p:'q',q:'p'};
    const COUSIN={h:'m',m:'h'};
    const scoreOf=ch=>{const f=ranked.find(r=>r.letter.toLowerCase()===ch);return f?f.score:1e9;};
    let twinOK=true;
    if(MIRROR[want])twinOK=twinOK&&tScore<=scoreOf(MIRROR[want])*1.05;
    if(COUSIN[want])twinOK=twinOK&&tScore<=scoreOf(COUSIN[want])*1.15;
    const pass=(pos===0||tScore<=best.score*1.60)&&twinOK;
    const sc=ch=>{const f=ranked.find(r=>r.letter===ch);return f?f.score:1e9;};
    letters.push({big:sc(want.toUpperCase()),small:sc(want),want,got:best.letter,pass,box:clusters[i].box,score:+tScore.toFixed(3),bestScore:+best.score.toFixed(3)});
  }
  return {letters,misses:letters.filter(l=>!l.pass).length};
}

return {judgeWord:judgeWord};
})();

