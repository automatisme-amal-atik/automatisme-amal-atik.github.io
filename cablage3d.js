// Armoire de commande 3D : CPU 1214C AC/DC/Relais, bornier, capteurs, relais et contacteurs animés.
import {studio,THREE,toile,brosse,sombre} from './studio3d.js';
import {NOM} from './procede.js';
import {APP} from './cablage.js';
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
const BASE=['L+','M','PE','1M','1L','Q0.0','Q0.1','Q0.2','Q0.3','Q0.4','2L','Q0.5','Q0.6','I0.0','I0.1','I0.2','I0.3','I0.4','I0.5','I0.6','I0.7'];let BORNES=BASE;const LB=8.2,pas=()=>LB/BORNES.length,XB=n=>-3.05+pas()*(BORNES.indexOf(n)+.5);
const HAUT=['L1','N','⏚','L+','M','1M','.0','.1','.2','.3','.4','.5','.6','.7','.0','.1','.2','.3','.4','.5'],BAS=['1L','.0','.1','.2','.3','.4','2L','.5','.6','.7','.0','.1'];
const LP=4.05,PX=-1.72,PY=2.3,xh=i=>PX-1.85+.195*i,xb=i=>PX-1.02+.25*i,lp=i=>i<8?272+34*i:578+34*(i-8);
export function creer(hote){
  const st=studio(hote,{min:2.5,max:28,lum:[-4,7,11],vues:{'Armoire':{pos:[1.6,1,20.4],cible:[0,-.25,.3]},'Automate':{pos:[-.7,2.7,9.8],cible:[-1.72,2.05,.8]},'Capteurs':{pos:[3.6,2.4,6.2],cible:[3.3,1.45,.4]},'Relais et contacteurs':{pos:[.4,-2.2,8.6],cible:[.1,-2.9,.3]}}});
  const {scene,M,boite,cyl,mk,voyant,etiq}=st,G=new THREE.Group();scene.add(G);
  const tole=M(0x9da3a5,{metalness:.6,roughness:.72,roughnessMap:brosse(3,3)}),zinc=M(0xd5d9da,{metalness:.9,roughness:.32}),goul=M(0x8f9596,{roughness:.75}),noir=M(0x1d2022,{roughness:.55}),ard=M(0x39444d,{roughness:.48}),ard2=M(0x434f59,{roughness:.44}),blanc=M(0xe6e7e2,{roughness:.45}),vis=M(0xd9c58a,{metalness:.9,roughness:.3}),creux=M(0x0c0e0f,{roughness:.9}),gris=M(0xa9aeab,{roughness:.5}),jaune=M(0xf1c40f,{roughness:.4}),rouge=M(0xc8161a,{roughness:.32}),laiton=M(0xc99a3f,{metalness:.95,roughness:.28});
  const ajout=(g,m,x,y,z,o=true)=>mk(g,m,V(x,y,z),G,o),couche=(g,m,x,y,z)=>{const o=ajout(g,m,x,y,z);o.rotation.x=Math.PI/2;return o};
  const plaque=(w,h,f,x,y,z,r=220)=>{const o=ajout(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:toile(Math.round(w*r),Math.round(h*r),f),roughness:.5,transparent:true}),x,y,z,false);return o};
  const texte=(g,t,x,y,p,c,al='center',gr=600)=>{g.font=`${gr} ${p}px Barlow,"Segoe UI",Arial,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)};
  // pièces répétées en un seul appel de dessin
  const lots={};const lot=(n,g,m,x,y,z,rx=0)=>{(lots[n]??={g,m,L:[]}).L.push(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,0)),V(1,1,1)))};
  const poserLots=()=>{for(const n in lots){const {g,m,L}=lots[n],o=new THREE.InstancedMesh(g,m,L.length);L.forEach((q,i)=>o.setMatrixAt(i,q));o.receiveShadow=true;G.add(o);delete lots[n]}};
  let fils=[],E={},anim=[],perles=null;
  const vire=(pts)=>new THREE.CatmullRomCurve3(pts,false,'centripetal');
  const gF=cyl(.052,.052,.17,10),gB=cyl(.058,.058,.2,10),mF=M(0x2b62c9,{roughness:.4}),mB=M(0xf3f1e6,{roughness:.6});
  function fil(pts,c,k){
    const cb=vire(pts),m=M(c,{roughness:.38}),o=mk(new THREE.TubeGeometry(cb,26,.038,7),m,null,G);
    for(const u of [.03,.97]){const p=cb.getPointAt(u),t=cb.getTangentAt(u),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),t);(lots.emb??={g:gF,m:mF,L:[]}).L.push(new THREE.Matrix4().compose(p,q,V(1,1,1)))}
    if(k){const u=.24,p=cb.getPointAt(u),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),cb.getTangentAt(u));(lots.rep??={g:gB,m:mB,L:[]}).L.push(new THREE.Matrix4().compose(p,q,V(1,1,1)));fils.push({k,m,c:new THREE.Color(c),pts:cb.getSpacedPoints(40),a:0})}}
  const ROUGE=0xc4161c,BLEU=0x1c53b5,NOIR=0x24282b,BRUN=0x7a4a26;
  const goulotte=(x,y,l,h)=>{const vert=h>l;ajout(boite(l,h,.62,.02),goul,x,y,.31);ajout(boite(vert?l*.9:l,vert?h:h*.9,.04,.01),M(0xa3a9a9,{roughness:.6}),x,y,.65);const n=Math.floor((vert?h:l)/.2);for(let i=0;i<n;i++){const s=(i+.5)*.2-(vert?h:l)/2;for(const c of [-1,1])vert?lot('fv',boite(.03,.09,.4,.005),creux,x+c*(l/2+.003),y+s,.36):lot('fh',boite(.09,.03,.4,.005),creux,x+s,y+c*(h/2+.003),.36)}};
  const rail=(y,x0,x1)=>{ajout(new THREE.BoxGeometry(x1-x0,.36,.03),zinc,(x0+x1)/2,y,.07);for(const c of [-1,1])ajout(new THREE.BoxGeometry(x1-x0,.07,.03),zinc,(x0+x1)/2,y+c*.21,.12);for(let x=x0+.3;x<x1;x+=.45)lot('trou',boite(.22,.07,.02,.03),creux,x,y,.09)};
  const visse=(x,y,z,r=.06)=>{const g=r>.05?'v1':'v2';lot(g,cyl(r,r,.05,16),vis,x,y,z,Math.PI/2);lot(g+'f',new THREE.BoxGeometry(r*1.5,r*.26,.012),creux,x,y,z+.026)};
  const nomPlat=(t,x,y,z,w=.5)=>plaque(w,.24,(g,W,H)=>{g.fillStyle='#f7f6f0';g.beginPath();g.roundRect(2,2,W-4,H-4,8);g.fill();texte(g,t,W/2,H/2+2,34,'#15181a')},x,y,z);

  function batir(plan){
    st.etq.splice(0).forEach(q=>q.e.remove());G.traverse(o=>{o.geometry?.dispose?.()});G.clear();fils=[];E={};anim=[];
    BORNES=[...BASE,...[...plan.Q,...plan.E].map(o=>o.n).filter(n=>!BASE.includes(n))];const voir=(k,f)=>(E[k]??=[]).push(f);
    // Fond, encadrement, goulottes et rails
    ajout(new THREE.BoxGeometry(12.6,9.9,.1),tole,0,0,-.05);for(const c of [-1,1]){ajout(boite(.22,10.1,1.5,.04),zinc,c*6.4,0,.62);ajout(boite(12.9,.22,1.5,.04),zinc,0,c*5.02,.62)}
    for(const x of [-6,6])for(const y of [-4.6,4.6])couche(cyl(.1,.1,.06,20),zinc,x,y,.03);
    goulotte(0,4.42,11.6,.5);goulotte(0,-1.32,11.6,.5);goulotte(0,-4.42,11.6,.5);goulotte(-5.98,1.55,.42,5.2);goulotte(5.98,1.55,.42,5.2);goulotte(5.98,-2.87,.42,2.5);
    rail(2.3,-5.6,5.6);rail(-.25,-3.4,5.5);rail(-2.85,-3.6,5.6);
    // Alimentation 24 V
    ajout(boite(1.25,2.7,1.75,.05),ard,-4.85,2.3,1);ajout(boite(1.12,.62,1.6,.03),noir,-4.85,3.52,.95);ajout(boite(1.12,.5,1.6,.03),noir,-4.85,.95,.95);for(let i=0;i<9;i++)lot('ail',boite(.02,.06,1.1,.005),creux,-4.215,3.05-.18*i,1);
    plaque(1.1,1.6,(g,w,h)=>{texte(g,'ALIMENTATION',w/2,40,24,'#e8ecee');texte(g,'230 V AC / 24 V DC',w/2,74,20,'#c5ccd0','center',500);texte(g,'DC OK',w*.7,h-60,20,'#c5ccd0')},-4.85,2.4,1.885);voyant(V(-4.96+.02,1.88,1.89),0x35e06a,.045,G).allumer(true);
    for(const x of [-5.15,-4.85,-4.55]){visse(x,3.6,1.77);visse(x,.92,1.77)}
    // CPU : corps, deux volets, bande de voyants, borniers à vis
    const z=1.75;ajout(boite(LP,3.0,z,.06),ard,PX,PY,z/2+.1);ajout(boite(LP-.06,1.08,.16,.05),ard2,PX,PY+.86,z+.13);ajout(boite(LP-.06,.98,.16,.05),ard2,PX,PY-.9,z+.13);ajout(new THREE.BoxGeometry(3.2,.012,.02),creux,PX,PY+.3,z+.11);ajout(new THREE.BoxGeometry(3.2,.012,.02),creux,PX,PY-.39,z+.11);
    for(const c of [-1,1]){ajout(boite(LP-.2,.3,z-.35,.03),noir,PX,PY+c*1.6,z/2-.05)}for(const y of [.55,0,-.55])for(const c of [-1,1])lot('ouie',boite(.015,.3,.05,.005),creux,PX+c*(LP/2+.002),PY+y,1.2);
    plaque(3.9,1.04,(g,w,h)=>{HAUT.forEach((n,i)=>{const X=(xh(i)-PX+1.95)*220;texte(g,n,X,30,i<6?22:25,'#fff');texte(g,i+1,X,62,17,'#aab4ba','center',500)});g.strokeStyle='#7f8b92';g.beginPath();g.moveTo(270,84);g.lineTo(w-40,84);g.stroke();texte(g,'DI    24 V DC',w-46,104,20,'#c9d1d5','right',500);texte(g,'S7-1200',30,150,34,'#fff','left',700);texte(g,'CPU 1214C',30,192,30,'#dfe5e8','left')},PX,PY+.86,z+.218);
    plaque(3.9,.66,(g,w,h)=>{texte(g,'RUN / STOP',56,30,17,'#dfe5e8','left',500);texte(g,'ERROR',56,64,17,'#dfe5e8','left',500);texte(g,'MAINT',56,98,17,'#dfe5e8','left',500);texte(g,'DI a',206,26,17,'#c9d1d5','left');texte(g,'DQ a',206,122,17,'#c9d1d5','left');texte(g,'b',548,26,17,'#c9d1d5');texte(g,'b',548,122,17,'#c9d1d5');for(let i=0;i<14;i++)texte(g,'.'+(i%8),lp(i),26,18,'#fff');for(let i=0;i<10;i++)texte(g,'.'+(i%8),lp(i),122,18,'#fff')},PX,PY-.045,z+.112);
    plaque(3.9,.94,(g,w,h)=>{BAS.forEach((n,i)=>{const X=(xb(i)-PX+1.95)*220;texte(g,n,X,h-28,i%6?25:23,'#fff');texte(g,i+1,X,h-60,17,'#aab4ba','center',500)});texte(g,'DQ    RELAIS 2 A',w-30,h-92,20,'#c9d1d5','right',500);texte(g,'AC/DC/RLY',30,36,28,'#dfe5e8','left');texte(g,'6ES7 214-1BG40-0XB0',30,70,20,'#aab4ba','left',500);texte(g,'LINK   Rx/Tx',30,112,17,'#dfe5e8','left',500)},PX,PY-.9,z+.218);
    const lx=i=>PX-1.95+lp(i)/220,run=voyant(V(PX-1.78,PY+.145,z+.125),0x3dff6e,.034,G),err=voyant(V(PX-1.78,PY-.01,z+.125),0xff3b30,.034,G);voyant(V(PX-1.78,PY-.165,z+.125),0xffb300,.034,G);const lien=voyant(V(PX-1.78,PY-1.18,z+.235),0x3dff6e,.03,G),rx=voyant(V(PX-1.55,PY-1.18,z+.235),0xffb300,.03,G);
    const LI=[...Array(14)].map((_,i)=>voyant(V(lx(i),PY+.1,z+.125),0x3dff6e,.036,G)),LQ=[...Array(10)].map((_,i)=>voyant(V(lx(i),PY-.17,z+.125),0x3dff6e,.036,G));
    anim.push((S,dt,t)=>{const v=Object.keys(S).length>0;run.allumer(v);lien.allumer(v);rx.allumer(v&&Math.sin(t*23)*Math.sin(t*7.3)>.1);err.allumer(false)});
    HAUT.forEach((_,i)=>visse(xh(i),PY+1.62,z-.2,.045));BAS.forEach((_,i)=>visse(xb(i),PY-1.62,z-.2,.045));
    ajout(boite(.36,.3,.3,.02),noir,PX-1.7,PY-1.55,z-.15);fil([V(PX-1.7,PY-1.62,z-.05),V(PX-1.72,PY-2,z+.1),V(PX-1.95,PY-2.7,.9),V(PX-2,-1.1,.5)],0x1f9a55); // PROFINET
    // Bornier
    BORNES.forEach(n=>{const x=XB(n),v=n==='PE';ajout(boite(pas()-.03,1,.72,.02),v?M(0x3d9a44,{roughness:.5}):n==='M'||n==='1M'?M(0x3c6fb8,{roughness:.5}):gris,x,-.25,.5);visse(x,.08,.87);visse(x,-.58,.87);lot('ent',boite(.16,.1,.03,.01),creux,x,.2,.85);lot('ent',boite(.16,.1,.03,.01),creux,x,-.7,.85)});
    for(const x of [-3.13,LB-2.97])ajout(boite(.14,1.08,.78,.02),noir,x,-.25,.5);
    plaque(LB,.24,(g,w,h)=>{g.fillStyle='#f7f6f0';g.fillRect(0,0,w,h);BORNES.forEach((n,i)=>{texte(g,n,(i+.5)*w/BORNES.length,h/2+1,28,'#15181a');if(i){g.fillStyle='#8a8f8c';g.fillRect(i*w/BORNES.length,4,2,h-8)}})},LB/2-3.05,-.25,.875);
    // Alimentation des bornes, de la CPU et des sorties
    fil([V(-5.15,.86,1.7),V(-5.15,.3,1.3),V(-5.15,-.6,.7),V(-5.15,-1.1,.5)],ROUGE);fil([V(-4.55,.86,1.7),V(-4.5,.3,1.3),V(-4.5,-.6,.7),V(-4.5,-1.1,.5)],BLEU);
    for(const x of [-5.15,-4.55])fil([V(x,3.7,1.7),V(x,4,1.3),V(x,4.2,.6)],x<-5?BRUN:BLEU);
    const mont=(x,c,k)=>fil([V(x,PY+1.66,z-.12),V(x,PY+1.86,z+.05),V(x,PY+1.98,1.1),V(x,4.24,.55)],c,k);mont(xh(0),BRUN);mont(xh(1),0x6fb1e6);mont(xh(2),0x5aa02c);mont(xh(5),BLEU);
    const desc=(i,n,c,k)=>fil([V(xb(i),PY-1.66,z-.12),V(xb(i),PY-1.86,z),V((xb(i)+XB(n))/2,.55,1.35),V(XB(n),.38,1),V(XB(n),.2,.84)],c,k);desc(0,'1L',ROUGE);desc(6,'2L',ROUGE);
    const sous=(n,c,k)=>fil([V(XB(n),-.7,.84),V(XB(n),-.88,.95),V(XB(n),-1.1,.55)],c,k);for(const [n,c] of [['L+',ROUGE],['M',BLEU],['PE',0x5aa02c],['1M',BLEU],['1L',ROUGE],['2L',ROUGE]])sous(n,c);
    // Capteurs
    plan.E.forEach(({k,n,no})=>{const x=XB(n),y=2.3,s=(f)=>voir(k,f);
      nomPlat(NOM(k),x,3.42,.95,.38);const L=voyant(V(x+(k==='Dcy'?0:.1),k==='Dcy'?2.95:2.72,k==='Dcy'?.62:.66),k==='Dcy'?0x3dff6e:0xffb300,.035,G);s(v=>L.allumer(v));s(v=>LI[no-7].allumer(v));
      if(k==='Dcy'){ajout(boite(.36,1,.5,.03),noir,x,y,.4);couche(cyl(.17,.17,.07,32),zinc,x,y+.1,.68);const b=couche(cyl(.13,.13,.14,32),M(0x2fae4e,{roughness:.35}),x,y+.1,.77);s((v,dt)=>b.position.z+=((v?.7:.77)-b.position.z)*Math.min(1,dt*22))}
      else if(k==='d'){ajout(boite(.32,.9,.55,.03),jaune,x,y,.45);for(const c of [.18,-.12])couche(cyl(.09,.09,.04,24),M(0x5b0f12,{roughness:.08,metalness:.2}),x,y+c,.735);s(()=>0)}
      else if(k[0]==='S'){ajout(boite(.32,.85,.45,.03),noir,x,y-.05,.4);const g=new THREE.Group();g.position.set(x,y+.2,.68);G.add(g);mk(boite(.07,.5,.05,.02),zinc,V(0,.2,0),g);const r=mk(cyl(.09,.09,.08,20),rouge,V(0,.46,.03),g);r.rotation.x=Math.PI/2;couche(cyl(.09,.09,.1,20),zinc,x,y+.2,.68);s((v,dt)=>g.rotation.z+=((v?-.55:0)-g.rotation.z)*Math.min(1,dt*12))}
      else{ajout(boite(.1,.9,.3,.02),zinc,x,y,.2);const c=ajout(cyl(.115,.115,.95,28),laiton,x,y-.02,.46);c.material=laiton;for(const d of [.2,-.16])ajout(cyl(.17,.17,.08,6),zinc,x,y+d,.46);ajout(cyl(.105,.105,.14,28),M(0x2458b8,{roughness:.35}),x,y-.56,.46);ajout(cyl(.07,.1,.16,20),noir,x,y+.52,.46)}
      fil([V(x-.05,2.92,.5),V(x-.06,3.2,.75),V(x-.05,3.8,.75),V(x-.05,4.24,.5)],ROUGE);if('abzd'.includes(k))fil([V(x+.07,2.92,.45),V(x+.1,3.2,.6),V(x+.08,3.8,.6),V(x+.08,4.24,.45)],BLEU);
      fil([V(x,1.72,.5),V(x+.03,1.35,.85),V(x-.02,.65,1),V(x,.2,.84)],NOIR,k);sous(n,NOIR,k);mont(xh(no-1),NOIR,k)});
    // Arrêt d'urgence
    ajout(boite(1.35,1.5,.85,.06),jaune,-4.85,-2.85,.5);couche(cyl(.45,.45,.16,40),noir,-4.85,-2.8,1);couche(cyl(.27,.27,.26,32),rouge,-4.85,-2.8,1.18);couche(cyl(.5,.44,.24,44),rouge,-4.85,-2.8,1.4);etiq('Arrêt d’urgence',V(-4.85,-1.9,1.2));
    fil([V(-5.1,-2.1,.6),V(-5.1,-1.85,.65),V(-5.1,-1.55,.5)],ROUGE);fil([V(-4.6,-2.1,.6),V(-4.6,-1.85,.65),V(-4.6,-1.55,.5)],ROUGE);
    // Relais d'interface et contacteurs
    let xr=-2.85,xc=-.15;
    plan.Q.forEach(({k,n,no})=>{const s=f=>voir(k,f);let x;
      if(!APP[k]){x=xr;xr+=.82;ajout(boite(.52,1.5,.62,.03),noir,x,-2.85,.45);const ar=ajout(boite(.24,.5,.1,.02),laiton,x,-2.75,.82);ajout(boite(.46,.86,.42,.03),new THREE.MeshPhysicalMaterial({color:0xdfe9ee,transparent:true,opacity:.26,roughness:.06,clearcoat:1}),x,-2.75,.95,false);const L=voyant(V(x+.13,-2.28,1.18),0x3dff6e,.035,G);nomPlat(k,x,-3.42,.775,.42);s((v,dt)=>{L.allumer(v);ar.position.z+=((v?.76:.86)-ar.position.z)*Math.min(1,dt*30);ar.rotation.x=(ar.position.z-.76)*1.6})}
      else{x=xc;xc+=1.12;ajout(boite(.98,1.55,.95,.04),noir,x,-2.85,.6);ajout(boite(.9,.86,.32,.04),blanc,x,-2.85,1.2);const p=ajout(boite(.42,.3,.1,.03),M(0x2b3033),x,-2.8,1.4);const L=voyant(V(x+.34,-2.55,1.37),0x3dff6e,.035,G);nomPlat(APP[k],x,-3.12,1.372,.6);for(const d of [-.3,0,.3]){visse(x+d,-2.2,1.08);visse(x+d,-3.5,1.08)}const vt=new THREE.Color(0x1fae4a),gr=new THREE.Color(0x2b3033);s((v,dt)=>{L.allumer(v);p.position.z+=((v?1.33:1.42)-p.position.z)*Math.min(1,dt*30);p.material.color.lerp(v?vt:gr,Math.min(1,dt*18))})}
      const h=-2.1,zz=APP[k]?1.05:.6;fil([V(x-.1,h,zz),V(x-.1,h+.2,zz+.05),V(x-.1,-1.55,.5)],NOIR,k);fil([V(x+.1,-3.6,zz),V(x+.1,-3.85,zz),V(x+.1,-4.2,.5)],BLEU);
      desc(no-1,n,NOIR,k);sous(n,NOIR,k);s(v=>LQ[no-(no>7?3:2)].allumer(v))});
    if(plan.hors.length)etiq('Sans borne : '+plan.hors.map(h=>`${NOM(h.k)} ${h.a.slice(1)||'?'}`).join(', '),V(4.7,-2.2,.9),null,true);
    etiq('Alimentation 24 V',V(-4.85,3.95,1.7));etiq('CPU 1214C',V(PX,PY+.05+2.0,z));
    poserLots();perles=new THREE.InstancedMesh(new THREE.SphereGeometry(.062,10,8),new THREE.MeshBasicMaterial({color:0x7dffa0}),fils.length*3);perles.frustumCulled=false;G.add(perles);st.ren.shadowMap.autoUpdate=true;
  }
  const vert=new THREE.Color(0x18b84a),m4=new THREE.Matrix4(),nul=new THREE.Matrix4().makeScale(0,0,0);let t=0;
  return {scene,st,batir,maj(S,dt=.016){t+=dt;
    const n=sombre();if(n!==st.n){st.n=n;scene.background=new THREE.Color(n?0x1a1d1e:0xbfc2be);scene.environmentIntensity=n?.42:.6}
    anim.forEach(f=>f(S,dt,t));for(const k in E)for(const f of E[k])f(!!S[k],dt);
    fils.forEach((f,i)=>{const a=!!S[f.k];f.a+=((a?1:0)-f.a)*Math.min(1,dt*14);f.m.color.copy(f.c).lerp(vert,f.a);f.m.emissive.copy(vert).multiplyScalar(f.a*.35);for(let j=0;j<3;j++){if(!a){perles.setMatrixAt(i*3+j,nul);continue}const p=f.pts[Math.floor(((t*.7+j/3)%1)*40)];perles.setMatrixAt(i*3+j,m4.makeTranslation(p.x,p.y,p.z))}});perles.instanceMatrix.needsUpdate=true;
    st.rendre(S,dt)}};
}
