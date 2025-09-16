const gameArea = document.getElementById('gameArea');
const collector = document.getElementById('collector');
const message = document.getElementById('message');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const levelEl = document.getElementById('level');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const restartBtn = document.getElementById('restartBtn');

let areaRect = gameArea.getBoundingClientRect();
let areaW = areaRect.width, areaH = areaRect.height;

let running = false;
let timer = 0;
let timerInterval = null;
let spawnInterval = null;
let coins = [];
let score = 0;
let level = 1;
let targetScore = 10;
const roundTime = 30;

let collectorX = areaW/2;
let collectorW = 160;

function spawnParamsForLevel(lv){
  return {
    spawnRate: Math.max(250, 1200 - (lv-1)*120),
    speed: 120 + (lv-1)*30,
    burst: 2 + Math.floor((lv-1)/2)
  };
}

function resizeArea(){
  areaRect = gameArea.getBoundingClientRect();
  areaW = areaRect.width;
  areaH = areaRect.height;
  collector.style.left = (areaW/2 - collectorW/2) + 'px';
}
window.addEventListener('resize', resizeArea);
resizeArea();

function makeCoin(x, y, speed){
  const el = document.createElement('div');
  el.className = 'coin';
  el.innerText = 'XAN';
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  gameArea.appendChild(el);
  return {el, x, y, size:48, speed};
}

function spawnBurst(){
  const p = spawnParamsForLevel(level);
  for(let i=0;i<p.burst;i++){
    const x = Math.random() * (areaW - 48);
    const y = -48 - Math.random()*80;
    const speed = p.speed * (0.8 + Math.random()*0.6);
    coins.push(makeCoin(x,y,speed));
  }
}

function startSpawning(){
  stopSpawning();
  const p = spawnParamsForLevel(level);
  spawnInterval = setInterval(spawnBurst, p.spawnRate);
  spawnBurst();
}
function stopSpawning(){ if(spawnInterval) clearInterval(spawnInterval); }

let lastFrame = performance.now();
function loop(now){
  const dt = (now - lastFrame)/1000; lastFrame = now;
  if(running){
    for(let i=coins.length-1;i>=0;i--){
      const c = coins[i];
      c.y += c.speed * dt;
      c.el.style.top = c.y + 'px';
      const collLeft = collectorX - collectorW/2;
      const collRight = collectorX + collectorW/2;
      const collTop = areaH - 40;
      if(c.y+48 >= collTop){
        const cxCenter = c.x+24;
        if(cxCenter >= collLeft && cxCenter <= collRight){
          coins.splice(i,1);
          c.el.remove();
          score++; scoreEl.textContent = score;
          if(score >= targetScore) winRound();
          continue;
        }
      }
      if(c.y > areaH+100){ c.el.remove(); coins.splice(i,1); }
    }
  }
  requestAnimationFrame(loop);
}

function startTimer(){
  stopTimer();
  timer = 0; timerEl.textContent = timer;
  timerInterval = setInterval(()=>{
    if(running){ timer++; timerEl.textContent = timer; if(timer>=roundTime) gameOver(); }
  },1000);
}
function stopTimer(){ if(timerInterval) clearInterval(timerInterval); }

function startRound(){
  running = true; score=0; scoreEl.textContent=score;
  targetScore = 10+(level-1)*2; message.style.display='none';
  startTimer(); startSpawning();
}
function stopRound(){ running=false; stopTimer(); stopSpawning(); }
function clearCoins(){ coins.forEach(c=>c.el.remove()); coins=[]; }

function winRound(){
  stopRound(); message.innerText='🏆 You Win!'; message.style.display='block';
  level++; levelEl.textContent=level;
  setTimeout(()=>{ clearCoins(); startRound(); },900);
}
function gameOver(){
  stopRound(); message.innerText='💀 Time Up!'; message.style.display='block';
  setTimeout(()=>{ clearCoins(); startRound(); },900);
}

function moveCollectorTo(x){
  collectorX = Math.max(collectorW/2, Math.min(areaW-collectorW/2, x));
  collector.style.left = (collectorX - collectorW/2)+'px';
}

gameArea.addEventListener('mousemove', e=>{
  const r = gameArea.getBoundingClientRect();
  moveCollectorTo(e.clientX-r.left);
});
gameArea.addEventListener('touchmove', e=>{
  const r = gameArea.getBoundingClientRect();
  moveCollectorTo(e.touches[0].clientX-r.left);
},{passive:true});

document.addEventListener('keydown', e=>{
  if(e.code==='ArrowLeft') moveCollectorTo(collectorX-40);
  if(e.code==='ArrowRight') moveCollectorTo(collectorX+40);
  if(e.code==='Space'){ // SPACE toggles Start/Stop
    if(running){ stopRound(); message.innerText='⏸ Paused'; message.style.display='block'; }
    else { startRound(); }
  }
  if(e.code==='Enter'){ clearCoins(); startRound(); }
});

startBtn.addEventListener('click', ()=>startRound());
stopBtn.addEventListener('click', ()=>{stopRound(); message.innerText='⏸ Paused'; message.style.display='block';});
restartBtn.addEventListener('click', ()=>{clearCoins(); startRound();});

requestAnimationFrame(loop);
resizeArea();
levelEl.textContent=level;
scoreEl.textContent=score;
