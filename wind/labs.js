/* ---------- Chapter 6 activities (hand-driven) ---------- */
const wait=ms=>new Promise(r=>later(r,ms));
function askBtns(box,q,qar,opts,cb){let first=true;$(box).innerHTML=`<div class="card pop" style="box-shadow:none;border:3px solid #fcd34d;background:#fffbeb"><b style="font-size:24px">${q}</b>${AR(qar)}<div class="row" style="justify-content:flex-start;margin-top:8px"><button class="btn sm w" id="${box}en">🔊 English</button><button class="btn sm w" id="${box}ar">🔊 عربي</button></div><div>${shuffle(opts.map((o,k)=>({o,k}))).map(x=>`<button class="btn opt" data-k="${x.k}">${x.o[0]}${x.o[1]?`<span class="ar" style="font-size:18px">${x.o[1]}</span>`:''}</button>`).join('')}</div></div>`;
 speakNext(q.replace(/<[^>]+>/g,''));$(box+'en').onclick=()=>speak(q.replace(/<[^>]+>/g,''));$(box+'ar').onclick=()=>sayAr(qar);
 document.querySelectorAll(`#${box} .opt`).forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(k===0){b.classList.add('right');SFX.good();document.querySelectorAll(`#${box} .opt`).forEach(x=>x.disabled=true);cb(first)}else{first=false;b.classList.add('wrong','shake');b.disabled=true;SFX.bad();speak('Hmm, not that one. Try again!')}})}
function factLine(box,en,ar){$(box).innerHTML=`<div class="say pop" style="margin-top:8px">${me('cheer')}<div class="bubble">✅ ${en}${AR(ar)}</div></div>`;speak(en)}
function misBox(id,i,n,t,ar){$(id).innerHTML=`<b>Mission ${i+1} of ${n}:</b> ${t} ${AR(ar)}`;sayMission(i,t)}
const drag2=(sv,onDown,onMove,onUp)=>{let on=false;sv.addEventListener('pointerdown',e=>{const p=svgPt(sv,e);if(onDown(p,e)){on=true;sv.setPointerCapture(e.pointerId);e.preventDefault()}});sv.addEventListener('pointermove',e=>{if(on)onMove(svgPt(sv,e))});const up=e=>{if(on){on=false;onUp(svgPt(sv,e))}};sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up)};
const starsBy=m=>m<=1?3:m<=3?2:1;
const ring=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#facc15" stroke-width="6" stroke-dasharray="10 6" pointer-events="none"><animate attributeName="r" values="${r};${r+8};${r}" dur="1s" repeatCount="indefinite"/></circle>`;
const handG=(x,y,c='#16a34a')=>`<g transform="translate(${x},${y})"><circle r="30" fill="${c}" stroke="#fff" stroke-width="4"/><text y="11" text-anchor="middle" font-size="32">🧤</text></g>`;

/* ---------- Lesson 1 lab: force moves, stops and turns a ball ---------- */
function force(id){const W=760,H=360,GY=300;let miss=0,step=0,busy=false,ball={x:150,y:GY-20,vx:0,vy:0},glove={x:620,y:200},pw=0,charging=false,anim=0,flags=null;
 const M=[['Hold the PUSH button, then let go. Push the ball that is at rest!','اضْغَطْ زِرَّ الدَّفْعِ مُطَوَّلًا، ثُمَّ اتْرُكْهُ. ادْفَعِ الْكُرَةَ السَّاكِنَةَ!'],
  ['The ball is rolling. Drag the green glove in front of it to stop it!','الْكُرَةُ تَتَدَحْرَجُ. اسْحَبِ الْقُفَّازَ الْأَخْضَرَ أَمَامَهَا لِتُوقِفَهَا!'],
  ['The ball is rolling again. Touch it from below with the glove to change its direction!','الْكُرَةُ تَتَدَحْرَجُ مِنْ جَدِيدٍ. الْمِسْهَا مِنْ أَسْفَلَ بِالْقُفَّازِ لِتُغَيِّرَ اتِّجَاهَهَا!'],
  ['Use a SMALL force: push gently, so the ball stops in the blue zone.','اسْتَخْدِمْ قُوَّةً صَغِيرَةً: ادْفَعْ بِرِفْقٍ، لِتَقِفَ الْكُرَةُ فِي الْمِنْطَقَةِ الزَّرْقَاءِ.'],
  ['Use a LARGE force: push hard, so the ball reaches the red zone.','اسْتَخْدِمْ قُوَّةً كَبِيرَةً: ادْفَعْ بِقُوَّةٍ، لِتَصِلَ الْكُرَةُ إِلَى الْمِنْطَقَةِ الْحَمْرَاءِ.']];
 const ZB=[260,380],ZR=[560,720];
 const scene=()=>`${outBG(W,H,GY,'fl')}${step>=3?`<rect x="${ZB[0]}" y="${GY-6}" width="${ZB[1]-ZB[0]}" height="18" fill="#3b82f6" opacity=".55"/>${pill((ZB[0]+ZB[1])/2,GY+40,'small force zone','#1d4ed8','#eff6ff',14)}<rect x="${ZR[0]}" y="${GY-6}" width="${ZR[1]-ZR[0]}" height="18" fill="#ef4444" opacity=".55"/>${pill((ZR[0]+ZR[1])/2,GY+40,'large force zone','#b91c1c','#fef2f2',14)}`:''}
  ${ballG(ball.x,ball.y,20)}${step===1||step===2?handG(glove.x,glove.y):''}${(step===1||step===2)&&miss>=2&&!busy?ring(step===1?ball.x+150:ball.x+120,step===1?GY-20:GY+0,40):''}
  ${step===0||step>=3?`<g transform="translate(40,40)"><rect width="30" height="200" rx="8" fill="#e2e8f0" stroke="#64748b"/><rect y="${200-pw*200}" width="30" height="${pw*200}" rx="8" fill="${pw>.6?'#ef4444':pw>.3?'#f59e0b':'#3b82f6'}"/>${pill(15,224,'force','#334155','#fff',13)}</g>`:''}`;
 $('act').innerHTML=head(id)+`<div class="card" style="padding:14px"><div id="mis" class="mission"></div><div id="sv"><svg viewBox="0 0 ${W} ${H}" id="fsv" style="display:block;border-radius:14px;touch-action:none">${DEFS}${WDEFS}<g id="lay"></g></svg></div><div class="row" id="ctl" style="margin-top:10px"><button class="btn big y" id="push">🫸 PUSH (hold)</button></div><div id="fb"></div></div>`;
 const paint=()=>{$('lay').innerHTML=scene()};
 const mis=()=>misBox('mis',step,M.length,M[step][0],M[step][1]);
 const roll=(vx,vy,onEnd,check,fk=.985)=>{busy=true;ball.vx=vx;ball.vy=vy;const tk=actTok;let last=performance.now();const fr=n=>{if(tk!==actTok)return;const dt=Math.min(40,n-last)/16.7;last=n;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.vx*=Math.pow(fk,dt);ball.vy*=Math.pow(fk,dt);if(ball.y<60){ball.y=60;ball.vy=-ball.vy}if(check&&check())return;$('lay').innerHTML=scene();if(Math.abs(ball.vx)+Math.abs(ball.vy)<.25||ball.x>W+30){busy=false;onEnd();return}requestAnimationFrame(fr)};requestAnimationFrame(fr)};
 const pushDist=p=>40+p*560; /* how far a push of power p sends the ball */
 const doPush=()=>{const d=pushDist(pw),v0=d*(1-.985)*1.02;const x0=ball.x;roll(v0,0,()=>{const dx=ball.x-x0;pw=0;
   if(step===0){factLine('fb','A force made the ball at rest move!','الْقُوَّةُ جَعَلَتِ الْكُرَةَ السَّاكِنَةَ تَتَحَرَّكُ!');next()}
   else if(step===3){if(ball.x>=ZB[0]&&ball.x<=ZB[1]){factLine('fb','A small force moved the ball a short distance.','الْقُوَّةُ الصَّغِيرَةُ حَرَّكَتِ الْكُرَةَ مَسَافَةً قَصِيرَةً.');next()}else{miss++;SFX.bad();speak(ball.x<ZB[0]?'Too gentle! Push a little more.':'Too hard! Push more gently.');resetBall()}}
   else if(step===4){if(ball.x>=ZR[0]){factLine('fb','A large force moved the ball a long distance. The greater the force, the greater its effect!','الْقُوَّةُ الْكَبِيرَةُ حَرَّكَتِ الْكُرَةَ مَسَافَةً طَوِيلَةً. كُلَّمَا زَادَتِ الْقُوَّةُ زَادَ تَأْثِيرُهَا!');next()}else{miss++;SFX.bad();speak('Push harder! Hold the button longer.');resetBall()}}})};
 const resetBall=()=>{later(()=>{ball={x:150,y:GY-20,vx:0,vy:0};paint()},900)};
 const rollIn=()=>{ball={x:-20,y:GY-20,vx:0,vy:0};glove={x:620,y:120};paint();
   roll(4.4,0,()=>{ if(step===1||step===2){miss++;SFX.bad();speak(step===1?'The ball got away. Put the glove in its way!':'Touch the ball from below while it rolls!');later(rollIn,700)}},()=>{
    const dx=ball.x-glove.x,dy=ball.y-glove.y;if(Math.hypot(dx,dy)<50){
     if(step===1&&glove.x>ball.x){ball.vx=0;ball.vy=0;busy=false;paint();SFX.good();factLine('fb','A force stopped the moving ball!','الْقُوَّةُ أَوْقَفَتِ الْكُرَةَ الْمُتَحَرِّكَةَ!');next();return true}
     if(step===2&&glove.y>ball.y-5){const sp=Math.hypot(ball.vx,ball.vy);ball.vx=sp*.6;ball.vy=-sp*.8;SFX.good();roll(ball.vx,ball.vy,()=>{factLine('fb','A force changed the direction of the moving ball!','الْقُوَّةُ غَيَّرَتِ اتِّجَاهَ الْكُرَةِ الْمُتَحَرِّكَةِ!');next()});return true}}return false},.998)};
 const next=()=>{step++;later(()=>{if(step>=M.length)return end();ball={x:150,y:GY-20,vx:0,vy:0};paint();mis();$('ctl').style.display=(step===1||step===2)?'none':'flex';if(step===1||step===2)later(rollIn,2500)},1800)};
 const end=()=>{$('ctl').style.display='none';askBtns('fb','What is meant by force?','مَا الْمَقْصُودُ بِالْقُوَّةِ؟',[['An effect that moves an object at rest, stops a moving object, or changes its direction.','مُؤَثِّرٌ يُحَرِّكُ الْجِسْمَ السَّاكِنَ، أَوْ يُوقِفُ الْمُتَحَرِّكَ، أَوْ يُغَيِّرُ اتِّجَاهَهُ.'],['An effect that only makes objects bigger.','مُؤَثِّرٌ يُكَبِّرُ الْأَجْسَامَ فَقَطْ.'],['The color of a moving object.','لَوْنُ الْجِسْمِ الْمُتَحَرِّكِ.']],f=>{if(!f)miss++;later(()=>finish(id,starsBy(miss),'You used forces to move, stop and turn the ball!','اسْتَخْدَمْتَ الْقُوَّةَ لِتُحَرِّكَ الْكُرَةَ وَتُوقِفَهَا وَتُغَيِّرَ اتِّجَاهَهَا!'),1500)})};
 const wire=()=>{const sv=$('fsv');if(!sv)return;drag2(sv,p=>(step===1||step===2)&&Math.hypot(p.x-glove.x,p.y-glove.y)<55,p=>{glove.x=Math.max(30,Math.min(W-30,p.x));glove.y=Math.max(40,Math.min(H-20,p.y));if(!busy)paint()},()=>{})};
 const pb=$('push');let t0=0,iv=null;
 const down=e=>{e.preventDefault();if(busy||!(step===0||step>=3)||VB)return;charging=true;t0=performance.now();iv=every(()=>{pw=Math.min(1,(performance.now()-t0)/2200);paint()},50)};
 const up=()=>{if(!charging)return;charging=false;clearInterval(iv);if(pw<.03){pw=0;return}SFX.click();doPush()};
 pb.addEventListener('pointerdown',down);pb.addEventListener('pointerup',up);pb.addEventListener('pointerleave',up);
 window.__fs=()=>({step,ball,glove,busy,miss});wire();paint();mis();speak('Forces can move, stop and turn things. Let\'s try!')}

/* ---------- Lesson 1 and 2 labs: a car with a sail in front of a fan ---------- */
function carLab(id,mode){const W=760,H=330,GY=270,FX=50,SX=190,PX=1.8,CL=81;let miss=0,si=0,busy=false,sp=0,sail=mode==='fan'?1:0,carX=SX-CL,tape=SX,running=false,phase='',trial=0;
 const rows=mode==='fan'?[['weak wind (low speed)','رِيَاحٌ ضَعِيفَةٌ (سُرْعَةٌ مُنْخَفِضَةٌ)'],['strong wind (high speed)','رِيَاحٌ قَوِيَّةٌ (سُرْعَةٌ عَالِيَةٌ)']]:[['small sail','شِرَاعٌ صَغِيرٌ'],['large sail','شِرَاعٌ كَبِيرٌ']];
 const res=[[],[]];let cond=0,dist=0;const BASE=mode==='fan'?[70,190]:[65,150];
 /* steps */
 const S=[];const add=(k,en,ar)=>S.push({k,en,ar});
 if(mode==='fan')add('low','Tap the LOW speed button. A low speed is a weak wind.','اضْغَطْ زِرَّ السُّرْعَةِ الْمُنْخَفِضَةِ. السُّرْعَةُ الْمُنْخَفِضَةُ رِيَاحٌ ضَعِيفَةٌ.');else add('sail1','Drag the small sail onto the car\'s mast.','اسْحَبِ الشِّرَاعَ الصَّغِيرَ إِلَى صَارِي السَّيَّارَةِ.');
 const trials=c=>{for(let t=0;t<3;t++){add('run','Turn on the fan for trial '+(t+1)+'.','شَغِّلِ الْمِرْوَحَةَ لِلْمُحَاوَلَةِ رَقْمِ '+(t+1)+'.');add('tape','Drag the yellow tape end to the front of the car to measure the distance.','اسْحَبْ طَرَفَ الشَّرِيطِ الْأَصْفَرِ إِلَى مُقَدِّمَةِ السَّيَّارَةِ لِتَقِيسَ الْمَسَافَةَ.');if(!(c===1&&t===2))add('back','Drag the car back: put its front on the start line.','اسْحَبِ السَّيَّارَةَ إِلَى الْخَلْفِ: ضَعْ مُقَدِّمَتَهَا عَلَى خَطِّ الْبِدَايَةِ.')}};
 trials(0);
 if(mode==='fan')add('high','Tap the HIGH speed button. A high speed is a strong wind.','اضْغَطْ زِرَّ السُّرْعَةِ الْعَالِيَةِ. السُّرْعَةُ الْعَالِيَةُ رِيَاحٌ قَوِيَّةٌ.');else{add('off','Take off the small sail: drag it back to the box.','انْزِعِ الشِّرَاعَ الصَّغِيرَ: اسْحَبْهُ إِلَى الصُّنْدُوقِ.');add('sail2','Drag the large sail onto the mast. Keep the same fan speed.','اسْحَبِ الشِّرَاعَ الْكَبِيرَ إِلَى الصَّارِي. حَافِظْ عَلَى نَفْسِ سُرْعَةِ الْمِرْوَحَةِ.')}
 trials(1);
 if(mode==='sail')sp=1;
 const BOX=[620,70],MAST=()=>[carX+30*.9,GY-60];let dragSail=null,dragXY=[0,0];
 const sailPiece=(x,y,sz)=>`<g transform="translate(${x},${y})"><line x1="0" y1="${sz===2?50:26}" x2="0" y2="${sz===2?-50:-26}" stroke="#8b5a2b" stroke-width="4"/><path d="M3 ${sz===2?-48:-24} Q${sz===2?78:40} 0 3 ${sz===2?48:24}Z" fill="url(#gSail)" stroke="#64748b" stroke-width="2"/></g>`;
 const scene=()=>{const cur=S[si]||{};const front=carX+90*.9;let a=`${roomBG(W,H)}${fanG(FX,GY-82,.8,running?sp:0)}${running?windG(FX+40,GY-150,Math.min(500,carX-FX+80),110,sp,sp>1?7:4):''}${startLine(SX,GY,70,'start')}`;
  a+=`<g>${Array.from({length:31},(_,i)=>`<line x1="${SX+i*18}" y1="${GY+6}" x2="${SX+i*18}" y2="${GY+(i%5?14:22)}" stroke="#713f12" stroke-width="2"/>${i%5?'':`<text x="${SX+i*18}" y="${GY+38}" text-anchor="middle" font-size="13" font-weight="800" fill="#713f12">${i*10}</text>`}`).join('')}<text x="${SX+540}" y="${GY+56}" text-anchor="middle" font-size="13" font-weight="800" fill="#713f12">cm</text></g>`;
  a+=`<rect x="${SX}" y="${GY+2}" width="${tape-SX}" height="10" fill="#fde047" stroke="#a16207"/><g transform="translate(${tape},${GY+7})"><rect x="-10" y="-14" width="20" height="28" rx="5" fill="#facc15" stroke="#a16207" stroke-width="2"/></g>`;
  a+=carG(carX,GY,.9,sail);
  if(mode==='sail'){a+=`<rect x="${BOX[0]-70}" y="${BOX[1]-55}" width="190" height="120" rx="14" fill="#fff7ed" stroke="#fdba74" stroke-width="3"/>${pill(BOX[0]+25,BOX[1]+80,'sail box','#9a3412','#fff7ed',13)}`;if(sail!==1&&dragSail!==1)a+=sailPiece(BOX[0]-30,BOX[1],1);if(sail!==2&&dragSail!==2)a+=sailPiece(BOX[0]+50,BOX[1],2);if(dragSail)a+=sailPiece(dragXY[0],dragXY[1],dragSail)}
  if(miss>=2&&!busy){const m=cur.k;if(m==='tape')a+=ring(front,GY+7,26);if(m==='back')a+=ring(SX-40,GY-20,40);if(m==='sail1')a+=ring(BOX[0]-30,BOX[1],40);if(m==='sail2')a+=ring(BOX[0]+50,BOX[1],50);if(m==='off')a+=ring(BOX[0]+25,BOX[1],60);if(m==='sail1'||m==='sail2')a+=ring(...MAST(),30)}
  return a};
 const table=()=>`<table class="rtab"><tr><th></th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th></tr>${rows.map((r,i)=>`<tr><th>${r[0]}${AR(r[1])}</th>${[0,1,2].map(t=>`<td>${res[i][t]!=null?res[i][t]+' cm':''}</td>`).join('')}</tr>`).join('')}</table>`;
 $('act').innerHTML=head(id)+`<div class="card" style="padding:14px"><div id="mis" class="mission"></div><div id="sv"><svg viewBox="0 0 ${W} ${H}" id="csv" style="display:block;border-radius:14px;touch-action:none">${DEFS}${WDEFS}<g id="lay"></g></svg></div><div class="row" id="ctl" style="margin-top:10px">${mode==='fan'?`<button class="btn b" id="lo">🍃 LOW speed</button><button class="btn r" id="hi">💨 HIGH speed</button>`:''}<button class="btn big g" id="on">▶ Turn on the fan</button></div><div id="tab">${table()}</div><div id="fb"></div></div>`;
 const paint=()=>{$('lay').innerHTML=scene();$('tab').innerHTML=table()};
 const mis=()=>{const s=S[si];misBox('mis',si,S.length,s.en,s.ar)};
 const ok=()=>{SFX.good();si++;if(si>=S.length)return end();paint();later(mis,500)};
 const bad=t=>{miss++;SFX.bad();speak(t);paint()};
 const run=()=>{busy=true;running=true;dist=Math.round(BASE[cond]*(.93+Math.random()*.14));const T=3200,x0=carX,tk=actTok,s0=performance.now();play('whoosh',.3);
  const fr=n=>{if(tk!==actTok)return;const k=Math.min(1,(n-s0)/T);carX=x0+dist*PX*(1-(1-k)*(1-k));$('lay').innerHTML=scene();if(k<1)requestAnimationFrame(fr);else{running=false;busy=false;paint();ok()}};requestAnimationFrame(fr)};
 $('on').onclick=()=>{if(busy||VB)return;const k=(S[si]||{}).k;if(k!=='run')return bad(k==='low'||k==='high'?'First choose the fan speed.':'Not yet! Finish the mission first.');if(!sp)return bad('Choose a speed first.');SFX.click();run()};
 if(mode==='fan'){$('lo').onclick=()=>{if(busy)return;const k=S[si].k;if(k==='low'){sp=1;cond=0;ok()}else if(k==='high')bad('That is the low speed. We need a strong wind now!');else speak('The fan is on low speed.')};
  $('hi').onclick=()=>{if(busy)return;const k=S[si].k;if(k==='high'){sp=2;cond=1;ok()}else if(k==='low')bad('Start with the low speed: the weak wind.');else speak(sp===2?'The fan is on high speed.':'Not yet! Finish the weak wind trials first.')}}
 const wire=()=>{const sv=$('csv');if(!sv)return;let what=null;
  drag2(sv,p=>{if(busy)return false;const k=(S[si]||{}).k,front=carX+90*.9;
    if(k==='tape'&&Math.abs(p.x-tape)<40&&Math.abs(p.y-(GY+7))<40){what='tape';return true}
    if(k==='back'&&p.x>carX-10&&p.x<carX+100&&p.y>GY-70&&p.y<GY+10){what='car';dragXY=[p.x-carX,0];return true}
    if(mode==='sail'){if(k==='sail1'&&Math.hypot(p.x-(BOX[0]-30),p.y-BOX[1])<50){what='s';dragSail=1;dragXY=[p.x,p.y];return true}
     if(k==='sail2'&&Math.hypot(p.x-(BOX[0]+50),p.y-BOX[1])<60){what='s';dragSail=2;dragXY=[p.x,p.y];return true}
     if(k==='off'&&sail===1&&Math.hypot(p.x-MAST()[0],p.y-(GY-75))<60){what='s';dragSail=1;sail=0;dragXY=[p.x,p.y];return true}
     if((k==='sail1'||k==='sail2')&&Math.hypot(p.x-(BOX[0]+(k==='sail1'?50:-30)),p.y-BOX[1])<50){bad('Not that sail! Look at the mission.');return false}}
    if(k==='run'||k==='low'||k==='high'){return false}
    return false},
   p=>{if(what==='tape'){tape=Math.max(SX,Math.min(SX+540,p.x))}else if(what==='car'){carX=Math.max(SX-CL-40,Math.min(W-100,p.x-dragXY[0]))}else if(what==='s'){dragXY=[p.x,p.y]}$('lay').innerHTML=scene()},
   p=>{const k=(S[si]||{}).k,front=carX+90*.9;
    if(what==='tape'){if(Math.abs(tape-front)<26){tape=front;res[cond].push(Math.round((front-SX)/PX));trial++;ok();later(()=>{tape=SX;paint()},1600)}else{bad(tape<front?'Pull the tape a little farther, to the front of the car.':'Too far! Stop at the front of the car.')}}
    else if(what==='car'){if(Math.abs(carX+CL-SX)<30){carX=SX-CL;ok()}else{bad('Put the front of the car right on the start line.')}}
    else if(what==='s'){const m=MAST();if(k==='off'){if(p.x>BOX[0]-80&&p.y<BOX[1]+70){dragSail=null;ok()}else{sail=1;dragSail=null;bad('Drop the small sail inside the sail box.')}}
     else{if(Math.hypot(p.x-m[0],p.y-m[1])<70){sail=dragSail;if(k==='sail2')cond=1;dragSail=null;ok()}else{dragSail=null;bad('Drop the sail on the car\'s mast.')}}}
    what=null;paint()})};
 const end=()=>{$('ctl').style.display='none';const avg=r=>Math.round(r.reduce((a,b)=>a+b,0)/r.length);
  const q=mode==='fan'?['Look at your table. Which wind made the car travel a longer distance?','انْظُرْ إِلَى جَدْوَلِكَ. أَيُّ رِيَاحٍ جَعَلَتِ السَّيَّارَةَ تَقْطَعُ مَسَافَةً أَطْوَلَ؟',[['The strong wind: it exerts a larger pushing force.','الرِّيَاحُ الْقَوِيَّةُ: تَبْذُلُ قُوَّةَ دَفْعٍ أَكْبَرَ.'],['The weak wind: it exerts a larger pushing force.','الرِّيَاحُ الضَّعِيفَةُ: تَبْذُلُ قُوَّةَ دَفْعٍ أَكْبَرَ.'],['Both winds gave the same distance.','الرِّيَاحَانِ أَعْطَتَا الْمَسَافَةَ نَفْسَهَا.']]]
   :['Look at your table. Which sail made the car travel a longer distance?','انْظُرْ إِلَى جَدْوَلِكَ. أَيُّ شِرَاعٍ جَعَلَ السَّيَّارَةَ تَقْطَعُ مَسَافَةً أَطْوَلَ؟',[['The large sail: it catches more wind.','الشِّرَاعُ الْكَبِيرُ: يَلْتَقِطُ رِيَاحًا أَكْثَرَ.'],['The small sail: it catches more wind.','الشِّرَاعُ الصَّغِيرُ: يَلْتَقِطُ رِيَاحًا أَكْثَرَ.'],['Both sails gave the same distance.','الشِّرَاعَانِ أَعْطَيَا الْمَسَافَةَ نَفْسَهَا.']]];
  askBtns('fb',q[0],q[1],q[2],f=>{if(!f)miss++;const en=mode==='fan'?'Strong winds push the car faster and farther than weak winds.':'The larger the sail, the more wind it catches, and the farther the car travels.',ar=mode==='fan'?'الرِّيَاحُ الْقَوِيَّةُ تَدْفَعُ السَّيَّارَةَ أَسْرَعَ وَأَبْعَدَ مِنَ الرِّيَاحِ الضَّعِيفَةِ.':'كُلَّمَا كَبُرَ الشِّرَاعُ الْتَقَطَ رِيَاحًا أَكْثَرَ، وَقَطَعَتِ السَّيَّارَةُ مَسَافَةً أَبْعَدَ.';later(()=>finish(id,starsBy(miss),en,ar),1400)})};
 window.__cs=()=>({si,carX,tape,sail,res,miss,busy});wire();paint();mis();speak(mode==='fan'?'Let\'s test a weak wind and a strong wind on the same car.':'Let\'s test a small sail and a large sail with the same wind.')}
function fan(id){carLab(id,'fan')}
function sail(id){carLab(id,'sail')}

/* ---------- Bonus: the felucca and the Zafarana wind farm ---------- */
function bshow(id){const W=760,H=360;let part=0,ang=0,boat={x:90,y:180},miss=0,busy=false,dock=0,spin=[0,0,0],wind=1;
 const DOCK=[[600,80],[600,280]],ANG={'-1':-12,'0':0,'1':12};
 const sceneA=()=>{let a=`<rect width="${W}" height="${H}" fill="#d9f99d"/><path d="M0 40 Q380 10 760 40 L760 330 Q380 350 0 330Z" fill="url(#gWater)"/>${windG(0,60,760,240,1,7)}${pill(100,26,'wind →','#0369a1','#fff',15)}`;
  a+=DOCK.map((d,i)=>`<g><rect x="${d[0]}" y="${d[1]-26}" width="110" height="52" fill="url(#gWood)" stroke="#5a361e" stroke-width="3"/>${pill(d[0]+55,d[1]+44,i?'dock 2':'dock 1','#78350f','#fffbeb',14)}${i===dock&&part===0?ring(d[0]+20,d[1],34):''}</g>`).join('');
  const r=ANG[ang];a+=`<g transform="translate(${boat.x},${boat.y}) rotate(${r})"><path d="M-46 0 Q-10 -20 50 0 Q-10 20 -46 0Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="3"/><line x1="0" y1="0" x2="${-10}" y2="${0}" stroke="#5a361e" stroke-width="4"/><path d="M-6 -2 L-30 -40 L18 -6Z" fill="url(#gSail)" stroke="#64748b" stroke-width="2"/></g>`;
  return `<svg viewBox="0 0 ${W} ${H}" style="display:block;border-radius:14px">${DEFS}${WDEFS}${a}</svg>`};
 const sceneB=()=>{const GY=290;let a=`${skyRect(W,GY,.5,'zb')}<rect y="${GY}" width="${W}" height="${H-GY}" fill="url(#gSand)"/><rect x="560" y="${GY-4}" width="200" height="80" fill="url(#gSea)"/>${windG(0,30,760,140,wind,wind>1?8:5)}`;
  a+=[120,250,380].map((x,i)=>`<g class="tb" data-i="${i}" style="cursor:pointer">${turbineG(x,GY,.95,spin[i]?wind:0)}<rect x="${x-60}" y="${GY-240}" width="120" height="250" fill="#000" opacity="0"/>${!spin[i]?pill(x,GY+24,'tap to start','#334155','#fff',13):''}${!spin[i]&&miss>=2?ring(x,GY-140,40):''}</g>`).join('');
  const n=spin.filter(Boolean).length;a+=`<path d="M380 ${GY-20} L600 ${GY-20}" stroke="${n?'#facc15':'#94a3b8'}" stroke-width="5" stroke-dasharray="10 6">${n?`<animate attributeName="stroke-dashoffset" values="32;0" dur="${wind>1?.3:.6}s" repeatCount="indefinite"/>`:''}</path>`;
  a+=[[620,GY-20],[690,GY-20],[655,GY-80]].map((h,i)=>houseG(h[0],h[1],.9,i<n)).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="display:block;border-radius:14px">${DEFS}${WDEFS}${a}</svg>`};
 $('act').innerHTML=head(id)+`<div class="card" style="padding:14px"><div id="mis" class="mission"></div><div id="sv"></div><div class="row" id="ctl" style="margin-top:10px"></div><div id="fb"></div></div>`;
 const ctlA=()=>{$('ctl').innerHTML=`<button class="btn w" data-a="-1">↗ Sail up</button><button class="btn w" data-a="0">➡ Sail straight</button><button class="btn w" data-a="1">↘ Sail down</button><button class="btn big g" id="go">⛵ Let the wind push!</button>`;
  document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(busy)return;SFX.click();ang=+b.dataset.a;document.querySelectorAll('[data-a]').forEach(x=>x.classList.toggle('y',x===b));$('sv').innerHTML=sceneA()});
  $('go').onclick=()=>{if(busy||VB)return;busy=true;const r=ANG[ang]*Math.PI/180,tk=actTok;let last=performance.now();play('whoosh',.3);
   const fr=n=>{if(tk!==actTok)return;const dt=Math.min(40,n-last)/16.7;last=n;boat.x+=Math.cos(r)*3.2*dt;boat.y+=Math.sin(r)*3.2*dt;$('sv').innerHTML=sceneA();const d=DOCK[dock];
    if(boat.x>=d[0]-30){busy=false;if(Math.abs(boat.y-d[1])<40){SFX.good();if(dock===0){dock=1;boat={x:90,y:180};factLine('fb','You changed the direction of the sail, so the wind pushed the boat where you wanted!','غَيَّرْتَ اتِّجَاهَ الشِّرَاعِ، فَدَفَعَتِ الرِّيَاحُ الْقَارِبَ إِلَى حَيْثُ تُرِيدُ!');later(()=>{$('sv').innerHTML=sceneA();misA()},2600)}else{factLine('fb','The felucca changes wind energy into motion energy.','تُحَوِّلُ الْفُلُوكَةُ طَاقَةَ الرِّيَاحِ إِلَى طَاقَةِ حَرَكَةٍ.');later(startB,2800)}}else{miss++;SFX.bad();speak('The boat missed the dock. Change the direction of the sail and try again!');boat={x:90,y:180};$('sv').innerHTML=sceneA()}return}
    if(boat.y<30||boat.y>H-20){busy=false;miss++;SFX.bad();speak('The boat hit the river bank. Try another sail direction!');boat={x:90,y:180};$('sv').innerHTML=sceneA();return}
    requestAnimationFrame(fr)};requestAnimationFrame(fr)}};
 const misA=()=>misBox('mis',dock,4,dock?'Now sail the felucca to dock 2. Choose the sail direction, then let the wind push.':'Sail the felucca to dock 1. Choose the sail direction, then let the wind push.',dock?'الْآنَ أَبْحِرْ بِالْفُلُوكَةِ إِلَى الرَّصِيفِ الثَّانِي. اخْتَرِ اتِّجَاهَ الشِّرَاعِ، ثُمَّ دَعِ الرِّيَاحَ تَدْفَعُ.':'أَبْحِرْ بِالْفُلُوكَةِ إِلَى الرَّصِيفِ الْأَوَّلِ. اخْتَرِ اتِّجَاهَ الشِّرَاعِ، ثُمَّ دَعِ الرِّيَاحَ تَدْفَعُ.');
 const startB=()=>{part=1;$('fb').innerHTML='';$('ctl').innerHTML='';$('sv').innerHTML=sceneB();wireB();misBox('mis',2,4,'This is the Zafarana wind farm. Tap each turbine to start it, and light up the houses!','هَذِهِ مَحَطَّةُ رِيَاحِ الزَّعْفَرَانَةِ. اضْغَطْ كُلَّ تُورْبِينٍ لِيَبْدَأَ، وَأَضِئِ الْبُيُوتَ!')};
 const wireB=()=>{document.querySelectorAll('.tb').forEach(g=>g.onclick=()=>{const i=+g.dataset.i;if(spin[i]||busy)return;spin[i]=1;SFX.good();$('sv').innerHTML=sceneB();wireB();if(spin.every(Boolean)&&wind===1){factLine('fb','The turbines change wind energy into electrical energy!','تُحَوِّلُ التُّورْبِينَاتُ طَاقَةَ الرِّيَاحِ إِلَى طَاقَةٍ كَهْرَبِيَّةٍ!');later(()=>{misBox('mis',3,4,'Make the wind stronger, and watch the turbines!','اجْعَلِ الرِّيَاحَ أَقْوَى، وَشَاهِدِ التُّورْبِينَاتِ!');$('ctl').innerHTML=`<button class="btn big r" id="sw">💨 Stronger wind</button>`;$('sw').onclick=()=>{if(wind>1)return;wind=2;SFX.click();$('sv').innerHTML=sceneB();factLine('fb','A stronger wind makes the turbines spin faster.','الرِّيَاحُ الْأَقْوَى تَجْعَلُ التُّورْبِينَاتِ تَدُورُ أَسْرَعَ.');$('ctl').innerHTML='';later(endQ,2600)}},2600)}})};
 const endQ=()=>askBtns('fb','The turbines of the Zafarana plant change wind energy into ___ energy.','تُحَوِّلُ تُورْبِينَاتُ مَحَطَّةِ الزَّعْفَرَانَةِ طَاقَةَ الرِّيَاحِ إِلَى طَاقَةٍ ___.',[['electrical','كَهْرَبِيَّةٍ'],['sound','صَوْتِيَّةٍ'],['heat','حَرَارِيَّةٍ']],f=>{if(!f)miss++;later(()=>finish(id,starsBy(miss),'You sailed the felucca and lit up the houses with wind power!','أَبْحَرْتَ بِالْفُلُوكَةِ وَأَضَأْتَ الْبُيُوتَ بِقُوَّةِ الرِّيَاحِ!'),1400)});
 $('sv').innerHTML=sceneA();ctlA();misA();speak('Welcome to the Nile! Egyptians have used wind power since ancient times.')}
Object.assign(ACTS,{force,fan,sail,bshow});
