import * as THREE from './three/three.module.js';
import {GLTFLoader} from './three/GLTFLoader.js';
import {DRACOLoader} from './three/DRACOLoader.js';
import {mergeGeometries} from './three/BufferGeometryUtils.js';
// Z-Anatomy / BodyParts3D. See models/VASCULAR-ATTRIBUTION.md.
export async function loadVascularAnatomy(boneMaterial){
 const draco=new DRACOLoader().setDecoderPath(new URL('./draco/',import.meta.url).href);
 const loader=new GLTFLoader().setDRACOLoader(draco);
 try {
 const files=['aligned-skeleton','arteries','veins','muscles'];
 const loaded=await Promise.all(files.map(n=>loader.loadAsync(new URL(`./models/${n}.glb`,import.meta.url).href)));
 loaded.forEach(g=>g.scene.updateMatrixWorld(true));
 const box=new THREE.Box3().setFromObject(loaded[0].scene),center=box.getCenter(new THREE.Vector3());
 const scale=8/box.getSize(new THREE.Vector3()).y;
 const transform=new THREE.Matrix4().makeScale(scale,scale,scale).multiply(new THREE.Matrix4().makeTranslation(-center.x,-center.y,-center.z));
 const materials=[boneMaterial,new THREE.MeshPhysicalMaterial({color:0xde3345,roughness:.36,clearcoat:.3}),new THREE.MeshPhysicalMaterial({color:0x246bd9,roughness:.38,clearcoat:.3}),new THREE.MeshPhysicalMaterial({color:0x98493f,roughness:.65,transparent:true,depthWrite:false,side:THREE.FrontSide})];
 const root=new THREE.Group(),layers=[];
 loaded.forEach((g,i)=>{
  const geometries=[];
  g.scene.traverse(o=>{if(!o.isMesh)return;let geo=o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(transform,o.matrixWorld));if(geo.index){const expanded=geo.toNonIndexed();geo.dispose();geo=expanded;}for(const key of Object.keys(geo.attributes))if(!['position','normal'].includes(key))geo.deleteAttribute(key);if(!geo.attributes.normal)geo.computeVertexNormals();geometries.push(geo);o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});
  const geometry=mergeGeometries(geometries);geometries.forEach(g=>g.dispose());
  const mesh=new THREE.Mesh(geometry,materials[i]);mesh.name=files[i];root.add(mesh);layers.push(mesh);
 });
 return {root,layers};
 } finally {draco.dispose();}
}
