import * as THREE from './three/three.module.js';
import {GLTFLoader} from './three/GLTFLoader.js';
import {mergeGeometries} from './three/BufferGeometryUtils.js';
// BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan.
// Source, unchanged mesh asset, license and adaptation notes: models/ATTRIBUTION.md.
export async function loadAnatomicalSkeleton(material,cartilage){
 const gltf=await new GLTFLoader().loadAsync(new URL('./models/skeleton.glb',import.meta.url).href);
 const source=gltf.scene;source.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(source),center=box.getCenter(new THREE.Vector3()),height=box.getSize(new THREE.Vector3()).y;
 const scale=8/height;
 const transform=new THREE.Matrix4().makeScale(scale,scale,scale).multiply(new THREE.Matrix4().makeTranslation(-center.x,-center.y,-center.z));
 const groups=new Map();let sourceMeshes=0,triangles=0;
 source.traverse(mesh=>{
  if(!mesh.isMesh)return;sourceMeshes++;
  const geometry=mesh.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(transform,mesh.matrixWorld));
  for(const a of Object.keys(geometry.attributes))if(a!=='position'&&a!=='normal')geometry.deleteAttribute(a);
  if(!geometry.attributes.normal)geometry.computeVertexNormals();
  geometry.computeBoundingBox();const c=geometry.boundingBox.getCenter(new THREE.Vector3());const n=mesh.name.toLowerCase();
  let region;
  if(/disc|vertebra|atlas-c1|axis-c2/.test(n))region='spine';
  else if(/rib|sternum|costal/.test(n))region='thorax';
  else if(/sacrum|hip-bone/.test(n))region='pelvis';
  else if(/clavicle|scapula/.test(n))region='shoulder';
  else if(c.y>2.65)region='skull';
  else if(/humerus|radius|ulna/.test(n))region='arm';
  else if(/femur|patella|tibia|fibula/.test(n))region='leg';
  else if(c.y<-3.1)region='foot';
  else region='hand';
  const side=/^(left|right)-/.exec(n)?.[1]||'';
  const soft=/disc|cartilage/.test(n);
  const key=[region,side,soft?'cartilage':'bone'].join('-');
  if(!groups.has(key))groups.set(key,{geometries:[],region,side,soft});
  groups.get(key).geometries.push(geometry);triangles+=(geometry.index?.count||geometry.attributes.position.count)/3;
 });
 const root=new THREE.Group(),parts=[];
 for(const [name,{geometries,region,side,soft}] of groups){
  const geometry=mergeGeometries(geometries,false);if(!geometry)throw Error('Skeleton geometry merge failed');
  geometries.forEach(g=>g.dispose());geometry.computeBoundingBox();const c=geometry.boundingBox.getCenter(new THREE.Vector3());geometry.translate(-c.x,-c.y,-c.z);
  const mesh=new THREE.Mesh(geometry,soft?cartilage:material);mesh.name=name;mesh.position.copy(c);
  const direction=side==='left'?1:side==='right'?-1:Math.sign(c.x);
  const dx=region==='arm'||region==='hand'?direction*.85:region==='leg'||region==='foot'?direction*.42:region==='thorax'?direction*.18:0;
  const dy=region==='skull'?.65:region==='foot'?-.55:region==='leg'?-.35:region==='thorax'?.13:0;
  mesh.userData={x:c.x,y:c.y,z:c.z,dx,dy,dz:region==='spine'?-.48:region==='skull'?.12:0};root.add(mesh);parts.push(mesh);
 }
 source.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}});
 root.userData={sourceMeshes,triangles,drawCalls:parts.length};return {root,parts};
}
