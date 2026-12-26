import {VARS,NOM,G,lip,Procede,Grafcet2,teinteDe} from './procede.js';
import {plan,svg,maj2D} from './cablage.js';
import * as son from './son.js';
const $=i=>document.getElementById(i), doux=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pro=new Procede(), gra=new Grafcet2();
let S={}, source='sim', vue='2D', objet='procede', V3=null, C3=null, PL=null, dcy=false, passerelle=false, config=null, dernier=0, lien='attente', message='', erreurs={}, attente=1.2;

/* ---------- synoptique 2D ---------- */
const vanne=(id,x,y)=>`<path id="${id}" class="act" d="M${x-24} ${y-15}V${y+15}L${x+24} ${y-15}V${y+15}Z"/>`;
const rail=(id,x,y)=>`<circle id="${id}" class="act" cx="${x}" cy="${y}" r="9"/>`;
$('syn').innerHTML=`<svg viewBox="0 0 1000 820" role="img" aria-label="Synoptique du doseur malaxeur"><defs><clipPath id="cb"><path d="M300 440H660L560 590H400Z"/></clipPath><clipPath id="cs"><path d="M108 250H412L388 300H132Z"/></clipPath></defs>
<path d="M66 60H224L172 170H118Z" fill="var(--A)"/><path d="M256 60H414L362 170H308Z" fill="var(--B)"/>
<path class="n" d="M55 36H235V48H230L175 172H115L60 48H55ZM245 36H425V48H420L365 172H305L250 48H245Z"/>
<text x="137" y="112" style="fill:#1b1e1f">A</text><text x="328" y="112" style="fill:#fff">B</text>
<path id="fA" class="flux" stroke="var(--A)" d="M145 204V262"/><path id="fB" class="flux" stroke="var(--B)" d="M335 204V262"/><path id="fC" class="flux" stroke="var(--A)" d="M360 334V520"/>
${vanne('gVA',145,188)}${vanne('gVB',335,188)}<text x="178" y="196">VA</text><text x="368" y="196">VB</text>
<g clip-path="url(#cs)"><path d="M108 250H412V300H108Z" fill="var(--pan)"/><rect id="lA" x="100" width="320" fill="var(--A)"/><rect id="lB" x="100" width="320" fill="var(--B)"/></g>
<path class="n" d="M100 242H420V250H412L388 300H132L108 250H100Z"/><text x="30" y="282">Bascule</text>
${vanne('gVC',360,317)}<text x="393" y="326">VC</text>
<path class="n" d="M206 300V318M224 300V318"/><circle cx="215" cy="362" r="44" style="fill:var(--pan)" class="n"/>
<path id="aig" d="M215 366V330" stroke="var(--al)" stroke-width="5" stroke-linecap="round"/>
<text x="209" y="312" class="pt"></text>${rail('gz',215,318)}${rail('ga',259,370)}${rail('gb',190,398)}<text x="180" y="318">z</text><text x="275" y="377">a</text><text x="166" y="416">b</text>
<path class="c" d="M608 300H942A19 19 0 0 1 942 338H608A19 19 0 0 1 608 300Z"/><circle id="gMT" class="act" cx="609" cy="319" r="17"/><circle class="act" cx="941" cy="319" r="17"/>
<g id="tour"><path class="n" d="M609 302V336M592 319H626"/></g><text x="640" y="327">MT</text><text x="705" y="327" class="pt">Tapis d'amenage</text>
<path class="n" d="M905 262L985 198M925 282L998 224"/><g id="bri"></g>
<path d="M520 362H616" stroke="var(--al)" stroke-width="2" stroke-dasharray="6 5"/><rect x="616" y="352" width="34" height="20" class="act" id="gd"/><text x="660" y="370">d</text><text x="684" y="370" class="pt">détecteur de passage</text>
<path class="c" d="M440 690H520L540 760H420Z"/>
<g id="piv"><path class="c" d="M425 592H535V612A55 48 0 0 1 425 612Z"/><path d="M300 440H660L560 590H400Z" fill="var(--pan)"/>
<g clip-path="url(#cb)"><g id="eau"><rect id="nivB" fill="none" x="0" width="1000" height="600"/><rect id="nivA" fill="none" x="0" width="1000" height="600"/></g></g>
<path d="M480 590V556" stroke="var(--ink)" stroke-width="7"/><path id="pale" d="M410 556H550M410 556l10-12M550 556l-10 12" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" fill="none"/>
<path class="n" stroke-linejoin="round" d="M292 432H668V442H660L560 590H400L300 442H292Z"/><rect id="gMR" class="act" x="452" y="593" width="56" height="28"/><text x="464" y="614" style="font-size:18px">MR</text></g>
<circle id="gMP" class="act" cx="480" cy="670" r="30"/><text x="466" y="677" style="font-size:18px">MP</text><text id="sens" x="386" y="700" class="pt"></text>
${rail('gS0',408,606)}<path class="n" d="M408 615V650"/><text x="368" y="640">S0</text>${rail('gS1',650,708)}<path class="n" d="M650 717V750"/><text x="612" y="748">S1</text>
<text x="705" y="460">Malaxeur</text><text x="705" y="488" class="pt" id="ctn"></text><text x="705" y="514" class="pt" id="ang"></text>
<path id="jet" class="flux" d=""/><rect id="bac" x="700" width="180" fill="var(--A)"/><path class="n" d="M694 734L702 806H878L886 734"/><path class="n" d="M20 808H980"/><text x="900" y="790" class="pt">Produit fini</text></svg>`;
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), mel=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k), css=c=>`rgb(${c.map(Math.round)})`;
const cA=hex('#d59a2e'),cB=hex('#3f7fb0'),cK=hex('#b5482f');
const teinte=()=>teinteDe(pro);
const on=(id,v)=>$(id).classList.toggle('on',!!v);
const angAig=w=>w<.5?w*2*100:100+(w-.5)*2*115;
let defile=0;
function dessin2D(dt){
  defile+=dt*60;const T=pro.t*G.amax,mx=teinte();
  for(const k of ['VA','VB','VC','MT','MR','z','a','b','d','S0','S1'])on('g'+k,S[k]);on('gMP',S.MPp||S.MPm);$('sens').textContent=S.MPp?'MP+':S.MPm?'MP−':'';
  on('fA',S.VA);on('fB',S.VB);on('fC',S.VC&&pro.w>0);for(const i of ['fA','fB','fC','jet'])$(i).setAttribute('stroke-dashoffset',-defile*2.5);
  const hA=46*Math.min(1,pro.sA),hB=46*Math.min(1,pro.sB);
  $('lA').setAttribute('y',300-hA);$('lA').setAttribute('height',hA);$('lB').setAttribute('y',300-hA-hB);$('lB').setAttribute('height',hB);
  $('aig').setAttribute('transform',`rotate(${angAig(Math.min(1,pro.w))} 215 362)`);
  {const L=[];for(const x of pro.q){const X=G.bord+x;if(X<975)L.push([X,271])}for(const c of pro.chute)L.push([544,c.y-14]);const B=$('bri');while(B.childElementCount<L.length){const q=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v] of Object.entries({width:52,height:28,fill:'var(--K)',stroke:'var(--ink)','stroke-width':2}))q.setAttribute(k,v);B.append(q)}[...B.children].forEach((q,i)=>{const l=L[i];q.style.display=l?'':'none';if(l){q.setAttribute('x',l[0]);q.setAttribute('y',l[1])}})}
  $('tour').setAttribute('transform',S.MT?`rotate(${-defile*2.4%360} 609 319)`:'');
  $('piv').setAttribute('transform',`rotate(${T} ${G.px} ${G.py})`);$('eau').setAttribute('transform',`rotate(${-T} ${G.px} ${G.py})`);
  const h=pro.h??600,yb=590+pro.t*100,coupe=h+(yb-h)*(pro.vol?pro.B/pro.vol:0);
  $('nivB').setAttribute('y',pro.vol>.003?h:900);$('nivB').setAttribute('fill',css(mel(cB,mx,Math.max(pro.br,.25))));$('nivA').setAttribute('y',pro.vol>.003?coupe:900);$('nivA').setAttribute('fill',css(mel(cA,mx,Math.max(pro.br,.25))));
  $('pale').setAttribute('transform',`translate(480 0) scale(${S.MR?Math.cos(pro.rotor*1.6).toFixed(3):1} 1) translate(-480 0)`);
  const l=lip(pro.t);$('jet').setAttribute('d',`M${l[0]+4} ${l[1]}Q${l[0]+26} ${l[1]+8} ${l[0]+28} 800`);on('jet',pro.verse);$('jet').setAttribute('stroke',css(mx));if(pro.vol>.01)$('bac').setAttribute('fill',css(mx));
  $('bac').setAttribute('y',804-62*pro.bac);$('bac').setAttribute('height',62*pro.bac);
  $('ctn').textContent=`${Math.round(pro.N)} briquette${pro.N>=1.5?'s':''}, niveau ${Math.round(pro.vol/1.2*100)} %`;$('ang').textContent=`inclinaison ${Math.round(T)}°`;
}

/* ---------- GRAFCET 2 ---------- */
const ET=[[0,324,121],[1,185,252],[2,185,338],[3,185,425],[4,185,512],[5,510,295],[6,510,382],[7,463,512],[8,324,643],[9,324,730],[10,324,817],[11,324,903]];
const AC=[[0,'C1:=0',0],[1,'VA',0,'VA'],[2,'VB',0,'VB'],[3,'VC',0,'VC'],[5,'MT',0,'MT'],[6,'C1:=C1+1',0],[8,'MR',0,'MR'],[9,'MP+',0,'MPp'],[9,'MR',1,'MR'],[10,'MR',0,'MR'],[11,'MP−',0,'MPm']];
const x=i=>S['X'+i], C=()=>S.C1??0;
const TR=[[0,324,162,'Dcy.z.S0',()=>x(0),()=>S.Dcy&&S.z&&S.S0],[1,185,295,'a',()=>x(1),()=>S.a],[2,185,381,'b',()=>x(2),()=>S.b],[3,185,468,'z',()=>x(3),()=>S.z],[4,510,338,'↑d',()=>x(5),()=>S.d],
 [5,463,467,'C1=2',()=>x(6),()=>C()===2],[6,646,467,'C1<2',()=>x(6),()=>C()<2],[7,324,598,'1',()=>x(4)&&x(7),()=>true],[8,324,686,'t1/X8',()=>x(8),()=>S.PT1&&S.T1>=S.PT1],[9,324,773,'S1',()=>x(9),()=>S.S1],[10,324,860,'t2/X10',()=>x(10),()=>S.PT2&&S.T2>=S.PT2],[11,324,947,'S0',()=>x(11),()=>S.S0]];
const CH={ // chemins parcourus par le jeton, par étape d'arrivée
 1:()=>['M324 138V202H185V235'],2:()=>['M185 269V321'],3:()=>['M185 355V408'],4:()=>['M185 442V495'],5:()=>prec.X6||fug>0?['M510 399V423H646V510H738V249H510V278']:['M324 138V202H510V278'],
 6:()=>['M510 312V365'],7:()=>['M510 399V423H463V495'],8:()=>['M185 529V550H324V626','M463 529V550H324V626'],9:()=>['M324 660V713'],10:()=>['M324 747V800'],11:()=>['M324 834V886'],0:()=>prec.X11?['M324 920V988H89V76H324V104']:[]};
$('graf').innerHTML=`<g class="l"><path d="M324 138V202M167 202H528M167 207H528M185 207V495M510 207V423M440 423H672M463 423V495M646 423V510H738V249H510M185 529V548M463 529V548M162 548H482M162 553H482M324 553V988H89V76H324V104M80 515l9-10 9 10M729 385l9-10 9 10"/></g>`+
 TR.map(([i,X,Y,t])=>`<g class="tr" id="t${i}"><line x1="${X-12}" x2="${X+12}" y1="${Y}" y2="${Y}"/><text x="${X+22}" y="${Y+6}"${i===7?' text-decoration="underline"':''}>${t}</text></g>`).join('')+
 AC.map(([i,t,r,k],n)=>{const [,X,Y]=ET[i],w=t.length>6?112:88;return `<g class="ac" id="a${n}"><line class="l" x1="${X+23+r*94}" x2="${X+30+r*94}" y1="${Y}" y2="${Y}"/><rect x="${X+30+r*94}" y="${Y-17}" width="${w}" height="34"/>${i===8||i===10?`<rect class="jau" id="j${i}" x="${X+30}" y="${Y+11}" width="0" height="6"/>`:''}<text x="${X+38+r*94}" y="${Y+6}">${t}</text></g>`}).join('')+
 ET.map(([i,X,Y])=>`<g class="et" id="e${i}"><rect class="halo" x="${X-28}" y="${Y-22}" width="56" height="44"/><rect x="${X-23}" y="${Y-17}" width="46" height="34"/>${i?'':`<rect x="${X-18}" y="${Y-12}" width="36" height="24"/>`}<text x="${X}" y="${Y+6}" text-anchor="middle">${i}</text></g>`).join('')+`<g id="jetons"></g>`;
let prec={},fug=0,jetons=[];
function jeton(i){if(doux||document.body.dataset.page!=='animation')return;for(const d of CH[i]()){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);jetons.push({p,L:p.getTotalLength(),k:0})}}
const SENS={0:'Attente départ cycle',1:'Dosage du produit A',2:'Dosage du produit B',3:'Vidange de la bascule',4:'Bascule vidée, attente',5:'Amenage d’une briquette',6:'Comptage',7:'Deux briquettes amenées, attente',8:'Malaxage',9:'Pivotement vers le bas',10:'Vidange du malaxeur',11:'Retour en position haute'};
function changements(){ // détecte les évolutions, y compris l'étape 6 trop brève pour être lue
  if((S.C1??0)>(prec.C1??0)&&prec.C1!=null&&!prec.X6){if(!S.X6){fug=.45;jeton(6)}}
  for(let i=0;i<12;i++)if(S['X'+i]&&prec['X'+i]===false)jeton(i);
  prec={...S};
}
function dessinG(dt){
  fug=Math.max(0,fug-dt);
  for(let i=0;i<12;i++)on('e'+i,S['X'+i]);$('e6').classList.toggle('fug',fug>0&&!S.X6);
  AC.forEach(([i,,,k],n)=>on('a'+n,S['X'+i]&&(k?S[k]!==false:true)||(i===6&&fug>0)));
  for(const [i,,,,v,r] of TR){const V=!!v();$('t'+i).classList.toggle('val',V);$('t'+i).classList.toggle('vrai',!V&&!!r()&&i!==7&&i!==5&&i!==6)}
  $('j8').setAttribute('width',S.PT1?88*Math.min(1,(S.T1||0)/S.PT1):0);$('j10').setAttribute('width',S.PT2?88*Math.min(1,(S.T2||0)/S.PT2):0);
  jetons=jetons.filter(j=>(j.k+=dt/.45)<1);$('jetons').innerHTML=jetons.map(j=>{const p=j.p.getPointAtLength(j.L*j.k);return `<circle cx="${p.x}" cy="${p.y}" r="9"/>`}).join('');
  const a=[];for(let i=0;i<12;i++)if(S['X'+i])a.push(`X${i} ${SENS[i][0].toLowerCase()+SENS[i].slice(1)}`);const s=a.length?a.join(' · '):manu==='sorties'&&source==='sim'?'GRAFCET à l’arrêt : marche manuelle':'Aucune étape active lue';if($('act').textContent!==s)$('act').textContent=s;
}

/* ---------- entrées-sorties, grandeurs, diagnostics ---------- */
const adresse=k=>config?config.variables[k]:VARS.find(v=>v[0]===k)[3], BOOLS=VARS.filter(v=>v[2]==='E'||v[2]==='S');
const schema=()=>{PL=plan(adresse);$('cab').innerHTML=svg(PL);C3?.batir?.(PL)};
const listeES=()=>{schema();$('es').innerHTML=BOOLS.map(([k,l])=>`<div title="${l}" data-k="${k}"${/^[VM]/.test(k)?'':' class="ent"'}><i class="lampe" id="l${k}"></i><b>${NOM(k)}</b><small id="d${k}"></small></div>`).join('');BOOLS.forEach(([k])=>$('d'+k).textContent=adresse(k)||'non reliée')};
listeES();
$('gr').innerHTML=[['gC','C1'],['gT1','t1'],['gT2','t2'],['gP','Bascule']].map(([i,l])=>`<div><b>${l}</b><small id="${i}" style="font-size:18px;color:var(--ink)"></small></div>`).join('');
const sec=(v,p)=>v==null?'non relié':(v/1000).toFixed(1)+' s'+(p?' / '+(p/1000).toFixed(1)+' s':''), depuis={};
function diagnostics(){
  const R=[[S.S0&&S.S1,'S0 et S1 vrais en même temps : fin de course à contrôler'],[S.z&&(S.a||S.b),'z vrai avec a ou b vrai : capteurs de bascule incohérents'],[S.b&&S.a===false,'b vrai sans a : capteur a à contrôler'],[S.MPp&&S.MPm,'MP+ et MP− commandés ensemble'],[S.VA&&S.VB,'VA et VB ouvertes ensemble'],
   [S.VA&&S.X1===false||S.VB&&S.X2===false||S.VC&&S.X3===false||S.MT&&S.X5===false&&S.X6===false||S.MPp&&S.X9===false||S.MPm&&S.X11===false,'Une sortie est active sans son étape : adresses ou programme à vérifier'],
   [S.X0!=null&&!Array.from({length:12},(_,i)=>S['X'+i]).some(Boolean),'Aucune étape active : GRAFCET non initialisé ou adresses des étapes à vérifier']];
  const t=performance.now(),L=[];for(const [c,m] of R){if(c){depuis[m]??=t;if(t-depuis[m]>600)L.push(m)}else delete depuis[m]}
  if(source==='api')for(const [k,m] of Object.entries(erreurs))L.push(`${NOM(k)} (${adresse(k)}) : ${m}`);
  if(source==='api'){if(config.origine==='exemple')L.push('Adresses d’exemple, non confirmées par votre projet TIA : l’affichage peut être faux');
    if(!aEtapes())L.push('Étapes non trouvées dans le projet : GRAFCET reconstitué d’après les entrées et sorties réelles');
    const m=BOOLS.filter(([k])=>!config.variables[k]).map(([k])=>NOM(k));if(m.length)L.push('Variables non trouvées dans le projet : '+m.join(', '))}
  for(const h of PL.hors)if(h.a)L.push(`${NOM(h.k)} en ${h.a} : cette borne n’existe pas sur la CPU 1214C`);
  const s=L.join('|')||'ok';if($('diag').dataset.s!==s){$('diag').dataset.s=s;$('diag').replaceChildren(...(L.length?L:['Aucune incohérence détectée']).map(m=>{const li=document.createElement('li');li.textContent=m;li.className=L.length?'ko':'';return li}))}
}
function tableaux(){
  for(const [k] of BOOLS){on('l'+k,S[k]);$('l'+k).classList.toggle('nul',S[k]==null)}
  $('gC').textContent=S.C1==null?'non relié':`${S.C1} / 2`;$('gT1').textContent=sec(S.T1,S.PT1);$('gT2').textContent=sec(S.T2,S.PT2);$('gP').textContent=Math.round(pro.w*100)+' %'+(source==='api'?' (estimé)':'');
  if(passerelle)for(const [k] of VARS){const o=$('o'+k),v=source==='api'&&lien==='ok'?S[k]:null;if(!o)continue;o.textContent=erreurs[k]?'erreur':v==null?'':v===true?'1':v===false?'0':v;o.className=erreurs[k]?'ko':''}
  diagnostics();toucheManuel();
}
/* ---------- chronogramme ---------- */
const hist=[];let temps=0,trace=0;
function chrono(dt){
  if(source==='sim'||lien==='ok')temps+=dt;const n=BOOLS.reduce((m,[k],i)=>m|(S[k]?1<<i:0),0);
  if(!hist.length||hist.at(-1)[1]!==n)hist.push([temps,n]);while(hist.length>2&&hist[1][0]<temps-40)hist.shift();
  if((trace+=dt)<.1)return;trace=0;
  const c=$('chr'),r=Math.min(2,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=W*r;c.height=H*r}
  const g=c.getContext('2d'),st=getComputedStyle(c),enc=st.color;g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);g.font='600 14px Barlow,"Segoe UI",sans-serif';g.textBaseline='middle';
  const x0=48,p=(H-22)/BOOLS.length,X=t=>x0+(t-temps+40)/40*(W-x0-4);g.fillStyle=enc;g.globalAlpha=.7;for(let s=0;s<=40;s+=10){g.fillText(s===40?'0 s':`−${40-s}`,Math.min(W-26,X(temps-40+s)-8),H-8)}
  BOOLS.forEach(([k],i)=>{const y=i*p+p/2;g.globalAlpha=1;g.fillStyle=enc;g.fillText(NOM(k),2,y);g.globalAlpha=.25;g.fillRect(x0,y+p*.3,W-x0-4,1);g.globalAlpha=1;g.fillStyle=i<7?'#3f7fb0':'#1f9d3a';
    let deb=null;const fin=t=>{const a=Math.max(x0,X(deb)),b=X(t);if(b>a)g.fillRect(a,y-p*.32,Math.max(1.5,b-a),p*.62);deb=null};for(const h of hist){const v=h[1]>>i&1;if(v&&deb===null)deb=h[0];else if(!v&&deb!==null)fin(h[0])}if(deb!==null)fin(temps)});
}
/* ---------- simulation ---------- */
const nb=(i,d)=>{const v=parseFloat($(i).value);return v>=+$(i).min&&v<=+$(i).max?v:d};
// Simulation manuelle : manu vaut null (automatique), 'sorties' ou 'capteurs'
let ts=[0,0],fini=[false,false],manu=null,cmd={},cap={},dit='';const aide=t=>{dit=t};
function bloque(k,c){ // renvoie la raison du verrouillage, ou ''
  if((k==='VA'||k==='VB')&&c.b)return 'Bascule pleine : videz-la avec VC.';
  if((k==='VC'||k==='MT')&&!c.S0)return `${NOM(k)} : action bloquée, le malaxeur doit être en position haute (S0).`;
  if((k==='VC'||k==='MT')&&pro.vol>1.6)return 'Malaxeur plein : pivotez-le avec MP+ pour le vider.';
  if(k==='VC'&&(cmd.VA||cmd.VB))return 'Fermez VA et VB avant de vider la bascule.';
  if((k==='VA'||k==='VB')&&cmd.VC)return 'Fermez VC avant de remplir la bascule.';
  if(k==='MPp'&&c.S1)return 'Position basse atteinte (S1) : MP+ arrêté.'+(cmd.MR?' t2 démarre.':'');if(k==='MPm'&&c.S0)return 'Position haute atteinte (S0) : MP− arrêté.';
  if(k==='MPp'&&cmd.MPm||k==='MPm'&&cmd.MPp)return 'MP+ et MP− sont interdits ensemble : arrêtez l’autre d’abord.';return ''}
function simuler(dt){
  const t1=nb('t1',5)*1000,t2=nb('t2',8)*1000;let r=Math.min(dt,.1)*nb('vit',1);
  while(r>0){const h=Math.min(.01,r);r-=h;
    if(manu==='sorties'){ // marche manuelle : le GRAFCET est à l'arrêt, les verrouillages restent actifs
      const c=pro.capteurs();for(const k in cmd){const m=cmd[k]&&bloque(k,c);if(m){cmd[k]=false;aide(m)}}
      // t1 et t2 tournent seuls : malaxage en haut, puis pivotement ; vidange en bas, puis retour
      ts[0]=cmd.MR&&c.S0&&!cmd.MPp?ts[0]+h*1000:0;ts[1]=cmd.MR&&c.S1&&!cmd.MPm?ts[1]+h*1000:0;
      if(ts[0]>=t1){cmd.MPp=true;fini[0]=true;aide('Fin de t1 : MP+ démarre automatiquement.')}
      if(ts[1]>=t2){cmd.MR=false;cmd.MPm=true;fini[1]=true;aide('Fin de t2 : MR s’arrête et MP− démarre automatiquement.')}
      S={...c,...cmd,Dcy:false,C1:0,T1:Math.min(ts[0],t1),T2:Math.min(ts[1],t2),PT1:t1,PT2:t2};for(let i=0;i<12;i++)S['X'+i]=null;changements();pro.maj(h,S,false);continue}
    if(!manu&&gra.X[0]&&$('rep').checked){attente-=h;if(attente<=0){dcy=true;attente=1.5}}
    const e=manu?{...cap}:{...pro.capteurs(),Dcy:dcy};gra.cycle(e,t1,t2,h*1000);if(!gra.X[0])dcy=false;
    S={...e,...gra.sorties(),C1:gra.C1,T1:gra.T1,T2:gra.T2,PT1:t1,PT2:t2};gra.X.forEach((v,i)=>S['X'+i]=v);
    changements();pro.maj(h,S,!!manu)}
}
$('dcy').onclick=()=>{
  if(manu){ // même effet que l'entrée Dcy ; depuis l'onglet « Sorties », le GRAFCET reprend la main
    if(manu==='sorties')mode('capteurs');const x0=gra.X[0],ok=cap.z&&cap.S0;actionner('Dcy');
    if(!x0)aide('Cycle déjà en cours : Dcy est sans effet avant le retour à X0.');else if(!ok)aide('Départ refusé : il faut z (bascule vide) et S0 (malaxeur en haut).');return}
  dcy=true;setTimeout(()=>dcy=false,600)};
$('init').onclick=()=>{razManuel();gra.init();pro.raz();prec={};fug=0;jetons=[];attente=1.2;dcy=false;$('rep').checked=false};
const SUITE={0:'Cliquez sur Départ cycle, avec z et S0 actifs.',1:'Actionnez a.',2:'Actionnez b.',3:'Actionnez z.',5:'Actionnez d.',8:'t1 tourne seul, puis le cycle passe à X9.',9:'Actionnez S1.',10:'t2 tourne seul, puis le cycle passe à X11.',11:'Actionnez S0.'};
function razManuel(){cmd={VA:false,VB:false,VC:false,MT:false,MR:false,MPp:false,MPm:false};cap={Dcy:false,a:false,b:false,z:true,d:false,S0:true,S1:false};dit='';ts=[0,0];fini=[false,false]}
function mode(m){manu=m;razManuel();const rep=$('rep').checked;gra.init();pro.raz();prec={};fug=0;jetons=[];attente=1.2;dcy=false;$('rep').checked=rep;
  $('bMan').setAttribute('aria-pressed',!!m);$('bMan').textContent=m?'Revenir en automatique':'Mode manuel';$('lRep').hidden=!!m;$('manuel').hidden=!m;$('corps').classList.toggle('entrees',m==='capteurs');$('mSor').setAttribute('aria-pressed',m==='sorties');$('mCap').setAttribute('aria-pressed',m==='capteurs');
  $('touches').innerHTML=!m?'':VARS.filter(v=>v[2]===(m==='sorties'?'S':'E')).map(([k,l])=>`<button id="k${k}" aria-pressed="false"><i class="lampe"></i><b>${NOM(k)}</b><small>${l}</small></button>`).join('')}
$('bMan').onclick=()=>mode(manu?null:'capteurs');$('mSor').onclick=()=>mode('sorties');$('mCap').onclick=()=>mode('capteurs');
$('touches').onclick=ev=>{const b=ev.target.closest('button');if(b)actionner(b.id.slice(1))};
// En mode « Entrées », on clique aussi sur la liste, sur les capteurs du synoptique et sur ceux du schéma de raccordement
$('es').onclick=ev=>{const d=ev.target.closest('.ent');if(d&&manu==='capteurs'&&source==='sim')actionner(d.dataset.k)};
const SYN=[['z',215,318],['a',259,370],['b',190,398],['d',633,362],['S0',408,606],['S1',650,708]];
function vise(id,ev){if(manu!=='capteurs'||source!=='sim')return null;const s=$(id).querySelector('svg'),p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(s.getScreenCTM().inverse());let m=null,d0=34;
  if(id==='syn')for(const [k,X,Y] of SYN){const d=Math.hypot(p.x-X,p.y-Y);if(d<d0){d0=d;m=k}}else if(p.y>90&&p.y<400)for(const {k,x} of PL.E){const d=Math.abs(p.x-x+6);if(d<23&&d<d0){d0=d;m=k}}return m}
for(const id of ['syn','cab']){$(id).addEventListener('click',ev=>{const k=vise(id,ev);if(k)actionner(k)});$(id).addEventListener('pointermove',ev=>$(id).querySelector('svg').classList.toggle('vise',!!vise(id,ev)))}
function actionner(k){dit='';
  if(manu==='sorties'){if(cmd[k])cmd[k]=false;else{const m=bloque(k,pro.capteurs());if(m)aide(m);else cmd[k]=true}return}
  if(k==='Dcy'||k==='d'){cap[k]=true;setTimeout(()=>cap[k]=false,350);return} // impulsions
  const v=cap[k]=!cap[k]; // les capteurs liés restent cohérents entre eux
  if(k==='a')v?cap.z=false:cap.b=false;if(k==='b'&&v){cap.a=true;cap.z=false}if(k==='z'&&v)cap.a=cap.b=false;if(k==='S0'&&v)cap.S1=false;if(k==='S1'&&v)cap.S0=false};
function toucheManuel(){if(!manu||source!=='sim')return;
  if(manu==='capteurs'){if(gra.X[9])fini[0]=true;if(gra.X[11])fini[1]=true;if(gra.X[1]||gra.X[5]||gra.X[8])fini=[false,false]}else if(S.T1>0)fini=[false,false];
  [['tp1',S.T1,S.PT1],['tp2',S.T2,S.PT2]].forEach(([i,v,p],n)=>{const e=$(i),f=fini[n]&&!v;e.children[1].textContent=v>0?`${(v/1000).toFixed(1)} / ${(p/1000).toFixed(1)} s`:f?'terminé':`en attente, ${(p/1000).toFixed(1)} s`;e.lastChild.firstChild.style.width=(f?100:p?Math.min(100,v/p*100):0)+'%';e.classList.toggle('fini',f)});for(const b of $('touches').children){const v=!!S[b.id.slice(1)];b.classList.toggle('on',v);b.firstChild.classList.toggle('on',v);b.setAttribute('aria-pressed',v)}
  let t=dit;if(!t)t=manu==='sorties'?'Cliquez sur une sortie pour la mettre en marche ou l’arrêter. Avec MR en marche, t1 et t2 s’enchaînent seuls. Pour agir sur Dcy, a, b, z, d, S0 et S1, choisissez « Entrées ».':gra.X.map((x,i)=>x&&SUITE[i]&&!(i===11&&cap.S0)?`X${i} : ${SUITE[i]}`:'').filter(Boolean).join(' ');if($('aide').textContent!==t)$('aide').textContent=t}
/* ---------- GRAFCET reconstitué, si le projet n'expose pas ses étapes ----------
   Déduit des sorties et capteurs réels ; utilisé seulement quand aucune étape n'est lisible. */
let obs=null;const aEtapes=()=>config&&Object.entries(config.variables).some(([k,v])=>k[0]==='X'&&v);
function reconstituer(){
  const t=performance.now();obs??={g:null,dr:null,p:null,C:0,d:S.d,tg:t,td:t,tp:t};const o=obs,repos=!['VA','VB','VC','MT','MR','MPp','MPm'].some(k=>S[k]);
  const pose=(k,v)=>{if(o[k]!==v){o[k]=v;o['t'+k[0]]=t}};
  if(S.d&&!o.d&&(o.dr===5||S.MT))o.C++;o.d=S.d;
  if(S.MPp)pose('p',9);else if(S.MPm)pose('p',11);else if(S.MR)pose('p',o.p===9||o.p===10?10:8);
  else if(S.VA||S.VB||S.VC||S.MT){if(o.p!==null)pose('p',null);if(o.g===null&&o.dr===null&&!S.d)o.C=0;
    if(S.VA)pose('g',1);else if(S.VB)pose('g',2);else if(S.VC)pose('g',3);else if(o.g===3)pose('g',4);
    if(S.MT){if(o.dr!==5){o.dr=5}o.td=t}else if(o.dr===5&&(o.C>=2||t-o.td>400))o.dr=7}
  else if(o.p===11||o.p===0||(o.p===null&&o.g===null&&o.dr===null&&S.z&&S.S0))pose('p',0);
  else if(o.g===3&&!S.VC)pose('g',4);
  if(o.p!==null){o.g=o.dr=null;if(o.p===0)o.C=0}
  for(let i=0;i<12;i++)S['X'+i]=o.p===i||o.g===i||o.dr===i;
  if(S.C1==null||!config.variables.C1)S.C1=o.C;
}
// T1 et T2 sont dans des DB non lisibles de l'extérieur : durée mesurée ici, consignes reprises du programme fourni
const tps={};function chronos(){const n=performance.now();for(const [x,t,p,c] of [['X8','T1','PT1',5000],['X10','T2','PT2',8000]]){if(!S[x])tps[t]=null;else tps[t]??=n;
  if(!config.variables[t])S[t]=S[x]?Math.min(c,n-tps[t]):0;if(!config.variables[p])S[p]=c}}
/* ---------- liaison API ---------- */
let flux=null;
const vide=()=>{S={};for(const v of VARS)S[v[0]]=null};
function choisir(s){
  if(s==='api'&&!passerelle){$('conf').open=true;$('conf').scrollIntoView({behavior:doux?'auto':'smooth'});return}
  source=s;$('srcSim').setAttribute('aria-pressed',s==='sim');$('srcApi').setAttribute('aria-pressed',s==='api');$('cmd').hidden=s==='api';$('manuel').hidden=s==='api'||!manu;$('cmdApi').hidden=s!=='api'||objet==='cablage';
  pro.raz();gra.init();prec={};hist.length=0;temps=0;erreurs={};obs=null;flux?.close();flux=null;vide();
  if(s==='api'){dernier=0;lien='attente';message='Connexion à l’API…';flux=new EventSource('./api/flux');flux.onmessage=e=>{const m=JSON.parse(e.data);dernier=performance.now();lien=m.lien;message=m.msg||'';erreurs=m.err||{};if(m.lien==='ok'){S={...S,...m.v};if(!aEtapes())reconstituer();chronos();changements();dispatchEvent(new CustomEvent('etat-api',{detail:S}))}else obs=null}}
}
$('srcSim').onclick=()=>choisir('sim');$('srcApi').onclick=()=>choisir('api');
function entete(){
  const mort=source==='api'&&(lien!=='ok'||performance.now()-dernier>2500);
  const txt=source==='sim'?(manu?'Simulation manuelle':'Données simulées'):mort?(lien==='ok'?'Liaison perdue, dernières valeurs figées':message):`En ligne avec ${config?.ip} · lecture seule`;
  if($('etat').textContent!==txt)$('etat').textContent=txt;$('tete').className=source==='sim'?'':mort?'perdu':'ligne';$('corps').classList.toggle('perdu-vue',mort);return mort}
const remplir=()=>{$('ip').value=config.ip;$('rack').value=config.rack;$('slot').value=config.slot;$('adr').innerHTML=VARS.map(([k,l])=>`<label title="${l}">${NOM(k)}<input id="i${k}" autocomplete="off" spellcheck="false"><output id="o${k}"></output></label>`).join('');VARS.forEach(([k])=>$('i'+k).value=config.variables[k]||'')};
$('lire').onclick=()=>{let n=0;for(const l of $('tab').value.split(/\r?\n/)){const c=l.split('\t').map(s=>s.trim().replace(/^"|"$/g,'')),ad=c.find(s=>/^%(I|E|Q|A|M|DB)/i.test(s));if(!ad)continue;
  const v=VARS.find(([k,,,,al])=>c.some(s=>s===NOM(k)||s===k||s.toLowerCase()===k.toLowerCase()&&k.length>1||al.includes(s.toLowerCase())));if(v){$('i'+v[0]).value=ad;n++}}
  $('retour').textContent=n?`${n} adresse${n>1?'s':''} reprise${n>1?'s':''}. Vérifiez puis enregistrez.`:'Aucun nom reconnu. Complétez les adresses à la main.'};
$('sauve').onclick=async()=>{const c={ip:$('ip').value.trim(),rack:+$('rack').value,slot:+$('slot').value,variables:{}};VARS.forEach(([k])=>c.variables[k]=$('i'+k).value.trim());
  try{const r=await fetch('./api/config',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(c)}),j=await r.json();if(!r.ok)throw Error(j.erreur);config=j;listeES();$('retour').textContent='Enregistré.';choisir('api')}catch(e){$('retour').textContent=e.message}};
const appliquer=c=>{const neuf=JSON.stringify(c)!==JSON.stringify(config);config=c;if(neuf){remplir();listeES()}return neuf};
const lire=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok&&/json/.test(r.headers.get('content-type'))?r.json():null);
async function suivreAuto(){ // suit la synchronisation automatique, puis se met en ligne
  for(;;){const a=await lire('./api/auto');if(!a)return;const c=await lire('./api/config');const neuf=appliquer(c);
    const l=[a.enCours?a.etape+'…':'',a.tia].filter(Boolean);if(!a.enCours&&!c.ip)l.push(a.apis.length?'Plusieurs API possibles : choisissez le vôtre.':'Aucun API S7 détecté sur le réseau de ce PC.');
    $('synchro').textContent=l.join(' · ');$('resync').disabled=a.enCours;
    $('choix').replaceChildren(...(a.enCours||a.apis.some(x=>x.ip===c.ip)?[]:a.apis).map(x=>{const b=document.createElement('button');b.textContent='Se connecter à '+x.ip;b.onclick=async()=>{await fetch('./api/config',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...config,...x})});await suivreAuto();choisir('api')};return b}));
    if(a.apis.length&&!a.enCours&&!a.apis.some(x=>x.ip===c.ip))$('conf').open=true;
    if(neuf&&c.ip)choisir('api');if(!a.enCours)return;await new Promise(r=>setTimeout(r,1000))}
}
$('resync').onclick=async()=>{await fetch('./api/auto',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});suivreAuto()};
lire('./api/config').then(c=>{if(!c?.variables)return;passerelle=true;$('sansp').hidden=true;$('avecp').hidden=false;appliquer(c);choisir('api');return suivreAuto()}).catch(()=>{});
/* ---------- vues et boucle ---------- */
const PANNE='La vue 3D ne peut pas s’afficher sur ce navigateur (WebGL indisponible). La vue 2D reste utilisable.';
async function voir(v){vue=v;const c=objet==='cablage',d=v==='3D';$('v2').setAttribute('aria-pressed',!d);$('v3').setAttribute('aria-pressed',d);$('oPro').setAttribute('aria-pressed',!c);$('oCab').setAttribute('aria-pressed',c);
  $('syn').style.display=!c&&!d?'':'none';$('v3d').style.display=!c&&d?'block':'none';$('cab').style.display=c&&!d?'block':'none';$('c3d').style.display=c&&d?'block':'none';$('cmdCab').hidden=!c;$('cmdApi').hidden=c||source!=='api';
  if(d&&!c&&!V3){V3={maj(){}};try{V3=(await import('./vue3d.js')).creer($('v3d'),pro,teinte)}catch(e){V3=null;const p=$('v3d').querySelector('p');if(p)p.textContent=PANNE;console.warn(e)}}
  if(d&&c&&!C3){C3={maj(){}};try{C3=(await import('./cablage3d.js')).creer($('c3d'));C3.batir(PL)}catch(e){C3=null;const p=$('c3d').querySelector('p');if(p)p.textContent=PANNE;console.warn(e)}}}
$('v2').onclick=()=>voir('2D');$('v3').onclick=()=>voir('3D');
const montrer=o=>{objet=o;voir(vue)};$('oPro').onclick=()=>montrer('procede');$('oCab').onclick=()=>montrer('cablage');
let lent=1;
function image(dt){
  const mort=entete();
  if(source==='sim')simuler(dt);else if(!mort)pro.maj(Math.min(dt,.1),S,true);
  const v=mort?{}:S;if(objet==='cablage'){if(vue==='2D')maj2D(PL,v,$);else C3?.maj(v,dt)}else if(vue==='2D')dessin2D(mort?0:dt);else V3?.maj(S,mort?0:dt);
  son.maj(v,pro,vue==='3D'&&!mort);
  dessinG(dt);if((lent+=dt)>.1){lent=0;tableaux()}chrono(dt);
}
let av=performance.now();
const boucle=t=>{if(document.body.dataset.page!=='animation'){av=t;requestAnimationFrame(boucle);return}const dt=Math.min(.25,(t-av)/1000);av=t;image(dt);requestAnimationFrame(boucle)};requestAnimationFrame(boucle);
// onglet masqué ou autre page : rien n'est calculé ni dessiné, et le son s'arrête
addEventListener('visibilitychange',()=>document.hidden&&son.maj(S,pro,false));
addEventListener('page',e=>{if(e.detail!=='animation')son.maj(S,pro,false)});addEventListener('aller-api',()=>choisir('api'));
const majSon=()=>{const a=son.etat();$('bSon').textContent=a?'Son activé':'Son coupé';$('bSon').setAttribute('aria-pressed',a)};let sonVoulu=true;
$('bSon').onclick=()=>{sonVoulu=!son.etat();son.activer(sonVoulu);majSon();if(sonVoulu&&vue!=='3D')voir('3D')};$('vol').oninput=e=>son.regler(e.target.value/100);
$('v3').addEventListener('click',()=>{if(sonVoulu){son.activer(true);majSon()}});
