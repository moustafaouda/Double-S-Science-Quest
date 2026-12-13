/* labs for this world. Part 1: the shared lab kit (same in wind, rubber and soil). */
/* ---------- lab kit (shared by chapters 6, 7 and 8) ----------
   voices: every line waits for the line before it to end, so nothing is cut off
   motion: moving parts are drawn frame by frame from JS */
const wait=ms=>new Promise(r=>later(r,ms));
const talking=()=>VB>0||!!(curA&&!curA.paused&&!curA.ended)||!!(window.speechSynthesis&&speechSynthesis.speaking);
const afterTalk=(max=30000)=>{const tk=actTok,t0=performance.now();return new Promise(r=>{const go=()=>{if(tk!==actTok)return;if(talking()&&performance.now()-t0<max&&!(DEV.on&&DEV.fast))return setTimeout(go,120);r()};go()})};
/* say a line after the current one ends; resolves when this line ends */
const talk=(t,o={})=>afterTalk().then(()=>speakP(t,o));
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v)),lerpN=(a,b,k)=>a+(b-a)*k;
function askBtns(box,q,qar,opts,cb){let first=true;$(box).innerHTML=`<div class="card pop" style="box-shadow:none;border:3px solid #fcd34d;background:#fffbeb"><b style="font-size:24px">${q}</b>${AR(qar)}<div class="row" style="justify-content:flex-start;margin-top:8px"><button class="btn sm w" id="${box}en">🔊 English</button><button class="btn sm w" id="${box}ar">🔊 عربي</button></div><div>${shuffle(opts.map((o,k)=>({o,k}))).map(x=>`<button class="btn opt" data-k="${x.k}">${x.o[0]}${x.o[1]?`<span class="ar" style="font-size:18px">${x.o[1]}</span>`:''}</button>`).join('')}</div></div>`;
 const qs=q.replace(/<[^>]+>/g,'');talk(qs);$(box+'en').onclick=()=>speak(qs);$(box+'ar').onclick=()=>sayAr(qar);
 window.__ask=()=>{const b=document.querySelector(`#${box} .opt[data-k="0"]`);if(b)b.click()};
 document.querySelectorAll(`#${box} .opt`).forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(k===0){b.classList.add('right');SFX.good();document.querySelectorAll(`#${box} .opt`).forEach(x=>x.disabled=true);cb(first)}else{first=false;b.classList.add('wrong','shake');b.disabled=true;SFX.bad();speak('Hmm, not that one. Try again!')}})}
/* a fact: shown at once, spoken after the line before it; resolves when it has been said */
function factLine(box,en,ar){$(box).innerHTML=`<div class="say pop" style="margin-top:8px">${me('cheer')}<div class="bubble">✅ ${en}${AR(ar)}</div></div>`;return talk(en)}
/* a mission: shown at once, spoken after the line before it; resolves when it has been said */
function misBox(id,i,n,t,ar){$(id).innerHTML=`<b>Mission ${i+1} of ${n}:</b> ${t} ${AR(ar)}`;return afterTalk().then(()=>sayMission(i,t))}
const starsBy=m=>m<=1?3:m<=3?2:1;
const endLab=(id,miss,en,ar)=>afterTalk().then(()=>wait(500)).then(()=>finish(id,starsBy(miss),en,ar));
const ring=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#facc15" stroke-width="6" stroke-dasharray="10 6" pointer-events="none"><animate attributeName="r" values="${r};${r+8};${r}" dur="1s" repeatCount="indefinite"/></circle>`;
/* one animation loop for a lab: fn(dt seconds, now) runs every frame (paused during move breaks) */
function frames(fn){const tk=actTok;let last=performance.now(),on=true;const f=n=>{if(!on||tk!==actTok||!document.getElementById('lsv'))return;if(n-last<24){requestAnimationFrame(f);return}const dt=Math.min(.05,Math.max(0,(n-last)/1000));last=n;if(!onBreak&&fn(dt,n)===false){on=false;return}requestAnimationFrame(f)};requestAnimationFrame(f);return()=>{on=false}}
/* pointer helper: h.down(p) -> true starts a drag (then h.move, h.up); otherwise h.tap(p) */
function dragSvg(sv,h){let on=false;window.__drag=h;
 sv.addEventListener('pointerdown',e=>{const p=svgPt(sv,e);if(h.down&&h.down(p,e)){on=true;try{sv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}else if(h.tap)h.tap(p,e)});
 sv.addEventListener('pointermove',e=>{if(on&&h.move)h.move(svgPt(sv,e))});
 const up=e=>{if(on){on=false;if(h.up)h.up(svgPt(sv,e))}};sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up)}
function labShell(id,W,H,extra=''){$('act').innerHTML=head(id)+`<div class="card" style="padding:14px"><div id="mis" class="mission"></div><div id="sv"><svg viewBox="0 0 ${W} ${H}" id="lsv" style="display:block;width:100%;border-radius:14px;touch-action:none;user-select:none">${DEFS}${WDEFS}${KDEFS}<g id="lbg"></g><g id="llay"></g></svg></div>${extra}<div id="fb"></div></div>`;return $('lsv')}
const KDEFS=`<defs>
<linearGradient id="kWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e6"/><stop offset="1" stop-color="#fde7c4"/></linearGradient>
<linearGradient id="kBoard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#a86b36"/></linearGradient>
<linearGradient id="kTable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9783e"/><stop offset="1" stop-color="#8a5226"/></linearGradient>
<linearGradient id="kSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset=".5" stop-color="#cbd5e1"/><stop offset="1" stop-color="#64748b"/></linearGradient>
<linearGradient id="kGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0f2fe" stop-opacity=".55"/><stop offset=".25" stop-color="#ffffff" stop-opacity=".8"/><stop offset=".6" stop-color="#bae6fd" stop-opacity=".35"/><stop offset="1" stop-color="#7dd3fc" stop-opacity=".55"/></linearGradient>
<linearGradient id="kWaterT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc" stop-opacity=".85"/><stop offset="1" stop-color="#0284c7" stop-opacity=".9"/></linearGradient>
<linearGradient id="kTape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef08a"/><stop offset="1" stop-color="#facc15"/></linearGradient>
<radialGradient id="kShadow"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="kRed" cx=".35" cy=".3"><stop offset="0" stop-color="#fca5a5"/><stop offset="1" stop-color="#b91c1c"/></radialGradient>
<radialGradient id="kRubber" cx=".35" cy=".35"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#111827"/></radialGradient>
</defs>`;
const shadowE=(x,y,rx,ry=rx*.22)=>`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#kShadow)"/>`;
/* a wheel that really turns: a = angle in degrees */
const wheelG=(cx,cy,r,a,rim='#ef4444')=>`<g transform="translate(${r1(cx)},${r1(cy)}) rotate(${r1(a)})"><circle r="${r}" fill="url(#kRubber)"/><circle r="${r*.62}" fill="${rim}" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>${[0,72,144,216,288].map(k=>`<rect x="-1.6" y="${-r*.6}" width="3.2" height="${r*.6}" fill="#fff" opacity=".75" transform="rotate(${k})"/>`).join('')}<circle r="${r*.18}" fill="#fde68a" stroke="#92400e"/></g>`;
/* a classroom: wall, window with sky, shelf, floor boards; floor starts at fy */
function labRoom(W,H,fy){let a=`<rect width="${W}" height="${fy}" fill="url(#kWall)"/><rect y="${fy-14}" width="${W}" height="14" fill="#e7c9a0"/>`;
 a+=`<g><rect x="${W*.62}" y="22" width="190" height="120" rx="6" fill="#8b5a2b"/><rect x="${W*.62+8}" y="30" width="174" height="104" fill="#7dd3fc"/>${cloudG(W*.62+60,62,.35)}${cloudG(W*.62+140,84,.28)}<rect x="${W*.62+93}" y="30" width="5" height="104" fill="#8b5a2b"/><rect x="${W*.62+8}" y="80" width="174" height="5" fill="#8b5a2b"/><path d="M${W*.62-6} 16 Q${W*.62+20} 80 ${W*.62-2} 150 L${W*.62+26} 150 Q${W*.62+10} 80 ${W*.62+22} 16Z" fill="#f9a8d4"/><path d="M${W*.62+212} 16 Q${W*.62+186} 80 ${W*.62+208} 150 L${W*.62+180} 150 Q${W*.62+196} 80 ${W*.62+184} 16Z" fill="#f9a8d4"/></g>`;
 a+=`<g><rect x="40" y="70" width="170" height="8" rx="3" fill="#a16207"/>${[[52,'#60a5fa',38],[70,'#f87171',44],[88,'#34d399',34],[106,'#fbbf24',40]].map(b=>`<rect x="${b[0]}" y="${70-b[2]}" width="16" height="${b[2]}" rx="2" fill="${b[1]}" stroke="#00000022"/>`).join('')}<path d="M150 70 L150 44 Q150 36 158 36 L172 36 Q180 36 180 44 L180 70Z" fill="#bae6fd" stroke="#0284c7" stroke-opacity=".4"/><circle cx="196" cy="58" r="12" fill="#4ade80" stroke="#166534" stroke-opacity=".4"/><rect x="190" y="60" width="12" height="10" fill="#c2410c"/></g>`;
 a+=`<rect y="${fy}" width="${W}" height="${H-fy}" fill="url(#kBoard)"/>${Array.from({length:9},(_,i)=>`<line x1="${(i+1)*W/9}" y1="${fy}" x2="${(i+1)*W/9+(i-4)*22}" y2="${H}" stroke="#7c4a1e" stroke-opacity=".25" stroke-width="2"/>`).join('')}<line x1="0" y1="${fy}" x2="${W}" y2="${fy}" stroke="#7c4a1e" stroke-width="3"/>`;return a}
/* a measuring tape on the floor: 0 at x0, pxcm pixels per cm */
function tapeTrack(x0,y,maxcm,pxcm,every=10){let a=`<rect x="${x0-6}" y="${y}" width="${maxcm*pxcm+12}" height="22" rx="4" fill="url(#kTape)" stroke="#a16207" stroke-width="1.5"/>`;
 for(let c=0;c<=maxcm;c+=every/2){const x=x0+c*pxcm,big=c%every===0;a+=`<line x1="${r1(x)}" y1="${y}" x2="${r1(x)}" y2="${y+(big?12:7)}" stroke="#713f12" stroke-width="${big?2:1.2}"/>`;if(big&&c%(every*2)===0)a+=`<text x="${r1(x)}" y="${y+20}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#713f12">${c}</text>`}
 return a+`<text x="${x0+maxcm*pxcm+16}" y="${y+16}" font-size="12" font-weight="900" fill="#713f12">cm</text>`}
/* a stopwatch: t seconds; run shows a moving hand */
function stopwatchG(x,y,r,t,run){const a=(t%60)*6;return `<g transform="translate(${x},${y})">${shadowE(4,r+8,r*.9)}<rect x="-7" y="${-r-18}" width="14" height="12" rx="3" fill="#475569"/><rect x="-11" y="${-r-24}" width="22" height="9" rx="4" fill="${run?'#22c55e':'#ef4444'}" stroke="#14532d" stroke-opacity=".4"/><circle r="${r+6}" fill="url(#kSteel)" stroke="#334155" stroke-width="2"/><circle r="${r}" fill="#fff"/>${Array.from({length:12},(_,i)=>`<line x1="0" y1="${-r+3}" x2="0" y2="${-r+(i%3?8:13)}" stroke="#334155" stroke-width="${i%3?1.5:3}" transform="rotate(${i*30})"/>`).join('')}<line x1="0" y1="6" x2="0" y2="${-r+10}" stroke="#dc2626" stroke-width="3" stroke-linecap="round" transform="rotate(${r1(a)})"/><circle r="4" fill="#dc2626"/><rect x="${-r*.62}" y="${r*.3}" width="${r*1.24}" height="${r*.42}" rx="4" fill="#0f172a"/><text y="${r*.62}" text-anchor="middle" font-size="${r*.34}" font-weight="900" fill="#4ade80">${t.toFixed(1)} s</text></g>`}
/* a person seen from the side, facing right (flip = facing left). o: skin, shirt, pants, hair, cloth (head cloth), kilt, lean (deg), arm (deg from down), step (-1..1), face 'happy'|'strain'|'oh' */
function personG(x,y,s,o={}){const sk=o.skin||'#c68642',sh=o.shirt||'#3b82f6',pa=o.pants||'#1e3a8a',hr=o.hair||'#2b1d12',lean=o.lean||0,arm=o.arm==null?10:o.arm,st=o.step||0,face=o.face||'happy',dk=shade(sk,-16);
 const LG=o.legs||[-st*24,st*24];const leg=(a,c)=>`<g transform="rotate(${r1(a)} 0 -60)"><path d="M0 -60 L0 -6" stroke="${c}" stroke-width="15" stroke-linecap="round"/><ellipse cx="7" cy="-3" rx="12" ry="6" fill="#3f2a1a"/></g>`;
 const legsC=o.kilt?sk:pa;
 let body=leg(LG[0],o.kilt?dk:shade(pa,-12))+leg(LG[1],legsC);
 const torso=o.kilt?`<rect x="-14" y="-112" width="28" height="56" rx="13" fill="${sk}"/><path d="M-16 -66 L16 -66 L22 -30 Q0 -24 -22 -30Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/><path d="M-16 -66 L16 -66" stroke="#e2e8f0" stroke-width="5"/><path d="M-4 -62 L-8 -32 M4 -62 L8 -32" stroke="#e2e8f0" stroke-width="1.5"/>`:`<rect x="-15" y="-114" width="30" height="58" rx="13" fill="${sh}"/><path d="M-15 -66 L15 -66" stroke="${shade(sh,-25)}" stroke-width="4"/>`;
 const armG=(a,back)=>`<g transform="rotate(${r1(-a)} 0 -104)"><path d="M0 -104 L0 -60" stroke="${back?dk:(o.kilt?sk:sh)}" stroke-width="11" stroke-linecap="round"/><circle cx="0" cy="-58" r="7" fill="${back?dk:sk}"/></g>`;
 const eyes=face==='strain'?`<path d="M6 -138 l7 3 M6 -132 l7 -2" stroke="#1f2937" stroke-width="2.5" stroke-linecap="round"/>`:`<ellipse cx="9" cy="-136" rx="2.8" ry="3.6" fill="#1f2937"/><circle cx="10" cy="-137.5" r="1" fill="#fff"/>`;
 const mouth=face==='strain'?`<rect x="5" y="-125" width="11" height="5" rx="2" fill="#fff" stroke="#7f1d1d" stroke-width="1.5"/>`:face==='oh'?`<ellipse cx="11" cy="-123" rx="3.5" ry="4.5" fill="#7f1d1d"/>`:`<path d="M5 -126 Q11 -120 16 -126" stroke="#7f1d1d" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
 const head=`<g><rect x="-6" y="-120" width="12" height="10" fill="${dk}"/><ellipse cx="2" cy="-132" rx="17" ry="19" fill="${sk}"/><ellipse cx="17" cy="-130" rx="4" ry="5" fill="${sk}"/>${o.cloth?`<path d="M-17 -134 Q-16 -156 2 -156 Q19 -156 19 -140 L-4 -138 L-20 -112 L-24 -118Z" fill="${o.cloth}" stroke="#cbd5e1"/>`:o.hijab?`<path d="M-19 -128 Q-20 -156 2 -156 Q21 -156 20 -138 L16 -138 Q12 -150 0 -148 Q-8 -146 -8 -128 L-6 -108 L-22 -110Z" fill="${hr}"/>`:`<path d="M-17 -132 Q-18 -155 2 -155 Q20 -155 19 -140 Q8 -148 -4 -144 Q-8 -132 -17 -128Z" fill="${hr}"/>`}${eyes}<path d="M5 -143 l9 -1" stroke="${o.cloth?'#3f2a1a':hr}" stroke-width="2.5" stroke-linecap="round"/>${mouth}<circle cx="4" cy="-127" r="3.5" fill="#f87171" opacity=".35"/></g>`;
 return `<g transform="translate(${r1(x)},${r1(y)}) scale(${o.flip?-s:s},${s})">${shadowE(0,0,26)}${armG(arm+14,1)}${body}<g transform="rotate(${r1(lean)} 0 -60)">${torso}${head}${armG(arm,0)}</g></g>`}
/* the player as a full-body figure, in the player's own colours */
function kidFigure(x,y,s,o={}){const a=(P()&&P().avatar)||{};const d={pants:'#334155',hijab:a.hair==='hijab'};if(a.skin)d.skin=a.skin;if(a.shirt)d.shirt=a.shirt;if(a.hairColor)d.hair=a.hairColor;return personG(x,y,s,Object.assign(d,o))}
/* the end of the measuring tape that the kid drags, and the results table */
const markerG=(x,y,c='#facc15')=>`<g transform="translate(${r1(x)},${y})"><path d="M0 -26 L0 6" stroke="#a16207" stroke-width="3"/><path d="M-13 -48 L13 -48 L13 -30 L0 -22 L-13 -30Z" fill="${c}" stroke="#a16207" stroke-width="2.5"/><path d="M-5 -40 L5 -40" stroke="#a16207" stroke-width="2.5"/></g>`;
const resTable=(rows,res,unit='cm')=>`<table class="rtab"><tr><th></th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th></tr>${rows.map((r,i)=>`<tr><th>${r[0]}${AR(r[1])}</th>${[0,1,2].map(t=>`<td>${res[i][t]!=null?res[i][t]+' '+unit:''}</td>`).join('')}</tr>`).join('')}</table>`;

/* ---------- shared pieces for the rubber labs, seen from above: a table top, a toy car with a hook, two nails that hold the band ---------- */
/* table top with long planks; light comes from the top left */
function tableTop(W,H){let a=`<defs><linearGradient id="rTab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d7ac"/><stop offset="1" stop-color="#d9a86e"/></linearGradient><radialGradient id="rLite" cx=".2" cy=".1" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#rTab)"/>`;
 for(let i=1;i<9;i++){const y=r1(i*H/9);a+=`<path d="M0 ${y} L${W} ${y}" stroke="#8a5226" stroke-opacity=".22" stroke-width="2"/>`;for(let k=0;k<3;k++){const x=(i*173+k*251)%W;a+=`<path d="M${x} ${r1(y-H/18+4)} q40 -4 90 0" stroke="#8a5226" stroke-opacity=".1" stroke-width="1.5" fill="none"/>`}}
 return a+`<rect width="${W}" height="${H}" fill="url(#rLite)"/>`}
/* toy car from above, facing right: x = back bumper, y = middle line; wa = wheel turn (moves the tread lines); the hook sticks out at the back */
function carTop(x,y,s,wa,col='#38bdf8',dk='#0369a1'){const tr=((wa*.25)%8+8)%8;const wh=(cx,cy)=>`<g><rect x="${cx-14}" y="${cy-7}" width="28" height="14" rx="4" fill="#1f2937"/>${[0,8,16,24].map(k=>{const xx=cx-14+((k+tr)%28);return `<line x1="${r1(xx)}" y1="${cy-6}" x2="${r1(xx)}" y2="${cy+6}" stroke="#4b5563" stroke-width="2.5"/>`}).join('')}</g>`;
 return `<g transform="translate(${r1(x)},${r1(y)}) scale(${s})"><rect x="4" y="-36" width="140" height="78" rx="20" fill="#000" opacity=".16"/>${wh(30,-36)}${wh(30,36)}${wh(110,-36)}${wh(110,36)}
 <path d="M-12 0 Q-12 -8 -4 -8 L4 -8 M-12 0 Q-12 8 -4 8 L4 8" stroke="#475569" stroke-width="4" fill="none" stroke-linecap="round"/>
 <rect x="0" y="-34" width="140" height="68" rx="20" fill="${col}" stroke="${dk}" stroke-width="3"/><path d="M8 -26 L132 -26" stroke="#fff" stroke-opacity=".35" stroke-width="4"/>
 <path d="M92 -27 L110 -22 L110 22 L92 27Z" fill="#bae6fd" stroke="${dk}" stroke-width="2"/><path d="M20 -24 L32 -27 L32 27 L20 24Z" fill="#bae6fd" stroke="${dk}" stroke-width="2"/><rect x="36" y="-27" width="52" height="54" rx="8" fill="${shade(col,14)}" stroke="${dk}" stroke-width="1.5"/>
 <rect x="132" y="-28" width="8" height="12" rx="3" fill="#fde047"/><rect x="132" y="16" width="8" height="12" rx="3" fill="#fde047"/><rect x="0" y="-28" width="6" height="11" rx="2" fill="#ef4444"/><rect x="0" y="17" width="6" height="11" rx="2" fill="#ef4444"/></g>`}
const CARL=140,HOOK=12;
/* a nail hammered into a small wooden block */
const nailG=(x,y)=>`<g transform="translate(${r1(x)},${r1(y)})"><rect x="-13" y="-13" width="30" height="30" rx="5" fill="#000" opacity=".18"/><rect x="-15" y="-15" width="30" height="30" rx="5" fill="url(#gWood)" stroke="#5a361e" stroke-width="2"/><circle r="7" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><circle cx="-2" cy="-2" r="2.5" fill="#fff" opacity=".8"/></g>`;
const BCOL=['#f59e0b','#ef4444','#8b5cf6'];
/* one rubber band from nail a, through point m (the hook), to nail b; st = stretch in cm, a stretched band looks thinner and paler */
const bandTop=(a,m,b,st,i=0)=>{const w=r1(Math.max(2.4,7-st*.4)),c=BCOL[i%3],o=i*6-(i?3:0),d=`M${r1(a[0]+o)} ${r1(a[1])} L${r1(m[0]+o)} ${r1(m[1])} L${r1(b[0]+o)} ${r1(b[1])}`;
 return `<path d="${d}" stroke="#000" stroke-opacity=".15" stroke-width="${w}" fill="none" transform="translate(3,4)"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="#fff" stroke-opacity="${r1(.2+st*.03)}" stroke-width="1.3" fill="none"/>`};
/* small yellow ruler that reads the stretch: 0 at x0, numbers grow to the left */
function pullRuler(x0,y,maxcm,px,target){let a=`<rect x="${x0-maxcm*px-8}" y="${y}" width="${maxcm*px+16}" height="24" rx="3" fill="#fef9c3" stroke="#a16207" stroke-width="1.5"/>`;
 for(let i=0;i<=maxcm;i++)a+=`<line x1="${x0-i*px}" y1="${y}" x2="${x0-i*px}" y2="${y+(i%5?6:11)}" stroke="#713f12" stroke-width="1.5"/>${i%5?'':`<text x="${x0-i*px}" y="${y+22}" text-anchor="middle" font-size="11" font-weight="900" fill="#713f12">${i}</text>`}`;
 if(target)a+=`<line x1="${x0-target*px}" y1="${y-6}" x2="${x0-target*px}" y2="${y+96}" stroke="#ef4444" stroke-width="3" stroke-dasharray="5 4"/>`;return a}
/* a hand seen from above, holding the car's roof */
const handTop=(x,y)=>`<g transform="translate(${r1(x)},${r1(y)})" pointer-events="none"><ellipse cx="4" cy="6" rx="30" ry="22" fill="#000" opacity=".15"/><rect x="-40" y="-12" width="30" height="24" rx="8" fill="#3b82f6"/><ellipse cx="0" cy="0" rx="22" ry="18" fill="#e0ac69" stroke="#9a6a3a" stroke-width="1.5"/>${[-12,-4,4,12].map(f=>`<rect x="14" y="${f-3.5}" width="18" height="7" rx="3.5" fill="#e0ac69" stroke="#9a6a3a" stroke-width="1.2"/>`).join('')}<rect x="-6" y="-24" width="16" height="8" rx="4" fill="#e0ac69" stroke="#9a6a3a" stroke-width="1.2"/></g>`;
/* things lying on the table */
const pencilG=(x,y,r)=>`<g transform="translate(${x},${y}) rotate(${r})"><rect x="0" y="-5" width="110" height="10" fill="#facc15" stroke="#a16207"/><path d="M110 -5 L126 0 L110 5Z" fill="#f5d0a9"/><path d="M121 -1.6 L126 0 L121 1.6Z" fill="#334155"/><rect x="-14" y="-5" width="14" height="10" rx="2" fill="#f472b6"/></g>`;
const bandBox=(x,y,n,lbl=true)=>`<g transform="translate(${x},${y})"><rect x="-58" y="-34" width="124" height="76" rx="12" fill="#000" opacity=".15"/><rect x="-62" y="-38" width="124" height="76" rx="12" fill="#fff7ed" stroke="#fdba74" stroke-width="3"/>${Array.from({length:n},(_,i)=>`<ellipse cx="${-30+(i%3)*30}" cy="${-8+Math.floor(i/3)*18}" rx="20" ry="9" fill="none" stroke="${BCOL[i%3]}" stroke-width="5"/>`).join('')}${lbl?`<text y="32" text-anchor="middle" font-size="12" font-weight="900" fill="#9a3412">rubber bands</text>`:''}</g>`;
/* car travel: the band pushes, then the car rolls and slows down by itself */
const rollEase=k=>1-Math.pow(1-k,2.3);

/* ---------- Lesson 1 lab: stretch the band 5 cm, then 10 cm ---------- */
function stretch(id){const W=760,H=330,TY=165,PX=160,S=1,CL=CARL*S,RP=7,PC=2.4,DIST=[[58,61,60],[128,133,130]];
 const REST=PX+HOOK*S,SX=REST+CL,TPY=TY+64;
 let si=0,miss=0,mm=0,busy=true,done=false,cx=REST+95,wa=0,grab=false,run=null,back=null,wob=null,mk=SX,cond=0,res=[[],[]],auto=false;
 const rows=[['stretched 5 cm','مَشْدُودٌ خَمْسَةَ سَنْتِيمِتْرَاتٍ'],['stretched 10 cm','مَشْدُودٌ عَشَرَةَ سَنْتِيمِتْرَاتٍ']];
 const pullM=(cm,t)=>['pull',`Trial ${t}: pull the car back to the ${cm} cm mark, then let it go.`,`الْمُحَاوَلَةُ ${t}: اسْحَبِ السَّيَّارَةَ إِلَى الْخَلْفِ حَتَّى عَلَامَةِ ${cm} سَنْتِيمِتْرَاتٍ، ثُمَّ اتْرُكْهَا.`,cm,t];
 const tapeM=['tape','Drag the yellow tape end to the front of the car to measure the distance.','اسْحَبْ طَرَفَ الشَّرِيطِ الْأَصْفَرِ إِلَى مُقَدِّمَةِ السَّيَّارَةِ لِتَقِيسَ الْمَسَافَةَ.'];
 const S_=[['place','Push the car back until it touches the rubber band.','ادْفَعِ السَّيَّارَةَ إِلَى الْخَلْفِ حَتَّى تَلْمِسَ الشَّرِيطَ الْمَطَّاطِيَّ.'],pullM(5,1),tapeM,pullM(5,2),pullM(5,3),pullM(10,1),tapeM,pullM(10,2),pullM(10,3)];
 const sv=labShell(id,W,H,`<div id="tab"></div>`);
 const N1=[PX,TY-84],N2=[PX,TY+84];
 $('lbg').innerHTML=tableTop(W,H)+pencilG(470,40,-6)+bandBox(70,290,4)+`<rect x="560" y="268" width="150" height="52" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2" transform="rotate(4 635 294)"/><path d="M572 286 L690 292 M572 300 L670 305" stroke="#93c5fd" stroke-width="2" transform="rotate(4 635 294)"/>`
  +`<rect x="0" y="${TY-50}" width="${W}" height="100" fill="#fff" opacity=".18"/>`+tapeTrack(SX,TPY,180,PC,10)+`<line x1="${SX}" y1="${TY-50}" x2="${SX}" y2="${TPY+2}" stroke="#16a34a" stroke-width="4" stroke-dasharray="8 5"/>${pill(SX+6,TY-60,'start line','#166534','#f0fdf4',12)}`+nailG(...N1)+nailG(...N2);
 const K=()=>S_[si]?S_[si][0]:'',tgt=()=>S_[si]&&S_[si][3]||0,front=()=>cx+CL;
 const scene=()=>{const pulled=Math.max(0,(REST-cx)/RP);let a=pullRuler(PX,TY-134,12,RP,K()==='pull'&&!run?tgt():0);
  const att=cx<=REST+.5||(run&&!run.free);let mid=[cx-HOOK*S,TY];if(!att)mid=[PX+(wob?Math.sin(wob.t*42)*wob.A*Math.exp(-wob.t*5):0),TY];
  a+=`<rect x="${SX}" y="${TPY+2}" width="${r1(Math.max(0,mk-SX))}" height="6" fill="#ca8a04" opacity=".75"/>`+markerG(mk,TPY+8);
  a+=bandTop(N1,mid,N2,att?pulled:0)+carTop(cx,TY,S,wa);
  if(pulled>.3&&!run){a+=arrowR(cx+20,TY,r1(24+pulled*9),'#f97316',10)+pill(cx+CL+70,TY-30,'pull of the band','#9a3412','#fff7ed',12);
   const ok=Math.abs(pulled-tgt())<=.8;a+=pill(PX+90,TY-122,`stretch: ${(Math.round(pulled*10)/10).toFixed(1)} cm`,ok?'#15803d':'#b45309',ok?'#dcfce7':'#fffbeb',14)}
  if(grab)a+=handTop(cx+CL*.45,TY);
  if(mm>=2&&!busy){if(K()==='place')a+=ring(REST+CL/2,TY,44);if(K()==='pull')a+=ring(REST-tgt()*RP+CL/2,TY,40);if(K()==='tape')a+=ring(front(),TPY+10,26)}
  $('llay').innerHTML=a};
 const tab=()=>{$('tab').innerHTML=resTable(rows,res)};
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][1],S_[si][2]).then(()=>{busy=false})};
 const next=()=>{si++;busy=true;tab();if(si>=S_.length)return end();return wait(300).then(mis)};
 const bad=t=>{miss++;mm++;SFX.bad();busy=true;return talk(t).then(()=>{busy=false})};
 const record=()=>{const cm=Math.round((front()-SX)/PC);res[cond].push(cm);tab();return cm};
 const goHome=(cb)=>{back={x0:cx,t:0,cb}};
 const launch=t=>{const d=DIST[cond][res[cond].length]||DIST[cond][0];cx=REST-t*RP;run={x0:cx,tot:REST+d*PC-cx,t:0,T:cond?2.3:1.6,free:false,st:t};busy=true;SFX.click()};
 frames(dt=>{if(wob){wob.t+=dt;if(wob.t>1.2)wob=null}
  if(run){run.t+=dt;const k=Math.min(1,run.t/run.T),nx=run.x0+run.tot*rollEase(k);wa+=(nx-cx);cx=nx;
   if(!run.free&&cx>=REST){run.free=true;wob={t:0,A:Math.min(14,run.st*1.4)}}
   if(k>=1){run=null;const tr=S_[si][4];
    if(tr===1){busy=false;SFX.good();next()}
    else{auto=true;const goal=front(),tk=actTok;(function slide(){if(tk!==actTok)return;mk+=Math.min(9,goal-mk);if(mk<goal-.5)return later(slide,16);mk=goal;const cm=record();SFX.good();talk(cm+' centimeters.').then(()=>wait(300)).then(()=>{auto=false;mk=SX;goHome(()=>{if(tr===3&&cond===0)cond=1;next()})})})()}}}
  if(back){back.t+=dt;const k=Math.min(1,back.t/1.1),nx=lerpN(back.x0,REST,(1-Math.cos(Math.PI*k))/2);wa+=(nx-cx);cx=nx;
   if(k>=1){const cb=back.cb;back=null;if(cb)cb();}}
  scene()});
 let what=null,off=0;
 dragSvg(sv,{down:p=>{if(busy||done||run||back||auto)return false;const k=K();
   if(k==='tape'&&Math.abs(p.x-mk)<40&&p.y>TPY-50&&p.y<TPY+34){what='mk';return true}
   if((k==='place'||k==='pull')&&p.x>cx-24&&p.x<front()+10&&Math.abs(p.y-TY)<48){what=k;off=p.x-cx;grab=true;return true}return false},
  move:p=>{if(what==='mk')mk=clampN(p.x,SX,SX+180*PC);
   else if(what==='place'){const nx=clampN(p.x-off,REST,W-CL-10);wa+=(nx-cx);cx=nx}
   else if(what==='pull'){const nx=clampN(p.x-off,REST-12*RP,REST);wa+=(nx-cx);cx=nx}},
  up:()=>{const w=what;what=null;grab=false;
   if(w==='mk'){if(Math.abs(mk-front())<22){mk=front();const cm=record();SFX.good();busy=true;talk(cm+' centimeters.').then(()=>{mk=SX;return wait(500)}).then(()=>{busy=true;goHome(next)})}else{const t=mk<front()?'Pull the tape a little farther, to the front of the car.':'Too far! Stop at the front of the car.';mk=SX;bad(t)}}
   else if(w==='place'){if(cx-REST<14){cx=REST;SFX.good();busy=true;next()}else bad('Push it a little more, until it touches the band.')}
   else if(w==='pull'){const t=tgt(),s=(REST-cx)/RP;if(Math.abs(s-t)<=.8)launch(t);else{const m=s<.5?'Pull the car back to stretch the band.':s<t?`Stretch it more: pull to the ${t} cm mark.`:`Too far! Stop at the ${t} cm mark.`;goHome();bad(m)}}},
  tap:p=>{if(busy||done)return;if(p.x>cx&&p.x<front()&&Math.abs(p.y-TY)<40)talk(K()==='tape'?'Drag the yellow tape end to the front of the car to measure the distance.':'Drag the car with your finger.')}});
 const end=()=>{done=true;askBtns('fb','Look at your table. When did the car travel a longer distance?','انْظُرْ إِلَى جَدْوَلِكَ. مَتَى قَطَعَتِ السَّيَّارَةُ مَسَافَةً أَطْوَلَ؟',[['When the band was stretched 10 cm: a bigger stretch gives a bigger force.','عِنْدَ الشَّدِّ عَشَرَةَ سَنْتِيمِتْرَاتٍ: الشَّدُّ الْأَكْبَرُ يُعْطِي قُوَّةً أَكْبَرَ.'],['When the band was stretched 5 cm: a smaller stretch gives a bigger force.','عِنْدَ الشَّدِّ خَمْسَةَ سَنْتِيمِتْرَاتٍ: الشَّدُّ الْأَصْغَرُ يُعْطِي قُوَّةً أَكْبَرَ.'],['The distances were always the same.','الْمَسَافَاتُ كَانَتْ دَائِمًا مُتَسَاوِيَةً.']],f=>{if(!f)miss++;endLab(id,miss,'The farther the band is stretched, the faster and farther the car goes.','كُلَّمَا شُدَّ الشَّرِيطُ أَكْثَرَ، تَحَرَّكَتِ السَّيَّارَةُ أَسْرَعَ وَأَبْعَدَ.')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy||run||back||auto)return{t:'wait'};const k=K(),cy=TY;
  if(k==='place')return{t:'drag',from:[cx+40,cy],to:[REST+40-6,cy]};
  if(k==='pull')return{t:'drag',from:[cx+40,cy],to:[REST+40-tgt()*RP,cy]};
  if(k==='tape')return{t:'drag',from:[mk,TPY],to:[front(),TPY]};return{t:'wait'}};
 window.__st=()=>({si,k:K(),res,miss,busy,cx});
 tab();talk('Let\'s stretch the rubber band 5 cm and then 10 cm.').then(mis)}

/* ---------- Lesson 2 lab: one band and two bands, side by side, released together by one lever ---------- */
/* the latch that holds a pulled car; open = lifted by the lever */
const latchG=(x,y,open)=>`<g transform="translate(${r1(x)},${r1(y)})"><rect x="-12" y="-14" width="22" height="28" rx="5" fill="url(#kSteel)" stroke="#334155" stroke-width="2"/><path d="M4 ${open?-22:-8} L16 ${open?-14:0} L4 ${open?-6:8}" fill="#64748b" stroke="#1e293b" stroke-width="2"/></g>`;
function bands(id){const W=760,H=430,TYS=[115,285],PX=200,S=.92,CL=CARL*S,RP=7,PC=2.0,LT=10,DIST=[[114,119,116],[198,204,201]],KS=[1,.58];
 const REST=PX+HOOK*S,SX=REST+CL,LX=REST-LT*RP-HOOK*S-8,BOX=[96,386],LV=[46,200];
 let si=0,miss=0,mm=0,busy=true,done=false,nb=[0,0],cx=[REST,REST],wa=[0,0],held=[0,0],guess=-1,lev=0,run=null,back=null,wob=[null,null],mk=[SX,SX],res=[[],[]],drag=null,dragB=null,grab=-1,shown=false;
 const rows=[['1 rubber band (10 cm)','شَرِيطٌ وَاحِدٌ (عَشَرَةُ سَنْتِيمِتْرَاتٍ)'],['2 rubber bands (10 cm)','شَرِيطَانِ (عَشَرَةُ سَنْتِيمِتْرَاتٍ)']];
 const S_=[['band1','Drag one rubber band from the box onto the nails of the top track.','اسْحَبْ شَرِيطًا مَطَّاطِيًّا وَاحِدًا مِنَ الصُّنْدُوقِ إِلَى مَسَامِيرِ الْمَسَارِ الْعُلْوِيِّ.'],
  ['band2','Now drag two rubber bands onto the nails of the bottom track.','الْآنَ اسْحَبْ شَرِيطَيْنِ مَطَّاطِيَّيْنِ إِلَى مَسَامِيرِ الْمَسَارِ السُّفْلِيِّ.'],
  ['guess','Which car do you think will go farther? Tap your guess.','أَيُّ سَيَّارَةٍ تَظُنُّ أَنَّهَا سَتَذْهَبُ أَبْعَدَ؟ اضْغَطْ عَلَى تَوَقُّعِكَ.'],
  ['pull','Pull each car back until the latch clicks at 10 centimeters.','اسْحَبْ كُلَّ سَيَّارَةٍ إِلَى الْخَلْفِ حَتَّى يُمْسِكَهَا الْمِزْلَاجُ عِنْدَ عَشَرَةِ سَنْتِيمِتْرَاتٍ.'],
  ['lever','Pull the red lever to let both cars go at the same time.','اسْحَبِ الذِّرَاعَ الْحَمْرَاءَ لِتَنْطَلِقَ السَّيَّارَتَانِ فِي الْوَقْتِ نَفْسِهِ.'],
  ['far','Look at the tapes. Tap the car that traveled farther.','انْظُرْ إِلَى الشَّرِيطَيْنِ. اضْغَطْ عَلَى السَّيَّارَةِ الَّتِي قَطَعَتْ مَسَافَةً أَبْعَدَ.'],
  ['more','Do trials 2 and 3: pull both cars to the latch, then pull the lever.','نَفِّذِ الْمُحَاوَلَتَيْنِ ٢ وَ٣: اسْحَبِ السَّيَّارَتَيْنِ إِلَى الْمِزْلَاجِ، ثُمَّ اسْحَبِ الذِّرَاعَ.']];
 const sv=labShell(id,W,H,`<div id="tab"></div>`);
 const NS=t=>[[PX,TYS[t]-70],[PX,TYS[t]+70]];
 $('lbg').innerHTML=tableTop(W,H)+pencilG(560,404,-3)+TYS.map((y,t)=>`<rect x="0" y="${y-46}" width="${W}" height="92" fill="#fff" opacity=".18"/>`+tapeTrack(SX,y+50,210,PC,10)+`<line x1="${SX}" y1="${y-46}" x2="${SX}" y2="${y+52}" stroke="#16a34a" stroke-width="4" stroke-dasharray="8 5"/>`+pill(SX+40,y-54,t?'2 bands':'1 band','#7c2d12','#fff7ed',13)).join('')+pill(SX+130,TYS[0]-54,'start line','#166534','#f0fdf4',12)+NS(0).concat(NS(1)).map(n=>nailG(...n)).join('');
 const K=()=>S_[si]?S_[si][0]:'',front=t=>cx[t]+CL,latchX=REST-LT*RP;
 const scene=()=>{let a='';
  /* lever: a rod joins both latches; the handle sticks out to the left */
  a+=`<path d="M${LX-14} ${TYS[0]} L${LX-14} ${TYS[1]}" stroke="#b91c1c" stroke-width="7" stroke-linecap="round"/>`+TYS.map(y=>latchG(LX,y,lev>.5)).join('');
  a+=`<g transform="rotate(${r1(lev*34)} ${LX-14} ${LV[1]})"><path d="M${LX-14} ${LV[1]} L${LV[0]} ${LV[1]}" stroke="#7f1d1d" stroke-width="9" stroke-linecap="round"/><circle cx="${LV[0]}" cy="${LV[1]}" r="15" fill="#ef4444" stroke="#7f1d1d" stroke-width="3"/><circle cx="${LV[0]-4}" cy="${LV[1]-4}" r="4" fill="#fff" opacity=".7"/></g><circle cx="${LX-14}" cy="${LV[1]}" r="7" fill="#475569"/>`;
  a+=bandBox(...BOX,Math.max(0,3-nb[0]-nb[1]-(dragB?1:0)));
  for(let t=0;t<2;t++){const y=TYS[t],n=NS(t),pulled=Math.max(0,(REST-cx[t])/RP),att=cx[t]<=REST+.5||(run&&!run.free[t]);
   a+=`<rect x="${SX}" y="${y+52}" width="${r1(Math.max(0,mk[t]-SX))}" height="6" fill="#ca8a04" opacity=".75"/>`+markerG(mk[t],y+58);
   for(let i=0;i<nb[t];i++){const w=wob[t];a+=bandTop(n[0],att?[cx[t]-HOOK*S,y]:[PX+(w?Math.sin(w.t*42+i)*w.A*Math.exp(-w.t*5):0),y],n[1],att?pulled:0,t?i+1:0)}
   a+=carTop(cx[t],y,S,wa[t],t?'#a3e635':'#38bdf8',t?'#3f6212':'#0369a1');
   if(guess===t)a+=pill(cx[t]+CL/2,y-56,'your guess','#6d28d9','#f5f3ff',12);
   if(shown&&res[t].length)a+=pill(Math.min(mk[t],W-48),y+32,res[t][res[t].length-1]+' cm','#713f12','#fef9c3',14)}
  if(grab>=0){a+=handTop(cx[grab]+CL*.45,TYS[grab]);if(grab===1)a+=pill(cx[1]+CL*.45,TYS[1]-56,'harder to pull!','#b91c1c','#fef2f2',13)}
  if(dragB)a+=`<ellipse cx="${r1(dragB[0])}" cy="${r1(dragB[1])}" rx="22" ry="10" fill="none" stroke="${BCOL[nb[0]+nb[1]]}" stroke-width="5"/>`;
  if(mm>=2&&!busy){const k=K();if(k==='band1'||k==='band2'){a+=ring(...BOX,46);a+=ring(PX,TYS[k==='band1'?0:1],50)}
   if(k==='pull'||k==='more'&&held.indexOf(0)>=0){const t=held.indexOf(0);if(t>=0)a+=ring(latchX+CL/2,TYS[t],44)}
   if(k==='lever'||k==='more'&&held[0]&&held[1])a+=ring(...LV,30);if(k==='far')a+=ring(front(1)-30,TYS[1],46)}
  $('llay').innerHTML=a};
 const tab=()=>{$('tab').innerHTML=resTable(rows,res)};
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][1],S_[si][2]).then(()=>{busy=false})};
 const next=()=>{si++;busy=true;tab();if(si>=S_.length)return end();return wait(300).then(mis)};
 const bad=t=>{miss++;mm++;SFX.bad();busy=true;return talk(t).then(()=>{busy=false})};
 const goHome=cb=>{back={x0:cx.slice(),t:0,cb}};
 const release=()=>{const k=K();if(k!=='lever'&&k!=='more')return bad('First pull the cars back to the latch.');
  if(!(held[0]&&held[1]))return bad('Pull both cars back to the latch first.');
  lev=1;held=[0,0];shown=false;SFX.click();const tr=res[0].length;run={x0:cx.slice(),tot:[0,1].map(t=>REST+DIST[t][tr]*PC-cx[t]),T:[1.9,2.5],t:0,free:[false,false]};busy=true};
 const measure=()=>{const goal=[front(0),front(1)],tk=actTok;(function slide(){if(tk!==actTok)return;let go=0;for(let t=0;t<2;t++){mk[t]+=Math.min(10,goal[t]-mk[t]);if(mk[t]<goal[t]-.5)go=1}if(go)return later(slide,16);
   for(let t=0;t<2;t++){mk[t]=goal[t];res[t].push(Math.round((goal[t]-SX)/PC))}shown=true;tab();SFX.good();
   if(K()==='lever'){busy=false;next()}else{busy=true;wait(1600).then(()=>{shown=false;mk=[SX,SX];lev=0;goHome(()=>{if(res[0].length>=3)next();else busy=false})})}})()};
 frames(dt=>{for(let t=0;t<2;t++)if(wob[t]){wob[t].t+=dt;if(wob[t].t>1.2)wob[t]=null}
  if(run){run.t+=dt;let fin=1;for(let t=0;t<2;t++){const k=Math.min(1,run.t/run.T[t]);if(k<1)fin=0;const nx=run.x0[t]+run.tot[t]*rollEase(k);wa[t]+=nx-cx[t];cx[t]=nx;if(!run.free[t]&&cx[t]>=REST){run.free[t]=true;wob[t]={t:0,A:12}}}
   if(fin){run=null;measure()}}
  if(back){back.t+=dt;const k=Math.min(1,back.t/1.1),e=(1-Math.cos(Math.PI*k))/2;for(let t=0;t<2;t++){const nx=lerpN(back.x0[t],held[t]?latchX:REST,e);wa[t]+=nx-cx[t];cx[t]=nx}if(k>=1){const cb=back.cb;back=null;if(cb)cb()}}
  if(!run&&lev>0&&drag!=='lev'&&K()!=='far'&&!shown)lev=Math.max(0,lev-dt*2);
  scene()});
 let p0=0,c0=0;
 dragSvg(sv,{down:p=>{if(busy||done||run||back)return false;const k=K();
   if((k==='band1'||k==='band2')&&Math.hypot(p.x-BOX[0],p.y-BOX[1])<64){drag='band';dragB=[p.x,p.y];return true}
   if(k==='pull'||k==='more')for(let t=0;t<2;t++)if(!held[t]&&p.x>cx[t]-20&&p.x<front(t)+10&&Math.abs(p.y-TYS[t])<46){drag='car';grab=t;p0=p.x;c0=cx[t];return true}
   if((k==='lever'||k==='more')&&Math.hypot(p.x-LV[0],p.y-LV[1])<40){drag='lev';p0=p.y;return true}
   return false},
  move:p=>{if(drag==='band')dragB=[p.x,p.y];
   else if(drag==='car'){const t=grab,nx=clampN(c0+(p.x-p0)*KS[nb[t]-1],latchX,REST);wa[t]+=nx-cx[t];cx[t]=nx;if(cx[t]<=latchX+2&&!held[t]){cx[t]=latchX;held[t]=1;SFX.click()}}
   else if(drag==='lev')lev=clampN((p.y-p0)/40,0,1)},
  up:p=>{const d=drag;drag=null;const k=K();
   if(d==='band'){dragB=null;const t=Math.abs(p.x-PX)<60?TYS.findIndex(y=>Math.abs(p.y-y)<80):-1;
    if(t<0)return bad('Drop the band on the two nails of the track.');
    if(k==='band1'){if(t===1)return bad('Put this band on the top track first.');nb[0]=1;SFX.good();busy=true;wait(400).then(next);return}
    if(t===0)return bad('The top track needs only one band.');nb[1]++;SFX.good();if(nb[1]>=2){busy=true;wait(400).then(next)}return}
   if(d==='car'){const t=grab;grab=-1;if(held[t]){if(held[0]&&held[1]&&k==='pull'){busy=true;wait(400).then(next)}return}
    goHome();busy=true;bad('Pull it all the way back to the latch.');return}
   if(d==='lev'){if(lev>.6)release();else{lev=0;if(k==='lever')talk('Pull the lever down.')}}},
  tap:p=>{if(busy||done)return;const k=K();
   if(k==='guess'){for(let t=0;t<2;t++)if(p.x>cx[t]&&p.x<front(t)&&Math.abs(p.y-TYS[t])<46){guess=t;SFX.click();busy=true;wait(500).then(next);return}return}
   if(k==='far'){for(let t=0;t<2;t++)if(p.x>cx[t]-10&&p.x<front(t)+10&&Math.abs(p.y-TYS[t])<50){if(t===1){SFX.good();busy=true;factLine('fb','Yes! The car with two rubber bands traveled farther.','نَعَمْ! السَّيَّارَةُ ذَاتُ الشَّرِيطَيْنِ قَطَعَتْ مَسَافَةً أَبْعَدَ.').then(()=>{shown=false;mk=[SX,SX];lev=0;goHome(()=>{$('fb').innerHTML='';next()})})}else bad('Look again: which car is farther from the start line?');return}return}
   if((k==='lever'||k==='more')&&Math.hypot(p.x-LV[0],p.y-LV[1])<40){lev=1;release();return}}});
 const end=()=>{done=true;askBtns('fb','Look at your table. Why did the car travel farther with two bands?','انْظُرْ إِلَى جَدْوَلِكَ. لِمَاذَا قَطَعَتِ السَّيَّارَةُ مَسَافَةً أَبْعَدَ مَعَ شَرِيطَيْنِ؟',[['Because the forces of the two bands combine into a larger force.','لِأَنَّ قُوَّتَيِ الشَّرِيطَيْنِ تَجْتَمِعَانِ فِي قُوَّةٍ أَكْبَرَ.'],['Because two bands are stretched less.','لِأَنَّ الشَّرِيطَيْنِ مَشْدُودَانِ أَقَلَّ.'],['Because the car became heavier.','لِأَنَّ السَّيَّارَةَ أَصْبَحَتْ أَثْقَلَ.']],f=>{if(!f)miss++;endLab(id,miss,'More rubber bands with the same stretch give a larger force, so the car goes faster and farther.','أَشْرِطَةٌ أَكْثَرُ بِنَفْسِ الشَّدِّ تُعْطِي قُوَّةً أَكْبَرَ، فَتَتَحَرَّكُ السَّيَّارَةُ أَسْرَعَ وَأَبْعَدَ.')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy||run||back)return{t:'wait'};const k=K();
  if(k==='band1')return{t:'drag',from:BOX,to:[PX,TYS[0]]};if(k==='band2')return{t:'drag',from:BOX,to:[PX,TYS[1]]};
  if(k==='guess')return{t:'tap',at:[cx[1]+60,TYS[1]]};if(k==='far')return{t:'tap',at:[front(1)-40,TYS[1]]};
  if(k==='pull'||k==='more'){const t=held.indexOf(0);if(t>=0)return{t:'drag',from:[cx[t]+60,TYS[t]],to:[cx[t]+60-(LT*RP+6)/KS[nb[t]-1],TYS[t]]};if(k==='more')return{t:'tap',at:LV}}
  if(k==='lever')return{t:'tap',at:LV};return{t:'wait'}};
 window.__st=()=>({si,k:K(),nb,held,res,miss,busy,lev,shown,pills:($('llay').innerHTML.match(/fef9c3/g)||[]).length});
 tab();talk('Let\'s try one rubber band and then two rubber bands.').then(mis)}

/* ---------- Bonus: the ancient Egyptian bow ---------- */
const pyramidG=(x,y,w,h)=>`<g><path d="M${x-w/2} ${y} L${x} ${y-h} L${x+w/2} ${y}Z" fill="#e8c27a"/><path d="M${x} ${y-h} L${x+w/2} ${y} L${x+w*.12} ${y}Z" fill="#c99a4f"/>${Array.from({length:5},(_,i)=>{const yy=y-h*(i+1)/6,hw=w/2*(1-(i+1)/6);return `<path d="M${r1(x-hw)} ${r1(yy)} L${r1(x+hw)} ${r1(yy)}" stroke="#a87b3a" stroke-opacity=".35" stroke-width="1.5"/>`}).join('')}</g>`;
const standTarget=(x,gy,y,r)=>`<g>${shadowE(x,gy,40,7)}<path d="M${x-26} ${gy} L${x} ${y} L${x+26} ${gy} M${x} ${y} L${x+14} ${gy}" stroke="#7c4a1e" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="${x}" cy="${y}" r="${r+5}" fill="#fde68a" stroke="#a16207" stroke-width="3"/>${targetG(x,y,r)}</g>`;
const arrowG=(x,y,rot,len=140)=>`<g transform="translate(${r1(x)},${r1(y)}) rotate(${r1(rot)})"><line x1="${-len}" y1="0" x2="0" y2="0" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><path d="M0 -8 L20 0 L0 8Z" fill="#64748b" stroke="#334155"/><path d="M${-len} 0 L${-len-12} -9 L${-len+8} -9Z M${-len} 0 L${-len-12} 9 L${-len+8} 9Z" fill="#ef4444"/></g>`;
function bshow(id){const W=760,H=360,GY=322,KX=66,KS=1.15,BX=r1(KX+44*KS),BY=r1(GY-104*KS),TR=34,T=[[420,'near target'],[680,'far target']],TH=.4,G=360,MAX=90;
 let si=0,miss=0,mm=0,busy=true,done=false,pull=0,on=false,x0=0,fly=null,stuck=[],ground=null,tw=0,twA=0,hit=[0,0];
 const S_=[['Pull the bowstring back a little, and hit the NEAR target.','اشْدُدِ الْوَتَرَ قَلِيلًا، وَأَصِبِ الْهَدَفَ الْقَرِيبَ.'],['Pull the bowstring back farther, and hit the FAR target.','اشْدُدِ الْوَتَرَ أَكْثَرَ، وَأَصِبِ الْهَدَفَ الْبَعِيدَ.']];
 const sv=labShell(id,W,H);
 $('lbg').innerHTML=skyRect(W,GY,.45,'bw')+sunG(690,58,24,true)+pyramidG(250,GY-40,170,110)+pyramidG(360,GY-40,120,78)+pyramidG(560,GY-36,90,56)+palmG(540,GY-34,.5)+palmG(600,GY-34,.42)+`<rect y="${GY-42}" width="${W}" height="${H-GY+42}" fill="url(#gSand)"/><path d="M0 ${GY-42} Q190 ${GY-56} 380 ${GY-44} T${W} ${GY-46} L${W} ${GY-30} L0 ${GY-30}Z" fill="#f2d38d"/>`;
 const energy=()=>Math.pow(pull/MAX,2);
 const scene=()=>{let a=T.map(t=>standTarget(t[0],GY,BY,TR)).join('')+T.map((t,i)=>pill(t[0],GY+22,t[1],'#7f1d1d','#fff',13)).join('');
  a+=stuck.map(s=>arrowG(s.x,s.y,s.r,70)).join('');if(ground)a+=arrowG(ground.x,ground.y,ground.r,80);
  a+=kidFigure(KX,GY,KS,{arm:90,face:pull>55?'strain':'happy'});
  const tws=tw>0?Math.sin(tw*60)*twA*tw:0;
  a+=`<g transform="translate(${BX},${BY})"><path d="M0 -90 Q${r1(44+pull*.15)} 0 0 90" stroke="#7c4a1e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0 -90 Q${r1(44+pull*.15)} 0 0 90" stroke="#b07a40" stroke-width="3" fill="none"/><path d="M0 -90 L${r1(-pull+tws)} 0 L0 90" stroke="#f8fafc" stroke-width="3" fill="none"/>${!fly&&!ground&&!done?arrowG(140-pull,0,0,140):''}${pull>2?`<circle cx="${-pull}" cy="2" r="9" fill="#e0ac69" stroke="#9a6a3a" stroke-width="1.5"/>`:''}</g>`;
  if(fly)a+=arrowG(fly.x,fly.y,fly.r);
  const e=energy();a+=`<g transform="translate(18,18)"><rect width="230" height="40" rx="10" fill="#fff" opacity=".9"/><text x="10" y="16" font-size="12" font-weight="900" fill="#334155">stored energy</text><rect x="10" y="22" width="210" height="12" rx="6" fill="#e2e8f0"/><rect x="10" y="22" width="${r1(210*e)}" height="12" rx="6" fill="${e>.55?'#ef4444':e>.2?'#f97316':'#facc15'}"/></g>`;
  if(mm>=2&&!busy&&!fly)a+=ring(BX-pull,BY,30);
  $('llay').innerHTML=a};
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][0],S_[si][1]).then(()=>{busy=false})};
 const bad=t=>{miss++;mm++;SFX.bad();busy=true;return talk(t).then(()=>{busy=false;ground=null;stuck=stuck.filter(k=>hit[k.i])})};
 const shoot=()=>{const v=(1+pull*.1)*60;fly={x:BX-pull+140,y:BY,vx:v*Math.cos(TH),vy:-v*Math.sin(TH),r:0};twA=Math.min(14,pull*.2);tw=1;pull=0;busy=true;play('whoosh',.4)};
 const landed=i=>{const s=si;if(i===s){hit[i]=1;SFX.good();
   if(s===0)return factLine('fb','A short pull stores less energy: the arrow flies a short distance.','الشَّدُّ الْقَصِيرُ يَخْزُنُ طَاقَةً أَقَلَّ: يَطِيرُ السَّهْمُ مَسَافَةً قَصِيرَةً.').then(()=>{si=1;return wait(300)}).then(mis);
   return factLine('fb','A long pull stores more energy: the snap-back force launches the arrow farther!','الشَّدُّ الطَّوِيلُ يَخْزُنُ طَاقَةً أَكْبَرَ: قُوَّةُ الِارْتِدَادِ تُطْلِقُ السَّهْمَ أَبْعَدَ!').then(end)}
  return bad(i<s?'Too short! Pull the string farther.':'Too far! Pull the string less.')};
 frames(dt=>{if(tw>0)tw=Math.max(0,tw-dt*1.6);
  if(fly){const px=fly.x;fly.vy+=G*dt;fly.x+=fly.vx*dt;fly.y+=fly.vy*dt;fly.r=Math.atan2(fly.vy,fly.vx)*57.3;
   for(let i=0;i<2;i++){const tx=T[i][0]-6;if(px<tx&&fly.x>=tx){if(Math.abs(fly.y-BY)<TR){stuck.push({x:tx+10,y:fly.y,r:fly.r,i});fly=null;landed(i);break}}}
   if(fly&&(fly.y>GY-8||fly.x>W+30)){ground=fly.y>GY-8?{x:fly.x,y:GY-4,r:fly.r}:null;const short=fly.x<T[si][0];fly=null;bad(short?'The arrow fell short. Pull the string farther.':'The arrow flew too far. Pull the string less.')}}
  scene()});
 dragSvg(sv,{down:p=>{if(busy||done||fly)return false;if(Math.abs(p.x-(BX-pull))<70&&Math.abs(p.y-BY)<90){on=true;x0=p.x+pull;ground=null;return true}return false},
  move:p=>{if(on)pull=clampN(x0-p.x,0,MAX)},
  up:()=>{if(!on)return;on=false;if(pull<8){pull=0;talk('Pull the string back, then let go.');return}shoot()},
  tap:p=>{if(busy||done)return;if(p.x>T[0][0]-60)talk('Pull the string back, then let go.')}});
 const end=()=>{done=true;askBtns('fb','When the bowstring is pulled farther, what happens to the stored energy?','عِنْدَمَا يُشَدُّ وَتَرُ الْقَوْسِ أَكْثَرَ، مَاذَا يَحْدُثُ لِلطَّاقَةِ الْمُخْتَزَنَةِ؟',[['It increases, and the arrow flies farther.','تَزْدَادُ، وَيَطِيرُ السَّهْمُ أَبْعَدَ.'],['It decreases, and the arrow flies farther.','تَقِلُّ، وَيَطِيرُ السَّهْمُ أَبْعَدَ.'],['It stays the same.','تَبْقَى كَمَا هِيَ.']],f=>{if(!f)miss++;endLab(id,miss,'You used the snap-back force like the ancient Egyptians!','اسْتَخْدَمْتَ قُوَّةَ الِارْتِدَادِ مِثْلَ الْمِصْرِيِّينَ الْقُدَمَاءِ!')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy||fly)return{t:'wait'};const want=si?75:46;return{t:'drag',from:[BX,BY],to:[BX-want,BY]}};
 window.__st=()=>({si,miss,busy,hit,pull});
 scene();talk('The bow and arrow is an ancient Egyptian weapon. Let\'s try it!').then(mis)}
Object.assign(ACTS,{stretch,bands,bshow});
