// Sons de synthèse (Web Audio), pilotés par l'état réel des sorties : aucun fichier audio à charger.
let c=null,maitre,B={},av={},Nav=0,volume=.5,actif=false,bruit;
export const etat=()=>actif;
function boucle(noeuds,g0){const g=c.createGain();g.gain.value=0;noeuds.at(-1).connect(g);g.connect(maitre);return {g,g0}}
const osc=(type,f)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.start();return o},filtre=(type,f,q=1)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b},source=()=>{const s=c.createBufferSource();s.buffer=bruit;s.loop=true;s.start(0,Math.random()*2);return s},suite=(...n)=>{n.reduce((a,b)=>(a.connect(b),b));return n};
function creer(){
  c=new (window.AudioContext||window.webkitAudioContext)();maitre=c.createGain();maitre.gain.value=0;const lim=c.createDynamicsCompressor();maitre.connect(lim);lim.connect(c.destination);
  bruit=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=bruit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  B.MT=boucle(suite(osc('sawtooth',62),filtre('lowpass',260)),.16);B.MTb=boucle(suite(source(),filtre('bandpass',420,2)),.05);
  B.MR=boucle(suite(osc('triangle',49),filtre('lowpass',400)),.34);const br=filtre('bandpass',300,1.2),am=c.createGain();am.gain.value=.5;const l=osc('sine',4.6),lg=c.createGain();lg.gain.value=.5;l.connect(lg);lg.connect(am.gain);B.MRb=boucle(suite(source(),br,am),.3);
  B.MP=boucle(suite(osc('sawtooth',118),filtre('lowpass',620,3)),.12);
  B.V=boucle(suite(source(),filtre('bandpass',2600,.8)),.11);B.J=boucle(suite(source(),filtre('bandpass',1300,.7)),.17);
}
const coup=(f,duree,gain,type='bandpass',q=1.5)=>{const s=c.createBufferSource();s.buffer=bruit;const b=filtre(type,f,q),g=c.createGain(),t=c.currentTime;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0005,t+duree);s.connect(b);b.connect(g);g.connect(maitre);s.start(t,Math.random()*2,duree+.05)};
const note=(f,duree,gain,fin=f)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(fin,t+duree);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0005,t+duree);o.connect(g);g.connect(maitre);o.start(t);o.stop(t+duree+.02)};
export function activer(v){ // toujours appelé depuis un clic
  if(v&&!c){try{creer()}catch{return actif=false}}actif=v&&!!c;if(c&&v)c.resume();return actif}
export const regler=v=>{volume=v};
export function maj(S,pro,audible){
  if(!c)return;const on=actif&&audible,t=c.currentTime,rampe=(p,v,k)=>p.setTargetAtTime(v,t,k);rampe(maitre.gain,on?volume:0,.06);
  if(!on){if(!actif&&c.state==='running'&&maitre.gain.value<.002)c.suspend();av={...S};Nav=pro.N;return}
  const n={MT:S.MT,MTb:S.MT,MR:S.MR,MRb:S.MR&&pro.vol>.02,MP:S.MPp||S.MPm,V:S.VA||S.VB||(S.VC&&pro.w>0),J:pro.verse};for(const k in B)rampe(B[k].g.gain,n[k]?B[k].g0:0,n[k]?.12:.09);
  for(const k of ['VA','VB','VC','MT','MR','MPp','MPm'])if(!!S[k]!==!!av[k]){coup(k[0]==='V'?3200:1500,.035,.7);note(S[k]?190:140,.05,.35,80);if(k[0]==='V')coup(5200,S[k]?.16:.28,.16,'highpass',.5)}
  for(const k of ['S0','S1'])if(S[k]&&!av[k])coup(2400,.02,.35);if(S.Dcy&&!av.Dcy)coup(2000,.03,.5);
  if(pro.N>Nav+.6){note(120,.16,.8,52);coup(500,.12,.6,'lowpass')}Nav=pro.N;av={...S};
}
