import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const game=document.getElementById('game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x030817); scene.fog=new THREE.FogExp2(0x030817,.0045);
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,1000);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.outputColorSpace=THREE.SRGBColorSpace; game.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x536dba,0x101326,.8));
const moonlight=new THREE.DirectionalLight(0x9ab8ff,1.35); moonlight.position.set(-20,40,20); scene.add(moonlight);
const moon=new THREE.Group();
const moonDisk=new THREE.Mesh(new THREE.SphereGeometry(12,32,24),new THREE.MeshBasicMaterial({color:0xe9efff}));moon.add(moonDisk);
const moonHalo=new THREE.Mesh(new THREE.SphereGeometry(16,32,24),new THREE.MeshBasicMaterial({color:0x809cff,transparent:true,opacity:.11,side:THREE.BackSide,depthWrite:false}));moon.add(moonHalo);
moon.position.set(0,42,-300);scene.add(moon);

const track=new THREE.Group();
const trackFloor=new THREE.Mesh(new THREE.PlaneGeometry(38,800),new THREE.MeshStandardMaterial({color:0x171d31,metalness:.12,roughness:.9}));
trackFloor.rotation.x=-Math.PI/2;trackFloor.position.y=-8;track.add(trackFloor);
for(const x of [-10,-3.333,3.333,10]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.12,.16,800),new THREE.MeshBasicMaterial({color:0x79d7eb}));rail.position.set(x,-7.88,0);track.add(rail)}
for(let z=-390;z<410;z+=8){for(const x of [-16.5,16.5]){const marker=new THREE.Mesh(new THREE.BoxGeometry(.18,.35,3.6),new THREE.MeshBasicMaterial({color:0xffb25c}));marker.position.set(x,-7.62,z);track.add(marker)}}
scene.add(track);

const traffic=[];
const trafficLanes=[-10,-3.5,3.5,10];
function makeTrafficCar(color,z,laneIndex){
  const car=new THREE.Group();
  const paint=new THREE.MeshStandardMaterial({color,metalness:.48,roughness:.36,emissive:color,emissiveIntensity:.08});
  const glass=new THREE.MeshStandardMaterial({color:0x183342,metalness:.35,roughness:.2});
  const rubber=new THREE.MeshStandardMaterial({color:0x10151b,roughness:.86});
  const body=new THREE.Mesh(new THREE.BoxGeometry(3.1,.72,5.2),paint);body.position.y=.43;car.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.35,.72,2.55),glass);cabin.position.set(0,1.12,-.12);car.add(cabin);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(2.05,.12,1.65),paint);roof.position.set(0,1.52,-.22);car.add(roof);
  for(const x of [-1.62,1.62])for(const zWheel of [-1.62,1.62]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,12),rubber);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.31,zWheel);car.add(wheel);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.3,10),new THREE.MeshStandardMaterial({color:0xaebbc2,metalness:.8,roughness:.25}));hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);car.add(hub);
  }
  const headlightMat=new THREE.MeshBasicMaterial({color:0xfff3c4});
  const headlightBeamMat=new THREE.MeshBasicMaterial({color:0xffe7a0,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide});
  const tailLightMat=new THREE.MeshBasicMaterial({color:0xff263d});
  for(const x of [-1.05,1.05]){
    const headlight=new THREE.Mesh(new THREE.BoxGeometry(.48,.2,.08),headlightMat);headlight.position.set(x,.48,2.65);car.add(headlight);
    const beam=new THREE.Mesh(new THREE.ConeGeometry(1.9,17,16,1,true),headlightBeamMat);
    beam.rotation.x=Math.PI/2;
    beam.position.set(x,.42,11);car.add(beam);
    const taillight=new THREE.Mesh(new THREE.BoxGeometry(.42,.2,.08),tailLightMat);taillight.position.set(x,.48,-2.65);car.add(taillight);
  }
  car.position.set(trafficLanes[laneIndex],-7.35,z);
  car.userData={speed:.38+Math.random()*.22,laneIndex};
  scene.add(car);traffic.push(car);
}
const trafficColors=[0x2876a8,0xc7473e,0xd7d8d2,0xe0a12e,0x596a7b,0x42a58a];
for(let i=0;i<10;i++)makeTrafficCar(trafficColors[i%trafficColors.length],-22-i*34,i%trafficLanes.length);

const cityBuildings=[];
const buildingColors=[0x18263f,0x20243d,0x142d3b,0x30213c,0x172b32];
const neonColors=[0x22e6ff,0xff3fbd,0x9b69ff,0x38ffb2,0xffb52e];
const windowMaterials=[0x22e6ff,0xff3fbd,0x9b69ff,0x38ffb2,0xffb52e].map(color=>new THREE.MeshBasicMaterial({color}));
function makeBuilding(side,z,index){
  const building=new THREE.Group();
  const width=7+Math.random()*7,depth=8+Math.random()*9,height=16+Math.random()*34;
  const facade=new THREE.MeshStandardMaterial({color:buildingColors[index%buildingColors.length],roughness:.88,metalness:.08,emissive:buildingColors[index%buildingColors.length],emissiveIntensity:.18});
  const neonMaterial=new THREE.MeshBasicMaterial({color:neonColors[index%neonColors.length]});
  const body=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),facade);
  body.position.y=height/2-8;
  building.add(body);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(width*.72,1.2,depth*.7),facade);
  roof.position.set(0,height-7,0);
  building.add(roof);
  const rows=Math.floor(height/4.2),columns=Math.max(2,Math.floor(width/2.5));
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    if(Math.random()<.28)continue;
    const wx=-width/2+(col+.5)*width/columns;
    const wy=-8+2.7+row*4.1;
    const window=new THREE.Mesh(new THREE.BoxGeometry(.78,1.35,.07),windowMaterials[Math.floor(Math.random()*windowMaterials.length)]);
    window.position.set(wx,wy,depth/2+.045);
    building.add(window);
  }
  const roadSide=new THREE.Mesh(new THREE.BoxGeometry(.07,1.35,.78),windowMaterials[0]);
  for(let row=0;row<rows;row++)for(let col=0;col<Math.max(1,Math.floor(depth/3));col++){
    if(Math.random()<.4)continue;
    const wz=-depth/2+(col+.5)*depth/Math.max(1,Math.floor(depth/3));
    const sideWindow=roadSide.clone();
    sideWindow.material=windowMaterials[Math.floor(Math.random()*windowMaterials.length)];
    sideWindow.position.set(side*(width/2+.045),-8+2.7+row*4.1,wz);
    building.add(sideWindow);
  }
  const neonStrip=new THREE.Mesh(new THREE.BoxGeometry(width+.16,.18,.12),neonMaterial);
  neonStrip.position.set(0,height-8,depth/2+.09);building.add(neonStrip);
  const rooftopSign=new THREE.Mesh(new THREE.BoxGeometry(width*.56,1.1,.2),neonMaterial);
  rooftopSign.position.set(0,height-5,depth/2+.12);building.add(rooftopSign);
  building.position.set(side*(24+Math.random()*9),0,z);
  building.userData={side};
  scene.add(building);
  cityBuildings.push(building);
}
for(let i=0;i<18;i++)makeBuilding(i%2===0?-1:1,-18-Math.floor(i/2)*38,Math.floor(i/2));

for(let i=0;i<220;i++){const s=new THREE.PointsMaterial({color:i%8?0xc6f5ff:0xffc17a,transparent:true,opacity:.5+Math.random()*.45,size:.18});const p=new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3((Math.random()-.5)*260,(Math.random()-.5)*100,(Math.random()-.5)*300)]),s);scene.add(p)}

function makeShip(){const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:0xbac7cf,metalness:.82,roughness:.28});const dark=new THREE.MeshStandardMaterial({color:0x162230,metalness:.9,roughness:.25});
const body=new THREE.Mesh(new THREE.ConeGeometry(1.25,5.8,4),mat);body.rotation.x=Math.PI/2;body.scale.set(1,.75,1);g.add(body);
const wingGeo=new THREE.BoxGeometry(5.8,.14,1.8);const wings=new THREE.Mesh(wingGeo,mat);wings.position.z=.25;wings.rotation.x=.08;g.add(wings);
const left=new THREE.Mesh(new THREE.BoxGeometry(2.4,.25,1.1),dark);left.position.set(-2.7,-.05,-.2);g.add(left);const right=left.clone();right.position.x=2.7;g.add(right);
for(const x of [-2.3,2.3]){const eng=new THREE.Mesh(new THREE.CylinderGeometry(.38,.55,.8,12),dark);eng.rotation.x=Math.PI/2;eng.position.set(x,-.05,1.65);g.add(eng);const glow=new THREE.Mesh(new THREE.ConeGeometry(.28,.9,12),new THREE.MeshBasicMaterial({color:0x66efff,transparent:true,opacity:.9}));glow.rotation.x=-Math.PI/2;glow.position.set(x,-.05,2.45);g.add(glow)}
return g} 
const player=makeShip();player.position.set(0,-1,0);scene.add(player);

const savedColor=parseInt(localStorage.getItem('voidStrikeShipColor')||'0xbac7cf',16);
function applyShipColor(color){
  player.traverse(child=>{if(child.isMesh&&child.material?.color&&child.material!==child.materials)child.material.color.setHex(color)});
}
applyShipColor(savedColor);
const invisibleSideBarriers={left:-13.5,right:13.5};

let bullets=[], enemies=[], particles=[], running=false, mouseDown=false, touchFire=false;
let wave=1,score=0,health=100,shield=100,spawnQueue=0,spawnTimer=0, boss=null, distance=0, speed=1.15;
let selectedWorld=1,selectedChapter=1;
const storyWorlds=['ÓRBITA CINZA','NÉVOA VERMELHA','ARCOS GÊMEOS','FORTALEZA AZUL','DISTRITO FINAL','VOID PRIME'];
const keys={};
addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('mousedown',()=>mouseDown=true);addEventListener('mouseup',()=>mouseDown=false);renderer.domElement.addEventListener('contextmenu',e=>e.preventMenu);

let stickActive=false,stickDX=0,stickDY=0,stickPointerId=null;
const stick=document.getElementById('stick'),knob=document.getElementById('knob');

function resetStick(){
  stickActive=false;
  stickPointerId=null;
  stickDX=0;
  stickDY=0;
  knob.style.transform='translate(0px, 0px)';
}

stick.addEventListener('pointerdown',e=>{
  e.preventDefault();
  stickActive=true;
  stickPointerId=e.pointerId;
  stick.setPointerCapture(e.pointerId);
  updateStick(e);
});
stick.addEventListener('pointermove',e=>{
  if(stickActive && e.pointerId===stickPointerId) updateStick(e);
});
stick.addEventListener('pointerup',e=>{
  if(e.pointerId===stickPointerId) resetStick();
});
stick.addEventListener('pointercancel',e=>{
  if(e.pointerId===stickPointerId) resetStick();
});
stick.addEventListener('lostpointercapture',e=>{
  if(e.pointerId===stickPointerId) resetStick();
});

function updateStick(e){
  const r=stick.getBoundingClientRect();
  const cx=r.left+r.width/2, cy=r.top+r.height/2;
  const dx=e.clientX-cx, dy=e.clientY-cy;
  const distance=Math.hypot(dx,dy);
  const maxDistance=r.width*.32;
  const scale=distance>maxDistance ? maxDistance/distance : 1;
  const x=dx*scale, y=dy*scale;
  stickDX=x/maxDistance;
  stickDY=y/maxDistance;
  knob.style.transform=`translate(${x}px, ${y}px)`;
}
const fireTouch=document.getElementById('fireTouch');fireTouch.addEventListener('pointerdown',e=>{touchFire=true;fireTouch.setPointerCapture(e.pointerId)});fireTouch.addEventListener('pointerup',()=>touchFire=false);

function enemyMesh(boss=false){
  const g=new THREE.Group();
  if(!boss){
    const metal=new THREE.MeshStandardMaterial({color:0x26384a,metalness:.82,roughness:.24,emissive:0x08121d,emissiveIntensity:.65});
    const red=new THREE.MeshStandardMaterial({color:0xe32972,metalness:.5,roughness:.28,emissive:0xff174f,emissiveIntensity:1.8});
    const dark=new THREE.MeshStandardMaterial({color:0x090d14,metalness:.65,roughness:.35});

    const body=new THREE.Mesh(new THREE.CylinderGeometry(.72,.92,.48,8),metal);body.rotation.z=Math.PI/2;g.add(body);
    const nose=new THREE.Mesh(new THREE.ConeGeometry(.48,1.15,6),red);nose.rotation.z=-Math.PI/2;nose.position.x=.95;g.add(nose);
    const belly=new THREE.Mesh(new THREE.SphereGeometry(.58,12,8),red);belly.scale.set(1.12,.42,1);belly.position.z=.08;g.add(belly);

    for(const x of [-.72,.72]){
      const arm=new THREE.Mesh(new THREE.BoxGeometry(.3,.12,1.65),metal);arm.position.set(0,0,x);g.add(arm);
      const rotor=new THREE.Mesh(new THREE.TorusGeometry(.48,.055,8,18),dark);rotor.rotation.x=Math.PI/2;rotor.position.set(x*1.15,.18,x);g.add(rotor);
      const bladeA=new THREE.Mesh(new THREE.BoxGeometry(.95,.025,.08),dark);bladeA.position.copy(rotor.position);g.add(bladeA);
      const bladeB=bladeA.clone();bladeB.rotation.y=Math.PI/2;bladeB.position.copy(rotor.position);g.add(bladeB);
      const eye=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:0x73f7ff}));eye.position.set(x*.35,-.12,.58);g.add(eye);
    }

    const outline=new THREE.Mesh(new THREE.BoxGeometry(2.15,.48,1.9),new THREE.MeshBasicMaterial({color:0x63f5ff,wireframe:true,transparent:true,opacity:.72}));g.add(outline);
  }else{
    const mat=new THREE.MeshStandardMaterial({color:0x8c1748,metalness:.28,roughness:.32,emissive:0xff174f,emissiveIntensity:2.2});
    const core=new THREE.Mesh(new THREE.IcosahedronGeometry(4.2,1),mat);g.add(core);
    const coreGlow=new THREE.Mesh(new THREE.IcosahedronGeometry(2.4,1),new THREE.MeshBasicMaterial({color:0xffd25a}));g.add(coreGlow);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;const arm=new THREE.Mesh(new THREE.ConeGeometry(1.15,3.6,5),mat);arm.position.set(Math.cos(a)*3.5,Math.sin(a)*1.3,-.3);arm.rotation.z=-a+Math.PI/2;g.add(arm)}
  }
  return g
}
function spawnEnemy(){const lanes=[-10,-3.333,3.333,10];const x=lanes[Math.floor(Math.random()*lanes.length)];const z=-58-Math.random()*16;const b=enemyMesh(false);b.position.set(x,-2.8,z);b.userData={hp:2+wave*.35,speed:.12+speed*.04,rot:Math.random()*3,fire:Math.random()*2};scene.add(b);enemies.push(b)}
function spawnBoss(){boss=enemyMesh(true);boss.position.set(0,1.5,-48);boss.userData={hp:80+wave*15,maxHp:80+wave*15,speed:.018,fire:1};scene.add(boss);document.getElementById('bossHealth').style.display='block'}

function shoot(){if(!running)return;const now=performance.now()/1000;if(shoot.last&&now-shoot.last<.14)return;shoot.last=now;
for(const side of [-.75,.75]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.2,6),new THREE.MeshBasicMaterial({color:0x9afaff}));b.rotation.x=Math.PI/2;b.position.copy(player.position).add(new THREE.Vector3(side,-.1,-2.7));b.userData={vel:new THREE.Vector3((side*.02),0,-1.25),life:2};scene.add(b);bullets.push(b)} }

function burst(p,color=0xff7b73,count=12){for(let i=0;i<count;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.08),new THREE.MeshBasicMaterial({color}));m.position.copy(p);m.userData={vel:new THREE.Vector3((Math.random-.5)*.3,(Math.random-.5)*.3,(Math.random-.5)*.3),life:Math.random()*.7+.3};scene.add(m);particles.push(m)}}

function enemyBullet(p){const b=new THREE.Mesh(new THREE.SphereGeometry(.22,7,7),new THREE.MeshBasicMaterial({color:0xff4f70}));b.position.copy(p);b.userData={vel:p.clone().sub(player.position).normalize().multiplyScalar(-.23),life:4,enemy:true};scene.add(b);bullets.push(b)}

function startWave(){
  const bossChapter=selectedChapter===7;
  document.getElementById('announcement').textContent=bossChapter?'BOSS // C.7':'MUNDO '+selectedWorld+' // C.'+selectedChapter;
  document.getElementById('announcement').classList.add('show');
  setTimeout(()=>document.getElementById('announcement').classList.remove('show'),1400);
  spawnQueue=bossChapter?1:5+selectedChapter*2+(selectedWorld-1)*3;
  spawnTimer=0;
}
function reset(){wave=1;score=0;distance=0;speed=1.15;health=shield=100;enemies.forEach(e=>scene.remove(e));bullets.forEach(b=>scene.remove(b));if(boss){scene.remove(boss);boss=null}enemies=[];bullets=[];player.position.set(0,-1,0);document.getElementById('bossHealth').style.display='none';document.getElementById('gameover').style.display='none';running=true;startWave()}
const start=document.getElementById('start');
const storyMenu=document.getElementById('storyMenu');
const worldGrid=document.getElementById('worldGrid');
const chapterGrid=document.getElementById('chapterGrid');
const storySubtitle=document.getElementById('storySubtitle');
let unlockedWorld=Number(localStorage.getItem('voidStrikeUnlockedWorld')||1);
let storyProgress=JSON.parse(localStorage.getItem('voidStrikeStoryProgress')||'{}');

function openStoryWorld(world){
  selectedWorld=world;
  storySubtitle.textContent=`MUNDO ${world} // ${storyWorlds[world-1]}`;
  chapterGrid.innerHTML='';
  for(let chapter=1;chapter<=7;chapter++){
    const completed=storyProgress[`${world}-${chapter}`];
    const previousComplete=chapter===1||(storyProgress[`${world}-${chapter-1}`]);
    const locked=!previousComplete;
    const button=document.createElement('button');
    button.className=`chapter-btn${chapter===7?' boss':''}${locked?' locked':''}`;
    button.textContent=chapter===7?'C. 7\nBOSS':'C. '+chapter+(completed?'\n✓':'');
    button.onclick=()=>{if(!locked){selectedChapter=chapter;storyMenu.style.display='none';reset()}};
    chapterGrid.appendChild(button);
  }
}

function buildWorldMenu(){
  worldGrid.innerHTML='';
  for(let world=1;world<=6;world++){
    const button=document.createElement('button');
    button.className='world-btn'+(world>unlockedWorld?' locked':'');
    button.textContent=`MUNDO ${world}\n${storyWorlds[world-1]}`+(world>unlockedWorld?'\nBLOQUEADO':'');
    button.onclick=()=>{if(world<=unlockedWorld)openStoryWorld(world)};
    worldGrid.appendChild(button);
  }
}

document.getElementById('storyBtn').onclick=()=>{buildWorldMenu();storyMenu.style.display='flex';openStoryWorld(Math.min(unlockedWorld,6))};
for(const [buttonId,screenId] of [['workshopBtn','workshop'],['achievementsBtn','achievements'],['settingsBtn','settings']]){
  document.getElementById(buttonId).onclick=()=>{document.getElementById(screenId).style.display='flex'};
}
for(const button of document.querySelectorAll('[data-back]')) button.onclick=()=>button.closest('.overlay').style.display='none';
const savedColorHex=(savedColor).toString(16).padStart(6,'0');
for(const choice of document.querySelectorAll('.choice[data-color]')){
  if(choice.dataset.color.slice(2).toLowerCase()===savedColorHex||parseInt(choice.dataset.color,16)===savedColor)choice.classList.add('active');
  choice.onclick=()=>{
    const color=parseInt(choice.dataset.color,16);
    applyShipColor(color);
    localStorage.setItem('voidStrikeShipColor','0x'+color.toString(16).padStart(6,'0'));
    document.querySelectorAll('.choice[data-color]').forEach(c=>c.classList.remove('active'));choice.classList.add('active');
  };
}
for(const setting of ['qualitySetting','screenShake','autoFire']){
  const el=document.getElementById(setting);
  const saved=localStorage.getItem('voidStrike_'+setting);
  if(saved!==null)el.type==='checkbox'?el.checked=saved==='true':el.value=saved;
  el.addEventListener(el.type==='checkbox'?'change':'change',()=>{
    localStorage.setItem('voidStrike_'+setting,el.type==='checkbox'?el.checked:el.value);
    if(setting==='qualitySetting')renderer.setPixelRatio(Math.min(Number(el.value)*devicePixelRatio,2));
  });
}
document.getElementById('restartBtn').onclick=()=>{document.getElementById('gameover').style.display='none';reset()};

let camYaw=0,camPitch=.08,fireCooldown=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(.033,(clock?.getElapsedTime()||0));
if(running){
 const moveX=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stickDX;
 player.position.x+=moveX*.30;player.position.x=Math.max(invisibleSideBarriers.left,Math.min(invisibleSideBarriers.right,player.position.x));
 player.position.y-=stickDY*.22;
 player.position.y+=((keys.KeyW||keys.ArrowUp)?0.22:0)-((keys.KeyS||keys.ArrowDown)?0.22:0);
 player.position.y=Math.max(-5.2,Math.min(3.8,player.position.y));
 player.position.z=0;
 player.rotation.z=-moveX*.18;player.rotation.z*=.92;
 distance+=speed*.16;score=Math.floor(distance*10);speed=Math.min(2.2,1.15+distance*.0008);track.position.z=(distance*1.6)%8;
  for(const car of traffic){car.position.z+=car.userData.speed+speed*.28;if(car.position.z>22)car.position.z=-280-Math.random()*35;}
  for(const building of cityBuildings){building.position.z+=speed*.28;if(building.position.z>35)building.position.z=-330-Math.random()*80;}
 if(mouseDown||touchFire)shoot();
 spawnTimer+=.016;if(spawnQueue>0&&spawnTimer>.65){spawnTimer=0;spawnQueue--;if(selectedChapter===7&&!boss&&spawnQueue===0)spawnBoss();else if(selectedChapter!==7)spawnEnemy()}
 for(const e of [...enemies]){e.position.z+=e.userData.speed*(.9+wave*.02);e.position.x+=Math.sin(performance.now()*.001+e.userData.rot)*.018;e.lookAt(player.position);e.rotation.z+=.01;e.userData.fire-=.016;if(e.userData.fire<0&&e.position.z>-20){e.userData.fire=1.8+Math.random()*2;enemyBullet(e.position)}if(e.position.z>12){damage(18);scene.remove(e);enemies.splice(enemies.indexOf(e),1)}}
 if(boss){boss.rotation.z+=.005;boss.position.x=Math.sin(performance.now()*0.00035)*12;boss.position.z=-42+Math.cos(performance.now()*0.0005)*5;boss.lookAt(player.position);boss.userData.fire-=.016;if(boss.userData.fire<0){boss.userData.fire=.7;for(let i=-1;i<=1;i++){const p=boss.position.clone();p.x+=i*2.4;enemyBullet(p)}}boss.rotation.y+=.008;const pct=boss.userData.hp/boss.userData.maxHp*100;document.getElementById('bossFill').style.width=pct+'%';if(pct<=0){burst(boss.position,0xff5d66,60);scene.remove(boss);boss=null;document.getElementById('bossHealth').style.display='none';score+=5000;storyProgress[`${selectedWorld}-${selectedChapter}`]=true;if(selectedChapter===7&&unlockedWorld<6&&selectedWorld===unlockedWorld){unlockedWorld++;localStorage.setItem('voidStrikeUnlockedWorld',String(unlockedWorld))}localStorage.setItem('voidStrikeStoryProgress',JSON.stringify(storyProgress));storyMenu.style.display='flex';buildWorldMenu();openStoryWorld(selectedWorld);running=false}}
 for(const b of [...bullets]){b.position.add(b.userData.vel);b.userData.life-=.016;if(b.userData.enemy){if(b.position.distanceTo(player.position)<1.5){damage(9);burst(b.position,0x73f7ff,8);scene.remove(b);bullets.splice(bullets.indexOf(b),1)} }else{for(const e of [...enemies])if(b.position.distanceTo(e.position)<2.1){e.userData.hp--;burst(b.position,0xff9b64,7);e.scale.setScalar(1.16);setTimeout(()=>{if(e.parent)e.scale.setScalar(1)},70);scene.remove(b);bullets.splice(bullets.indexOf(b),1);if(e.userData.hp<=0){burst(e.position,0xff5c72,24);scene.remove(e);enemies.splice(enemies.indexOf(e),1);score+=100}break}if(boss&&b.position.distanceTo(boss.position)<4.7){boss.userData.hp-=1;burst(b.position,0xff8a73,5);scene.remove(b);bullets.splice(bullets.indexOf(b),1)} }if(b.userData.life<=0||b.position.z<-75){scene.remove(b);bullets.splice(bullets.indexOf(b),1)}}
 for(const p of [...particles]){p.position.add(p.userData.vel);p.userData.vel.multiplyScalar(.96);p.userData.life-=.016;if(p.userData.life<=0){scene.remove(p);particles.splice(particles.indexOf(p),1)}}
 if(!boss&&spawnQueue===0&&enemies.length===0&&selectedChapter!==7){storyProgress[`${selectedWorld}-${selectedChapter}`]=true;localStorage.setItem('voidStrikeStoryProgress',JSON.stringify(storyProgress));storyMenu.style.display='flex';buildWorldMenu();openStoryWorld(selectedWorld);running=false}
 document.getElementById('score').textContent=String(score).padStart(6,'0');document.getElementById('wave').textContent=String(wave).padStart(2,'0');
}
 const target=new THREE.Vector3(player.position.x*.45,5.5,13);camera.position.lerp(target,.065);camera.lookAt(player.position.x*.32,-2,-18);
 renderer.render(scene,camera);
}
const clock=new THREE.Clock();animate();
function damage(n){if(shield>0){shield=Math.max(0,shield-n);if(shield===0)health=Math.max(0,health-n*.35)}else health=Math.max(0,health-n);document.getElementById('healthFill').style.width=health+'%';document.getElementById('shieldFill').style.width=shield+'%';document.getElementById('healthText').textContent=Math.ceil(health)+'%';document.getElementById('shieldText').textContent=Math.ceil(shield)+'%';if(health<=0){running=false;document.getElementById('finalScore').textContent='PONTUAÇÃO '+String(score).padStart(6,'0');document.getElementById('gameover').style.display='flex'}}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
