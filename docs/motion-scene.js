import * as THREE from './three/three.module.js';
import {createSkeleton} from './skeleton.js';
const host=document.getElementById('motion-canvas');
const film=document.querySelector('.scroll-film');
if(host&&film){
let disposed=false,frame=0,progress=0,target=0,last=0,visible=true,pose=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{host.classList.add('no-webgl');host.innerHTML=`<svg class="skeleton-fallback" viewBox="0 0 240 520" aria-hidden="true"><g fill="none" stroke="#c5e1ed" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="120" cy="54" rx="29" ry="36"/><path d="M102 83 Q120 99 138 83 M120 94V268 M65 116Q120 94 175 116 M65 116L44 214 32 299 M175 116L196 214 208 299 M83 264Q120 242 157 264L145 303H95Z M97 305L91 397 85 486 65 501 M143 305L149 397 155 486 175 501"/><path d="M120 128Q50 106 69 151Q90 171 120 165Q150 171 171 151Q190 106 120 128 M120 157Q54 134 74 178Q93 195 120 190Q147 195 166 178Q186 134 120 157 M120 186Q64 166 81 204Q96 220 120 214Q144 220 159 204Q176 166 120 186 M120 215Q78 198 87 230Q103 244 120 238Q137 244 153 230Q162 198 120 215"/><path d="M26 302L22 332M34 302L32 339M42 302L42 333M198 302L198 333M206 302L208 339M214 302L218 332"/></g><g fill="#17384b"><ellipse cx="109" cy="53" rx="8" ry="10"/><ellipse cx="131" cy="53" rx="8" ry="10"/></g></svg>`;}
if(renderer){
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;host.appendChild(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,0,18);
scene.add(new THREE.HemisphereLight(0xbde4ff,0x13252d,2.5));
function light(color,power,x,y,z){const l=new THREE.PointLight(color,power,50,1.3);l.position.set(x,y,z);scene.add(l)}
light(0xffffff,95,-4,6,7);light(0x62c9ff,100,5,1,-3);light(0x8affdb,65,-3,-4,3);
const sculpture=new THREE.Group();scene.add(sculpture);
const ivory=new THREE.MeshPhysicalMaterial({color:0xd9e8ef,roughness:.25,metalness:.22,clearcoat:1,clearcoatRoughness:.2});
const teal=new THREE.MeshPhysicalMaterial({color:0x44d4ce,roughness:.22,metalness:.35,emissive:0x09666f,emissiveIntensity:.25});
const dark=new THREE.MeshStandardMaterial({color:0x1b4050,metalness:.7,roughness:.3});
const {root:skeleton,parts:bodies}=createSkeleton(ivory,teal,dark);sculpture.add(skeleton);
const halo=new THREE.Group();scene.add(halo);
for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(3.8+i*.55,.008,5,160),new THREE.MeshBasicMaterial({color:0x477e93,transparent:true,opacity:.22}));r.rotation.set(.8+i*.3,.2+i*.4,.3);halo.add(r)}
const particles=new THREE.BufferGeometry();const coords=[];for(let i=0;i<130;i++){coords.push(Math.sin(i*127.1)*11,Math.cos(i*311.7)*8,Math.sin(i*74.7)*7-5)}particles.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));scene.add(new THREE.Points(particles,new THREE.PointsMaterial({color:0x8dd9ff,size:.018,transparent:true,opacity:.5})));
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
function update(){const r=film.getBoundingClientRect();target=clamp(-r.top/(film.offsetHeight-innerHeight));visible=r.bottom>0&&r.top<innerHeight;}
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();update();}
function draw(t){if(disposed)return;frame=requestAnimationFrame(draw);if(document.hidden||!visible)return; if(t-last<32)return;last=t;
const frozen=reduced.matches||document.documentElement.dataset.motionPaused==='true';progress=frozen?target:progress+(target-progress)*.095;
const p=progress,mobile=innerWidth<760;const a=clamp(1-p*4.6),b=clamp(1-Math.abs(p-.47)/.2),c=clamp((p-.68)/.16);
film.style.setProperty('--intro',a);film.style.setProperty('--detail',b);film.style.setProperty('--rebuild',c);film.style.setProperty('--intro-y',`${-p*100}px`);film.style.setProperty('--progress',`${target*100}%`);
if(!frozen)pose=p;const q=reduced.matches?0:pose;
const finalCopy=document.querySelector(".film-rebuild");finalCopy.inert=c<.5;
// Mobile: separate earlier over less scroll, hold for reading, then reassemble.
const explode=mobile
 ? (q<.28?Math.sin(clamp((q-.10)/.18)*Math.PI/2):q<.52?1:Math.cos(clamp((q-.52)/.31)*Math.PI/2))
 : Math.sin(clamp((q-.21)/.62)*Math.PI);
sculpture.rotation.set(.025,-.18+q*Math.PI*2,Math.sin(q*Math.PI*2)*.06);
const scale=mobile? .76:1.0;sculpture.scale.setScalar(scale*(1+Math.sin(q*Math.PI)*.08));
sculpture.position.x=mobile?0:(q<.65?-Math.sin(Math.min(q/.4,1)*Math.PI/2)*2.9:-2.9+Math.min((q-.65)/.25,1)*5.8);sculpture.position.y=mobile?-1.6:0;
bodies.forEach((g,i)=>{const o=g.userData;g.position.set(o.x+o.dx*explode,o.y+o.dy*explode,o.z+o.dz*explode);g.rotation.y=Math.sin(i*.4)*explode*.12;});
if(!frozen)halo.rotation.y=q*2+t*.000025;halo.rotation.z=q*.6;
camera.position.z=mobile?20:17;renderer.render(scene,camera);
}
const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;});io.observe(film);
addEventListener('resize',resize);addEventListener('scroll',update,{passive:true});resize();frame=requestAnimationFrame(draw);
addEventListener('meyer-dispose',()=>{disposed=true;cancelAnimationFrame(frame);removeEventListener('resize',resize);removeEventListener('scroll',update);io.disconnect();scene.traverse(o=>{o.geometry?.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});renderer.dispose();renderer.domElement.remove()},{once:true});
}else{film.classList.add('static-film');}
}
