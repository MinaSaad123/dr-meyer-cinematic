import * as THREE from './three/three.module.js';
import {GLTFLoader} from './three/GLTFLoader.js';
import {MeshoptDecoder} from './three/meshopt_decoder.mjs';
// Z-Anatomy / BodyParts3D. See models/VASCULAR-ATTRIBUTION.md.
const names=['aligned-skeleton','arteries','veins','muscles'];
const base=new URL('./models/',import.meta.url);

export async function loadVascularAnatomy(boneMaterial,onLayer=()=>{}){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const root=new THREE.Group(),layers=[];
 const materials=[boneMaterial,new THREE.MeshStandardMaterial({color:0xde3345,roughness:.36}),new THREE.MeshStandardMaterial({color:0x246bd9,roughness:.38}),new THREE.MeshStandardMaterial({color:0x98493f,roughness:.65,transparent:true,depthWrite:false,side:THREE.FrontSide})];

 async function readLayer(i){
  const url=new URL(`${names[i]}-fast.glb`,base);
  let error;
  for(let attempt=0;attempt<2;attempt++){
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),9000);
   try{
    const response=await fetch(url,{signal:controller.signal,cache:attempt?'reload':'force-cache'});
    if(!response.ok)throw new Error(`Model request failed: ${response.status}`);
    const bytes=await response.arrayBuffer();
    clearTimeout(timer);
    return await loader.parseAsync(bytes,base.href);
   }catch(e){error=e;clearTimeout(timer)}
  }
  throw error;
 }

 function addLayer(g,i){
  let mesh=null;
  g.scene.traverse(o=>{if(o.isMesh){mesh=o;o.material?.dispose();o.material=materials[i]}});
  if(!mesh)throw new Error(`No geometry in ${names[i]}`);
  root.add(g.scene);layers[i]=mesh;onLayer(i,mesh);
 }

 const skeleton=await readLayer(0);
 skeleton.scene.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(skeleton.scene);
 const center=box.getCenter(new THREE.Vector3());
 const scale=8/box.getSize(new THREE.Vector3()).y;
 root.scale.setScalar(scale);
 root.position.copy(center).multiplyScalar(-scale);
 addLayer(skeleton,0);
 // Paint the skeleton first; load the other anatomy only after the first frame.
 requestAnimationFrame(()=>{
  Promise.allSettled(names.slice(1).map((_,index)=>readLayer(index+1))).then(results=>{
   results.forEach((result,index)=>{if(result.status==='fulfilled')try{addLayer(result.value,index+1)}catch(error){console.error(error)}});
  });
 });
 return {root,layers};
}
