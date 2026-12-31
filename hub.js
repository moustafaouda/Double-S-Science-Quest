/* ---------- Science Quest hub: worlds map ---------- */
const WORLDS1=[
 {id:8,url:'soil/',em:'🏺',ch:'Chapter 8',title:'Soil, Water, and Life',ar:'التُّرْبَةُ وَالْمَاءُ وَالْحَيَاةُ فِي مِصْرَ',color:'#92400e',ready:true},
 {id:7,url:'rubber/',em:'🪀',ch:'Chapter 7',title:'Rubber Band-Powered Cars',ar:'السَّيَّارَاتُ الَّتِي تَعْمَلُ بِالْأَشْرِطَةِ الْمَطَّاطِيَّةِ',color:'#ea580c',ready:true},
 {id:6,url:'wind/',em:'🌬️',ch:'Chapter 6',title:'Wind-Powered Cars',ar:'السَّيَّارَاتُ الَّتِي تَعْمَلُ بِالرِّيَاحِ',color:'#0891b2',ready:true},
 {id:5,url:'sound/',em:'🔊',ch:'Chapter 5',title:'Properties of Sound',ar:'خَصَائِصُ الصَّوْتِ',color:'#8c5cff',ready:true},
 {id:4,url:'light/',em:'☀️',ch:'Chapter 4',title:'Properties of Light',ar:'خَصَائِصُ الضَّوْءِ',color:'#ff9f1c',ready:true},
 {id:3,url:'plants/',em:'🌱',ch:'Chapter 3',title:'How Plants Grow',ar:'كَيْفَ يَنْمُو النَّبَاتُ',color:'#22b46e',ready:true},
 {id:2,url:'insects/',em:'🦋',ch:'Chapter 2',title:'How Insects Grow',ar:'كَيْفَ تَنْمُو الْحَشَرَاتُ',color:'#1aa3a3',ready:true},
 {id:1,url:'',em:'📘',ch:'Chapter 1',title:'Coming soon',ar:'الْفَصْلُ الْأَوَّلُ: قَرِيبًا',color:'#64748b',ready:false}];
const WORLDS2=[
 {id:12,url:'',em:'🔌',ch:'Chapter 12',title:'Electric Current and Motors',ar:'التَّيَّارُ الْكَهْرَبِيُّ وَالْمُحَرِّكَاتُ',color:'#ca8a04',ready:false,soon:'Ready when the new book comes out'},
 {id:11,url:'',em:'💡',ch:'Chapter 11',title:'Electric Circuits',ar:'الدَّوَائِرُ الْكَهْرَبِيَّةُ',color:'#2563eb',ready:false,soon:'Ready when the new book comes out'},
 {id:10,url:'',em:'📗',ch:'Chapter 10',title:'Coming soon',ar:'الْفَصْلُ الْعَاشِرُ: قَرِيبًا',color:'#64748b',ready:false},
 {id:9,url:'',em:'📗',ch:'Chapter 9',title:'Coming soon',ar:'الْفَصْلُ التَّاسِعُ: قَرِيبًا',color:'#64748b',ready:false}];
let TERM=null;try{TERM=sessionStorage.getItem('sciTerm')}catch(e){}
let WORLDS=TERM==='2'?WORLDS2:WORLDS1;
function setTerm(t){TERM=t;WORLDS=t==='2'?WORLDS2:WORLDS1;try{if(t)sessionStorage.setItem('sciTerm',t);else sessionStorage.removeItem('sciTerm')}catch(e){};go('map');if(t)speak(t==='2'?'Let us go to Term 2!':'Let us go to Term 1!')}
const termStars=L=>L.filter(w=>w.ready).reduce((a,w)=>a+worldStars(w.id),0);
function termScreen(){const card=(t,em,title,ar,sub,col,L)=>`<button class="world" style="background:${col};border:0;cursor:pointer;width:100%;text-align:left;font-family:inherit" onclick="hush();SFX.click();setTerm('${t}')"><div class="em bounce">${em}</div><div><div style="font-size:18px;opacity:.9">${sub}</div><h2 style="color:#fff">${title}</h2><span dir="rtl" style="color:#fff;display:block;font-weight:600">${ar}</span><div style="margin-top:6px;font-weight:800">⭐ ${termStars(L)} stars</div></div></button>`;
 return sayMe(`Hi ${NM()}! Which term do you want to study? ${AR('أَيَّ فَصْلٍ دِرَاسِيٍّ تُرِيدُ أَنْ تَدْرُسَ؟')}`,'wave')
 +`<div class="worlds">${card('1','📘','Term 1','الْفَصْلُ الدِّرَاسِيُّ الْأَوَّلُ','Chapters 1 to 8','#1d4ed8',WORLDS1)}${card('2','📗','Term 2','الْفَصْلُ الدِّرَاسِيُّ الثَّانِي','Chapters 9 to 12','#16a34a',WORLDS2)}</div>`}
function worldBadges(id){const p=wprog(id),g=((P().grand||{})[id])||{};const won=Object.keys(g).length;return `${p.boss?'🏆':''}${won>=5?'👑':''}`}
function mapScreen(){if(!TERM)return termScreen();const last=WORLDS.find(w=>w.id===S.lastWorld&&w.ready);
 return sayMe(`Hi ${NM()}! Pick a world to explore. ${AR('اخْتَرْ عَالَمًا لِتَسْتَكْشِفَهُ!')}`,'wave')
 +(last?`<div class="center" style="margin:-4px 0 16px"><a class="btn big y" href="${last.url}" style="text-decoration:none;display:inline-block" onclick="hush();SFX.click()">▶ Continue: ${last.em} ${last.title}</a></div>`:'')
 +`<div class="center" style="margin:-4px 0 14px"><button class="btn sm w" onclick="hush();SFX.click();setTerm(null)">🔄 ${TERM==='2'?'Term 2':'Term 1'}: change term ${AR(TERM==='2'?'الْفَصْلُ الدِّرَاسِيُّ الثَّانِي: غَيِّرِ الْفَصْلَ':'الْفَصْلُ الدِّرَاسِيُّ الْأَوَّلُ: غَيِّرِ الْفَصْلَ')}</button></div>`
 +`<div class="card" style="margin-bottom:16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap"><div style="font-size:54px">🏅</div><div style="flex:1"><h2>Your trophy shelf</h2>${AR('رَفُّ جَوَائِزِكَ')}</div><div class="center"><div class="pts" style="color:#f5a500">⭐ ${allStars()}</div><div style="font-weight:800">stars in all worlds</div></div></div>`
 +`<div class="worlds">${WORLDS.map(w=>{const body=`<div class="em ${w.ready?'bounce':''}">${w.em}</div><div><div style="font-size:18px;opacity:.9">${w.ch}</div><h2 style="color:#fff">${w.title}</h2><span class="${w.ready?'ar':''}" dir="rtl" style="color:#fff;display:block;font-weight:600">${w.ar}</span><div style="margin-top:6px;font-weight:800">${w.ready?'⭐ '+worldStars(w.id)+' stars '+worldBadges(w.id):(w.soon?'🔒 '+w.soon:'🔒 Coming soon')}</div></div>`;
   return w.ready?`<a class="world" href="${w.url}" style="background:${w.color};text-decoration:none" onclick="hush();SFX.click()">${body}</a>`:`<div class="world lock" style="background:${w.color}">${body}</div>`}).join('')}</div>`}
