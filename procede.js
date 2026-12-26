// Modèle du procédé et GRAFCET 2 (simulation), partagé par les vues 2D et 3D.
export const VARS = [ // clé, libellé, famille, adresse par défaut, autres noms reconnus au collage
  ['Dcy','Départ cycle','E','%I0.0',['depart_cycle','departcycle']],['a','Dose A atteinte','E','%I0.1',[]],['b','Dose B atteinte','E','%I0.2',[]],
  ['z','Bascule vide','E','%I0.3',[]],['d','Passage briquette','E','%I0.4',[]],['S0','Malaxeur en haut','E','%I0.5',[]],['S1','Malaxeur en bas','E','%I0.6',[]],
  ['VA','Vanne A','S','%Q0.0',[]],['VB','Vanne B','S','%Q0.1',[]],['VC','Vanne bascule','S','%Q0.2',[]],['MT','Moteur tapis','S','%Q0.3',[]],
  ['MR','Rotation','S','%Q0.4',[]],['MPp','Pivotement bas','S','%Q0.5',['mp+','mp_plus','mpplus']],['MPm','Pivotement haut','S','%Q0.6',['mp-','mp_moins','mpmoins']],
  ...Array.from({length:12},(_,i)=>['X'+i,'Étape '+i,'X',`%M${i>>3}.${i&7}`,['etape'+i,'etape_'+i,'e'+i]]),
  ['C1','Compteur briquettes','N','%MW10',['compteur','compteur_c1']],['T1','t1 écoulé','N','',['t1_ecoule','t1_et']],['T2','t2 écoulé','N','',['t2_ecoule','t2_et']],
  ['PT1','t1 consigne','N','',['t1_consigne','t1_pt']],['PT2','t2 consigne','N','',['t2_consigne','t2_pt']]];
export const NOM = k => ({MPp:'MP+',MPm:'MP−'})[k] || k;

/* Géométrie du synoptique, en pixels du plan 2D (la 3D reprend les mêmes cotes) */
export const G = {px:480, py:640, amax:60, bol:[[300,440],[660,440],[560,590],[400,590]], bord:590, pas:90, dessus:300, rayon:360};
const rot = ([x,y],t) => {const r=t*G.amax*Math.PI/180,c=Math.cos(r),s=Math.sin(r),X=x-G.px,Y=y-G.py;return [G.px+X*c-Y*s,G.py+X*s+Y*c]};
export const lip = t => rot(G.bol[1],t);
const aireSous = (P,h) => {const Q=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],ip=p[1]>=h,iq=q[1]>=h;if(ip)Q.push(p);if(ip!==iq){const k=(h-p[1])/(q[1]-p[1]);Q.push([p[0]+k*(q[0]-p[0]),h])}});
  let s=0;Q.forEach((p,i)=>{const q=Q[(i+1)%Q.length];s+=p[0]*q[1]-q[0]*p[1]});return Math.abs(s)/2};
const UNITE = 18000;
export const surface = (vol,t) => {const P=G.bol.map(p=>rot(p,t));let h0=Math.min(...P.map(p=>p[1])),h1=Math.max(...P.map(p=>p[1]));for(let i=0;i<22;i++){const m=(h0+h1)/2;aireSous(P,m)>vol*UNITE?h0=m:h1=m}return h1};

export class Procede {
  constructor(){this.raz()}
  raz(){this.sA=0;this.sB=0;this.A=0;this.B=0;this.N=0;this.t=0;this.q=[70,160,250,340];this.chute=[];this.br=0;this.rotor=0;this.bac=0;this.verse=false;this.dAv=false}
  get w(){return this.sA+this.sB} get vol(){return this.A+this.B+.1*this.N}
  poser(w){if(w>this.w){const m=w-this.w,a=Math.min(m,Math.max(0,.5-this.sA));this.sA+=a;this.sB+=m-a}else if(this.w>0){const k=w/this.w;this.sA*=k;this.sB*=k}}
  maj(dt,S,direct){
    const vers=(x,c,v=8)=>x+(c-x)*Math.min(1,dt*v);
    if(S.VA)this.sA+=dt*.5/3.5; if(S.VB)this.sB+=dt*.5/3.5;
    if(S.VC&&this.w>0){const k=Math.min(1,dt/3.2/this.w);this.A+=this.sA*k;this.B+=this.sB*k;this.sA*=1-k;this.sB*=1-k;if(this.w<.0005)this.sA=this.sB=0}
    if(S.MPp)this.t+=dt/2.6; if(S.MPm)this.t-=dt/2.6;
    if(direct){ // recalage sur les capteurs réels
      const c=k=>S[k]===true||S[k]===false;
      if(c('a')&&c('b')&&c('z')){const lo=S.b?1:S.a?.5:0,hi=S.z?(S.VA?.03:0):S.b?1:S.a?.99:.49;const w=this.w;if(w<lo)this.poser(vers(w,lo));else if(w>hi)this.poser(vers(w,hi))}
      if(S.S0===true&&!S.MPp)this.t=vers(this.t,0);else if(S.S1===true&&!S.MPm)this.t=vers(this.t,1);
      else if(S.S0===false&&S.S1===false)this.t=Math.min(.97,Math.max(.03,this.t));
      if(S.d&&!this.dAv){this.chute.push({y:335,v:150});this.q.shift()}
      this.dAv=!!S.d;
    }
    this.sA=Math.min(this.sA,1);this.t=Math.min(1,Math.max(0,this.t));
    if(S.MT){const pas=Math.min(45*dt,direct?this.q[0]:1e9);this.q=this.q.map(x=>x-pas);if(!direct&&this.q[0]<=0){this.q.shift();this.chute.push({y:G.dessus-14,v:0})}}
    while(this.q.length<4)this.q.push((this.q.at(-1)??0)+G.pas);
    for(const c of this.chute){c.v+=500*dt;c.y+=c.v*dt}
    const h=surface(this.vol,this.t);
    this.chute=this.chute.filter(c=>{if(c.y<Math.min(h,560))return true;this.N++;return false});
    if(S.MR){this.rotor+=dt*4;if(this.vol>.02)this.br=Math.min(1,this.br+dt/4)}
    const yl=lip(this.t)[1];this.verse=false;
    if(h<yl-.5&&this.vol>0&&this.t>.05){const m=Math.min(.6*dt/this.vol,1);this.A*=1-m;this.B*=1-m;this.N*=1-m;this.verse=true;this.bac=Math.min(1,this.bac+.6*dt/1.2);if(this.vol<.01){this.A=this.B=this.N=this.br=0}}
    if(this.t<.1&&this.bac>0)this.bac=Math.max(0,this.bac-dt*.5);
    this.h=surface(this.vol,this.t);
  }
  capteurs(){return {a:this.w>=.4999,b:this.w>=.9999,z:this.w<=.002,d:this.chute.some(c=>c.y>340&&c.y<382),S0:this.t<=0,S1:this.t>=1}}
}

/* GRAFCET 2, même logique que le bloc SCL fourni */
export class Grafcet2 {
  constructor(){this.init()}
  init(){this.X=Array(12).fill(false);this.X[0]=true;this.C1=0;this.T1=0;this.T2=0;this.dAv=false}
  cycle(e,t1,t2,ms){
    const X=this.X,fd=e.d&&!this.dAv;this.dAv=e.d;
    this.T1=X[8]?Math.min(t1,this.T1+ms):0;this.T2=X[10]?Math.min(t2,this.T2+ms):0;
    const F=[[X[0]&&e.Dcy&&e.z&&e.S0,[0],[1,5]],[X[1]&&e.a,[1],[2]],[X[2]&&e.b,[2],[3]],[X[3]&&e.z,[3],[4]],[X[5]&&fd,[5],[6]],[X[6]&&this.C1>=2,[6],[7]],[X[6]&&this.C1<2,[6],[5]],
      [X[4]&&X[7],[4,7],[8]],[X[8]&&this.T1>=t1,[8],[9]],[X[9]&&e.S1,[9],[10]],[X[10]&&this.T2>=t2,[10],[11]],[X[11]&&e.S0,[11],[0]]].filter(f=>f[0]);
    F.forEach(f=>f[1].forEach(i=>X[i]=false));F.forEach(f=>f[2].forEach(i=>X[i]=true));
    if(F.some(f=>f[2][0]===6))this.C1++; if(X[0])this.C1=0;
  }
  sorties(){const X=this.X;return {VA:X[1],VB:X[2],VC:X[3],MT:X[5],MR:X[8]||X[9]||X[10],MPp:X[9],MPm:X[11]}}
}

// Couleur du mélange, au prorata des produits présents
const TA=[213,154,46],TB=[63,127,176],TK=[181,72,47];
export const teinteDe=p=>{const v=p.vol||1;return TA.map((_,i)=>(TA[i]*p.A+TB[i]*p.B+TK[i]*p.N*.1)/v)};
