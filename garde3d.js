// Page de garde : le procédé tourne en 3D, cycle après cycle, avec une caméra qui se déplace lentement.
import {Procede,Grafcet2,teinteDe} from './procede.js';
const h=document.getElementById('garde3d'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
async function lancer(){
  const {creer}=await import('./vue3d.js'),pro=new Procede(),g=new Grafcet2(),v=creer(h,pro,()=>teinteDe(pro),true),{cam,ctl}=v.st;
  ctl.enableZoom=false;ctl.enablePan=false;ctl.minDistance=1;ctl.maxDistance=60;ctl.domElement.style.touchAction='pan-y';
  let S={},repos=.5,a=0,av=0,prise=false,jeu=0;ctl.addEventListener('start',()=>prise=true);ctl.addEventListener('end',()=>{prise=false;jeu=5});
  const simuler=dt=>{for(let r=dt;r>0;r-=.01){let d=false;if(g.X[0]&&(repos-=.01)<=0){d=true;repos=1}const e={...pro.capteurs(),Dcy:d};g.cycle(e,3500,2500,10);S={...e,...g.sorties()};pro.maj(.01,S,false)}};
  simuler(4.5); // on arrive en plein dosage
  const boucle=t=>{requestAnimationFrame(boucle);if(document.body.dataset.page!=='accueil'||document.hidden||!h.clientWidth){av=t;return}
    const dt=Math.min(.1,(t-av)/1000);av=t;simuler(dt);
    if(jeu>0)jeu-=dt;else if(!prise){a+=dt*.16;const large=h.clientWidth/h.clientHeight,R=14.2*Math.max(1,1.02/large)+Math.sin(a*.7)*1.1,an=.34+Math.sin(a)*.5,y=6.2+Math.sin(a*.6)*1.1;const k=Math.min(1,dt*1.5);cam.position.x+=(.35+Math.sin(an)*R-cam.position.x)*k;cam.position.y+=(y-cam.position.y)*k;cam.position.z+=(Math.cos(an)*R-cam.position.z)*k;ctl.target.set(.35,3.6,0)}
    v.maj(S,dt);h.classList.add('pret')};
  requestAnimationFrame(boucle);
}
// la photo reste affichée pendant le chargement, si la 3D est impossible, ou si l'appareil demande moins d'animations
const demarrer=()=>lancer().catch(e=>console.warn('3D indisponible',e));
if(!calme){if(document.body.dataset.page==='accueil')demarrer();else addEventListener('page',function f(e){if(e.detail==='accueil'){removeEventListener('page',f);demarrer()}})}
