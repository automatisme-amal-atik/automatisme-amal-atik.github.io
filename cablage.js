// Raccordement de la CPU 1214C AC/DC/Relais (6ES7 214-1BG40-0XB0), déduit des adresses du projet.
import {NOM} from './procede.js';
export const X10=['L1','N','⏚','L+','M','1M',...[0,1,2,3,4,5,6,7].map(i=>'I0.'+i),...[0,1,2,3,4,5].map(i=>'I1.'+i)].map((n,i)=>({n,no:i+1,x:i<6?156+32*i:i<14?362+46*(i-6):724+30*(i-14)}));
export const X12=['1L','Q0.0','Q0.1','Q0.2','Q0.3','Q0.4','2L','Q0.5','Q0.6','Q0.7','Q1.0','Q1.1'].map((n,i)=>({n,no:i+1,x:215+56*i}));
const borne=(L,a)=>{const m=/^%([IEQA])(\d+\.\d)$/i.exec(a);return m&&L.find(p=>p.n===(/[IE]/i.test(m[1])?'I':'Q')+m[2])};
export const LIB={Dcy:'Bouton départ cycle',a:'Bascule, dose A',b:'Bascule, dose B',z:'Bascule vide',d:'Détecteur de briquettes',S0:'Fin de course haut',S1:'Fin de course bas',VA:'Électrovanne A',VB:'Électrovanne B',VC:'Électrovanne bascule',MT:'Contacteur du tapis',MR:'Contacteur de rotation',MPp:'Contacteur pivotement bas',MPm:'Contacteur pivotement haut'};
export const APP={MT:'KMT',MR:'KMR',MPp:'KMP+',MPm:'KMP−'};
export function plan(adr){
  const E=[],Q=[],hors=[];
  for(const [ks,L,out] of [[['Dcy','a','b','z','d','S0','S1'],X10,E],[['VA','VB','VC','MT','MR','MPp','MPm'],X12,Q]])for(const k of ks){const a=adr(k)||'',p=borne(L,a);p?out.push({k,a,n:p.n,x:p.x,no:p.no}):hors.push({k,a})}
  return {E,Q,hors}}
const f=(d,c='',id='')=>`<path class="fil ${c}"${id?` id="${id}"`:''} d="${d}"/>`,pt=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="5" class="${c}"/>`,t=(x,y,s,c='')=>`<text x="${x}" y="${y}" class="${c}">${s}</text>`;
const verrou=(x,n)=>`<path class="n" d="M${x} 560V572M${x} 604V618M${x} 604L${x-13} 570M${x} 572H${x-16}"/>`+t(x+6,552,n,'pt');
export function svg(P){
  const m=X10,A=(k)=>APP[k]||NOM(k);
  return `<svg viewBox="0 0 1000 830" role="img" aria-label="Schéma de raccordement de la CPU 1214C"><title>Raccordement CPU 1214C</title>
  ${f('M75 130V40H900','lp')}${f('M105 130V75H900','mm')}${f('M45 270V610M45 652V790H551','lp')}${f('M95 270V755H905','mm')}
  ${t(908,46,'L+ 24 V','lpt')}${t(908,81,'M 0 V','mmt')}${t(912,761,'M','mmt')}
  <rect class="c" x="20" y="130" width="105" height="140"/>${t(32,170,'Alim.')}${t(32,196,'24 V DC')}${t(32,256,'230 V AC','pt')}
  <path class="n" d="M45 652L28 616M45 610V616"/><path d="M14 634H34" stroke="var(--al)" stroke-width="6"/>${t(108,626,'Arrêt','pt')}${t(108,646,'d’urgence','pt')}<path d="M52 632H102" class="n" stroke-dasharray="4 4"/>
  <rect class="cpu" x="136" y="322" width="762" height="180" rx="4"/><rect class="bor" x="140" y="322" width="754" height="50"/><rect class="bor" x="188" y="452" width="670" height="50"/>
  ${f('M156 208V322','ph')}<rect class="c" x="149" y="232" width="14" height="30"/>${f('M156 232V262','ph')}${f('M188 208V322','ne')}${t(147,200,'L1','pht')}${t(182,200,'N','net')}${t(140,176,'230 V AC','pt')}${f('M220 322V275','pe')}<path class="n" d="M206 275H234M211 267H229M215 259H225"/>${f('M316 75V322','mm')}${pt(316,75,'mm')}${t(244,310,'libres','pt')}
  ${m.map(p=>t(p.x,344,p.no,'no')+t(p.x,365,p.n,'bn')).join('')}${X12.map(p=>t(p.x,470,p.n,'bn')+t(p.x,492,p.no,'no')).join('')}${t(146,392,'X10','pt')}${t(146,482,'X12','pt')}
  ${t(146,424,'CPU 1214C AC/DC/Relais')}${t(372,424,'6ES7 214-1BG40-0XB0','pt')}
  ${P.E.map(({k,x})=>`${pt(x,40,'lp')}${f(`M${x} 40V160`,'lp')}${k==='d'?`<rect class="n app" id="cv${k}" x="${x-19}" y="156" width="38" height="58"/>${f(`M${x+13} 156V75`,'mm')}${pt(x+13,75,'mm')}<path class="n" d="M${x-10} 172l20 12M${x-10} 184l20 12"/>`:`<path class="n" id="cv${k}" d="M${x} 214L${x-17} 166"/><path class="n" d="M${x} 160V166"/>${k==='Dcy'?`<path class="n" d="M${x-28} 190H${x-10}M${x-28} 180V200"/>`:`<path class="n" d="M${x-20} 196l-7-6 5-7"/>`}`}${f(`M${x} 214V322`,'sig','cf'+k)}${t(x+6,246,NOM(k))}<circle class="led" id="cl${k}" cx="${x}" cy="388" r="7"/>`).join('')}
  ${f('M215 502V790','lp')}${pt(215,790,'lp')}${f('M551 502V790','lp')}${t(222,540,'1L','lpt')}${t(558,540,'2L','lpt')}
  ${P.Q.map(({k,x})=>{const inter=k==='MPp'||k==='MPm';return f(`M${x} 502V${inter?560:640}`,'sig','cf'+k)+(inter?verrou(x,k==='MPp'?'KMP−':'KMP+')+f(`M${x} 618V640`,'sig'):'')+`<rect class="n app" id="cv${k}" x="${x-19}" y="640" width="38" height="38"/>${APP[k]?'':`<path class="n" d="M${x-19} 678L${x+19} 640"/>`}${f(`M${x} 678V755`,'mm')}${pt(x,755,'mm')}${t(x+6,706,A(k))}<circle class="led" id="cl${k}" cx="${x}" cy="440" r="7"/>`}).join('')}
  ${P.hors.length?`<rect x="722" y="528" width="176" height="${34+26*(P.hors.length+1)}" fill="none" stroke="var(--al)" stroke-width="3" stroke-dasharray="8 6"/>${t(734,554,'Sans borne :','al')}${P.hors.map((h,i)=>t(734,582+26*i,`${NOM(h.k)} ${h.a||'non trouvée'}`,'al')).join('')}`:''}
  </svg>`}
export function maj2D(P,S,$){for(const {k} of [...P.E,...P.Q]){const v=!!S[k];for(const i of ['cf','cv','cl'])$(i+k)?.classList.toggle('on',v)}
  for(const {k,x} of P.E)if(k!=='d')$('cv'+k)?.setAttribute('d',`M${x} 214L${S[k]?x:x-17} 166`)}
