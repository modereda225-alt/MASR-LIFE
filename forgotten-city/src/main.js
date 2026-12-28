import * as THREE from 'three';

const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;

const scene=new THREE.Scene();scene.background=new THREE.Color(0x161b20);scene.fog=new THREE.FogExp2(0x222329,.027);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,180);
const hemi=new THREE.HemisphereLight(0x9aacc2,0x38291d,1.25);scene.add(hemi);
const moon=new THREE.DirectionalLight(0xffd5a0,2.2);moon.position.set(-12,22,8);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
const warm=new THREE.PointLight(0xff9b45,32,24);warm.position.set(1.5,4,-8);scene.add(warm);
const groundMat=new THREE.MeshStandardMaterial({color:0x49443c,roughness:1});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

const mat=(color,roughness=.88,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const stone=[mat(0x776b5a),mat(0x625b51),mat(0x8b765e),mat(0x4b4b49)];
const dark=mat(0x211f1b),wood=mat(0x443026),glass=mat(0x17232a,.28,.3);
function box(parent,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function building(x,z,w,h,d,seed=0){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const m=stone[Math.abs(seed)%stone.length];box(g,0,h/2,0,w,h,d,m);
 for(let y=1.25;y<h-.4;y+=1.65){for(let xx=-w/2+.65;xx<w/2-.35;xx+=1.45){const win=box(g,xx,y,d/2+.012,.52,.82,.04,glass);box(g,xx,y+.48,d/2+.05,.7,.09,.12,dark);box(g,xx,y-.48,d/2+.05,.7,.09,.12,dark);}}
 box(g,0,h+.08,0,w+.25,.18,d+.25,dark);
 if(seed%3===0){box(g,0,h+.55,0,w*.62,.75,d*.62,m);box(g,0,h+1.02,0,w*.7,.12,d*.7,dark)}
 return g;
}
// كثافة المدينة وتكوين أزقة متعرجة
for(let row=-5;row<=5;row++){for(let col=-5;col<=5;col++){if(Math.abs(col)<=1&&Math.abs(row)<=1)continue;const x=col*8.5+(Math.sin(row*2+col)*1.4),z=row*8.5; if(Math.abs(x)<5.5)continue;building(x,z,5.2+((row+col+20)%3),5.5+((row*col+70)%4)*1.4,5.6,row*7+col+70)}}
for(let i=0;i<24;i++){const x=(Math.random()-.5)*64,z=(Math.random()-.5)*64;if(Math.abs(x)<5&&Math.abs(z)<5)continue;const b=box(scene,x,.25,z,.25,.5,.25,mat(0x3b3025));b.rotation.y=Math.random()*3;}
// أبواب وأقواس وأعمدة في الشارع
for(let z=-22;z<=22;z+=11){box(scene,-3.2,1.6,z,.35,3.2,.35,mat(0x98836a));box(scene,3.2,1.6,z,.35,3.2,.35,mat(0x98836a));box(scene,0,3.25,z,6.8,.38,.5,mat(0x76634d));}
const dustGeo=new THREE.BufferGeometry(),dustCount=700,dustPos=new Float32Array(dustCount*3);
for(let i=0;i<dustCount;i++){dustPos[i*3]=(Math.random()-.5)*70;dustPos[i*3+1]=Math.random()*13;dustPos[i*3+2]=(Math.random()-.5)*70}
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xd8b986,size:.045,transparent:true,opacity:.5}));scene.add(dust);

// شخصية اللاعب: جسم وكتفان ورأس وعباءة داكنة
const player=new THREE.Group();scene.add(player);player.position.set(0,0,5);
const coat=mat(0x242a2c),skin=mat(0x9b7658),metal=mat(0x5d6260,.35,.65);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.8,5,8),coat);torso.position.y=1.25;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.29,16,12),skin);head.position.y=2.05;head.castShadow=true;player.add(head);
const hood=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12,0,Math.PI*2,0,Math.PI*.58),coat);hood.position.y=2.12;player.add(hood);
for(const s of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.63,4,7),coat);arm.position.set(s*.52,1.25,0);arm.rotation.z=s*.18;player.add(arm);const boot=new THREE.Mesh(new THREE.BoxGeometry(.28,.22,.48),dark);boot.position.set(s*.23,.12,-.05);player.add(boot)}
const lantern= new THREE.PointLight(0xffa64b,5,9);lantern.position.set(.5,1.35,.4);player.add(lantern);
const keys={};let active=false,walk=0,sceneIndex=0;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function bindButton(id,k){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>keys[k]=false))}
bindButton('forward','w');bindButton('back','s');bindButton('left','a');bindButton('right','d');
const stick=document.querySelector('#stick'),nub=stick.querySelector('i');let stickId=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});
function moveStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),scale=Math.min(1,42/(len||1));nub.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;keys.w=dy<-12;keys.s=dy>12;keys.a=dx<-12;keys.d=dx>12}
function resetStick(){stickId=null;nub.style.transform='';keys.w=keys.s=keys.a=keys.d=false}
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>stick.addEventListener(ev,resetStick));

let audioCtx=null,master=null,muted=false,ambientNodes=[],sceneTone=null;
function startAudio(){if(audioCtx){audioCtx.resume();return}audioCtx=new (window.AudioContext||window.webkitAudioContext)();master=audioCtx.createGain();master.gain.value=.34;master.connect(audioCtx.destination);
 const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();osc.type='sawtooth';osc.frequency.value=55;filter.type='lowpass';filter.frequency.value=115;gain.gain.value=.055;osc.connect(filter).connect(gain).connect(master);osc.start();ambientNodes.push(osc);sceneTone=osc;
 const lfo=audioCtx.createOscillator(),lg=audioCtx.createGain();lfo.frequency.value=.12;lg.gain.value=22;lfo.connect(lg).connect(filter.frequency);lfo.start();ambientNodes.push(lfo);
 const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.12;
 const src=audioCtx.createBufferSource(),ng=audioCtx.createGain(),lp=audioCtx.createBiquadFilter();src.buffer=buffer;src.loop=true;lp.type='lowpass';lp.frequency.value=480;ng.gain.value=.11;src.connect(lp).connect(ng).connect(master);src.start();ambientNodes.push(src);
}
function changeMusicScene(index){if(!audioCtx||!sceneTone)return;const notes=[55,65.4,73.4,49,58.3];sceneTone.frequency.setTargetAtTime(notes[Math.abs(index)%notes.length],audioCtx.currentTime,1.8);if(master)master.gain.setTargetAtTime(muted?0:(.30+Math.abs(index%3)*.025),audioCtx.currentTime,1.4)}
function setMute(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.34,audioCtx.currentTime,.12);document.querySelector('#mute').textContent=muted?'🔇':'🔊'}
document.querySelector('#mute').addEventListener('click',setMute);
const intro=document.querySelector('#intro'),progress=document.querySelector('#progress'),skip=document.querySelector('#skip'),start=document.querySelector('#start');let introStart=0,introFrame=0;
function finishIntro(){if(!active){active=true;startAudio();intro.classList.add('out');document.querySelector('#hud').hidden=false;document.querySelector('#mission').hidden=false;document.querySelector('#controls').hidden=false;document.querySelector('#hint').hidden=false;setTimeout(()=>document.querySelector('#hint').hidden=true,6500)}}
start.addEventListener('click',finishIntro);skip.addEventListener('click',finishIntro);
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 if(!active){const a=t*.11;camera.position.set(Math.sin(a)*19,8+Math.sin(t*.3)*1.2,Math.cos(a)*19);camera.lookAt(0,2,0);progress.style.width=Math.min(100,t/18*100)+'%';if(t>3)skip.hidden=false;if(t>18)finishIntro()}
 else {let dx=0,dz=0;if(keys.w||keys.arrowup)dz-=1;if(keys.s||keys.arrowdown)dz+=1;if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;const moving=dx||dz;if(moving){const l=Math.hypot(dx,dz);dx/=l;dz/=l;const speed=dt*4.1;player.position.x+=dx*speed;player.position.z+=dz*speed;player.rotation.y=Math.atan2(dx,dz);walk+=dt*9;torso.position.y=1.25+Math.sin(walk)*.035}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-34,34);player.position.z=THREE.MathUtils.clamp(player.position.z,-34,34);
 const target=new THREE.Vector3(player.position.x,player.position.y+2.4,player.position.z+6.4);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x,1.35,player.position.z);
 const idx=Math.floor((player.position.x+34)/14);if(idx!==sceneIndex){sceneIndex=idx;document.querySelector('#zone').textContent=['الحي القديم','سوق الظلال','بوابة المعبد','الأزقة المنسية','ساحة القلعة'][Math.abs(idx)%5];changeMusicScene(idx)}
 }
 dust.rotation.y=t*.012;renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
