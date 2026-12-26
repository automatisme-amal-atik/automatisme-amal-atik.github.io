// Outils communs aux deux vues 3D : rendu, lumière d'atelier, matières, étiquettes, qualité adaptative.
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
export {THREE};
export const sombre=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
export const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
let graine=7;const alea=()=>(graine=graine*16807%2147483647)/2147483647;
const grain=(w,h,f)=>{const t=toile(w,h,f);t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export const brosse=(rx,ry)=>{const t=grain(256,256,(g,w,h)=>{g.fillStyle='#9a9a9a';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=110+alea()*90|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(alea()*w-60,alea()*h,60+alea()*200,1)}});t.repeat.set(rx,ry);return t};
export const beton=()=>{const t=toile(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=200+alea()*55|0;g.fillStyle=`rgba(${v},${v},${v},.5)`;const r=alea()*3;g.fillRect(alea()*w,alea()*h,r,r)}g.strokeStyle='rgba(120,120,120,.35)';g.lineWidth=2;g.strokeRect(0,0,w,h)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(12,12);return t};
export function studio(hote,o){
  hote.querySelector('p')?.remove();
  const ren=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});let ratio=Math.min(2,devicePixelRatio||1);ren.setPixelRatio(ratio);
  ren.toneMapping=THREE.NeutralToneMapping;ren.toneMappingExposure=1.05;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;hote.append(ren.domElement);
  const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(ren);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;pm.dispose();
  const cam=new THREE.PerspectiveCamera(34,1000/820,.1,90),ctl=new OrbitControls(cam,ren.domElement);ctl.enableDamping=true;ctl.minDistance=o.min;ctl.maxDistance=o.max;if(o.sol)ctl.maxPolarAngle=1.5;
  const sol=new THREE.DirectionalLight(0xfff6e8,2.1);sol.position.set(...o.lum);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-8,right:8,top:9,bottom:-7});sol.shadow.bias=-.0005;sol.shadow.normalBias=.02;sol.shadow.radius=4;scene.add(sol);
  const M=(c,p={})=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:0,...p});
  const boite=(a,b,c,r=.03)=>new RoundedBoxGeometry(a,b,c,2,Math.min(r,a/2.1,b/2.1,c/2.1)),cyl=(r1,r2,h,n=32,ouvert=false)=>new THREE.CylinderGeometry(r1,r2,h,n,1,ouvert);
  const mk=(g,m,p,par=scene,omb=true)=>{const x=new THREE.Mesh(g,m);if(p)x.position.copy(p);x.castShadow=omb&&!m.transparent;x.receiveShadow=true;par.add(x);return x};
  const halo=toile(64,64,(g)=>{const d=g.createRadialGradient(32,32,2,32,32,32);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.3,'rgba(255,255,255,.45)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,64,64)});
  // voyant : lentille + halo lumineux ; .allumer(bool)
  const voyant=(p,c,r=.05,par=scene)=>{const m=M(0x3c4240,{roughness:.3,emissive:c,emissiveIntensity:0}),x=mk(new THREE.SphereGeometry(r,14,10),m,p,par,false),h=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));h.scale.setScalar(r*7);h.position.copy(p);h.position.z+=r;h.visible=false;par.add(h);let e=null;
    x.allumer=v=>{v=!!v;if(v===e)return;e=v;m.emissiveIntensity=v?1.6:0;m.color.set(v?c:0x3c4240);h.visible=v};return x};
  const etq=[],v=new THREE.Vector3();const etiq=(t,p,k,al)=>{if(o.decor)return {e:document.createElement('span'),p};const e=document.createElement('span');e.className='eti';e.textContent=t;if(al)e.style.color='var(--al)';hote.append(e);const q={e,p,k,on:null};etq.push(q);return q};
  const barre=document.createElement('div');barre.className='vues3';let vol=null;
  const aller=(n,net)=>{const {pos,cible}=o.vues[n];if(net){cam.position.set(...pos);ctl.target.set(...cible)}else vol={p0:cam.position.clone(),c0:ctl.target.clone(),p1:new THREE.Vector3(...pos),c1:new THREE.Vector3(...cible),k:0}};
  for(const n in o.vues){const b=document.createElement('button');b.textContent=n;b.onclick=()=>aller(n);barre.append(b)}if(!o.decor)hote.append(barre);aller(Object.keys(o.vues)[0],true);ctl.addEventListener('start',()=>vol=null);
  let W=0,H=0,t0=0,lents=0;
  return {THREE,scene,cam,ctl,ren,M,boite,cyl,mk,voyant,etiq,etq,aller,rendre(E,dt){
    const w=hote.clientWidth,h=hote.clientHeight;if(!w||!h)return;if(w!==W||h!==H){W=w;H=h;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
    // qualité adaptative : sous 25 images/s pendant une seconde, on allège le rendu
    const n=performance.now(),d=n-t0;t0=n;if(d>40&&d<400){if(++lents>25){lents=0;if(ratio>1)ren.setPixelRatio(ratio=1);else if(ren.shadowMap.enabled){ren.shadowMap.enabled=false;scene.traverse(x=>x.material&&(x.material.needsUpdate=true))}else if(ratio>.7)ren.setPixelRatio(ratio=.7)}}else lents=Math.max(0,lents-1);
    if(vol){vol.k=Math.min(1,vol.k+Math.max(dt,.016)*1.4);const k=1-(1-vol.k)**3;cam.position.lerpVectors(vol.p0,vol.p1,k);ctl.target.lerpVectors(vol.c0,vol.c1,k);if(vol.k>=1)vol=null}
    ctl.update();ren.render(scene,cam);
    for(const q of etq){v.copy(q.p).project(cam);q.e.style.transform=`translate(${((v.x+1)/2*W).toFixed(1)}px,${((1-v.y)/2*H).toFixed(1)}px) translate(-50%,-50%)`;const a=!!(q.k&&E[q.k]);if(a!==q.on){q.on=a;q.e.classList.toggle('on',a)}}}};
}
