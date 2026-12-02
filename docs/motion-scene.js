import * as THREE from './three/three.module.js';
import {loadVascularAnatomy} from './vascular-anatomy.js?v=synced1';
const host=document.getElementById('motion-canvas');
const film=document.querySelector('.scroll-film');
if(host&&film){
let disposed=false,failed=false,frame=0,progress=0,visible=true,pose=0,modelReady=false,layers=[],started=false,startedAt=0,locked=false,touchY=0,previousOverflow='';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch{host.classList.add('no-webgl');host.textContent='المجسّم ثلاثي الأبعاد غير متاح على هذا الجهاز.';}
if(renderer){
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.35:1.75));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;host.appendChild(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,0,18);
scene.add(new THREE.HemisphereLight(0xe7efff,0x171515,.85));
function light(color,power,x,y,z){const l=new THREE.PointLight(color,power,50,1.3);l.position.set(x,y,z);scene.add(l)}
light(0xfff1dd,65,-4,5,7);light(0x8bbde8,55,5,2,-4);light(0xffffff,18,2,-2,6);
const sculpture=new THREE.Group();scene.add(sculpture);
const ivory=new THREE.MeshStandardMaterial({color:0xe8dfcc,roughness:.62,metalness:0,side:THREE.DoubleSide});
let skeleton=null;
const status=document.createElement('div');status.className='model-loading';status.setAttribute('role','status');status.textContent='جارٍ تجهيز المجسّم التشريحي…';host.after(status);
function showFailure(){if(disposed||failed)return;failed=true;unlockScroll();started=true;cancelAnimationFrame(frame);frame=0;host.dataset.model='unavailable';host.dataset.animation='unavailable';status.textContent='تعذر تحميل المجسّم الآن. ';const retry=document.createElement('button');retry.type='button';retry.textContent='إعادة المحاولة';retry.addEventListener('click',()=>location.reload());status.appendChild(retry)}
const loadTimer=setTimeout(showFailure,16000);
loadVascularAnatomy(ivory,()=>schedule()).then(model=>{
 if(disposed||failed){model.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});return;}
 skeleton=model.root;layers=model.layers;sculpture.add(skeleton);host.dataset.model='skeleton';status.textContent='جارٍ تجهيز العضلات والشرايين والأوردة…';schedule();
 model.ready.then(()=>{
  if(disposed||failed)return;
  clearTimeout(loadTimer);status.remove();host.dataset.model='vascular-anatomy';modelReady=true;schedule();
 }).catch(()=>{clearTimeout(loadTimer);showFailure()});
}).catch(()=>{clearTimeout(loadTimer);showFailure()});
const halo=new THREE.Group();scene.add(halo);
for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(3.8+i*.55,.008,5,160),new THREE.MeshBasicMaterial({color:0x477e93,transparent:true,opacity:.22}));r.rotation.set(.8+i*.3,.2+i*.4,.3);halo.add(r)}
const particles=new THREE.BufferGeometry();const coords=[];for(let i=0;i<130;i++){coords.push(Math.sin(i*127.1)*11,Math.cos(i*311.7)*8,Math.sin(i*74.7)*7-5)}particles.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));scene.add(new THREE.Points(particles,new THREE.PointsMaterial({color:0x8dd9ff,size:.018,transparent:true,opacity:.5})));
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
function schedule(){if(!disposed&&!failed&&!frame&&(visible||locked)&&!document.hidden)frame=requestAnimationFrame(draw)}
function canStart(){const r=film.getBoundingClientRect();return !started&&r.bottom>0&&r.top<innerHeight&&!reduced.matches&&document.documentElement.dataset.motionPaused!=='true'}
function start(){if(started||!canStart())return;started=true;locked=true;previousOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';schedule()}
function unlockScroll(){if(!locked)return;locked=false;document.documentElement.style.overflow=previousOverflow}
function onWheel(e){if(locked){e.preventDefault();return}if(e.deltaY>0&&canStart()){e.preventDefault();start()}}
function onTouchStart(e){touchY=e.touches[0]?.clientY??0}
function onTouchMove(e){if(locked){e.preventDefault();return}if(touchY-(e.touches[0]?.clientY??touchY)>12&&canStart()){e.preventDefault();start()}}
function onKeyDown(e){if(locked&&['ArrowDown','ArrowUp','PageDown','PageUp',' ','End','Home'].includes(e.key)){e.preventDefault();return}if(['ArrowDown','PageDown',' ','End'].includes(e.key)&&canStart()){e.preventDefault();start()}}
function onAnchorClick(e){if(locked&&e.target.closest('a[href^="#"]'))e.preventDefault()}
function update(){const r=film.getBoundingClientRect();visible=r.bottom>0&&r.top<innerHeight;schedule();}
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.35:1.75));renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();update();}
function draw(t){frame=0;if(disposed)return;
const frozen=reduced.matches||document.documentElement.dataset.motionPaused==='true';if(!frozen&&modelReady&&started){if(!startedAt)startedAt=t;progress=clamp((t-startedAt)/6000);}
if(document.hidden||(!visible&&!locked))return;
const p=progress,mobile=innerWidth<760;const a=clamp(1-p*4.6),b=clamp(1-Math.abs(p-.47)/.2),c=clamp((p-.68)/.16);
film.style.setProperty('--intro',a);film.style.setProperty('--detail',b);film.style.setProperty('--rebuild',c);film.style.setProperty('--intro-y',`${-p*100}px`);host.dataset.animation=progress>=.999?'complete':started?(modelReady?'playing':'loading'):'ready';host.dataset.progress=progress.toFixed(4);
if(!frozen)pose=p;const q=reduced.matches?0:pose;
const finalCopy=document.querySelector(".film-rebuild");finalCopy.inert=c<.5;
// One downward scroll starts a complete, uninterrupted sequence.
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
sculpture.rotation.set(0,-q*Math.PI*2,0);
sculpture.scale.setScalar(mobile?.72:1);
sculpture.position.set(mobile?0:(q<.65?-smooth(q/.4)*2.9:-2.9+smooth((q-.65)/.25)*5.8),mobile?-1.45:0,0);
if(layers.length){
 const vascular=smooth((q-.45)/.4),muscle=.68*smooth((q-.12)/.32);
 layers.forEach((mesh,i)=>{const opacity=i===0?1:i===3?muscle:vascular;mesh.visible=opacity>.005;mesh.material.transparent=opacity<.999;mesh.material.opacity=opacity;mesh.material.depthWrite=opacity>.95;});
}
halo.rotation.y=q*2;halo.rotation.z=q*.6;
camera.position.z=mobile?20:17;renderer.render(scene,camera);
if(progress>=1)unlockScroll();
if(!frozen&&modelReady&&started&&progress<1)schedule();
}
const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;schedule();});io.observe(film);
addEventListener('resize',resize);addEventListener('scroll',update,{passive:true});addEventListener('visibilitychange',schedule);addEventListener('wheel',onWheel,{passive:false});addEventListener('touchstart',onTouchStart,{passive:true});addEventListener('touchmove',onTouchMove,{passive:false});addEventListener('keydown',onKeyDown);document.addEventListener('click',onAnchorClick,true);resize();window.__meyerMotionReady=true;if(window.__meyerFirstScroll)start();schedule();
addEventListener('meyer-dispose',()=>{clearTimeout(loadTimer);status.remove();unlockScroll();disposed=true;cancelAnimationFrame(frame);removeEventListener('resize',resize);removeEventListener('scroll',update);removeEventListener('visibilitychange',schedule);removeEventListener('wheel',onWheel);removeEventListener('touchstart',onTouchStart);removeEventListener('touchmove',onTouchMove);removeEventListener('keydown',onKeyDown);document.removeEventListener('click',onAnchorClick,true);io.disconnect();scene.traverse(o=>{o.geometry?.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});renderer.dispose();renderer.domElement.remove()},{once:true});
}else{window.__meyerMotionReady=true;film.classList.add('static-film');}
}
