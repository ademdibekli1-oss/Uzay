(()=>{
'use strict';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SAVE_KEY='pb_3d_ultimate_v1';

const P_PAL={desert:{dome:0xf4ede3,hSky:0xffdfc2,hGnd:0x2b3548},frozen:{dome:0xe4f1fa,hSky:0xd6ecff,hGnd:0x4a5d6e},moon:{dome:0xe3e7ed,hSky:0xd8e0ec,hGnd:0x2c323c},storm:{dome:0xede7f5,hSky:0xe8c4ff,hGnd:0x4d3428}};
const PLANETS={
  desert:{name:'ÇÖL',sky:0x241612,fog:0x6e3a28,g:0xa85535,mesa:0x783825,sunCol:0xffd8b2,sun:1.0,wind:1.0,solLen:24,tilt:15,tDay:20,tNight:-60,grav:0.38,startM:180,startW:85,rdCol:0x594234,rdLed:0xf0a850,starOp:0.55},
  frozen:{name:'DONMUŞ',sky:0x0f1d29,fog:0x4e748c,g:0x9eb8c7,mesa:0x58768a,sunCol:0xd8f0ff,sun:0.65,wind:1.5,solLen:26,tilt:30,tDay:-20,tNight:-90,grav:0.85,startM:120,startW:165,rdCol:0x2e4557,rdLed:0xff823a,starOp:0.95},
  moon:{name:'AY',sky:0x05070b,fog:0x181c24,g:0x6c7178,mesa:0x4a4e54,sunCol:0xffffff,sun:1.3,wind:0,solLen:28,tilt:5,tDay:120,tNight:-150,grav:0.17,startM:210,startW:60,rdCol:0x6d7782,rdLed:0xc2e6ff,starOp:1.0},
  storm:{name:'FIRTINA',sky:0x170f21,fog:0x472e52,g:0x5e4152,mesa:0x3d2738,sunCol:0xe6c8ff,sun:0.58,wind:1.85,solLen:20,tilt:45,tDay:5,tNight:-40,grav:1.15,startM:140,startW:110,rdCol:0x25202e,rdLed:0xffa852,starOp:0.25}
};
const DEFS=[
  {id:'hab',name:'Yaşam Kub.',ico:'⌂',m:18,p:4,pwr:-0.2,solo:false,desc:'Barınma sağlar (+6 nüfus). Koridor bağlantısı gerekir.'},
  {id:'farm',name:'Biyokubbe',ico:'🌿',m:22,p:4,pwr:-0.4,solo:false,desc:'Yiyecek ve biraz oksijen üretir.'},
  {id:'oxy',name:'Oksijen',ico:'◉',m:16,p:4,pwr:-0.5,solo:false,desc:'Koloniye oksijen sağlar.'},
  {id:'water',name:'Su Çıkar.',ico:'💧',m:16,p:3,pwr:-0.45,solo:false,desc:'Yeraltı buzundan su çıkarır.'},
  {id:'solar',name:'Güneş',ico:'☼',m:12,p:2,pwr:2.6,solo:true,desc:'Gündüz enerji üretir. Koridor gerekmez.'},
  {id:'wind',name:'Türbin',ico:'🌀',m:14,p:3,pwr:1.1,solo:true,desc:'Gece ve fırtınada enerji üretir.'},
  {id:'battery',name:'Batarya',ico:'🔋',m:10,p:2,pwr:0,solo:true,desc:'+120 enerji depolama kapasitesi.'},
  {id:'mine',name:'Maden',ico:'⛏',m:20,p:5,pwr:-0.9,solo:true,desc:'Metal çıkarır.'},
  {id:'workshop',name:'Atölye',ico:'⚒',m:20,p:4,pwr:-0.5,solo:false,desc:'Elektronik parça ve robot üretir.'},
  {id:'lab',name:'Lab',ico:'🔬',m:24,p:6,pwr:-0.45,solo:false,desc:'Teknoloji için RP üretir.'},
  {id:'storage',name:'Depo',ico:'📦',m:18,p:3,pwr:-0.1,solo:false,desc:'Canlı dolan kargo deposu (+80 metal/parça tavanı).'},
  {id:'defense',name:'Savunma',ico:'🎯',m:22,p:6,pwr:-0.5,solo:true,desc:'Gelen göktaşlarını lazerle vurur.'},
  {id:'pad',name:'İniş Pisti',ico:'🛬',m:26,p:6,pwr:-0.1,solo:true,desc:'İkmal ve koloni mekiği pisti.'},
  {id:'med',name:'Revir',ico:'➕',m:20,p:5,pwr:-0.35,solo:false,desc:'Kolonist sağlığı ve moralini yüksek tutar.'},
  {id:'road',name:'Yol',ico:'🛣',m:4,p:0,pwr:0,solo:true,desc:'Araç ve insanlara +3× hız verir. Toz/çölde hareket çok yavaştır.'}
];
const DEF_MAP=Object.fromEntries(DEFS.map(d=>[d.id,d]));

const TECHS=[
  {id:'solar',n:'Güneş Verimi',d:'Güneş enerjisi +%25/sv',base:30},
  {id:'life',n:'Yaşam Desteği',d:'O₂ ve Su +%25/sv',base:35},
  {id:'farm',n:'Biyoteknoloji',d:'Gıda üretimi +%25/sv',base:35},
  {id:'mine',n:'Madencilik',d:'Metal üretimi +%30/sv',base:40},
  {id:'sabatier',n:'Sabatier Reaktörü',d:'Mars yakıt & ikmal bonusu',base:45},
  {id:'he3',n:'Helyum-3 Madeni',d:'Ay geliri ve ticaret +%35',base:50},
  {id:'ntr',n:'Nükleer Termal',d:'Kesintisiz +6⚡ baz enerji',base:55},
  {id:'deepice',n:'Derin Buz Sondajı',d:'Su çıkarımı +%35/sv',base:45},
  {id:'sail',n:'Solar Yelken',d:'Fırtına dışı sabit enerji',base:60},
  {id:'shield',n:'Radyasyon Kalkanı',d:'Afet hasarı -%40',base:55}
];
const MISSIONS=[
  {id:'m1',t:'İlk Enerji',d:'Güneş veya Rüzgâr Türbini kur.',ck:()=>cnt('solar')+cnt('wind')>=1,rw:30},
  {id:'m2',t:'Nefes Al',d:'Oksijen Ünitesi kur.',ck:()=>cnt('oxy')>=1,rw:30},
  {id:'m3',t:'Su ve Gıda',d:'Su Çıkarıcı ve Biyokubbe kur.',ck:()=>cnt('water')>=1&&cnt('farm')>=1,rw:40},
  {id:'m4',t:'Büyüyen Üs',d:'En az 8 yapıya ulaş.',ck:()=>S.buildings.length>=8,rw:50},
  {id:'m5',t:'Bilim Çağı',d:'Lab kur ve 1 teknoloji aç.',ck:()=>Object.values(S.tech).reduce((a,b)=>a+b,0)>=1,rw:60}
];

let S={
  planet:'desert',started:false,paused:false,speed:1,auto:false,
  power:120,oxy:110,water:110,food:130,metal:150,parts:45,credits:100,rp:0,
  sol:1,hour:8,pop:6,nid:1,buildings:[],edges:[],roads:[],bots:0,
  tech:{solar:0,life:0,farm:0,mine:0},done:[],aiPwrCd:0,supCd:30,
  storm:0,stormType:'',morale:92,terra:0,traderCd:55,traderHere:0,
  meteorsHit:0,relicsDone:0,mil:[],log:[],hist:[],pwrMode:'life',roles:{worker:2,bio:1,eng:1,doc:1,guard:1},meds:12,windDir:0,botProg:0,botBuild:false,workQ:0,activeTech:'solar',shake:0,roadDust:0,rescueCd:85,defCool:0,mode:'normal',drones:0,
  alarmCnt:0,tradition:false,norm:'Dengeli',evtCd:42,festSol:0,
  agency:'nasa',hiBob:0,he3:0,fuel:25,act:1,botNames:[],policy:{hours:10,ration:'normal',quota:2,martial:0},
  mega:{elevator:false,station:false,monument:false,atmo:false},
  crew:[],notifs:[],orbMods:{solar:1,hab:0,lab:0,fuel:0},regMap:null,
  contracts:[
    {id:'c1',t:'Metal Sevkiyatı',res:'metal',amt:35,rwC:85,rwP:10,done:false},
    {id:'c2',t:'Parça İhracatı',res:'parts',amt:18,rwC:120,rwP:0,done:false},
    {id:'c3',t:'Su Desteği',res:'water',amt:45,rwC:95,rwP:8,done:false}
  ]
};
const MILESTONES=[
  {id:'ml1',t:'İlk Adım',ck:()=>S.sol>=2},
  {id:'ml2',t:'Enerji Üssü',ck:()=>cnt('solar')+cnt('wind')>=3},
  {id:'ml3',t:'12 Kolonist',ck:()=>S.pop>=12},
  {id:'ml4',t:'18+ Kolonist',ck:()=>S.pop>=18},
  {id:'ml5',t:'Bilim İnsanı',ck:()=>S.rp>=40||Object.values(S.tech).reduce((a,b)=>a+b,0)>=1},
  {id:'ml6',t:'Kalkan',ck:()=>S.meteorsHit>=2},
  {id:'ml7',t:'Kâşif',ck:()=>S.relicsDone>=1},
  {id:'ml8',t:'Sağlıklı Üs',ck:()=>cnt('med')>=1},
  {id:'ml9',t:'Yeşil Umut',ck:()=>S.terra>=20},
  {id:'ml10',t:'Büyük Koloni',ck:()=>S.buildings.length>=12}
];
function addLog(msg){S.log.unshift(`SOL ${S.sol}: ${msg}`);if(S.log.length>16)S.log.pop();}
let selected=null,selB=null,linkingB=null,muted=false,highGfx=true,actx=null,windGain=null,windSrc=null,toastT=null;

const cnt=id=>S.buildings.filter(b=>b.id===id).length;
const acnt=id=>S.buildings.filter(b=>b.id===id&&!b.off).length;
const pCap=()=>120+cnt('battery')*120;
const popCap=()=>6+S.buildings.filter(b=>b.id==='hab'&&b.conn!==false).length*6+((S.orbMods&&S.orbMods.hab)||0)*4;
const buildCost=id=>{const d=DEF_MAP[id],m=1+Math.min(cnt(id),4)*0.3;return{m:Math.round(d.m*m),p:Math.round(d.p*m)}};

function say(t){const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),2100)}
function ensureAudio(){
  if(muted)return false;
  if(!actx){try{actx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return false}}
  if(actx.state==='suspended')actx.resume().catch(()=>{});
  if(!windSrc&&actx){
    try{
      const len=actx.sampleRate*2,buf=actx.createBuffer(1,len,actx.sampleRate),ch=buf.getChannelData(0);
      for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*0.5;
      windSrc=actx.createBufferSource();windSrc.buffer=buf;windSrc.loop=true;
      const flt=actx.createBiquadFilter();flt.type='bandpass';flt.frequency.value=260;flt.Q.value=0.9;
      windGain=actx.createGain();windGain.gain.value=0;
      windSrc.connect(flt);flt.connect(windGain);windGain.connect(actx.destination);windSrc.start();
    }catch(e){}
  }
  return true;
}
function updateWindAudio(){
  if(!windGain||!actx)return;
  const p=PLANETS[S.planet]||PLANETS.desert;
  const target=(muted||!S.started||S.paused||p.wind<=0)?0:Math.min(0.028,(S.storm>0?0.022:0.009)*p.wind);
  windGain.gain.setTargetAtTime(target,actx.currentTime,0.35);
}
function sfx(tp){
  if(!ensureAudio())return;
  const now=actx.currentTime;
  if(tp==='alarm'){
    const o=actx.createOscillator(),g=actx.createGain();
    o.type='sawtooth';o.frequency.setValueAtTime(310,now);o.frequency.linearRampToValueAtTime(220,now+0.25);
    g.gain.setValueAtTime(0.032,now);g.gain.exponentialRampToValueAtTime(0.0001,now+0.28);
    o.connect(g);g.connect(actx.destination);o.start(now);o.stop(now+0.3);return;
  }
  if(tp==='chime'){
    [587,880].forEach((fr,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.setValueAtTime(fr,now+i*0.12);g.gain.setValueAtTime(0.028,now+i*0.12);g.gain.exponentialRampToValueAtTime(0.0001,now+i*0.12+0.45);o.connect(g);g.connect(actx.destination);o.start(now+i*0.12);o.stop(now+i*0.12+0.48);});return;
  }
  if(tp==='clink'){
    const o=actx.createOscillator(),g=actx.createGain();
    o.type='triangle';o.frequency.setValueAtTime(1400,now);o.frequency.exponentialRampToValueAtTime(620,now+0.09);
    g.gain.setValueAtTime(0.025,now);g.gain.exponentialRampToValueAtTime(0.0001,now+0.1);
    o.connect(g);g.connect(actx.destination);o.start(now);o.stop(now+0.11);return;
  }
  if(tp==='thunder'){
    const buf=actx.createBuffer(1,actx.sampleRate*0.65,actx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(d.length*0.35));
    const n=actx.createBufferSource();n.buffer=buf;
    const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=180;
    const g=actx.createGain();g.gain.setValueAtTime(0.09,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.62);
    n.connect(f);f.connect(g);g.connect(actx.destination);n.start(now);return;
  }
  if(tp==='shuttle'){
    const o=actx.createOscillator(),g=actx.createGain();
    o.type='sawtooth';o.frequency.setValueAtTime(110,now);o.frequency.exponentialRampToValueAtTime(42,now+0.55);
    g.gain.setValueAtTime(0.035,now);g.gain.exponentialRampToValueAtTime(0.0001,now+0.58);
    o.connect(g);g.connect(actx.destination);o.start(now);o.stop(now+0.6);return;
  }
  if(tp==='pickup'){
    [520,680,880].forEach((fr,idx)=>{
      const o=actx.createOscillator(),g=actx.createGain();
      o.type='sine';o.frequency.setValueAtTime(fr,now+idx*0.06);
      g.gain.setValueAtTime(0.045,now+idx*0.06);g.gain.exponentialRampToValueAtTime(0.0001,now+idx*0.06+0.16);
      o.connect(g);g.connect(actx.destination);o.start(now+idx*0.06);o.stop(now+idx*0.06+0.18);
    });return;
  }
  const o=actx.createOscillator(),g=actx.createGain();
  o.type=tp==='laser'?'square':'triangle';
  o.frequency.setValueAtTime(tp==='laser'?920:tp==='build'?180:520,now);
  o.frequency.exponentialRampToValueAtTime(tp==='laser'?240:tp==='build'?80:680,now+0.12);
  g.gain.setValueAtTime(0.045,now);g.gain.exponentialRampToValueAtTime(0.0001,now+0.15);
  o.connect(g);g.connect(actx.destination);o.start(now);o.stop(now+0.16);
}

// --- BFS Corridor Connectivity Graph (Root = first pad uid or 0) ---
function netRebuild(){
  const adj=new Map();
  S.buildings.forEach(b=>adj.set(b.uid,[]));
  S.edges=S.edges.filter(e=>adj.has(e[0])&&adj.has(e[1])&&e[0]!==e[1]);
  for(const [a,b] of S.edges){adj.get(a).push(b);adj.get(b).push(a)}
  const root=S.buildings.find(b=>!DEF_MAP[b.id].solo);
  const vis=new Set();
  if(root){
    const q=[root.uid];vis.add(root.uid);
    while(q.length){const u=q.shift();for(const nb of (adj.get(u)||[]))if(!vis.has(nb)){vis.add(nb);q.push(nb)}}
  }
  for(const b of S.buildings)b.conn=DEF_MAP[b.id].solo?true:vis.has(b.uid);
}

// --- Three.js Scene ---
const canvas=$('gl');
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();say('⚠ Grafik bağlamı yenileniyor...');},false);
const _sharedSparkGeo=new THREE.SphereGeometry(0.14,5,5);
const _sharedDustGeo=new THREE.SphereGeometry(0.16,5,5);
const _sharedSteamGeo=new THREE.SphereGeometry(0.18,5,5);
const _sharedMeteorGeo=new THREE.SphereGeometry(0.42,8,6);
function _disposeLine(obj){if(!obj)return;if(obj.geometry)obj.geometry.dispose();if(obj.material)obj.material.dispose();}
function _disposePuff(obj){if(!obj)return;if(obj.material)obj.material.dispose();}
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,0.1,780);
let yaw=0.72,pitch=0.62,dist=28;
let camMode=0;
const updateCam=()=>{
  if(camMode===1){
    const backX=rover.position.x-Math.sin(rover.rotation.y)*7.5;
    const backZ=rover.position.z-Math.cos(rover.rotation.y)*7.5;
    camera.position.lerp(new THREE.Vector3(backX,5.2,backZ),0.12);
    camera.lookAt(rover.position.x,0.6,rover.position.z);
    return;
  }
  if(camMode===2){yaw+=0.003;}
  camera.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);
  if(S.shake>0){camera.position.x+=(Math.random()-.5)*S.shake;camera.position.y+=(Math.random()-.5)*S.shake;S.shake=Math.max(0,S.shake-0.06);}
  camera.lookAt(0,0.4,0);
};

const hemi=new THREE.HemisphereLight(0xdceeff,0x4a2a1f,0.68);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd8b2,1.55);sun.position.set(22,30,16);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-52;sun.shadow.camera.right=52;sun.shadow.camera.top=52;sun.shadow.camera.bottom=-52;scene.add(sun);

// Starfield + Phobos Moon
const sGeo=new THREE.BufferGeometry(),sPos=new Float32Array(1100*3);
for(let i=0;i<1100;i++){const r=260+Math.random()*160,a=Math.random()*6.283,b=Math.random()*0.9+0.12;sPos[i*3]=Math.cos(a)*Math.cos(b)*r;sPos[i*3+1]=Math.sin(b)*r;sPos[i*3+2]=Math.sin(a)*Math.cos(b)*r}
sGeo.setAttribute('position',new THREE.BufferAttribute(sPos,3));
const starMat=new THREE.PointsMaterial({color:0xebf4ff,size:0.48,transparent:true,opacity:0.75});
scene.add(new THREE.Points(sGeo,starMat));
const phobos=new THREE.Mesh(new THREE.SphereGeometry(4,18,14),new THREE.MeshStandardMaterial({color:0xd8cab8,roughness:0.95}));phobos.position.set(-135,96,-185);phobos.scale.set(2.8,2.8,2.8);scene.add(phobos);
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(3.2,16,12),new THREE.MeshBasicMaterial({color:0xffe6b8}));scene.add(sunDisc);
// Orbiting 3D Space Station high in the sky
const station=new THREE.Group();
const stCore=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.45,2.6,8),new THREE.MeshStandardMaterial({color:0xe8f2fa,roughness:0.3,metalness:0.4}));stCore.rotation.z=Math.PI/2;station.add(stCore);
[-1.4,1.4].forEach(ox=>{const sp=new THREE.Mesh(new THREE.BoxGeometry(0.25,0.06,2.8),new THREE.MeshStandardMaterial({color:0x3898e0,emissive:0x104070,emissiveIntensity:0.5}));sp.position.x=ox;station.add(sp)});
station.add(new THREE.Mesh(new THREE.SphereGeometry(0.22,8,8),new THREE.MeshBasicMaterial({color:0x60e8ff}))).position.set(0,0.65,0);
scene.add(station);
// 3D Aurora Ribbons (Frozen & Storm planets)
const auroraGroup=new THREE.Group();auroraGroup.visible=false;scene.add(auroraGroup);
const auroraRibbons=[];
for(let r=0;r<3;r++){
  const aGeo=new THREE.PlaneGeometry(110,14,28,1);
  const aMat=new THREE.MeshBasicMaterial({color:r===0?0x48ffc4:r===1?0x68c8ff:0xc07aff,transparent:true,opacity:0.18,side:THREE.DoubleSide,depthWrite:false});
  const mesh=new THREE.Mesh(aGeo,aMat);
  mesh.position.set((r-1)*24,38+r*5,-75-r*12);mesh.rotation.y=(r-1)*0.22;
  auroraGroup.add(mesh);
  auroraRibbons.push({mesh,baseZ:aGeo.attributes.position.array.slice(),ph:r*1.7});
}

// MEGA 560×560 (2×) 3D Planet Terrain with vast flat basin (d <= 68) & outer foothills
const groundGeo=new THREE.PlaneGeometry(560,560,96,96);groundGeo.rotateX(-Math.PI/2);
const gp=groundGeo.attributes.position;
for(let i=0;i<gp.count;i++){
  const x=gp.getX(i),z=gp.getZ(i),d=Math.hypot(x,z);
  let y=Math.sin(x*0.055)*Math.cos(z*0.055)*0.24;
  if(d>68){
    const k=(d-68);
    y+=k*0.16+Math.abs(Math.sin(x*0.038+z*0.025))*k*0.24;
  }
  gp.setY(i,y);
}
groundGeo.computeVertexNormals();
const _tc=document.createElement('canvas');_tc.width=256;_tc.height=256;
const _tx=_tc.getContext('2d');_tx.fillStyle='#ffffff';_tx.fillRect(0,0,256,256);
for(let i=0;i<24;i++){const gx=Math.random()*256,gy=Math.random()*256,gr=14+Math.random()*26;const rg=_tx.createRadialGradient(gx,gy,1,gx,gy,gr);rg.addColorStop(0,'rgba(0,0,0,0.08)');rg.addColorStop(1,'rgba(0,0,0,0)');_tx.fillStyle=rg;_tx.beginPath();_tx.arc(gx,gy,gr,0,6.283);_tx.fill();}
for(let i=0;i<220;i++){_tx.fillStyle=i%2===0?'rgba(0,0,0,0.06)':'rgba(255,255,255,0.05)';_tx.beginPath();_tx.arc(Math.random()*256,Math.random()*256,1+Math.random()*2.2,0,6.283);_tx.fill();}
const _groundTex=new THREE.CanvasTexture(_tc);_groundTex.wrapS=_groundTex.wrapT=THREE.RepeatWrapping;_groundTex.repeat.set(16,16);
const groundMat=new THREE.MeshStandardMaterial({color:PLANETS.desert.g,map:_groundTex,roughness:0.94,flatShading:true});
const ground=new THREE.Mesh(groundGeo,groundMat);ground.receiveShadow=true;scene.add(ground);

// 38 Massive jagged planetary mountain ranges ringing the 560×560 valley
const mesaMat=new THREE.MeshStandardMaterial({color:PLANETS.desert.mesa,roughness:0.96,flatShading:true});
for(let i=0;i<38;i++){
  const a=(i/38)*Math.PI*2+(Math.random()-.5)*0.1;
  const r=92+Math.random()*68;
  const h=24+Math.random()*34,rad=18+Math.random()*20;
  const peak=new THREE.Mesh(new THREE.ConeGeometry(rad,h,6+Math.floor(Math.random()*3)),mesaMat);
  peak.position.set(Math.cos(a)*r,h*0.36,Math.sin(a)*r);
  peak.rotation.y=Math.random()*6.283;
  peak.scale.set(1.3+Math.random()*0.4,1,0.75+Math.random()*0.4);
  peak.castShadow=true;peak.receiveShadow=true;
  scene.add(peak);
  const subH=h*0.58,subR=rad*0.72;
  const fh=new THREE.Mesh(new THREE.ConeGeometry(subR,subH,5),mesaMat);
  fh.position.set(Math.cos(a+0.07)*(r-rad*0.55),subH*0.3,Math.sin(a+0.07)*(r-rad*0.55));
  fh.rotation.y=Math.random()*6.283;fh.castShadow=true;fh.receiveShadow=true;
  scene.add(fh);
}

// 3D Resource Deposits (Glowing Ice Basins & Metallic Ore Outcrops)
const deposits=[];
const iceDepMat=new THREE.MeshStandardMaterial({color:0x7ce0ff,emissive:0x1b6b8a,emissiveIntensity:0.35,roughness:0.2});
const oreDepMat=new THREE.MeshStandardMaterial({color:0x4a4542,roughness:0.75,metalness:0.5,flatShading:true});
for(let i=0;i<14;i++){
  const a=(i/14)*6.283+0.3,r=16+Math.random()*40,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const pool=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.4,0.16,12),iceDepMat);
  pool.position.set(x,0.04,z);pool.receiveShadow=true;scene.add(pool);
  const oRing=new THREE.Mesh(new THREE.RingGeometry(2.25,2.85,16),new THREE.MeshStandardMaterial({color:0x4ec474,transparent:true,opacity:0,roughness:0.85,side:THREE.DoubleSide}));
  oRing.rotation.x=-Math.PI/2;oRing.position.set(x,0.06,z);scene.add(oRing);
  deposits.push({kind:'ice',x,z,pool,oRing,amt:100});
}
for(let i=0;i<16;i++){
  const a=(i/16)*6.283+0.6,r=15+Math.random()*42,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1.5,0),oreDepMat);
  rock.position.set(x,0.42,z);rock.scale.set(1.3,0.55,1.1);rock.castShadow=true;rock.receiveShadow=true;scene.add(rock);
  deposits.push({kind:'ore',x,z,rock,amt:100});
}

const whiteMat=new THREE.MeshStandardMaterial({color:0xf2f6fa,roughness:0.32,metalness:0.15});
const steelMat=new THREE.MeshStandardMaterial({color:0x5d6d7c,roughness:0.45,metalness:0.55});
const glassMat=new THREE.MeshPhysicalMaterial({color:0xb8d8e8,transparent:true,opacity:0.32,roughness:0.08,clearcoat:0.65,clearcoatRoughness:0.12});
const solarMat=new THREE.MeshStandardMaterial({color:0x1b5c8a,roughness:0.25,metalness:0.65});
const greenMat=new THREE.MeshStandardMaterial({color:0x4ec474,roughness:0.75});
const glowCyan=new THREE.MeshStandardMaterial({color:0x52c8e0,emissive:0x1b88a8,emissiveIntensity:0.78});
const glowAmber=new THREE.MeshStandardMaterial({color:0xffb85c,emissive:0xe08020,emissiveIntensity:0.75});
const glowGreen=new THREE.MeshStandardMaterial({color:0x68f0a4,emissive:0x26b066,emissiveIntensity:0.75});

const meshes=new Map(),corrGroup=new THREE.Group(),roadGroup=new THREE.Group(),fxGroup=new THREE.Group(),colGroup=new THREE.Group();
scene.add(corrGroup,roadGroup,fxGroup,colGroup);
const roadMat=new THREE.MeshStandardMaterial({color:0x2b3440,roughness:0.72,metalness:0.28});
const curbMat=new THREE.MeshStandardMaterial({color:0x7c8c9c,roughness:0.55,metalness:0.4});
const ledCyanMat=new THREE.MeshBasicMaterial({color:0x58e4ff});
const ledAmberMat=new THREE.MeshBasicMaterial({color:0xffc260});
const roadBollards=[];
const dustPuffs=[];

function makeRoadMesh(rd){
  const g=new THREE.Group();
  // Brushed composite sci-fi deck slab
  const slab=new THREE.Mesh(new THREE.BoxGeometry(3.2,0.14,2.55),roadMat);slab.position.y=0.07;slab.receiveShadow=true;g.add(slab);
  // Metallic side guide rails
  const c1=new THREE.Mesh(new THREE.BoxGeometry(3.2,0.2,0.16),curbMat);c1.position.set(0,0.1,1.22);g.add(c1);
  const c2=new THREE.Mesh(new THREE.BoxGeometry(3.2,0.2,0.16),curbMat);c2.position.set(0,0.1,-1.22);g.add(c2);
  // Glowing cyan LED edge strips
  const l1=new THREE.Mesh(new THREE.BoxGeometry(3.16,0.05,0.06),ledCyanMat);l1.position.set(0,0.21,1.22);g.add(l1);
  const l2=new THREE.Mesh(new THREE.BoxGeometry(3.16,0.05,0.06),ledCyanMat);l2.position.set(0,0.21,-1.22);g.add(l2);
  // Center amber guide bars
  [-0.95,0,0.95].forEach(ox=>{const ln=new THREE.Mesh(new THREE.BoxGeometry(0.48,0.03,0.14),ledAmberMat);ln.position.set(ox,0.155,0);g.add(ln)});
  // Corner light bollards (glow brighter at night)
  [[-1.4,1.22],[1.4,1.22],[-1.4,-1.22],[1.4,-1.22]].forEach(([bx,bz])=>{
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.05,0.42,6),curbMat);pole.position.set(bx,0.28,bz);g.add(pole);
    const tip=new THREE.Mesh(new THREE.SphereGeometry(0.075,6,6),ledCyanMat);tip.position.set(bx,0.52,bz);g.add(tip);
    roadBollards.push(tip);
  });
  g.position.set(rd.x,0,rd.z);g.rotation.y=rd.rot||0;
  g.userData.roadUid=rd.uid;
  roadGroup.add(g);
}
function rebuildRoads3D(){
  _disposeGroupGeos(roadGroup);
  roadBollards.length=0;
  const list=S.roads||[];
  list.forEach(makeRoadMesh);
  // Seamless connector bridge plates between nearby road segments (no ugly gaps!)
  const drawn=new Set();
  for(let i=0;i<list.length;i++){
    for(let j=i+1;j<list.length;j++){
      const a=list[i],b=list[j],d=Math.hypot(b.x-a.x,b.z-a.z);
      if(d>0.5&&d<=5.4){
        const k=`${a.uid}_${b.uid}`;if(drawn.has(k))continue;drawn.add(k);
        const br=new THREE.Mesh(new THREE.BoxGeometry(d,0.11,2.2),roadMat);
        br.position.set((a.x+b.x)/2,0.055,(a.z+b.z)/2);
        br.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);
        br.receiveShadow=true;roadGroup.add(br);
      }
    }
  }
}
// Compute the pressurized dome cluster exclusion zone (Rover can NEVER enter inside!)
function baseClusterBounds(){
  const domes=S.buildings.filter(b=>!DEF_MAP[b.id].solo);
  if(!domes.length)return {cx:0,cz:0,r:4};
  let cx=0,cz=0;domes.forEach(b=>{cx+=b.x;cz+=b.z});cx/=domes.length;cz/=domes.length;
  let r=4;domes.forEach(b=>{const d=Math.hypot(b.x-cx,b.z-cz)+obsRadius(b);if(d>r)r=d});
  return {cx,cz,r:r+2.6};
}
function angleDiff(a,b){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d}
function onRoad(x,z){
  if((S.roads||[]).some(rd=>Math.hypot(rd.x-x,rd.z-z)<2.25))return true;
  if(S.buildings.some(b=>b.id==='pad'&&Math.hypot(b.x-x,b.z-z)<3.1))return true;
  return false;
}
function obsRadius(b){
  if(b.id==='pad')return 0; // Flat landing pad is drivable
  const base=(b.id==='hab'||b.id==='farm')?1.95:(b.id==='storage'?1.7:(b.id==='solar'||b.id==='wind'||b.id==='defense'||b.id==='mine'?1.28:1.45));
  return base*(1+(b.tier-1)*0.08);
}
// Deadlock-free traffic steering: commits consistently around building tangent + hard push-out (never clips, never traps!)
function moveUnitWithTraffic(pos,tx,tz,baseSpeed,dt,rad,lookObj=null,others=null,side=1){
  let dx=tx-pos.x,dz=tz-pos.z,dd=Math.hypot(dx,dz);
  if(dd<0.05)return 0;
  let vx=dx/dd,vz=dz/dd;
  let nearObs=false;
  for(const b of S.buildings){
    const r=obsRadius(b);if(r<=0)continue;
    const bx=pos.x-b.x,bz=pos.z-b.z,bd=Math.hypot(bx,bz)||0.001;
    const safe=r+rad;
    if(bd<safe+2.1){
      const nx=bx/bd,nz=bz/bd;
      const dot=vx*nx+vz*nz;
      if(dot<0.25){
        nearObs=true;
        const w=clamp((safe+2.1-bd)/2.1,0.2,1.25);
        // Consistent tangential detour (avoids local-minimum cancel-out deadlock!)
        const tnx=-nz*side,tnz=nx*side;
        vx+=tnx*(1.85*w)+nx*(0.9*w);
        vz+=tnz*(1.85*w)+nz*(0.9*w);
      }
    }
  }
  if(others&&!nearObs){
    for(const o of others){
      if(!o||o===pos)continue;
      const ox=pos.x-o.x,oz=pos.z-o.z,od=Math.hypot(ox,oz);
      if(od>0.01&&od<rad*2.2){
        const f=(rad*2.2-od)*1.1;
        vx+=(ox/od)*f;vz+=(oz/od)*f;
      }
    }
  }
  const vn=Math.hypot(vx,vz);
  if(vn<0.05){vx=-dz/dd*side;vz=dx/dd*side;}else{vx/=vn;vz/=vn;}
  const road=onRoad(pos.x,pos.z);
  const spd=baseSpeed*(road?1.65:0.42)*dt;
  pos.x+=vx*spd;pos.z+=vz*spd;
  // Hard projection out of every solid building (impossible to pass inside)
  for(let pass=0;pass<3;pass++){
    for(const b of S.buildings){
      const r=obsRadius(b);if(r<=0)continue;
      const bx=pos.x-b.x,bz=pos.z-b.z,bd=Math.hypot(bx,bz);
      const minD=r+rad;
      if(bd<minD){
        if(bd<0.001){pos.x=b.x+minD;pos.z=b.z;}
        else{pos.x=b.x+(bx/bd)*minD;pos.z=b.z+(bz/bd)*minD;}
      }
    }
  }
  if(lookObj)lookObj.lookAt(pos.x+vx,0,pos.z+vz);
  return road?1:0;
}
const spinners=[],meteors=[],lasers=[],sparks=[],colonists=[],bots3D=[],shuttles=[],storageCrates=[],bolts3D=[];
const solarPanels=[],radars=[],farmPlants=[],waterVents=[],turrets=[],steamPuffs=[],relics=[];
const farmArms=[],oxyPistons=[],waterLevels=[],windBeacons=[],batBars=[],wsArms=[],labCubes=[],padLights=[],habWins=[];
const effRings=[],buildAnims=[],mineBodies=[],labBlinks=[],domeBeacons=[],storageLeds=[],windSocks=[],interiorCrew=[],domeShells=[],lightSpills=[];
const _lc=document.createElement('canvas');_lc.width=128;_lc.height=128;
const _lx=_lc.getContext('2d'),_lg=_lx.createRadialGradient(64,64,4,64,64,62);
_lg.addColorStop(0,'rgba(255,255,255,0.95)');_lg.addColorStop(0.45,'rgba(255,255,255,0.38)');_lg.addColorStop(1,'rgba(255,255,255,0)');
_lx.fillStyle=_lg;_lx.fillRect(0,0,128,128);
const _spillTex=new THREE.CanvasTexture(_lc);
const SPILL_COLS={hab:0xffd97d,farm:0xc084fc,oxy:0x6beeff,water:0x4aa3cf,lab:0x4ce3ff,workshop:0x4ce3ff,med:0x7ee887,storage:0xe8eef2};
const _spillGeo=new THREE.PlaneGeometry(7.2,7.2);
const ITEMS=['📷 Foto','📖 Kitap','☕ Fincan'];
function initBuildingSlots(b){
  if(b.slots&&b.slots.length)return;
  if(b.id==='hab')b.slots=Array.from({length:4},(_,i)=>({type:'bed',occupant:CREW_NAMES[i%CREW_NAMES.length],item:ITEMS[i%ITEMS.length],state:'empty'}));
  else if(b.id==='farm')b.slots=Array.from({length:4},(_,i)=>({type:'planter',crop:i===0?'Marul':i===1?'Domates':'Buğday',stage:0,prog:Math.random()}));
  else if(b.id==='oxy')b.slots=[{type:'filter',wear:0},{type:'filter',wear:0}];
  else if(b.id==='water')b.slots=[{type:'tank',fill:0.5},{type:'pipe',state:'ok'}];
  else if(b.id==='workshop')b.slots=[{type:'bench',job:'parça'},{type:'bench',job:'bot'}];
  else if(b.id==='lab')b.slots=[{type:'station',task:'analiz'},{type:'station',task:'hologram'}];
  else if(b.id==='storage')b.slots=[{type:'shelf',res:'metal'},{type:'shelf',res:'parts'},{type:'shelf',res:'food'},{type:'shelf',res:'water'}];
  else if(b.id==='med')b.slots=[{type:'bed',state:'empty'},{type:'bed',state:'empty'},{type:'medCabinet',stock:12}];
  else if(b.id==='defense')b.slots=[{type:'operator',role:'Muhafız'}];
  else b.slots=[];
}
const contactShadowMat=new THREE.MeshBasicMaterial({color:0x0a0d12,transparent:true,opacity:0.34,depthWrite:false});
const _deckMat=new THREE.MeshStandardMaterial({color:0x3c4854,roughness:0.6,metalness:0.45});
const _ribMat=new THREE.MeshStandardMaterial({color:0xdde6ee,roughness:0.35,metalness:0.35});
const _trimMat=new THREE.MeshStandardMaterial({color:0xe0844e,roughness:0.45,metalness:0.25});
const _farmGlassMat=new THREE.MeshPhysicalMaterial({color:0xa8f5c8,transparent:true,opacity:0.28,roughness:0.1});
const _labGlassMat=new THREE.MeshPhysicalMaterial({color:0x88ebff,transparent:true,opacity:0.28});
const _medGlassMat=new THREE.MeshPhysicalMaterial({color:0xe8fff2,transparent:true,opacity:0.32});
const _tankShellMat=new THREE.MeshPhysicalMaterial({color:0xb8ebff,transparent:true,opacity:0.28,roughness:0.1});
const _waterFillMat=new THREE.MeshStandardMaterial({color:0x3cb4f0,emissive:0x106090,emissiveIntensity:0.35,roughness:0.2});
const _redBeaconMat=new THREE.MeshBasicMaterial({color:0xff5555});
const _orangeBandMat=new THREE.MeshBasicMaterial({color:0xe8a838});
const _pitMat=new THREE.MeshBasicMaterial({color:0x1a1614,transparent:true,opacity:0.55});
const _copperMat=new THREE.MeshStandardMaterial({color:0xd48a52,metalness:0.7,roughness:0.3});
const _habPodMat=new THREE.MeshStandardMaterial({color:0x4b8ec4,roughness:0.5});
const _orePileMat=new THREE.MeshStandardMaterial({color:0x5a524c,roughness:0.8,metalness:0.55});
function _disposeGroupGeos(grp){
  while(grp.children.length){
    const c=grp.children.pop();
    if(c.geometry)c.geometry.dispose();
  }
}
const easeInOutSine=x=>-(Math.cos(Math.PI*x)-1)/2;
let mornPlayed=false,glintT=0;
const oxyWarnMat=new THREE.MeshBasicMaterial({color:0x60e8ff});
const batBarMat=new THREE.MeshBasicMaterial({color:0x68f0a4});
const habWinMat=new THREE.MeshBasicMaterial({color:0xffd288});
const windRedMat=new THREE.MeshBasicMaterial({color:0xff4444});
const growLedMat=new THREE.MeshBasicMaterial({color:0xff7ad8,transparent:true,opacity:0.55});
const previewLineGroup=new THREE.Group();scene.add(previewLineGroup);
const monoGroup=new THREE.Group();scene.add(monoGroup);
let monoPod=null,monoA=null,monoB=null,monoT=0;
function rebuildMonorail(){
  _disposeGroupGeos(monoGroup);
  monoPod=null;monoA=null;monoB=null;
  const st=S.buildings.find(b=>b.id==='storage');
  const sr=S.buildings.find(b=>b.id==='mine')||S.buildings.find(b=>b.id==='pad');
  if(!st||!sr)return;
  const dx=st.x-sr.x,dz=st.z-sr.z,len=Math.hypot(dx,dz);
  if(len<4.2)return;
  monoA={x:sr.x,z:sr.z};monoB={x:st.x,z:st.z};
  const ang=-Math.atan2(dz,dx);
  const rail=new THREE.Mesh(new THREE.BoxGeometry(len,0.16,0.34),steelMat);
  rail.position.set((sr.x+st.x)/2,2.85,(sr.z+st.z)/2);rail.rotation.y=ang;monoGroup.add(rail);
  const glow=new THREE.Mesh(new THREE.BoxGeometry(len,0.05,0.4),ledCyanMat);
  glow.position.set((sr.x+st.x)/2,2.95,(sr.z+st.z)/2);glow.rotation.y=ang;monoGroup.add(glow);
  [0,0.5,1].forEach(t=>{const pil=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.12,2.85,6),steelMat);pil.position.set(sr.x+dx*t,1.42,sr.z+dz*t);monoGroup.add(pil)});
  monoPod=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.42,0.55),glowAmber);
  monoPod.position.set(sr.x,3.18,sr.z);monoPod.rotation.y=ang;monoGroup.add(monoPod);
}
// 3D Waving Colony Flag next to Landing Pad
// 3D Dust Devil vortex
const dustDevil=new THREE.Group();
for(let i=0;i<5;i++){
  const rg=new THREE.Mesh(new THREE.TorusGeometry(0.4+i*0.35,0.12,6,14),new THREE.MeshBasicMaterial({color:0xd8a882,transparent:true,opacity:0.26}));
  rg.rotation.x=Math.PI/2;rg.position.y=0.35+i*0.85;dustDevil.add(rg);
}
dustDevil.position.set(22,0,-16);scene.add(dustDevil);
// 3D Toxic Gas Pockets (greenish faintly glowing hazard cells)
const toxicPockets=[];
const toxMat=new THREE.MeshBasicMaterial({color:0x66ff7a,transparent:true,opacity:0.22,side:THREE.DoubleSide,depthWrite:false});
[[-26,24],[28,-22],[-30,-18]].forEach(([tx,tz])=>{
  const pool=new THREE.Mesh(new THREE.CircleGeometry(2.6,14),toxMat);pool.rotation.x=-Math.PI/2;pool.position.set(tx,0.08,tz);scene.add(pool);
  toxicPockets.push({x:tx,z:tz,m:pool});
});
// 3D Space Elevator Tether (visible when Mega Project built!)
const elevatorMesh=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.45,190,10),new THREE.MeshBasicMaterial({color:0x78f0ff,transparent:true,opacity:0.55}));
elevatorMesh.position.set(0,95,0);elevatorMesh.visible=false;scene.add(elevatorMesh);
// 3D Maintenance Drones hovering above buildings
const drones3D=[];
function syncDrones3D(){
  while(drones3D.length<Math.min(10,S.drones||0)){
    const g=new THREE.Group();
    const bd=new THREE.Mesh(new THREE.SphereGeometry(0.22,8,8),glowCyan);g.add(bd);
    const rg=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.04,6,12),whiteMat);rg.rotation.x=Math.PI/2;g.add(rg);
    g.position.set(0,3.2,0);fxGroup.add(g);
    drones3D.push({g,ph:Math.random()*6.283});
  }
}
const flagGroup=new THREE.Group();
const fPole=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.07,3.4,8),steelMat);fPole.position.y=1.7;flagGroup.add(fPole);
const flagGeo=new THREE.PlaneGeometry(1.4,0.82,8,1);
const flagMesh=new THREE.Mesh(flagGeo,new THREE.MeshStandardMaterial({color:0xe0844e,side:THREE.DoubleSide,roughness:0.6}));
flagMesh.position.set(0.7,2.95,0);flagGroup.add(flagMesh);
const flagBaseZ=flagGeo.attributes.position.array.slice();
flagGroup.position.set(3.2,0,5.2);scene.add(flagGroup);
// 3D Wind Direction Indicator Arrow
const windArrow=new THREE.Group();
const waShaft=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.08,0.14),ledCyanMat);windArrow.add(waShaft);
const waHead=new THREE.Mesh(new THREE.ConeGeometry(0.22,0.48,6),ledCyanMat);waHead.rotation.z=-Math.PI/2;waHead.position.x=0.82;windArrow.add(waHead);
windArrow.position.set(3.2,3.72,5.2);scene.add(windArrow);
const CREW_NAMES=['Ayşe','Mehmet','Elif','Can','Deniz','Zeynep','Emre','Selin','Kerem','Ece','Burak','Derya','Kaan','Merve','Yusuf','Ada'];
const ROLE_LABELS=['İşçi','Biyolog','Mühendis','Doktor','Muhafız'];
const BACKSTORIES=[
  'Eski NASA pilotu, 2 kez Ay’a gitti.',
  'Roscosmos mühendisi, Moskova’dan.',
  'Helios stajyeri, ilk derin uzay görevi.',
  'Biyoloji doktoralı, hidroponik uzmanı.',
  'Ailesi üs inşasında görev aldı.',
  'Yörünge istasyonundan transfer oldu.'
];
function initRegMap(){
  S.regMap=[];
  const types=['empty','ore','ice','wreck','anom','empty','empty'];
  for(let y=0;y<5;y++)for(let x=0;x<5;x++){
    const home=(x===2&&y===2);
    S.regMap.push({x,y,explored:home,type:home?'base':types[(x*7+y*11+3)%types.length]});
  }
}
const JOURNALS=[
  'Bugün ilk kez Dünya’yı özlemedim.',
  'Sera kubbesindeki domatesler kızarmaya başladı.',
  'Gece gökyüzünde yörünge istasyonunu izledim.',
  'Rüzgâr uğultusu artık ninni gibi geliyor.',
  'Yeni doğan çocuk için küçük bir oyuncak yaptım.'
];
function initCrew(){
  S.crew=[];
  for(let i=0;i<6;i++){
    S.crew.push({
      id:i+1,name:CREW_NAMES[i%CREW_NAMES.length],role:ROLE_LABELS[i%5],
      xp:1,age:1,gen:1,mother:null,father:null,
      trait:i===0?'Kaptan':(Math.random()<0.18?'Doğuştan Lider':null),story:BACKSTORIES[i%BACKSTORIES.length],fav:i===0
    });
  }
}
function notify(msg){
  if(!S.notifs)S.notifs=[];
  S.notifs.unshift(`SOL ${S.sol}: ${msg}`);if(S.notifs.length>14)S.notifs.pop();
  addLog(msg);
}
function showChoice(title,body,options){
  $('ch-title').textContent=title;$('ch-body').textContent=body;
  const bx=$('ch-btns');bx.innerHTML='';
  options.forEach(([lbl,fn])=>{
    const bt=document.createElement('button');bt.textContent=lbl;bt.className=options.indexOf(options.find(o=>o[0]===lbl))===0?'primary':'';
    bt.onclick=()=>{$('choice-modal').classList.add('hidden');fn();updateHUD();};
    bx.appendChild(bt);
  });
  $('choice-modal').classList.remove('hidden');
}
const GRID_STEP=5.2;
const snap=v=>Math.round(v/GRID_STEP)*GRID_STEP;
const defRing=new THREE.Mesh(new THREE.RingGeometry(11.6,12.1,40),new THREE.MeshBasicMaterial({color:0x60e8ff,side:THREE.DoubleSide,transparent:true,opacity:0.45}));
defRing.rotation.x=-Math.PI/2;defRing.position.y=0.14;defRing.visible=false;scene.add(defRing);
function adjSummary(b){
  const notes=[];let mult=1;
  const near=id=>S.buildings.filter(o=>o!==b&&o.id===id&&Math.hypot(o.x-b.x,o.z-b.z)<=9.5);
  if(b.id==='hab'){if(near('med').length){notes.push('+Moral (Revir)');}if(near('mine').length){notes.push('-Konfor (Maden gürültüsü)');}}
  if(b.id==='farm'&&near('water').length){mult+=0.18;notes.push('+%18 (Su yakın)');}
  if(b.id==='lab'&&near('lab').length){mult+=0.25;notes.push('+%25 (Lab işbirliği)');}
  if(b.id==='solar'&&(near('wind').length||near('lab').length)){mult-=0.25;notes.push('-%25 (Gölgede)');}
  if(b.id==='wind'&&S.buildings.filter(o=>o!==b&&(o.id==='hab'||o.id==='lab')&&Math.hypot(o.x-b.x,o.z-b.z)<=8).length>=2){mult+=0.15;notes.push('+%15 (Venturi)');}
  if(b.id==='water'&&near('battery').length){notes.push('Gece donma korumalı');}
  return {mult,notes};
}
const buildGrid=new THREE.GridHelper(124.8,24,0x68f0a4,0x3a4d5c);
buildGrid.position.y=0.03;buildGrid.material.transparent=true;buildGrid.material.opacity=0.28;buildGrid.visible=false;scene.add(buildGrid);
let movingB=null;
// 3D Placement Ghost Ring
const ghostRing=new THREE.Mesh(
  new THREE.RingGeometry(1.75,2.08,28),
  new THREE.MeshBasicMaterial({color:0x68f0a4,side:THREE.DoubleSide,transparent:true,opacity:0.8})
);
ghostRing.rotation.x=-Math.PI/2;ghostRing.position.y=0.08;ghostRing.visible=false;scene.add(ghostRing);

// 3D Weather Particles (Dust / Snow / Ion Sparks)
const wGeo=new THREE.BufferGeometry(),wCount=360,wPos=new Float32Array(wCount*3);
for(let i=0;i<wCount;i++){wPos[i*3]=(Math.random()-.5)*140;wPos[i*3+1]=Math.random()*22+0.5;wPos[i*3+2]=(Math.random()-.5)*140}
wGeo.setAttribute('position',new THREE.BufferAttribute(wPos,3));
const wMat=new THREE.PointsMaterial({color:0xe8c4a0,size:0.22,transparent:true,opacity:0.42});
const weatherPts=new THREE.Points(wGeo,wMat);scene.add(weatherPts);

function makeMesh(b){
  const g=new THREE.Group(),sc=1+(b.tier-1)*0.12;
  g.position.set(b.x,0,b.z);g.scale.set(sc,sc,sc);
  g.userData.uid=b.uid;
  const tag=m=>{m.userData.uid=b.uid;return m};
  const deckMat=_deckMat,ribMat=_ribMat,trimMat=_trimMat;

  const base=(r,h=0.44)=>{
    const rim=tag(new THREE.Mesh(new THREE.CylinderGeometry(r*1.08,r*1.16,0.16,12),deckMat));rim.position.y=0.08;rim.receiveShadow=true;g.add(rim);
    const m=tag(new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.04,h,16),whiteMat));m.position.y=h/2+0.08;m.castShadow=true;m.receiveShadow=true;g.add(m);
  };
  const dome=(r,mat=glassMat,ribs=true)=>{
    const d=tag(new THREE.Mesh(new THREE.SphereGeometry(r,20,14,0,6.283,0,1.571),mat));d.position.y=0.46;g.add(d);domeShells.push(d);
    if(ribs){
      for(let i=0;i<3;i++){
        const arc=new THREE.Mesh(new THREE.TorusGeometry(r*1.005,0.036,6,24,Math.PI),ribMat);
        arc.position.y=0.46;arc.rotation.y=(i*Math.PI)/3;g.add(arc);
      }
      const eq=new THREE.Mesh(new THREE.TorusGeometry(r*0.99,0.045,6,28),ribMat);eq.rotation.x=Math.PI/2;eq.position.y=0.48;g.add(eq);
    }
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*0.26,r*0.32,0.18,12),ribMat);cap.position.y=0.46+r*0.96;g.add(cap);
  };

  if(b.id==='hab'){
    base(2.02,0.48);dome(1.86);
    // Warm glowing perimeter cabin windows
    for(let i=0;i<8;i++){
      const a=(i/8)*Math.PI*2;
      const win=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.14,0.08),habWinMat);
      win.position.set(Math.cos(a)*2.0,0.34,Math.sin(a)*2.0);win.rotation.y=-a+Math.PI/2;g.add(win);habWins.push({m:win,b});
    }
    // Interior modular sleeping pods + central table
    for(let i=0;i<4;i++){
      const a=i*1.571+0.78;
      const pod=new THREE.Mesh(new THREE.BoxGeometry(0.72,0.28,0.42),_habPodMat);
      pod.position.set(Math.cos(a)*0.88,0.62,Math.sin(a)*0.88);pod.rotation.y=-a;g.add(pod);
      const pill=new THREE.Mesh(new THREE.BoxGeometry(0.18,0.1,0.36),whiteMat);
      pill.position.set(Math.cos(a)*1.08,0.78,Math.sin(a)*1.08);pill.rotation.y=-a;g.add(pill);
    }
    const core=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.36,0.38,10),trimMat);core.position.y=0.66;g.add(core);
  }
  else if(b.id==='farm'){
    base(2.14,0.46);dome(1.96,_farmGlassMat);
    // Hydroponic curved rack trays + leafy crops
    for(let i=0;i<4;i++){
      const a=i*1.571+0.39;
      const rack=new THREE.Mesh(new THREE.BoxGeometry(1.15,0.16,0.46),deckMat);
      rack.position.set(Math.cos(a)*0.88,0.58,Math.sin(a)*0.88);rack.rotation.y=-a+Math.PI/2;g.add(rack);
      [-0.36,0,0.36].forEach(ox=>{
        const crop=new THREE.Mesh(new THREE.DodecahedronGeometry(0.18,0),greenMat);
        crop.position.set(Math.cos(a)*0.88+Math.sin(a)*ox,0.78,Math.sin(a)*0.88-Math.cos(a)*ox);
        g.add(crop);farmPlants.push({m:crop,b,ph:i*1.1+ox});
      });
    }
    // Pink/magenta LED grow-light halo ring
    const halo=new THREE.Mesh(new THREE.TorusGeometry(1.15,0.04,6,24),growLedMat);halo.rotation.x=Math.PI/2;halo.position.y=1.62;g.add(halo);
    // Rotating central irrigation arm
    const arm=new THREE.Group();arm.position.y=1.22;
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.12,0.8,8),ribMat);pole.position.y=-0.3;arm.add(pole);
    const bar=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.06,0.08),glowCyan);arm.add(bar);
    g.add(arm);farmArms.push({m:arm,b});
  }
  else if(b.id==='oxy'){
    base(1.62,0.46);dome(1.48);
    // Twin cryogenic O2 tanks with metallic collars
    [-0.44,0.44].forEach(ox=>{
      const tk=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,1.15,12),glowCyan);tk.position.set(ox,1.02,0);g.add(tk);
      const band=new THREE.Mesh(new THREE.TorusGeometry(0.33,0.035,6,14),steelMat);band.rotation.x=Math.PI/2;band.position.set(ox,1.02,0);g.add(band);
    });
    // Animated central pressure piston
    const pist=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,0.9,10),ribMat);pist.position.y=1.0;g.add(pist);oxyPistons.push({m:pist,b});
    // Warning beacon on roof
    const bc=new THREE.Mesh(new THREE.SphereGeometry(0.14,8,8),oxyWarnMat);bc.position.y=2.04;g.add(bc);
  }
  else if(b.id==='water'){
    base(1.42,0.38);
    // Vertical steel drill derrick frame
    const fr=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,2.1,8),steelMat);fr.position.set(-0.65,1.2,0);g.add(fr);
    const pipe=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,1.9,10),ribMat);pipe.position.set(-0.65,1.1,0);g.add(pipe);spinners.push(tag(pipe));
    // Exterior transparent water tank with LIVE fill level core!
    const shell=tag(new THREE.Mesh(new THREE.CylinderGeometry(0.76,0.76,1.65,16),_tankShellMat));shell.position.set(0.18,1.22,0);g.add(shell);
    const fill=new THREE.Mesh(new THREE.CylinderGeometry(0.68,0.68,1.5,14),_waterFillMat);fill.position.set(0.18,0.52,0);g.add(fill);waterLevels.push({m:fill,b});
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.82,0.82,0.14,16),ribMat);cap.position.set(0.18,2.08,0);g.add(cap);
    // Ice-deposit glow collar if placed near an ice basin!
    if(deposits.some(d=>d.kind==='ice'&&Math.hypot(d.x-b.x,d.z-b.z)<4.5)){
      const rg=new THREE.Mesh(new THREE.RingGeometry(1.45,1.7,20),glowCyan);rg.rotation.x=-Math.PI/2;rg.position.y=0.09;g.add(rg);
    }
    waterVents.push({b,t:Math.random()*2});
  }
  else if(b.id==='solar'){
    const ped=tag(new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.34,0.4,10),deckMat));ped.position.y=0.2;g.add(ped);
    const mast=tag(new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.15,0.9,8),steelMat));mast.position.y=0.72;g.add(mast);
    // Dual-wing photovoltaic array with metallic frame & dust overlay
    const arr=new THREE.Group();arr.position.y=1.18;arr.rotation.x=-0.38;
    const pMat=new THREE.MeshStandardMaterial({color:0x195c8c,roughness:0.22,metalness:0.72});
    const wing=tag(new THREE.Mesh(new THREE.BoxGeometry(2.85,0.08,1.75),pMat));wing.castShadow=true;arr.add(wing);
    const frame=new THREE.Mesh(new THREE.BoxGeometry(2.96,0.06,1.86),ribMat);frame.position.y=-0.02;arr.add(frame);
    [-0.7,0,0.7].forEach(ox=>{const bar=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.1,1.76),ribMat);bar.position.set(ox,0.01,0);arr.add(bar)});
    g.add(arr);solarPanels.push({m:arr,b,mat:pMat});
  }
  else if(b.id==='wind'){
    const fBase=tag(new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.68,0.34,10),deckMat));fBase.position.y=0.17;g.add(fBase);
    const m=tag(new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.26,4.1,12),whiteMat));m.position.y=2.2;m.castShadow=true;g.add(m);
    const nac=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.36,0.72),ribMat);nac.position.set(0,4.28,0);g.add(nac);
    const red=new THREE.Mesh(new THREE.SphereGeometry(0.09,6,6),windRedMat);red.position.set(0,4.58,-0.2);g.add(red);windBeacons.push({m:red,b});
    const hub=new THREE.Group();hub.position.set(0,4.28,0.4);
    for(let i=0;i<3;i++){
      const bl=new THREE.Mesh(new THREE.BoxGeometry(0.14,1.9,0.05),whiteMat);
      bl.position.set(Math.sin(i*2.094)*0.95,Math.cos(i*2.094)*0.95,0);bl.rotation.z=-i*2.094;hub.add(bl);
    }
    hub.add(new THREE.Mesh(new THREE.ConeGeometry(0.16,0.3,8),trimMat)).rotation.x=Math.PI/2;
    hub.userData.uid=b.uid;g.add(hub);spinners.push(hub);
  }
  else if(b.id==='battery'){
    base(1.28,0.26);
    // 3 Industrial power banks with live level-bar indicators!
    [-0.48,0,0.48].forEach(ox=>{
      const cas=tag(new THREE.Mesh(new THREE.BoxGeometry(0.36,1.55,0.68),deckMat));cas.position.set(ox,1.02,0);cas.castShadow=true;g.add(cas);
      const bar=new THREE.Mesh(new THREE.BoxGeometry(0.24,1.2,0.72),batBarMat);bar.position.set(ox,0.92,0);g.add(bar);batBars.push({m:bar,b});
      const cap=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.14,0.72),ribMat);cap.position.set(ox,1.82,0);g.add(cap);
    });
  }
  else if(b.id==='mine'){
    const pad=tag(new THREE.Mesh(new THREE.BoxGeometry(2.3,0.48,2.2),deckMat));pad.position.y=0.24;pad.castShadow=true;g.add(pad);
    const housing=tag(new THREE.Mesh(new THREE.BoxGeometry(1.5,0.72,1.5),steelMat));housing.position.y=0.82;housing.castShadow=true;g.add(housing);
    // Rotating vertical auger drill
    const dr=new THREE.Mesh(new THREE.ConeGeometry(0.38,1.55,6),glowAmber);dr.rotation.x=Math.PI;dr.position.set(-0.2,1.4,0);dr.userData.uid=b.uid;g.add(dr);spinners.push(dr);
    // Inclined ore conveyor belt + ore pile
    const conv=new THREE.Mesh(new THREE.BoxGeometry(1.45,0.14,0.38),trimMat);conv.position.set(1.05,0.62,0);conv.rotation.z=-0.38;g.add(conv);
    const pile=new THREE.Mesh(new THREE.DodecahedronGeometry(0.38,0),_orePileMat);pile.position.set(1.62,0.22,0);pile.scale.set(1.2,0.65,1.1);g.add(pile);
  }
  else if(b.id==='workshop'){
    base(1.78,0.44);dome(1.64);
    // Animated 3D robotic assembly arm inside dome
    const arm=new THREE.Group();arm.position.set(0,0.52,0);
    const seg1=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.75,0.16),trimMat);seg1.position.y=0.36;arm.add(seg1);
    const seg2=new THREE.Mesh(new THREE.BoxGeometry(0.72,0.14,0.14),ribMat);seg2.position.set(0.3,0.72,0);arm.add(seg2);
    const weld=new THREE.Mesh(new THREE.SphereGeometry(0.1,6,6),glowAmber);weld.position.set(0.68,0.72,0);arm.add(weld);
    g.add(arm);wsArms.push({m:arm,b,t:0});
    // Finished parts crates
    [[-0.55,0.45],[0.45,-0.5]].forEach(([cx,cz])=>{const cr=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.28,0.4),glowAmber);cr.position.set(cx,0.64,cz);g.add(cr)});
  }
  else if(b.id==='lab'){
    base(1.78,0.46);dome(1.62,_labGlassMat);
    // Floating rotating holographic data cube inside
    const cube=new THREE.Mesh(new THREE.OctahedronGeometry(0.36,0),glowCyan);cube.position.y=1.08;g.add(cube);labCubes.push({m:cube,b});
    // Rotating top satellite radar dish + faint skyward data beam
    const rd=new THREE.Group();rd.position.set(0,2.24,0);
    const mast=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,0.45,8),steelMat);rd.add(mast);
    const dish=new THREE.Mesh(new THREE.ConeGeometry(0.48,0.22,12),ribMat);dish.position.set(0.12,0.28,0);dish.rotation.z=-0.95;rd.add(dish);
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.14,3.2,8,1,true),new THREE.MeshBasicMaterial({color:0x60e4ff,transparent:true,opacity:0.16,side:THREE.DoubleSide,depthWrite:false}));
    beam.position.set(0.12,1.9,0);rd.add(beam);
    g.add(rd);radars.push({m:rd,b});
  }
  else if(b.id==='storage'){
    base(1.88,0.42);dome(1.72);
    // Color-coded live cargo crate stacks (orange=metal, cyan=parts)
    [[-0.58,-0.34,0xe0844e],[0.52,-0.28,0x48c2e8],[0,0.44,0xe0844e],[-0.46,0.42,0xf0c05a],[0.44,0.40,0x48c2e8],[0,-0.46,0x94a3b8]].forEach(([cx,cz,col])=>{
      const cr=new THREE.Mesh(new THREE.BoxGeometry(0.56,0.48,0.56),new THREE.MeshStandardMaterial({color:col,roughness:0.45,metalness:0.25}));
      cr.position.set(cx,0.72,cz);cr.castShadow=true;cr.userData.uid=b.uid;g.add(cr);storageCrates.push(cr);
    });
  }
  else if(b.id==='defense'){
    base(1.38,0.42);
    const tur=new THREE.Group();tur.position.y=0.52;
    const d=new THREE.Mesh(new THREE.SphereGeometry(0.82,14,10,0,6.283,0,1.571),steelMat);tur.add(d);
    [-0.16,0.16].forEach(oz=>{
      const br=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.09,1.65,8),glowCyan);
      br.position.set(0.38,0.76,oz);br.rotation.z=-0.72;tur.add(br);
    });
    const scan=new THREE.Mesh(new THREE.ConeGeometry(0.65,4.2,10,1,true),new THREE.MeshBasicMaterial({color:0x60e8ff,transparent:true,opacity:0.09,side:THREE.DoubleSide,depthWrite:false}));
    scan.position.set(2.1,2.0,0);scan.rotation.z=-0.72;tur.add(scan);
    g.add(tur);turrets.push({m:tur,b,recoil:0});
  }
  else if(b.id==='med'){
    base(1.75,0.46);dome(1.6,_medGlassMat);
    const crMat=new THREE.MeshBasicMaterial({color:0x5ef09a});
    const c1=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.08,0.28),crMat);c1.position.y=2.12;g.add(c1);
    const c2=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.08,0.95),crMat);c2.position.y=2.12;g.add(c2);
    [-0.45,0.45].forEach(ox=>{const bd=new THREE.Mesh(new THREE.BoxGeometry(0.45,0.24,0.8),whiteMat);bd.position.set(ox,0.6,0);g.add(bd)});
  }
  else if(b.id==='pad'){
    const pd=tag(new THREE.Mesh(new THREE.CylinderGeometry(2.75,2.98,0.24,8),deckMat));pd.position.y=0.12;pd.receiveShadow=true;g.add(pd);
    const rg=new THREE.Mesh(new THREE.RingGeometry(1.9,2.14,24),ledAmberMat);rg.rotation.x=-Math.PI/2;rg.position.y=0.25;g.add(rg);
    // Crisp painted 3D 'H' landing mark
    const hL=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.04,1.35),ribMat);hL.position.set(-0.48,0.25,0);g.add(hL);
    const hR=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.04,1.35),ribMat);hR.position.set(0.48,0.25,0);g.add(hR);
    const hM=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.04,0.24),ribMat);hM.position.set(0,0.25,0);g.add(hM);
    // 8 sequential chasing landing beacon lights
    for(let i=0;i<8;i++){
      const a=(i/8)*Math.PI*2;
      const lt=new THREE.Mesh(new THREE.SphereGeometry(0.11,6,6),new THREE.MeshBasicMaterial({color:0xffc260}));
      lt.position.set(Math.cos(a)*2.48,0.3,Math.sin(a)*2.48);g.add(lt);padLights.push({m:lt,b,i});
    }
    // Side mini fuel/service tower
    const ft=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.22,1.65,8),trimMat);ft.position.set(2.5,0.9,0);g.add(ft);
  }
  // System 10: Night Interior Light Spill ground glow pool (blooms softly at night!)
  if(SPILL_COLS[b.id]){
    const sm=new THREE.MeshBasicMaterial({map:_spillTex,color:SPILL_COLS[b.id],transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
    const sp=new THREE.Mesh(_spillGeo,sm);sp.rotation.x=-Math.PI/2;sp.position.y=0.032;g.add(sp);
    lightSpills.push({m:sp,mat:sm,b});
  }
  // Live base efficiency ring (Green=healthy, Amber=worn/dusty, Red=off/damaged/shed)
  const eMat=new THREE.MeshBasicMaterial({color:0x5ef09a,transparent:true,opacity:0.55,side:THREE.DoubleSide});
  // Soft grounded contact shadow disc (makes every structure sit firmly on soil!)
  const csR=(b.id==='hab'||b.id==='farm')?2.38:b.id==='pad'?3.15:b.id==='solar'?1.78:1.95;
  const cSh=new THREE.Mesh(new THREE.CircleGeometry(csR,20),contactShadowMat);cSh.rotation.x=-Math.PI/2;cSh.position.y=0.025;g.add(cSh);
  // Subtle rooftop aviation beacon on dome family
  if(!DEF_MAP[b.id].solo&&b.id!=='lab'){const db=new THREE.Mesh(new THREE.SphereGeometry(0.065,6,6),_redBeaconMat);db.position.set(0,b.id==='hab'?2.48:b.id==='farm'?2.56:2.22,0);g.add(db);domeBeacons.push({m:db,ph:b.x*0.7+b.z*1.3});}
  // Warning band on Wind Turbine mast
  if(b.id==='wind'){const wb=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.20,0.26,10),_orangeBandMat);wb.position.y=1.15;g.add(wb);}
  // Excavated pit ring under Mine
  if(b.id==='mine'){const pit=new THREE.Mesh(new THREE.CircleGeometry(1.7,14),_pitMat);pit.rotation.x=-Math.PI/2;pit.position.y=0.04;g.add(pit);}
  // Full-stock warning LED on Storage + 2 mini blue screens inside Lab
  if(b.id==='storage'){const sl=new THREE.Mesh(new THREE.SphereGeometry(0.11,6,6),new THREE.MeshBasicMaterial({color:0x5ef09a}));sl.position.set(0,1.98,1.3);g.add(sl);storageLeds.push(sl);}
  if(b.id==='lab'){[-0.65,0.65].forEach(ox=>{const scM=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.24,0.06),glowCyan);scM.position.set(ox,0.85,0.7);scM.rotation.y=ox>0?-0.4:0.4;g.add(scM);});}
  // Windsock flapping on Landing Pad edge
  if(b.id==='pad'){const wp=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.04,1.5,6),steelMat);wp.position.set(-2.5,0.75,-1.8);g.add(wp);const ws=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.75,8),new THREE.MeshBasicMaterial({color:0xff7a33}));ws.rotation.z=-Math.PI/2;ws.position.set(-2.1,1.45,-1.8);g.add(ws);windSocks.push(ws);}
  // Slim copper +/- busbar on Battery bank
  if(b.id==='battery'){const bus=new THREE.Mesh(new THREE.BoxGeometry(1.32,0.07,0.1),_copperMat);bus.position.set(0,1.9,0);g.add(bus);}
  const eRing=new THREE.Mesh(new THREE.RingGeometry(1.72,1.88,24),eMat);
  eRing.rotation.x=-Math.PI/2;eRing.position.y=0.055;g.add(eRing);effRings.push({m:eRing,mat:eMat,b});
  if(b.id==='mine')mineBodies.push({m:g,b});
  if(b.id==='lab'){const bl=new THREE.Mesh(new THREE.SphereGeometry(0.09,6,6),windRedMat);bl.position.set(0,2.78,0);g.add(bl);labBlinks.push({m:bl,b});}
  initBuildingSlots(b);
  // Miniature interior working/sleeping crew silhouette visible on close-up zoom!
  if(['hab','farm','lab','workshop','med'].includes(b.id)){
    const ic=new THREE.Group();
    const ib=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.14,0.34,6),new THREE.MeshStandardMaterial({color:b.id==='farm'?0x4ec474:b.id==='lab'?0x48a8e8:b.id==='med'?0xe8fff2:0xeb8c42}));
    ib.position.y=0.68;ic.add(ib);
    const ih=new THREE.Mesh(new THREE.SphereGeometry(0.1,6,6),whiteMat);ih.position.y=0.92;ic.add(ih);
    ic.position.set(0.35,0,0.3);g.add(ic);interiorCrew.push({m:ic,b,ph:b.x*0.9+b.z*1.1});
  }
  // 3-stage rising bounce build animation for newly constructed buildings!
  if(S.started){g.scale.set(sc*0.18,sc*0.18,sc*0.18);buildAnims.push({g,target:sc,t:0,b});spawn3DSparks(b.x,0.6,b.z,0xe8c8a0,10);}
  scene.add(g);meshes.set(b.uid,g);
}

function rebuildCorridors3D(){
  _disposeGroupGeos(corrGroup);
  for(const [ua,ub] of S.edges){
    const a=S.buildings.find(x=>x.uid===ua),b=S.buildings.find(x=>x.uid===ub);
    if(!a||!b)continue;
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const c=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,len,10),a.damaged||b.damaged||a.conn===false||b.conn===false?new THREE.MeshStandardMaterial({color:0xef6b62}):whiteMat);
    c.rotation.z=Math.PI/2;c.rotation.y=-Math.atan2(dz,dx);
    c.position.set((a.x+b.x)/2,0.46,(a.z+b.z)/2);c.castShadow=true;corrGroup.add(c);
    const ang=-Math.atan2(dz,dx);
    [0.24,0.76].forEach(t=>{const j=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.2,10),steelMat);j.rotation.z=Math.PI/2;j.rotation.y=ang;j.position.set(a.x+dx*t,0.46,a.z+dz*t);corrGroup.add(j)});
  }
}

function autoLink(b){
  if(DEF_MAP[b.id].solo)return;
  const all=S.buildings.filter(o=>o!==b&&!DEF_MAP[o.id].solo).map(o=>{
    const dx=Math.abs(o.x-b.x),dz=Math.abs(o.z-b.z),d=Math.hypot(dx,dz);
    const ortho=(dx<0.9||dz<0.9);
    return {o,d,ortho};
  }).filter(c=>c.d<=9.5).sort((a,b)=>(b.ortho-a.ortho)||(a.d-b.d));
  for(const c of all.slice(0,2)){
    if(!S.edges.some(e=>(e[0]===b.uid&&e[1]===c.o.uid)||(e[0]===c.o.uid&&e[1]===b.uid)))S.edges.push([b.uid,c.o.uid]);
  }
  netRebuild();rebuildCorridors3D();
}

function placeRoad(x,z,free=false){
  const bc=buildCost('road');
  if(!free&&S.metal<bc.m){say(`Yol için yetersiz metal (🔩${bc.m})`);return false}
  if(Math.hypot(x,z)>63){say('Dağ yamacına yol yapılamaz!');return false}
  if(S.buildings.some(b=>obsRadius(b)>0&&Math.hypot(b.x-x,b.z-z)<obsRadius(b)+1.15)){say('Binanın yakınına/içine yol yapılamaz!');return false}
  if((S.roads||[]).some(r=>Math.hypot(r.x-x,r.z-z)<2.1)){say('Burada zaten yol var!');return false}
  if(!free)S.metal-=bc.m;
  let rot=0;
  const near=[...(S.roads||[]),...S.buildings].map(o=>({o,d:Math.hypot(o.x-x,o.z-z)})).filter(c=>c.d>0.5&&c.d<=8.5).sort((a,b)=>a.d-b.d)[0];
  if(near){const raw=-Math.atan2(near.o.z-z,near.o.x-x);rot=Math.round(raw/(Math.PI/2))*(Math.PI/2);}
  const rd={uid:S.nid++,x,z,rot};
  if(!S.roads)S.roads=[];
  S.roads.push(rd);rebuildRoads3D();sfx('build');return true;
}
function place(id,x,z,free=false){
  if(id==='road')return placeRoad(x,z,free);
  const bc=buildCost(id);
  if(!free&&(S.metal<bc.m||S.parts<bc.p)){say(`Yetersiz kaynak (🔩${bc.m} ⌘${bc.p})`);return false}
  if(Math.hypot(x,z)>62){say('Dağ yamacına inşa edilemez!');return false}
  if(S.buildings.some(b=>Math.hypot(b.x-x,b.z-z)<3.7))return false;
  if(!free){S.metal-=bc.m;S.parts-=bc.p}
  const nb={uid:S.nid++,id,x,z,tier:Math.min(3,1+cnt(id)),damaged:false,conn:true};
  S.buildings.push(nb);makeMesh(nb);autoLink(nb);rebuildMonorail();
  if(roverState.mode==='go'&&roverState.target)roverState.path=findRoverPath(rover.position.x,rover.position.z,roverState.target.x,roverState.target.z);
  else if(roverState.mode==='return'){const by=roverBay();roverState.path=findRoverPath(rover.position.x,rover.position.z,by.x,by.z);}
  if(id==='hab')S.pop=Math.min(popCap(),S.pop+6);
  sfx('build');return true;
}

function pruneRefs(uid){
  [solarPanels,radars,farmPlants,waterVents,turrets,farmArms,oxyPistons,waterLevels,windBeacons,batBars,wsArms,labCubes,padLights,habWins,effRings,mineBodies,labBlinks,interiorCrew].forEach(arr=>{
    for(let i=arr.length-1;i>=0;i--)if(arr[i].b&&arr[i].b.uid===uid)arr.splice(i,1);
  });
  for(let i=lightSpills.length-1;i>=0;i--)if(lightSpills[i].b&&lightSpills[i].b.uid===uid){lightSpills[i].mat.dispose();lightSpills.splice(i,1);}
  [spinners,storageCrates].forEach(arr=>{
    for(let i=arr.length-1;i>=0;i--)if(arr[i].userData&&arr[i].userData.uid===uid)arr.splice(i,1);
  });
}
function removeB(b){
  pruneRefs(b.uid);
  if(movingB===b){movingB=null;clearPreview();}
  if(linkingB===b)linkingB=null;
  const m=meshes.get(b.uid);if(m){scene.remove(m);meshes.delete(b.uid)}
  S.buildings=S.buildings.filter(x=>x!==b);
  S.edges=S.edges.filter(e=>e[0]!==b.uid&&e[1]!==b.uid);
  netRebuild();rebuildCorridors3D();rebuildMonorail();
  S.pop=Math.min(S.pop,popCap());
  const ref=acnt('workshop')>0?0.5:0.3;S.metal=Math.min(350+cnt('storage')*80,S.metal+Math.round(DEF_MAP[b.id].m*ref));S.parts=Math.min(150+cnt('storage')*40,S.parts+Math.round(DEF_MAP[b.id].p*ref));
  spawn3DSparks(b.x,0.8,b.z,0xb0a090,18);spawn3DSparks(b.x,0.3,b.z,0xd9a882,12);renderDock();sfx('build');say(`${b.customName||DEF_MAP[b.id].name} yıkıldı (geri dönüşüm)`);
}

function applyPlanet(pk){
  S.planet=pk;const p=PLANETS[pk]||PLANETS.desert;
  scene.background=new THREE.Color(p.sky);scene.fog=new THREE.FogExp2(p.fog,0.0038);
  groundMat.color.setHex(p.g);mesaMat.color.setHex(p.mesa);sun.color.setHex(p.sunCol);
  wMat.color.setHex(pk==='frozen'?0xf0f8ff:pk==='storm'?0xd49eff:pk==='moon'?0x9aa4b0:0xe8b890);
  sunDisc.material.color.setHex(p.sunCol);
  const pal=P_PAL[pk]||P_PAL.desert;whiteMat.color.setHex(pal.dome);hemi.color.setHex(pal.hSky);hemi.groundColor.setHex(pal.hGnd);
  auroraGroup.visible=(pk==='frozen'||pk==='storm');
  if(typeof roadMat!=='undefined'){roadMat.color.setHex(p.rdCol);ledCyanMat.color.setHex(p.rdLed);}
  if(typeof starMat!=='undefined')starMat.opacity=p.starOp;
  updateWindAudio();
}
applyPlanet('desert');

// Active 3D Rover with wheels, headlight, cargo & Relic/Wreckage missions
const rover=new THREE.Group();
const rb=new THREE.Mesh(new THREE.BoxGeometry(0.98,0.4,1.36),whiteMat);rb.position.y=0.36;rb.castShadow=true;rover.add(rb);
const rHead=new THREE.Mesh(new THREE.SphereGeometry(0.16,8,8),glowAmber);rHead.position.set(0,0.72,0.42);rover.add(rHead);
const rCargo=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.34,0.55),glowCyan);rCargo.position.set(0,0.7,-0.25);rCargo.visible=false;rover.add(rCargo);
const rWheels=[];
[[-0.56,0.19,0.44],[0.56,0.19,0.44],[-0.56,0.19,-0.44],[0.56,0.19,-0.44]].forEach(([wx,wy,wz])=>{
  const w=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.16,10),steelMat);
  w.rotation.z=Math.PI/2;w.position.set(wx,wy,wz);rover.add(w);rWheels.push(w);
});
const rBeam=new THREE.Mesh(new THREE.ConeGeometry(1.1,3.4,10,1,true),new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:0.14,side:THREE.DoubleSide,depthWrite:false}));
rBeam.rotation.x=-Math.PI/2;rBeam.position.set(0,0.35,2.2);rover.add(rBeam);
scene.add(rover);
const roverState={mode:'idle',target:null,path:[],side:1,autoCd:3.0};
const NAV_STEP=2.5,NAV_HALF=30,NAV_N=61;
const toCell=v=>clamp(Math.round(v/NAV_STEP)+NAV_HALF,0,NAV_N-1);
const toWorld=c=>(c-NAV_HALF)*NAV_STEP;
function navBlocked(cx,cz){
  const wx=toWorld(cx),wz=toWorld(cz);
  return S.buildings.some(b=>{const r=obsRadius(b);return r>0&&Math.hypot(wx-b.x,wz-b.z)<r+0.88;});
}
function findNearestFree(cx,cz){
  if(!navBlocked(cx,cz))return [cx,cz];
  for(let rad=1;rad<12;rad++){
    for(let dx=-rad;dx<=rad;dx++)for(let dz=-rad;dz<=rad;dz++){
      if(Math.abs(dx)!==rad&&Math.abs(dz)!==rad)continue;
      const nx=cx+dx,nz=cz+dz;
      if(nx>=0&&nx<NAV_N&&nz>=0&&nz<NAV_N&&!navBlocked(nx,nz))return [nx,nz];
    }
  }
  return [cx,cz];
}
function findRoverPath(sx,sz,gx,gz){
  let [scx,scz]=findNearestFree(toCell(sx),toCell(sz));
  let [gcx,gcz]=findNearestFree(toCell(gx),toCell(gz));
  const key=(x,z)=>z*NAV_N+x;
  const open=[[scx,scz,0]],gScore=new Float32Array(NAV_N*NAV_N).fill(1e9),came=new Int16Array(NAV_N*NAV_N).fill(-1),closed=new Uint8Array(NAV_N*NAV_N);
  gScore[key(scx,scz)]=0;
  const dirs=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
  let it=0;
  while(open.length&&it++<2400){
    let bi=0;for(let i=1;i<open.length;i++)if(open[i][2]<open[bi][2])bi=i;
    const [cx,cz]=open.splice(bi,1)[0];
    const ck=key(cx,cz);if(closed[ck])continue;closed[ck]=1;
    if(cx===gcx&&cz===gcz){
      const out=[];let cur=ck;
      while(cur!==-1&&cur!==key(scx,scz)){
        const ox=cur%NAV_N,oz=(cur/NAV_N)|0;
        out.push({x:toWorld(ox),z:toWorld(oz)});
        cur=came[cur];
      }
      out.reverse();
      return out.length?out:[{x:gx,z:gz}];
    }
    for(const [dx,dz,dc] of dirs){
      const nx=cx+dx,nz=cz+dz;
      if(nx<0||nx>=NAV_N||nz<0||nz>=NAV_N)continue;
      const nk=key(nx,nz);if(closed[nk]||navBlocked(nx,nz))continue;
      const wx=toWorld(nx),wz=toWorld(nz);
      const stepCost=dc*(onRoad(wx,wz)?0.45:2.0);
      const ng=gScore[ck]+stepCost;
      if(ng<gScore[nk]){
        gScore[nk]=ng;came[nk]=ck;
        open.push([nx,nz,ng+Math.hypot(gcx-nx,gcz-nz)*1.6]);
      }
    }
  }
  return [{x:gx,z:gz}];
}
function roverBay(){
  const bb=baseClusterBounds();
  const bx=bb.cx,bz=bb.cz+bb.r+3.8;
  const [cx,cz]=findNearestFree(toCell(bx),toCell(bz));
  return {x:toWorld(cx),z:toWorld(cz)};
}

function spawnRelics(n=8){
  while(relics.length){fxGroup.remove(relics.pop().m)}
  for(let i=0;i<n;i++){
    const a=(i/n)*Math.PI*2+(Math.random()-0.5)*0.35;
    const minR=Math.max(20,baseClusterBounds().r+4.5),r=minR+Math.random()*10,x=Math.cos(a)*r,z=Math.sin(a)*r;
    const kind=i%2===0?'wreck':'artifact';
    const g=new THREE.Group();
    if(kind==='wreck'){
      const hull=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.6,0.9),steelMat);hull.position.y=0.3;hull.rotation.z=0.25;hull.castShadow=true;g.add(hull);
      const bcn=new THREE.Mesh(new THREE.SphereGeometry(0.18,8,8),glowAmber);bcn.position.set(0,0.95,0);g.add(bcn);
    }else{
      const cry=new THREE.Mesh(new THREE.OctahedronGeometry(0.55,0),glowCyan);cry.position.y=0.75;cry.castShadow=true;g.add(cry);
    }
    g.position.set(x,0,z);fxGroup.add(g);
    relics.push({m:g,kind,x,z,collected:false});
  }
}
function dispatchRover(){
  if(roverState.mode!=='idle'){say('🚐 Rover zaten görevde!');return}
  const avail=relics.filter(r=>!r.collected);
  if(!avail.length){spawnRelics(6);say('🛰️ Yeni enkaz/eser sinyalleri tespit edildi!');}
  const list=relics.filter(r=>!r.collected);
  if(!list.length)return;
  list.sort((a,b)=>Math.hypot(a.x-rover.position.x,a.z-rover.position.z)-Math.hypot(b.x-rover.position.x,b.z-rover.position.z));
  roverState.target=list[0];roverState.mode='go';roverState.path=findRoverPath(rover.position.x,rover.position.z,list[0].x,list[0].z);
  say(list[0].kind==='artifact'?'🚐 Rover antik esere gidiyor!':'🚐 Rover uydu enkazına gidiyor!');
  sfx('build');
}
const rCols=[0xeb9138,0x4ec474,0x3ea6e0,0xf25c54];

function syncBots3D(){
  while(bots3D.length<Math.min(12,S.bots||0)){
    const g=new THREE.Group();
    const ch=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.28,0.72),whiteMat);ch.position.y=0.2;ch.castShadow=true;g.add(ch);
    const cr=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.28,0.38),glowAmber);cr.position.y=0.48;g.add(cr);
    g.position.set(-2.5+(Math.random()-.5)*3,0,5.2+(Math.random()-.5)*2);fxGroup.add(g);
    const bName=`Bob-${String(bots3D.length+1).padStart(2,'0')}`;if(!S.botNames)S.botNames=[];if(!S.botNames.includes(bName))S.botNames.push(bName);
    bots3D.push({g,cr,name:bName,carrying:true,tx:0,tz:0,side:bots3D.length%2===0?1:-1,stkT:0,lx:0,lz:0});
  }
}

function syncColonists(){
  const want=Math.min(20,Math.max(4,S.pop));
  while(colonists.length<want){
    const m=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.18,0.44,8),new THREE.MeshStandardMaterial({color:rCols[colonists.length%4]}));body.position.y=0.22;body.castShadow=true;m.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(0.13,8,8),whiteMat);head.position.y=0.52;m.add(head);
    m.position.set((Math.random()-.5)*6,0.3,(Math.random()-.5)*6);m.castShadow=true;colGroup.add(m);
    colonists.push({m,tx:0,tz:0,side:colonists.length%2===0?1:-1,stkT:0,lx:0,lz:0});
  }
}


function spawn3DMeteor(){
  if(meteors.length>=12)return;
  const tx=(Math.random()-.5)*24,tz=(Math.random()-.5)*24;
  const m=new THREE.Mesh(_sharedMeteorGeo,new THREE.MeshBasicMaterial({color:0xff9842}));
  m.position.set(tx+10,22,tz-8);fxGroup.add(m);
  meteors.push({m,tx,tz,prog:0});
}
function spawn3DSparks(x,y,z,col=0xffc864,n=10){
  if(sparks.length>=60)return;
  const cntN=Math.min(n,60-sparks.length);
  for(let i=0;i<cntN;i++){
    const sp=new THREE.Mesh(_sharedSparkGeo,new THREE.MeshBasicMaterial({color:col}));
    sp.position.set(x,y,z);fxGroup.add(sp);
    sparks.push({m:sp,vx:(Math.random()-.5)*8,vy:Math.random()*5+1,vz:(Math.random()-.5)*8,life:1.1});
  }
}

function spawnShuttle(){
  const pad=S.buildings.find(b=>b.id==='pad')||{x:0,z:0};
  const g=new THREE.Group();
  const h=new THREE.Mesh(new THREE.CylinderGeometry(0.55,1.0,2.5,12),whiteMat);h.position.y=1.35;g.add(h);
  const n=new THREE.Mesh(new THREE.ConeGeometry(0.45,0.8,12),glowAmber);n.position.y=2.6;g.add(n);
  const flame=new THREE.Mesh(new THREE.ConeGeometry(0.52,2.2,10),new THREE.MeshBasicMaterial({color:0xffb84a,transparent:true,opacity:0.88}));flame.rotation.x=Math.PI;flame.position.y=-0.9;g.add(flame);
  g.position.set(pad.x,22,pad.z);fxGroup.add(g);
  shuttles.push({g,flame,ph:'land',t:0});
}

function initBase(){
  meshes.forEach(m=>scene.remove(m));meshes.clear();
  [solarPanels,radars,farmPlants,waterVents,turrets,spinners,storageCrates,farmArms,oxyPistons,waterLevels,windBeacons,batBars,wsArms,labCubes,padLights,habWins,effRings,mineBodies,labBlinks,buildAnims,domeBeacons,storageLeds,windSocks,interiorCrew,domeShells].forEach(arr=>arr.length=0);lightSpills.forEach(ls=>ls.mat.dispose());lightSpills.length=0;
  while(bots3D.length){fxGroup.remove(bots3D.pop().g)}
  while(steamPuffs.length){fxGroup.remove(steamPuffs.pop().m)}
  while(dustPuffs.length){fxGroup.remove(dustPuffs.pop().m)}
  while(corrGroup.children.length)corrGroup.remove(corrGroup.children[0]);
  spawnRelics(14);roverState.mode='idle';roverState.target=null;roverState.stkT=0;roverState.side=1;const rb0=roverBay();rover.position.set(rb0.x,0,rb0.z);rover.lookAt(rb0.x,0,rb0.z+6);rCargo.visible=false;
  S.buildings=[];S.edges=[];S.roads=[];S.bots=0;S.nid=1;const _pl=PLANETS[S.planet]||PLANETS.desert;S.metal=_pl.startM||150;S.parts=45;S.power=120;S.oxy=110;S.water=_pl.startW||110;S.food=130;S.sol=1;S.hour=8;S.pop=6;S.done=[];S.storm=0;S.stormType='';S.morale=92;S.terra=0;S.mil=[];S.log=['Koloni kuruldu.'];S.hist=[];S.meteorsHit=0;S.relicsDone=0;S.pwrMode='life';S.meds=12;S.workQ=0;S.botBuild=false;S.botProg=0;S.windDir=0;S.drones=0;S.alarmCnt=0;S.tradition=false;S.norm='Dengeli';S.mega={elevator:false,station:false,monument:false,atmo:false};elevatorMesh.visible=false;while(drones3D.length){fxGroup.remove(drones3D.pop().g)}initCrew();initRegMap();S.orbMods={solar:1,hab:0,lab:0,fuel:0};S.notifs=['Koloni kuruldu.'];rebuildMonorail();
  // For All Mankind / Jamestown orthogonal modular sector layout:
  // West = Power Farm | Center = Main Boulevard + Pad | East = Pressurized Hab Cross-Grid
  place('pad',0,5.2,true);
  place('hab',5.2,0,true);
  place('farm',5.2,-5.2,true);
  place('oxy',10.4,0,true);
  place('solar',-5.2,0,true);
  place('solar',-10.4,0,true);
  place('wind',-5.2,-5.2,true);
  rebuildRoads3D();
  // Clean straight main boulevard running straight from Landing Pad to Habitat Airlock
  [[-2.6,5.2,0],[-5.2,5.2,0],[-7.8,5.2,0],[0,8.2,Math.PI/2],[0,11.0,Math.PI/2],[2.6,5.2,0]].forEach(([rx,rz,rt])=>{
    const rd={uid:S.nid++,x:rx,z:rz,rot:rt};S.roads.push(rd);
  });
  rebuildRoads3D();
  syncColonists();renderDock();updateHUD();
}

// --- Spam-proof Smart Autonomous AI ---
function aiTick(){
  if(!S.auto||S.paused||!S.started)return;
  if(S.aiPwrCd>0)S.aiPwrCd--;

  // === 1. ALWAYS RUN CONTINUOUS COLONY MANAGEMENT (never blocked by building!) ===
  // Maintenance: solar dust, worn buildings, dirty roads, repairs
  const dusty=S.buildings.find(b=>b.id==='solar'&&(b.dust||0)>0.32);
  if(dusty){dusty.dust=0;spawn3DSparks(dusty.x,1.2,dusty.z,0x60e8ff,6);}
  const worn=S.buildings.find(b=>(b.wear||0)>0.38);
  if(worn){worn.wear=0;worn.dust=0;}
  if((S.roadDust||0)>0.42){S.roadDust=0;}
  const dmg=S.buildings.find(b=>b.damaged);
  if(dmg&&S.metal>=6&&S.parts>=2){S.metal-=6;S.parts-=2;dmg.damaged=false;rebuildCorridors3D();notify(`AI onardı: ${DEF_MAP[dmg.id].name}`);}

  // Crew roles auto-balancing
  const rl=S.roles||{worker:2,bio:1,eng:1,doc:1,guard:1};
  const rSum=Object.values(rl).reduce((a,b)=>a+b,0);
  if(rSum<S.pop){const ks=['bio','eng','doc','guard','worker'];rl[ks[rSum%ks.length]]=(rl[ks[rSum%ks.length]]||0)+1;}

  // Workshop parts auto-queue & medicine restock & excess metal trading
  if(S.parts<22&&S.metal>=36&&acnt('workshop')>0&&(S.workQ||0)<2){S.metal-=12;S.workQ=(S.workQ||0)+3;}
  if((S.meds||0)<4&&S.credits>=25){S.credits-=25;S.meds=(S.meds||0)+6;notify('AI tüccardan +6 ilaç aldı');}
  if(S.metal>(350+cnt('storage')*80)*0.88){S.metal-=20;S.credits+=35;notify('AI fazla metali sattı (+35◈)');}

  // Auto-deliver Earth contracts on safe surplus
  const ct=(S.contracts||[]).find(c=>!c.done&&(S[c.res]||0)>=c.amt+55);
  if(ct){S[ct.res]-=ct.amt;S.credits+=ct.rwC;S.parts+=ct.rwP;ct.done=true;spawnShuttle();sfx('shuttle');notify(`AI sözleşme teslim etti: ${ct.t}`);}
  if((S.contracts||[]).every(c=>c.done)){
    const nid=Date.now();
    S.contracts=[
      {id:'c'+nid+'a',t:'Metal Sevkiyatı',res:'metal',amt:45,rwC:110,rwP:12,done:false},
      {id:'c'+nid+'b',t:'Parça İhracatı',res:'parts',amt:22,rwC:150,rwP:0,done:false},
      {id:'c'+nid+'c',t:'Su Desteği',res:'water',amt:50,rwC:120,rwP:10,done:false}
    ];
    notify('Dünya’dan yeni sözleşme paketi geldi!');
  }

  // Auto-select & rotate FAM Research (always active, never stalls!)
  const sortedTech=TECHS.slice().sort((a,b)=>(S.tech[a.id]||0)-(S.tech[b.id]||0));
  if(sortedTech.length){
    const best=sortedTech[0];
    // Pause auto-drain only when nearly ready for Space Elevator
    if(!(S.mega&&!S.mega.elevator&&S.rp>=420&&S.metal>=180&&S.parts>=70)){
      S.activeTech=best.id;
    }
  }

  // Auto-build Bots (Bob-XX) & Maintenance Drones
  if(S.metal>=95&&S.parts>=20&&S.bots<12){S.metal-=18;S.parts-=6;S.bots++;syncBots3D();notify(`AI yeni robot üretti: Bob-${String(S.bots).padStart(2,'0')}`);}
  if(S.metal>=90&&S.parts>=18&&(S.drones||0)<10){S.metal-=14;S.parts-=5;S.drones=(S.drones||0)+1;syncDrones3D();notify('AI yeni temizlik İHA’sı havalandırdı');}

  // Auto-explore 5x5 Regional Map sectors & expand 2nd-Layer Orbital Station!
  if(S.regMap&&Math.random()<0.18){
    const un=S.regMap.find(c=>!c.explored);
    if(un){un.explored=true;if(un.type==='ore')S.metal+=30;else if(un.type==='ice')S.water=Math.min(220,S.water+35);else if(un.type==='anom')S.rp+=35;else if(un.type==='wreck'){S.parts+=12;S.metal+=16;}addLog(`AI bölge (${un.x+1},${un.y+1}) keşfetti`);}
  }
  if(S.orbMods&&S.metal>=120&&S.parts>=32&&(S.orbMods.hab||0)<3){S.metal-=36;S.parts-=12;S.orbMods.hab=(S.orbMods.hab||0)+1;station.scale.multiplyScalar(1.04);notify('AI Yörünge Yaşam Modülü fırlattı');}
  // Auto-build Megaprojects when reserves reach milestones!
  if(S.mega){
    if(!S.mega.monument&&S.metal>=95){S.metal-=40;S.mega.monument=true;S.morale=clamp(S.morale+10,0,100);notify('AI Koloni Anıtı dikti!');say('🗿 AI Koloni Anıtı dikti');}
    else if(!S.mega.atmo&&S.metal>=150&&S.parts>=40){S.metal-=90;S.parts-=30;S.mega.atmo=true;S.terra=clamp(S.terra+25,0,100);notify('AI Atmosfer Değiştirici kurdu!');say('🌳 AI Atmosfer Değiştirici kurdu');}
    else if(!S.mega.station&&S.metal>=190&&S.parts>=50){S.metal-=120;S.parts-=40;S.mega.station=true;station.scale.set(1.8,1.8,1.8);notify('AI Yörünge İstasyonu modülü fırlattı!');}
    else if(!S.mega.elevator&&S.metal>=220&&S.parts>=82&&S.rp>=500){S.metal-=200;S.parts-=80;S.rp-=500;S.mega.elevator=true;elevatorMesh.visible=true;notify('AI Uzay Asansörünü tamamladı!');say('🗼 Uzay Asansörü tamamlandı!');}
  }

  // === 2. DYNAMIC SCALING EXPANSION LADDER (no premature hard cap freeze!) ===
  let want=null;
  const nB=S.buildings.length;
  if(S.aiPwrCd===0&&S.power<pCap()*0.42){
    want=cnt('battery')<Math.max(2,Math.ceil(nB/9))?'battery':(S.planet!=='moon'&&cnt('wind')<Math.max(2,Math.ceil(nB/8)))?'wind':'solar';
  }else if(S.oxy<75||acnt('oxy')<Math.max(1,Math.ceil(S.pop/11)))want='oxy';
  else if(S.water<75||acnt('water')<Math.max(1,Math.ceil(S.pop/12)))want='water';
  else if(S.food<75||acnt('farm')<Math.max(1,Math.ceil(S.pop/10)))want='farm';
  else if(cnt('mine')===0)want='mine';
  else if(cnt('workshop')===0)want='workshop';
  else if(cnt('storage')===0)want='storage';
  else if(cnt('lab')===0)want='lab';
  else if(cnt('med')===0)want='med';
  else if(cnt('defense')<(S.planet==='moon'||S.planet==='storm'?3:2))want='defense';
  else if(nB<36&&S.pop>=popCap()-2&&S.oxy>60&&S.water>60&&S.food>60)want='hab';
  else if(cnt('mine')<Math.min(5,Math.ceil(nB/6)))want='mine';
  else if(cnt('workshop')<3&&nB>=10)want='workshop';
  else if(cnt('storage')<3&&nB>=12)want='storage';
  else if(cnt('lab')<4&&nB>=14)want='lab';
  else if(cnt('med')<2&&S.pop>=18)want='med';
  else if(S.metal>=95&&S.parts>=20&&nB<36){
    const cycle=['hab','farm','oxy','water','lab','workshop','storage','solar','battery'];
    want=cycle[nB%cycle.length];
  }
  if(!want)return;

  const bc=buildCost(want);
  if(S.metal<bc.m||S.parts<bc.p)return;

  const freeAt=(sx,sz)=>Math.hypot(sx,sz)<48&&!S.buildings.some(b=>Math.hypot(b.x-sx,b.z-sz)<4.3)&&!(S.roads||[]).some(r=>Math.hypot(r.x-sx,r.z-sz)<2.8);
  let fx=null,fz=null;
  // Adjacent City-Planner Placement: every pressurized dome attaches strictly ±5.2 next to an existing dome!
  if(want==='mine'){
    const ore=deposits.filter(d=>d.kind==='ore'&&d.amt>15).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)).find(d=>freeAt(snap(d.x),snap(d.z)));
    if(ore){fx=snap(ore.x);fz=snap(ore.z);}
  }else if(want==='solar'||want==='wind'||want==='battery'){
    const pwrAnchors=S.buildings.filter(b=>b.id==='solar'||b.id==='wind'||b.id==='battery');
    for(const a of pwrAnchors){
      const dirs=[[0,-5.2],[-5.2,0],[0,5.2],[5.2,0]];
      const hit=dirs.map(([dx,dz])=>[snap(a.x+dx),snap(a.z+dz)]).find(([sx,sz])=>sx<=-4&&freeAt(sx,sz));
      if(hit){fx=hit[0];fz=hit[1];break;}
    }
  }else if(want==='defense'){
    const defSlots=[[-10.4,15.6],[15.6,-10.4],[20.8,10.4],[-15.6,-10.4]];
    const hit=defSlots.find(([sx,sz])=>freeAt(sx,sz));
    if(hit){fx=hit[0];fz=hit[1];}
  }else{
    // Strict orthogonal city-grid growth anchored to existing pressurized domes (NO random desert orphans!)
    const domes=S.buildings.filter(b=>!DEF_MAP[b.id].solo);
    const anchors=domes.length?domes:[{x:5.2,z:0}];
    for(const a of anchors){
      const dirs=[[5.2,0],[0,-5.2],[0,5.2],[-5.2,0]];
      const hit=dirs.map(([dx,dz])=>[snap(a.x+dx),snap(a.z+dz)]).find(([sx,sz])=>freeAt(sx,sz));
      if(hit){fx=hit[0];fz=hit[1];break;}
    }
  }
  if(fx!==null&&place(want,fx,fz)){
    if(want==='solar'||want==='wind'||want==='battery')S.aiPwrCd=8;
    addLog(`AI: ${DEF_MAP[want].name} kurdu`);
    say(`🤖 ${DEF_MAP[want].name} kuruldu ve bağlandı`);
  }
}

// --- UI ---
function renderDock(){
  const d=$('builds');d.innerHTML='';
  DEFS.forEach(b=>{
    const bc=buildCost(b.id),el=document.createElement('button');
    el.className='bcard'+(selected===b.id?' sel':'')+(S.metal<bc.m||S.parts<bc.p?' poor':'');
    el.innerHTML=`<span class="ico">${b.ico}</span><b>${b.name}</b><small>🔩${bc.m} ⌘${bc.p}</small>`;
    el.onclick=()=>{selected=selected===b.id?null:b.id;$('b-cancel').style.display=selected?'':'none';renderDock();if(selected)say(`${b.name} seçildi — zemine dokun`)};
    d.appendChild(el);
  });
}
function updatePreviewLines(x,z,id,ignoreB=null){
  while(previewLineGroup.children.length){const _l=previewLineGroup.children.pop();_disposeLine(_l);}
  if(!id||DEF_MAP[id].solo)return;
  const blocked=S.buildings.some(b=>b!==ignoreB&&Math.hypot(b.x-x,b.z-z)<3.7);
  const cands=S.buildings.filter(o=>o!==ignoreB&&!DEF_MAP[o.id].solo).map(o=>({o,d:Math.hypot(o.x-x,o.z-z)})).filter(c=>c.d<=9.5).sort((a,b)=>a.d-b.d).slice(0,2);
  cands.forEach(c=>{
    const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,0.55,z),new THREE.Vector3(c.o.x,0.55,c.o.z)]);
    const ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:blocked?0xef6b62:0x68f0a4}));
    previewLineGroup.add(ln);
  });
}
function clearPreview(){ghostRing.visible=false;buildGrid.visible=false;while(previewLineGroup.children.length){const _l=previewLineGroup.children.pop();_disposeLine(_l);}}
function updateHUD(){
  $('r-p').textContent=Math.floor(S.power);
  $('r-o').textContent=Math.floor(S.oxy);
  $('r-w').textContent=Math.floor(S.water);
  $('r-f').textContent=Math.floor(S.food);
  $('r-m').textContent=Math.floor(S.metal);
  $('r-s').textContent=`${S.pop}/${popCap()}`;
  const seasons=['İLKBAHAR','YAZ','SONBAHAR','KIŞ'];
  const _pl=PLANETS[S.planet]||PLANETS.desert;
  const _hh=String(Math.floor(S.hour)).padStart(2,'0'),_mm=String(Math.floor((S.hour%1)*60)).padStart(2,'0');
  const _dayFrac=clamp(Math.sin((S.hour/(_pl.solLen||24)-0.25)*Math.PI*2)*0.5+0.5,0,1);
  const _temp=Math.round(_pl.tNight+(_pl.tDay-_pl.tNight)*_dayFrac);
  const _yr=1987+Math.floor((S.sol-1)/60),_dy=((S.sol-1)%60)+1,_dly=S.planet==='moon'?'1.3sn':'40dk';
  $('meta-lbl').textContent=`${_yr}·G${_dy} · ${_hh}:${_mm} · ${_temp}°C · ${_dly}`;
  $('b-pause').textContent=S.paused?'▶':'Ⅱ';
  $('b-spd').textContent=S.speed+'×';
  $('b-auto').classList.toggle('on',S.auto);
  $('b-auto').textContent=S.auto?'🤖 Oto':'🤖 AI';
}
function openInspect(b){
  selB=b;const d=DEF_MAP[b.id];
  defRing.visible=(b.id==='defense');if(b.id==='defense')defRing.position.set(b.x,0.14,b.z);
  $('in-title').textContent=`${d.ico} ${b.customName||d.name}`;
  $('in-status').textContent=b.damaged?'HASARLI':b.off?'KAPALI':b.shed?'ŞEBEKE KESİNTİSİ':b.conn===false?'BAĞLANTISIZ':'AKTİF';
  $('in-off').textContent=b.off?'⏻ Aç':'⏻ Kapat';
  $('in-desc').textContent=d.desc;
  const adj=adjSummary(b),wearPct=Math.round((b.wear||0)*100);
  const meta=[];
  const rate=d.pwr>0?`+${d.pwr}⚡/saat`:b.id==='oxy'?'+1.6 O₂':b.id==='water'?'+1.5💧':b.id==='farm'?'+1.5🥬':b.id==='mine'?'+1.2🔩':b.id==='lab'?'+0.8 RP':'';
  if(rate)meta.push(rate);
  if(wearPct>5)meta.push(`Aşınma/Toz: %${wearPct}`);
  if(adj.notes.length)meta.push(adj.notes.join(' · '));
  if(b.id==='hab'){const occ=Math.min(6,Math.ceil(S.pop/Math.max(1,cnt('hab'))));meta.push(`Yatak: ${occ}/6 (${CREW_NAMES.slice(0,occ).join(', ')})`);if(S.pop>popCap())meta.push('⚠ Kalabalık! Ek yaşam kubbesi gerek');}
  if(b.id==='pad')meta.push(`Sonraki ikmal: ~${Math.max(1,Math.ceil(S.supCd||12))}s`);
  if(b.id==='med')meta.push(`İlaç stoğu: ${S.meds||0}`);
  if(b.id==='workshop'&&S.botBuild)meta.push(`Bot montajı: %${Math.round((S.botProg||0)*100)}`);
  initBuildingSlots(b);
  if(b.slots&&b.slots.length){
    const sSum=b.slots.slice(0,4).map(sl=>sl.type==='bed'?`🛏 ${sl.occupant||'Boş'}${sl.item?'('+sl.item+')':''}`:sl.type==='planter'?`🌱 ${sl.crop} %${Math.round((sl.prog||0)*100)}`:sl.type==='filter'?`◎ Filtre %${Math.round((1-(b.wear||0))*100)}`:sl.type==='shelf'?`📦 ${sl.res}`:sl.type==='bench'?`⚒ ${sl.job}`:sl.type==='station'?`🔬 ${sl.task}`:'').filter(Boolean).join(' · ');
    if(sSum)meta.push(sSum);
  }
  $('in-meta').textContent=meta.join(' | ');
  const ex=$('in-extra');ex.innerHTML='';
  const addBtn=(lbl,fn)=>{const bt=document.createElement('button');bt.textContent=lbl;bt.onclick=()=>{fn();openInspect(b);updateHUD();};ex.appendChild(bt)};
  addBtn('✏ İsim Ver',()=>{$('rn-inp').value=b.customName||'';$('rename-modal').classList.remove('hidden');$('rn-inp').focus();});
  if((b.wear||0)>0.15||((b.dust||0)>0.15))addBtn('🧹 Bakım/Temizle',()=>{b.wear=0;b.dust=0;spawn3DSparks(b.x,1.1,b.z,0x60e8ff,8);say('Bakım tamamlandı (%100 verim)!');sfx('pickup');});
  if(b.id==='farm'){
    ['Marul','Domates','Buğday'].forEach(cp=>addBtn((b.crop||'Domates')===cp?`✅ ${cp}`:cp,()=>{b.crop=cp;say(`Ekim değişti: ${cp}`);}));
  }
  if(b.id==='solar'){
    ['Sabah','Öğle','Akşam'].forEach(ag=>addBtn((b.ang||'Öğle')===ag?`✅ ${ag}`:ag,()=>{b.ang=ag;say(`Panel açısı: ${ag}`);}));
  }
  if(b.id==='wind'){
    if(S.planet==='moon')meta.push('⚠ Bu gezegende rüzgâr yok!');
    addBtn('↻ Rüzgâra Çevir',()=>{b.wAng=S.windDir;say('Türbin rüzgâr yönüne çevrildi (+%15)');});
  }
  if(b.id==='mine'){
    addBtn(b.nightShift?'🌙 2. Vardiya: AÇIK':'🌙 2. Vardiya: KAPALI',()=>{b.nightShift=!b.nightShift;say(b.nightShift?'2. Vardiya açıldı (+%40 metal, -moral)':'2. Vardiya kapandı');});
  }
  if(b.id==='workshop'){
    addBtn('+3 Parça Sipariş',()=>{if(S.metal>=12){S.metal-=12;S.workQ=(S.workQ||0)+3;say('3 parça üretim sırasına alındı');}else say('12 Metal gerek');});
    addBtn('🤖 Bot Montajı (30s)',()=>{if(!S.botBuild&&S.metal>=16&&S.parts>=5){S.metal-=16;S.parts-=5;S.botBuild=true;S.botProg=0;say('Bot montajı başladı (30s)');}else say(S.botBuild?'Zaten üretiliyor':'16M 5P gerek');});
  }
  if(b.id==='defense'){
    addBtn((b.prio||'Oto')==='Oto'?'🎯 Hedef: Oto':'🎯 Hedef: Büyük',()=>{b.prio=(b.prio||'Oto')==='Oto'?'Büyük':'Oto';});
    if(S.defCool>0)meta.push(`Namlu soğuyor: ${S.defCool.toFixed(1)}s`);
  }
  if(b.id==='lab'){
    TECHS.forEach(tc=>addBtn((S.activeTech===tc.id?'🔬 ':'')+tc.n,()=>{S.activeTech=tc.id;say(`Aktif araştırma: ${tc.n}`);}));
  }
  $('in-link').style.display=d.solo?'none':'';
  $('in-clean').style.display=(b.id==='solar'&&(b.dust||0)>0.2)?'':'none';
  $('in-rep').style.display=b.damaged?'':'none';
  $('inspect').style.display='block';
}
function openSub(title,html){$('sub-title').textContent=title;$('sub-body').innerHTML=html;$('sub-modal').classList.remove('hidden')}

// Raycast + Touch Orbit
let dragging=false,moved=false,lx=0,ly=0,pinchD=0;
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
canvas.addEventListener('pointerdown',e=>{dragging=true;moved=false;lx=e.clientX;ly=e.clientY});
canvas.addEventListener('pointermove',e=>{
  if(!dragging){
    const pId=movingB?movingB.id:selected;
    if(pId){
      buildGrid.visible=true;
      ptr.set((e.clientX/innerWidth)*2-1,-(e.clientY/innerHeight)*2+1);
      ray.setFromCamera(ptr,camera);
      const hits=ray.intersectObject(ground);
      if(hits.length){
        const raw=hits[0].point;
        const pt={x:pId==='road'?Math.round(raw.x/2.6)*2.6:snap(raw.x),z:pId==='road'?Math.round(raw.z/2.6)*2.6:snap(raw.z)};
        ghostRing.visible=true;ghostRing.position.set(pt.x,0.12,pt.z);
        const blocked=pId==='road'?(S.buildings.some(b=>obsRadius(b)>0&&Math.hypot(b.x-pt.x,b.z-pt.z)<obsRadius(b)+1.15)||(S.roads||[]).some(r=>Math.hypot(r.x-pt.x,r.z-pt.z)<2.1)):S.buildings.some(b=>b!==movingB&&Math.hypot(b.x-pt.x,b.z-pt.z)<3.7);
        ghostRing.material.color.setHex(blocked?0xef6b62:0x68f0a4);
        updatePreviewLines(pt.x,pt.z,pId,movingB);
      }
    }else clearPreview();
    return;
  }
  const dx=e.clientX-lx,dy=e.clientY-ly;
  if(Math.abs(dx)+Math.abs(dy)>5)moved=true;
  yaw-=dx*0.006;pitch=clamp(pitch+dy*0.005,0.22,1.38);lx=e.clientX;ly=e.clientY;
});
canvas.addEventListener('pointerup',e=>{
  if(!dragging)return;dragging=false;
  if(moved)return;
  ptr.set((e.clientX/innerWidth)*2-1,-(e.clientY/innerHeight)*2+1);
  ray.setFromCamera(ptr,camera);
  if(movingB){
    const hits=ray.intersectObject(ground);
    if(hits.length){
      const pt={x:snap(hits[0].point.x),z:snap(hits[0].point.z)};
      if(Math.hypot(pt.x,pt.z)>62){say('Dağ yamacına taşınamaz!');return}
      if(!S.buildings.some(o=>o!==movingB&&Math.hypot(o.x-pt.x,o.z-pt.z)<3.7)){
        movingB.x=pt.x;movingB.z=pt.z;const mm=meshes.get(movingB.uid);if(mm)mm.position.set(pt.x,0,pt.z);
        netRebuild();rebuildCorridors3D();say('Bina taşındı!');movingB=null;$('b-cancel').style.display='none';clearPreview();
      }else say('Bu alan dolu!');
    }
    return;
  }
  if(selected){
    const hits=ray.intersectObject(ground);
    const px=selected==='road'?Math.round(hits[0].point.x/2.6)*2.6:snap(hits[0].point.x);
    const pz=selected==='road'?Math.round(hits[0].point.z/2.6)*2.6:snap(hits[0].point.z);
    if(hits.length&&place(selected,px,pz)){
      if(selected==='road'){say('🛣 Yol döşendi — devam edebilir veya İptal basabilirsin');renderDock();updateHUD();}
      else{say('İnşa edildi!');selected=null;clearPreview();$('b-cancel').style.display='none';renderDock();updateHUD();}
    }
    return;
  }
  const hitObjs=ray.intersectObjects([...meshes.values()],true);
  if(hitObjs.length){
    const uid=hitObjs[0].object.userData.uid;
    const b=S.buildings.find(x=>x.uid===uid);
    if(b){
      if(linkingB&&linkingB!==b){
        if(DEF_MAP[linkingB.id].solo||DEF_MAP[b.id].solo){say('Bu yapıya koridor bağlanamaz!');}
        else if(S.edges.some(e=>(e[0]===linkingB.uid&&e[1]===b.uid)||(e[0]===b.uid&&e[1]===linkingB.uid))){say('Bu iki bina zaten bağlı!');}
        else{S.edges.push([linkingB.uid,b.uid]);netRebuild();rebuildCorridors3D();say('🔗 Koridor bağlandı!');sfx('build');}
        linkingB=null;$('b-cancel').style.display='none';
      }else openInspect(b);
    }
  }else{$('inspect').style.display='none';selB=null}
});
canvas.addEventListener('wheel',e=>{e.preventDefault();dist=clamp(dist+e.deltaY*0.08,12,165)},{passive:false});
canvas.addEventListener('touchstart',e=>{if(e.touches.length===2){dragging=false;pinchD=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)}},{passive:true});
canvas.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinchD){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);dist=clamp(dist-(d-pinchD)*0.18,12,165);pinchD=d}},{passive:true});

// Event Wiring
document.querySelectorAll('#p-grid button').forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll('#p-grid button').forEach(x=>x.classList.remove('primary'));
  btn.classList.add('primary');applyPlanet(btn.dataset.p);
});
try{if(localStorage.getItem(SAVE_KEY))$('b-load').style.display='block'}catch(e){}
$('b-load').onclick=()=>{
  try{
    const d=JSON.parse(localStorage.getItem(SAVE_KEY));
    if(!d||!Array.isArray(d.buildings))return;
    meshes.forEach(m=>scene.remove(m));meshes.clear();
    [solarPanels,radars,farmPlants,waterVents,turrets,spinners,storageCrates,farmArms,oxyPistons,waterLevels,windBeacons,batBars,wsArms,labCubes,padLights,habWins].forEach(arr=>arr.length=0);
    while(bots3D.length){fxGroup.remove(bots3D.pop().g)}
    S={...S,...d,started:true};applyPlanet(S.planet||'desert');
    S.roads=d.roads||[];S.buildings.forEach(makeMesh);netRebuild();rebuildCorridors3D();rebuildRoads3D();rebuildMonorail();syncColonists();syncBots3D();
    $('start-modal').classList.add('hidden');renderDock();updateHUD();say('Kayıt yüklendi!');
  }catch(e){say('Kayıt açılamadı')}
};
const AGENCY_SUITS={nasa:0xeb7a2e,roscosmos:0xd8eafc,helios:0x2c3038,indep:0x4ec474};
$('b-start').onclick=()=>{S.agency=$('agency-sel').value||'nasa';S.mode=$('mode-sel').value||'normal';S.started=true;$('start-modal').classList.add('hidden');initBase();if(S.agency==='helios')S.credits+=120;if(S.agency==='indep')S.morale=100;const sc=AGENCY_SUITS[S.agency]||0xeb7a2e;rCols[0]=sc;rCols[1]=sc;colonists.forEach((c,i)=>{if(c.m.children[0])c.m.children[0].material.color.setHex(i%2===0?sc:rCols[i%4]);});if(S.mode==='rescue'){S.metal=240;S.parts=80;S.pop=12;syncColonists();say('🆘 Kurtarma üssü devralındı!');}else if(S.mode==='ironman')say('💀 Ironman modu aktif (tek kayıt)');else if(S.mode==='weekly')say('🏁 Haftalık Meydan Okuma başladı!');sfx('build');updateWindAudio()};
$('b-pause').onclick=()=>{S.paused=!S.paused;updateHUD()};
$('b-spd').onclick=()=>{S.speed=S.speed===1?2:S.speed===2?4:S.speed===4?8:1;updateHUD()};
$('b-auto').onclick=()=>{S.auto=!S.auto;say(S.auto?'Otopilot AI: AÇIK':'Otopilot AI: KAPALI');updateHUD()};
$('b-cancel').onclick=()=>{selected=null;movingB=null;linkingB=null;clearPreview();$('b-cancel').style.display='none';renderDock()};
$('b-fs').onclick=()=>document.body.classList.toggle('hud-off');
$('b-bell').onclick=()=>openSub('Bildirim Merkezi',(S.notifs||[]).map(n=>`<div class="mrow"><small style="color:#d8e6f2">${n}</small></div>`).join('')||'<p>Henüz bildirim yok.</p>');
$('b-mute').onclick=()=>{muted=!muted;$('b-mute').textContent=muted?'🔇':'🔊';updateWindAudio()};
$('b-gfx').onclick=()=>{
  highGfx=!highGfx;
  $('b-gfx').textContent=highGfx?'HD':'SD';
  renderer.shadowMap.enabled=highGfx;
  renderer.setPixelRatio(highGfx?Math.min(window.devicePixelRatio||1,2):1);
  weatherPts.visible=highGfx;
  say(highGfx?'Grafik: Yüksek (Gölgeler açık)':'Grafik: Düşük (Pil tasarrufu)');
};
$('b-rover').onclick=()=>dispatchRover();
$('b-cam').onclick=()=>{camMode=(camMode+1)%3;$('b-cam').textContent=camMode===0?'🎥 Genel':camMode===1?'🎥 Rover':'🎥 Tur';say(camMode===0?'Kamera: Genel':camMode===1?'Kamera: Rover Takip':'Kamera: Sinematik Tur');};
$('m-rover').onclick=()=>{$('menu-modal').classList.add('hidden');dispatchRover()};
$('b-menu').onclick=()=>$('menu-modal').classList.remove('hidden');
$('menu-x').onclick=()=>$('menu-modal').classList.add('hidden');
$('sub-x').onclick=()=>$('sub-modal').classList.add('hidden');
$('rn-x').onclick=()=>$('rename-modal').classList.add('hidden');
$('rn-ok').onclick=()=>{if(selB){selB.customName=$('rn-inp').value.trim();$('rename-modal').classList.add('hidden');openInspect(selB);say('İsim kaydedildi!');}};
$('in-x').onclick=()=>{$('inspect').style.display='none';defRing.visible=false;selB=null};
$('in-move').onclick=()=>{if(!selB)return;movingB=selB;selected=null;$('b-cancel').style.display='';$('inspect').style.display='none';say('Yeni boş noktaya dokun')};
$('in-off').onclick=()=>{if(!selB)return;selB.off=!selB.off;$('inspect').style.display='none';say(selB.off?'Bina durduruldu':'Bina açıldı')};
$('in-link').onclick=()=>{if(!selB)return;linkingB=selB;selected=null;$('b-cancel').style.display='';$('inspect').style.display='none';say('Bağlanacak ikinci binaya dokun')};
$('in-clean').onclick=()=>{if(selB&&selB.id==='solar'){selB.dust=0;spawn3DSparks(selB.x,1.2,selB.z,0x60e8ff,10);$('inspect').style.display='none';say('🧹 Güneş paneli temizlendi (%100 verim)!');sfx('pickup')}};
$('in-rep').onclick=()=>{if(selB&&S.metal>=6&&S.parts>=2){S.metal-=6;S.parts-=2;selB.damaged=false;rebuildCorridors3D();$('inspect').style.display='none';say('Onarıldı!')}};
$('in-del').onclick=()=>{if(selB){removeB(selB);$('inspect').style.display='none';selB=null;updateHUD()}};
$('m-cam').onclick=()=>{yaw=0.72;pitch=0.62;dist=28;$('menu-modal').classList.add('hidden')};
$('m-sup').onclick=()=>{spawnShuttle();sfx('shuttle');S.metal+=30;S.parts+=10;say('🚀 İkmal mekiği pistte!');$('menu-modal').classList.add('hidden');updateHUD()};
$('m-save').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  openSub('3 Kayıt Yuvası',[1,2,3].map(sl=>{
    let info='Boş yuva';try{const raw=localStorage.getItem(SAVE_KEY+'_'+sl);if(raw){const d=JSON.parse(raw);info=`SOL ${d.sol} · ${PLANETS[d.planet]?.name||d.planet} · ${d.pop} kişi`;}}catch(e){}
    return `<div class="mrow"><div><b>Yuva ${sl}</b><small>${info}</small></div><div style="display:flex;gap:4px"><button data-sv="${sl}">Kaydet</button><button data-ld="${sl}">Yükle</button></div></div>`;
  }).join(''));
  $('sub-body').querySelectorAll('[data-sv]').forEach(btn=>btn.onclick=()=>{
    try{const payload=JSON.stringify({...S,roads:S.roads||[],buildings:S.buildings.map(({uid,id,x,z,tier,damaged,conn,off,customName})=>({uid,id,x,z,tier,damaged,conn,off:!!off,customName:customName||''}))});localStorage.setItem(SAVE_KEY+'_'+btn.dataset.sv,payload);localStorage.setItem(SAVE_KEY,payload);say(`Yuva ${btn.dataset.sv} kaydedildi!`);$('m-save').click();}catch(e){say('Kaydedilemedi')}
  });
  $('sub-body').querySelectorAll('[data-ld]').forEach(btn=>btn.onclick=()=>{
    try{const d=JSON.parse(localStorage.getItem(SAVE_KEY+'_'+btn.dataset.ld));if(!d||!d.buildings)return say('Yuva boş!');
      meshes.forEach(m=>scene.remove(m));meshes.clear();
      [solarPanels,radars,farmPlants,waterVents,turrets,spinners,storageCrates,farmArms,oxyPistons,waterLevels,windBeacons,batBars,wsArms,labCubes,padLights,habWins,effRings,mineBodies,labBlinks,buildAnims,domeBeacons,storageLeds,windSocks,interiorCrew,domeShells].forEach(arr=>arr.length=0);lightSpills.forEach(ls=>ls.mat.dispose());lightSpills.length=0;
      while(bots3D.length){fxGroup.remove(bots3D.pop().g)}
      S={...S,...d,started:true};applyPlanet(S.planet||'desert');
      S.roads=d.roads||[];S.buildings.forEach(makeMesh);netRebuild();rebuildCorridors3D();rebuildRoads3D();rebuildMonorail();syncColonists();syncBots3D();
      $('sub-modal').classList.add('hidden');renderDock();updateHUD();say(`Yuva ${btn.dataset.ld} yüklendi!`);
    }catch(e){say('Yüklenemedi')}
  });
};
$('m-cnt').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  openSub('Dünya Sözleşmeleri',(S.contracts||[]).map(c=>`<div class="mrow"><div><b>${c.done?'✅':'📜'} ${c.t}</b><small>Gönder: ${c.amt} ${c.res.toUpperCase()} → +${c.rwC}◈${c.rwP?' +'+c.rwP+'P':''}</small></div>${c.done?'<span>Tamam</span>':`<button data-ct="${c.id}">Gönder</button>`}</div>`).join(''));
  $('sub-body').querySelectorAll('[data-ct]').forEach(btn=>btn.onclick=()=>{
    const c=S.contracts.find(x=>x.id===btn.dataset.ct);if(!c||c.done)return;
    if((S[c.res]||0)>=c.amt){S[c.res]-=c.amt;S.credits+=c.rwC;S.parts+=c.rwP;c.done=true;spawnShuttle();sfx('shuttle');addLog(`Sözleşme teslim: ${c.t}`);say('🚀 Sözleşme tamamlandı, mekik geliyor!');$('m-cnt').click();updateHUD();}else say('Yetersiz kaynak!');
  });
};
$('m-mil').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const mHtml=MILESTONES.map(m=>`<div class="mrow"><span>${(S.mil||[]).includes(m.id)?'🏆':'🔒'} ${m.t}</span></div>`).join('');
  const lHtml=(S.log||[]).slice(0,8).map(l=>`<div style="font-size:10.5px;color:#9fb0bf;margin:3px 0">• ${l}</div>`).join('');
  openSub(`Madalyalar (${(S.mil||[]).length}/${MILESTONES.length})`,mHtml+`<h3 style="margin:10px 0 4px;font-size:13px">Koloni Günlüğü</h3>`+lHtml);
};
$('m-pwr').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const modes=[['life','Yaşam Desteği Önce','Enerji düşünce önce Maden & Lab kapanır'],['prod','Bilim & Üretim','Enerji düşünce önce Revir/Aydınlatma kısılır'],['bal','Dengeli','Tüm binalar eşit kısılır']];
  openSub('Enerji Dağıtım Önceliği',modes.map(([id,t,d])=>`<div class="mrow"><div><b>${S.pwrMode===id?'✅ ':''}${t}</b><small>${d}</small></div><button data-pw="${id}">Seç</button></div>`).join(''));
  $('sub-body').querySelectorAll('[data-pw]').forEach(bt=>bt.onclick=()=>{S.pwrMode=bt.dataset.pw;say('Enerji önceliği güncellendi');$('m-pwr').click();});
};
$('m-crew').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const g1=(S.crew||[]).filter(c=>c.gen===1).length,g2=(S.crew||[]).filter(c=>c.gen>=2).length;
  const head=`<div class="mrow"><div><b>Kültürel Norm: ${S.norm||'Dengeli'}</b><small>1. Kuşak: ${g1} · 2.+ Kuşak: ${g2}${S.tradition?' · 🏅 Biz Hayatta Kalanlarız':''}</small></div></div>`;
  const rows=(S.crew||[]).slice(0,18).map((c,idx)=>`<div class="mrow" style="cursor:pointer" data-ci="${idx}"><div><b>${c.fav?'⭐ ':''}${c.name} ${'★'.repeat(Math.min(5,c.xp||1))}</b><small>${c.role} · ${c.age} Sol · ${c.gen}. Kuşak${c.mother?' · Anne: '+c.mother:''}${c.trait?' · ✨ '+c.trait:''}</small></div><button data-ci="${idx}">Kart</button></div>`).join('');
  openSub('Kolonistler, Aileler & Kültür',head+rows);
  $('sub-body').querySelectorAll('[data-ci]').forEach(el=>el.onclick=()=>{
    const c=S.crew[Number(el.dataset.ci)];if(!c)return;
    showChoice(`${c.fav?'⭐ ':''}${c.name} (${c.role})`,`${c.story||'Yeni nesil kolonist.'} · ${c.gen}. Kuşak · ${c.age} Sol · Yıldız: ${c.xp}/5${c.mother?' · Aile: '+c.mother+' & '+(c.father||'Kaan'):''}`,[
      [c.fav?'☆ Favoriden Çıkar':'⭐ Favori İşaretle',()=>{c.fav=!c.fav;$('m-crew').click();}],
      ['🔄 Meslek Değiştir (Moral +10)',()=>{c.role=ROLE_LABELS[(ROLE_LABELS.indexOf(c.role)+1)%ROLE_LABELS.length];S.morale=clamp(S.morale+10,0,100);say(`${c.name} artık ${c.role}!`);$('m-crew').click();}],
      ['Kapat',()=>$('m-crew').click()]
    ]);
  });
};
$('m-pol').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const pol=S.policy||{hours:10,ration:'normal',quota:2,martial:0};
  openSub('Koloni Tüzüğü & Politika',
    `<div class="mrow"><div><b>Çalışma Saatleri: ${pol.hours}s</b><small>8=Mutlu · 12=Hızlı ama yorucu</small></div><button id="pl-hr">Değiştir</button></div>
     <div class="mrow"><div><b>Tayın: ${pol.ration}</b><small>bol / normal / kıt</small></div><button id="pl-rt">Değiştir</button></div>
     <div class="mrow"><div><b>Göç Kotası: ${pol.quota}/sol</b><small>0 / 2 / 5</small></div><button id="pl-qt">Değiştir</button></div>
     <div class="mrow"><div><b>Sıkıyönetim</b><small>+30% üretim, -25 moral (3 gün)</small></div><button id="pl-ml" class="danger">${pol.martial>0?'Aktif':'İlan Et'}</button></div>
     <div class="mrow"><div><b>Gönüllü Bağış</b><small>-20 Metal → +15 Moral</small></div><button id="pl-dn">Bağış</button></div>`);
  $('pl-hr').onclick=()=>{pol.hours=pol.hours===8?10:pol.hours===10?12:8;$('m-pol').click();};
  $('pl-rt').onclick=()=>{pol.ration=pol.ration==='bol'?'normal':pol.ration==='normal'?'kıt':'bol';$('m-pol').click();};
  $('pl-qt').onclick=()=>{pol.quota=pol.quota===0?2:pol.quota===2?5:0;$('m-pol').click();};
  $('pl-ml').onclick=()=>{if(pol.martial<=0){pol.martial=3;S.morale=clamp(S.morale-25,15,100);notify('Sıkıyönetim ilan edildi!');say('⚠ Sıkıyönetim aktif (+%30 üretim)');$('m-pol').click();}};
  $('pl-dn').onclick=()=>{if(S.metal>=20){S.metal-=20;S.morale=clamp(S.morale+15,15,100);say('💝 Gönüllü bağış yapıldı (+15 moral)');$('m-pol').click();}else say('20 Metal gerek');};
};
$('m-reg').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  if(!S.regMap)initRegMap();
  const icons={base:'🏛',empty:'🏜',ore:'⛏',ice:'💧',wreck:'🛰',anom:'✨'};
  const cells=S.regMap.map((sC,i)=>`<button data-rg="${i}" style="padding:10px 2px;font-size:15px;border-radius:8px;background:${sC.explored?'#1b2a38':'#0f141b'};border:1px solid ${sC.type==='base'?'#e0844e':sC.explored?'#4ea8c8':'#28323d'}">${sC.explored?icons[sC.type]:'?'}</button>`).join('');
  openSub('5×5 Bölge Keşif Haritası',`<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:8px">${cells}</div><small style="color:#9fb0bf">Bir ? karesine dokunup keşif ekibi gönder (Metal/Su/RP ödüllü).</small>`);
  $('sub-body').querySelectorAll('[data-rg]').forEach(bt=>bt.onclick=()=>{
    const cell=S.regMap[Number(bt.dataset.rg)];if(!cell||cell.explored)return;
    cell.explored=true;sfx('pickup');
    if(cell.type==='ore'){S.metal+=35;say('⛏ Zengin metal damarı keşfedildi! (+35M)');}
    else if(cell.type==='ice'){S.water=Math.min(220,S.water+40);say('💧 Yeraltı buz gölü keşfedildi! (+40💧)');}
    else if(cell.type==='wreck'){S.parts+=14;S.metal+=20;say('🛰 Eski enkaz bulundu! (+20M, +14P)');}
    else if(cell.type==='anom'){S.rp+=40;say('✨ Uzaylı anomali çözüldü! (+40 RP)');}
    else say('🏜 Bölge haritalandı.');
    addLog(`Bölge (${cell.x+1},${cell.y+1}) keşfedildi`);
    $('m-reg').click();updateHUD();
  });
};
$('m-orb').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  if(!S.orbMods)S.orbMods={solar:1,hab:0,lab:0,fuel:0};
  const defs=[
    ['solar','☀ Güneş Kanadı','Sürekli +1.2⚡ yörünge enerjisi',28,8],
    ['hab','⌂ Yörünge Yaşam Modülü','+4 nüfus kapasitesi',36,12],
    ['lab','🔬 Mikro-Yerçekimi Labı','Sürekli +0.8 RP/tur',40,14],
    ['fuel','⛽ Yörünge Yakıt Tankı','Ticaret +20◈ bonus',30,10]
  ];
  openSub('2. Katman: Yörünge İstasyonu',defs.map(([k,n,d,m,p])=>`<div class="mrow"><div><b>${n} (×${S.orbMods[k]||0})</b><small>${d}</small></div><button data-om="${k}" data-m="${m}" data-p="${p}">${m}M ${p}P</button></div>`).join(''));
  $('sub-body').querySelectorAll('[data-om]').forEach(bt=>bt.onclick=()=>{
    const m=+bt.dataset.m,pr=+bt.dataset.p,k=bt.dataset.om;
    if(S.metal>=m&&S.parts>=pr){
      S.metal-=m;S.parts-=pr;S.orbMods[k]=(S.orbMods[k]||0)+1;
      station.scale.multiplyScalar(1.06);spawnShuttle();sfx('shuttle');
      addLog(`Yörünge modülü fırlatıldı: ${k}`);say('🛰 Yeni yörünge modülü kenetlendi!');
      $('m-orb').click();updateHUD();
    }else say('Yetersiz kaynak!');
  });
};
$('m-act').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const acts=[
    ['1. Jamestown (Ay)','10 kolonist & Helyum-3 madenciliği',()=>S.pop>=10],
    ['2. Happy Valley (Mars)','Sabatier Reaktörü veya 10+ bina',()=>S.buildings.length>=10||(S.tech.sabatier||0)>0],
    ['3. Yörünge Ekonomisi','Yörünge modülü veya 150+ kredi',()=>S.mega?.station||S.credits>=150],
    ['4. Altın Kilit (Goldilocks)','Uzay Asansörü veya 3+ teknoloji',()=>S.mega?.elevator||Object.values(S.tech).reduce((a,b)=>a+b,0)>=3]
  ];
  openSub(`4 Perde Sezon · Hi Bob: ${S.hiBob||0}`,acts.map(([t,d,ck])=>`<div class="mrow"><div><b>${ck()?'🏆':'🎬'} ${t}</b><small>${d}</small></div><span>${ck()?'Tamam':'Aktif'}</span></div>`).join('')+`<div class="mrow"><small>Ajans: ${(S.agency||'nasa').toUpperCase()} · He-3: ${Math.floor(S.he3||0)} · Yakıt: ${Math.floor(S.fuel||0)}</small></div>`);
};
$('m-sys').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const keys=['desert','frozen','moon','storm'];
  const pts={desert:[95,72],frozen:[195,48],moon:[145,108],storm:[248,96]};
  const lines=keys.filter(k=>k!==S.planet).map(k=>`<line x1="${pts[S.planet][0]}" y1="${pts[S.planet][1]}" x2="${pts[k][0]}" y2="${pts[k][1]}" stroke="#58d0f0" stroke-dasharray="4 3" stroke-opacity="0.5"/>`).join('');
  const nodes=keys.map(k=>{const [cx,cy]=pts[k],act=k===S.planet;return `<circle cx="${cx}" cy="${cy}" r="${act?10:7}" fill="#${PLANETS[k].g.toString(16).padStart(6,'0')}" stroke="${act?'#fff':'#445'}" stroke-width="2"/><text x="${cx}" y="${cy+20}" text-anchor="middle" fill="#eef4f8" font-size="9">${PLANETS[k].name}</text>`}).join('');
  const svg=`<svg viewBox="0 0 290 140" style="width:100%;background:#0a0e16;border-radius:12px;border:1px solid #2b3847;margin-bottom:8px"><circle cx="32" cy="70" r="16" fill="#ffd27a"/>${lines}${nodes}</svg>`;
  const rows=keys.map(k=>`<div class="mrow"><div><b>${k===S.planet?'📍 ':''}${PLANETS[k].name}</b><small>Sol: ${PLANETS[k].solLen}s · Eğim: ${PLANETS[k].tilt}° · Yer çekimi: ${PLANETS[k].grav}g</small></div>${k===S.planet?'<span>Aktif</span>':`<button data-go="${k}">Öncü Gönder</button>`}</div>`).join('');
  openSub('Güneş Sistemi & Yıldız Haritası',svg+rows);
  $('sub-body').querySelectorAll('[data-go]').forEach(bt=>bt.onclick=()=>{
    if(S.metal>=80&&S.pop>=6){S.metal-=80;spawnShuttle();sfx('shuttle');addLog(`Öncü ekip ${PLANETS[bt.dataset.go].name} gezegenine yollandı!`);say(`🚀 Öncü ekip ${PLANETS[bt.dataset.go].name} hedefine fırlatıldı!`);$('sub-modal').classList.add('hidden');updateHUD();}else say('80 Metal ve 6+ nüfus gerek!');
  });
};
$('m-mega').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const mg=S.mega||{};
  openSub('Mega Projeler',
    `<div class="mrow"><div><b>${mg.elevator?'✅ ':''}Uzay Asansörü</b><small>200M · 80P · 500RP (Ticaret 3× hızlanır)</small></div>${mg.elevator?'<span>Hazır</span>':'<button id="mg-el">İnşa</button>'}</div>
     <div class="mrow"><div><b>${mg.station?'✅ ':''}Yörünge İstasyonu Modülü</b><small>120M · 40P (30+ nüfus hedefi)</small></div>${mg.station?'<span>Hazır</span>':'<button id="mg-st">Fırlat</button>'}</div>
     <div class="mrow"><div><b>${mg.monument?'✅ ':''}Koloni Anıtı</b><small>40M (Moral +%10)</small></div>${mg.monument?'<span>Hazır</span>':'<button id="mg-mn">Dik</button>'}</div>
     <div class="mrow"><div><b>${mg.atmo?'✅ ':''}Atmosfer Değiştirici</b><small>90M · 30P (Terraforming +25%)</small></div>${mg.atmo?'<span>Hazır</span>':'<button id="mg-at">Kur</button>'}</div>`);
  if($('mg-el'))$('mg-el').onclick=()=>{if(S.metal>=200&&S.parts>=80&&S.rp>=500){S.metal-=200;S.parts-=80;S.rp-=500;mg.elevator=true;elevatorMesh.visible=true;notify('Uzay Asansörü tamamlandı!');say('🗼 Uzay Asansörü gökyüzüne yükseldi!');$('m-mega').click();}else say('200M 80P 500RP gerek');};
  if($('mg-st'))$('mg-st').onclick=()=>{if(S.metal>=120&&S.parts>=40){S.metal-=120;S.parts-=40;mg.station=true;station.scale.set(1.8,1.8,1.8);notify('Yörünge istasyonu genişletildi!');say('🛰 Yörünge modülü fırlatıldı!');$('m-mega').click();}else say('120M 40P gerek');};
  if($('mg-mn'))$('mg-mn').onclick=()=>{if(S.metal>=40){S.metal-=40;mg.monument=true;S.morale=clamp(S.morale+10,0,100);notify('Koloni Anıtı dikildi');say('🗿 Koloni Anıtı açıldı (+10 moral)!');$('m-mega').click();}else say('40M gerek');};
  if($('mg-at'))$('mg-at').onclick=()=>{if(S.metal>=90&&S.parts>=30){S.metal-=90;S.parts-=30;mg.atmo=true;S.terra=clamp(S.terra+25,0,100);notify('Atmosfer değiştirici aktif!');say('🌳 Terraforming hızlandı (+%25)!');$('m-mega').click();}else say('90M 30P gerek');};
};
$('m-rdc').onclick=()=>{S.roadDust=0;roadMat.color.setHex(0x2b3440);say('🛣 Tüm LED yollar temizlendi (%100 hız)!');$('menu-modal').classList.add('hidden');};
$('m-rol').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const rl=S.roles||{worker:2,bio:1,eng:1,doc:1,guard:1};
  const rDefs=[['worker','İşçi','Taşıma & temizlik'],['bio','Biyolog','Biyokubbe +%verim'],['eng','Mühendis','Atölye, Maden & Lab'],['doc','Doktor','Revir & moral'],['guard','Muhafız','Savunma doğruluğu']];
  const sum=Object.values(rl).reduce((a,b)=>a+b,0);
  openSub(`Rol Atama (${sum}/${S.pop})`,rDefs.map(([k,n,d])=>`<div class="mrow"><div><b>${n}: ${rl[k]||0}</b><small>${d}</small></div><div style="display:flex;gap:4px"><button data-rm="${k}">-</button><button data-rp="${k}">+</button></div></div>`).join(''));
  $('sub-body').querySelectorAll('[data-rp]').forEach(bt=>bt.onclick=()=>{if(Object.values(S.roles).reduce((a,b)=>a+b,0)<S.pop){S.roles[bt.dataset.rp]=(S.roles[bt.dataset.rp]||0)+1;$('m-rol').click();}else say('Tüm nüfus atandı!');});
  $('sub-body').querySelectorAll('[data-rm]').forEach(bt=>bt.onclick=()=>{if((S.roles[bt.dataset.rm]||0)>0){S.roles[bt.dataset.rm]--;$('m-rol').click();}});
};
$('m-cht').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  const h=S.hist||[];
  const mkLine=(key,col)=>h.length<2?'':`<polyline fill="none" stroke="${col}" stroke-width="2" points="${h.map((d,i)=>`${(i/(h.length-1))*280},${85-clamp((d[key]||0)/220,0,1)*78}`).join(' ')}"/>`;
  const svg=`<svg viewBox="0 0 280 90" style="width:100%;background:#0e141b;border-radius:10px;border:1px solid #2b3847">${mkLine('p','#ffd260')}${mkLine('w','#54c4ff')}${mkLine('f','#68f0a4')}${mkLine('m','#e0844e')}</svg>`;
  openSub('Grafik, Sağlık & Terraforming',
    `<div class="mrow"><b>Koloni Morali / Sağlık</b><b>%${Math.round(S.morale||92)}</b></div>
     <div class="mrow"><b>Terraforming İlerlemesi</b><b>%${Math.round(S.terra||0)}</b></div>
     ${svg}<div style="font-size:10px;color:#9fb0bf;margin-top:6px">🟡 Enerji · 🔵 Su · 🟢 Gıda · 🟠 Metal${S.traderHere>0?' · 🛸 Tüccar pistte!':''}</div>`);
};
$('m-reset').onclick=()=>{$('menu-modal').classList.add('hidden');initBase();say('Yeni koloni kuruldu')};
$('m-tech').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  openSub('Teknoloji Merkezi',TECHS.map(t=>`<div class="mrow"><div><b>${t.n} (Sv.${S.tech[t.id]||0})</b><small>${t.d}</small></div><button data-tech="${t.id}">${t.base+(S.tech[t.id]||0)*25} RP</button></div>`).join(''));
  $('sub-body').querySelectorAll('[data-tech]').forEach(btn=>btn.onclick=()=>{
    const t=TECHS.find(x=>x.id===btn.dataset.tech),c=t.base+(S.tech[t.id]||0)*25;
    if(S.rp>=c){S.rp-=c;S.tech[t.id]=(S.tech[t.id]||0)+1;say(`${t.n} geliştirildi!`);$('m-tech').click()}else say('RP yetersiz');
  });
};
$('m-trade').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  openSub(`Tüccar & Bot (${S.credits} ◈)`,
    `<div class="mrow"><div><b>Taşıyıcı Bot (Mevcut: ${S.bots})</b><small>Otomatik lojistik desteği</small></div><button id="buy-bot">18M 6P</button></div>
     <div class="mrow"><div><b>Temizlik İHA'sı (Mevcut: ${S.drones||0})</b><small>Otomatik bakım ve toz temizliği</small></div><button id="buy-drn">14M 5P</button></div><div class="mrow"><div><b>İlaç Paketi (+6 ilaç)</b><small>Revir tedavisi için (Mevcut: ${S.meds||0})</small></div><button id="buy-med">25 ◈</button></div><div class="mrow"><div><b>Metal Sat (20 adet)</b><small>+35 ◈ kredi</small></div><button id="sell-m">Sat</button></div>`);
  $('buy-bot').onclick=()=>{if(S.metal>=18&&S.parts>=6){S.metal-=18;S.parts-=6;S.bots++;syncBots3D();say('Robot üretildi!');$('m-trade').click()}else say('Kaynak yetersiz')};
  $('buy-drn').onclick=()=>{if(S.metal>=14&&S.parts>=5){S.metal-=14;S.parts-=5;S.drones=(S.drones||0)+1;syncDrones3D();say('🛸 Temizlik İHA’sı havalandı!');$('m-trade').click()}else say('14M 5P gerek')};
  $('buy-med').onclick=()=>{if(S.credits>=25){S.credits-=25;S.meds=(S.meds||0)+6;say('+6 ilaç alındı!');$('m-trade').click()}else say('Kredi yetersiz')};
  $('sell-m').onclick=()=>{if(S.metal>=20){S.metal-=20;S.credits+=35;say('+35 ◈');$('m-trade').click()}else say('Metal yetersiz')};
};
$('m-msn').onclick=()=>{
  $('menu-modal').classList.add('hidden');
  openSub('Görevler',MISSIONS.map(m=>`<div class="mrow"><div><b>${m.ck()?'✅':'🎯'} ${m.t}</b><small>${m.d}</small></div><span>+${m.rw}M</span></div>`).join(''));
};

function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

// Main Simulation + 3D Render Loop
let last=performance.now(),simT=0,aiT=0;
function loop(now){
  const dt=Math.min(0.05,(now-last)/1000);last=now;
  if(S.started&&!S.paused){
    const _p=PLANETS[S.planet]||PLANETS.desert;
    S.hour+=dt*0.4*S.speed;
    if(S.hour>=(_p.solLen||24)){S.hour=0;S.sol++;if(S.sol%40===0){S.eclipse=1.5;say('🌑 Güneş Tutulması! Enerji geçici sıfır.');addLog('Güneş tutulması');}}
    if(S.eclipse>0)S.eclipse=Math.max(0,S.eclipse-dt*0.18*S.speed);
    const solPct=S.hour/(_p.solLen||24);
    const sunA=(solPct-0.25)*Math.PI*2;
    const isDawn=solPct>=0.2&&solPct<=0.29,isDusk=solPct>=0.71&&solPct<=0.8;
    const skyBase=new THREE.Color(_p.sky);
    if(isDawn)skyBase.lerp(new THREE.Color(0x88483c),0.55);
    else if(isDusk)skyBase.lerp(new THREE.Color(0x3a2858),0.55);
    else if(S.eclipse>0)skyBase.lerp(new THREE.Color(0x04050a),0.85);
    scene.background.copy(skyBase);
    sun.position.set(Math.cos(sunA)*34,Math.max(5,Math.sin(sunA)*32+10),18);
    sun.intensity=(S.eclipse>0?0.12:(0.48+Math.max(0,Math.sin(sunA))*1.32));
    sunDisc.position.set(Math.cos(sunA)*210,Math.sin(sunA)*130+18,-170);
    // Photo mode stamp update
    $('photo-stamp').textContent=`ARES-1 · SOL ${S.sol} · ${S.pop} KOLONİST · 😊%${Math.round(S.morale||92)}`;
    // 3D Dust Devil vortex swirling across outer desert
    dustDevil.visible=(S.planet==='desert'||S.planet==='storm');if(dustDevil.visible){const ddA=now*0.00018;dustDevil.position.set(Math.cos(ddA)*34,0,Math.sin(ddA*1.3)*30);dustDevil.rotation.y+=dt*4.5;}
    // 3D Maintenance Drones gliding above buildings & cleaning dust
    drones3D.forEach((dr,idx)=>{
      const tgt=S.buildings[idx%Math.max(1,S.buildings.length)];
      if(tgt){const a=now*0.0014+dr.ph;dr.g.position.set(tgt.x+Math.cos(a)*2.2,3.4+Math.sin(a*2)*0.25,tgt.z+Math.sin(a)*2.2);}
    });
    // Orbiting Space Station
    const stA=now*0.00009;station.position.set(Math.cos(stA)*142,88,Math.sin(stA)*118);station.rotation.y=-stA;
    // Waving Colony Flag (faster during storms!)
    const fPos=flagGeo.attributes.position;
    const fSpd=(S.storm>0?0.015:0.006),fAmp=(S.storm>0?0.18:0.08);
    for(let i=0;i<fPos.count;i++){const fx=fPos.getX(i);fPos.setZ(i,flagBaseZ[i*3+2]+Math.sin(now*fSpd+fx*3.4)*fAmp*(fx+0.7));}
    fPos.needsUpdate=true;
    // Elevated Monorail Cargo Pod shuttle
    if(monoPod&&monoA&&monoB){
      monoT=(monoT+dt*0.24*S.speed)%2;const u=monoT<=1?monoT:2-monoT;
      monoPod.position.set(monoA.x+(monoB.x-monoA.x)*u,3.18,monoA.z+(monoB.z-monoA.z)*u);
    }
    // Shimmering 3D Aurora waves
    if(auroraGroup.visible){
      for(const ar of auroraRibbons){
        const pos=ar.mesh.geometry.attributes.position;
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i);
          pos.setZ(i,ar.baseZ[i*3+2]+Math.sin(now*0.0012+x*0.08+ar.ph)*3.5);
        }
        pos.needsUpdate=true;
      }
    }
    // Animated buildings (solar tracking, lab radar, farm sway, water steam, defense sweep)
    for(const sp of solarPanels)if(!sp.b.off){
      sp.m.rotation.z=Math.cos(sunA)*0.32;
      if(S.planet==='desert'||S.planet==='storm')sp.b.dust=clamp((sp.b.dust||0)+dt*0.008*S.speed,0,0.65);
      if(sp.mat)sp.mat.color.setHex((sp.b.dust||0)>0.35?0x5c5145:0x195c8c);
    }
    greenMat.color.setHex(S.water<25?0xb5a84a:0x4ec474);
    windArrow.rotation.y=S.windDir||0;
    roadMat.color.setHex((S.roadDust||0)>0.45?0x5c4638:0x2b3440);
    if(S.defCool>0)S.defCool=Math.max(0,S.defCool-dt);
    for(const fa of farmArms)if(!fa.b.off)fa.m.rotation.y+=dt*0.95*S.speed;
    if(highGfx&&Math.random()<dt*2.5){const mn=S.buildings.find(b=>b.id==='mine'&&!b.off);if(mn){if(dustPuffs.length<36){const dp=new THREE.Mesh(_sharedDustGeo,new THREE.MeshBasicMaterial({color:0x7c6a5c,transparent:true,opacity:0.4}));dp.position.set(mn.x+(Math.random()-.5)*1.2,0.5,mn.z+(Math.random()-.5)*1.2);fxGroup.add(dp);dustPuffs.push({m:dp,life:0.85});}}}
    for(const op of oxyPistons)if(!op.b.off)op.m.position.y=0.92+Math.sin(now*0.004)*0.18;
    oxyWarnMat.color.setHex(S.oxy<35?(Math.sin(now*0.01)>0?0xff4d4d:0xffb85c):0x60e8ff);
    const wFill=clamp(S.water/220,0.08,1);
    for(const wl of waterLevels){wl.m.scale.y=wFill;wl.m.position.y=0.45+0.72*wFill;}
    for(const wb of windBeacons)wb.m.visible=(Math.sin(now*0.005)>0.15);
    const pFill=clamp(S.power/pCap(),0.08,1);
    batBarMat.color.setHex(pFill<0.25?0xff5252:pFill<0.55?0xffc260:0x68f0a4);
    for(const bb of batBars){bb.m.scale.y=pFill;bb.m.position.y=0.35+0.6*pFill;}
    for(const wa of wsArms)if(!wa.b.off){
      wa.m.rotation.y=Math.sin(now*0.0018)*1.15;
      wa.t-=dt*S.speed;if(wa.t<=0&&highGfx){wa.t=1.2;spawn3DSparks(wa.b.x+(Math.random()-.5)*0.5,0.95,wa.b.z+(Math.random()-.5)*0.5,0xffd066,3);}
    }
    const _holoCol=S.activeTech==='ntr'||S.activeTech==='solar'?0xffc864:S.activeTech==='farm'||S.activeTech==='deepice'?0x68f0a4:S.activeTech==='shield'?0xc084fc:0x52c8e0;
    for(const lc of labCubes)if(!lc.b.off){lc.m.rotation.y+=dt*1.4*S.speed;lc.m.rotation.x+=dt*0.8*S.speed;lc.m.position.y=1.08+Math.sin(now*0.003)*0.1;if(lc.m.material&&lc.m.material.color)lc.m.material.color.setHex(_holoCol);}
    const nightGlow=sun.intensity<0.9;
    habWinMat.color.setHex(nightGlow?0xffe099:0x9eb8cc);
    growLedMat.opacity=nightGlow?0.78:0.4;
    for(const pl of padLights){const step=Math.floor(now*0.006)%8;pl.m.material.color.setHex(pl.i===step?0xffffff:0xd98e2b);}
    for(const rd of radars)if(!rd.b.off)rd.m.rotation.y+=dt*1.5*S.speed;
    for(const fp of farmPlants)if(!fp.b.off){const t=(Math.sin(now*0.0018+fp.ph+(fp.b.x*0.7+fp.b.z*1.3))+1)/2;fp.m.scale.y=0.92+easeInOutSine(t)*0.14;}
    for(const tr of turrets)if(!tr.b.off){
      if(meteors.length){tr.m.lookAt(meteors[0].m.position.x,0.45,meteors[0].m.position.z)}
      else tr.m.rotation.y=Math.sin(now*0.0008)*1.1;
    }
    if(highGfx){
      for(const wv of waterVents)if(!wv.b.off){
        wv.t-=dt*S.speed;
        if(wv.t<=0){
          wv.t=0.55;
          if(steamPuffs.length>=24)continue;
          const pf=new THREE.Mesh(_sharedSteamGeo,new THREE.MeshBasicMaterial({color:0xd8f4ff,transparent:true,opacity:0.45}));
          pf.position.set(wv.b.x+(Math.random()-.5)*0.3,2.2,wv.b.z+(Math.random()-.5)*0.3);
          fxGroup.add(pf);steamPuffs.push({m:pf,life:1.1});
        }
      }
    }
    for(let i=steamPuffs.length-1;i>=0;i--){
      const pf=steamPuffs[i];pf.life-=dt;pf.m.position.y+=dt*1.3;pf.m.scale.multiplyScalar(1+dt*0.7);
      pf.m.material.opacity=Math.max(0,pf.life*0.4);
      if(pf.life<=0){fxGroup.remove(pf.m);_disposePuff(pf.m);steamPuffs.splice(i,1)}
    }
    const wSpd=(PLANETS[S.planet]?.wind||1)*(S.storm>0?2.6:1);
    for(const sp of spinners)sp.rotation.z+=dt*2.2*wSpd*S.speed;
    // Active Rover state machine: STRICT outer perimeter arc routing (NEVER enters the pressurized dome cluster!)
    for(const rl of relics)if(!rl.collected)rl.m.rotation.y+=dt*1.1;
    const followRoverPath=(dt,spd)=>{
      if(!roverState.path||!roverState.path.length)return true;
      const wp=roverState.path[0];
      const dx=wp.x-rover.position.x,dz=wp.z-rover.position.z,dd=Math.hypot(dx,dz);
      const onR=onRoad(rover.position.x,rover.position.z);
      const step=spd*(onR?(S.planet==='moon'?2.35:1.8):0.75)*dt;
      if(dd<=Math.max(0.55,step)){rover.position.x=wp.x;rover.position.z=wp.z;roverState.path.shift();}
      else{rover.position.x+=(dx/dd)*step;rover.position.z+=(dz/dd)*step;rover.lookAt(wp.x,0,wp.z);}
      rWheels.forEach(w=>w.rotation.x+=dt*(onR?10:5.5)*S.speed);
      if(!onR&&highGfx&&dustPuffs.length<36&&Math.random()<dt*5){const dp=new THREE.Mesh(_sharedDustGeo,new THREE.MeshBasicMaterial({color:PLANETS[S.planet].g,transparent:true,opacity:0.45}));dp.position.set(rover.position.x,0.18,rover.position.z);fxGroup.add(dp);dustPuffs.push({m:dp,life:0.65})}
      return roverState.path.length===0;
    };
    if(roverState.mode==='go'&&roverState.target){
      rBeam.visible=true;
      if(followRoverPath(dt,6.8*S.speed)||Math.hypot(roverState.target.x-rover.position.x,roverState.target.z-rover.position.z)<1.6){
        roverState.target.collected=true;fxGroup.remove(roverState.target.m);
        rCargo.visible=true;rCargo.material.color.setHex(roverState.target.kind==='artifact'?0x60e4ff:0xffb85c);
        const bay=roverBay();
        roverState.path=findRoverPath(rover.position.x,rover.position.z,bay.x,bay.z);
        roverState.mode='return';sfx('pickup');spawn3DSparks(rover.position.x,0.6,rover.position.z,roverState.target.kind==='artifact'?0x60e4ff:0xffb85c,12);
      }
    }else if(roverState.mode==='return'){
      rBeam.visible=true;
      const bay=roverBay();
      if(followRoverPath(dt,6.6*S.speed)||Math.hypot(bay.x-rover.position.x,bay.z-rover.position.z)<2.2){
        rover.position.set(bay.x,0,bay.z);rover.lookAt(bay.x,0,bay.z+6);
        rCargo.visible=false;
        S.relicsDone=(S.relicsDone||0)+1;addLog('Rover keşif teslimatı yaptı');
        if(roverState.target&&roverState.target.kind==='artifact'){S.rp+=25;S.credits+=30;say('🏛️ Antik eser teslim edildi! +25 RP, +30 ◈')}
        else{S.metal+=24;S.parts+=8;say('🛰️ Enkaz getirildi! +24 Metal, +8 Parça')}
        roverState.target=null;roverState.mode='idle';roverState.path=[];roverState.autoCd=3.2;sfx('pickup');updateHUD();
      }
    }else{
      const bay=roverBay();
      rover.position.set(bay.x,0,bay.z);
      rover.lookAt(bay.x,0,bay.z+6);
      rBeam.visible=false;
      if(S.auto){
        roverState.autoCd-=dt*S.speed;
        if(roverState.autoCd<=0){dispatchRover();roverState.autoCd=4.0;}
      }
    }
    for(let i=dustPuffs.length-1;i>=0;i--){
      const dp=dustPuffs[i];dp.life-=dt;dp.m.position.y+=dt*0.7;dp.m.scale.multiplyScalar(1+dt*1.1);
      dp.m.material.opacity=Math.max(0,dp.life*0.55);
      if(dp.life<=0){fxGroup.remove(dp.m);_disposePuff(dp.m);dustPuffs.splice(i,1)}
    }
    // Colonists with real building collision, road speed bonus & walk bob
    const allUnits=[rover.position,...colonists.map(c=>c.m.position),...bots3D.map(b=>b.g.position)];
    for(const c of colonists){
      const dd=Math.hypot(c.tx-c.m.position.x,c.tz-c.m.position.z);
      if(dd<0.75&&S.buildings.length){
        const t=S.buildings[Math.floor(Math.random()*S.buildings.length)];
        const ang=Math.random()*6.283,er=obsRadius(t)+0.95;
        c.tx=t.x+Math.cos(ang)*er;c.tz=t.z+Math.sin(ang)*er;
      }else{
        const onR=moveUnitWithTraffic(c.m.position,c.tx,c.tz,1.9*S.speed,dt,0.38,null,allUnits,c.side);
        const _hop=S.planet==='moon'?0.28:(onR?0.12:0.07);
        c.m.position.y=Math.abs(Math.sin(now*(onR?0.013:0.006)))*_hop;
        c.stkT+=dt;if(c.stkT>1.2){if(Math.hypot(c.m.position.x-c.lx,c.m.position.z-c.lz)<0.22){c.side*=-1;const t=S.buildings[Math.floor(Math.random()*S.buildings.length)];if(t){const a=Math.random()*6.283,er=obsRadius(t)+1.1;c.tx=t.x+Math.cos(a)*er;c.tz=t.z+Math.sin(a)*er;}}c.lx=c.m.position.x;c.lz=c.m.position.z;c.stkT=0;}
      }
    }
    // 3D Carrier Bots hauling crates from Mines/Pad -> Storage!
    const stB=S.buildings.filter(b=>b.id==='storage');
    const srcB=S.buildings.filter(b=>b.id==='mine'||b.id==='pad');
    for(const bt of bots3D){
      const dd=Math.hypot(bt.tx-bt.g.position.x,bt.tz-bt.g.position.z);
      if(dd<1.1){
        bt.carrying=!bt.carrying;bt.cr.visible=bt.carrying;
        const pool=bt.carrying&&stB.length?stB:srcB;
        const tgt=pool.length?pool[Math.floor(Math.random()*pool.length)]:{id:'pad',x:0,z:0,tier:1};
        const ang=Math.random()*6.283,er=obsRadius(tgt)+1.05;
        bt.tx=tgt.x+Math.cos(ang)*er;bt.tz=tgt.z+Math.sin(ang)*er;
      }else{
        const onR=moveUnitWithTraffic(bt.g.position,bt.tx,bt.tz,3.2*S.speed,dt,0.52,bt.g,allUnits,bt.side);
        bt.stkT+=dt;if(bt.stkT>1.2){if(Math.hypot(bt.g.position.x-bt.lx,bt.g.position.z-bt.lz)<0.28){bt.side*=-1;const a=Math.random()*6.283;bt.tx+=Math.cos(a)*4;bt.tz+=Math.sin(a)*4;}bt.lx=bt.g.position.x;bt.lz=bt.g.position.z;bt.stkT=0;}
        if(!onR&&highGfx&&dustPuffs.length<36&&Math.random()<dt*3){const dp=new THREE.Mesh(_sharedDustGeo,new THREE.MeshBasicMaterial({color:PLANETS[S.planet].g,transparent:true,opacity:0.4}));dp.position.set(bt.g.position.x,0.12,bt.g.position.z);fxGroup.add(dp);dustPuffs.push({m:dp,life:0.5})}
      }
    }
    // 3D Storm Planet lightning bolts!
    if(S.planet==='storm'&&Math.random()<dt*0.08){
      const lx=(Math.random()-.5)*26,lz=(Math.random()-.5)*26;
      const pts=[new THREE.Vector3(lx,24,lz),new THREE.Vector3(lx+1.5,14,lz-1),new THREE.Vector3(lx-1.2,7,lz+1),new THREE.Vector3(lx,0,lz)];
      const bolt=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xd8b8ff}));
      fxGroup.add(bolt);bolts3D.push({m:bolt,life:0.25});sfx('thunder');
    }
    for(let i=bolts3D.length-1;i>=0;i--){bolts3D[i].life-=dt;if(bolts3D[i].life<=0){fxGroup.remove(bolts3D[i].m);_disposeLine(bolts3D[i].m);bolts3D.splice(i,1)}}
    // 3D Weather particle drift
    const wp=wGeo.attributes.position;
    for(let i=0;i<wCount;i++){
      let x=wp.getX(i)-dt*(S.planet==='frozen'?2.2:5.5),y=wp.getY(i)-dt*(S.planet==='frozen'?2.4:0.7);
      if(x<-70)x=70;if(y<0.2)y=22;
      wp.setX(i,x);wp.setY(i,y);
    }
    wp.needsUpdate=true;
    // Live night emissive glow on domes & dynamic storage crate visibility
    // 3-stage rising bounce build animation
    for(let i=buildAnims.length-1;i>=0;i--){
      const ba=buildAnims[i];ba.t+=dt*0.95;
      if(ba.t>=1){ba.g.scale.set(ba.target,ba.target,ba.target);buildAnims.splice(i,1);sfx('clink');}
      else{const ease=ba.t<0.75?(0.18+(ba.t/0.75)*0.9):(1.08-((ba.t-0.75)/0.25)*0.08);ba.g.scale.set(ba.target*ease,ba.target*ease,ba.target*ease);}
    }
    // Live base efficiency rings (green/amber/red)
    for(const er of effRings){
      const b=er.b;
      if(b.damaged||b.off||b.shed)er.mat.color.setHex(0xff5252);
      else if((b.wear||0)>0.35||(b.dust||0)>0.35)er.mat.color.setHex(0xffc260);
      else er.mat.color.setHex(0x5ef09a);
    }
    // Active mine subtle working vibration
    for(const mn of mineBodies){
      if(!mn.b.off&&!mn.b.shed)mn.m.position.x=mn.b.x+Math.sin(now*0.04)*0.025;
      else mn.m.position.x=mn.b.x;
    }
    // Lab orbital radar red blink
    for(const lb of labBlinks)lb.m.visible=(!lb.b.off&&Math.sin(now*0.008)>0.2);
    for(const db of domeBeacons)db.m.visible=(Math.sin(now*0.003+db.ph)>0.45);
    const stFull=S.metal>=(350+cnt('storage')*80)*0.95;
    for(const sl of storageLeds)sl.material.color.setHex(stFull?0xff4d4d:0x5ef09a);
    for(const ws of windSocks){ws.rotation.y=(S.windDir||0)+Math.sin(now*0.008)*0.18;ws.scale.y=0.75+(PLANETS[S.planet]?.wind||1)*0.22;}
    // Morning wake-up chime at 06:00
    if(S.hour>=6&&S.hour<6.3&&!mornPlayed){mornPlayed=true;sfx('chime');}
    else if(S.hour>=7)mornPlayed=false;
    // Subtle storm shadow shimmer
    if(S.storm>0){sun.position.x+=Math.sin(now*0.007)*1.8;}
    // Solar panel midday glint pulse
    glintT+=dt;if(glintT>5&&sun.intensity>1.2){glintT=0;const sp=S.buildings.find(b=>b.id==='solar'&&!b.off);if(sp&&highGfx)spawn3DSparks(sp.x,1.45,sp.z,0xffffff,4);}
    // Heartbeat O2 critical warning pulse
    if(S.oxy<44){oxyWarnMat.color.setHex(Math.sin(now*0.007)>0?0xff3838:0x551414);}
    // Pulsing LED data-flow wave along roads at night
    const rPulse=sun.intensity<0.9?(0.55+0.45*Math.sin(now*0.005)):1;
    ledCyanMat.color.setRGB(0.32*rPulse,0.88*rPulse,1.0*rPulse);
    // System 10: Night Interior Light Spill intensity
    const _nightAmt=clamp((1.1-sun.intensity)/0.7,0,1);
    for(const ls of lightSpills){
      const on=!ls.b.off&&!ls.b.damaged&&!ls.b.shed&&S.power>1;
      ls.mat.opacity=on?_nightAmt*0.42:0;
    }
    $('xray-pill').style.display=(S.started&&dist<=22)?'block':'none';
    // Zoom-Threshold Interior X-Ray Cutaway! Zoom close (dist <= 20) to peel back dome glass smoothly!
    const xrayAlpha=dist<=18?0.09:dist<=34?(0.09+((dist-18)/16)*0.27):0.36;
    const nightBoost=sun.intensity<0.9?Math.min(0.42,xrayAlpha+0.06):xrayAlpha;
    glassMat.opacity=nightBoost;
    for(const ds of domeShells){if(ds.material&&ds.material!==glassMat)ds.material.opacity=Math.min(0.36,xrayAlpha);}
    // Animated interior crew (sleep breathing at night / subtle walking & working by day!)
    const isNightView=S.hour<6||S.hour>18;
    for(const ic of interiorCrew){
      if(ic.b.off||ic.b.shed)continue;
      if(ic.b.id==='hab'&&isNightView){ic.m.position.y=Math.sin(now*0.004+ic.ph)*0.03;}
      else{ic.m.position.x=Math.sin(now*0.0012+ic.ph)*0.55;ic.m.position.z=Math.cos(now*0.001+ic.ph)*0.45;}
    }
    ledCyanMat.color.setHex(sun.intensity<0.9?0x72f4ff:0x42bcd4);
    const fill=clamp((S.metal+S.parts)/500,0.2,1);
    storageCrates.forEach((cr,idx)=>{cr.visible=idx<Math.ceil(fill*storageCrates.length)});
    // Shuttles with flickering thruster flame
    for(let i=shuttles.length-1;i>=0;i--){
      const sh=shuttles[i];sh.t+=dt*0.4;
      if(sh.flame){sh.flame.visible=sh.ph!=='park';sh.flame.scale.y=0.8+Math.random()*0.5}
      if(sh.ph==='land'){sh.g.position.y=Math.max(0.2,(1-sh.t)*22);if(sh.t>=1){sh.ph='park';sh.t=0;spawn3DSparks(sh.g.position.x,0.3,sh.g.position.z,0xe8c8a0,10)}}
      else if(sh.ph==='park'){if(sh.t>=1.8){sh.ph='out';sh.t=0}}
      else{sh.g.position.y=sh.t*28;if(sh.t>=1){fxGroup.remove(sh.g);shuttles.splice(i,1)}}
    }
    // 3D Meteors & Defense Laser beams
    for(let i=meteors.length-1;i>=0;i--){
      const mt=meteors[i];mt.prog+=dt*0.55;
      mt.m.position.set(mt.tx+(1-mt.prog)*10,(1-mt.prog)*22,mt.tz-(1-mt.prog)*8);
      const def=S.buildings.find(b=>b.id==='defense');
      if(def&&S.defCool<=0&&mt.prog>0.38){
        S.defCool=Math.max(0.6,2.2-(S.roles?.guard||0)*0.35);
        const lp=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(def.x,1.5,def.z),mt.m.position.clone()]);
        const ln=new THREE.Line(lp,new THREE.LineBasicMaterial({color:0x60e8ff}));fxGroup.add(ln);lasers.push({m:ln,life:0.22});
        spawn3DSparks(mt.m.position.x,mt.m.position.y,mt.m.position.z,0x68e8ff,14);
        S.meteorsHit=(S.meteorsHit||0)+1;sfx('laser');fxGroup.remove(mt.m);_disposePuff(mt.m);meteors.splice(i,1);say('🎯 Savunma kulesi göktaşını havada yok etti!');
      }else if(mt.prog>=1){
        spawn3DSparks(mt.tx,0.4,mt.tz,0xff8042,18);S.shake=0.85;$('crisis-glow').classList.add('on');setTimeout(()=>$('crisis-glow').classList.remove('on'),420);sfx('alarm');addLog('Göktaşı yüzeye çarptı!');
        fxGroup.remove(mt.m);_disposePuff(mt.m);meteors.splice(i,1);
      }
    }
    for(let i=lasers.length-1;i>=0;i--){lasers[i].life-=dt;if(lasers[i].life<=0){fxGroup.remove(lasers[i].m);_disposeLine(lasers[i].m);lasers.splice(i,1)}}
    for(let i=sparks.length-1;i>=0;i--){
      const sp=sparks[i];sp.life-=dt;sp.vy-=5.2*dt;
      sp.m.position.x+=sp.vx*dt;sp.m.position.y=Math.max(0.1,sp.m.position.y+sp.vy*dt);sp.m.position.z+=sp.vz*dt;
      if(sp.life<=0){fxGroup.remove(sp.m);_disposePuff(sp.m);sparks.splice(i,1)}
    }
    // Economy tick
    simT+=dt*S.speed;if(simT>=1.8){
      simT=0;const p=PLANETS[S.planet];
      const rl=S.roles||{worker:2,bio:1,eng:1,doc:1,guard:1};
      const isNight=S.hour<6||S.hour>18;
      // Unified wear/dust accumulation + mine dust onto neighboring solar panels
      S.buildings.forEach(b=>{
        if(!b.off&&(b.id==='solar'||b.id==='wind'||b.id==='oxy'||b.id==='farm'||b.id==='workshop')){
          b.wear=clamp((b.wear||0)+(S.storm>0?0.025:0.004),0,0.8);
        }
        if(b.id==='mine'&&!b.off){
          S.buildings.filter(o=>o.id==='solar'&&Math.hypot(o.x-b.x,o.z-b.z)<9.5).forEach(sp=>sp.dust=clamp((sp.dust||0)+0.012,0,0.75));
        }
        b.shed=false;
      });
      // Player-controlled Power Priority shedding when energy drops below 15
      if(S.power<15){
        S.buildings.forEach(b=>{
          if(S.pwrMode==='life'&&(b.id==='mine'||b.id==='lab'))b.shed=true;
          else if(S.pwrMode==='prod'&&b.id==='med')b.shed=true;
        });
      }
      const o2Bonus=S.oxy>198?1.1:1.0;
      const sTech=1+(S.tech.solar||0)*0.25,lTech=1+(S.tech.life||0)*0.25,fTech=1+(S.tech.farm||0)*0.25,mTech=1+(S.tech.mine||0)*0.3;
      const _orbMod=1+Math.sin((S.sol/10)*Math.PI)*0.1;
      const _eclMod=S.eclipse>0?0:1;
      if(acnt('lab')>0&&Math.random()<0.03){S.rp+=2;say('🛰 Uydu geçişi: +2 RP');}
      const solarOut=_eclMod*_orbMod*S.buildings.filter(b=>b.id==='solar'&&!b.off).reduce((acc,b)=>{
        const angM=(!b.ang||b.ang==='Öğle')?1:(b.ang==='Sabah'&&S.hour<12)||(b.ang==='Akşam'&&S.hour>=12)?1.12:0.8;
        return acc+2.2*(1-(b.dust||0)*0.45)*angM*adjSummary(b).mult;
      },0)*p.sun*sTech*(isNight?0.18:1);
      const windOut=S.buildings.filter(b=>b.id==='wind'&&!b.off).reduce((acc,b)=>{
        const aligned=b.wAng===S.windDir?1.15:0.85;
        return acc+1.1*aligned*(1-(b.wear||0)*0.4)*adjSummary(b).mult*(S.storm>0?2.1:1);
      },0)*p.wind;
      S.power=clamp(S.power+solarOut+windOut-S.buildings.filter(b=>!b.off&&!b.shed).length*0.28,0,pCap());
      const oxyOut=S.buildings.filter(b=>b.id==='oxy'&&!b.off&&!b.shed).reduce((acc,b)=>acc+1.6*(1-(b.wear||0)*0.45),0)*lTech;
      const _o2Mul=S.planet==='moon'?1.28:1;
      S.oxy=clamp(S.oxy+oxyOut-S.pop*0.18*_o2Mul,0,220);
      const greyWater=acnt('hab')*0.12;
      const wOut=S.buildings.filter(b=>b.id==='water'&&!b.off&&!b.shed).reduce((acc,b)=>{
        const hasHeat=S.buildings.some(o=>o.id==='battery'&&Math.hypot(o.x-b.x,o.z-b.z)<9.5);
        const iceB=deposits.some(d=>d.kind==='ice'&&Math.hypot(d.x-b.x,d.z-b.z)<4.5)?0.75:0;
        return acc+(1.5+iceB)*(isNight&&!hasHeat?0.72:1);
      },0)*lTech+greyWater;
      S.water=clamp(S.water+wOut-S.pop*0.14,0,220);
      // Advance Biyokubbe planter slot growth (seed -> sprout -> grown -> harvest!)
      S.buildings.filter(b=>b.id==='farm'&&!b.off&&!b.shed).forEach(b=>{
        initBuildingSlots(b);
        b.slots.forEach(sl=>{if(sl.type==='planter'){sl.prog=(sl.prog||0)+(S.water<25?0.03:0.09);if(sl.prog>=1){sl.prog=0;sl.stage=0;S.food=Math.min(220,S.food+4);}else sl.stage=sl.prog<0.3?0:sl.prog<0.65?1:2;}});
      });
      const fOut=S.buildings.filter(b=>b.id==='farm'&&!b.off&&!b.shed).reduce((acc,b)=>{
        const cM=b.crop==='Marul'?0.9:b.crop==='Buğday'?1.05:1.2;
        const wM=S.water<25?0.55:1;
        return acc+1.5*cM*wM*adjSummary(b).mult;
      },0)*fTech*(1+(rl.bio||0)*0.08)*o2Bonus;
      S.food=clamp(S.food+fOut-S.pop*0.15-(S.food>200?0.3:0),0,220);
      const mOut=S.buildings.filter(b=>b.id==='mine'&&!b.off&&!b.shed).reduce((acc,b)=>{
        const oB=deposits.some(d=>d.kind==='ore'&&Math.hypot(d.x-b.x,d.z-b.z)<4.5)?0.65:0;
        const nM=isNight?(b.nightShift?1.35:0.75):1;
        return acc+(1.2+oB)*nM;
      },0)*mTech*(1+(rl.eng||0)*0.06)*o2Bonus;
      S.metal=clamp(S.metal+mOut+S.bots*0.35,0,350+cnt('storage')*80);
      // Workshop timed queue & 30s bot assembly!
      if(S.workQ>0&&acnt('workshop')>0){S.workQ--;S.parts=Math.min(150+cnt('storage')*40,S.parts+1);sfx('clink');}
      S.parts=clamp(S.parts+acnt('workshop')*0.32*(1+(rl.eng||0)*0.05),0,150+cnt('storage')*40);
      if(S.botBuild){S.botProg=(S.botProg||0)+0.06;if(S.botProg>=1){S.botBuild=false;S.botProg=0;S.bots++;syncBots3D();say('🤖 Atölyede yeni robot tamamlandı!');sfx('pickup');}}
      // FAM passive tech bonuses: Nuclear Thermal (+6 pwr), Solar Sail (+2.5 pwr), He-3 & Sabatier Fuel!
      if(S.orbMods){S.power=clamp(S.power+(S.orbMods.solar||0)*1.2,0,pCap());S.rp+=(S.orbMods.lab||0)*0.8;}
      if((S.tech.ntr||0)>0)S.power=clamp(S.power+2.4*(S.tech.ntr||0),0,pCap());
      if((S.tech.sail||0)>0)S.power=clamp(S.power+1.4*(S.tech.sail||0),0,pCap());
      if(S.planet==='moon'&&(S.tech.he3||0)>0)S.he3=(S.he3||0)+0.8*(S.tech.he3||0);
      if((S.tech.sabatier||0)>0)S.fuel=(S.fuel||0)+0.9*(S.tech.sabatier||0);
      if(S.agency==='roscosmos')S.metal=Math.min(350+cnt('storage')*80,S.metal+0.4);
      // Periodic "Hi Bob!" culture greeting wave
      if(S.pop>=4&&Math.random()<0.08){S.hiBob=(S.hiBob||0)+1;if(S.hiBob%10===0){S.morale=clamp(S.morale+6,0,100);say(`👋 "Hi Bob!" (${S.hiBob} selamlaşma, +6 moral)`);notify(`Hi Bob geleneği #${S.hiBob}`);}}
      const rpOut=S.buildings.filter(b=>b.id==='lab'&&!b.off&&!b.shed).reduce((acc,b)=>acc+0.8*adjSummary(b).mult,0)*(1+(rl.eng||0)*0.05)*o2Bonus;
      S.rp+=rpOut;
      // Auto-flow RP into selected active technology!
      const actT=TECHS.find(x=>x.id===(S.activeTech||'solar'));
      if(actT){const req=actT.base+(S.tech[actT.id]||0)*25;if(S.rp>=req){S.rp-=req;S.tech[actT.id]=(S.tech[actT.id]||0)+1;say(`🔬 Araştırma bitti: ${actT.n} (Sv.${S.tech[actT.id]})!`);addLog(`Teknoloji: ${actT.n}`);sfx('pickup');}}
      // Dynamic deposit depletion (ice basins & ore outcrops visibly shrink!)
      S.buildings.filter(b=>b.id==='water'&&!b.off).forEach(b=>{
        const ice=deposits.find(d=>d.kind==='ice'&&d.amt>0&&Math.hypot(d.x-b.x,d.z-b.z)<4.5);
        if(ice){ice.amt=Math.max(0,ice.amt-0.35);if(ice.pool)ice.pool.scale.set(0.45+0.55*(ice.amt/100),1,0.45+0.55*(ice.amt/100));if(ice.amt===0)say('⚠ Bir buz havzası tükendi — yeni havza bul!');}
      });
      S.buildings.filter(b=>b.id==='mine'&&!b.off).forEach(b=>{
        const ore=deposits.find(d=>d.kind==='ore'&&d.amt>0&&Math.hypot(d.x-b.x,d.z-b.z)<4.5);
        if(ore){ore.amt=Math.max(0,ore.amt-0.28);if(ore.rock)ore.rock.scale.set(0.55+0.75*(ore.amt/100),0.3+0.25*(ore.amt/100),0.55+0.55*(ore.amt/100));if(ore.amt===0)say('⚠ Bir metal damarı tükendi — yeni damar bul!');}
        if(Math.random()<0.035){S.parts=Math.min(150+cnt('storage')*40,S.parts+2);addLog('Madende nadir kristal bulundu (+2P)');say('💎 Şanslı gün! Nadir kristal bulundu (+2 Parça)');}
      });
      // Occasional road dust buildup & partial wind cleaning on lightly dusty solar panels
      S.roadDust=clamp((S.roadDust||0)+(S.storm>0?0.04:0.004),0,0.7);
      if(S.auto&&S.roadDust>0.48){S.roadDust=0;}
      // Subtle wind shift over time
      if(Math.random()<0.08)S.windDir=((S.windDir||0)+0.4)%(Math.PI*2);
      // Periodic emergency rescue pod arrival (adds +2 crew if space available!)
      S.rescueCd=(S.rescueCd||85)-1.8;
      if(S.rescueCd<=0){S.rescueCd=140;if(S.pop+2<=popCap()){spawnShuttle();sfx('shuttle');S.pop+=2;syncColonists();S.morale=clamp(S.morale+6,0,100);say('🆘 Acil kurtarma kapsülü piste indi (+2 kolonist)!');addLog('Kurtarma kapsülü (+2 nüfus)');}}
      // Crisis detection glow & alarm
      const crisis=(S.power<=1||S.oxy<44||S.water<=2||S.food<=2||S.morale<30);
      $('crisis-glow').classList.toggle('on',crisis);
      if(crisis&&Math.random()<0.25)sfx('alarm');
      // Subtle AI maintenance when S.auto is ON
      if(S.auto){const worn=S.buildings.find(b=>(b.wear||0)>0.42);if(worn){worn.wear=0;worn.dust=0;}}
      // Mission reward auto-payout
      if(!S.done)S.done=[];
      for(const m of MISSIONS){
        if(!S.done.includes(m.id)&&m.ck()){S.done.push(m.id);S.metal=Math.min(350+cnt('storage')*80,S.metal+m.rw);say(`✅ Görev tamam: ${m.t} (+${m.rw} Metal)`);sfx('pickup');}
      }
      // Dynamic Storms (Sandstorm / Blizzard / Solar Flare)
      if(S.storm>0){
        S.storm-=1.8;
        $('storm-bar').style.display='block';
        $('storm-bar').textContent=`⚠ ${S.stormType} (${Math.ceil(S.storm)}s)`;
        scene.fog.density=0.0092;
        if(S.storm<=0){$('storm-bar').style.display='none';scene.fog.density=0.0038;say('✅ Hava normale döndü.');}
      }else if(S.sol>=3&&Math.random()<(S.planet==='storm'?0.012:S.planet==='frozen'?0.0055:S.planet==='desert'?0.0045:0.002)){
        S.storm=16;S.stormType=S.planet==='frozen'?'TİPİ FIRTINASI':S.planet==='moon'?'GÜNEŞ PATLAMASI':'KUM FIRTINASI';
        addLog(`${S.stormType} yaşandı`);sfx('thunder');
        S.buildings.filter(b=>b.id==='solar').forEach(b=>b.dust=clamp((b.dust||0)+0.22,0,0.65));
      }
      // Periodic Live Trader Shuttle
      S.traderCd-=1.8;if(S.traderHere>0)S.traderHere-=1.8;
      if(S.traderCd<=0){S.traderCd=95;S.traderHere=22;spawnShuttle();sfx('shuttle');say('🛸 Tüccar mekiği piste indi!');addLog('Tüccar mekiği indi');}
      // Colonist Morale / Health & Med Bay bonus
      const mDelta=(S.oxy>25&&S.water>25&&S.food>25?1.2:-2.8)+acnt('med')*1.5;
      S.morale=clamp((S.morale||90)+mDelta,15,100);
      // Terraforming progress + visual oasis lake shift!
      if(S.water>60&&S.oxy>60&&S.sol>=2){
        S.terra=clamp((S.terra||0)+0.45,0,100);
        deposits.filter(d=>d.kind==='ice'&&d.oRing).forEach(d=>{d.oRing.material.opacity=clamp(S.terra/85,0,0.85);});
      }
      // History snapshot for SVG trend chart
      if(!S.hist)S.hist=[];S.hist.push({p:S.power,w:S.water,f:S.food,m:S.metal});if(S.hist.length>28)S.hist.shift();
      // Milestones check
      if(!S.mil)S.mil=[];for(const ml of MILESTONES)if(!S.mil.includes(ml.id)&&ml.ck()){S.mil.push(ml.id);addLog(`Madalya: ${ml.t}`);say(`🏆 Madalya kazanıldı: ${ml.t}`);}
      // Drone automatic cleaning bonus
      if((S.drones||0)>0){const dirty=S.buildings.find(b=>(b.dust||0)>0.1||(b.wear||0)>0.1);if(dirty){dirty.dust=Math.max(0,(dirty.dust||0)-0.25);dirty.wear=Math.max(0,(dirty.wear||0)-0.2);}}
      // Living crew XP growth, aging, births, journals & cultural norms
      if(S.crew&&S.crew.length){
        const rc=S.crew[Math.floor(Math.random()*S.crew.length)];
        if(Math.random()<0.16&&rc.xp<5)rc.xp++;
        if(Math.random()<0.04)notify(`${rc.name}: "${JOURNALS[Math.floor(Math.random()*JOURNALS.length)]}"`);
      }
      if(S.sol>1&&S.sol%10===0&&S.festSol!==S.sol){
        S.festSol=S.sol;S.morale=clamp(S.morale+15,0,100);spawn3DSparks(0,5,0,0xffd066,20);spawn3DSparks(4,6,0,0x60e8ff,20);
        notify('🎉 Kuruluş Günü Festivali! (+15 moral)');say('🎆 Kuruluş Günü Festivali kutlanıyor!');
      }
      if(S.sol>=20&&!S.tradition){S.tradition=true;notify('🏅 Yeni gelenek: Biz Hayatta Kalanlarız');say('🏅 Yeni gelenek doğdu: Biz Hayatta Kalanlarız!');}
      S.norm=S.alarmCnt>6?'Disiplinli Koloni':S.morale>85?'Rahat Koloni':'Dengeli Koloni';
      if(crisis)S.alarmCnt=(S.alarmCnt||0)+1;
      // Births (2nd generation!)
      if(S.pop<popCap()&&S.food>70&&Math.random()<0.025){
        S.pop++;syncColonists();const mom=S.crew[0]?.name||'Ayşe',dad=S.crew[1]?.name||'Kaan';
        const nm=CREW_NAMES[Math.floor(Math.random()*CREW_NAMES.length)];
        if(S.crew.length<40)S.crew.push({id:Date.now(),name:nm,role:'İşçi',xp:1,age:0,gen:2,mother:mom,father:dad,trait:Math.random()<0.2?'Madenci Kanı':null});
        S.morale=clamp(S.morale+10,0,100);notify(`👶 ${nm} doğdu (2. kuşak, ${mom} & ${dad})`);say(`👶 Yeni doğum: ${nm}! (+10 moral)`);
      }
      // Periodic Narrative & Outer-World Decision Events!
      S.evtCd=(S.evtCd||42)-1.8;
      if(S.evtCd<=0&&$('choice-modal').classList.contains('hidden')){
        S.evtCd=105;const pick=Math.floor(Math.random()*6);
        if(pick===0)showChoice('🛸 Mülteci Gemisi','Yörüngeden 4 mülteci sığınma istiyor. Kabul eder misin?',[['Kabul Et (+4 nüfus, +%30 tüketim)',()=>{S.pop=Math.min(popCap()+2,S.pop+4);syncColonists();notify('Mülteciler kabul edildi (+4 nüfus)');}],['Reddet (-10 moral)',()=>{S.morale=clamp(S.morale-10,15,100);notify('Mülteci gemisi geri çevrildi');}]]);
        else if(pick===1)showChoice('📡 Rakip Koloni','Başka bir üsten telsiz mesajı: "30 Metal ver, sana 18 Parça gönderelim."',[['Takası Kabul Et',()=>{if(S.metal>=30){S.metal-=30;S.parts+=18;notify('Rakip koloniyle takas yapıldı');}else say('30 Metal gerek');}],['Reddet',()=>say('Teklif reddedildi')]]);
        else if(pick===2)showChoice('💼 Kurumsal Sponsor','Bir şirket "120 Kredi verelim, 20 RP veri paylaş" teklifi yaptı.',[['Kabul Et (+120◈, -20RP)',()=>{if(S.rp>=20){S.rp-=20;S.credits+=120;notify('Sponsor anlaşması imzalandı');}else say('20 RP gerek');}],['Reddet',()=>say('Teklif reddedildi')]]);
        else if(pick===3)showChoice('☠ Korsan Tehdidi','Yağmacı mekik yaklaşıyor! Savunma kulesi ve muhafızlar püskürtebilir.',[['Savun!',()=>{if(cnt('defense')>0||(S.roles?.guard||0)>=2){say('🎯 Korsanlar püskürtüldü!');notify('Korsan saldırısı savuşturuldu');}else{S.metal=Math.max(0,S.metal-25);S.morale=clamp(S.morale-12,15,100);notify('Korsanlar 25 Metal çaldı!');}}]]);
        else if(pick===4)showChoice('🧬 Buzun Altında Fosil','Su çıkarıcı kadim bir iskelet buldu! Laboratuvarda inceleyelim mi?',[['İncele (+45 RP)',()=>{S.rp+=45;notify('Kadim fosil incelendi (+45 RP)');}],['Anıta Kaldır (+15 Moral)',()=>{S.morale=clamp(S.morale+15,0,100);notify('Fosil anıta yerleştirildi');}]]);
        else showChoice('📻 Gizemli Sinyal','Derin uzaydan çözülemeyen bir sinyal geldi...',[['Cevap Gönder (+35 RP)',()=>{S.rp+=35;notify('Sinyal çözüldü: "Buradayız..." (+35 RP)');}],['Sessiz Kal (+8 Moral)',()=>{S.morale=clamp(S.morale+8,0,100);notify('Sinyal sessizce kaydedildi');}]]);
      }
      // Occasional meteor or rare Meteor Shower (4 at once!)
      const _mRate=S.planet==='moon'?0.016:S.planet==='storm'?0.01:0.007;
      if(S.buildings.length>4&&Math.random()<_mRate){spawn3DMeteor();}
      else if(S.sol>=6&&(S.planet==='moon'||S.planet==='storm')&&Math.random()<0.0012){say('☄ METEOR YAĞMURU!');notify('Meteor yağmuru başladı!');for(let k=0;k<3;k++)spawn3DMeteor();}
      updateHUD();renderDock();
    }
    if(S.auto){aiT+=dt*S.speed;if(aiT>=2.6){aiT=0;aiTick()}}
  }
  if(S.paused){const _pa=now*0.000018;station.position.set(Math.cos(_pa)*142,88,Math.sin(_pa)*118);}
  updateCam();renderer.render(scene,camera);
requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();
