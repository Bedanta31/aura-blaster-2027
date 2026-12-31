(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const REDEEM_CODES=['ADD_REDEEM_CODE_1','ADD_REDEEM_CODE_2','ADD_REDEEM_CODE_3','ADD_REDEEM_CODE_4','ADD_REDEEM_CODE_5'];
const GUILD=[
 {q:'Who is the richest player in AURA BLASTER?',o:[['UID 5114792150','5114792150'],['UID 1100053305','1100053305'],['UID 1259318230','1259318230'],['UID 3018377528','3018377528']],a:0},
 {q:'What is our real guild name?',o:[['AURA BLASTER','GUILD'],['AURA FORCE','FAKE'],['AURA LEGENDS','FAKE'],['BLASTER SQUAD','FAKE']],a:0},
 {q:'Who is the guild leader of AURA BLASTER?',o:[['Farex','LEADER'],['Rex','FAKE'],['Blaze','FAKE'],['Shadow','FAKE']],a:0}
];
const firebaseConfig={apiKey:"AIzaSyAodkc4kiGGreIBv1I5vojyPD3ya4e-MRM",authDomain:"aura-blaster-2027.firebaseapp.com",databaseURL:"https://aura-blaster-2027-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"aura-blaster-2027",storageBucket:"aura-blaster-2027.firebasestorage.app",messagingSenderId:"628397622279",appId:"1:628397622279:web:a937217d103ebfa54a96a2",measurementId:"G-9JMK1ZRWZ4"};
const app=firebase.initializeApp(firebaseConfig),auth=firebase.auth(),db=firebase.database(),playersRef=db.ref('event2027/players');
const RESULT_AT=Date.parse('2027-01-01T00:15:00+05:30');
let player='',uid='',doneSet=new Set(),raf=0,timer=0,ranked=[],resultTimer=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function refresh(){const n=doneSet.size;$('#progressText').textContent=n+' / 9 COMPLETED · '+(n*10)+' PTS';$('#progressPercent').textContent=Math.round(n/9*100)+'%';$('#progressBar').style.width=n/9*100+'%';$('#playerGreeting').textContent=player?'Player: '+player+' · Firebase connected':'Register to begin.';for(let i=1;i<=9;i++){$('#c'+i).classList.toggle('completed',doneSet.has(i));$('#c'+i+' .challenge-btn').disabled=!player||doneSet.has(i)||Date.now()>=RESULT_AT;}renderRewards();}
function renderRewards(){for(let k=1;k<=5;k++){const card=$('#reward'+k);if(card)card.hidden=true;}}
async function persist(){if(!uid)return;const timestamp=firebase.database.ServerValue.TIMESTAMP;const patch={name:player,done:[...doneSet].sort((a,b)=>a-b),points:doneSet.size*10,lastTaskAt:timestamp,updatedAt:timestamp};if(doneSet.size===9)patch.finishTime=timestamp;await playersRef.child(uid).update(patch);}
async function register(){const v=$('#playerName').value.trim();if(v.length<2){$('#playerGreeting').textContent='Enter at least 2 characters.';return;}if(!uid){$('#playerGreeting').textContent='Connecting to Firebase. Try again in a moment.';return;}if(Date.now()>=RESULT_AT){$('#playerGreeting').textContent='Registration is closed. Results are being finalized.';return;}if(player&&player!==v){$('#playerGreeting').textContent='This Firebase profile is already registered as '+player+'.';$('#playerName').value=player;return;}player=v;try{await playersRef.child(uid).update({name:player,done:[...doneSet],points:doneSet.size*10,registeredAt:firebase.database.ServerValue.TIMESTAMP});$('#playerName').disabled=true;$('#registerBtn').disabled=true;refresh();}catch(e){$('#playerGreeting').textContent='Firebase save failed: '+e.message;}}
$('#registerBtn').onclick=register;
function updateLeaderboard(snapshot){ranked=[];snapshot.forEach(child=>{const p=child.val()||{};if(p.name)ranked.push({uid:child.key,...p,done:Array.isArray(p.done)?p.done:[]});});ranked.sort((a,b)=>(Number(b.points)||0)-(Number(a.points)||0)||((Number(a.finishTime||a.lastTaskAt)||Infinity)-(Number(b.finishTime||b.lastTaskAt)||Infinity))||String(a.name).localeCompare(String(b.name)));const eligible=ranked.filter(p=>p.done.length>=3);const box=$('#leaderboardRows');if(!eligible.length)box.innerHTML='<p class="empty-board">No eligible players yet. Complete at least 3 challenges to enter the ranking.</p>';else box.innerHTML='<div class="leader-row leader-head"><span>RANK / PLAYER</span><span>TASKS</span><span>POINTS</span></div>'+eligible.slice(0,20).map((p,i)=>'<div class="leader-row '+(p.uid===uid?'self':'')+'"><span><b>#'+(i+1)+' · '+esc(p.name)+'</b>'+(p.uid===uid?' <small>YOU</small>':'')+'</span><span>'+p.done.length+'/9</span><strong>'+(Number(p.points)||0)+'</strong></div>').join('');$('#leaderboardStatus').textContent=eligible.length+' ELIGIBLE';const remaining=RESULT_AT-Date.now();$('#resultNote').textContent=remaining>0?'Results unlock at 12:15 AM IST · '+eligible.length+' eligible player(s).':'RESULT ANNOUNCED · Top 3 eligible players ranked by points and completion time.';if(remaining<=0)showWinnerCodes(eligible);else renderRewards();}
function showWinnerCodes(eligible){for(let k=1;k<=5;k++){const card=$('#reward'+k);if(card)card.hidden=true;}const myRank=eligible.findIndex(p=>p.uid===uid);if(myRank>=0&&myRank<5){const card=$('#reward'+(myRank+1));if(!card)return;card.hidden=false;card.querySelector('code').textContent=REDEEM_CODES[myRank];card.querySelector('button').disabled=REDEEM_CODES[myRank].startsWith('ADD_');card.querySelector('button').onclick=async()=>{try{await navigator.clipboard.writeText(REDEEM_CODES[myRank]);card.querySelector('button').textContent='COPIED ✓';}catch(e){$('#resultNote').textContent='Select and copy your code manually.';}};}else $('#resultNote').textContent='RESULT ANNOUNCED · You are not in the top 5 this time. Thanks for playing!';}
$('#playerName').value='';
auth.signInAnonymously().catch(e=>{$('#playerGreeting').textContent='Firebase sign-in failed: '+e.message;$('#leaderboardStatus').textContent='OFFLINE';});
auth.onAuthStateChanged(async user=>{if(!user)return;uid=user.uid;$('#leaderboardStatus').textContent='CONNECTED';playersRef.child(uid).once('value').then(s=>{const p=s.val();if(p&&p.name){player=p.name;doneSet=new Set(p.done||[]);$('#playerName').value=player;$('#playerName').disabled=true;$('#registerBtn').disabled=true;refresh();}}).catch(()=>{});});
playersRef.on('value',updateLeaderboard,e=>{$('#leaderboardStatus').textContent='DATABASE ERROR';$('#resultNote').textContent=e.message;});let resultRefreshDone=false;function updateCountdown(){const el=$('#resultCountdown');if(!el)return;let ms=Math.max(0,RESULT_AT-Date.now());if(ms<=0){el.textContent='RESULT IS LIVE';el.classList.add('finished');$('#resultNote').textContent='RESULT ANNOUNCED · Final leaderboard is locked.';if(!resultRefreshDone){resultRefreshDone=true;playersRef.once('value').then(updateLeaderboard);}return;}const d=Math.floor(ms/86400000);ms%=86400000;const hh=Math.floor(ms/3600000);ms%=3600000;const mm=Math.floor(ms/60000);ms%=60000;const ss=Math.floor(ms/1000);el.textContent=(d?d+'D ':'')+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')+' LEFT';}updateCountdown();setInterval(updateCountdown,1000);setTimeout(()=>playersRef.once('value').then(updateLeaderboard),Math.max(0,RESULT_AT-Date.now()));
function panel(id,type,title,body){clearTimeout(timer);cancelAnimationFrame(raf);$('#playType').textContent=type;$('#playTitle').textContent=title;$('#playBody').innerHTML='<div class="play-content">'+body+'</div>';$('#feedback').textContent='';$('#playPanel').hidden=false;$('#playPanel').scrollIntoView({behavior:'smooth',block:'nearest'});}
async function win(id,msg){if(doneSet.has(id))return;doneSet.add(id);refresh();$('#feedback').textContent=msg;$('#playBody').insertAdjacentHTML('beforeend','<div class="complete-banner">✦ CHALLENGE CLEARED · +10 POINTS ✦</div>');$$('#playBody button').forEach(b=>b.disabled=true);try{await persist();}catch(e){$('#feedback').textContent='Saved locally for this session, but Firebase update failed: '+e.message;}if(doneSet.size>=3)$('#resultNote').textContent='You are eligible for the final leaderboard!';}
function mines(){
 let board=Array(64).fill(0),mineSet=new Set(),opened=new Set(),flags=new Set(),ended=false,flagMode=false;
 const safeTotal=54;
 function makeBoard(first){
  board=Array(64).fill(0);mineSet=new Set();opened=new Set();flags=new Set();ended=false;
  const forbidden=new Set([first]);const fx=first%8,fy=first>>3;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=fx+dx,yy=fy+dy;if(xx>=0&&xx<8&&yy>=0&&yy<8)forbidden.add(yy*8+xx);}
  while(mineSet.size<10){const n=Math.floor(Math.random()*64);if(!forbidden.has(n))mineSet.add(n);}
  for(const n of mineSet)board[n]=-1;
  for(let i=0;i<64;i++)if(board[i]!==-1){const x=i%8,y=i>>3;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<8&&yy>=0&&yy<8&&mineSet.has(yy*8+xx))board[i]++;}}
 }
 panel(1,'GAME 01 · MINESWEEPER','Minefield','<p>Reveal all 54 safe tiles. Your first tile is guaranteed safe. Flag suspected mines.</p><div class="mine-toolbar"><span id="mineStatus">SAFE 0 / 54</span><span id="flagStatus">FLAGS 0 / 10</span><button class="mine-flag-toggle" id="flagMode" type="button">FLAG MODE: OFF</button></div><div class="mine-grid" id="mg" role="group" aria-label="Minesweeper board"></div><div class="mine-actions"><button class="action-btn" id="mineAgain" type="button">NEW BOARD</button></div>');
 function render(revealAll=false){
  const grid=$('#mg');grid.innerHTML='';
  for(let i=0;i<64;i++){
   const cell=document.createElement('button');cell.type='button';cell.className='mine-cell';
   if(opened.has(i)){cell.classList.add('open');if(board[i]>0){cell.textContent=board[i];cell.classList.add('n'+board[i]);}else if(mineSet.has(i)){cell.textContent='✹';cell.classList.add('mine-hit');}}
   else if(flags.has(i)){cell.textContent='⚑';cell.classList.add('flagged');}
   else if(revealAll&&mineSet.has(i)){cell.textContent='✹';cell.classList.add('mine-revealed');}
   else cell.textContent='';
   cell.setAttribute('aria-label',opened.has(i)?(mineSet.has(i)?'Mine':('Open '+board[i])):flags.has(i)?'Flagged':'Covered tile');
   cell.addEventListener('click',()=>{if(flagMode){toggleFlag(i);return;}reveal(i);});
   cell.addEventListener('contextmenu',e=>{e.preventDefault();toggleFlag(i);});
   grid.append(cell);
  }
  $('#mineStatus').textContent='SAFE '+opened.size+' / 54';
  $('#flagStatus').textContent='FLAGS '+flags.size+' / 10';
 }
 function toggleFlag(i){if(ended||opened.has(i))return;if(flags.has(i))flags.delete(i);else if(flags.size<10)flags.add(i);render();}
 function reveal(i){
  if(ended||opened.has(i)||flags.has(i))return;
  if(opened.size===0&&mineSet.size===0)makeBoard(i);
  if(mineSet.has(i)){ended=true;$('#feedback').textContent='BOOM! You hit a mine. Mines are revealed below — start a new board.';render(true);return;}
  const queue=[i];
  while(queue.length){const n=queue.pop();if(opened.has(n)||flags.has(n)||mineSet.has(n))continue;opened.add(n);if(board[n]===0){const x=n%8,y=n>>3;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy,nn=yy*8+xx;if(xx>=0&&xx<8&&yy>=0&&yy<8&&!opened.has(nn)&&!mineSet.has(nn))queue.push(nn);}}}
  if(opened.size===safeTotal){ended=true;render();win(1,'Minefield cleared! All 54 safe tiles revealed.');return;}
  render();
 }
 // Pre-generate a board but protect the first selected tile and its neighbours.
 makeBoard(-1); // replaced before first reveal to guarantee a safe opening
 $('#flagMode').onclick=()=>{flagMode=!flagMode;$('#flagMode').textContent='FLAG MODE: '+(flagMode?'ON':'OFF');$('#flagMode').classList.toggle('active',flagMode);};
 $('#mineAgain').onclick=()=>{makeBoard(-1);render();$('#feedback').textContent='Fresh board ready. First reveal is safe.';};
 // Initial layout is generated on first click to ensure the opening is always safe.
 mineSet.clear();board=Array(64).fill(0);render();
 // Wrap reveal so the first click generates the actual board before evaluating.
 const originalReveal=reveal;
 $('#mg').addEventListener('click',()=>{});
 render();
}
function flappy(){
 panel(2,'GAME 02 · ARCADE','Flappy Rush','<p>Tap the game or press SPACE to flap. Pass 8 gates. Avoid the pipes and the ground.</p><div class="flappy-hud"><strong id="fs">GATES 0 / 8</strong><span id="flappyBest">BEST RUN · 0</span></div><canvas id="fc" class="flappy-canvas" width="640" height="360" aria-label="Flappy Rush game"></canvas><div class="flappy-controls"><button class="action-btn" id="flyStart" type="button">START GAME</button><button class="action-btn" id="flyTap" type="button">FLAP ↑</button></div><p class="flappy-help">On mobile: tap the game area or FLAP button. On desktop: click or press SPACE.</p>');
 const canvas=$('#fc'),ctx=canvas.getContext('2d'),W=640,H=360,bird={x:142,y:170,vy:0,r:13},pipes=[];let score=0,active=false,dead=false,last=0,rafId=0,best=0,world=0;
 function reset(){score=0;bird.y=170;bird.vy=0;world=0;pipes.length=0;for(let i=0;i<4;i++)pipes.push({x:430+i*190,gapY:105+Math.random()*150,passed:false});$('#fs').textContent='GATES 0 / 8';}
 function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
 function draw(){
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#10243b');sky.addColorStop(1,'#27485b');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(225,237,235,.10)';for(let i=0;i<5;i++){const cx=((i*173-world*.18)%(W+150)+W+150)%(W+150)-60;ctx.beginPath();ctx.arc(cx,70+(i%3)*40,24,0,Math.PI*2);ctx.arc(cx+24,70+(i%3)*40-8,20,0,Math.PI*2);ctx.arc(cx+48,70+(i%3)*40,23,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#1a3541';for(let i=0;i<14;i++){const bx=((i*58-world*.35)%(W+60)+W+60)%(W+60)-30;ctx.fillRect(bx,285-(i%4)*13,42,75);}
  for(const p of pipes){const top=p.gapY-69,bot=p.gapY+69;const grad=ctx.createLinearGradient(p.x,0,p.x+58,0);grad.addColorStop(0,'#267b64');grad.addColorStop(.5,'#48b58a');grad.addColorStop(1,'#1c624f');ctx.fillStyle=grad;ctx.fillRect(p.x,0,58,top-12);ctx.fillRect(p.x,top-12,58,12);ctx.fillRect(p.x,bot,58,H-bot-38);ctx.fillRect(p.x,bot,58,12);ctx.strokeStyle='#a5e0bd55';ctx.lineWidth=2;ctx.strokeRect(p.x+3,0,52,top-12);ctx.strokeRect(p.x+3,bot+12,52,H-bot-50);}
  ctx.fillStyle='#d9bd78';ctx.fillRect(0,H-38,W,38);ctx.fillStyle='#8b7448';for(let i=0;i<35;i++)ctx.fillRect(((i*25-world*1.2)%(W+25)+W+25)%(W+25),H-38,13,4);
  ctx.save();ctx.translate(bird.x,bird.y);ctx.rotate(Math.max(-.45,Math.min(.75,bird.vy*.055)));ctx.fillStyle='#f1c86f';ctx.beginPath();ctx.ellipse(0,0,17,13,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c78d43';ctx.beginPath();ctx.ellipse(-4,4,9,6,Math.sin(world*.08)*.35,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(7,-5,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17202a';ctx.beginPath();ctx.arc(9,-5,2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e68b48';ctx.beginPath();ctx.moveTo(14,1);ctx.lineTo(25,4);ctx.lineTo(14,7);ctx.fill();ctx.restore();
  if(!active&&!dead){ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='700 19px Orbitron, sans-serif';ctx.fillText('READY TO FLY?',W/2,145);ctx.font='12px DM Sans, sans-serif';ctx.fillText('Press START GAME',W/2,171);}
  if(dead&&score<8){ctx.fillStyle='rgba(4,8,13,.58)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='700 25px Orbitron, sans-serif';ctx.fillText('FLIGHT OVER',W/2,155);ctx.font='14px DM Sans, sans-serif';ctx.fillText('You cleared '+score+' / 8 gates · Try again',W/2,184);}
 }
 function finish(){active=false;dead=true;cancelAnimationFrame(rafId);best=Math.max(best,score);$('#flappyBest').textContent='BEST RUN · '+best;draw();if(score>=8){win(2,'Perfect flight! You cleared all 8 gates.');}}
 function hitPipe(p){const left=bird.x-bird.r,right=bird.x+bird.r,top=bird.y-bird.r,bottom=bird.y+bird.r;if(right>p.x&&left<p.x+58&&(top<p.gapY-69||bottom>p.gapY+69))return true;return false;}
 function frame(ts){if(!active)return;const dt=Math.min(2,(ts-last||16.67)/16.67);last=ts;world+=dt;bird.vy+=.34*dt;bird.y+=bird.vy*dt;for(const p of pipes){p.x-=2.55*dt;if(!p.passed&&p.x+58<bird.x){p.passed=true;score++;$('#fs').textContent='GATES '+score+' / 8';if(score>=8){finish();return;}}if(hitPipe(p)){finish();return;}}if(pipes[0].x< -65){pipes.shift();const lastPipe=pipes[pipes.length-1];pipes.push({x:lastPipe.x+190,gapY:105+Math.random()*150,passed:false});}if(bird.y-bird.r<0||bird.y+bird.r>H-38){finish();return;}draw();rafId=requestAnimationFrame(frame);}
 function flap(){if(!active||dead)return;bird.vy=-5.4;}
 function start(){cancelAnimationFrame(rafId);reset();active=true;dead=false;last=0;draw();rafId=requestAnimationFrame(frame);}
 $('#flyStart').onclick=start;$('#flyTap').onclick=flap;canvas.addEventListener('pointerdown',e=>{e.preventDefault();flap();});if(window.__auraFlappyKey)window.removeEventListener('keydown',window.__auraFlappyKey);const keyHandler=e=>{if(e.code==='Space'&&!$('#playPanel').hidden&&$('#playTitle').textContent==='Flappy Rush'){e.preventDefault();flap();}};window.__auraFlappyKey=keyHandler;window.addEventListener('keydown',keyHandler);draw();
}
function guild(i){let t=GUILD[i];panel(i+3,'GUILD INTEL','Guild UID Finder','<p>'+esc(t.q)+'</p><div class="uid-options">'+t.o.map((o,j)=>'<button data-g="'+j+'"><b>'+esc(o[0])+'</b><small>UID: '+esc(o[1])+'</small></button>').join('')+'</div><p class="hint">Replace placeholder names and UIDs in app.js. Set answer index to correct option.</p>');$$('[data-g]').forEach(b=>b.onclick=()=>+b.dataset.g===t.a?win(i+3,'Correct guild answer!'):$('#feedback').textContent='Wrong answer — try again.');}
function open(i){if(!player){$('#playerGreeting').textContent='Register first.';return;}if(doneSet.has(i))return;if(i===1)return mines();if(i===2)return flappy();if(i>=3&&i<=5)return guild(i-3);
if(i===6){panel(6,'PUZZLE 01','Pattern Breaker','<p>Find the missing number: <b>3, 8, 15, 24, 35, ?</b></p><p class="hint">60 seconds. Look at the differences.</p><input id="pa" type="number" placeholder="Answer"><button class="action-btn" id="pc">SUBMIT</button>');let s=60;timer=setInterval(()=>{if($('#playPanel').hidden||doneSet.has(6)){clearInterval(timer);return;}$('#feedback').textContent='TIME LEFT: '+(--s)+'s';if(s<=0){clearInterval(timer);$('#feedback').textContent='Time up. Close and retry.';}},1000);$('#pc').onclick=()=>+$('#pa').value===48?(clearInterval(timer),win(6,'Pattern solved!')):$('#feedback').textContent='Incorrect. Try again.';return;}
if(i===7){panel(7,'PUZZLE 02','Code Cracker','<p>Crack the 3-digit code:</p><p><b>682</b> one right & right place.<br><b>614</b> one right, wrong place.<br><b>206</b> two right, wrong places.<br><b>738</b> none right.<br><b>780</b> one right, wrong place.</p><input id="ca" maxlength="3" inputmode="numeric" placeholder="3-digit code"><button class="action-btn" id="cc">UNLOCK</button>');$('#cc').onclick=()=>$('#ca').value==='042'?win(7,'Code cracked!'):$('#feedback').textContent='Wrong code. Re-check the clues.';return;}
panel(9,'FINAL PUZZLE','Final Mind Maze','<p>A bulb is in a closed room. Three switches are outside. You can enter the room only once. How can you identify the correct switch?</p><div class="answer-list"><button class="answer-btn" data-a="0">Guess randomly</button><button class="answer-btn" data-a="1">Use bulb heat and light</button><button class="answer-btn" data-a="2">Turn all switches on</button><button class="answer-btn" data-a="3">Listen at the door</button></div>');$$('[data-a]').forEach(b=>b.onclick=()=>+b.dataset.a===1?win(9,'Final puzzle solved!'):$('#feedback').textContent='Not quite. Think about heat from a bulb.');}
$$('[data-open]').forEach(b=>b.onclick=()=>{if(Date.now()>=RESULT_AT){$('#feedback').textContent='The event is closed.';return;}open(+b.dataset.open);});$('#closePanel').onclick=()=>{$('#playPanel').hidden=true;cancelAnimationFrame(raf);clearTimeout(timer);};})();