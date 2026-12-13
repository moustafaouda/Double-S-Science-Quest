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

/* ---------- Lesson 1 lab: soil particles and water ---------- */
const soilTray=(x,y,big,lab)=>`<g>${shadowE(x,y+26,96,12)}<ellipse cx="${x}" cy="${y+12}" rx="92" ry="24" fill="#94a3b8"/><ellipse cx="${x}" cy="${y}" rx="92" ry="26" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><clipPath id="tc${x}"><ellipse cx="${x}" cy="${y+2}" rx="82" ry="20"/></clipPath><g clip-path="url(#tc${x})"><rect x="${x-84}" y="${y-22}" width="168" height="46" fill="${big?'#f1cd80':'#6b4f3a'}"/>${grains(x-84,y-22,168,46,big,big?7:9)}<path d="M${x-84} ${y-6} Q${x} ${y-22} ${x+84} ${y-6} L${x+84} ${y-24} L${x-84} ${y-24}Z" fill="${big?'#f8dfa0':'#7d5d45'}" opacity=".7"/></g>${lab?pill(x,y+44,lab,big?'#92400e':'#fff',big?'#fffbeb':'#5e4532',14):''}</g>`;
/* the book's set-up: an upside-down bottle top (funnel) with gauze in its neck, standing in the bottom half */
function funnelBottle(x,st,t){const TOP=150,MID=236,NECK=292,BOT=392,soilTop=168;let a=shadowE(x,BOT+4,62,10);
 a+=`<path d="M${x-50} ${BOT-96} L${x-50} ${BOT-8} Q${x-50} ${BOT} ${x-42} ${BOT} L${x+42} ${BOT} Q${x+50} ${BOT} ${x+50} ${BOT-8} L${x+50} ${BOT-96}Z" fill="url(#kGlass)" stroke="#7dd3fc" stroke-width="2.5"/>`;
 if(st.w>0)a+=`<path d="M${x-48} ${r1(BOT-2-st.w)} L${x+48} ${r1(BOT-2-st.w)} L${x+48} ${BOT-8} Q${x+48} ${BOT-2} ${x+42} ${BOT-2} L${x-42} ${BOT-2} Q${x-48} ${BOT-2} ${x-48} ${BOT-8}Z" fill="url(#kWaterT)"/><ellipse cx="${x}" cy="${r1(BOT-2-st.w)}" rx="47" ry="3" fill="#bae6fd"/>`;
 const fun=`M${x-56} ${TOP} L${x+56} ${TOP} L${x+56} ${MID} L${x+13} ${NECK} L${x+13} ${NECK+18} L${x-13} ${NECK+18} L${x-13} ${NECK} L${x-56} ${MID}Z`;
 a+=`<clipPath id="fb${x}"><path d="${fun}"/></clipPath><g clip-path="url(#fb${x})"><rect x="${x-60}" y="${TOP}" width="120" height="${NECK+20-TOP}" fill="#f0f9ff" opacity=".35"/>`;
 if(st.soil){const big=st.soil==='sand';a+=`<rect x="${x-60}" y="${soilTop}" width="120" height="${NECK-soilTop}" fill="${big?'#f1cd80':'#6b4f3a'}"/>${grains(x-60,soilTop,120,NECK-soilTop,big,big?11:13)}`;
  if(st.wet>0)a+=`<rect x="${x-60}" y="${soilTop}" width="120" height="${r1((NECK-soilTop)*st.wet)}" fill="${big?'#7c5a2a':'#1f1209'}" opacity="${big?.4:.35}"/><rect x="${x-60}" y="${r1(soilTop+(NECK-soilTop)*st.wet-3)}" width="120" height="3" fill="#38bdf8" opacity=".5"/>`;
  if(st.p>0)a+=`<rect x="${x-60}" y="${r1(soilTop-st.p)}" width="120" height="${r1(st.p+2)}" fill="url(#kWaterT)" opacity=".85"/><path d="M${x-56} ${r1(soilTop-st.p)} q14 -3 28 0 t28 0 t28 0 t28 0" stroke="#e0f2fe" stroke-width="2" fill="none"/>`}
 a+=`</g><path d="${fun}" fill="none" stroke="#7dd3fc" stroke-width="3"/><path d="M${x-46} ${TOP+8} L${x-46} ${MID-6}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><ellipse cx="${x}" cy="${TOP}" rx="56" ry="7" fill="none" stroke="#7dd3fc" stroke-width="3"/>`;
 if(st.gz)a+=`<g><rect x="${x-14}" y="${NECK-8}" width="28" height="18" rx="3" fill="#fff" stroke="#cbd5e1"/><path d="M${x-12} ${NECK-4} L${x+12} ${NECK-4} M${x-12} ${NECK+1} L${x+12} ${NECK+1} M${x-12} ${NECK+6} L${x+12} ${NECK+6} M${x-8} ${NECK-8} L${x-8} ${NECK+10} M${x} ${NECK-8} L${x} ${NECK+10} M${x+8} ${NECK-8} L${x+8} ${NECK+10}" stroke="#cbd5e1" stroke-width="1"/></g>`;
 if(st.drip){const fall=BOT-4-st.w-(NECK+18);for(let k=0;k<(st.fast?3:1);k++){const ph=((t*(st.fast?2.2:1.1))+k/3)%1;a+=`<path d="M${x} ${r1(NECK+20+ph*fall)} q-4 6 0 9 q4 -3 0 -9Z" fill="#0ea5e9"/>`}}
 return a}
const magG=(x,y,view)=>`<g transform="translate(${r1(x)},${r1(y)})">${view?`<clipPath id="mgc"><circle r="54"/></clipPath><g clip-path="url(#mgc)">${view}</g>`:`<circle r="54" fill="#e0f2fe" opacity=".45"/>`}<circle r="56" fill="none" stroke="#334155" stroke-width="10"/><circle r="56" fill="none" stroke="#94a3b8" stroke-width="3"/><path d="M-30 -34 A44 44 0 0 1 10 -46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><line x1="42" y1="42" x2="84" y2="84" stroke="#7c2d12" stroke-width="16" stroke-linecap="round"/><line x1="42" y1="42" x2="52" y2="52" stroke="#334155" stroke-width="18" stroke-linecap="round"/></g>`;
const zoomSand=()=>`<rect x="-60" y="-60" width="120" height="120" fill="#fff7e6"/>`+[[-34,-30,20],[8,-38,17],[40,-14,19],[-42,10,18],[-4,2,21],[34,28,17],[-22,42,19],[14,44,15],[-50,-52,12],[50,-50,13]].map((g,i)=>`<circle cx="${g[0]}" cy="${g[1]}" r="${g[2]}" fill="${['#f4c56e','#e8b04f','#f8d68f'][i%3]}" stroke="#b7791f" stroke-width="2"/><circle cx="${g[0]-g[2]*.3}" cy="${g[1]-g[2]*.3}" r="${g[2]*.25}" fill="#fff" opacity=".5"/>`).join('');
const zoomSilt=()=>`<rect x="-60" y="-60" width="120" height="120" fill="#4a3628"/>`+Array.from({length:100},(_,i)=>`<circle cx="${-58+(i%10)*13+(Math.floor(i/10)%2)*6}" cy="${-58+Math.floor(i/10)*13}" r="6" fill="${['#6b4f3a','#7a5b43','#5e4532'][i%3]}"/>`).join('');
const gauzeG=(x,y)=>`<g transform="translate(${r1(x)},${r1(y)})"><rect x="-20" y="-14" width="40" height="28" rx="3" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>${[-8,0,8].map(k=>`<path d="M-18 ${k} L18 ${k}" stroke="#e2e8f0"/><path d="M${k*2} -12 L${k*2} 12" stroke="#e2e8f0"/>`).join('')}</g>`;
const scoopG=(x,y,big)=>`<g transform="translate(${r1(x)},${r1(y)})"><rect x="22" y="-14" width="52" height="10" rx="5" fill="#475569"/><path d="M-30 -12 Q-30 22 0 22 Q30 22 30 -12Z" fill="url(#kSteel)" stroke="#475569" stroke-width="2.5"/><ellipse cx="0" cy="-12" rx="30" ry="7" fill="${big?'#f1cd80':'#6b4f3a'}" stroke="#475569" stroke-width="2"/>${grains(-24,-18,48,10,big,big?3:4)}</g>`;
/* two equal jugs on one bar, so the water pours on both at the same time */
const twinJug=(x,y,tilt,full,gap)=>{const jug=(dx)=>`<g transform="translate(${dx},0) rotate(${r1(tilt)} 0 0)"><path d="M-22 -48 L22 -48 L26 0 Q26 8 18 8 L-18 8 Q-26 8 -26 0Z" fill="url(#kGlass)" stroke="#0284c7" stroke-width="2.5"/><path d="M22 -48 L34 -54 L24 -40Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>${full>0?`<path d="M${r1(-25+ (1-full)*2)} ${r1(6-48*full)} L${r1(25)} ${r1(6-48*full)} L25 0 Q25 6 18 6 L-18 6 Q-25 6 -25 0Z" fill="url(#kWaterT)"/>`:''}</g>`;
 return `<g transform="translate(${r1(x)},${r1(y)})"><rect x="${-gap/2}" y="-60" width="${gap}" height="9" rx="4" fill="#a16207"/><rect x="-9" y="-92" width="18" height="36" rx="6" fill="#7c2d12"/>${jug(-gap/2)}${jug(gap/2)}</g>`};
function soak(id){const W=760,H=430,FY=210,BX=[300,460],TR=[[92,352],[668,352]],JR=[628,176],GAP=BX[1]-BX[0];
 let si=0,miss=0,mm=0,busy=true,done=false,t=0,mag=[380,250],tool=null,txy=[0,0],gzOn=null,jug=[...JR],jt=0,jf=1,pourT=-1,sw=0,swRun=false,first=[null,null],picked=null;
 const B=[{soil:'',w:0,p:0,wet:0,drip:0,gz:0,fast:1},{soil:'',w:0,p:0,wet:0,drip:0,gz:0,fast:0}];
 const S_=[['magS','Drag the magnifying glass over the sand. Look at its particles.','اسْحَبِ الْعَدَسَةَ الْمُكَبِّرَةَ فَوْقَ الرَّمْلِ، وَانْظُرْ إِلَى حُبَيْبَاتِهِ.'],['magC','Now drag the magnifying glass over the silt.','الْآنَ اسْحَبِ الْعَدَسَةَ الْمُكَبِّرَةَ فَوْقَ الطَّمْيِ.'],['gauze','Put a piece of gauze in the neck of each bottle, so the soil does not fall through.','ضَعْ قِطْعَةً مِنَ الشَّاشِ فِي عُنُقِ كُلِّ زُجَاجَةٍ، حَتَّى لَا تَسْقُطَ التُّرْبَةُ.'],['sand','Drag the sand scoop into the left bottle.','اسْحَبْ مِغْرَفَةَ الرَّمْلِ إِلَى الزُّجَاجَةِ الْيُسْرَى.'],['silt','Drag the silt scoop into the right bottle: the same amount.','اسْحَبْ مِغْرَفَةَ الطَّمْيِ إِلَى الزُّجَاجَةِ الْيُمْنَى: الْكَمِّيَّةَ نَفْسَهَا.'],['pour','Pour equal amounts of water on both bottles at the same time.','صُبَّ كَمِّيَّتَيْنِ مُتَسَاوِيَتَيْنِ مِنَ الْمَاءِ عَلَى الزُّجَاجَتَيْنِ فِي الْوَقْتِ نَفْسِهِ.'],['first','Watch the stopwatch. Which bottle started dripping first? Tap it.','رَاقِبْ سَاعَةَ الْإِيقَافِ. أَيُّ زُجَاجَةٍ بَدَأَتْ تَقْطُرُ أَوَّلًا؟ اضْغَطْ عَلَيْهَا.'],['stay','On which soil does the water stay longer on the surface? Tap it.','عَلَى أَيِّ تُرْبَةٍ يَبْقَى الْمَاءُ مُدَّةً أَطْوَلَ عَلَى السَّطْحِ؟ اضْغَطْ عَلَيْهَا.']];
 const K=()=>(S_[si]||[])[0];
 const sv=labShell(id,W,H);
 $('lbg').innerHTML=labRoom(W,H,FY)+`<rect x="196" y="${FY+150}" width="368" height="40" rx="6" fill="#7c4a1e" opacity=".25"/>`;
 const overTray=()=>{for(let i=0;i<2;i++)if(Math.hypot(mag[0]-TR[i][0],(mag[1]-TR[i][1])*1.6)<80)return i;return -1};
 const scopeAt=i=>[TR[i][0]+(i?-6:6),TR[i][1]-104];
 const scene=()=>{let a=soilTray(TR[0][0],TR[0][1],1,'sand')+soilTray(TR[1][0],TR[1][1],0,'silt');
  a+=BX.map((x,i)=>funnelBottle(x,B[i],t)).join('');
  a+=stopwatchG(140,218,30,sw,swRun);
  first.forEach((f,i)=>{if(f!=null)a+=pill(BX[i],412,'first drop: '+f.toFixed(1)+' s',i?'#1e3a8a':'#92400e','#fff',13)});
  if(K()==='gauze'){[0,1].forEach(i=>{if(!B[i].gz&&gzOn!==i)a+=gauzeG(596,244-i*10)});if(gzOn!=null)a+=gauzeG(txy[0],txy[1]);a+=pill(596,274,'gauze','#334155','#fff',12)}
  if(K()==='sand'||K()==='silt'){if(!B[0].soil&&tool!=='s')a+=scoopG(TR[0][0],TR[0][1]-26,1);if(!B[1].soil&&tool!=='c')a+=scoopG(TR[1][0],TR[1][1]-26,0);if(tool)a+=scoopG(txy[0],txy[1],tool==='s')}
  if(si>=5&&(K()==='pour'||pourT>=0)){const tl=jt*80;a+=twinJug(jug[0],jug[1],tl,jf,GAP);
   if(pourT>=0&&jt>.8&&jf>0)BX.forEach(x=>{const sx=x+r1(Math.cos(tl*Math.PI/180)*30)-4;a+=`<path d="M${sx} ${jug[1]-14} Q${x} ${jug[1]+10} ${x} 160" stroke="#38bdf8" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>`})}
  if(si<2){const o=overTray();a+=magG(mag[0],mag[1],o<0?'':o===0?zoomSand():zoomSilt());if(o>=0)a+=pill(mag[0],mag[1]-70,o===0?'large particles, wide spaces':'small particles, narrow spaces',o===0?'#92400e':'#1e3a8a','#fff',12)}
  if(mm>=2&&!busy){const k=K();if(k==='magS')a+=ring(TR[0][0],TR[0][1],70);if(k==='magC')a+=ring(TR[1][0],TR[1][1],70);if(k==='gauze')a+=ring(596,240,34);if(k==='sand')a+=ring(TR[0][0],TR[0][1]-26,44);if(k==='silt')a+=ring(TR[1][0],TR[1][1]-26,44);if(k==='pour')a+=ring(jug[0],jug[1]-80,30);if(k==='first')a+=ring(BX[0],250,70);if(k==='stay')a+=ring(BX[1],170,70)}
  $('llay').innerHTML=a};
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][1],S_[si][2]).then(()=>{busy=false})};
 const next=()=>{si++;busy=true;if(si>=S_.length)return end();return wait(300).then(mis)};
 const okFact=(en,ar)=>{SFX.good();busy=true;return factLine('fb',en,ar).then(next)};
 const bad=t_=>{miss++;mm++;SFX.bad();busy=true;return talk(t_).then(()=>{busy=false})};
 const model=dt=>{if(pourT<0)return;pourT+=dt;const T=pourT;
  jt=T<.6?T/.6:T<2.2?1:Math.max(0,1-(T-2.2)/.6);jf=T<.6?1:Math.max(0,1-(T-.6)/1.4);
  if(T>.7&&!swRun&&sw===0)swRun=true;const w=Math.max(0,T-.7);if(swRun)sw=w;
  const s=B[0],c=B[1];
  s.p=w<1.2?w*12:Math.max(0,14.4-(w-1.2)*16);s.wet=Math.min(1,w/1.5);s.drip=w>1.4&&w<7.5?1:0;s.w=w>1.4?Math.min(70,(w-1.4)*15):0;
  c.p=w<1.2?w*13:Math.max(6,15.6-(w-1.2)*1.3);c.wet=Math.min(1,w/6.5);c.drip=w>5.5?1:0;c.w=w>5.5?Math.min(16,(w-5.5)*4.5):0;
  if(first[0]==null&&w>=1.4)first[0]=1.4;if(first[1]==null&&w>=5.5)first[1]=5.5;
  if(T>=2.8&&jug[0]!==JR[0])jug=[lerpN(jug[0],JR[0],.08),lerpN(jug[1],JR[1],.08)];
  if(w>=9&&swRun){swRun=false;sw=9;SFX.good();next()}};
 frames(dt=>{t+=dt;model(dt);scene()});
 dragSvg(sv,{down:p=>{if(busy||done)return false;const k=K();
   if((k==='magS'||k==='magC')&&Math.hypot(p.x-mag[0],p.y-mag[1])<80){picked='mag';return true}
   if(k==='gauze'&&Math.hypot(p.x-596,p.y-240)<44){const i=B[0].gz?1:0;gzOn=i;txy=[p.x,p.y];picked='gz';return true}
   if(k==='sand'&&Math.hypot(p.x-TR[0][0],p.y-(TR[0][1]-26))<56){tool='s';txy=[p.x,p.y];picked='sc';return true}
   if(k==='silt'&&Math.hypot(p.x-TR[1][0],p.y-(TR[1][1]-26))<56){tool='c';txy=[p.x,p.y];picked='sc';return true}
   if(k==='pour'&&Math.abs(p.x-jug[0])<GAP/2+30&&p.y>jug[1]-100&&p.y<jug[1]+14){picked='jug';txy=[p.x-jug[0],p.y-jug[1]];return true}
   return false},
  move:p=>{if(picked==='mag')mag=[clampN(p.x,60,W-60),clampN(p.y,60,H-30)];else if(picked==='jug')jug=[clampN(p.x-txy[0],GAP/2+30,W-GAP/2-30),clampN(p.y-txy[1],90,FY+20)];else txy=[p.x,p.y]},
  up:p=>{const k=K(),w=picked;picked=null;
   if(w==='mag'){const o=overTray();if(k==='magS'&&o===0)return okFact('Sand feels rough. Its particles are large.','الرَّمْلُ خَشِنُ الْمَلْمَسِ، وَحُبَيْبَاتُهُ كَبِيرَةٌ.');if(k==='magC'&&o===1)return okFact('Silt feels smooth. Its particles are small and fine.','الطَّمْيُ نَاعِمُ الْمَلْمَسِ، وَحُبَيْبَاتُهُ صَغِيرَةٌ دَقِيقَةٌ.');if(o>=0)return bad(k==='magS'?'That is the silt. Find the sand.':'That is the sand. Find the silt.');return}
   if(w==='gz'){const i=gzOn;gzOn=null;const tgt=BX.findIndex(x=>Math.abs(p.x-x)<64&&p.y>120&&p.y<320);if(tgt>=0&&!B[tgt].gz){B[tgt].gz=1;SFX.click();if(B[0].gz&&B[1].gz){SFX.good();busy=true;wait(500).then(next)}}else bad('Drop the gauze inside a bottle.');return}
   if(w==='sc'){const tl=tool;tool=null;const i=tl==='s'?0:1;if(Math.abs(p.x-BX[i])<66&&p.y<250&&p.y>90){B[i].soil=i?'silt':'sand';SFX.good();busy=true;wait(400).then(next)}else bad('Drop the soil into the top of the bottle.');return}
   if(w==='jug'){if(Math.abs(jug[0]-(BX[0]+BX[1])/2)<36&&jug[1]<150){jug=[(BX[0]+BX[1])/2,108];busy=true;pourT=0;play('whoosh',.3)}else{jug=[...JR];bad('Hold the jug right above both bottles.')}}},
  tap:p=>{if(busy||done)return;const k=K();
   if(k==='sand'&&Math.hypot(p.x-TR[1][0],p.y-(TR[1][1]-26))<56)return bad('First the sand. The sand scoop is on the left.');
   if(k==='silt'&&Math.hypot(p.x-TR[0][0],p.y-(TR[0][1]-26))<56)return bad('Now the silt. The silt scoop is on the right.');
   if(k==='first'||k==='stay'){const i=BX.findIndex(x=>Math.abs(p.x-x)<70&&p.y>130&&p.y<400);if(i<0)return;
    if(k==='first'){if(i===0)return okFact('Water passed through the sand first, and quickly.','مَرَّ الْمَاءُ خِلَالَ الرَّمْلِ أَوَّلًا، وَبِسُرْعَةٍ.');return bad('Look again: which bottle has more water at the bottom?')}
    if(i===1)return okFact('Water stays longer on the surface of the silt.','يَبْقَى الْمَاءُ مُدَّةً أَطْوَلَ عَلَى سَطْحِ الطَّمْيِ.');return bad('Look again: where is the water still on top?')}}});
 const end=()=>{done=true;askBtns('fb','Why does water pass through sand quickly?','لِمَاذَا يَمُرُّ الْمَاءُ خِلَالَ الرَّمْلِ بِسُرْعَةٍ؟',[['Its particles are large, so the spaces between them are wide.','حُبَيْبَاتُهُ كَبِيرَةٌ، لِذَلِكَ الْمَسَافَاتُ بَيْنَهَا وَاسِعَةٌ.'],['Its particles are small, so the spaces are narrow.','حُبَيْبَاتُهُ صَغِيرَةٌ، لِذَلِكَ الْمَسَافَاتُ ضَيِّقَةٌ.'],['Sand is smooth like silt.','الرَّمْلُ نَاعِمٌ مِثْلَ الطَّمْيِ.']],f=>{if(!f)miss++;endLab(id,miss,'The speed of water infiltration depends on the particle size of the soil!','تَعْتَمِدُ سُرْعَةُ تَسَرُّبِ الْمَاءِ عَلَى حَجْمِ حُبَيْبَاتِ التُّرْبَةِ!')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy)return{t:'wait'};const k=K();
  if(k==='magS')return{t:'drag',from:mag,to:TR[0]};if(k==='magC')return{t:'drag',from:mag,to:TR[1]};
  if(k==='gauze')return{t:'drag',from:[596,240],to:[BX[B[0].gz?1:0],200]};
  if(k==='sand')return{t:'drag',from:[TR[0][0],TR[0][1]-26],to:[BX[0],170]};if(k==='silt')return{t:'drag',from:[TR[1][0],TR[1][1]-26],to:[BX[1],170]};
  if(k==='pour')return{t:'drag',from:[jug[0],jug[1]-60],to:[(BX[0]+BX[1])/2,108-60]};
  if(k==='first')return{t:'tap',at:[BX[0],250]};if(k==='stay')return{t:'tap',at:[BX[1],200]};return{t:'wait'}};
 window.__st=()=>({si,k:K(),miss,busy,first});
 talk('Let\'s look closely at sand and silt, and test how water moves through them.').then(mis)}

/* ---------- Lesson 1 game: clay soil or sandy soil? (drag the card) ---------- */
const SORTC=[['smooth texture','مَلْمَسٌ نَاعِمٌ',0],['rough texture','مَلْمَسٌ خَشِنٌ',1],['small, fine particles','حُبَيْبَاتٌ صَغِيرَةٌ دَقِيقَةٌ',0],['large particles','حُبَيْبَاتٌ كَبِيرَةٌ',1],['narrow spaces between particles','مَسَافَاتٌ ضَيِّقَةٌ بَيْنَ الْحُبَيْبَاتِ',0],['wide spaces between particles','مَسَافَاتٌ وَاسِعَةٌ بَيْنَ الْحُبَيْبَاتِ',1],['water soaks in slowly','يَتَسَرَّبُ الْمَاءُ بِبُطْءٍ',0],['water soaks in quickly','يَتَسَرَّبُ الْمَاءُ بِسُرْعَةٍ',1],['holds water and nutrients well','يَحْتَفِظُ بِالْمَاءِ وَالْغِذَاءِ جَيِّدًا',0],['holds little water','يَحْتَفِظُ بِقَلِيلٍ مِنَ الْمَاءِ',1],['Nile River silt','طَمْيُ نَهْرِ النِّيلِ',0],['desert sand','رَمْلُ الصَّحْرَاءِ',1]];
const CLAYC='#6b4f3a',SANDC='#f1cd80';
const fingerG=(x,y)=>`<g transform="translate(${x},${y}) rotate(-20)"><rect x="-9" y="-34" width="18" height="40" rx="9" fill="#e0ac69" stroke="#9a6a3a" stroke-width="1.5"/><ellipse cx="0" cy="-26" rx="6" ry="5" fill="#f5d0a9"/></g>`;
const plantG=(x,y,s,ok)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 L0 -34" stroke="${ok?'#15803d':'#a3a35a'}" stroke-width="3.5"/><path d="M0 -14 Q-16 -22 -18 -10 Q-8 -8 0 -14Z M0 -24 Q16 -32 18 -20 Q8 -18 0 -24Z M0 -34 Q-10 -46 0 -48 Q10 -46 0 -34Z" fill="${ok?'#22c55e':'#cbd5a0'}"/></g>`;
const balls=(pts,r,cols,st)=>pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${cols[i%cols.length]}" stroke="${st}" stroke-width="1.2"/>`).join('');
const grid=(x0,y0,nx,ny,dx,dy,f)=>{let a=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)a.push(f(x0+i*dx+(j%2)*dx/2,y0+j*dy));return a};
/* each picture is 200 x 92, origin at its top-left */
const CPIC=[
 ()=>`<rect x="20" y="40" width="160" height="40" rx="14" fill="${CLAYC}"/><path d="M34 48 Q100 40 166 48" stroke="#a8836a" stroke-width="4" fill="none" stroke-linecap="round"/>${fingerG(110,46)}<path d="M60 30 L96 30 M88 24 L97 30 L88 36" stroke="#64748b" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 ()=>`<rect x="20" y="52" width="160" height="28" fill="${SANDC}"/>${balls(grid(26,52,12,1,14,0,(x,y)=>[x,y]),8,['#f4c56e','#e8b04f','#f8d68f'],'#b7791f')}${grains(20,58,160,22,1,5)}${fingerG(110,40)}<path d="M60 22 L96 22 M88 16 L97 22 L88 28" stroke="#64748b" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 ()=>`<circle cx="100" cy="46" r="40" fill="#4a3628" stroke="#334155" stroke-width="5"/><clipPath id="cpz2"><circle cx="100" cy="46" r="38"/></clipPath><g clip-path="url(#cpz2)">${balls(grid(60,8,11,11,8,8,(x,y)=>[x,y]),3.6,['#6b4f3a','#7a5b43','#8a6a50'],'none')}</g>`,
 ()=>`<circle cx="100" cy="46" r="40" fill="#fff7e6" stroke="#334155" stroke-width="5"/><clipPath id="cpz3"><circle cx="100" cy="46" r="38"/></clipPath><g clip-path="url(#cpz3)">${balls([[78,26],[110,22],[132,46],[96,52],[70,62],[118,72],[146,74],[60,36]],15,['#f4c56e','#e8b04f','#f8d68f'],'#b7791f')}</g>`,
 ()=>`<rect x="40" y="8" width="120" height="78" rx="8" fill="#3b2a1f"/>${balls(grid(48,14,9,6,13,13,(x,y)=>[x,y]),6.2,['#6b4f3a','#7a5b43','#8a6a50'],'none')}<path d="M168 30 L184 30 M168 46 L184 46" stroke="#0284c7" stroke-width="2"/>`,
 ()=>`<rect x="40" y="8" width="120" height="78" rx="8" fill="#fff7e6"/>${balls([[62,30],[108,26],[148,34],[84,66],[132,68]],17,['#f4c56e','#e8b04f','#f8d68f'],'#b7791f')}<path d="M80 30 L90 30 M120 48 L120 56 M100 48 L110 48" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/><circle cx="106" cy="47" r="7" fill="#38bdf8" opacity=".6"/>`,
 ()=>`<rect x="40" y="34" width="120" height="50" rx="6" fill="${CLAYC}"/>${grains(40,34,120,50,0,3)}<rect x="40" y="24" width="120" height="12" rx="5" fill="#38bdf8" opacity=".9"/><path d="M100 40 L100 52" stroke="#0369a1" stroke-width="4" stroke-linecap="round"/><path d="M94 48 L100 56 L106 48" stroke="#0369a1" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 ()=>`<rect x="40" y="24" width="120" height="60" rx="6" fill="${SANDC}"/>${grains(40,24,120,60,1,4)}<path d="M100 8 L100 76" stroke="#0284c7" stroke-width="7" stroke-linecap="round"/><path d="M88 66 L100 82 L112 66" stroke="#0284c7" stroke-width="7" fill="none" stroke-linecap="round"/>`,
 ()=>`<rect x="20" y="58" width="160" height="30" rx="6" fill="#3f2d20"/>${grains(20,58,160,30,0,6)}<rect x="20" y="58" width="160" height="30" rx="6" fill="#0369a1" opacity=".2"/>${plantG(60,60,1.1,1)}${plantG(100,60,1.3,1)}${plantG(140,60,1.1,1)}${[52,96,142].map(x=>`<circle cx="${x}" cy="76" r="3" fill="#38bdf8"/>`).join('')}`,
 ()=>`<rect x="20" y="58" width="160" height="30" rx="6" fill="${SANDC}"/>${grains(20,58,160,30,1,8)}${plantG(70,60,1,0)}${plantG(130,60,.9,0)}<circle cx="164" cy="22" r="12" fill="#fbbf24"/>`,
 ()=>`<rect x="0" y="0" width="200" height="92" fill="#bae6fd"/><path d="M0 52 Q60 44 100 54 T200 50 L200 92 L0 92Z" fill="#4d7c0f"/><path d="M0 60 Q60 52 100 62 T200 58 L200 72 Q140 66 100 76 T0 74Z" fill="#0ea5e9"/>${[30,70,130,170].map(x=>plantG(x,52,.7,1)).join('')}<circle cx="170" cy="18" r="11" fill="#fbbf24"/>`,
 ()=>`<rect x="0" y="0" width="200" height="92" fill="#fde68a"/><circle cx="160" cy="22" r="14" fill="#f59e0b"/><path d="M0 64 Q40 36 90 58 Q130 34 200 56 L200 92 L0 92Z" fill="#e8b04f"/><path d="M0 74 Q60 56 110 74 T200 70 L200 92 L0 92Z" fill="#f1cd80"/>${grains(0,70,200,22,1,9)}`];
const cardG=(x,y,i,s=1,lift=0)=>{const c=SORTC[i];return `<g transform="translate(${r1(x)},${r1(y)}) scale(${s})">${shadowE(0,92+lift,110,10)}<g transform="translate(0,${-lift})"><rect x="-116" y="-84" width="232" height="168" rx="16" fill="#fff" stroke="#a78bfa" stroke-width="4"/><svg x="-100" y="-74" width="200" height="92" viewBox="0 0 200 92" overflow="hidden"><rect width="200" height="92" rx="10" fill="#f8fafc"/>${CPIC[i]()}</svg><text x="0" y="42" text-anchor="middle" font-size="${c[0].length>24?14:16}" font-weight="900" fill="#1e293b">${c[0]}</text><text x="0" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#5b21b6" direction="rtl">${c[1]}</text></g></g>`};
const binG=(x,y,clay,n,hi)=>{const col=clay?CLAYC:SANDC;return `<g>${shadowE(x,y+70,150,14)}<path d="M${x-150} ${y-30} L${x+150} ${y-30} L${x+134} ${y+64} L${x-134} ${y+64}Z" fill="url(#kTable)" stroke="#7c4a1e" stroke-width="3"/><path d="M${x-142} ${y-18} L${x+142} ${y-18} L${x+130} ${y+52} L${x-130} ${y+52}Z" fill="${col}"/>${grains(x-130,y-16,260,66,clay?0:1,clay?14:15)}${Array.from({length:Math.min(n,8)},(_,k)=>`<rect x="${x-120+k*28}" y="${y-38-(k%2)*6}" width="40" height="30" rx="5" fill="#fff" stroke="#a78bfa" stroke-width="2" transform="rotate(${(k%3-1)*6} ${x-100+k*28} ${y-24})"/>`).join('')}<rect x="${x-82}" y="${y+6}" width="164" height="40" rx="20" fill="${clay?'#fff':'#78350f'}" opacity=".92"/><text x="${x}" y="${y+24}" text-anchor="middle" font-size="18" font-weight="900" fill="${clay?'#5e4532':'#fde68a'}">${clay?'clay soil':'sandy soil'}</text><text x="${x}" y="${y+42}" text-anchor="middle" font-size="14" font-weight="700" fill="${clay?'#5e4532':'#fde68a'}" direction="rtl">${clay?'تُرْبَةٌ طِينِيَّةٌ':'تُرْبَةٌ رَمْلِيَّةٌ'}</text>${hi?ring(x,y+14,70):''}</g>`};
function sorter(id){const W=760,H=440,HOME=[380,118],BIN=[[200,346],[560,346]];
 const deck=shuffle(SORTC.map((_,i)=>i));let n=0,miss=0,mm=0,busy=true,done=false,pos=[...HOME],drag=false,fly=null,cnt=[0,0],t=0;
 const sv=labShell(id,W,H);
 $('lbg').innerHTML=labRoom(W,H,250);
 const scene=()=>{let a=binG(BIN[0][0],BIN[0][1],1,cnt[0],mm>=2&&!busy&&!drag&&SORTC[deck[n]]&&SORTC[deck[n]][2]===0)+binG(BIN[1][0],BIN[1][1],0,cnt[1],mm>=2&&!busy&&!drag&&SORTC[deck[n]]&&SORTC[deck[n]][2]===1);
  a+=`<text x="${W-24}" y="34" text-anchor="end" font-size="20" font-weight="900" fill="#7c3aed">${Math.min(n+1,deck.length)} / ${deck.length}</text>`;
  if(fly)a+=cardG(fly.x,fly.y,fly.i,fly.s);if(n<deck.length&&!done&&!(fly&&fly.i===deck[n]))a+=cardG(pos[0],pos[1]+(drag?0:Math.sin(t*2.4)*3),deck[n],drag?.82:1,drag?10:0);
  $('llay').innerHTML=a};
 frames(dt=>{t+=dt;if(fly){fly.k=Math.min(1,fly.k+dt*2.6);const e=1-Math.pow(1-fly.k,3);fly.x=lerpN(fly.x0,fly.tx,e);fly.y=lerpN(fly.y0,fly.ty,e);fly.s=lerpN(fly.s0,fly.ts,e);if(fly.k>=1){const f=fly;fly=null;f.cb&&f.cb()}}scene()});
 const ask=()=>{if(n>=deck.length)return end();const c=SORTC[deck[n]];mm=0;busy=true;pos=[...HOME];
  $('mis').innerHTML=`<b>Card ${n+1} of ${deck.length}:</b> Drag the card into the right box. Clay soil or sandy soil? ${AR('تُرْبَةٌ طِينِيَّةٌ أَمْ رَمْلِيَّةٌ؟')}`;
  return talk(`${c[0]}. Clay soil or sandy soil?`).then(()=>{busy=false})};
 const flyTo=(x,y,s,cb)=>{fly={x0:pos[0],y0:pos[1],x:pos[0],y:pos[1],tx:x,ty:y,s0:.82,s:.82,ts:s,k:0,i:deck[n],cb}};
 dragSvg(sv,{down:p=>{if(busy||done||fly||n>=deck.length)return false;if(Math.abs(p.x-pos[0])<120&&Math.abs(p.y-pos[1])<90){drag={dx:p.x-pos[0],dy:p.y-pos[1]};return true}return false},
  move:p=>{if(drag)pos=[clampN(p.x-drag.dx,100,W-100),clampN(p.y-drag.dy,80,H-60)]},
  up:p=>{if(!drag)return;drag=false;const b=BIN.findIndex(q=>Math.abs(pos[0]-q[0])<160&&pos[1]>q[1]-120);
   if(b<0){flyTo(HOME[0],HOME[1],1,()=>{pos=[...HOME]});return}
   const c=SORTC[deck[n]];busy=true;
   if(b===c[2]){SFX.good();const fp=new Promise(r=>flyTo(BIN[b][0],BIN[b][1]-24,.2,()=>{cnt[b]++;pos=[...HOME];r()}));n++;Promise.all([fp,talk(`Yes! ${c[2]?'Sandy soil':'Clay soil'}.`)]).then(()=>wait(250)).then(ask)}
   else{miss++;mm++;SFX.bad();flyTo(HOME[0],HOME[1],1,()=>{pos=[...HOME]});talk('Think again!').then(()=>{busy=false})}},
  tap:p=>{if(busy||done||n>=deck.length)return;if(Math.abs(p.x-pos[0])<120&&Math.abs(p.y-pos[1])<90){busy=true;talk(`${SORTC[deck[n]][0]}. Clay soil or sandy soil?`).then(()=>{busy=false})}}});
 const end=()=>{done=true;scene();endLab(id,miss,`You sorted all ${deck.length} cards!`,'صَنَّفْتَ كُلَّ الْبِطَاقَاتِ!')};
 window.__sol=()=>{if(done)return{t:'done'};if(busy||fly||n>=deck.length)return{t:'wait'};const b=SORTC[deck[n]][2];return{t:'drag',from:[pos[0],pos[1]],to:[BIN[b][0],BIN[b][1]-30]}};
 window.__st=()=>({n,miss,busy,cnt});
 scene();ask()}

/* ---------- Lesson 2 lab: move a giant statue ---------- */
const PCOL=['#0f766e','#b91c1c','#1d4ed8','#7c3aed','#ea580c','#0369a1','#be185d','#4d7c0f'];
const pyrG=(x,y,w,h)=>`<g><path d="M${x-w/2} ${y} L${x} ${y-h} L${x+w/2} ${y}Z" fill="#e8c27a"/><path d="M${x} ${y-h} L${x+w/2} ${y} L${x+w*.1} ${y}Z" fill="#c99a4f"/></g>`;
function colossusG(x,y,shake){const g='url(#gGranite)',ln='#57534e';return `<g transform="translate(${r1(x+shake)},${y})">${shadowE(0,4,126,12)}
 <path d="M-118 -2 Q-134 -2 -132 -16 Q-130 -26 -118 -22 L104 -22 L104 -2Z" fill="#8b5a2b" stroke="#5b3a1a" stroke-width="3"/><path d="M-100 -22 L-100 -2 M-50 -22 L-50 -2 M0 -22 L0 -2 M50 -22 L50 -2" stroke="#5b3a1a" stroke-width="3"/><rect x="-104" y="-34" width="206" height="12" rx="3" fill="#a0692f" stroke="#5b3a1a" stroke-width="2"/>
 <rect x="-78" y="-150" width="156" height="116" rx="6" fill="#a8a29e" stroke="${ln}" stroke-width="2"/><rect x="-86" y="-46" width="172" height="12" rx="3" fill="${g}" stroke="${ln}" stroke-width="2"/>
 <rect x="-40" y="-100" width="30" height="56" rx="6" fill="${g}" stroke="${ln}" stroke-width="2"/><rect x="10" y="-100" width="30" height="56" rx="6" fill="${g}" stroke="${ln}" stroke-width="2"/><ellipse cx="-25" cy="-46" rx="20" ry="7" fill="${g}" stroke="${ln}"/><ellipse cx="25" cy="-46" rx="20" ry="7" fill="${g}" stroke="${ln}"/>
 <path d="M-48 -116 L48 -116 L52 -94 Q0 -88 -52 -94Z" fill="#e7e5e4" stroke="${ln}" stroke-width="2"/>${[-30,-15,0,15,30].map(k=>`<path d="M${k} -114 L${k*1.1} -94" stroke="#a8a29e" stroke-width="1.5"/>`).join('')}
 <path d="M-36 -178 L36 -178 L30 -116 L-30 -116Z" fill="${g}" stroke="${ln}" stroke-width="2"/><path d="M-16 -150 Q0 -144 16 -150" stroke="${ln}" stroke-width="1.5" fill="none"/>
 <path d="M-36 -174 Q-50 -140 -38 -104" stroke="${g}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M36 -174 Q50 -140 38 -104" stroke="${g}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M-36 -174 Q-50 -140 -38 -104 M36 -174 Q50 -140 38 -104" stroke="${ln}" stroke-width="1.5" fill="none"/>
 <path d="M-30 -232 L30 -232 L50 -176 L36 -150 L24 -150 L22 -192 L-22 -192 L-24 -150 L-36 -150 L-50 -176Z" fill="#d6c7a1" stroke="#8b7b55" stroke-width="2"/>${[0,1,2,3].map(k=>`<path d="M${-30-k*5} ${-220+k*12} L${30+k*5} ${-220+k*12}" stroke="#a8956a" stroke-width="2.5"/>`).join('')}${[0,1,2].map(k=>`<path d="M-44 ${-172+k*8} L-28 ${-172+k*8} M28 ${-172+k*8} L44 ${-172+k*8}" stroke="#a8956a" stroke-width="2.5"/>`).join('')}
 <ellipse cx="0" cy="-198" rx="20" ry="24" fill="${g}" stroke="${ln}" stroke-width="2"/><path d="M-12 -204 l7 0 M5 -204 l7 0" stroke="#292524" stroke-width="3" stroke-linecap="round"/><path d="M-1 -198 l-2 8 l5 0" stroke="${ln}" stroke-width="1.5" fill="none"/><path d="M-7 -184 Q0 -180 7 -184" stroke="#44403c" stroke-width="2" fill="none"/><rect x="-5" y="-176" width="10" height="20" rx="3" fill="#78716c" stroke="${ln}"/>
 ${Array.from({length:26},(_,k)=>`<circle cx="${-70+((k*37)%140)}" cy="${-40-((k*53)%110)}" r="1.5" fill="#44403c" opacity=".45"/>`).join('')}</g>`}
const jarG=(x,y,tilt)=>`<g transform="translate(${r1(x)},${r1(y)}) rotate(${r1(tilt)})"><path d="M-20 -30 Q-32 -4 -22 22 Q0 30 22 22 Q32 -4 20 -30Z" fill="#c2410c" stroke="#7c2d12" stroke-width="3"/><path d="M-12 -30 L-14 -42 L14 -42 L12 -30Z" fill="#9a3412" stroke="#7c2d12" stroke-width="2"/><path d="M-22 -4 Q0 4 22 -4" stroke="#fdba74" stroke-width="3" fill="none"/><ellipse cx="0" cy="-42" rx="14" ry="4" fill="#0ea5e9"/></g>`;
function statue(id){const W=760,H=400,GY=300,SX0=560,SP=46,HX0=96;
 let si=0,miss=0,mm=0,busy=true,done=false,t=0,sx=SX0,people=1,back=false,wet=0,pullD=0,pulling=false,px0=0,walk=0,run=null,shake=0,dragP=null,dxy=[0,0],jar=null,pour=0,drops=[];
 const S_=[['one','One person: drag the rope to pull, and see what happens.','شَخْصٌ وَاحِدٌ: اسْحَبِ الْحَبْلَ، وَشَاهِدْ مَاذَا يَحْدُثُ.'],['add','Drag more people onto the rope, then pull the rope. Make the force big enough!','اسْحَبْ أُنَاسًا أَكْثَرَ إِلَى الْحَبْلِ، ثُمَّ اسْحَبِ الْحَبْلَ. اجْعَلِ الْقُوَّةَ كَافِيَةً!'],['dir','Someone is pulling the wrong way! Drag him to the front rope, then pull the rope.','شَخْصٌ يَسْحَبُ فِي الِاتِّجَاهِ الْخَطَأِ! اسْحَبْهُ إِلَى الْحَبْلِ الْأَمَامِيِّ، ثُمَّ اسْحَبِ الْحَبْلَ.'],['wet','Drag the water jar and sprinkle water on the sand in front of the sled.','اسْحَبْ جَرَّةَ الْمَاءِ، وَرُشَّ الْمَاءَ عَلَى الرَّمْلِ أَمَامَ الزَّلَّاجَةِ.'],['few','Now only 3 people are pulling. Pull the rope on the wet sand.','الْآنَ ثَلَاثَةُ أَشْخَاصٍ فَقَطْ يَسْحَبُونَ. اسْحَبِ الْحَبْلَ عَلَى الرَّمْلِ الْمُبْتَلِّ.']];
 const K=()=>(S_[si]||[])[0];const NEED=()=>wet>.5?3:6;const force=()=>people-(back?2:0);
 const BENCH=n=>Array.from({length:n},(_,i)=>[150+i*62,388]);
 const benchN=()=>K()==='add'?Math.max(0,8-people):0;
 const ropeY=GY-64,front=()=>sx-130,hx=()=>Math.min(HX0,front()-people*SP-30)-pullD;
 const sv=labShell(id,W,H);
 $('lbg').innerHTML=`<defs><linearGradient id="gGranite" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6d3d1"/><stop offset=".5" stop-color="#a8a29e"/><stop offset="1" stop-color="#78716c"/></linearGradient></defs>`+skyRect(W,GY,.45,'st')+sunG(470,52,22,true)+pyrG(300,GY-40,200,120)+pyrG(430,GY-40,140,84)+palmG(700,GY-30,.45)+`<rect y="${GY-40}" width="${W}" height="${H-GY+40}" fill="url(#gSand)"/><path d="M0 ${GY-40} Q200 ${GY-52} 400 ${GY-42} T${W} ${GY-44} L${W} ${GY-30} L0 ${GY-30}Z" fill="#f2d38d"/>`;
 const scene=()=>{let a='';
  if(wet>0)a+=`<path d="M30 ${GY-8} L${r1(30+(front()+10-30)*wet)} ${GY-8} L${r1(30+(front()+10-30)*wet)} ${GY+14} L30 ${GY+14}Z" fill="#a8733a" opacity=".6"/><path d="M30 ${GY-8} L${r1(30+(front()+10-30)*wet)} ${GY-8}" stroke="#bae6fd" stroke-width="2" opacity=".8"/>`;
  const tens=pullD/70;a+=`<path d="M${front()} ${GY-16} Q${(front()+hx())/2} ${r1(ropeY+16-tens*16)} ${hx()} ${ropeY}" stroke="#a16207" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  a+=colossusG(sx,GY,shake);
  if(back)a+=`<path d="M${sx+96} ${GY-16} L${sx+136} ${ropeY+4}" stroke="#a16207" stroke-width="6" stroke-linecap="round"/>`+personG(sx+150,GY,.72,{kilt:1,cloth:'#f8fafc',arm:80,lean:12+tens*8,face:'strain'});
  const lean=pulling||run?16+tens*10:4,st=run?Math.sin(walk):0;
  for(let i=0;i<people;i++){const x=front()-26-i*SP-(pullD*.5);a+=personG(x,GY,.72,{kilt:1,cloth:i%2?'#f8fafc':null,hair:'#111827',skin:['#b07a4a','#9c6b3f','#c68642'][i%3],flip:1,arm:72,lean,step:st*(i%2?1:-1),face:pulling||run?'strain':'happy'})}
  a+=`<g transform="translate(${hx()},${ropeY})"><circle r="14" fill="none" stroke="#a16207" stroke-width="6"/>${!busy&&(K()==='one'||K()==='add'||K()==='dir'||K()==='few')?ring(0,0,24):''}</g>`;
  BENCH(benchN()).forEach((b,i)=>{if(dragP===i)return;a+=personG(b[0],b[1],.46,{kilt:1,hair:'#111827',skin:'#a87444',arm:10})});
  if(dragP!=null)a+=personG(dxy[0],dxy[1]+50,.72,{kilt:1,hair:'#111827',skin:'#a87444',flip:1,arm:40,face:'oh'});
  if(K()==='wet'||jar||pour>0){const j=jar||[700,368];a+=jarG(j[0],j[1],pour>0?-70:0);drops.forEach(d=>{a+=`<path d="M${r1(d.x)} ${r1(d.y)} q-3 5 0 8 q3 -3 0 -8Z" fill="#0ea5e9"/>`})}
  const f=force(),need=NEED();a+=`<g transform="translate(26,22)"><rect x="-8" y="-8" width="204" height="70" rx="10" fill="#fff" opacity=".9"/><text x="0" y="8" font-size="13" font-weight="900" fill="#334155">pulling force</text><rect y="16" width="188" height="20" rx="8" fill="#e2e8f0"/><rect y="16" width="${r1(Math.max(0,Math.min(188,f/8*188)))}" height="20" rx="8" fill="${f>=need?'#22c55e':'#f59e0b'}"/><line x1="${r1(need/8*188)}" y1="10" x2="${r1(need/8*188)}" y2="42" stroke="#ef4444" stroke-width="4"/><text x="${r1(need/8*188)}" y="56" text-anchor="middle" font-size="11" font-weight="900" fill="#b91c1c">force needed</text></g>`;
  if(mm>=2&&!busy){const k=K();if(k==='add'&&benchN())a+=ring(BENCH(1)[0][0],BENCH(1)[0][1]-36,32);if(k==='dir'&&back)a+=ring(sx+150,GY-60,44);if(k==='wet')a+=ring(700,350,40)}
  $('llay').innerHTML=a};
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][1],S_[si][2]).then(()=>{busy=false})};
 const setup=()=>{const k=K();if(k==='add')people=1;if(k==='dir'){people=7;back=true;sx=SX0}if(k==='wet'){people=0;back=false;sx=SX0}if(k==='few'){people=3;sx=SX0}};
 const next=()=>{si++;busy=true;if(si>=S_.length)return end();return wait(300).then(()=>{setup();return mis()})};
 const bad=t_=>{miss++;mm++;SFX.bad();busy=true;return talk(t_).then(()=>{busy=false})};
 const fact=(en,ar)=>{SFX.good();return factLine('fb',en,ar).then(next)};
 frames(dt=>{t+=dt;if(run){run.t+=dt;walk+=dt*9;const k=Math.min(1,run.t/run.T);
   if(run.ok){sx=run.x0-110*(1-Math.pow(1-k,2));pullD=Math.max(0,pullD-dt*120)}else{shake=Math.sin(run.t*60)*2.5*(1-k);pullD=Math.max(0,run.d*(1-k))}
   if(k>=1){const r=run;run=null;shake=0;pullD=0;r.cb()}}
  if(pour>0){pour-=dt;const j=jar||[700,368];if(Math.random()<.6)drops.push({x:j[0]-34+Math.random()*10,y:j[1]-40,vy:40});wet=Math.min(1,wet+dt*.8)}
  drops.forEach(d=>{d.vy+=500*dt;d.y+=d.vy*dt});drops=drops.filter(d=>d.y<GY+6);
  scene()});
 const tryPull=()=>{const k=K();const d=pullD;
  if(d<20){pullD=0;return}
  if(k==='wet'){pullD=0;return bad('First sprinkle water on the sand.')}
  busy=true;const ok=force()>=NEED();play('whoosh',.2);
  run={t:0,T:ok?2.2:.8,ok,x0:sx,d,cb:()=>{
   if(k==='one')return fact('One person cannot move a giant stone statue. The force is too small.','لَا يَسْتَطِيعُ شَخْصٌ وَاحِدٌ تَحْرِيكَ تِمْثَالٍ حَجَرِيٍّ ضَخْمٍ. الْقُوَّةُ صَغِيرَةٌ جِدًّا.');
   if(k==='add')return ok?fact('Many people combined their small forces into one large force!','جَمَعَ أُنَاسٌ كَثِيرُونَ قُوَاهُمُ الصَّغِيرَةَ فِي قُوَّةٍ وَاحِدَةٍ كَبِيرَةٍ!'):bad('Not enough force yet. Add more people!');
   if(k==='dir')return ok?fact('Everyone pulls in the same direction, so the forces combine.','الْجَمِيعُ يَسْحَبُونَ فِي اتِّجَاهٍ وَاحِدٍ، فَتَجْتَمِعُ الْقُوَى.'):bad('The man at the back pulls the other way. Move him to the front!');
   if(k==='few')return fact('On slippery wet sand, less force is needed to move the statue!','عَلَى الرَّمْلِ الْمُبْتَلِّ الزَّلِقِ، تَلْزَمُ قُوَّةٌ أَقَلُّ لِتَحْرِيكِ التِّمْثَالِ!')}}};
 let what=null;
 dragSvg(sv,{down:p=>{if(busy||done||run)return false;const k=K();
   if(k!=='wet'&&people>0&&Math.hypot(p.x-hx(),p.y-ropeY)<40){what='rope';px0=p.x;pulling=true;return true}
   if(k==='add'){const bi=BENCH(benchN()).findIndex(b=>Math.abs(p.x-b[0])<28&&p.y>b[1]-76&&p.y<b[1]+6);if(bi>=0){what='p';dragP=bi;dxy=[p.x,p.y];return true}}
   if(k==='dir'&&back&&Math.abs(p.x-(sx+150))<40&&p.y>GY-120&&p.y<GY+10){what='b';back=false;dragP=99;dxy=[p.x,p.y];return true}
   if(k==='wet'&&Math.hypot(p.x-700,p.y-350)<46){what='j';jar=[p.x,p.y];return true}
   return false},
  move:p=>{if(what==='rope')pullD=clampN(px0-p.x,0,70);else if(what==='j')jar=[clampN(p.x,40,W-40),clampN(p.y,120,H-20)];else if(what)dxy=[p.x,p.y]},
  up:p=>{const w=what;what=null;
   if(w==='rope'){pulling=false;return tryPull()}
   if(w==='p'){dragP=null;if(p.y<GY+16&&p.y>GY-150&&p.x<front()&&p.x>30){people=Math.min(8,people+1);SFX.click()}else bad('Drop the person on the rope, in front of the statue.');return}
   if(w==='b'){dragP=null;if(p.x<front()&&p.y<GY+16&&p.y>GY-150){people=Math.min(8,people+1);SFX.good()}else{back=true;bad('Drop him on the front rope, with the others.')}return}
   if(w==='j'){if(p.x<front()&&p.x>40&&p.y<GY+30&&p.y>GY-160){jar=[clampN(p.x,80,front()),GY-60];pour=1.3;busy=true;SFX.good();wait(1500).then(()=>{jar=null;wet=1;return fact('The wet sand in front of the sled is more slippery now.','الرَّمْلُ الْمُبْتَلُّ أَمَامَ الزَّلَّاجَةِ أَصْبَحَ أَكْثَرَ انْزِلَاقًا.')})}else{jar=null;bad('Sprinkle the water on the sand in front of the sled.')}}}});
 const end=()=>{done=true;askBtns('fb','How did the ancient Egyptians move giant stone statues?','كَيْفَ نَقَلَ الْمِصْرِيُّونَ الْقُدَمَاءُ التَّمَاثِيلَ الْحَجَرِيَّةَ الضَّخْمَةَ؟',[['By combining forces and making the sand slippery with water.','بِتَجْمِيعِ الْقُوَى، وَجَعْلِ الرَّمْلِ زَلِقًا بِالْمَاءِ.'],['By one strong man pulling on dry sand.','بِرَجُلٍ وَاحِدٍ قَوِيٍّ يَسْحَبُ عَلَى رَمْلٍ جَافٍّ.'],['By pulling in different directions.','بِالسَّحْبِ فِي اتِّجَاهَاتٍ مُخْتَلِفَةٍ.']],f=>{if(!f)miss++;endLab(id,miss,'You moved the giant statue like the ancient Egyptians!','حَرَّكْتَ التِّمْثَالَ الضَّخْمَ مِثْلَ الْمِصْرِيِّينَ الْقُدَمَاءِ!')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy||run)return{t:'wait'};const k=K();
  if(k==='add'&&force()<NEED()){const b=BENCH(benchN())[0];return{t:'drag',from:[b[0],b[1]-30],to:[front()-60,GY-40]}}
  if(k==='dir'&&back)return{t:'drag',from:[sx+150,GY-50],to:[front()-60,GY-40]};
  if(k==='wet')return{t:'drag',from:[700,350],to:[300,GY-60]};
  return{t:'drag',from:[hx(),ropeY],to:[hx()-60,ropeY]}};
 window.__st=()=>({si,k:K(),miss,busy,people,back,wet,sx:r1(sx)});
 setup();scene();talk('Moving a giant stone statue needs a very large force. Let\'s try!').then(mis)}

/* ---------- Bonus: rain on Egypt ---------- */
const cropG=(x,y,s,g)=>{const c=g>0?'#22c55e':'#a3a35a',d=g>0?'#15803d':'#7c7c3a';return `<g transform="translate(${r1(x)},${y}) scale(${r1(s*(.75+.25*g))})"><path d="M0 0 L0 -30" stroke="${d}" stroke-width="3"/><path d="M0 -10 Q-14 -18 -16 -6 Q-7 -4 0 -10Z M0 -18 Q14 -26 16 -14 Q7 -12 0 -18Z M0 -28 Q-9 -40 0 -42 Q9 -40 0 -28Z" fill="${c}"/></g>`};
function bshow(id){const W=760,H=390,GY=222,MID=380,CL=[[190,66],[570,66]];
 let si=0,miss=0,mm=0,busy=true,done=false,t=0,rain=[0,0],drops=[],puddle=[0,0],front=[0,0],dry=[0,0],grow=[0,0],valve=0,vOn=false,green=0,emit=[];
 const S_=[['L','Tap the left cloud to make it rain on the Nile silt farm.','اضْغَطِ السَّحَابَةَ الْيُسْرَى لِتُمْطِرَ عَلَى مَزْرَعَةِ طَمْيِ النِّيلِ.'],['R','Tap the right cloud to make it rain on the desert sand.','اضْغَطِ السَّحَابَةَ الْيُمْنَى لِتُمْطِرَ عَلَى رَمْلِ الصَّحْرَاءِ.'],['D','Desert farms need special methods to save water. Tap the water pipe to water each plant.','تَحْتَاجُ مَزَارِعُ الصَّحْرَاءِ إِلَى طُرُقٍ خَاصَّةٍ لِتَوْفِيرِ الْمَاءِ. اضْغَطْ أُنْبُوبَ الْمَاءِ لِتَسْقِيَ كُلَّ نَبَاتٍ.']];
 const K=()=>(S_[si]||[])[0];
 const PL=Array.from({length:6},(_,i)=>466+i*52),VX=420,VY=GY-26;
 const sv=labShell(id,W,H);
 $('lbg').innerHTML=skyRect(W,GY,.42,'rn')+sunG(380,48,20,true)
  +`<path d="M${MID+120} ${GY} Q${MID+200} ${GY-70} ${MID+280} ${GY-30} Q${MID+330} ${GY-82} ${W} ${GY-40} L${W} ${GY} Z" fill="#e2a947"/><path d="M${MID} ${GY} Q${MID+80} ${GY-36} ${MID+170} ${GY-8} L${MID+170} ${GY} Z" fill="#ecbd62"/>`
  +palmG(30,GY-4,.42)+palmG(330,GY-2,.36)
  +`<svg x="0" y="${GY}" width="${MID}" height="${H-GY}" viewBox="0 ${GY} ${MID} ${H-GY}"><rect x="0" y="${GY}" width="${MID}" height="${H-GY}" fill="#4a3628"/>${grains(0,GY,MID,H-GY,0,2)}</svg><svg x="${MID}" y="${GY}" width="${W-MID}" height="${H-GY}" viewBox="${MID} ${GY} ${W-MID} ${H-GY}"><rect x="${MID}" y="${GY}" width="${W-MID}" height="${H-GY}" fill="#f1cd80"/>${grains(MID,GY,W-MID,H-GY,1,3)}</svg>`
  +`<rect x="0" y="${GY-8}" width="${MID}" height="10" fill="#3f6212"/><path d="M0 ${GY-6} L52 ${GY-6} L44 ${GY+4} L0 ${GY+4}Z" fill="#0ea5e9"/>`
  +`<line x1="${MID}" y1="${GY}" x2="${MID}" y2="${H}" stroke="#1e293b" stroke-width="3" stroke-dasharray="6 5" opacity=".5"/>`;
 const scene=()=>{let a='';
  if(front[0]>0)a+=`<rect x="52" y="${GY}" width="${MID-52}" height="${r1(front[0])}" fill="#0369a1" opacity="${r1(.35*(1-dry[0]*.3))}"/>`;
  if(front[1]>0)a+=`<rect x="${MID}" y="${GY}" width="${W-MID}" height="${r1(front[1])}" fill="#0369a1" opacity="${r1(.32*(1-dry[1]))}"/>`;
  emit.forEach(e=>{if(e.r>0)a+=`<ellipse cx="${e.x+5}" cy="${GY+6}" rx="${r1(e.r)}" ry="${r1(e.r*.8)}" fill="#0369a1" opacity=".35"/>`});
  if(puddle[0]>0)a+=`<ellipse cx="200" cy="${GY-2}" rx="${r1(140*puddle[0])}" ry="6" fill="#38bdf8" opacity=".85"/>`;
  if(puddle[1]>0)a+=`<ellipse cx="570" cy="${GY-14}" rx="${r1(120*puddle[1])}" ry="5" fill="#38bdf8" opacity=".8"/>`;
  for(let i=0;i<6;i++)a+=cropG(80+i*48,GY-6,1,grow[0]>0?grow[0]:si>0?1:0);
  PL.forEach((x,i)=>{a+=cropG(x,GY-2,.95,i<green?1:0)});
  a+=`<g><path d="M${VX} ${GY-4} L${W-12} ${GY-4}" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>${PL.map(x=>`<rect x="${x+7}" y="${GY-9}" width="7" height="8" rx="2" fill="#0f172a"/>`).join('')}<g transform="translate(${VX},${VY})"><rect x="-6" y="0" width="12" height="24" fill="#334155"/><g transform="rotate(${r1(valve)})"><circle r="14" fill="none" stroke="#dc2626" stroke-width="5"/><path d="M-14 0 L14 0 M0 -14 L0 14" stroke="#dc2626" stroke-width="4"/><circle r="4" fill="#7f1d1d"/></g></g>${K()==='D'&&!busy&&mm>=1?ring(VX,VY,26):''}</g>`;
  emit.forEach(e=>{if(e.on){const ph=(t*1.8+e.x*.01)%1;a+=`<path d="M${e.x+10} ${r1(GY-4+ph*7)} q-3 5 0 7 q3 -2 0 -7Z" fill="#0ea5e9"/>`}});
  CL.forEach((c,i)=>{a+=`<g transform="translate(${c[0]},${c[1]+Math.sin(t*1.2+i)*3})">${cloudG(0,0,1.15)}${rain[i]?`<path d="M-50 22 Q0 34 50 22" stroke="#64748b" stroke-width="3" fill="none" opacity=".5"/>`:''}</g>`;if(!busy&&((K()==='L'&&i===0)||(K()==='R'&&i===1))&&mm>=1)a+=ring(c[0],c[1],64)});
  drops.forEach(d=>{a+=`<path d="M${r1(d.x)} ${r1(d.y)} l-3 9" stroke="#60a5fa" stroke-width="3" stroke-linecap="round"/>`});
  a+=`${pill(190,H-14,'Nile silt farm','#fff','#5e4532',14)}${pill(570,H-14,'desert sand farm','#78350f','#fde68a',14)}`;
  $('llay').innerHTML=a};
 frames(dt=>{t+=dt;for(let i=0;i<2;i++)if(rain[i]>0){rain[i]-=dt;for(let k=0;k<5;k++)drops.push({x:CL[i][0]-70+Math.random()*140,y:CL[i][1]+24,i})}
  drops.forEach(d=>{d.y+=560*dt});drops=drops.filter(d=>d.y<(d.i?GY-12:GY-4));
  if(vOn){valve+=dt*220}
  scene()});
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][1],S_[si][2]).then(()=>{busy=false})};
 const anim=(sec,f)=>new Promise(r=>{let e=0;const tk=actTok;(function st(){if(tk!==actTok)return;e+=1/30;f(Math.min(1,e/sec));if(e<sec)later(st,33);else r()})()});
 const next=()=>{si++;busy=true;if(si>=S_.length)return end();return wait(300).then(mis)};
 const bad=t_=>{miss++;mm++;SFX.bad();busy=true;return talk(t_).then(()=>{busy=false})};
 const rainOn=i=>{busy=true;SFX.click();rain[i]=2.4;
  if(i===0)return anim(2.6,k=>{puddle[0]=Math.min(1,k*1.2);front[0]=18*k;grow[0]=k}).then(()=>anim(2.4,k=>{puddle[0]=1-k*.2;front[0]=18+6*k})).then(()=>{SFX.good();return factLine('fb','The water stays a long time on the Nile silt. Plants find water and food.','يَبْقَى الْمَاءُ مُدَّةً طَوِيلَةً عَلَى طَمْيِ النِّيلِ، فَتَجِدُ النَّبَاتَاتُ الْمَاءَ وَالْغِذَاءَ.')}).then(next);
  return anim(2.6,k=>{puddle[1]=Math.max(0,Math.min(.35,k*.6)-k*.3);front[1]=150*k}).then(()=>anim(2.2,k=>{puddle[1]=0;dry[1]=k})).then(()=>{front[1]=0;SFX.good();return factLine('fb','The water soaks into the desert sand very quickly, and the ground dries.','يَتَسَرَّبُ الْمَاءُ فِي رَمْلِ الصَّحْرَاءِ بِسُرْعَةٍ كَبِيرَةٍ، وَتَجِفُّ الْأَرْضُ.')}).then(next)};
 const valveOn=()=>{busy=true;SFX.click();vOn=true;emit=PL.map(x=>({x,on:0,r:0}));
  return anim(3.4,k=>{emit.forEach((e,i)=>{const s=k*6.4-i*.9;e.on=s>0?1:0;e.r=Math.max(0,Math.min(16,s*14))});green=Math.min(6,Math.floor(k*6.6))}).then(()=>{vOn=false;green=6;SFX.good();return factLine('fb','Drip pipes give water to each plant, so no water is lost.','تُعْطِي أَنَابِيبُ التَّنْقِيطِ الْمَاءَ لِكُلِّ نَبَاتٍ، فَلَا يَضِيعُ الْمَاءُ.')}).then(next)};
 dragSvg(sv,{tap:p=>{if(busy||done)return;const k=K();
  const c=CL.findIndex(q=>Math.abs(p.x-q[0])<100&&Math.abs(p.y-q[1])<60);
  const pipe=(Math.abs(p.x-VX)<40&&Math.abs(p.y-VY)<40)||(p.x>VX&&p.y>GY-30&&p.y<GY+14);
  if(c>=0){if((k==='L'&&c===0)||(k==='R'&&c===1))return rainOn(c);return bad(k==='D'?'Now use the water pipe.':'Try the other cloud first.')}
  if(pipe){if(k==='D')return valveOn();return bad('Not yet! First make it rain.')}}});
 const end=()=>{done=true;askBtns('fb','Why does the desert ground dry quickly after rain?','لِمَاذَا تَجِفُّ أَرْضُ الصَّحْرَاءِ بِسُرْعَةٍ بَعْدَ الْمَطَرِ؟',[['The sand particles are large with wide spaces, so water soaks in quickly.','حُبَيْبَاتُ الرَّمْلِ كَبِيرَةٌ وَمَسَافَاتُهَا وَاسِعَةٌ، فَيَتَسَرَّبُ الْمَاءُ بِسُرْعَةٍ.'],['The sand particles are small with narrow spaces.','حُبَيْبَاتُ الرَّمْلِ صَغِيرَةٌ وَمَسَافَاتُهَا ضَيِّقَةٌ.'],['The desert has no sun.','الصَّحْرَاءُ لَيْسَ فِيهَا شَمْسٌ.']],f=>{if(!f)miss++;endLab(id,miss,'You saw how water acts on silt and on sand!','رَأَيْتَ كَيْفَ يَتَصَرَّفُ الْمَاءُ عَلَى الطَّمْيِ وَعَلَى الرَّمْلِ!')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy)return{t:'wait'};const k=K();if(k==='L')return{t:'tap',at:CL[0]};if(k==='R')return{t:'tap',at:CL[1]};return{t:'tap',at:[VX,VY]}};
 window.__st=()=>({si,k:K(),miss,busy});
 scene();talk('Let\'s make it rain on Egypt and watch the soil!').then(mis)}
/* ---------- Chapter 8 learn cards, drawn with the lab pieces (funnel bottles, magnifier, colossus, people) ---------- */
const C8DEF=()=>(typeof KDEFS!=='undefined'?KDEFS:'')+`<defs><linearGradient id="gGranite" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6d3d1"/><stop offset=".5" stop-color="#a8a29e"/><stop offset="1" stop-color="#78716c"/></linearGradient><linearGradient id="c8Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4f4"/><stop offset="1" stop-color="#fde7b0"/></linearGradient><linearGradient id="c8Sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d08a"/><stop offset="1" stop-color="#d9a85a"/></linearGradient></defs>`;
const c8Desert=(W,H,GY)=>`<rect width="${W}" height="${GY}" fill="url(#c8Sky)"/><path d="M380 ${GY} L450 ${GY-58} L520 ${GY}Z" fill="#e8c27a" opacity=".7"/><path d="M450 ${GY-58} L520 ${GY} L462 ${GY}Z" fill="#c99a4f" opacity=".7"/><path d="M500 ${GY} L548 ${GY-38} L596 ${GY}Z" fill="#e8c27a" opacity=".6"/><rect y="${GY}" width="${W}" height="${H-GY}" fill="url(#c8Sand)"/>${Array.from({length:40},(_,i)=>`<circle cx="${(i*67)%W+5}" cy="${GY+6+(i*13)%(H-GY-8)}" r="${1.5+(i%3)}" fill="#b7791f" opacity=".45"/>`).join('')}`;
const c8Statue=(x,GY,s)=>`<g transform="translate(${x},${GY}) scale(${s})">${colossusG(0,0,0)}</g>`;
const c8Pull=(xs,GY,s,face,lean=14)=>xs.map((x,i)=>personG(x,GY,s,{kilt:1,cloth:i%2?'#f8fafc':null,hair:'#111827',skin:['#b07a4a','#9c6b3f','#c68642'][i%3],flip:1,arm:72,lean,step:(i%2?4:-4),face})).join('');
const c8Rope=(x1,x2,GY,s)=>`<path d="M${x1} ${GY-12*s/.72} L${x2} ${r1(GY-64*s/.72)}" stroke="#a16207" stroke-width="${r1(6*s/.72)}" stroke-linecap="round"/>`;
const arrowL=(x,y,len,c,th)=>`<path d="M${x} ${y-th/2} L${x-len+16} ${y-th/2} L${x-len+16} ${y-th*1.3} L${x-len} ${y} L${x-len+16} ${y+th*1.3} L${x-len+16} ${y+th/2} L${x} ${y+th/2}Z" fill="${c}" stroke="#fff" stroke-width="2"/>`;
const c8Lens=(cx,cy,big)=>{const v=(big?zoomSand():zoomSilt())+(big?`<path d="M-6 -62 Q-22 -26 -2 -12 Q18 6 -6 28 L-10 62" stroke="#0ea5e9" stroke-width="6" fill="none" stroke-dasharray="3 8" stroke-linecap="round"/>`:`<path d="M-62 -48 Q-30 -58 0 -50 T62 -48 L62 -64 L-62 -64Z" fill="#38bdf8" opacity=".85"/>`);return `<g transform="translate(${cx},${cy}) scale(1.62)">${magG(0,0,v)}</g>`};
const c8Tray=(x,big)=>`<g transform="translate(${x},212) scale(1.15) translate(${-x},-212)">${soilTray(x,212,big)}</g>`;
function soilCard(k){
 const D=C8DEF(),WS2=(W,H,b)=>WS(W,H,D+b);
 switch(k){
 case 'particles':{const W=640,H=290;return WS2(W,H,`<rect width="${W}" height="${H}" fill="#f8fafc"/>${c8Lens(170,118,1)}${c8Lens(470,118,0)}${pill(150,276,'sand: large, wide spaces','#92400e','#fff',15)}${pill(440,276,'clay: small, narrow spaces','#1e3a8a','#fff',15)}`)}
 case 'clay':case 'sand':{const W=640,H=290,big=k==='sand',c=big?'#92400e':'#1e3a8a',bg=big?'#fffbeb':'#eff6ff';
  const rows=big?[['texture: rough',80],['particles: large',120],['spaces: large and wide',160],['water soaks in quickly',200],['holds water and nutrients: low',240]]:[['texture: smooth',80],['particles: small and fine',120],['spaces: small and narrow',160],['water soaks in slowly',200],['holds water and nutrients: high',240]];
  return WS2(W,H,`<rect width="${W}" height="${H}" fill="${bg}"/><rect x="14" y="14" width="262" height="262" rx="18" fill="#fff" stroke="${c}" stroke-opacity=".2"/>${c8Tray(145,big)}<g transform="translate(150,128) scale(1.05)">${magG(0,0,big?zoomSand():zoomSilt())}</g>${pill(145,40,big?'sandy soil (desert sand)':'clay soil (Nile silt)','#fff',c,16)}${rows.map(([t,y])=>pill(450,y,t,c,'#fff',15)).join('')}`)}
 case 'bottles':{const W=640,H=300;return WS2(W,H,`<rect width="${W}" height="${H}" fill="#f8fafc"/><rect y="282" width="${W}" height="18" fill="#e2e8f0"/><g transform="translate(0,-112)">${funnelBottle(170,{soil:'sand',gz:1,w:0},0)}${funnelBottle(470,{soil:'silt',gz:1,w:0},0)}</g>${pill(170,24,'sand','#92400e','#fffbeb',16)}${pill(470,24,'silt','#1e3a8a','#eff6ff',16)}${stopwatchG(320,104,30,0,false)}${pill(320,160,'stopwatch','#334155','#fff',13)}${gauzeG(306,222)}${gauzeG(334,216)}<g transform="translate(320,236)"><ellipse rx="16" ry="6" fill="none" stroke="#a16207" stroke-width="4"/></g>${pill(320,268,'gauze + rubber band','#334155','#fff',13)}`)}
 case 'result':{const W=640,H=300;return WS2(W,H,`<rect width="${W}" height="${H}" fill="#f8fafc"/><rect y="282" width="${W}" height="18" fill="#e2e8f0"/><g transform="translate(0,-112)">${funnelBottle(170,{soil:'sand',gz:1,w:104,wet:1,drip:1,fast:1},.35)}${funnelBottle(470,{soil:'silt',gz:1,w:18,wet:.3,p:15,drip:1},.6)}</g>${pill(170,24,'water passes quickly','#92400e','#fffbeb',15)}${pill(470,24,'water stays on the surface','#1e3a8a','#eff6ff',15)}`)}
 case 'statue':{const W=640,H=290,GY=240;return WS2(W,H,`<rect width="${W}" height="${GY}" fill="#e9d6ab"/>${Array.from({length:6},(_,r)=>`<line x1="0" y1="${60+r*30}" x2="${W}" y2="${60+r*30}" stroke="#c9b07a" stroke-width="2"/>`).join('')}${[0,1,2].map(j=>`<g transform="translate(${40+j*200},62)" fill="none" stroke="#9a7b4a" stroke-width="3" opacity=".75"><path d="M0 40 L60 30 M8 40 l4 -14 l6 14 M22 38 l4 -14 l6 14 M36 36 l4 -14 l6 14"/><circle cx="12" cy="22" r="3"/><circle cx="26" cy="20" r="3"/><circle cx="40" cy="18" r="3"/><path d="M62 36 L62 10 Q72 0 82 10 L82 36 Z M56 38 L90 38"/></g>`).join('')}<rect y="${GY}" width="${W}" height="${H-GY}" fill="url(#c8Sand)"/>${c8Statue(470,GY,.8)}${c8Rope(366,50,GY,.66)}${c8Pull([334,270,206,142,78],GY,.66,'strain')}${pill(320,30,'drawings on temple walls show how they did it','#7c2d12','#fff7ed',15)}`)}
 case 'sledhard':{const W=640,H=290,GY=240;return WS2(W,H,`${c8Desert(W,H,GY)}${c8Statue(430,GY,.8)}${c8Rope(326,218,GY,.8)}${personG(200,GY,.8,{kilt:1,hair:'#111827',skin:'#9c6b3f',flip:1,arm:72,lean:14,step:-4,face:'strain'})}<g fill="none" stroke="#dc2626" stroke-width="7" stroke-linecap="round"><path d="M548 62 L584 98 M584 62 L548 98"/></g>${pill(200,40,'one person: the statue does not move','#991b1b','#fef2f2',15)}${pill(575,200,'wooden sled','#7c2d12','#fff7ed',14)}${pill(320,276,'dry, rough sand: hard to pull','#7c2d12','#fff7ed',14)}`)}
 case 'combineF':{const W=640,H=290,GY=240;return WS2(W,H,`${c8Desert(W,H,GY)}${[0,1,2,3].map(i=>arrowL(116,64+i*22,64,'#f59e0b',7)).join('')}${pill(75,40,'small forces','#b45309','#fff',14)}<text x="140" y="104" font-size="34" font-weight="900" fill="#7c3aed">=</text>${arrowL(400,110,220,'#7c3aed',18)}${pill(290,80,'one large force','#5b21b6','#fff',15)}${c8Statue(530,GY,.72)}${c8Rope(436,96,GY,.6)}${c8Pull([406,348,290,232,174,116],GY,.6,'strain')}${pill(320,276,'many people pull in the same direction','#166534','#f0fdf4',15)}`)}
 case 'slippery':{const W=640,H=290,GY=240;return WS2(W,H,`${c8Desert(W,H,GY)}<path d="M150 ${GY} Q250 ${GY-4} 362 ${GY} L362 ${GY+16} Q250 ${GY+20} 150 ${GY+14}Z" fill="#8a5a22" opacity=".55"/>${[0,1,2,3,4].map(i=>`<ellipse cx="${180+i*40}" cy="${GY+5}" rx="12" ry="3" fill="#7dd3fc" opacity=".7"/>`).join('')}${c8Statue(460,GY,.75)}${personG(222,GY,.8,{kilt:1,hair:'#111827',skin:'#b07a4a',arm:40,lean:6,face:'happy'})}${jarG(282,GY-66,70)}${Array.from({length:6},(_,i)=>`<path d="M${308+i*2} ${GY-58+i*9} q-3 5 0 7 q3 -2 0 -7Z" fill="#0ea5e9"/>`).join('')}${pill(140,272,'wet sand: more slippery','#1e3a8a','#eff6ff',14)}${pill(160,40,'water in front of the sled','#1e3a8a','#eff6ff',15)}${pill(160,80,'less force needed','#166534','#f0fdf4',15)}`)}
 }return ''}
Object.assign(ACTS,{soak,sorter,statue,bshow});
