// Navigation entre les pages, téléchargements, rapport en ligne et page de test pratique.
import {VARS,NOM} from './procede.js';
const $=i=>document.getElementById(i),PAGES=['accueil','cahier','animation','rapport','test'];
const montrer=()=>{const h=location.hash.slice(1),p=PAGES.includes(h)?h:'accueil';document.body.dataset.page=p;scrollTo(0,0);if(p==='rapport')rapport();if(p!=='test')$('video').pause();dispatchEvent(new CustomEvent('page',{detail:p}))};
const aller=p=>{if(location.hash==='#'+p)montrer();else location.hash=p};
addEventListener('hashchange',montrer);document.querySelectorAll('.ret').forEach(b=>b.onclick=()=>aller('accueil'));document.querySelectorAll('.va-anim').forEach(b=>b.onclick=()=>aller('animation'));
$('menu1').onclick=()=>aller('cahier');$('menu2').onclick=()=>aller('animation');$('menu5').onclick=()=>aller('test');
// Fichiers présents dans le dossier « documents » du PC, quand la passerelle tourne
let local=null;const pret=fetch('./api/documents').then(r=>r.ok&&/json/.test(r.headers.get('content-type'))?r.json():null).then(d=>{local=d;if(d?.video)video('./fichiers/'+encodeURIComponent(d.video))}).catch(()=>{});
const dl=(url,nom)=>{const a=document.createElement('a');a.href=url;a.download=nom;document.body.append(a);a.click();a.remove()};
const claudeDl=window.claude?.use?window.claude.use('downloads').catch(()=>null):null;
// Coffre : les documents ne sont stockés que chiffrés (AES-256) ; la clé vient du mot de passe et reste en mémoire
let cle=null,secret='';const oct=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),coffre=n=>fetch(`./documents/coffre/${n}.json`).then(r=>{if(!r.ok)throw Error('absent');return r.json()});
const ouvrir=async(n,k=cle)=>{const o=await coffre(n);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:oct(o.iv)},k,oct(o.donnees)))};
async function essayer(m){const o=await coffre('controle'),b=await crypto.subtle.importKey('raw',new TextEncoder().encode(m),'PBKDF2',false,['deriveKey']),k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:oct(o.sel),iterations:600000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['decrypt']);await ouvrir('controle',k);cle=k;secret=m}
let attente=null;const fermer=v=>{$('coffre').close();$('mdp').value='';const f=attente;attente=null;f?.(v)};
const deverrouiller=()=>cle?Promise.resolve(true):new Promise(r=>{attente=r;$('mdpErr').textContent=window.crypto?.subtle?'':'Ouvrez cette page en https ou sur le PC de la passerelle pour déverrouiller.';$('coffre').showModal();$('mdp').focus()});
$('fMdp').onsubmit=async e=>{e.preventDefault();const m=$('mdp').value;if(!m)return;$('mdpOk').disabled=true;$('mdpErr').textContent='Vérification…';try{await essayer(m);fermer(true)}catch(x){$('mdpErr').textContent=x?.name==='OperationError'?'Mot de passe incorrect.':'Vérification impossible. Réessayez.';$('mdp').select()}$('mdpOk').disabled=false};
$('mdpNon').onclick=()=>fermer(false);$('coffre').addEventListener('cancel',e=>{e.preventDefault();fermer(false)});
async function telecharger(source,info,secours){
  if(!await deverrouiller()){info.textContent='Mot de passe requis pour télécharger.';return}
  info.textContent='Préparation du fichier…';
  try{await pret;let nom,data,complet=false;
    if(source==='projet-tia'&&local?.tia){const r=await fetch('./api/archive-tia',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mdp:secret})});if(!r.ok)throw Error('refus');nom=local.tia;data=await r.blob();complet=true}
    else{const f=JSON.parse(await ouvrir(source));nom=f.nom;data=new Blob([oct(f.b64)])}
    if(local||!window.claude){const u=URL.createObjectURL(data);dl(u,nom);setTimeout(()=>URL.revokeObjectURL(u),6e4)}
    else{const d=claudeDl&&await Promise.race([claudeDl,new Promise(r=>setTimeout(()=>r(null),6000))]);if(!d){info.textContent=secours.texte;secours.faire?.();return}await d.save({filename:nom,data})}
    info.textContent=complet?'Archive complète du projet TIA Portal téléchargée.':source==='projet-tia'?'Téléchargé : fichier .ap15_1, programme et table de variables. L’archive complète .zap15_1 n’est pas encore jointe.':'Rapport téléchargé.';
  }catch(e){info.textContent=/declin|cancel|denied/i.test(e?.code||e?.message||'')?'Téléchargement annulé.':'Le téléchargement n’a pas abouti. Réessayez.'}}
const lireR={texte:'Le téléchargement n’est pas disponible depuis ce lien partagé. Voici le rapport à lire en ligne.',faire:()=>{$('infoR').textContent=lireR.texte;aller('rapport')}};
$('menu3').onclick=()=>telecharger('rapport',$('info'),lireR);$('dlR').onclick=()=>telecharger('rapport',$('infoR'),lireR);
$('menu4').onclick=()=>telecharger('projet-tia',$('info'),{texte:'Le téléchargement n’est pas disponible depuis ce lien partagé. Utilisez la version installée sur le PC.'});
let charge=false;async function rapport(){if(charge)return;$('ouvrirR').hidden=!!cle;if(!cle)return;charge=true;const L=JSON.parse(await ouvrir('pages'));$('pagesR').replaceChildren(...L.map((b,i)=>{const m=new Image();m.alt=`Rapport, page ${i+1}`;m.width=786;m.height=1111;m.src='data:image/jpeg;base64,'+b;return m}))}
$('ouvrirR').onclick=async()=>{if(await deverrouiller())rapport()};
// Tableaux du cahier des charges
for(const [f,t] of [['E','tE'],['S','tS']])$(t).innerHTML=VARS.filter(v=>v[2]===f).map(([k,l,,a])=>`<tr><td><b>${NOM(k)}</b></td><td>${a}</td><td>${l}</td></tr>`).join('');
// Test pratique
function video(u){$('video').src=u;$('video').hidden=false;$('sansV').hidden=true}
$('choisirV').onclick=()=>$('fV').click();$('fV').onchange=e=>{const f=e.target.files[0];if(f)video(URL.createObjectURL(f))};
$('enLigne').onclick=()=>{aller('animation');dispatchEvent(new Event('aller-api'))};
const T=[['Mise sous tension','Étape X0 active, compteur à zéro',S=>S.X0&&!S.C1],['Dcy avec z et S0 actifs','Départ simultané de X1 et X5',S=>S.X1&&S.X5],['Capteur a','Passage de X1 à X2',S=>S.X2],['Capteur b','Passage de X2 à X3',S=>S.X3],['Capteur z','Passage de X3 à X4, fin du dosage',S=>S.X4||S.X8],['Premier front de d','Première briquette comptée',S=>S.C1>=1],['Deuxième front de d','C1 = 2, X7 active, MT arrêté',S=>S.X7||S.X8&&S.C1===2],['X4 et X7 actives','X8 active, MR démarre',S=>S.X8&&S.MR],['Fin de t1','X9 active, MP+ commandé',S=>S.X9&&S.MPp],['S1','X10 active, MR maintenu',S=>S.X10&&S.MR],['Fin de t2','X11 active, MP− commandé, MR arrêté',S=>S.X11&&S.MPm&&!S.MR],['S0','Retour à X0, fin du cycle',(S,a)=>S.X0&&a.X11]];
$('tT').innerHTML=T.map(([a,r],i)=>`<tr><td>${i+1}</td><td>${a}</td><td>${r}</td><td id="tv${i}">à observer</td></tr>`).join('');
let av={};const vus=new Set();addEventListener('etat-api',({detail:S})=>{T.forEach(([,,f],i)=>{if(!vus.has(i)&&f(S,av)){vus.add(i);const c=$('tv'+i);c.className='vu';c.textContent='observé'}});if(S.X11)av={X11:true};else if(S.X1)av={};$('suivi').textContent=`${vus.size} essai${vus.size>1?'s':''} sur 12 observé${vus.size>1?'s':''} sur l’API connecté.`});
montrer();
