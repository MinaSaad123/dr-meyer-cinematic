import * as THREE from './three/three.module.js';
import {GLTFLoader} from './three/GLTFLoader.js';
import {DRACOLoader} from './three/DRACOLoader.js';
import {mergeGeometries} from './three/BufferGeometryUtils.js';
// Z-Anatomy / BodyParts3D. See models/VASCULAR-ATTRIBUTION.md.
export async function loadVascularAnatomy(boneMaterial,onLayer=()=>{}){
 const draco=new DRACOLoader().setDecoderPath(new URL('./draco/',import.meta.url).href);
 const loader=new GLTFLoader().setDRACOLoader(draco);
 const files=['aligned-skeleton','arteries','veins','muscles'];
 const requests=files.map(n=>loader.loadAsync(new URL(`./models/${n}.glb`,import.meta.url).href));
 const skeleton=await requests[0].catch(error=>{Promise.allSettled(requests.slice(1)).then(()=>draco.dispose());throw error});
 skeleton.scene.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(skeleton.scene),center=box.getCenter(new THREE.Vector3());
 const scale=8/box.getSize(new THREE.Vector3()).y;
 const transform=new THREE.Matrix4().makeScale(scale,scale,scale).multiply(new THREE.Matrix4().makeTranslation(-center.x,-center.y,-center.z));
 const materials=[boneMaterial,new THREE.MeshStandardMaterial({color:0xde3345,roughness:.36}),new THREE.MeshStandardMaterial({color:0x246bd9,roughness:.38}),new THREE.MeshStandardMaterial({color:0x98493f,roughness:.65,transparent:true,depthWrite:false,side:THREE.FrontSide})];
 const root=new THREE.Group(),layers=[];
 function addLayer(g,i){
  g.scene.updateMatrixWorld(true);
  const geometries=[];
  g.scene.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry;geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(transform,o.matrixWorld));for(const key of Object.keys(geo.attributes))if(!['position','normal'].includes(key))geo.deleteAttribute(key);if(!geo.attributes.normal)geo.computeVertexNormals();geometries.push(geo);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});
  const geometry=mergeGeometries(geometries);geometries.forEach(g=>g.dispose());
  if(!geometry)throw new Error(`Unable to merge ${files[i]} geometry`);
  const mesh=new THREE.Mesh(geometry,materials[i]);mesh.name=files[i];root.add(mesh);layers[i]=mesh;
  onLayer(i,mesh);
 }
 addLayer(skeleton,0);
 Promise.allSettled(requests.slice(1)).then(results=>{
  results.forEach((result,i)=>{if(result.status==='fulfilled')try{addLayer(result.value,i+1)}catch(error){console.error(error)}});
  draco.dispose();
 });
 return {root,layers};
}
