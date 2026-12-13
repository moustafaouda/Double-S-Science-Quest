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

/* ---------- shared pieces for the wind labs: a stand fan with its own knob, wind you can see, a sail car ---------- */
/* stand fan facing right; x,y = floor under the base; ang = blade angle; w = blade speed (deg/s); lvl = knob 0,1,2 */
function fanStand(x,y,s,ang,w,lvl,pole=44){const bl=k=>`<path d="M0 -6 C14 -22 44 -34 54 -16 C50 -4 22 4 0 6Z" fill="url(#gFanB)" stroke="#1e40af" stroke-width="1.5" transform="rotate(${r1(ang+k)})"/>`;const blur=Math.min(.32,Math.abs(w)/2800),A=[-60,0,60],hy=-(40+pole+60);
 return `<g transform="translate(${r1(x)},${r1(y)}) scale(${s})">${shadowE(0,2,70,10)}<rect x="-62" y="-44" width="124" height="40" rx="12" fill="url(#kSteel)" stroke="#475569" stroke-width="2"/><ellipse cx="0" cy="-4" rx="66" ry="9" fill="#64748b"/>
 <rect x="-6" y="${hy}" width="12" height="${-hy-40}" rx="5" fill="url(#kSteel)" stroke="#64748b"/>
 <g transform="translate(-34,-24)"><circle r="6" fill="${lvl?'#22c55e':'#7f1d1d'}"/>${lvl?'<circle r="11" fill="#22c55e" opacity=".3"/>':''}</g>
 <g transform="translate(26,-20)"><path d="M-31 2 A31 31 0 0 1 31 2" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/>${['0','1','2'].map((t,i)=>`<text x="${r1(Math.sin(A[i]*Math.PI/180)*24)}" y="${r1(-Math.cos(A[i]*Math.PI/180)*24+5)}" text-anchor="middle" font-size="13" font-weight="900" fill="${i===lvl?'#16a34a':'#334155'}">${t}</text>`).join('')}<circle r="13" fill="#1e293b" stroke="#cbd5e1" stroke-width="3"/><line x1="0" y1="0" x2="0" y2="-11" stroke="#facc15" stroke-width="5" stroke-linecap="round" transform="rotate(${A[lvl]})"/></g>
 <g transform="translate(0,${hy}) scale(.8,1)"><ellipse cx="-30" cy="0" rx="26" ry="30" fill="#94a3b8"/><circle r="66" fill="#e2e8f0" opacity=".35"/>${bl(0)}${bl(120)}${bl(240)}${blur>.05?`<circle r="56" fill="#93c5fd" opacity="${r1(blur)}"/>`:''}<circle r="66" fill="none" stroke="#64748b" stroke-width="4"/>${[0,30,60,90,120,150].map(k=>`<line x1="-64" y1="0" x2="64" y2="0" stroke="#94a3b8" stroke-width="1.6" transform="rotate(${k})"/>`).join('')}<circle r="24" fill="none" stroke="#94a3b8" stroke-width="1.6"/><circle r="13" fill="#1e40af" stroke="#fff" stroke-width="2"/></g></g>`}
/* where the fan's head and knob are, in scene units */
const fanHead=(x,y,s,pole=44)=>[x,y-(40+pole+60)*s],fanKnob=(x,y,s)=>[x+26*s,y-20*s];
/* moving air: each particle is a short curl of wind */
const airG=ps=>ps.map(p=>`<path d="M${r1(p.x)} ${r1(p.y)} q${r1(p.l/2)} ${p.c} ${r1(p.l)} 0" stroke="#bae6fd" stroke-width="${p.w}" stroke-linecap="round" fill="none" opacity="${r1(Math.max(0,p.o))}"/><path d="M${r1(p.x)} ${r1(p.y)} q${r1(p.l/2)} ${p.c} ${r1(p.l)} 0" stroke="#0284c7" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="${r1(Math.max(0,p.o)*.6)}"/>`).join('');
function airStep(ps,dt,lvl,x0,y0,y1,maxX,hit){const rate=lvl===2?30:lvl===1?11:0,sp=lvl===2?430:200;if(rate&&Math.random()<rate*dt*1.6)ps.push({x:x0,y:y0+Math.random()*(y1-y0),l:26+Math.random()*30,c:(Math.random()-.5)*12,w:lvl===2?4.5:2.6,o:1,v:sp*(.85+Math.random()*.3)});
 for(const p of ps){p.x+=p.v*dt;if(p.x>maxX-60)p.o-=dt*2.5;if(hit&&hit(p)){p.v=Math.min(p.v,50);p.o-=dt*3;p.c=-14}}for(let i=ps.length-1;i>=0;i--)if(ps[i].o<=0||ps[i].x>maxX)ps.splice(i,1)}
/* a toy car with a paper sail: x = back of the car, gy = floor; wa = wheel angle; bulge 0..1 = how full the sail is */
function sailCar(x,gy,s,sail,wa,bulge=0){const sh=sail===2?104:sail===1?62:0,sw=sail===2?58:sail===1?36:0,b=sw*(.35+bulge*.5);
 return `<g transform="translate(${r1(x)},${r1(gy)}) scale(${s})">${shadowE(50,0,58,7)}${sail?`<line x1="40" y1="-40" x2="40" y2="${-46-sh}" stroke="#7c4a1e" stroke-width="5" stroke-linecap="round"/><path d="M43 ${-44-sh} Q${r1(43+b*1.6)} ${r1(-44-sh/2)} 43 -46Z" fill="url(#gSail)" stroke="#64748b" stroke-width="2"/><rect x="38" y="${-42-sh}" width="14" height="7" fill="#fde68a" opacity=".8" transform="rotate(-8 45 ${-38-sh})"/><rect x="38" y="-54" width="14" height="7" fill="#fde68a" opacity=".8"/>`:''}
 <rect x="0" y="-42" width="100" height="30" rx="7" fill="#f8fafc" stroke="#0ea5e9" stroke-width="2.5"/><rect x="-2" y="-46" width="104" height="8" rx="4" fill="#38bdf8"/><rect x="10" y="-34" width="34" height="14" rx="3" fill="#e0f2fe"/><rect x="56" y="-34" width="34" height="14" rx="3" fill="#e0f2fe"/><line x1="14" y1="-12" x2="86" y2="-12" stroke="#a16207" stroke-width="4"/>${wheelG(20,-13,13,wa)}${wheelG(80,-13,13,wa)}</g>`}
/* the wooden block that holds the car at the start line; k = 0 down .. 1 lifted */
const blockG=(x,gy,k,glow)=>`<g transform="translate(${r1(x)},${r1(gy-k*74)}) rotate(${r1(-k*18)})">${k<.1?shadowE(9,0,16,4):''}<rect x="0" y="-44" width="18" height="44" rx="4" fill="url(#gWood)" stroke="#5a361e" stroke-width="2"/><rect x="3" y="-58" width="12" height="16" rx="5" fill="#b45309" stroke="#5a361e" stroke-width="2"/>${glow?`<circle cx="9" cy="-28" r="34" fill="none" stroke="#facc15" stroke-width="5" stroke-dasharray="9 6"/>`:''}</g>`;
/* the end of the measuring tape that the kid drags */

/* ---------- Lesson 1 lab: weak wind and strong wind (the fan's own knob, a car held by a block) ---------- */
function fan(id){const W=760,H=340,FY=232,GY=296,SX=262,PX=1.6,S=1.2,CL=100*S,FX=74,FS=1.15,FP=8;
 let si=0,miss=0,mm=0,busy=true,done=false,lvl=0,ang=0,w=0,air=[],car={x:SX-CL,wa:0,b:0},blk=0,blkT=0,mk=SX,run=null,cond=0,res=[[],[]],trial=0,back=null,auto=false;
 const BASE=[70,190],rows=[['weak wind (speed 1)','رِيَاحٌ ضَعِيفَةٌ (سُرْعَةُ ١)'],['strong wind (speed 2)','رِيَاحٌ قَوِيَّةٌ (سُرْعَةُ ٢)']];
 const S_=[['knob1','Turn on the fan: tap its knob to set speed 1. Speed 1 is a weak wind.','شَغِّلِ الْمِرْوَحَةَ: اضْغَطْ مِفْتَاحَهَا لِتَضْبِطَ السُّرْعَةَ ١. السُّرْعَةُ ١ رِيَاحٌ ضَعِيفَةٌ.'],
  ['go','Lift the wooden block in front of the car, and watch the car move.','ارْفَعِ الْقِطْعَةَ الْخَشَبِيَّةَ الَّتِي أَمَامَ السَّيَّارَةِ، وَشَاهِدِ السَّيَّارَةَ وَهِيَ تَتَحَرَّكُ.'],
  ['tape','Drag the yellow tape marker to the front of the car to measure the distance.','اسْحَبْ عَلَامَةَ الشَّرِيطِ الصَّفْرَاءَ إِلَى مُقَدِّمَةِ السَّيَّارَةِ لِتَقِيسَ الْمَسَافَةَ.'],
  ['more','Do trials 2 and 3: lift the block again, two more times.','نَفِّذِ الْمُحَاوَلَتَيْنِ ٢ وَ٣: ارْفَعِ الْقِطْعَةَ مَرَّتَيْنِ أُخْرَيَيْنِ.'],
  ['knob2','Now tap the knob to set speed 2: a strong wind. Same car, same start line.','الْآنَ اضْغَطِ الْمِفْتَاحَ لِتَضْبِطَ السُّرْعَةَ ٢: رِيَاحٌ قَوِيَّةٌ. نَفْسُ السَّيَّارَةِ، وَنَفْسُ خَطِّ الْبِدَايَةِ.'],
  ['go','Lift the block, and watch the car with the strong wind.','ارْفَعِ الْقِطْعَةَ، وَشَاهِدِ السَّيَّارَةَ مَعَ الرِّيَاحِ الْقَوِيَّةِ.'],
  ['tape','Drag the yellow tape marker to the front of the car to measure the distance.','اسْحَبْ عَلَامَةَ الشَّرِيطِ الصَّفْرَاءَ إِلَى مُقَدِّمَةِ السَّيَّارَةِ لِتَقِيسَ الْمَسَافَةَ.'],
  ['more','Do trials 2 and 3: lift the block again, two more times.','نَفِّذِ الْمُحَاوَلَتَيْنِ ٢ وَ٣: ارْفَعِ الْقِطْعَةَ مَرَّتَيْنِ أُخْرَيَيْنِ.']];
 const sv=labShell(id,W,H,`<div id="tab"></div>`);
 $('lbg').innerHTML=labRoom(W,H,FY)+tapeTrack(SX,GY+6,300,PX,10)+`<line x1="${SX}" y1="${GY-40}" x2="${SX}" y2="${GY+6}" stroke="#16a34a" stroke-width="4" stroke-dasharray="8 5"/>${pill(SX+66,GY-20,'start line','#166534','#f0fdf4',12)}`;
 const K=()=>S_[si]?S_[si][0]:'';const knobAt=fanKnob(FX,GY+4,FS),fh=fanHead(FX,GY+4,FS,FP);
 const front=()=>car.x+CL;
 const scene=()=>{let a=fanStand(FX,GY+4,FS,ang,w,lvl,FP)+airG(air);
  a+=sailCar(car.x,GY,S,1,car.wa,car.b)+blockG(SX+3,GY,blk,K()==='go'||K()==='more'?mm>=2&&!busy:false);
  a+=`<rect x="${SX}" y="${GY+8}" width="${r1(Math.max(0,mk-SX))}" height="6" fill="#ca8a04" opacity=".7"/>`+markerG(mk,GY+6);
  if(lvl)a+=pill(FX+30,fh[1]-82,lvl===1?'speed 1: weak wind':'speed 2: strong wind',lvl===1?'#0369a1':'#b91c1c','#fff',14);
  if(mm>=2&&!busy){if(K()==='knob1'||K()==='knob2')a+=ring(...knobAt,30);if(K()==='tape')a+=ring(front(),GY-14,26)}
  $('llay').innerHTML=a};
 const tab=()=>{$('tab').innerHTML=resTable(rows,res)};
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][1],S_[si][2]).then(()=>{busy=false})};
 const next=()=>{si++;busy=true;tab();if(si>=S_.length)return end();return wait(300).then(mis)};
 const bad=t=>{miss++;mm++;SFX.bad();busy=true;return talk(t).then(()=>{busy=false})};
 const record=()=>{const cm=Math.round((front()-SX)/PX);res[cond].push(cm);tab();return cm};
 const goHome=()=>{back={x0:car.x,t:0}};
 const release=()=>{const k=K();if(k!=='go'&&k!=='more'){if(k==='knob1'||k==='knob2')return bad('First set the fan speed with its knob.');return}
  if(run||back||blk>.05)return;SFX.click();blkT=1;const d=BASE[cond]*[.96,1.04,1][res[cond].length%3]*PX;run={x0:car.x,d,t:0,T:cond?2.4:3.6};busy=true};
 frames(dt=>{const tw=lvl===2?900:lvl===1?380:0;w+=(tw-w)*Math.min(1,dt*1.6);ang+=w*dt;
  airStep(air,dt,lvl,FX+44,fh[1]-50,fh[1]+50,W,p=>p.x>car.x+40*S&&p.x<car.x+70*S&&p.y>GY-112*S&&p.y<GY-44*S);
  car.b+=((lvl?(lvl===2?1:.55):0)-car.b)*Math.min(1,dt*3);
  blk+=((blkT)-blk)*Math.min(1,dt*7);if(Math.abs(blk-blkT)<.01)blk=blkT;
  if(run){run.t+=dt;const k=Math.min(1,run.t/run.T),e=(1-Math.cos(Math.PI*k))/2,nx=run.x0+run.d*e;car.wa+=(nx-car.x)/(13*S)*57.3;car.x=nx;
   if(k>=1){run=null;trial++;if(K()==='go'){busy=false;SFX.good();next()}else{auto=true;const goal=front();const tk=actTok;(function slide(){if(tk!==actTok)return;mk+=Math.min(9,goal-mk);if(mk<goal-.5)return later(slide,16);mk=goal;const cm=record();SFX.good();talk(cm+' centimeters.').then(()=>wait(300)).then(()=>{auto=false;mk=SX;if(res[cond].length>=3){blkT=0;goHome();busy=true;}else{blkT=0;goHome();busy=false}})})()}}}
  if(back){back.t+=dt;const k=Math.min(1,back.t/1.1),nx=lerpN(back.x0,SX-CL,(1-Math.cos(Math.PI*k))/2);car.wa+=(nx-car.x)/(13*S)*57.3;car.x=nx;if(k>=1){back=null;if(K()==='more'&&res[cond].length>=3){busy=true;factLine('fb',cond?'You did 3 trials with the strong wind.':'You did 3 trials with the weak wind.',cond?'أَجْرَيْتَ ٣ مُحَاوَلَاتٍ مَعَ الرِّيَاحِ الْقَوِيَّةِ.':'أَجْرَيْتَ ٣ مُحَاوَلَاتٍ مَعَ الرِّيَاحِ الضَّعِيفَةِ.').then(next)}}}
  scene()});
 let what=null;
 dragSvg(sv,{down:p=>{if(busy||done)return false;if(K()==='tape'&&Math.abs(p.x-mk)<40&&p.y>GY-60&&p.y<GY+34){what='mk';return true}return false},
  move:p=>{if(what==='mk')mk=clampN(p.x,SX,SX+300*PX)},
  up:()=>{if(what==='mk'){what=null;if(Math.abs(mk-front())<22){mk=front();const cm=record();SFX.good();busy=true;talk(cm+' centimeters.').then(()=>{mk=SX;blkT=0;goHome();return wait(1200)}).then(next)}else{const t=mk<front()?'Pull the tape a little farther, to the front of the car.':'Too far! Stop at the front of the car.';mk=SX;bad(t)}}},
  tap:p=>{if(busy||done)return;
   if(Math.hypot(p.x-knobAt[0],p.y-knobAt[1])<44||(p.x>FX-60&&p.x<FX+60&&p.y>GY-46&&p.y<GY+10)){const k=K();
    if(k==='knob1'){lvl=1;SFX.click();busy=true;wait(700).then(next);return}
    if(k==='knob2'){lvl=2;cond=1;SFX.click();busy=true;wait(700).then(next);return}
    talk(lvl===1?'Keep the fan on speed 1 for now.':'Keep the fan on speed 2.');return}
   if(p.x>SX-20&&p.x<SX+44&&p.y>GY-110&&p.y<GY+10)return release();
   if(p.x>car.x&&p.x<front()&&p.y>GY-140&&p.y<GY)talk(K()==='tape'?'Drag the yellow marker to the front of the car.':'Lift the wooden block to let the car go.')}});
 const end=()=>{done=true;askBtns('fb','Look at your table. Which wind made the car travel a longer distance?','انْظُرْ إِلَى جَدْوَلِكَ. أَيُّ رِيَاحٍ جَعَلَتِ السَّيَّارَةَ تَقْطَعُ مَسَافَةً أَطْوَلَ؟',[['The strong wind: it exerts a larger pushing force.','الرِّيَاحُ الْقَوِيَّةُ: تَبْذُلُ قُوَّةَ دَفْعٍ أَكْبَرَ.'],['The weak wind: it exerts a larger pushing force.','الرِّيَاحُ الضَّعِيفَةُ: تَبْذُلُ قُوَّةَ دَفْعٍ أَكْبَرَ.'],['Both winds gave the same distance.','الرِّيَاحَانِ أَعْطَتَا الْمَسَافَةَ نَفْسَهَا.']],f=>{if(!f)miss++;endLab(id,miss,'Strong winds push the car faster and farther than weak winds.','الرِّيَاحُ الْقَوِيَّةُ تَدْفَعُ السَّيَّارَةَ أَسْرَعَ وَأَبْعَدَ مِنَ الرِّيَاحِ الضَّعِيفَةِ.')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy||run||back||auto)return{t:'wait'};const k=K();if(k==='knob1'||k==='knob2')return{t:'tap',at:knobAt};if(k==='go'||k==='more')return{t:'tap',at:[SX+10,GY-30]};if(k==='tape')return{t:'drag',from:[mk,GY-10],to:[front(),GY-10]};return{t:'wait'}};
 window.__st=()=>({si,k:K(),res,miss,busy});
 tab();talk('Let\'s test a weak wind and a strong wind on the same car.').then(mis)}

/* ---------- Lesson 1 lab: a force moves, stops and turns a ball (kick with the kid's own leg) ---------- */
const footballG=(x,y,r,a)=>`<g>${shadowE(x,y+r+1,r*1.1)}<g transform="translate(${r1(x)},${r1(y)}) rotate(${r1(a)})"><circle r="${r}" fill="#fff"/><path d="M0 ${-r*.4} L${r1(r*.38)} ${r1(-r*.12)} L${r1(r*.24)} ${r1(r*.33)} L${r1(-r*.24)} ${r1(r*.33)} L${r1(-r*.38)} ${r1(-r*.12)}Z" fill="#111827"/>${[0,72,144,216,288].map(k=>`<g transform="rotate(${k})"><path d="M0 ${-r*.4} L0 ${-r*.78}" stroke="#111827" stroke-width="1.6"/><path d="M${r1(-r*.24)} ${-r} L${r1(r*.24)} ${-r} L0 ${r1(-r*.78)}Z" fill="#111827"/></g>`).join('')}</g><circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="none" stroke="#111827" stroke-width="2"/><ellipse cx="${r1(x-r*.35)}" cy="${r1(y-r*.42)}" rx="${r1(r*.28)}" ry="${r1(r*.16)}" fill="#fff" opacity=".7"/></g>`;
const gloveG=(x,y,lift)=>`<g transform="translate(${r1(x)},${r1(y)})">${lift?'':shadowE(2,32,24)}<rect x="-17" y="8" width="34" height="22" rx="6" fill="#15803d" stroke="#14532d" stroke-width="2.5"/><rect x="-17" y="13" width="34" height="6" fill="#facc15"/><path d="M-19 10 L-20 -18 Q-20 -28 -12 -28 L-12 -40 Q-12 -47 -6 -47 Q0 -47 0 -41 L0 -46 Q0 -53 7 -53 Q13 -53 13 -46 L13 -40 Q13 -46 19 -46 Q25 -46 25 -38 L23 10Z" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/><path d="M-20 -4 Q-34 -12 -30 -24 Q-24 -30 -17 -18Z" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/><path d="M-6 -22 L-6 4 M6 -26 L6 4 M17 -22 L17 4" stroke="#14532d" stroke-opacity=".35" stroke-width="2"/></g>`;
function force(id){const W=760,H=360,GY=306,KX=112,KS=1.15,R=17,B0=196,A=300,PULL=200;
 let st=0,miss=0,mm=0,busy=true,mode='aim',pw=0,cock=false,swing=0,ball={x:B0,vx:0,a:0,y:GY-R},glove={x:470,y:170},gone=false,fr={kick:0},marks=[],done=false,lastPw=0;
 const M=[['Pull your foot back, then let go to kick the ball. The ball is at rest!','اسْحَبْ قَدَمَكَ لِلْخَلْفِ، ثُمَّ اتْرُكْهَا لِتَرْكُلَ الْكُرَةَ. الْكُرَةُ سَاكِنَةٌ!'],
  ['Your friend passes the ball to you. Drag the green glove in front of the ball to stop it!','صَدِيقُكَ يُمَرِّرُ لَكَ الْكُرَةَ. اسْحَبِ الْقُفَّازَ الْأَخْضَرَ أَمَامَ الْكُرَةِ لِتُوقِفَهَا!'],
  ['The ball comes again. Pull your foot back, and let go when the ball is in the yellow circle. Kick it back!','الْكُرَةُ قَادِمَةٌ مِنْ جَدِيدٍ. اسْحَبْ قَدَمَكَ لِلْخَلْفِ، وَاتْرُكْهَا عِنْدَمَا تَدْخُلُ الْكُرَةُ الدَّائِرَةَ الصَّفْرَاءَ. أَعِدْهَا بِرَكْلَةٍ!'],
  ['Use a SMALL force: pull your foot back a little, so the ball stops in the blue zone.','اسْتَخْدِمْ قُوَّةً صَغِيرَةً: اسْحَبْ قَدَمَكَ قَلِيلًا، لِتَقِفَ الْكُرَةُ فِي الْمِنْطَقَةِ الزَّرْقَاءِ.'],
  ['Use a LARGE force: pull your foot far back, so the ball reaches the red zone.','اسْتَخْدِمْ قُوَّةً كَبِيرَةً: اسْحَبْ قَدَمَكَ بَعِيدًا لِلْخَلْفِ، لِتَصِلَ الْكُرَةُ إِلَى الْمِنْطَقَةِ الْحَمْرَاءِ.']];
 const ZB=[272,392],ZR=[560,720],KZ=[KX+44,GY-R];
 const foot=()=>[KX+10*KS,GY-8];
 const sv=labShell(id,W,H,`<div class="row" style="justify-content:flex-start;gap:10px;margin-top:8px;font-weight:800;color:#334155">🦶 Pull the foot back like a spring. The farther you pull, the bigger the force.</div>`);
 $('lbg').innerHTML=`${skyRect(W,GY,.5,'fz')}${cloudG(160,60,.7)}${cloudG(520,44,.55)}<path d="M0 ${GY-40} Q120 ${GY-78} 260 ${GY-46} T520 ${GY-50} T760 ${GY-44} L760 ${GY} L0 ${GY}Z" fill="#86c46a"/>${treeG(610,GY-36,.55)}${treeG(60,GY-38,.45)}${Array.from({length:16},(_,i)=>`<rect x="${i*50+8}" y="${GY-34}" width="8" height="34" fill="#f8fafc" stroke="#cbd5e1"/>`).join('')}<rect x="0" y="${GY-26}" width="${W}" height="6" fill="#f8fafc"/>${grassG(GY,W,H-GY)}<line x1="0" y1="${GY+22}" x2="${W}" y2="${GY+22}" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
  <g><path d="M718 ${GY} L718 ${GY-90} L760 ${GY-96}" stroke="#f8fafc" stroke-width="7" fill="none"/>${Array.from({length:6},(_,i)=>`<line x1="${722+i*7}" y1="${GY-90}" x2="${722+i*7}" y2="${GY}" stroke="#fff" stroke-opacity=".6"/>`).join('')}${Array.from({length:8},(_,i)=>`<line x1="720" y1="${GY-82+i*11}" x2="760" y2="${GY-84+i*11}" stroke="#fff" stroke-opacity=".6"/>`).join('')}</g>`;
 const scene=()=>{const k=st;let a='';
  if(k>=3)a+=`<rect x="${ZB[0]}" y="${GY-4}" width="${ZB[1]-ZB[0]}" height="16" rx="6" fill="#3b82f6" opacity=".6"/>${pill((ZB[0]+ZB[1])/2,GY+40,'small force zone','#1d4ed8','#eff6ff',14)}<rect x="${ZR[0]}" y="${GY-4}" width="${ZR[1]-ZR[0]}" height="16" rx="6" fill="#ef4444" opacity=".6"/>${pill((ZR[0]+ZR[1])/2,GY+40,'large force zone','#b91c1c','#fef2f2',14)}`;
  marks.forEach(m=>a+=`<g><line x1="${m.x}" y1="${GY}" x2="${m.x}" y2="${GY-46}" stroke="#334155" stroke-width="3"/><path d="M${m.x} ${GY-46} l26 8 l-26 8Z" fill="${m.c}"/></g>`);
  if(k===2&&mode==='pass')a+=`<circle cx="${KZ[0]}" cy="${KZ[1]}" r="62" fill="#fde047" opacity="${Math.abs(ball.x-KZ[0])<62?.45:.18}" stroke="#eab308" stroke-width="4" stroke-dasharray="10 6"/>`;
  if(k===1||k===2){const kk=fr.kick>0?-38:12;a+=personG(650,GY,1.05,{flip:1,shirt:'#f97316',pants:'#7c2d12',hair:'#111827',skin:'#a16207',legs:[-12,kk],arm:20,face:'happy'})}
  const back=cock?pw*78:swing>0?-42*Math.sin(Math.PI*Math.min(1,swing/.18)):0;
  a+=kidFigure(KX,GY,KS,{legs:[-10,back],arm:cock?40:10,lean:cock?-pw*10:0,face:pw>.55&&cock?'strain':(mode==='pass'?'oh':'happy')});
  if(cock){const f=foot();a+=`<line x1="${f[0]}" y1="${f[1]}" x2="${r1(f[0]-pw*PULL)}" y2="${f[1]}" stroke="#f59e0b" stroke-width="4" stroke-dasharray="8 6"/>`}
  a+=`<g transform="translate(26,96)"><rect width="26" height="170" rx="8" fill="#e2e8f0" stroke="#64748b"/><rect y="${r1(170-pw*170)}" width="26" height="${r1(pw*170)}" rx="8" fill="${pw>.55?'#ef4444':pw>.25?'#f59e0b':'#3b82f6'}"/>${pill(13,194,'force','#334155','#fff',13)}</g>`;
  if(k===1)a+=gloveG(glove.x,glove.y,glove.y<GY-60);
  a+=footballG(ball.x,ball.y,R,ball.a);
  if(mm>=2&&!busy){if(k===1&&mode==='pass')a+=ring(380,GY-28,40);if(k===0||k>=3)a+=ring(...foot(),36)}
  $('llay').innerHTML=a};
 const mis=()=>{mm=0;busy=true;return misBox('mis',st,M.length,M[st][0],M[st][1]).then(()=>{busy=false;if(st===1||st===2)return wait(400).then(pass)})};
 const next=()=>{st++;busy=true;if(st>=M.length)return end();ball={x:B0,vx:0,a:0,y:GY-R};mode='aim';pw=0;return wait(400).then(mis)};
 const pass=()=>{ball={x:612,vx:st===1?-150:-120,a:0,y:GY-R};gone=false;fr.kick=.3;mode='pass';SFX.click()};
 const bad=t=>{miss++;mm++;SFX.bad();busy=true;return talk(t).then(()=>{busy=false})};
 const kick=()=>{swing=.001;const f=foot();
  if(st===2){if(mode==='pass'&&Math.abs(ball.x-KZ[0])<70&&ball.vx<0){ball.vx=Math.sqrt(2*A*(260+lastPw*200));mode='back';SFX.good();return}
   bad(mode==='pass'?'Too early! Wait until the ball is in the yellow circle.':'Wait for the ball first!');return}
  if(Math.abs(ball.x-B0)>5||mode!=='aim')return;ball.vx=Math.sqrt(2*A*(30+lastPw*600));mode='roll';play('whoosh',.25)};
 const stopped=()=>{const x=ball.x;
  if(st===0){busy=true;factLine('fb','A force made the ball at rest move!','الْقُوَّةُ جَعَلَتِ الْكُرَةَ السَّاكِنَةَ تَتَحَرَّكُ!').then(next);return}
  if(st===3){if(x>=ZB[0]&&x<=ZB[1]){busy=true;marks.push({x,c:'#3b82f6'});factLine('fb','A small force moved the ball a short distance.','الْقُوَّةُ الصَّغِيرَةُ حَرَّكَتِ الْكُرَةَ مَسَافَةً قَصِيرَةً.').then(next)}else bad(x<ZB[0]?'Too gentle! Pull your foot back a little more.':'Too hard! Pull your foot back less.').then(()=>{ball={x:B0,vx:0,a:0,y:GY-R};mode='aim'});return}
  if(st===4){if(x>=ZR[0]){busy=true;marks.push({x:Math.min(x,716),c:'#ef4444'});factLine('fb','A large force moved the ball a long distance. The greater the force, the greater its effect!','الْقُوَّةُ الْكَبِيرَةُ حَرَّكَتِ الْكُرَةَ مَسَافَةً طَوِيلَةً. كُلَّمَا زَادَتِ الْقُوَّةُ زَادَ تَأْثِيرُهَا!').then(next)}else bad('Pull your foot back farther, for a bigger force!').then(()=>{ball={x:B0,vx:0,a:0,y:GY-R};mode='aim'})}};
 frames(dt=>{if(fr.kick>0)fr.kick-=dt;if(swing>0){swing+=dt;if(swing>.18)swing=0}
  if(ball.vx){const dec=(mode==='pass'?8:A)*dt*Math.sign(ball.vx);const nv=ball.vx-dec;ball.x+=ball.vx*dt;ball.a+=ball.vx*dt/R*57.3;ball.vx=Math.sign(nv)===Math.sign(ball.vx)?nv:0;
   if(ball.x>738){ball.x=738;ball.vx=0}if(ball.x<26){ball.x=26;ball.vx=0}
   if(mode==='pass'&&st===1&&glove.y>GY-70&&glove.x<ball.x&&ball.x-glove.x<R+26){ball.vx=0;ball.x=glove.x+R+24;mode='done';SFX.good();busy=true;factLine('fb','A force stopped the moving ball!','الْقُوَّةُ أَوْقَفَتِ الْكُرَةَ الْمُتَحَرِّكَةَ!').then(next)}
   if(mode==='pass'&&!gone&&(ball.x<KX-26||!ball.vx)){gone=true;bad(st===1?'The ball got away. Put the glove in its way!':'The ball got away. Pull your foot back, and let go when the ball is close!').then(()=>wait(300)).then(()=>{if(mode==='pass')pass()})}
   if(!ball.vx&&mode==='roll'){mode='aim';stopped()}
   if(!ball.vx&&mode==='back'){mode='done';busy=true;factLine('fb','A force changed the direction of the moving ball!','الْقُوَّةُ غَيَّرَتِ اتِّجَاهَ الْكُرَةِ الْمُتَحَرِّكَةِ!').then(next)}}
  scene()});
 dragSvg(sv,{down:p=>{if(busy||done)return false;
   if(st===1){if(Math.hypot(p.x-glove.x,p.y-(glove.y-10))<60){glove.drag=1;return true}return false}
   const f=foot();if(Math.hypot(p.x-f[0],p.y-f[1])<85||(p.x>KX-50&&p.x<KX+50&&p.y>GY-200&&p.y<GY+10)){if(st===2&&mode!=='pass')return false;if(st!==2&&(mode!=='aim'||Math.abs(ball.x-B0)>5))return false;cock=true;pw=0;glove.x0=p.x;return true}return false},
  move:p=>{if(glove.drag){glove.x=clampN(p.x,240,620);glove.y=clampN(p.y+10,60,GY-30);return}if(cock)pw=clampN((glove.x0-p.x)/PULL,0,1)},
  up:p=>{if(glove.drag){glove.drag=0;if(glove.y>GY-110)glove.y=GY-30;return}if(cock){cock=false;lastPw=pw;if(pw<.04){pw=0;return}SFX.click();kick();later(()=>{pw=0},200)}}});
 const end=()=>{done=true;askBtns('fb','What is meant by force?','مَا الْمَقْصُودُ بِالْقُوَّةِ؟',[['An effect that moves an object at rest, stops a moving object, or changes its direction.','مُؤَثِّرٌ يُحَرِّكُ الْجِسْمَ السَّاكِنَ، أَوْ يُوقِفُ الْمُتَحَرِّكَ، أَوْ يُغَيِّرُ اتِّجَاهَهُ.'],['An effect that only makes objects bigger.','مُؤَثِّرٌ يُكَبِّرُ الْأَجْسَامَ فَقَطْ.'],['The color of a moving object.','لَوْنُ الْجِسْمِ الْمُتَحَرِّكِ.']],f=>{if(!f)miss++;endLab(id,miss,'You used forces to move, stop and turn the ball!','اسْتَخْدَمْتَ الْقُوَّةَ لِتُحَرِّكَ الْكُرَةَ وَتُوقِفَهَا وَتُغَيِّرَ اتِّجَاهَهَا!')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy)return{t:'wait'};const f=foot();
  if(st===1){if(mode!=='pass')return{t:'wait'};if(glove.y<GY-60)return{t:'drag',from:[glove.x,glove.y-10],to:[380,GY-60]};return{t:'wait'}}
  if(st===2){if(mode==='pass'&&Math.abs(ball.x-KZ[0])<50)return{t:'drag',from:f,to:[f[0]-80,f[1]]};return{t:'wait'}}
  if(mode!=='aim')return{t:'wait'};return{t:'drag',from:f,to:[f[0]-PULL*(st===0?.4:st===3?.18:.8),f[1]]}};
 window.__st=()=>({st,mode,ball:ball.x,miss,busy});
 talk('Forces can move, stop and turn things. Let\'s try!').then(mis)}

/* ---------- Lesson 2 lab: small sail and large sail, side by side in a water channel ---------- */
/* a toy boat: x = back of the hull, wl = water line, sail 0 none / 1 small / 2 large, bulge 0..1, bob in px */
function sailBoat(x,wl,s,sail,bulge,bob,col='#ef4444'){const sh=sail===2?92:sail===1?50:0,sw=sail===2?52:sail===1?30:0,b=sw*(.3+bulge*.55);
 return `<g transform="translate(${r1(x)},${r1(wl+bob)}) scale(${s})">${sail?`<line x1="42" y1="-14" x2="42" y2="${-18-sh}" stroke="#7c4a1e" stroke-width="4.5" stroke-linecap="round"/><path d="M45 ${-16-sh} Q${r1(45+b*1.7)} ${r1(-16-sh/2)} 45 -18Z" fill="url(#gSail)" stroke="#64748b" stroke-width="2"/>`:`<line x1="42" y1="-14" x2="42" y2="-40" stroke="#7c4a1e" stroke-width="4.5" stroke-linecap="round"/>`}
 <path d="M0 -16 L92 -16 L80 6 L10 6Z" fill="${col}" stroke="${shade(col,-.35)}" stroke-width="2.5"/><path d="M2 -16 L90 -16" stroke="#fff" stroke-width="3" opacity=".6"/><circle cx="24" cy="-6" r="3.5" fill="#fff"/><circle cx="66" cy="-6" r="3.5" fill="#fff"/></g>`}
/* a loose sail lying on the floor, ready to drag */
const looseSail=(x,y,sail,glow)=>{const sh=sail===2?92:50,sw=sail===2?52:30;return `<g transform="translate(${r1(x)},${r1(y)})">${glow?`<ellipse cx="${sh/2}" cy="${-sw/2}" rx="${sh*.75}" ry="${sw}" fill="#fef08a" opacity=".55"/>`:''}${shadowE(sh/2,4,sh*.6,5)}<line x1="0" y1="0" x2="${sh+6}" y2="0" stroke="#7c4a1e" stroke-width="4.5" stroke-linecap="round"/><path d="M2 -3 L${sh} -3 L2 ${-sw}Z" fill="url(#gSail)" stroke="#64748b" stroke-width="2"/></g>${pill(x+sh/2,y+20,sail===2?'large sail':'small sail','#334155','#fff',13)}`};
const wakeG=(x,wl,k)=>k>0?`<path d="M${r1(x)} ${wl+3} q-14 -6 -30 0 q-16 6 -34 0" stroke="#fff" stroke-width="3" fill="none" opacity="${r1(Math.min(.9,k))}"/><path d="M${r1(x-8)} ${wl+9} q-20 -5 -44 0" stroke="#e0f2fe" stroke-width="2.4" fill="none" opacity="${r1(Math.min(.7,k))}"/>`:'';

function sail(id){const W=760,H=420,SX=232,PX=2.5,BS=.8,BL=92*.8,FX=72,FY=410,FS=1.1,FP=90,LW=[176,310],TY=[192,330],WT=[110,226];
 const SH=[0,50,92],mastX=i=>bt[i].x+42*BS,sTop=i=>LW[i]-(18+SH[bt[i].sail])*BS,sBot=i=>LW[i]-16*BS;
 let si=0,miss=0,mm=0,busy=true,done=false,lvl=0,ang=0,w=0,air=[],t=0,gate=0,gateT=0,res=[[],[]],cond=0,run=null,back=null,auto=false;
 const bt=[{x:SX-BL,sail:0,b:0,v:0},{x:SX-BL,sail:0,b:0,v:0}],loose=[{x:470,y:398,sail:1,on:true},{x:600,y:398,sail:2,on:true}],mk=[SX,SX],mkDone=[false,false],caught=[0,0];
 const rows=[['small sail','شِرَاعٌ صَغِيرٌ'],['large sail','شِرَاعٌ كَبِيرٌ']];
 const S_=[['sail1','Drag the small sail onto the top boat.','اسْحَبِ الشِّرَاعَ الصَّغِيرَ إِلَى الْقَارِبِ الْعُلْوِيِّ.'],
  ['sail2','Drag the large sail onto the bottom boat. The two boats are the same: only the sail is different.','اسْحَبِ الشِّرَاعَ الْكَبِيرَ إِلَى الْقَارِبِ السُّفْلِيِّ. الْقَارِبَانِ مُتَشَابِهَانِ: الشِّرَاعُ فَقَطْ مُخْتَلِفٌ.'],
  ['knob','Tap the fan knob to set speed 1. Both boats get the same wind.','اضْغَطْ مِفْتَاحَ الْمِرْوَحَةِ لِتَضْبِطَ السُّرْعَةَ ١. الْقَارِبَانِ يَأْخُذَانِ نَفْسَ الرِّيَاحِ.'],
  ['count','Tap each sail to see how much wind it catches.','اضْغَطْ كُلَّ شِرَاعٍ لِتَرَى كَمْ يَلْتَقِطُ مِنَ الرِّيَاحِ.'],
  ['go','Lift the floating gate and watch the race.','ارْفَعِ الْحَاجِزَ الْعَائِمَ وَشَاهِدِ السِّبَاقَ.'],
  ['tape','Drag each yellow marker to the front of its boat to measure.','اسْحَبْ كُلَّ عَلَامَةٍ صَفْرَاءَ إِلَى مُقَدِّمَةِ قَارِبِهَا لِتَقِيسَ.'],
  ['more','Race two more times: lift the gate again.','سَابِقْ مَرَّتَيْنِ أُخْرَيَيْنِ: ارْفَعِ الْحَاجِزَ مَرَّةً أُخْرَى.']];
 const sv=labShell(id,W,H,`<div id="tab"></div>`);
 const K=()=>S_[si]?S_[si][0]:'',knobAt=fanKnob(FX,FY,FS),fh=fanHead(FX,FY,FS,FP),front=i=>bt[i].x+BL;
 const water=(y0,y1,i)=>{let a=`<rect x="130" y="${y0}" width="620" height="${y1-y0}" fill="url(#kWaterT)"/>`;for(let k=0;k<7;k++){const xx=150+((k*97+t*(18+i*6))%600);a+=`<path d="M${r1(xx)} ${y0+14+k%3*16} q10 -4 20 0 t20 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".45"/>`}return a};
 $('lbg').innerHTML=labRoom(W,H,364)+`<rect x="120" y="98" width="640" height="262" rx="10" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>`+[0,1].map(i=>`<g id="w${i}"></g>`).join('')+tapeTrack(SX,TY[0]-2,200,PX,10)+tapeTrack(SX,TY[1]-2,200,PX,10)+`<rect x="130" y="${TY[0]+24}" width="620" height="8" fill="#e2e8f0"/>${[0,1,2,3,4,5,6,7,8,9,10].map(k=>`<circle cx="${150+k*58}" cy="${TY[0]+28}" r="5" fill="${k%2?'#ef4444':'#fff'}" stroke="#94a3b8"/>`).join('')}<rect x="120" y="98" width="640" height="262" rx="10" fill="url(#kGlass)" opacity=".35" pointer-events="none"/><line x1="${SX}" y1="104" x2="${SX}" y2="352" stroke="#16a34a" stroke-width="4" stroke-dasharray="8 5"/>${pill(SX+62,94,'start line','#166534','#f0fdf4',13)}${pill(700,TY[0]-42,'top boat','#334155','#fff',13)}${pill(700,TY[1]-42,'bottom boat','#334155','#fff',13)}`;
 const gateG=()=>`<g transform="translate(${SX+4},${r1(104-gate*250)})"><rect x="0" y="0" width="12" height="248" rx="5" fill="#f97316" stroke="#9a3412" stroke-width="2"/>${[30,70,170,210].map(y=>`<rect x="-2" y="${y}" width="16" height="10" fill="#fff"/>`).join('')}<circle cx="6" cy="-6" r="9" fill="#fde68a" stroke="#9a3412" stroke-width="2"/></g>`;
 const scene=()=>{$('w0').innerHTML=water(WT[0],TY[0]-2,0);$('w1').innerHTML=water(WT[1],TY[1]-2,1);
  let a=fanStand(FX,FY,FS,ang,w,lvl,FP)+airG(air);
  bt.forEach((b,i)=>{const bob=Math.sin(t*2.6+i*1.7)*2.2;a+=wakeG(b.x,LW[i],b.v/120)+sailBoat(b.x,LW[i],BS,b.sail,b.b,bob,i?'#2563eb':'#ef4444');if(caught[i]&&K()==='count')a+=pill(mastX(i)+40,sTop(i)+14,caught[i]+' wind arrows','#0369a1','#fff',13)});
  a+=gateG();
  loose.forEach((l,i)=>{if(l.on)a+=looseSail(l.x,l.y,l.sail,mm>=2&&!busy&&((K()==='sail1'&&i===0)||(K()==='sail2'&&i===1)))});
  if(K()==='tape'||mk[0]>SX||mk[1]>SX)[0,1].forEach(i=>{a+=`<rect x="${SX}" y="${TY[i]+2}" width="${r1(Math.max(0,mk[i]-SX))}" height="6" fill="#ca8a04" opacity=".7"/>`+markerG(mk[i],TY[i]+2)});
  if(lvl)a+=pill(FX+30,fh[1]-82,'speed 1','#0369a1','#fff',14);
  if(mm>=2&&!busy){const k=K();if(k==='knob')a+=ring(...knobAt,30);if(k==='go'||k==='more')a+=ring(SX+10,98,30);if(k==='count'){const i=caught[0]?1:0;a+=ring(mastX(i)+10,(sTop(i)+sBot(i))/2,40)}if(k==='tape'){const i=mkDone[0]?1:0;a+=ring(front(i),TY[i]-8,24)}}
  if(cnt)a+=cnt.g;
  $('llay').innerHTML=a};
 let cnt=null;
 const tab=()=>{$('tab').innerHTML=resTable(rows,res)};
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][1],S_[si][2]).then(()=>{busy=false})};
 const next=()=>{si++;busy=true;tab();if(si>=S_.length)return end();return wait(300).then(mis)};
 const bad=t=>{miss++;mm++;SFX.bad();busy=true;return talk(t).then(()=>{busy=false})};
 const showCatch=i=>{const n=bt[i].sail===2?7:3,top=sTop(i),bot=sBot(i);let g='';for(let k=0;k<n;k++){const y=bot-(k+.5)*(bot-top)/n;g+=arrowR(fh[0]+64,y,mastX(i)-(fh[0]+64),'#0284c7',6)}cnt={g:`<g opacity=".9">${g}</g>`};caught[i]=n;SFX.click();busy=true;
  return talk(bt[i].sail===2?'The large sail catches 7 wind arrows.':'The small sail catches 3 wind arrows.').then(()=>{cnt=null;busy=false;if(caught[0]&&caught[1]){busy=true;return factLine('fb','The large sail catches more wind, so the wind pushes it with a larger force.','الشِّرَاعُ الْكَبِيرُ يَلْتَقِطُ رِيَاحًا أَكْثَرَ، فَتَدْفَعُهُ الرِّيَاحُ بِقُوَّةٍ أَكْبَرَ.').then(next)}})};
 const race=()=>{const k=K();if(k!=='go'&&k!=='more')return;if(run||back||gate>.1)return;SFX.click();gateT=1;run={t:0,T:3.8,x0:[bt[0].x,bt[1].x],d:[[82,87,84][res[0].length%3]*PX,[154,161,158][res[0].length%3]*PX]};busy=true};
 const autoMeasure=()=>{auto=true;const tk=actTok;(function slide(){if(tk!==actTok)return;let more=false;[0,1].forEach(i=>{const g=front(i);mk[i]+=Math.min(10,g-mk[i]);if(mk[i]<g-.5)more=true;else mk[i]=g});if(more)return later(slide,16);
   const cm=[0,1].map(i=>Math.round((front(i)-SX)/PX));res[0].push(cm[0]);res[1].push(cm[1]);tab();SFX.good();talk('Small sail: '+cm[0]+' centimeters. Large sail: '+cm[1]+' centimeters.').then(()=>wait(300)).then(()=>{auto=false;mk[0]=mk[1]=SX;gateT=0;back={t:0,x0:[bt[0].x,bt[1].x]}})})()};
 frames(dt=>{t+=dt;const tw=lvl?380:0;w+=(tw-w)*Math.min(1,dt*1.6);ang+=w*dt;
  airStep(air,dt,lvl,FX+40,fh[1]-72,fh[1]+72,W,p=>bt.some((b,i)=>b.sail&&p.x>mastX(i)-4&&p.x<mastX(i)+26&&p.y>sTop(i)&&p.y<sBot(i)));
  bt.forEach(b=>{b.b+=((lvl&&b.sail?1:0)-b.b)*Math.min(1,dt*3)});
  gate+=(gateT-gate)*Math.min(1,dt*6);
  if(run){run.t+=dt;const k=Math.min(1,run.t/run.T),e=1-Math.pow(1-k,2.2);bt.forEach((b,i)=>{const nx=run.x0[i]+run.d[i]*e;b.v=(nx-b.x)/Math.max(dt,.001);b.x=nx});
   if(k>=1){run=null;bt.forEach(b=>b.v=0);if(K()==='go'){busy=false;SFX.good();next()}else autoMeasure()}}
  if(back){back.t+=dt;const k=Math.min(1,back.t/1.2),e=(1-Math.cos(Math.PI*k))/2;bt.forEach((b,i)=>{b.x=lerpN(back.x0[i],SX-BL,e)});if(k>=1){back=null;if(K()==='more'&&res[0].length>=3){busy=true;factLine('fb','You raced 3 times.','سَابَقْتَ ٣ مَرَّاتٍ.').then(next)}else if(K()==='more')busy=false}}
  scene()});
 let what=null;
 dragSvg(sv,{down:p=>{if(busy||done)return false;const k=K();
   if(k==='sail1'||k==='sail2'){for(let i=0;i<2;i++){const l=loose[i];if(l.on&&p.x>l.x-14&&p.x<l.x+(l.sail===2?110:66)&&p.y>l.y-(l.sail===2?64:42)&&p.y<l.y+30){what={s:i,dx:p.x-l.x,dy:p.y-l.y,x0:l.x,y0:l.y};return true}}}
   if(k==='tape')for(let i=0;i<2;i++)if(!mkDone[i]&&Math.abs(p.x-mk[i])<36&&p.y>TY[i]-56&&p.y<TY[i]+30){what={m:i};return true}
   return false},
  move:p=>{if(!what)return;if(what.s!=null){const l=loose[what.s];l.x=p.x-what.dx;l.y=p.y-what.dy}else mk[what.m]=clampN(p.x,SX,SX+200*PX)},
  up:()=>{const h=what;what=null;if(!h)return;
   if(h.s!=null){const l=loose[h.s],want=K()==='sail1'?0:1;const cx=l.x+(l.sail===2?46:25),cy=l.y-(l.sail===2?26:15);const lane=[0,1].find(i=>Math.abs(cx-mastX(i))<110&&Math.abs(cy-(LW[i]-34))<52);
    if(lane==null){l.x=h.x0;l.y=h.y0;return}
    if(h.s!==want){l.x=h.x0;l.y=h.y0;return bad(want===0?'Take the small sail first.':'Now take the large sail.')}
    if(lane!==want){l.x=h.x0;l.y=h.y0;return bad(want===0?'The small sail goes on the top boat.':'The large sail goes on the bottom boat.')}
    l.on=false;bt[lane].sail=l.sail;SFX.good();busy=true;wait(500).then(next);return}
   const i=h.m;if(Math.abs(mk[i]-front(i))<22){mk[i]=front(i);mkDone[i]=true;SFX.good();
    if(mkDone[0]&&mkDone[1]){const cm=[0,1].map(j=>Math.round((front(j)-SX)/PX));res[0].push(cm[0]);res[1].push(cm[1]);tab();busy=true;talk('Small sail: '+cm[0]+' centimeters. Large sail: '+cm[1]+' centimeters.').then(()=>{mk[0]=mk[1]=SX;gateT=0;back={t:0,x0:[bt[0].x,bt[1].x]};return wait(1400)}).then(next)}}
   else{const t=mk[i]<front(i)?'Pull the marker a little farther, to the front of the boat.':'Too far! Stop at the front of the boat.';mk[i]=SX;bad(t)}},
  tap:p=>{if(busy||done)return;const k=K();
   if(Math.hypot(p.x-knobAt[0],p.y-knobAt[1])<44){if(k==='knob'){lvl=1;SFX.click();busy=true;wait(800).then(next)}else if(k==='sail1'||k==='sail2')talk('First put the sails on the boats.');return}
   if(k==='count'){for(let i=0;i<2;i++){const b=bt[i];if(!caught[i]&&p.x>b.x&&p.x<b.x+BL+20&&p.y>sTop(i)-10&&p.y<LW[i]+10)return showCatch(i)}return}
   if(p.x>SX-26&&p.x<SX+40&&p.y>84&&p.y<356){if(k==='go'||k==='more')return race();if(k==='knob')return bad('First turn on the fan with its knob.')}}});
 const end=()=>{done=true;askBtns('fb','Look at your table. Which sail made the boat travel a longer distance?','انْظُرْ إِلَى جَدْوَلِكَ. أَيُّ شِرَاعٍ جَعَلَ الْقَارِبَ يَقْطَعُ مَسَافَةً أَطْوَلَ؟',[['The large sail: it catches more wind.','الشِّرَاعُ الْكَبِيرُ: يَلْتَقِطُ رِيَاحًا أَكْثَرَ.'],['The small sail: it catches more wind.','الشِّرَاعُ الصَّغِيرُ: يَلْتَقِطُ رِيَاحًا أَكْثَرَ.'],['Both sails gave the same distance.','الشِّرَاعَانِ أَعْطَيَا الْمَسَافَةَ نَفْسَهَا.']],f=>{if(!f)miss++;endLab(id,miss,'The larger the sail, the farther the wind pushes the boat.','كُلَّمَا كَبُرَ الشِّرَاعُ، دَفَعَتِ الرِّيَاحُ الْقَارِبَ مَسَافَةً أَبْعَدَ.')})};
 window.__sol=()=>{if(done)return{t:'ask'};if(busy||run||back||auto)return{t:'wait'};const k=K();
  if(k==='sail1'||k==='sail2'){const i=k==='sail1'?0:1,l=loose[i];const ox=l.sail===2?46:25,oy=l.sail===2?26:15;return{t:'drag',from:[l.x+ox,l.y-oy],to:[mastX(i),LW[i]-34]}}
  if(k==='knob')return{t:'tap',at:knobAt};if(k==='count'){const i=caught[0]?1:0;return{t:'tap',at:[mastX(i)+8,(sTop(i)+sBot(i))/2]}}
  if(k==='go'||k==='more')return{t:'tap',at:[SX+8,200]};if(k==='tape'){const i=mkDone[0]?1:0;return{t:'drag',from:[mk[i],TY[i]-10],to:[front(i),TY[i]-10]}}return{t:'wait'}};
 window.__st=()=>({si,k:K(),res,miss,busy});
 tab();talk('Two boats, one fan. Let\'s see which sail makes a boat go farther.').then(mis)}

/* ---------- Bonus show: steer a felucca with its sail, then start the Zafarana wind farm ---------- */
/* felucca seen from above: x,y = mast, a = heading in degrees, b = sail bulge 0..1 */
function feluccaTop(x,y,a,b,glow){return `<g transform="translate(${r1(x)},${r1(y)}) rotate(${r1(a)}) scale(1.3)">${shadowE(4,12,54,10)}<path d="M-50 0 Q-40 -17 10 -16 Q46 -12 60 0 Q46 12 10 16 Q-40 17 -50 0Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="3"/><path d="M-42 0 Q-34 -11 10 -10 Q40 -8 52 0 Q40 8 10 10 Q-34 11 -42 0Z" fill="#b45309"/><path d="M-40 -4 L48 -4 M-40 4 L48 4" stroke="#92400e" stroke-width="1.5"/>
 <path d="M0 -40 Q${r1(18+b*20)} 0 0 40" fill="url(#gSail)" stroke="#64748b" stroke-width="2.5" opacity=".95"/><line x1="0" y1="-42" x2="0" y2="42" stroke="#5a361e" stroke-width="5" stroke-linecap="round"/><circle r="5" fill="#5a361e"/>
 <line x1="0" y1="0" x2="62" y2="0" stroke="#facc15" stroke-width="3" stroke-dasharray="5 4"/><circle cx="74" cy="0" r="${glow?15:12}" fill="#facc15" stroke="#a16207" stroke-width="3"/><path d="M70 -5 L78 0 L70 5" stroke="#a16207" stroke-width="2.5" fill="none"/></g>`}
const palmTop=(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})">${[0,72,144,216,288].map(a=>`<path d="M0 0 Q14 -6 30 0 Q14 6 0 0Z" fill="#16a34a" stroke="#14532d" stroke-width="1" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#854d0e"/></g>`;
/* a wind turbine whose blades turn by angle a; brake = red clamp on the hub */
const turbineK=(x,gy,s,a,brake,glow)=>`<g transform="translate(${r1(x)},${gy}) scale(${s})">${shadowE(0,0,22,5)}<path d="M-7 0 L-3 -168 L3 -168 L7 0Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/><rect x="-10" y="-176" width="22" height="14" rx="5" fill="#e2e8f0" stroke="#94a3b8"/><g transform="translate(0,-170) rotate(${r1(a)})">${[0,120,240].map(k=>`<path d="M-3 0 L-6 -78 Q0 -90 7 -78 L4 0Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5" transform="rotate(${k})"/>`).join('')}</g><circle cy="-170" r="8" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>${brake?`<rect x="-12" y="-182" width="24" height="24" rx="5" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5"/><rect x="-7" y="-172" width="14" height="4" fill="#fff"/>`:''}${glow?`<circle cy="-170" r="34" fill="none" stroke="#facc15" stroke-width="5" stroke-dasharray="9 6"/>`:''}</g>`;
const windCloud=(x,y,puff)=>`<g transform="translate(${r1(x)},${r1(y)})">${cloudG(0,0,.8)}<circle cx="-8" cy="2" r="3" fill="#334155"/><circle cx="10" cy="2" r="3" fill="#334155"/><ellipse cx="28" cy="10" rx="${r1(4+puff*3)}" ry="${r1(4+puff*2)}" fill="#334155"/>${[0,1,2].map(k=>`<path d="M40 ${4+k*7} q${r1(12+puff*10)} -4 ${r1(24+puff*20)} 0" stroke="#7dd3fc" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g>`;

function bshow(id){const W=760,H=360;let part=0,miss=0,mm=0,busy=true,done=false,t=0,air=[];
 /* part A: the river */
 const POST=[40,186],START=[128,186],DOCK=[[668,78],[668,292]],RT=44,RB=330;
 let bo={x:START[0],y:START[1],a:0,sail:false,tied:true},dock=0,aim=0;
 /* part B: the wind farm */
 const GY=292,TX=[120,300,480];let ta=[0,0,0],tw=[0,0,0],brake=[1,1,1],wind=1,cl={x:70,y:64},dash=0;
 const sv=labShell(id,W,H);
 const S_=[['dock','Drag the yellow handle to turn the sail toward dock 1, then tap the rope post to untie the felucca.','اسْحَبِ الْمِقْبَضَ الْأَصْفَرَ لِتُدِيرَ الشِّرَاعَ نَحْوَ الرَّصِيفِ الْأَوَّلِ، ثُمَّ اضْغَطْ عَمُودَ الْحَبْلِ لِتَفُكَّ الْفُلُوكَةَ.'],
  ['dock','Now steer to dock 2: turn the sail with the yellow handle, then tap the rope post.','الْآنَ تَوَجَّهْ إِلَى الرَّصِيفِ الثَّانِي: أَدِرِ الشِّرَاعَ بِالْمِقْبَضِ الْأَصْفَرِ، ثُمَّ اضْغَطْ عَمُودَ الْحَبْلِ.'],
  ['brake','This is the Zafarana wind farm. Tap each turbine to take off its red brake.','هَذِهِ مَحَطَّةُ رِيَاحِ الزَّعْفَرَانَةِ. اضْغَطْ كُلَّ تُورْبِينٍ لِتَرْفَعَ عَنْهُ الْفَرْمَلَةَ الْحَمْرَاءَ.'],
  ['cloud','Drag the wind cloud over the turbines to make the wind stronger.','اسْحَبْ سَحَابَةَ الرِّيَاحِ فَوْقَ التُّورْبِينَاتِ لِتَجْعَلَ الرِّيَاحَ أَقْوَى.']];
 let si=0;const K=()=>S_[si]?S_[si][0]:'';
 const mis=()=>{mm=0;busy=true;return misBox('mis',si,S_.length,S_[si][1],S_[si][2]).then(()=>{busy=false})};
 const bad=s=>{miss++;mm++;SFX.bad();busy=true;return talk(s).then(()=>{busy=false})};
 const hand=()=>{const r=bo.a*Math.PI/180;return [bo.x+Math.cos(r)*96,bo.y+Math.sin(r)*96]};
 const sceneA=()=>{let a=`<rect width="${W}" height="${H}" fill="#e9d8a6"/><path d="M0 ${RT} Q380 ${RT-14} ${W} ${RT} L${W} ${RB} Q380 ${RB+14} 0 ${RB}Z" fill="url(#gWater)"/>`;
  for(let k=0;k<10;k++){const xx=(k*83+t*24)%W;a+=`<path d="M${r1(xx)} ${70+k*26} q12 -4 24 0 t24 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".4"/>`}
  a+=[[40,20],[190,24],[330,16],[520,22],[700,18],[90,348],[300,344],[470,350]].map(p=>palmTop(p[0],p[1],1.1)).join('');
  a+=airG(air)+pill(110,24,'wind →','#0369a1','#fff',15);
  a+=DOCK.map((d,i)=>`<g><rect x="${d[0]-10}" y="${d[1]-34}" width="104" height="68" fill="url(#gWood)" stroke="#5a361e" stroke-width="3"/>${[0,1,2,3].map(k=>`<line x1="${d[0]-10+k*26}" y1="${d[1]-34}" x2="${d[0]-10+k*26}" y2="${d[1]+34}" stroke="#5a361e" stroke-opacity=".5"/>`).join('')}${pill(d[0]+42,d[1]+(i?-42:52),i?'dock 2':'dock 1','#78350f','#fffbeb',14)}${i===dock&&!done?`<circle cx="${d[0]}" cy="${d[1]}" r="44" fill="none" stroke="#22c55e" stroke-width="4" stroke-dasharray="8 6" opacity=".8"/>`:''}</g>`).join('');
  a+=`<g><rect x="${POST[0]-9}" y="${POST[1]-26}" width="18" height="52" rx="6" fill="url(#gWood)" stroke="#5a361e" stroke-width="2.5"/><circle cx="${POST[0]}" cy="${POST[1]-26}" r="10" fill="#92400e"/>${mm>=2&&!busy&&bo.tied&&Math.abs(bo.a-aim)<12?ring(POST[0],POST[1],32):''}</g>`;
  if(bo.tied)a+=`<path d="M${POST[0]} ${POST[1]} Q${(POST[0]+bo.x)/2} ${POST[1]+18} ${bo.x-62} ${bo.y}" stroke="#a16207" stroke-width="3" fill="none"/>`;
  a+=feluccaTop(bo.x,bo.y,bo.a,bo.sail?1:.4,mm>=2&&!busy&&bo.tied&&Math.abs(bo.a-aim)>=12);
  $('llay').innerHTML=a};
 const sceneB=()=>{let a=skyRect(W,GY,.45,'zb')+`<rect y="${GY}" width="${W}" height="${H-GY}" fill="url(#gSand)"/><rect x="580" y="${GY-6}" width="180" height="80" fill="url(#gSea)"/>`;
  a+=airG(air);
  a+=TX.map((x,i)=>turbineK(x,GY,1,ta[i],brake[i],mm>=2&&!busy&&K()==='brake'&&brake[i])+(brake[i]?pill(x,GY+26,'brake on','#991b1b','#fff',13):pill(x,GY+26,'turning','#166534','#fff',13))).join('');
  const n=brake.filter(b=>!b).length;a+=`<path d="M${TX[0]} ${GY-12} L620 ${GY-12}" stroke="${n?'#facc15':'#94a3b8'}" stroke-width="5" stroke-dasharray="10 6" stroke-dashoffset="${r1(-dash)}"/>`;
  a+=[[624,GY-12],[690,GY-12],[656,GY-70],[722,GY-70]].map((h,i)=>houseG(h[0]+14,h[1],.85,i<(wind>1?n+1:n)&&n>0)).join('');
  a+=windCloud(cl.x,cl.y,wind>1?1:0)+(K()==='cloud'&&!busy&&mm>=2?ring(cl.x,cl.y,46):'');
  a+=pill(660,32,wind>1?'strong wind':'gentle wind','#0369a1','#fff',14);
  $('llay').innerHTML=a};
 const next=()=>{si++;busy=true;if(si>=S_.length)return endQ();if(si===2){part=1;air=[]}return wait(300).then(mis)};
 const reset=()=>{bo={x:START[0],y:START[1],a:bo.a,sail:false,tied:true}};
 frames(dt=>{t+=dt;
  if(part===0){airStep(air,dt,1,0,RT+10,RB-10,W);
   if(!bo.tied){const r=bo.a*Math.PI/180;bo.x+=Math.cos(r)*78*dt;bo.y+=Math.sin(r)*78*dt;const d=DOCK[dock];
    if(bo.y<RT+16||bo.y>RB-16){bo.tied=true;bo.sail=false;busy=true;wait(400).then(()=>{reset();return bad('The felucca hit the river bank. Turn the sail and try again.')})}
    else if(bo.x>=d[0]-58){if(Math.abs(bo.y-d[1])<46){bo.tied=true;busy=true;SFX.good();const was=dock;factLine('fb',was?'Great steering! The felucca reached dock 2.':'You changed the direction of the sail, so the wind pushed the boat where you wanted!',was?'إِبْحَارٌ رَائِعٌ! وَصَلَتِ الْفُلُوكَةُ إِلَى الرَّصِيفِ الثَّانِي.':'غَيَّرْتَ اتِّجَاهَ الشِّرَاعِ، فَدَفَعَتِ الرِّيَاحُ الْقَارِبَ إِلَى حَيْثُ تُرِيدُ!').then(()=>{if(!was){dock=1;aim=12;reset()}return next()})}
     else{bo.tied=true;busy=true;wait(300).then(()=>{reset();return bad('Missed the dock! Turn the sail a little and try again.')})}}}
   sceneA()}
  else{airStep(air,dt,wind,0,40,GY-60,W);for(let i=0;i<3;i++){const goal=brake[i]?0:(wind>1?420:160);tw[i]+=(goal-tw[i])*Math.min(1,dt*1.2);ta[i]+=tw[i]*dt}const n=brake.filter(b=>!b).length;dash+=dt*(n?(wind>1?90:40):0);sceneB()}});
 let what=null;
 dragSvg(sv,{down:p=>{if(busy||done)return false;
   if(part===0&&bo.tied&&Math.hypot(p.x-hand()[0],p.y-hand()[1])<34){what='h';return true}
   if(part===0&&!bo.tied&&Math.hypot(p.x-hand()[0],p.y-hand()[1])<40){what='h';return true}
   if(part===1&&K()==='cloud'&&Math.hypot(p.x-cl.x,p.y-cl.y)<50){what='c';return true}return false},
  move:p=>{if(what==='h'){const a=Math.atan2(p.y-bo.y,p.x-bo.x)*180/Math.PI;bo.a=clampN(a,-40,40)}if(what==='c'){cl.x=clampN(p.x,40,W-40);cl.y=clampN(p.y,30,150)}},
  up:()=>{const w_=what;what=null;if(w_==='c'){if(cl.x>TX[0]-20&&cl.x<TX[2]+40){wind=2;busy=true;SFX.good();cl={x:290,y:56};factLine('fb','A stronger wind turns the blades faster and makes more electricity.','الرِّيَاحُ الْأَقْوَى تُدِيرُ الرِّيَشَ أَسْرَعَ وَتُنْتِجُ كَهْرَبَاءَ أَكْثَرَ.').then(next)}else{cl={x:70,y:64};bad('Bring the cloud over the turbines.')}}}, 
  tap:p=>{if(busy||done)return;
   if(part===0&&bo.tied&&Math.hypot(p.x-POST[0],p.y-POST[1])<40){bo.tied=false;bo.sail=true;SFX.click();play('whoosh',.3);return}
   if(part===1&&K()==='brake'){for(let i=0;i<3;i++)if(brake[i]&&Math.abs(p.x-TX[i])<60&&p.y>GY-260&&p.y<GY+30){brake[i]=0;SFX.good();if(!brake.some(Boolean)){busy=true;factLine('fb','The turbines change wind energy into electrical energy!','تُحَوِّلُ التُّورْبِينَاتُ طَاقَةَ الرِّيَاحِ إِلَى طَاقَةٍ كَهْرَبِيَّةٍ!').then(next)}return}}}});
 const endQ=()=>{done=true;askBtns('fb','The turbines of the Zafarana plant change wind energy into ___ energy.','تُحَوِّلُ تُورْبِينَاتُ مَحَطَّةِ الزَّعْفَرَانَةِ طَاقَةَ الرِّيَاحِ إِلَى طَاقَةٍ ___.',[['electrical','كَهْرَبِيَّةٍ'],['sound','صَوْتِيَّةٍ'],['heat','حَرَارِيَّةٍ']],f=>{if(!f)miss++;endLab(id,miss,'You sailed the felucca and lit up the houses with wind power!','أَبْحَرْتَ بِالْفُلُوكَةِ وَأَضَأْتَ الْبُيُوتَ بِطَاقَةِ الرِّيَاحِ!')})};
 aim=-12;
 window.__sol=()=>{if(done)return{t:'ask'};if(busy)return{t:'wait'};const k=K();
  if(k==='dock'){if(!bo.tied)return{t:'wait'};if(Math.abs(bo.a-aim)>3){const h=hand(),r=aim*Math.PI/180;return{t:'drag',from:h,to:[bo.x+Math.cos(r)*110,bo.y+Math.sin(r)*110]}}return{t:'tap',at:POST}}
  if(k==='brake'){const i=brake.findIndex(Boolean);return{t:'tap',at:[TX[i],GY-120]}}
  if(k==='cloud')return{t:'drag',from:[cl.x,cl.y],to:[290,70]};return{t:'wait'}};
 window.__st=()=>({si,k:K(),miss,busy,bo,dock});
 talk('Welcome to the Nile! Egyptians have used wind power since ancient times.').then(mis)}
Object.assign(ACTS,{force,fan,sail,bshow});
