(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const screen=$('screen'),panelTitle=$('panelTitle'),panelText=$('panelText'),panelActions=$('panelActions');
const hud=$('hud'),mobile=$('mobileControls');
const W=960,H=540,GROUND=475;
const levels=[
{name:'Coral Beginnings',tag:'CHAPTER 01',goal:'Gather 3 pearls and reach the moon gate.',pearls:3,platforms:[[0,475,960,65],[175,390,145,18],[390,325,145,18],[625,390,145,18]],pearlsAt:[[235,355],[455,290],[690,355],[835,435]],hazards:[[350,454,48,20]],switches:[[545,445]],gate:[885,405],color:0},
{name:'The Hidden Reef',tag:'CHAPTER 02',goal:'Collect 4 pearls, activate the reef switch and find the gate.',pearls:4,platforms:[[0,475,960,65],[115,390,130,18],[300,320,130,18],[505,375,130,18],[710,300,130,18]],pearlsAt:[[165,355],[350,285],[555,340],[760,265],[445,435]],hazards:[[265,455,52,20],[650,455,52,20]],switches:[[450,445]],gate:[890,405],color:1},
{name:'Abyssal Challenge',tag:'CHAPTER 03',goal:'Collect 5 pearls and activate both ancient switches.',pearls:5,platforms:[[0,475,960,65],[85,390,115,18],[250,320,115,18],[420,385,115,18],[590,300,115,18],[760,375,115,18]],pearlsAt:[[135,355],[300,285],[470,350],[640,265],[810,340],[520,435]],hazards:[[205,455,55,20],[375,455,55,20],[550,455,55,20],[725,455,55,20]],switches:[[330,445],[690,445]],gate:[900,405],color:2},
{name:'The Alembic Chamber',tag:'CHAPTER 04',goal:'Gather the 6 crystal pearls and awaken the Alembic.',pearls:6,platforms:[[0,475,960,65],[100,390,120,18],[275,315,120,18],[455,385,120,18],[635,300,120,18],[800,380,100,18]],pearlsAt:[[150,355],[325,280],[505,350],[685,265],[845,345],[420,435],[735,435]],hazards:[[225,455,55,20],[395,455,55,20],[575,455,55,20],[755,455,55,20]],switches:[[340,445],[620,445]],gate:[900,405],color:3}
];
let mode='menu',level=0,player,pearls=[],switches=[],score=0,elapsed=0,last=0,keys={},touch={},sound=true,particles=[],runStart=0,runHistory=[];
let unlocked=Number(localStorage.getItem('coralUnlocked')||1),best=Number(localStorage.getItem('coralBest')||0);
const names=['Tideglass','Whispering Current','The Deep','Heart of the Alembic'];
function resetLevel(){const l=levels[level];player={x:65,y:420,vx:0,vy:0,w:28,h:39,onGround:false,face:1,invuln:0};pearls=l.pearlsAt.map(p=>({x:p[0],y:p[1],taken:false}));switches=l.switches.map(p=>({x:p[0],y:p[1],active:false}));particles=[];elapsed=0;updateHud()}
function startGame(n=0){level=n;score=0;runStart=performance.now();resetLevel();mode='play';screen.hidden=true;hud.hidden=false;mobile.hidden=false;$('screenTitle').textContent=levels[level].name;$('objective').textContent=levels[level].goal}
function showPanel(kind,title,text,buttons){mode=kind;screen.hidden=false;hud.hidden=true;mobile.hidden=true;panelTitle.textContent=title;panelText.textContent=text;panelActions.innerHTML='';buttons.forEach(b=>{const el=document.createElement('button');el.className=b.secondary?'secondary':'primary';el.textContent=b.label;el.onclick=b.action;panelActions.appendChild(el)})}
function menu(){showPanel('menu','Find the heart of the reef.','Explore luminous reefs, solve ancient mechanisms and restore the Alembic.',[{label:'Begin expedition →',action:()=>startGame(Math.min(unlocked-1,3))},{label:'Chapter select',secondary:true,action:levelSelect}]);$('screenTitle').textContent='A world beneath the waves';$('chapterPill').textContent='4 CHAPTERS · 1 JOURNEY'}
function levelSelect(){const buttons=levels.map((l,i)=>({label:(i+1).toString().padStart(2,'0')+' · '+l.name,secondary:true,action:()=>startGame(i)}));showPanel('select','Choose your chapter','Complete chapters to unlock the next part of the expedition.',buttons);panelActions.classList.add('level-grid');buttons.forEach((b,i)=>{if(i+1>unlocked)panelActions.children[i].disabled=true});const back=document.createElement('button');back.className='secondary';back.textContent='← Back';back.onclick=menu;panelActions.appendChild(back)}
function pause(){if(mode!=='play')return;showPanel('pause','Expedition paused','Take a breath, explorer. Your chapter progress is safe.',[{label:'Resume expedition',action:()=>{mode='play';screen.hidden=true;hud.hidden=false;mobile.hidden=false;last=performance.now()}},{label:'Restart chapter',secondary:true,action:()=>startGame(level)},{label:'Return to menu',secondary:true,action:menu}])}
function finishLevel(){score+=Math.max(0,Math.floor(600-elapsed*3));unlocked=Math.max(unlocked,Math.min(4,level+2));localStorage.setItem('coralUnlocked',unlocked);best=Math.max(best,score);localStorage.setItem('coralBest',best);if(level===3){runHistory.push({score,time:Math.floor((performance.now()-runStart)/1000),date:new Date().toLocaleDateString()});showPanel('victory','The Alembic awakens.','You restored the heart of the reef! Final score: '+score+'. Best score: '+best+'. Your expedition is complete.',[{label:'Play again',action:()=>startGame(0)},{label:'Chapter select',secondary:true,action:levelSelect}])}else{showPanel('complete',levels[level].name+' restored!','Chapter complete. Score: '+score+'. The next reef is now open.',[{label:'Continue →',action:()=>startGame(level+1)},{label:'Chapter select',secondary:true,action:levelSelect}])}}
function updateHud(){$('levelLabel').textContent=levels[level].tag;$('score').textContent=String(score).padStart(4,'0');$('timer').textContent=formatTime(elapsed)}
function formatTime(s){const n=Math.floor(s);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function interact(){if(mode!=='play')return;switches.forEach(s=>{if(!s.active&&Math.hypot(player.x+14-s.x,player.y+20-s.y)<65){s.active=true;score+=100;burst(s.x,s.y,'#78f0d7')}})}
function burst(x,y,color){for(let i=0;i<14;i++)particles.push({x,y,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,life:1,color})}
function update(dt){if(mode!=='play')return;elapsed+=dt;const l=levels[level],left=keys.ArrowLeft||keys.KeyA||touch.left,right=keys.ArrowRight||keys.KeyD||touch.right,jump=keys.Space||keys.ArrowUp||keys.KeyW||touch.jump;
player.vx=(right?1:0)-(left?1:0);if(player.vx)player.face=Math.sign(player.vx);player.vx*=225;player.x+=player.vx*dt;player.x=Math.max(0,Math.min(W-player.w,player.x));
if(jump&&player.onGround){player.vy=-470;player.onGround=false}player.vy+=1050*dt;player.y+=player.vy*dt;player.onGround=false;
for(const p of l.platforms){if(player.x+player.w>p[0]&&player.x<p[0]+p[2]&&player.y+player.h>=p[1]&&player.y+player.h<=p[1]+Math.max(18,player.vy*dt+8)&&player.vy>=0){player.y=p[1]-player.h;player.vy=0;player.onGround=true}}
if(player.y>H+30){player.x=65;player.y=420;player.vy=0;score=Math.max(0,score-50)}
for(const h of l.hazards){if(overlap(player,{x:h[0],y:h[1],w:h[2],h:h[3]})){player.x=65;player.y=420;player.vy=0;score=Math.max(0,score-30);burst(h[0],h[1],'#ff927f')}}
pearls.forEach(p=>{if(!p.taken&&Math.hypot(player.x+14-p.x,player.y+18-p.y)<29){p.taken=true;score+=150;burst(p.x,p.y,'#a4fff0')}});
switches.forEach(s=>{if(!s.active&&Math.hypot(player.x+14-s.x,player.y+20-s.y)<25)s.near=true;else s.near=false});
particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life-=dt*1.6});
const collected=pearls.filter(p=>p.taken).length,active=switches.filter(s=>s.active).length,nearGate=player.x>l.gate[0]-35&&player.y>l.gate[1]-70;
if(nearGate&&collected>=l.pearls&&active===switches.length)finishLevel();
$('objective').textContent='PEARLS '+collected+'/'+l.pearls+' · SWITCHES '+active+'/'+switches.length+' · '+l.goal;updateHud()}
function drawBackground(t){const c=['#07394b','#082f48','#071f3c','#092c45'][level];const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,c);g.addColorStop(1,'#031a2d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
for(let i=0;i<8;i++){const x=(i*151+(t*.012*(i%2?1:-1))+W*2)%W,y=60+(i*83)%340;ctx.globalAlpha=.12;ctx.fillStyle='#9df7e9';ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
ctx.fillStyle='#0a5260';for(let i=0;i<12;i++){const x=i*92-15;ctx.beginPath();ctx.moveTo(x,475);ctx.quadraticCurveTo(x-15,420,x+10,385+(i%3)*15);ctx.quadraticCurveTo(x+45,420,x+30,475);ctx.fill()}
for(let i=0;i<7;i++){const x=i*155+30;ctx.strokeStyle=i%2?'#e77c9a':'#55c9b5';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,475);ctx.quadraticCurveTo(x-15,440,x+3,420);ctx.moveTo(x+4,450);ctx.quadraticCurveTo(x+30,430,x+22,405);ctx.stroke()}}
function draw(t){ctx.clearRect(0,0,W,H);drawBackground(t);const l=levels[level]||levels[0];
l.platforms.forEach((p,i)=>{ctx.fillStyle='#155c67';ctx.fillRect(...p);ctx.fillStyle='#55cdb7';ctx.fillRect(p[0],p[1],p[2],5);for(let x=p[0]+12;x<p[0]+p[2]-5;x+=22){ctx.fillStyle='#a1ead5';ctx.globalAlpha=.13;ctx.fillRect(x,p[1]+8,3,3)}ctx.globalAlpha=1});
l.hazards.forEach(h=>{ctx.fillStyle='#e17d87';ctx.beginPath();ctx.moveTo(h[0],h[1]+h[3]);for(let x=0;x<=h[2];x+=13)ctx.lineTo(h[0]+x,h[1]+(x%26===0?0:8));ctx.lineTo(h[0]+h[2],h[1]+h[3]);ctx.fill()});
pearls.forEach(p=>{if(p.taken)return;ctx.save();ctx.shadowBlur=18;ctx.shadowColor='#9bfff0';ctx.fillStyle='#b9fff0';ctx.beginPath();ctx.arc(p.x,p.y,8+Math.sin(t/190+p.x)*1.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x-2,p.y-3,2,0,Math.PI*2);ctx.fill();ctx.restore()});
switches.forEach(s=>{ctx.fillStyle=s.active?'#8affd7':'#ba8d5d';ctx.beginPath();ctx.arc(s.x,s.y,13,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#e4f9d2';ctx.lineWidth=2;ctx.stroke();if(s.near&&!s.active){ctx.fillStyle='#d8fff3';ctx.font='12px Manrope';ctx.fillText('PRESS E / ◎',s.x-42,s.y-23)}});
const collected=pearls.filter(p=>p.taken).length,active=switches.filter(s=>s.active).length,ready=collected>=l.pearls&&active===switches.length;
ctx.save();ctx.translate(l.gate[0],l.gate[1]+35);ctx.strokeStyle=ready?'#8dffe1':'#4b91a1';ctx.lineWidth=8;ctx.shadowBlur=ready?25:5;ctx.shadowColor='#8dffe1';ctx.beginPath();ctx.ellipse(0,0,27,42,0,Math.PI,Math.PI*2);ctx.lineTo(27,0);ctx.ellipse(0,0,27,42,0,0,Math.PI);ctx.stroke();ctx.restore();
if(player){ctx.save();ctx.translate(player.x+14,player.y+19);ctx.scale(player.face,1);ctx.fillStyle='#f0bd83';ctx.beginPath();ctx.ellipse(0,0,14,19,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e88d80';ctx.beginPath();ctx.moveTo(-8,-11);ctx.lineTo(-18,-19);ctx.lineTo(-14,-4);ctx.fill();ctx.fillStyle='#073746';ctx.beginPath();ctx.arc(5,-5,2.4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#67dfc8';ctx.beginPath();ctx.ellipse(-3,9,10,5,0,0,Math.PI*2);ctx.fill();ctx.restore()}
particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
ctx.fillStyle='#d8fff0';ctx.font='11px DM Mono,monospace';ctx.fillText(ready?'GATE UNLOCKED — ENTER THE ARCH':'EXPLORE THE REEF',22,30)}
function loop(ts){const dt=Math.min(.032,(ts-last)/1000||0);last=ts;if(mode==='play')update(dt);draw(ts);requestAnimationFrame(loop)}
document.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.code==='KeyE'||e.code==='Enter')interact();if(e.code==='Escape')pause()});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-control]').forEach(btn=>{const k=btn.dataset.control;const down=e=>{e.preventDefault();touch[k]=true;if(k==='interact')interact()};const up=e=>{e.preventDefault();touch[k]=false};btn.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,up))});
$('startBtn').onclick=()=>startGame(0);$('levelsBtn').onclick=levelSelect;$('pauseBtn').onclick=pause;$('soundBtn').onclick=()=>{sound=!sound;$('soundBtn').textContent=sound?'♫':'♪';$('soundBtn').style.opacity=sound?'1':'.5'};
window.addEventListener('blur',()=>{keys={};touch={};if(mode==='play')pause()});
menu();resetLevel();requestAnimationFrame(loop);
})();