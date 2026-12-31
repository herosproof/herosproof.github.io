/* Beat Challenge: the word sets. [id, name, Japanese, picture, words]; a word is [English, Japanese, picture, Lumi's voice clip] */
(function(){'use strict';
window.DATA=[
["numbers","Numbers","すうじ","u:numbers",[
  ["one","いち","one","word_one"],
  ["two","に","two","word_two"],
  ["three","さん","three","word_three"],
  ["four","よん","four","word_four"],
  ["five","ご","five","word_five"],
  ["six","ろく","six","word_six"],
  ["seven","なな","seven","word_seven"],
  ["eight","はち","eight","word_eight"],
  ["nine","きゅう","nine","word_nine"],
  ["ten","じゅう","ten","word_ten"]]],
["colors","Colors","いろ","u:palette",[
  ["red","あか","red","word_red"],
  ["blue","あお","blue","word_blue"],
  ["green","みどり","green","word_green"],
  ["yellow","きいろ","yellow","word_yellow"],
  ["purple","むらさき","purple","word_purple"],
  ["orange","オレンジ","orange_color","word_orange"],
  ["pink","ピンク","pink","word_pink"],
  ["brown","ちゃいろ","brown","word_brown"],
  ["black","くろ","black","word_black"],
  ["white","しろ","white","word_white"]]],
["weather","Weather","てんき","u:weather",[
  ["sunny","はれ","sunny","word_sunny"],
  ["rainy","あめ","rainy","word_rainy"],
  ["cloudy","くもり","cloudy","word_cloudy"],
  ["snowy","ゆき","snowy","word_snowy"],
  ["windy","かぜ","windy","word_windy"],
  ["stormy","あらし","stormy","word_stormy"],
  ["hot","あつい","hot","word_hot"],
  ["cold","さむい","cold","word_cold"]]],
["directions","Directions","ほうこう","u:compass",[
  ["up","うえ","up","word_up"],
  ["down","した","down","word_down"],
  ["left","ひだり","left","word_left"],
  ["right","みぎ","right","word_right"],
  ["stop","とまれ","stop","word_stop"],
  ["go","すすめ","go","word_go"],
  ["turn","まがる","turn","word_turn"],
  ["straight","まっすぐ","straight","word_straight"]]],
["animals","Animals","どうぶつ","u:paw",[
  ["cat","ねこ","cat","word_cat"],
  ["dog","いぬ","dog","word_dog"],
  ["bird","とり","bird","word_bird"],
  ["fish","さかな","fish","word_fish"],
  ["rabbit","うさぎ","rabbit","word_rabbit"],
  ["bear","くま","bear","word_bear"],
  ["lion","ライオン","lion","word_lion"],
  ["frog","かえる","frog","word_frog"],
  ["horse","うま","horse","word_horse"],
  ["pig","ぶた","pig","word_pig"],
  ["monkey","さる","monkey","word_monkey"],
  ["elephant","ぞう","elephant","word_elephant"]]],
["sports","Sports","スポーツ","u:sports",[
  ["basketball","バスケットボール","basketball","word_basketball"],
  ["tennis","テニス","tennis","word_tennis"],
  ["soccer","サッカー","soccer","word_soccer"],
  ["baseball","やきゅう","baseball","word_baseball"],
  ["swimming","すいえい","swimming","word_swimming"],
  ["skiing","スキー","skiing","word_skiing"],
  ["volleyball","バレーボール","volleyball","word_volleyball"],
  ["rugby","ラグビー","rugby","word_rugby"]]],
["food","Food","たべもの","u:food",[
  ["hamburger","ハンバーガー","hamburger","word_hamburger"],
  ["pizza","ピザ","pizza","word_pizza"],
  ["donut","ドーナツ","donut","word_donut"],
  ["cookie","クッキー","cookie","word_cookie"],
  ["sandwich","サンドイッチ","sandwich","word_sandwich"],
  ["hot dog","ホットドッグ","hotdog","word_hot_dog"],
  ["ice cream","アイスクリーム","icecream","word_ice_cream"],
  ["pie","パイ","pie","word_pie"],
  ["steak","ステーキ","steak","word_steak"],
  ["sushi","すし","sushi","word_sushi"]]],
["feelings","Feelings","きもち","happy",[
  ["happy","うれしい","happy","word_happy"],
  ["sad","かなしい","sad","word_sad"],
  ["angry","おこっている","angry","word_angry"],
  ["tired","つかれた","tired","word_tired"],
  ["hungry","おなかが すいた","hungry","word_hungry"],
  ["sleepy","ねむい","sleepy","word_sleepy"],
  ["scared","こわい","scared","word_scared"],
  ["nervous","どきどき","nervous","word_nervous"]]],
["fruit","Fruit","くだもの","strawberry",[
  ["apple","りんご","apple","word_apple"],
  ["banana","バナナ","banana","word_banana"],
  ["grapes","ぶどう","grape","word_grapes"],
  ["strawberry","いちご","strawberry","word_strawberry"],
  ["lemon","レモン","lemon","word_lemon"],
  ["peach","もも","peach","word_peach"],
  ["melon","メロン","melon","word_melon"],
  ["pineapple","パイナップル","pineapple","word_pineapple"]]],
["school","School Things","がっこうの もの","pencil",[
  ["book","ほん","book","word_book"],
  ["pencil","えんぴつ","pencil","word_pencil"],
  ["bag","かばん","bag","word_bag"],
  ["ruler","じょうぎ","ruler","word_ruler"],
  ["notebook","ノート","notebook","word_notebook"],
  ["desk","つくえ","desk","word_desk"],
  ["chair","いす","chair","word_chair"],
  ["pen","ペン","pen","word_pen"]]]
];
/* pictures, and Lumi's recorded voice (the device voice helps out when a clip is missing). cb runs when she has finished */
let cur=null,song=null;
window.PV={song:()=>song=song||fetch('beat_challenge.mp3').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))).catch(()=>'beat_challenge.mp3'),ui:n=>'/sneak-peek/icons/ui/'+n+'.webp',word:n=>'/sneak-peek/icons/words/'+n+'.webp',stop(){if(cur){cur.onended=cur.onerror=null;cur.pause();cur=null;}try{speechSynthesis.cancel();}catch(e){}},
  say(s,t,cb){PV.stop();let done=false,tts=false;const a=cur=new Audio('/story-mode/voice/lumi/'+s+'.mp3'),fin=()=>{if(done||cur!==a)return;done=true;cb&&cb();};
    const back=()=>{if(tts||cur!==a)return;tts=true;try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.88;u.onend=fin;speechSynthesis.speak(u);}catch(e){fin();}};
    a.onended=fin;a.onerror=back;setTimeout(fin,2500+120*t.length);const p=a.play();if(p)p.catch(e=>{if(e.name!=='AbortError')back();});}};
HP.starfield();addEventListener('load',()=>window.HPArt?HPArt.ready(()=>PV.song()):PV.song());
})();
