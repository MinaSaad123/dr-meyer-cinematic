import * as THREE from './three/three.module.js';
// Stylized human skeleton, made locally; not a diagnostic anatomical model.
export function createSkeleton(ivory,teal,dark){
 const root=new THREE.Group(),parts=[];
 const sphere=new THREE.SphereGeometry(1,20,16);
 function ellipsoid(parent,x,y,z,sx,sy,sz,material=ivory){const m=new THREE.Mesh(sphere,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 function tube(parent,points,r=.055,material=ivory){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(curve,28,r,8,false),material);parent.add(m);return m;}
 function bone(parent,a,b,r=.075){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),axis=bv.clone().sub(av);const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.8,r,axis.length(),12),ivory);m.position.copy(av).add(bv).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());parent.add(m);ellipsoid(parent,...a,r*1.5,r*1.3,r*1.4);ellipsoid(parent,...b,r*1.6,r*1.3,r*1.4);}
 function part(name,x,y,z,dx,dy,dz){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);g.userData={x,y,z,dx,dy,dz};root.add(g);parts.push(g);return g;}
 const head=part('skull',0,3.32,.03,0,.7,.2);
 ellipsoid(head,0,.16,0,.47,.56,.4);ellipsoid(head,0,-.17,.12,.36,.25,.31);
 // Recessed eye sockets and nasal cavity face the camera along positive Z.
 for(const s of [-1,1]){ellipsoid(head,s*.185,.01,.355,.132,.145,.065,dark);ellipsoid(head,s*.32,-.15,.25,.11,.1,.1);}
 ellipsoid(head,0,-.17,.405,.068,.10,.03,dark);
 tube(head,[[-.31,-.14,.18],[-.31,-.40,.24],[0,-.47,.34],[.31,-.40,.24],[.31,-.14,.18]],.075);
 for(let i=0;i<8;i++)ellipsoid(head,(i-3.5)*.058,-.31,.382,.025,.045,.025);
 const trunk=part('ribcage',0,1.65,0,0,.18,.12);
 for(let i=0;i<9;i++){
 const y=.85-i*.18,w=.55+Math.sin((i+1)/10*Math.PI)*.36;
 for(const s of [-1,1])tube(trunk,[[s*.1,y,-.20],[s*w*.72,y+.03,-.33],[s*w,y-.08,-.03],[s*w*.82,y-.23,.36],[s*.15,y-.28,.48]],.047);
 }
 bone(trunk,[0,.64,.47],[0,-.56,.46],.07);
 for(const s of [-1,1]){tube(trunk,[[0,.86,.28],[s*.4,1.01,.18],[s*.87,.91,.04],[s*1.05,.79,-.02]],.065);ellipsoid(trunk,s*.65,.47,-.28,.29,.39,.065);}
 const spine=part('vertebral-column',0,1.25,-.21,0,0,-.35);
 for(let i=0;i<20;i++){const y=1.6-i*.147;ellipsoid(spine,0,y,Math.sin(i*.2)*.09,.14,.065,.12);ellipsoid(spine,0,y-.071,Math.sin(i*.2)*.09,.11,.018,.10,teal);}
 const pelvis=part('pelvis',0,-.43,0,0,-.15,-.05);
 for(const s of [-1,1]){ellipsoid(pelvis,s*.4,.18,-.10,.32,.36,.14);tube(pelvis,[[s*.18,.36,0],[s*.59,.31,.02],[s*.62,-.06,.12],[s*.39,-.34,.20],[s*.12,-.21,.25],[s*.18,.08,.13]],.10);}
 bone(pelvis,[-.15,-.24,.18],[.15,-.24,.18],.07);
 for(const s of [-1,1]){
 const arm=part(s<0?'right-arm':'left-arm',s*1.02,2.38,0,s*.65,.1,0);
 ellipsoid(arm,0,0,0,.17,.16,.17,teal);
 bone(arm,[s*.06,-.1,0],[s*.26,-1.19,.04],.085);
 ellipsoid(arm,s*.26,-1.23,.04,.115,.11,.11,teal);
 bone(arm,[s*.22,-1.34,.02],[s*.42,-2.33,.1],.045);bone(arm,[s*.35,-1.33,.07],[s*.55,-2.3,.09],.045);
 const hand=part(s<0?'right-hand':'left-hand',s*1.52,-.04,.1,s*.75,-.12,.1);
 for(let f=0;f<4;f++){const x=(f-1.5)*.083;bone(hand,[x,0,0],[x,-.26,.02],.025);const len=.26-Math.abs(f-1)*.04;bone(hand,[x,-.29,.02],[x+s*.015,-.29-len,.055],.022);bone(hand,[x+s*.015,-.31-len,.055],[x+s*.025,-.43-len,.10],.019);}
 bone(hand,[-s*.15,-.02,.03],[-s*.25,-.19,.12],.028);bone(hand,[-s*.25,-.19,.12],[-s*.28,-.34,.15],.023);
 const leg=part(s<0?'right-leg':'left-leg',s*.43,-.77,0,s*.32,-.42,0);
 ellipsoid(leg,0,0,0,.15,.15,.15,teal);bone(leg,[0,-.06,0],[s*.02,-1.37,.05],.10);ellipsoid(leg,s*.02,-1.44,.14,.13,.13,.08);ellipsoid(leg,s*.02,-1.48,0,.13,.07,.13,teal);
 bone(leg,[s*.00,-1.57,0],[s*.02,-2.85,.02],.072);bone(leg,[s*.17,-1.58,-.04],[s*.14,-2.84,.02],.037);
 const foot=part(s<0?'right-foot':'left-foot',s*.48,-3.69,.08,s*.4,-.6,.12);
 ellipsoid(foot,0,-.02,0,.14,.12,.21);for(let f=0;f<5;f++){const x=(f-2)*.065;bone(foot,[x,0,.05],[x,-.05,.36],.026);bone(foot,[x,-.05,.38],[x,-.07,.53-Math.abs(f-1)*.035],.024);}
 }
 return {root,parts};
}
