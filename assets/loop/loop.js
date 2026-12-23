/* L'ascension : accueil en boucle infinie (portage du prototype).
 * Usage : const loop = initLoop(THREE, { GLTFLoader }); … loop.destroy() au démontage de la page.
 * GLTFLoader (facultatif) : charge le modèle 3D de la chaussure (SHOE_GLB) ; sans lui, pas de chaussure à l'étape 4 (la chaussure dessinée par le code a été supprimée le 01/12/2026).
 * Prérequis : le balisage de loop.html est déjà dans le DOM, loop.css est chargée, three@0.128.0. */
import {projects as SITE_PROJECTS} from '~/data/projects';
import Lenis from 'lenis';   // lissage de la molette (12/12/2026, branche feat/lenis) : défilement natif conservé, voir « Lenis » plus bas
import {createWheelGate,wheelGate,STEP_MS,LOCK_MS} from '~/utils/wheelStep';
import {loopStages} from '~/utils/loopMarkup';
import {stageImageFallback as IMG_FB} from '~/data/stageImages';
import {TRAIL_TOTAL,summaryHtml} from '~/utils/stages';   // étapes de la trace (admin, sinon data/stages.ts)   // « un cran = un projet » sur la carte des expériences (filtre pur, testé)   // repli des chiffres clés et des photos des fiches projets (mêmes données que /projects)
export function initLoop(THREE,LOADERS={}){
  const __ac=new AbortController(),__sig=__ac.signal,__ivs=[];let DEAD=false;
  // les écouteurs de la fenêtre sont annulés à la destruction
  const addEventListener=(t,f,o)=>window.addEventListener(t,f,(o&&typeof o==='object')?{...o,signal:__sig}:{capture:!!o,signal:__sig});
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
/* Reflet de l'aiguille du compas dans la goutte (27/11/2026, demande d'Adri : « l'aiguille du compas doit être visible par reflet dans la goutte d'eau,
   pour garder un lien ») : l'aiguille (nord cuivre, sud ardoise, couleurs --needle-1 / --needle-3 du cadran) est placée derrière le spectateur et réfléchie
   par la surface de la goutte (vecteur réfléchi en espace vue → coordonnées de sphère) : petite, courbée par la goutte, elle bouge avec la normale.
   Même fonction pour la goutte de la carte (dMat) et sa jumelle de l'étape 4 (SHOE.heroDrop). uNdK : force (0 = absent), uNdA : angle de l'aiguille. */
const NDL_REFL_GLSL='uniform vec3 uNdN,uNdS;uniform float uNdK,uNdA,uNdZ;uniform vec2 uNdC;float ndlRefl(vec3 n,vec3 v,out vec3 col){vec3 r=reflect(-v,n);float m=2.*sqrt(r.x*r.x+r.y*r.y+(r.z+1.)*(r.z+1.));vec2 p=r.xy/m+.5-uNdC;float cs=cos(uNdA),sn=sin(uNdA);p=vec2(cs*p.x-sn*p.y,sn*p.x+cs*p.y);p/=uNdZ;float d=abs(p.x)/.036+abs(p.y)/.14;float k=1.-smoothstep(.82,1.,d);col=p.y>0.?uNdN:uNdS;float pv=1.-smoothstep(.007,.012,length(p));col=mix(col,vec3(.96,.92,.84),pv);return max(k,pv)*uNdK;}';
const NDL_C={dN:0xEE8F5E,dS:0x7E98BE,lN:0xC9602F,lS:0x34496A};   // --needle-1 / --needle-3, nuit et jour
/* 11/12/2026 (Adri : « un carré qui avance », à remplacer par une trace qui se matérialise dans le sol) : trace inscrite dans le sable, commune à l'étape 4
   (trMesh) et au bivouac (pathM) pour que le raccord 04 → 05 reste identique. Sillon de sable humide aux bords irréguliers (assombrit le sol), fil lumineux
   fin qui s'allume juste derrière, front de révélation organique (bruit, fondu 2,4 unités) au lieu d'une barre pleine largeur, lueur ronde à la pointe, grains
   qui scintillent dans le sillon, respiration lente du fil. X : -1..1 en travers, s : distance le long du trait (unités), len : longueur révélée, L : longueur
   totale. Retour prémultiplié (rgb ajouté, a = assombrissement) : matériau en TRACE_BLEND. */
const TRACE_GLSL='float trH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float trN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(trH(i),trH(i+vec2(1.,0.)),f.x),mix(trH(i+vec2(0.,1.)),trH(i+1.),f.x),f.y);}'+
  'vec4 trace(float X,float s,float len,float L,float t,vec3 C,float gl,float fl){float ax=abs(X);float fr=len+(trN(vec2(X*2.5,s*.35))-.5)*1.6;'+
  'float rev=smoothstep(fr,fr-2.4,s),revC=smoothstep(fr-.5,fr-3.2,s);float gw=.36+.12*trN(vec2(s*.8,3.1));'+
  'float g=smoothstep(gw,gw*.45,ax)*(.7+.3*trN(vec2(s*7.,X*5.)))*rev;float c=exp(-X*X/.005625)*revC,hl=exp(-X*X/.1156)*revC;'+
  'float ds=(s-(len-1.))*.9;float tip=exp(-ds*ds-X*X/.0256)*(1.-step(L-.5,len));float pul=.86+.14*sin(s*.7-t*1.5);float sp=pow(trN(vec2(s*14.-t*.5,X*6.)),12.)*g*1.4;'+
  'float ca=min(1.,c*.9),a=1.-(1.-g*(.2+.16*(1.-gl)))*(1.-ca);vec3 rgb=C*ca*(1.+.35*gl)*pul+C*(hl*.3*gl+tip*1.3*gl+sp*.5*gl+fl*(c*.6+hl*.4))+vec3(1.,.95,.86)*c*.25*gl;return vec4(rgb,a);}';
const TRACE_BLEND={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
/* « L'aiguille prisonnière de la goutte » (30/11/2026) : la vraie aiguille du compas, en volume (dropNeedle : losange à arête centrale, nord cuivre / sud ardoise ; ne pas confondre avec makeNeedle, l'aiguille du cadran,
   pivot ivoire), longueur 1 le long de +y, face vers +z. Utilisée par la carte (vol depuis le bout de la trace jusque dans la goutte) et par l'étape 4 (goutte jumelle). */
/* Aiguille signature (02/12/2026, brief d'Adri « horlogerie alpine, aiguille Dauphine facettée ») : une seule aiguille pour le cadran, la carte, la goutte et la flaque.
   Nord : Dauphine (large près du pivot, effilée), arête centrale marquée, deux facettes par côté + un chanfrein le long du bord, dos à deux pans ; laque orange satinée
   sous vernis (MeshPhysicalMaterial, clearcoat). Sud : titane brossé (metalness .9, roughness .28), contrepoids ajouré d'un losange (cadre facetté autour de l'ouverture).
   Pivot : bague en titane brossé + rubis sombre. Reflets nets : petit environnement « studio » dessiné au canvas (plafonnier, bandes latérales, bande rasante à l'horizon).
   Unité : pointe nord à +.5, pointe sud à −.4, pivot à l'origine, face vers +z. Enfants : 0 nord, 1 sud, 2 bague, 3 rubis. */
const NDL_G={N:.5,S:.4,W:.1,T:.03},NDL_LAQ={d:0xB04A1E,l:0xA8431C},NDL_TI={d:0xC3CDDB,l:0x8794A6};
let ndlEnvT=null,ndlShT=null;
function ndlEnv(){if(ndlEnvT)return ndlEnvT;
  const mk=(a,b,boxes)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,128,128);
    (boxes||[]).forEach(([bx,by,bw,bh,k])=>{const h=x.createLinearGradient(bx,0,bx+bw,0);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(.12,`rgba(255,252,246,${k})`);h.addColorStop(.88,`rgba(255,252,246,${k})`);h.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=h;x.fillRect(bx,by,bw,bh)});return c};
  ndlEnvT=new THREE.CubeTexture([mk('#5A5E65','#23252A',[[6,56,116,9,.95]]),mk('#53575E','#202226',[[34,18,36,74,.55]]),mk('#6A6E75','#44474D',[[16,16,96,96,1]]),mk('#1E2024','#121316'),mk('#585C63','#222428',[[10,28,46,44,.85],[86,48,30,9,.65]]),mk('#4C5056','#1D1F23',[[4,62,120,6,.75]])]);
  ndlEnvT.needsUpdate=true;return ndlEnvT}
function ndlGeo(v){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g}   // triangles non indexés : chaque facette a sa normale (arêtes nettes)
/* Corps d'une seule pièce (losange Dauphine), découpé en y = 0 entre laque (nord) et titane (sud). Contour NDL_OUT (demi-largeur selon y), ajour en losange
   NDL_WIN dans le sud. À chaque y, de l'axe (ou du bord de l'ajour) vers le bord : crête, facette, chanfrein, bord ; la crête suit l'axe puis s'écarte
   autour de l'ajour (deux barrettes), sa hauteur est proportionnelle à la largeur restante, donc tout s'effile vers les pointes sans marche. */
const NDL_OUT=[[.5,0],[.06,.092],[.02,.1],[-.012,.098],[-.05,.088],[-.3,.05],[-.37,.026],[-.4,0]],NDL_WIN={y0:-.105,y1:-.275,w:.03};
function ndlHalf(y){for(let i=0;i<NDL_OUT.length-1;i++){const [ya,xa]=NDL_OUT[i],[yb,xb]=NDL_OUT[i+1];if(y<=ya&&y>=yb)return xa+(xb-xa)*(ya-y)/(ya-yb)}return 0}
function ndlWin(y){const {y0,y1,w}=NDL_WIN;if(y>y0||y<y1)return 0;const m=(y0+y1)/2;return w*(1-Math.abs(y-m)/((y0-y1)/2))}
function ndlBody(yTop,yBot){const T=NDL_G.T,Wm=.1,ys=new Set();NDL_OUT.forEach(q=>ys.add(q[0]));[NDL_WIN.y0,(NDL_WIN.y0+NDL_WIN.y1)/2,NDL_WIN.y1,0].forEach(y=>ys.add(y));for(let y=-.4;y<.5;y+=.0125)ys.add(+y.toFixed(4));   // rangées serrées : facettes régulières autour de l'ajour
  const Y=[...ys].filter(y=>y<=yTop+1e-9&&y>=yBot-1e-9).sort((a,b)=>b-a),v=[],tri=(a,b,c)=>v.push(...a,...b,...c),quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
  /* facettes planes : hauteur du dessus z = T/Wm × (xo − .9 |x|) jusqu'au chanfrein (80 % de la demi-largeur), puis chanfrein jusqu'au bord ; xo varie linéairement
     avec y sur chaque segment du contour, donc chaque facette est un vrai plan. L'ajour ne fait que traverser ces plans (biseau autour de l'ouverture), sans les déformer. */
  const zf=(xo,x)=>T/Wm*(xo-.9*x),row=(y,sg)=>{const xo=ndlHalf(y),xi=ndlWin(y),k=xi/NDL_WIN.w,xb=Math.min(xi*1.4,xo*.7),xk=xo*.8;
    return{I:[sg*xi,y,zf(xo,xi)*(1-.5*k)],O:[sg*xb,y,zf(xo,xb)],K:[sg*xk,y,zf(xo,xk)],E:[sg*xo,y,0],J:[sg*xi,y,-.3*zf(xo,xi)]}};
  for(const sg of [1,-1])for(let i=0;i<Y.length-1;i++){const a=row(Y[i],sg),b=row(Y[i+1],sg),q=sg>0?quad:(p1,p2,p3,p4)=>quad(p4,p3,p2,p1);
    q(a.I,b.I,b.O,a.O);q(a.O,b.O,b.K,a.K);q(a.K,b.K,b.E,a.E);q(a.E,b.E,b.J,a.J);q(a.J,b.J,b.I,a.I)}
  return ndlGeo(v)}
/* moyeu usiné (tour) : collet en titane brossé à bord chanfreiné, gorge, sertissure polie ; rubis en cabochon serti dedans */
function ndlHub(){const T=NDL_G.T,pr=[[0,-T*.55],[.058,-T*.55],[.064,-T*.35],[.064,T*.95],[.058,T*1.25],[.038,T*1.25],[.034,T*1.1],[.03,T*1.1],[.029,T*1.32],[.024,T*1.38],[0,T*1.38]].map(([r,h])=>new THREE.Vector2(r,h));
  const g=new THREE.LatheGeometry(pr,48);g.rotateX(Math.PI/2);return g}
function dropNeedle(){
  const T=NDL_G.T,env=ndlEnv();
  const north=new THREE.Mesh(ndlBody(.5,0),new THREE.MeshPhysicalMaterial({color:NDL_LAQ.d,roughness:.4,metalness:0,clearcoat:1,clearcoatRoughness:.06,envMap:env,envMapIntensity:.9,emissive:NDL_LAQ.d,emissiveIntensity:.15,side:THREE.DoubleSide,transparent:true}));
  const south=new THREE.Mesh(ndlBody(0,-.4),new THREE.MeshPhysicalMaterial({color:NDL_TI.d,metalness:.9,roughness:.28,envMap:env,envMapIntensity:1.6,emissive:NDL_TI.d,emissiveIntensity:.08,side:THREE.DoubleSide,transparent:true}));
  const ring=new THREE.Mesh(ndlHub(),new THREE.MeshPhysicalMaterial({color:0xBFC4CB,metalness:.92,roughness:.3,clearcoat:.4,clearcoatRoughness:.2,envMap:env,envMapIntensity:1.15,side:THREE.DoubleSide,transparent:true}));
  const ruby=new THREE.Mesh(new THREE.SphereGeometry(.024,24,16,0,TAU,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0x5E0814,metalness:.05,roughness:.1,clearcoat:1,clearcoatRoughness:.03,envMap:env,envMapIntensity:1.3,emissive:0x2A0006,emissiveIntensity:.5,transparent:true}));
  ruby.rotation.x=Math.PI/2;ruby.scale.y=.5;ruby.position.z=T*1.3;   // cabochon : demi-sphère aplatie, posée dans la sertissure
  const g=new THREE.Group();g.add(north,south,ring,ruby);
  g.children.forEach(m=>{m.material.userData.env=m.material.envMapIntensity});return g}
/* ombre portée douce : silhouette de l'aiguille floutée (canvas), sur un plan de .4 × 1,2 unités centré en (0, .05) */
function ndlShadowTex(){if(ndlShT)return ndlShT;const c=document.createElement('canvas');c.width=128;c.height=384;const x=c.getContext('2d'),P=(q)=>[(q[0]+.2)/.4*128,(.65-q[1])/1.2*384];
  x.shadowColor='rgba(0,0,0,1)';x.shadowBlur=14;x.shadowOffsetX=1000;x.fillStyle='#000';x.translate(-1000,0);
  x.beginPath();const o=[...NDL_OUT.map(([y,w])=>[w,y]),...NDL_OUT.slice().reverse().map(([y,w])=>[-w,y])];o.forEach((q,i)=>{const [a,b]=P(q);i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath();x.fill();
  {const [a,b]=P([0,0]);x.beginPath();x.arc(a,b,.064/.4*128,0,TAU);x.fill()}
  ndlShT=new THREE.CanvasTexture(c);return ndlShT}
function ndlShadow(col,k){const g=new THREE.PlaneGeometry(.4,1.2);g.translate(0,.05,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:ndlShadowTex(),color:col,transparent:true,depthWrite:false}));m.userData.k=k;return m}
function needleTheme(g,light,op){const c=g.children,col=light?NDL_LAQ.l:NDL_LAQ.d,ti=light?NDL_TI.l:NDL_TI.d,ek=light?1:.45;
  c[0].material.color.setHex(col);c[0].material.emissive.setHex(col);c[0].material.emissiveIntensity=light?.04:.32;
  c[1].material.color.setHex(ti);c[1].material.emissive.setHex(ti);c[1].material.emissiveIntensity=light?0:.12;
  c.forEach(m=>{const t=m.material;if(t.userData.env!==undefined)t.envMapIntensity=t.userData.env*ek;t.opacity=op*(m.userData.k||1)})}
/* rotation « bain d'huile » : ressort amorti (inertie), frein visqueux linéaire + traînée du fluide (∝ v²), pas de 1/120 s ; renvoie l'angle */
function oilStep(o,target,dt,K,C,Q){let n=Math.max(1,Math.ceil(Math.min(dt,.1)*120)),h=Math.min(dt,.1)/n;while(n--){const d=Math.atan2(Math.sin(target-o.a),Math.cos(target-o.a));o.w+=(K*d-C*o.w-Q*o.w*Math.abs(o.w))*h;o.a+=o.w*h}return o.a}
const sm=(a,b,x)=>ease(clamp((x-a)/(b-a)));
const trap=(p,a,b,c,d)=>p<=a||p>=d?0:p<b?(p-a)/(b-a):p<=c?1:(d-p)/(d-c);
/* Le défilement brut est étiré : la scène des projets (progression 0,30 à 0,555, pluie sur le dernier cairn comprise) occupe la moitié de la page */
/* Plongée dans le cadran (progression 0,20 → 0,30, de « S'équiper » à la carte) raccourcie de 35 % le 18/11/2026 (revue d'Adri) : elle prenait
   ≈ 5,7 % du défilement (≈ une hauteur d'écran), elle en prend ≈ 3,7 % ; le zoom garde ses étapes, il passe plus vite, et la carte commence plus tôt
   (la place gagnée revient à la carte). Avant : WK_R=[0,.17,.68,1], WK_V=[0,.30,.555,1]. */
/* 03 → 04 « la goutte, puis la personne » (07/12/2026, refonte d'Adri : « trop longue et sans lien avec le message ») : la séquence du dernier cairn au titre de l'étape 4
   (v .486 → .585) passait de ≈ 15 % à ≈ 7 % du défilement (avant : segment .30 → .555 étiré, puis .555 → 1). WK_SEQ = défilement donné (1) du dernier cairn à l'impact de la goutte (v .5255),
   (2) de l'impact au titre (message, descente des chaussures). Le reste (carte, étapes 4 et 5) garde sa pente d'avant ; l'étape 4 → 5 reprend la place libérée. */
/* Table de mouvement (assets/css/motion.css, docs/mouvement.md) : le JS lit les mêmes jetons que le CSS (ms) ; repli si la feuille n'est pas chargée. */
function motMs(name,fb){const v=getComputedStyle(document.documentElement).getPropertyValue(name).trim();const n=parseFloat(v);return isFinite(n)?(/ms$/.test(v)?n:n*1000):fb}
const DIVE_PIVOT=.212;
const STEP4_REST=.606;
const STEP5_REST=.875;   /* bivouac posé : carte « Posons le sac » arrivée (.85), caméra arrêtée et aiguille couchée sur le cairn (l = (p − .78) / .14 ≥ .66) ; arrivée du passage 04 → 05 */   /* étape 4 posée : titre entré (.584), cartes Le Randonneur / Le Carnet visibles (l > .22, soit p > .603) ; arrivée du passage 03 → 04 */   /* 02 → 03 (12/12/2026, Adri) : cadran recentré, « 03 » affiché ; au-delà, la page « tombe » seule sur le Départ de la carte */
const WK_DIVE=.20,WK_A=.155,WK_SEQ=[.032,.022],WK_R2=WK_A+(.17-.17*WK_DIVE/.30)*.65,WK_R3=WK_R2+(.486-.3)/(.555-.3)*(.68-WK_R2),WK_R=[0,WK_A,WK_R2,WK_R3,WK_R3+WK_SEQ[0],WK_R3+WK_SEQ[0]+WK_SEQ[1],1],   /* WK_A : défilement donné au premier écran et à L'atelier (20/11/2026 : .113 → .155, L'atelier se déroule en deux temps ; pris sur la carte) */
 WK_V=[0,WK_DIVE,.30,.486,.5255,.585,1],WK_N=WK_R.length-1;
function warp(r){for(let i=0;i<WK_N;i++)if(r<=WK_R[i+1])return lerp(WK_V[i],WK_V[i+1],(r-WK_R[i])/(WK_R[i+1]-WK_R[i]));return 1}
function unwarp(v){for(let i=0;i<WK_N;i++)if(v<=WK_V[i+1])return lerp(WK_R[i],WK_R[i+1],(v-WK_V[i])/(WK_V[i+1]-WK_V[i]));return 1}
const TAU=Math.PI*2;
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Qualité adaptative : trois niveaux (0 complet, 1 allégé, 2 économe), choisis selon l'appareil puis ajustés à la fluidité mesurée */
const QC={tier:0,base:0};
(()=>{
  const cores=navigator.hardwareConcurrency||8,mem=navigator.deviceMemory||8,touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
  let t=0;if((touch&&innerWidth<900)||cores<=4||mem<=4)t=1;if(mem<=2||cores<=2)t=2;
  try{const e=localStorage.getItem('asc-eco');if(e==='1')t=Math.max(t,1);if(e==='0')t=0}catch(er){}
  QC.tier=QC.base=t;
})();
const QDPR=()=>[1.5,1,.75][QC.tier];
/* Mémoire GPU (27/11/2026) : une scène quittée depuis plus de GPU_IDLE ms réduit ses canvas à 1 × 1 (tampons libérés) ; elle reprend sa taille juste avant son premier rendu au retour. */
const GPU_IDLE=1500,gpuOff=[0,0,0,0],gpuZz=[false,false,false,false];

/* ---------- État ---------- */
let charte='expe';try{charte=localStorage.getItem('asc-charte')||'expe'}catch(e){}
let theme='light';
/* Jour / Nuit PARTAGÉ avec les pages : même clé que @nuxtjs/color-mode (`color-mode` : light | dark | system). `system` ou absent = réglage de l'appareil. */
try{const cm=localStorage.getItem('color-mode');theme=cm==='dark'||cm==='light'?cm:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
/* Vue statique d'office : mouvement réduit, connexion lente / économie de données / appareil léger (décidé par la page, LOADERS.lite), ou choix mémorisé du visiteur */
let prefStatic=false;try{prefStatic=localStorage.getItem('asc-static')==='1'}catch(e){}
// Mode terrain (lot L6) : même clé que useFieldMode ; actif = vue statique + classe field-mode sur <html>
let prefField=false;try{prefField=localStorage.getItem('field-mode')==='1'}catch(e){}
let staticMode=reduce||!!(LOADERS&&LOADERS.lite)||prefStatic||prefField, paused=false, loaded=false;
let shoeBd='';   // clé de l'image floue de la stèle déjà donnée à la flaque (étape 4)
let lenis=null;   // instance Lenis (voir plus bas), déclarée tôt pour que jumpTo / frame puissent la lire sans zone morte
let tNow=0, pS=0, pRate=9, last=performance.now(), loadT0=performance.now();
let seen=false;try{seen=localStorage.getItem('asc-seen')==='1'}catch(e){}
const LOAD_MS=reduce||seen?450:1000;   // l'aiguille tourne puis se cale sur le nord ; le défilement reste libre et la cale aussitôt
let mx=0,my=0,sapMat=null,domeMat=null,domeMesh=null;const caseMats=[],caseLights=[];let hkMove=0;   // part du glissement du compas vers la gauche (« L'atelier », grand écran) : zones du cadran et ombres s'éteignent avec lui   // métaux du compas : reflets atténués la nuit (applyDialTheme)

/* ---------- Palettes par moment de la journée ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mk=(p,bg,fg,mu,ln,ac,at,cd)=>({p,bg:hex(bg),fg:hex(fg),mu:hex(mu),ln:hex(ln),ac:hex(ac),at:hex(at),cd:cd?hex(cd):null});
const DAWN=['#EDF0EE','#1B2A24','#56615B','#AAB5B1','#E0561B','#A63C15'];
const DAY=['#F3EFE6','#1B2A24','#56615B','#B9AF98','#E0561B','#A63C15'];
const GOLD=['#F6E9D5','#1B2A24','#56615B','#C9A57E','#E0561B','#A63C15'];
const NIGHT=['#050811','#E6F4F1','#A8B9C0','#2C4048','#E26D3B','#E26D3B'];
const dDAWN=['#050811','#E6F4F1','#A8B9C0','#26344A','#E26D3B','#E26D3B'];
const dDAY=['#141F1B','#E6F4F1','#A8B9C0','#34443E','#E26D3B','#E26D3B'];
const dGOLD=['#1D1611','#E6F4F1','#B5AA98','#5A4630','#E26D3B','#E26D3B'];
const K=(p,a)=>mk(p,...a);
const E_DAYC=['#F1E9DC','#1F1A14','#4D4438','#D3C6B1','#E26D3B','#A8401B','#E8DFCF'];   // bivouac de jour : sable clair, feu éteint
const LIGHT=[K(0,DAWN),K(.2,DAY),K(.55,DAY),K(.63,GOLD),K(.78,GOLD),K(.86,E_DAYC),K(.95,E_DAYC),K(1,DAWN)];   // charte papier, mode jour : le bivouac garde une palette claire (E_DAYC, comme la charte expédition). Avant : NIGHT, donc texte blanc et cartes foncées sur le décor de jour (« Projets » blanc, boutons du pied de page foncés). Le choix Jour / Nuit du visiteur gagne toujours.
const DARK=[K(0,dDAWN),K(.2,dDAY),K(.55,dDAY),K(.63,dGOLD),K(.78,dGOLD),K(.86,NIGHT),K(.95,NIGHT),K(1,dDAWN)];
const E_DAWN=['#050811','#E6F4F1','#A8B9C0','#26344A','#E26D3B','#E26D3B','#121B2B'];
const E_DAY=['#F4F8FA','#12222B','#435862','#BCD0DA','#DF6C4F','#B23F27','#E3ECF1'];
const E_GOLD=['#E8805F','#14201B','#1F2D27','#F3B7A2','#E6F4F1','#14201B','#F7CDBB'];
const E_CAMP=['#070910','#E6F4F1','#A8B9C0','#2B3040','#E26D3B','#E26D3B','#121B2B'];
const E_NIGHT=['#070A0E','#E6F4F1','#9DB0C8','#222E42','#E26D3B','#E26D3B','#121B2B'];
const D_DAWN=['#02040A','#E6F4F1','#A8B9C0','#1E2B40','#E26D3B','#E26D3B','#0E1624'];
const D_DAY=['#0A0E14','#EDF3F6','#A9BCD2','#26344A','#E26D3B','#E26D3B','#11171F'];
const D_GOLD=['#4A2216','#FFEDE5','#F0C7B6','#7A4331','#FFB08E','#FFB08E','#5C2C1E'];
const E_FOREST=['#060B14','#E6F4F1','#A8B9C0','#23324A','#E26D3B','#E26D3B','#121B2B'];
const LIGHT_E=[K(0,E_DAY),K(.79,E_DAY),K(.85,E_DAYC),K(.95,E_DAYC),K(1,E_DAY)];   // mode jour : clair de bout en bout ; la carte, la flaque et le bivouac ont leur variante claire (bivouac de jour, feu éteint)
const DARK_E=[K(0,D_DAWN),K(.50,D_DAWN),K(.56,E_FOREST),K(.78,E_FOREST),K(.86,E_CAMP),K(.95,E_CAMP),K(1,D_DAWN)];
function palette(p){
  const KS=charte==='expe'?(theme==='dark'?DARK_E:LIGHT_E):(theme==='dark'?DARK:LIGHT); let i=0;
  while(i<KS.length-2&&p>KS[i+1].p)i++;
  const a=KS[i],b=KS[i+1],t=clamp((p-a.p)/(b.p-a.p));
  const m=k=>a[k].map((v,j)=>Math.round(lerp(v,b[k][j],t)));
  const bg=m('bg'),fg=m('fg');
  const card=(a.cd&&b.cd)?m('cd'):bg.map((v,j)=>Math.round(lerp(v,fg[j],theme==='dark'?.07:.045)));
  const c=x=>`rgb(${x.join(',')})`;
  return {'--bg':c(bg),'--fg':c(fg),'--muted':c(m('mu')),'--line':c(m('ln')),'--acc':c(m('ac')),'--acc-text':c(m('at')),'--card':c(card)};
}
const setVars=(el,o)=>{for(const k in o)el.style.setProperty(k,o[k])};
let pal=palette(0);

/* ---------- Références ---------- */
const S=[$('#s1'),$('#s2'),$('#s3'),$('#s4')];
const head1=$('#head1'),head2=$('#head2');
/* « Mes instruments » retiré de L'atelier (23/11/2026, demande d'Adri : l'étape 02 est une vitrine des services, pas des compétences techniques).
   ATELIER_TOOLS=false : plus de second temps (#eqB), de carte des outils (#eqHud), d'onglets, de fil, de LED ni de poussoirs actifs, de balayage de
   l'aiguille vers les outils ni de nom d'outil sur le cadran. Les données TOOLS / TOOL_INFO restent : elles alimentent les fiches projets de la carte. */
const ATELIER_TOOLS=false;
/* Taille des éléments en cache (01/12/2026, fluidité) : lire clientWidth / clientHeight à chaque image, entre deux écritures de styles, forçait un recalcul
   complet de la mise en page (≈ 10 % du temps pendant le défilement). sz(el) lit une fois puis suit la taille par ResizeObserver. Les fonctions de
   redimensionnement gardent leur lecture directe (elles s'exécutent avant que l'observateur ne se mette à jour). */
const SZ=new WeakMap(),SZRO=typeof ResizeObserver!=='undefined'?new ResizeObserver(es=>{for(const e of es){const r=e.contentRect;SZ.set(e.target,[r.width,r.height])}}):null;
function sz(el){let v=SZ.get(el);if(!v){v=[el.clientWidth,el.clientHeight];if(SZRO){SZ.set(el,v);SZRO.observe(el)}}return v}
let poutKey='',panKey='',mapCardOK=true,mapArrK=1,bivArr=false,lastP45=0;let eqAB=0;const eqAEl=$('#eqA'),eqBEl=$('#eqB');const svcListEl=$('#svcList');let svcT=0,svcAimEl=null;   // offres de L'atelier : apparition en cascade (classes svc-anim, in, done)   // L'atelier : domaines d'intervention (A), puis « Mes instruments » (B) ; eqAB = part du second temps
const hint=$('#hint'),live=$('#live');
const isMobile=()=>innerWidth<900;

/* ---------- Instruments (outils construits) ---------- */
const ICONS={
  chrono:'<circle cx="12" cy="14" r="7"/><path d="M12 14V10M9.5 3h5M12 3v4"/>',
  shoe:'<path d="M3 17v-5l5-1 3-4 3 3 5 1.5c1.2.4 2 1.4 2 2.7V17Z"/><path d="M3 20h18"/>',
  flow:'<circle cx="5" cy="6" r="2.4"/><circle cx="19" cy="12" r="2.4"/><circle cx="5" cy="18" r="2.4"/><path d="M7 7l10 4M7 17l10-4"/>',
  pulse:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  gpx:'<path d="M5 20c0-5 6-4 6-9s5-3 5-8"/><circle cx="17" cy="4" r="2"/><circle cx="5" cy="20" r="1.5"/>',
  spark:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'
};
/* Liens : le site en ligne est la référence (relatif quand on est dessus, absolu ailleurs, par exemple dans le prototype) */
const SITE=(typeof location!=='undefined'&&/(^|\.)vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname))?'':'https://adrienneyronportfolio.vercel.app';
$$('a[data-site]').forEach(a=>{a.href=SITE+a.dataset.site});   // lien d'administration : l'espace /admin du site
const PROJECT_LINKS={
  runfit:[{l:'Ouvrir RunFit Advisor',u:'https://runfit-advisor.vercel.app/'}],
  coach:[{l:'Ouvrir CoachFlow',u:'https://with-coachflow.vercel.app/'},{l:'Code sur GitHub',u:'https://github.com/adrien-neyron/CoachFlow'}],
  asc:[{l:'Voir le site en ligne',u:'https://adrienneyronportfolio.vercel.app/'},{l:'Code sur GitHub',u:'https://github.com/adrien-neyron/adrien-neyron-portfolio'}]
};
const TOOLS=[
  {n:'Calculateur d\'allure',d:'Nouveau · trail avec D+ / D−',i:'chrono',a:30},
  {n:'RunFit Advisor',d:'Chaussures de trail · swipe',i:'shoe',a:85},
  {n:'Équipement IA',d:'6 outils IA que j\'intègre',i:'spark',a:140},
  {n:'Job Search Automator',d:'IA · pipeline de candidature',i:'flow',a:220},
  {n:'CoachFlow',d:'Coaching et formation',i:'pulse',a:275},
  {n:'Analyseur GPX',d:'À venir',i:'gpx',a:330}
];
const TOOL_INFO=[
  {e:`Atelier · Outil`,st:`Démonstration`,l:`Une allure à plat ne dit presque rien d'une course en montagne. Ce calculateur compte le dénivelé positif (D+) et négatif (D−) pour estimer un temps de passage plus réaliste.`,pts:[`Prend en compte le D+ et le D−, pas seulement la distance.`,`Version de démonstration : la formule définitive reste à brancher.`],k:[`Vue 3`]},
  {e:`Atelier · Projet personnel`,st:`En ligne`,l:`Une application de recommandation de chaussures de trail, construite autour d'une mécanique de swipe.`,pts:[`Swipe pour comparer les paires et se décider.`,`Modèle économique : affiliation.`,`En ligne et utilisable dès maintenant.`],k:[`Nuxt 3`,`Supabase`],url:`https://runfit-advisor.vercel.app`,ul:`Ouvrir RunFit Advisor`},
  {e:`Atelier · Méthode`,st:`Au quotidien`,l:`Les outils d'IA que j'intègre à mon travail de développeur, chaque jour.`,pts:[`Assistants de code : Claude Code et GitHub Copilot.`,`Automatisation et intégrations : Make.com et l'API Claude.`],k:[`Claude Code`,`GitHub Copilot`,`Make.com`,`API Claude`]},
  {e:`Atelier · Automatisation`,st:`Projet personnel`,l:`Un pipeline de candidature assisté par l'IA, pour automatiser les étapes répétitives d'une recherche d'emploi.`,pts:[`Des automatisations construites avec Make.com, l'API Claude, Airtable et Playwright.`,`Né de ma propre recherche : optimisation du CV et prise de contact sur LinkedIn.`],k:[`Make.com`,`API Claude`,`Airtable`,`Playwright`]},
  {e:`Atelier · Projet personnel`,st:`Projet personnel`,l:`Un outil pour le coaching et la formation, né de mes onze ans de management et de formation avant le code.`,pts:[`Pensé comme une plateforme de formation (LMS) pour accompagner une progression.`],k:[`LMS`,`Formation`]}
];
TOOL_INFO[0].links=[{l:'Ouvrir le calculateur',u:SITE+'/outils/allure-denivele'}];
TOOL_INFO[1].links=PROJECT_LINKS.runfit;
TOOL_INFO[2].links=[{l:'Voir tous les outils IA',u:SITE+'/ai-tools'}];
TOOL_INFO[3].note=`Pas de lien public renseigné pour l'instant.`;
TOOL_INFO[1].t=`RunFit Advisor`;TOOL_INFO[3].t=`Job Search Automator`;TOOL_INFO[4].t=`CoachFlow`;
TOOL_INFO[4].links=PROJECT_LINKS.coach;
const PROJECT_INFO={   // fiches de la carte des projets ; liens repris du site en ligne et de ses données
  stock:{t:`Stockpulse`,e:`Étape 01 · Haute-Savoie · Développeur auto-entrepreneur`,st:`2021–2023`,l:`Une application de gestion du matériel de secours pour les casernes de pompiers : une interface responsive pensée pour le mobile, la tablette et le bureau.`,pts:[`Interface responsive multi-supports (mobile, tablette, desktop).`,`Charte graphique et design système avec Tailwind CSS.`],k:[`PHP`,`Twig`,`Tailwind CSS`],note:`Projet pour une PME locale : pas de lien public.`},
  hello:{t:`HelloStay`,e:`Étape 02 · Haute-Savoie · Développeur auto-entrepreneur`,st:`2021–2023`,l:`Un CRM de gestion locative qui automatise les entrées et les sorties des locataires et synchronise les calendriers.`,pts:[`Intégration de l'API Igloohome pour automatiser les entrées et les sorties.`,`Synchronisation des calendriers.`],k:[`Vue.js`,`Tailwind CSS`,`API Igloohome`],note:`Projet pour une PME locale : pas de lien public.`},
  dgfip:{t:`DGFiP`,e:`Étape 03 · Paris · Développeur Front-End`,st:`2023–2025`,l:`Refonte d'une application métier qui automatise les configurations systèmes et réseaux des projets entrants, au sein d'une équipe agile.`,pts:[`Formulaire multi-étapes à état centralisé, versionné via GitLab (historique, diffs), avec configuration YAML pour automatiser le déploiement serveur.`,`Tests automatisés (unitaires et E2E), CI/CD GitLab multi-environnements.`,`Analyse des besoins et rédaction de spécifications techniques.`,`Temps de traitement des configurations réduit de 50 %.`],k:[`TypeScript`,`Vue.js 3`,`Bootstrap`,`Python`,`FastAPI`,`PostgreSQL`,`GitLab`],note:`Outil interne d'une administration : pas de lien public.`},
  c2s:{t:`YepGarage`,e:`Étape 04 · Lyon · Tyredating`,st:`2026 – en cours`,l:`YepGarage : plateforme de création de sites avec CRM intégré pour garagistes, déployée à l'international pour des filiales de Michelin.`,pts:[`Audit RGAA/WCAG (automatique et manuel) sur 50 pages, score Lighthouse de 90 à 100 %.`,`Anomalies corrigées au niveau des composants transverses réutilisables, propagées sur des centaines de sites clients.`,`Migration de Vue 2 vers Vue 3 et refonte des composants.`,`Convention data-id pour fiabiliser et automatiser les tests QA.`,`Support client et résolution d'incidents sur les CRM métier.`],k:[`Vue.js`,`TypeScript`,`Bootstrap`,`Jenkins`,`MongoDB`,`AWS`,`Java`,`Datadog`],links:[{l:'Voir YepGarage',u:'http://yepgarage.com'}]},
  runfit:TOOL_INFO[1],
  coach:TOOL_INFO[4],
  jsa:TOOL_INFO[3],   // mêmes fiches que l'atelier jusqu'au contenu de l'admin, puis copiées avant le CV (voir CV_FACTS)
  cpaie:{t:`C+Paie`,e:`Étape · Haute-Savoie · Développeur web freelance`,st:`2024`,l:`Une application pour une PME locale, de la conception UI/UX sur Figma au développement.`,pts:[],k:[`React`,`Next.js`,`Node.js`,`Express`,`MongoDB`,`Figma`]},
  dress:{t:`DressMeUp`,e:`Étape · Projet personnel`,st:`2023`,l:`Une application mobile pour composer ses tenues, aussi en ligne dans le navigateur.`,pts:[],k:[`React Native`,`Expo`,`Node.js`,`Express`,`MongoDB`,`Vercel`]},
  next:{t:`À déterminer`,e:`Prochaine étape · la suite`,st:`À écrire`,l:`Le tracé s'arrête ici, pour l'instant : la suite du parcours reste à écrire ensemble. Un nouveau projet, une mission, une collaboration.`,pts:[`Un projet à construire avec une équipe qui tient à l'accessibilité et à la qualité.`,`Vue 3 et TypeScript côté interface, des classes Java robustes côté données, le tout administrable en temps réel.`],k:[`Votre projet ?`],links:[{l:'Parlons de la suite',go:'contact'}]},
  asc:{t:`L'ascension`,e:`Sommet · Ce site`,st:`En ligne`,l:`Le site que vous parcourez : une boucle en 3D, de la boussole au bivouac, pensée pour rester lisible et accessible à tous.`,pts:[`Contenu 100 % HTML pour les lecteurs d'écran, la 3D est un habillage.`,`Pause, vue statique, parcours guidé et navigation au clavier.`],k:[`Nuxt`,`Three.js`,`RGAA`],links:PROJECT_LINKS.asc}
};
/* ---------- CV (CV-AdrienNeyron-DeveloppeurFrontEnd.pdf, profil de l'admin, octobre 2026) : faits des fiches de l'atelier ----------
   Les puces du CV passent en tête des points clés, sans doublon ; la description de l'admin reste le résumé ; les chiffres du CV ne servent que si l'admin n'en a pas.
   La trace, elle, ne lit plus ce tableau : elle suit les étapes de l'admin (STAGES, utils/stages.ts). */
const CV_FACTS={
  depart:{start:'2009-09',when:'Sept. 2009 – Mai 2021',role:'Formateur et manager · UCPA / Decathlon',
    pts:[`Formateur BPJEPS pendant dix ans (UCPA Formation) : conception de modules, suivi d'apprenants, 500+ personnes formées.`,`Management d'équipes jusqu'à 25 personnes : recrutement, budget, pilotage opérationnel.`]},
  stock:{start:'2021-06',when:'2021 – 2023',role:'Développeur web freelance',pts:[`Interface responsive et design system (PHP / Twig, Tailwind CSS) pour la gestion du matériel des pompiers.`]},
  dress:{start:'2023-07',when:'2023',role:'Projet personnel'},   // date : création du dépôt public (juillet 2023) ; absent du CV
  hello:{start:'2023-12-01',when:'Déc. 2023 – Janv. 2024',role:'Développeur web freelance',
    pts:[`Outil de gestion locative (Vue.js, Python) : intégration de l'API Igloohome pour automatiser les entrées et les sorties.`]},
  dgfip:{start:'2023-12-15',when:'Déc. 2023 – Oct. 2025',role:'Développeur Front-End · Mission DGFiP (via BeTeam)',place:'Paris',
    pts:[`Outil mis en production et rendu obligatoire : temps de traitement des configurations réduit de 50 % pour les architectes.`,`Formulaire multi-étapes à état centralisé (Vuex) : préremplissage, règles métier, dépôt de fichiers, versionnement.`,`Génération automatique des fiches de configuration en YAML pour automatiser le déploiement serveur.`,`Authentification, gestion des utilisateurs et persistance des données ; API s'appuyant sur GitLab pour sécuriser les requêtes.`,`Interface construite avec le Système de design de l'État (DSFR).`,`Tests unitaires (Vitest) et E2E (Selenium), CI/CD GitLab multi-environnements.`,`Analyse des besoins et rédaction des spécifications techniques.`]},
  cpaie:{start:'2024-02',when:'2024',role:'Développeur web freelance',pts:[`Conception UI/UX sur Figma et développement de l'application (React / Next.js, Node.js / Express, MongoDB).`]},   // février 2024 : premier commit du dépôt
  runfit:{start:'2025-10-01',when:'Oct. 2025 – Mai 2026',role:'Projet personnel',pts:[`Conception et mise en ligne d'une application de recommandation de chaussures de trail (Nuxt 3, Supabase).`]},
  coach:{start:'2025-10-15',when:'Oct. 2025 – Mai 2026',role:'Projet personnel',pts:[`Plateforme de formation en ligne, conçue et mise en ligne en parallèle d'un emploi saisonnier aux remontées mécaniques.`]},
  asc:{start:'2026-04',when:'2026',role:'Projet personnel · ce site'},   // avril 2026 : création du dépôt
  c2s:{start:'2026-05',when:'Mai 2026 – en cours',role:'Développeur Front-End · Mission Tyredating',place:'Lyon',
    pts:[`Audit RGAA / WCAG automatisé et manuel sur 50 pages : conformité portée de 30 % à 52 %, de « non conforme » à « partiellement conforme ».`,`Corrections réalisées dans les composants transverses réutilisables, donc propagées sur des centaines de sites clients.`,`Refonte et fiabilisation des composants après la migration vers Vue 3.`,`Convention data-id pour fiabiliser et automatiser les tests QA (Vitest, Playwright, LambdaTest).`,`Résolution d'incidents fonctionnels en production sur les CRM métier.`],
    stats:[{value:'30 → 52 %',label:'conformité RGAA, 50 pages auditées'},{value:'100+',label:'sites clients corrigés'}]}
};
const STEP=.026;
let CS=.07,CST=STEP,CSP=.07,CEND=[.24,.28],CREV=[.19,.22];   // CSP : début des boutons du boîtier (les zones du cadran disparaissent alors) ; CEND : fondu de sortie des cartes ; CREV : apparition de toutes les cartes à la souris   // début et pas du déploiement des cartes d'outils (décalés sur grand écran : elles n'apparaissent qu'avec « S'équiper »)
/* ---------- Contenu de l'admin (/api/loop-content, voir docs/admin-boucle.md) ----------
   Le texte écrit dans le balisage et dans les tableaux ci-dessous est le REPLI : un champ vide ou une API
   en échec laisse donc l'accueil exactement comme avant. Les chaînes venues de l'admin passent par esc() avant tout innerHTML. */
const CMS=(LOADERS&&LOADERS.content)||{};
const DIAL_T=Object.assign({name:'Find your direction',role:'DÉVELOPPEUR × TRAILEUR × FORMATEUR',xpLabel:'DÉV. 5 ANS',xpValue:'TERRAIN '+(new Date().getFullYear()-2010)+' ANS'},Object.fromEntries(Object.entries((CMS&&CMS.dial)||{}).filter(([k,v])=>typeof v==='string'&&v.trim()).map(([k,v])=>[k,v.trim()])));   // texte du cadran : admin (Accueil), sinon repli
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okUrl=u=>{if(!u)return '';try{const x=new URL(u,location.href);return /^(https?:|mailto:)$/.test(x.protocol)?x.href:''}catch(e){return ''}};
const shortT=t=>String(t).split(/\s[—–-]\s/)[0];   // titre court pour les blocs 3D : « YepGarage — Sprint… » → « YepGarage »
const CMS_ALIAS={dgfip:/dgfip/,c2s:/click2sell|c2s|yepgarage/,hello:/hello\s?stay/,stock:/stockpulse/,runfit:/runfit/,coach:/coachflow/,jsa:/job-?\s?search|automator/,cpaie:/c\s?\+\s?paie|cpaie/,dress:/dress\s?me\s?up/,asc:/ascension|portfolio/};   // id de la boucle → mots du slug ou du titre en base
const CMS_MAP={},CMS_USED=new Set();
Object.keys(CMS_ALIAS).forEach(id=>{const m=(CMS.projects||[]).find(p=>!CMS_USED.has(p)&&CMS_ALIAS[id].test((p.slug+' '+p.title).toLowerCase()));if(m){CMS_USED.add(m);CMS_MAP[id]=m}});
/* Fiches projets : chiffres clés (stats) et photo d'ambiance (cover). Repli = données du site (data/projects.ts), remplacées par
   celles de l'admin quand elles y sont saisies. Rien d'inventé : sans chiffres ni photo, la fiche n'affiche ni l'un ni l'autre. */
const sheetExtras=(f,a)=>{
  const st=(a.stats||[]).filter(x=>x&&x.value);if(st.length)f.stats=st.map(x=>({value:String(x.value),label:String(x.label||'')}));
  if(a.cover)Object.assign(f,{cover:a.cover,coverCredit:a.coverCredit||'',coverCreditUrl:a.coverCreditUrl||''});
  if(a.category)f.cat=String(a.category);   // catégorie (ex. « Application Web ») : métadonnée du panneau d'étape
};
Object.keys(CMS_ALIAS).forEach(id=>{const f=PROJECT_INFO[id],sp=SITE_PROJECTS.find(p=>CMS_ALIAS[id].test((p.id+' '+p.title).toLowerCase()));if(f&&sp)sheetExtras(f,sp)});
const cmsLinks=a=>{const L=[];const u=okUrl(a.link),c=okUrl(a.code);if(u)L.push({l:'Voir le projet',u});if(c)L.push({l:'Code sur GitHub',u:c});return L};
const cmsPts=a=>[['Défi',a.challenge],['Solution',a.solution],['Résultat',a.result],['Impact',a.impact]].filter(x=>x[1]).map(x=>x[0]+' : '+x[1]);
Object.keys(CMS_MAP).forEach(id=>{
  const a=CMS_MAP[id],f=PROJECT_INFO[id];if(!f)return;
  if(a.title&&id!=='asc')f.t=a.title;   // « L'ascension » garde son nom : en base, ce projet s'appelle « Portfolio »
  if(a.description)f.l=a.description;
  const pts=cmsPts(a);if(pts.length)f.pts=pts;
  if(a.technologies&&a.technologies.length)f.k=a.technologies;
  const lk=cmsLinks(a);if(lk.length){f.links=lk;delete f.note}
  sheetExtras(f,a);
  if(a.place&&/^Étape/.test(f.e||'')){const q=f.e.split(' · ');q[1]=a.place;f.e=q.join(' · ')}
  const ti={runfit:1,jsa:3,coach:4}[id];if(ti!==undefined){if(a.title)TOOLS[ti].n=a.title;if(a.tagline)TOOLS[ti].d=a.tagline}
});
if(CMS.aiTools&&CMS.aiTools.length){
  const ai=CMS.aiTools.filter(t=>t.name);
  if(ai.length){TOOLS[2].d=ai.length+' outil'+(ai.length>1?'s':'')+' IA que j\'intègre';
    TOOL_INFO[2].pts=ai.slice(0,6).map(t=>t.name+(t.tagline?' : '+t.tagline:''));TOOL_INFO[2].k=ai.slice(0,8).map(t=>t.name)}
}
['runfit','coach','jsa'].forEach(id=>{PROJECT_INFO[id]={...PROJECT_INFO[id]}});   // la carte modifie période et points : copies, les fiches de l'atelier gardent les leurs
Object.keys(CV_FACTS).forEach(id=>{const c=CV_FACTS[id],f=PROJECT_INFO[id];if(!f)return;
  if(c.when)f.st=c.when;if(c.role)f.role=c.role;
  if(c.pts){const nz=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim(),cv=c.pts.map(nz);   // une puce de l'admin déjà dite par le CV (même début, ou contenue dans une puce du CV) n'est pas répétée
    f.pts=[...c.pts,...(f.pts||[]).filter(x=>{const k=nz(x).slice(0,40);return k&&!cv.some(v=>v.includes(k)||v.slice(0,40)===k)})]}
  if(c.stats&&!(f.stats&&f.stats.length))f.stats=c.stats});
const PUSH=[60,90,120,240,270,300],PUSH_R=2.6,PUSH_Z=.07,pushCaps=[],PRESS=PUSH.map(()=>0),eqRot={x:0,y:0,vx:0,vy:0};   // PUSH_Z : face avant du poussoir (où est sa LED) ; pushCaps : poussoirs 3D et leur LED ; PRESS : enfoncement (1 au clic, revient à 0) ; eqRot : léger pivot de la montre vers le poussoir actif
//   // boutons du boîtier (degrés depuis midi, sens horaire) ; PUSH[i] affiche TOOLS[i] : 2 h, 3 h, 4 h à droite, 8 h, 9 h, 10 h à gauche
const toolsUl=$('#tools'), lines=$('#toolLines');
const chips=TOOLS.map((t,i)=>{
  const li=document.createElement('li'); li.className='chip';
  const inner=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[t.i]}</svg><b>${esc(t.n)}</b><span class="d">${esc(t.d)}</span>`;
  if(TOOL_INFO[i])li.innerHTML=`<button type="button" class="cb" aria-haspopup="dialog">${inner}</button>`;   // carte cliquable : ouvre la fiche du projet
  else{li.className='chip soon';li.innerHTML=inner}   // « À venir » : pas de fiche
  toolsUl.appendChild(li);
  const ln=document.createElementNS('http://www.w3.org/2000/svg','line'); ln.setAttribute('pathLength','1'); lines.appendChild(ln);
  return {li,ln};
});
let LAY={W:0,H:0,cx:0,cy:0,Rs:0,sx:0};
function layoutTools(){
  const st=S[0]; const W=st.clientWidth,H=st.clientHeight;
  const mob=isMobile();
  const split=!mob&&W>=1000;   // grand écran : disposition asymétrique, texte à gauche, montre à droite en 3/4 (accueil seulement)
  let cy=mob?H*.57:(split?H*.5:H*.53), cx=W/2;   // montre posée plus bas et un peu plus petite sur mobile : espace négatif entre le texte du hero et le cadran
  let Rs=mob?.33*W:(split?.30:.265)*Math.min(W,H);
  /* 02/12/2026 (correction 04, premier écran mobile) : la montre se pose SOUS le texte du hero (nom, titre, métier, actions), jamais dessus.
     Bande libre = bas de #head1 + 16 px → haut de la bande basse (sous 700 px de haut, l'invitation #scue est masquée en CSS) ; la montre y descend,
     et rétrécit si la bande est trop courte (rayon visible ≈ ,68 × Rs, mesuré). */
  /* 09/12/2026 (audit Awwwards P0-2) : entre 900 et 999 px il n'y avait ni disposition mobile ni disposition asymétrique (≥ 1000 px) : la montre restait au centre, sous le texte et les boutons. Elle se pose sous le texte dès que la place manque pour la mettre à droite. */
  if(mob||W<1000){const hr=$('#head1')?.getBoundingClientRect();
    if(hr&&hr.height){const K=.68,top=hr.bottom+16,bot=H-(H<700?88:156);let rv=Rs*K;
      if(bot-top<2*rv)rv=Math.max(56,(bot-top)/2);
      cy=Math.min(Math.max(cy,top+rv),Math.max(top+rv,bot-rv));Rs=rv/K}}
  LAY={W,H,cx,cy,Rs,sx:split?Math.round(W*.2):0};   // sx : décalage de la montre vers la droite (px) sur l'accueil
  const sp=$('#spot');sp.style.setProperty('--spx',cx+'px');sp.style.setProperty('--spy',cy+'px');sp.style.setProperty('--spr',(Rs*1.8).toFixed(0)+'px');
  lines.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const rx=Math.min(.36*W,520), ry=.34*H;
  // les cartes ne passent ni sous le titre « S'équiper » ni sur le pied de page et l'altitude en bas
  const sr=st.getBoundingClientRect(),hr=$('#head2').getBoundingClientRect();
  const minTop=hr.bottom-sr.top+16,maxBottom=H-84,hl=hr.left-sr.left-12,hrt=hr.right-sr.left+12;
  chips.forEach((c,i)=>{
    if(mob){c.li.style.left=c.li.style.top='';c.ln.style.display='none';return}
    const th=TOOLS[i].a*Math.PI/180;
    let x=cx+Math.sin(th)*rx, y=cy-Math.cos(th)*ry;
    if(split){   // grand écran : deux colonnes de trois cartes de part et d'autre de la montre (le titre a disparu à ce moment-là)
      const sd=Math.sin(th)<0?-1:1,rank=TOOLS.map((t,j)=>j).filter(j=>Math.sin(TOOLS[j].a*Math.PI/180)<0===(sd<0)).sort((a,b)=>sd>0?TOOLS[a].a-TOOLS[b].a:TOOLS[b].a-TOOLS[a].a).indexOf(i),top0=96,span=(maxBottom-top0)/3;
      const edge=Math.max(24,W*.03);x=sd<0?edge+112:W-edge-112;y=top0+(rank+.5)*span;
    }
    const ch=c.li.offsetHeight||68;
    let top=Math.min(y-ch/2,maxBottom-ch);
    if(!split&&x+112>hl&&x-112<hrt)top=Math.max(top,minTop);   // sous le titre seulement si la carte est dans sa largeur
    c.li.style.left=(x-112)+'px'; c.li.style.top=top+'px';
    const ux=Math.sin(th), uy=-Math.cos(th);
    const x1=cx+ux*(Rs*.66+14), y1=cy+uy*(Rs*.66+14);
    const dx=x-x1, dy=y-y1, dl=Math.hypot(dx,dy)||1;
    const back=Math.min(120,dl*.6);
    c.ln.style.display='';
    c.ln.setAttribute('x1',x1);c.ln.setAttribute('y1',y1);
    c.ln.setAttribute('x2',x-dx/dl*back);c.ln.setAttribute('y2',y-dy/dl*back);
  });
  if(mob)return;
  // pas de chevauchement entre cartes d'un même côté (titre plus haut sur les écrans moyens : les cartes du haut descendent)
  [-1,1].forEach(side=>{
    const col=chips.filter((c,i)=>Math.sign(Math.sin(TOOLS[i].a*Math.PI/180))===side).map(c=>({c,top:parseFloat(c.li.style.top),h:c.li.offsetHeight||68})).sort((a,b)=>a.top-b.top);
    for(let k=1;k<col.length;k++)col[k].top=Math.max(col[k].top,col[k-1].top+col[k-1].h+10);
    const over=col.length?col[col.length-1].top+col[col.length-1].h-maxBottom:0;
    if(over>0)col.forEach(o=>{o.top-=over});   // trop bas : la colonne remonte d'un bloc
    col.forEach(o=>{o.c.li.style.top=o.top+'px'});
  });
}


/* ---------- Aurore boréale (shader plein écran, basse résolution) ; champ d'étoiles retiré le 24/11/2026 (demande d'Adri : points blancs sur tout l'écran, roche comprise) ---------- */
const auroraCv=$('#aurora');let auroraGL=null,auroraU=null;
const AUR_FS=`precision highp float;
uniform vec2 uRes;uniform float uT;uniform float uK;uniform float uW;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;
  vec3 col=vec3(0.);
  vec3 aur=vec3(0.);
  for(int i=0;i<3;i++){
    float fi=float(i);
    float x=uv.x*asp*1.35+fi*2.7;
    float w=fbm(vec2(x*.8+uT*.03*(1.+fi*.35),fi*5.3+uT*.018));
    float base=.6+.05*fi+.16*(w-.5)+.04*sin(x*1.7+uT*.11+fi);
    float dy=uv.y-base;
    float prof=smoothstep(-.05,.0,dy)*exp(-max(dy,0.)*(4.6+fi));
    float rays=.5+.5*vn(vec2(x*26.,uT*.12+fi*3.));
    float veil=.55+.45*fbm(vec2(x*2.2,uv.y*3.+uT*.05+fi));
    vec3 c=mix(vec3(0.,.96,.63),vec3(0.,.72,.66),smoothstep(0.,.25,dy));
    c=mix(c,vec3(.55,.86,.80),smoothstep(.18,.5,dy));
    aur+=c*prof*mix(.55,1.,rays)*veil*(.2-.05*fi);
  }
  aur*=(1.-smoothstep(.7,.95,uv.y))*smoothstep(.34,.52,uv.y);
  aur*=uK;   // fondu de l'aurore pendant la plongée
  aur=mix(aur,vec3(.89,.43,.23)*dot(aur,vec3(.3,.6,.1))*1.5,uW);   // sa lumière vire de l'émeraude au cuivre de la carte
  col+=aur;
  col=1.-exp(-col*1.6);
  gl_FragColor=vec4(col,clamp(max(col.r,max(col.g,col.b)),0.,1.));
}`;
function initAurora(){
  const fail=()=>{S[0].classList.add('noaurora')};
  let gl=null;try{gl=auroraCv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'})}catch(e){}
  if(!gl){fail();return}
  const mk=(t,src)=>{const sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh);return gl.getShaderParameter(sh,gl.COMPILE_STATUS)?sh:null};
  const vs=mk(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'),fs=mk(gl.FRAGMENT_SHADER,AUR_FS);
  if(!vs||!fs){fail();return}
  const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){fail();return}
  gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  auroraGL=gl;auroraU={res:gl.getUniformLocation(pr,'uRes'),t:gl.getUniformLocation(pr,'uT'),k:gl.getUniformLocation(pr,'uK'),w:gl.getUniformLocation(pr,'uW')};
}
function setCompassQuality(){if(renderer)renderer.setPixelRatio(Math.min(devicePixelRatio,QDPR()))}
function applyQuality(){
  document.body.dataset.q=String(QC.tier);
  setCompassQuality();PARC.setQuality();SHOE.setQuality(QC.tier);CAMP.setQuality(QC.tier);sizeAurora();
  try{for(let i=0;i<4;i++)if(gpuZz[i])GPU_SLEEP[i]()}catch(e){}   // 01/12/2026 : setQuality redimensionnait aussi les scènes en veille (carte cachée revenue à 1440 × 900)
}
function sizeAurora(){
  const q=[.6,.4,.3][QC.tier];
  const w=Math.max(2,Math.round(auroraCv.clientWidth*q)),h=Math.max(2,Math.round(auroraCv.clientHeight*q));
  auroraCv.width=w;auroraCv.height=h;if(auroraGL)auroraGL.viewport(0,0,w,h);
}
let auroraK=1,auroraW=0;   // fondu et virage de teinte de l'aurore, pilotés par la position dans la plongée
function drawAurora(t){if(!auroraGL)return;auroraGL.uniform2f(auroraU.res,auroraCv.width,auroraCv.height);auroraGL.uniform1f(auroraU.t,t);auroraGL.uniform1f(auroraU.k,auroraK);auroraGL.uniform1f(auroraU.w,auroraW);auroraGL.drawArrays(auroraGL.TRIANGLES,0,3)}

/* ---------- Boussole 3D ---------- */
/* Contexte de test libéré aussitôt : il ne compte plus parmi les contextes WebGL vivants (le navigateur en limite le nombre). */
function webglOK(){try{const c=document.createElement('canvas');const g=c.getContext('webgl')||c.getContext('experimental-webgl');if(!g)return false;try{const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){}return true}catch(e){return false}}
const THREE_OK=!!THREE&&webglOK();
const cv=$('#compassCanvas');
let dialMesh=null,skyK=-1;const COMPASS_TILT=.4,COMPASS_YAW=.12,COMPASS_ROLL=-.05,_shB=THREE?new THREE.Vector3():null;   // compas couché de 23° contre la roche au premier écran ; ombre portée sur la pente (initThree, update)
let renderer,scene3,cam,group,needle,dialTex,dialCanvas,bezelTex,bezelCanvas,vis=10,readCanvas=null,readTex=null,lastReadDeg=-1,lastReadKey='',aimKey=null,toolAim=-1,dialTool=-1,dialOver=null,pinnedKey=null,hoverKey=null,roMesh=null,topoMesh=null,topoTex=null,lastInto=null;
const NEEDLE_PIV=.06,DIAL_R=1.98,NDL={ok:false,w:0,tip:[0,0],piv:[0,0]};   // pivot de l'aiguille (base du triangle nord) et rayon du cadran, en unités de la montre : la trace des étapes démarre sous ce pivot, l'aiguille la recouvre ; NDL : pointe et pivot de l'aiguille à l'écran (px), recopiés par l'aiguille de la carte pendant la plongée
   // pointe nord de l'aiguille (pivot à .06 + losange de .38) et rayon du cadran, en unités de la montre : la trace des étapes démarre sous cette pointe
/* ---------- Montre GPS outdoor, inspirée des séries Garmin Fenix et Enduro ---------- */
const DIAL_NIGHT={bg:'#050607',pat:'rgba(255,255,255,.05)',tickBig:'#E6F4F1',tick:'rgba(200,210,216,.6)',ring:'rgba(255,255,255,.35)',N:'#E26D3B',card:'#E6F4F1',inter:'#9AA4AB',deg:'#B8C0C6',lab:'#AEB8BF',val:'#E6F4F1',qual:'#C9D1D6',rTitle:'#E6F4F1',rDesc:'#B9C2CA'};
/* EVOL Compas (22/11/2026) : cadran ivoire légèrement texturé le jour (émail), graduations fines ; la nuit garde le fond noir (raccord avec la carte de nuit) avec des traits ivoire chaud */
DIAL_NIGHT.tickBig='#EFE6D2';DIAL_NIGHT.tick='rgba(239,230,210,.55)';DIAL_NIGHT.card='#EFE6D2';DIAL_NIGHT.val='#EFE6D2';
const DIAL_DAY={bg:'#F1E9D8',pat:'rgba(90,60,30,.05)',tickBig:'#1B1712',tick:'rgba(27,23,18,.62)',ring:'rgba(27,23,18,.45)',N:'#9E4220',card:'#1B1712',inter:'#5F584D',deg:'#554E43',lab:'#554E43',val:'#1B1712',qual:'#3F392F',rTitle:'#1B1712',rDesc:'#3F392F'};
let dialAimK=null;   // point cardinal actif dessiné sur le cadran (redessiné seulement quand il change)
const DIAL_STEPS=[['01','LE CAP'],['02',"L'ATELIER"],['03','LES RÉALISATIONS'],['04','LE PARCOURS'],['05','LA PROCHAINE CORDÉE']];let dialStep=0;   // étape affichée en bas du cadran (mêmes noms que le menu « Étapes », data/navigation.ts)
const AZ16=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'];   // rose des vents en français (O = ouest)
const dialPal=()=>theme==='light'?DIAL_DAY:DIAL_NIGHT;   // cadran clair en mode jour (contrastes ≥ 4,5:1 sur le papier #F2EEE6)
function makeDial(){   // écran MIP : boussole numérique ; nuit : fond noir, traits blancs ; jour : fond papier, traits encre
  const P=dialPal(),c=dialCanvas||(dialCanvas=document.createElement('canvas'));
  const N=(('ontouchstart' in window)&&innerWidth<900)?1536:2048;c.width=c.height=N;
  const x=c.getContext('2d'),R=512,cx=R,cy=R;x.setTransform(N/1024,0,0,N/1024,0,0);
  x.fillStyle=P.bg;x.fillRect(0,0,1024,1024);
  const pc=document.createElement('canvas');pc.width=pc.height=4;const pp=pc.getContext('2d');pp.fillStyle=P.pat;pp.fillRect(0,0,2,2);
  x.fillStyle=x.createPattern(pc,'repeat')||'rgba(255,255,255,.02)';x.fillRect(0,0,1024,1024);
  {const DY=theme==='light';   // émail : grain fin déterministe, puis ombre portée de la lunette sur le bord du cadran (relief)
   let sd=17;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
   for(let i=0;i<9000;i++){x.fillStyle=DY?'rgba(110,80,45,'+(.025+rnd()*.05)+')':'rgba(255,240,215,'+(.012+rnd()*.025)+')';x.fillRect(rnd()*1024,rnd()*1024,1+rnd()*1.4,1+rnd()*1.4)}
   const v=x.createRadialGradient(cx-40,cy-60,120,cx,cy,512);v.addColorStop(0,DY?'rgba(255,252,244,.35)':'rgba(255,255,255,0)');v.addColorStop(.82,'rgba(0,0,0,0)');v.addColorStop(.94,DY?'rgba(70,45,20,.10)':'rgba(0,0,0,.25)');v.addColorStop(1,DY?'rgba(60,38,16,.30)':'rgba(0,0,0,.55)');
   x.fillStyle=v;x.fillRect(0,0,1024,1024)}
  for(let d=0;d<360;d+=2){   // graduations fines et précises : 2° (fines), 10° (moyennes), 30° (fortes)
    const a=d*Math.PI/180-Math.PI/2,big=d%30===0,mid=d%10===0,r1=484,r2=big?444:mid?458:470;
    x.strokeStyle=d%90===0?P.N:big||mid?P.tickBig:P.tick;x.lineWidth=d%90===0?6:big?4.2:mid?2.4:1.3;   // repères cardinaux terracotta (image de référence)
    x.beginPath();x.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);x.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);x.stroke();
  }
  x.strokeStyle=P.ring;x.lineWidth=2.8;x.beginPath();x.arc(cx,cy,490,0,TAU);x.stroke();
  x.lineWidth=1;x.beginPath();x.arc(cx,cy,436,0,TAU);x.stroke();   // anneau de minuterie intérieur, fin
  x.textAlign='center';x.textBaseline='middle';   /* 03/12/2026 : cette instruction était placée après le commentaire // de la ligne précédente, donc jamais exécutée : N E S O étaient calées sur leur ligne de base (et, au premier dessin, à gauche) au lieu d'être centrées sur leur azimut */
  const at=(d,r)=>{const a=d*Math.PI/180-Math.PI/2;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r]};
  [['N',0,'n'],['E',90,'e'],['S',180,'s'],['O',270,'o']].forEach(([l,d,k])=>{const on=k===dialAimK;x.font='700 '+(on?74:66)+'px "JetBrains Mono", monospace';x.fillStyle=d===0||on?P.N:P.card;const p=at(d,392);
    if(on){x.save();x.shadowColor=P.N;x.shadowBlur=28;x.fillText(l,p[0],p[1]);x.shadowBlur=12;x.fillText(l,p[0],p[1]);x.restore()}else x.fillText(l,p[0],p[1])});x.textBaseline='alphabetic';   // (03/12/2026 : ligne de base rétablie pour l'azimut et l'étape dessinés ensuite, positionnés pour elle)   // point actif (souris à son azimut, focus, épinglé) : la lettre s'éclaire (orange, +12 %, halo), sans anneau ni balise
  // cadran épuré (17/11/2026, piste 1) : plus d'intercardinaux ni de degrés ; restent les graduations, N E S O, le nom et l'aiguille (la ligne de métier a été retirée aussi)
  // champs de données
  // identité : le nom en grand en haut du cadran, puis le titre (les technologies sont dans la scène « S'équiper »)
  // nom retiré du cadran (17/11/2026, demande d'Adri) : l'azimut en direct le remplace (drawReadout) ; le champ admin loopDialName reste en base mais n'est plus affiché
  if(dialOver){const nm=dialOver.n.toUpperCase();let sz=68;x.font='700 '+sz+'px "JetBrains Mono", monospace';   // survol d'un bouton du boîtier : le titre de l'outil remplace le nom
   while(x.measureText(nm).width>760&&sz>34){sz-=2;x.font='700 '+sz+'px "JetBrains Mono", monospace'}
   x.fillStyle=P.val;x.fillText(nm,cx,cy-188)}
  // sous-titre « ATELIER » retiré du cadran (18/11/2026, demande d'Adri) : en « S'équiper », seul le nom de l'outil s'affiche
  // métier sous l'aiguille (17/11/2026, demande d'Adri) : texte fixe, n'utilise plus le champ admin loopDialRole
  // bas du cadran (17/11/2026, demande d'Adri) : texte droit avec l'étape en cours (« 01 · LA TRACE »…), au lieu de la signature en arc ; mis à jour quand l'étape change (update → dialStep)
  {const [n,t]=DIAL_STEPS[dialStep]||DIAL_STEPS[0];let fs=50;const f=()=>x.font='700 '+fs+'px "JetBrains Mono", monospace';f();
   const gap=24,W=()=>x.measureText(n).width+gap+x.measureText(t).width;while(W()>600&&fs>30){fs-=2;f()}
   const x0=cx-W()/2,y=cy+222;x.textAlign='left';   // remonté (17/11/2026) : à mi-chemin entre le centre et le « S » (haut du S à ~359 px), sous la queue de l'aiguille
   x.fillStyle=P.N;x.fillText(n,x0,y);x.fillStyle=P.val;x.fillText(t,x0+x.measureText(n).width+gap,y);x.textAlign='center'}
  // expérience (xpLabel / xpValue) et qualités (Résilience, Écoute, Stabilité, Curiosité) ne sont plus peintes sur le cadran :
  // elles sont dans le HTML (zones du cadran : nom accessible + infobulle au survol / focus, texte sr-only, visite guidée)
}
function makeBezel(){   // lunette bronze brossé (EVOL Compas, 22/11/2026 ; avant : acier) : graduations et points cardinaux gravés
  const c=bezelCanvas||(bezelCanvas=document.createElement('canvas'));c.width=c.height=1024;
  const x=c.getContext('2d'),R=512;
  const g=x.createLinearGradient(0,0,1024,1024);g.addColorStop(0,'#E2BE98');g.addColorStop(.5,'#9C7452');g.addColorStop(1,'#D3AD86');
  x.fillStyle=g;x.fillRect(0,0,1024,1024);
  let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<900;i++){const r=432+rnd()*80,a0=rnd()*6.283,len=.2+rnd()*.9;x.strokeStyle=(rnd()<.5?'rgba(255,255,255,':'rgba(20,26,32,')+(.05+rnd()*.08)+')';x.lineWidth=.6+rnd()*1.2;x.beginPath();x.arc(R,R,r,a0,a0+len);x.stroke()}
  x.strokeStyle='rgba(48,28,14,.85)';
  for(let d=0;d<360;d+=6){const a=d*Math.PI/180-Math.PI/2,big=d%30===0,r1=508,r2=big?486:497;x.lineWidth=big?5:2.4;x.beginPath();x.moveTo(R+Math.cos(a)*r1,R+Math.sin(a)*r1);x.lineTo(R+Math.cos(a)*r2,R+Math.sin(a)*r2);x.stroke()}
  // plus de lettres sur la lunette (le cadran porte N E S O) : graduations fines tous les 2°, et une barre terracotta émaillée à chaque point cardinal
  for(let d=0;d<360;d+=2){if(d%6===0)continue;const a=d*Math.PI/180-Math.PI/2;x.lineWidth=1.2;x.beginPath();x.moveTo(R+Math.cos(a)*508,R+Math.sin(a)*508);x.lineTo(R+Math.cos(a)*500,R+Math.sin(a)*500);x.stroke()}
  [0,90,180,270].forEach(d=>{const a=d*Math.PI/180-Math.PI/2;x.lineCap='round';
    x.strokeStyle='rgba(255,240,220,.5)';x.lineWidth=9;x.beginPath();x.moveTo(R+Math.cos(a)*470+1,R+Math.sin(a)*470+1);x.lineTo(R+Math.cos(a)*432+1,R+Math.sin(a)*432+1);x.stroke();   // arête claire
    x.strokeStyle='#B84A22';x.lineWidth=8;x.beginPath();x.moveTo(R+Math.cos(a)*470,R+Math.sin(a)*470);x.lineTo(R+Math.cos(a)*432,R+Math.sin(a)*432);x.stroke()});
}
function makeGlass(){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
  x.beginPath();x.arc(256,256,256,0,TAU);x.clip();
  const g=x.createLinearGradient(60,40,330,300);g.addColorStop(0,'rgba(255,255,255,.20)');g.addColorStop(.42,'rgba(255,255,255,.04)');g.addColorStop(.5,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,512,512);
  x.lineCap='round';x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.22)';x.beginPath();x.arc(256,256,232,3.55,4.55);x.stroke();
  x.lineWidth=2;x.strokeStyle='rgba(255,255,255,.10)';x.beginPath();x.arc(256,256,232,.55,1.1);x.stroke();
  // EVOL Compas : large reflet doux en diagonale, du centre vers le bas droit (image de référence) ; bords fondus, il laisse lire le cadran
  const b=x.createLinearGradient(0,-60,0,60);
  b.addColorStop(0,'rgba(255,255,255,0)');b.addColorStop(.42,'rgba(255,255,255,.16)');b.addColorStop(.5,'rgba(255,255,255,.26)');b.addColorStop(.58,'rgba(255,255,255,.16)');b.addColorStop(1,'rgba(255,255,255,0)');
  const f=x.createLinearGradient(-10,0,250,0);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(.25,'rgba(0,0,0,1)');f.addColorStop(.85,'rgba(0,0,0,1)');f.addColorStop(1,'rgba(0,0,0,0)');
  const tmp=document.createElement('canvas');tmp.width=tmp.height=512;const t=tmp.getContext('2d');t.translate(256,256);t.fillStyle=b;t.fillRect(-10,-60,260,120);t.globalCompositeOperation='destination-in';t.fillStyle=f;t.fillRect(-10,-60,260,120);
  x.save();x.translate(256,256);x.rotate(.62);x.drawImage(tmp,-256,-256);x.restore();
  return c;
}
function makeWarmEnv(){   // reflets du compas (EVOL Compas) : ciel ivoire, grande boîte claire en haut à gauche, roche cuivrée à droite, sol brun
  const mk=(a,b,boxes)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,128,128);
    (boxes||[]).forEach(([bx,by,bw,bh,col])=>{x.fillStyle=col;x.fillRect(bx,by,bw,bh)});return c};
  const t=new THREE.CubeTexture([mk('#B98C6E','#3A2A20',[[30,10,60,70,'rgba(236,196,166,.8)']]),mk('#F3E6D2','#6E4A30',[[20,8,80,50,'rgba(255,250,240,.95)']]),mk('#FFF6E8','#E8D6BC',[[14,22,100,34,'rgba(255,255,255,1)']]),mk('#3A2416','#1C120B'),mk('#F1E2CC','#8A5E3E',[[10,12,60,30,'rgba(255,252,244,.95)']]),mk('#5A3A26','#24170F')]);
  t.needsUpdate=true;return t;
}
function makeBrushed(){
  const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');
  x.fillStyle='#8a8a8a';x.fillRect(0,0,512,256);
  let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<1100;i++){const y=rnd()*256,l=60+rnd()*300,px=rnd()*512;x.strokeStyle=(rnd()<.5?'rgba(255,255,255,':'rgba(0,0,0,')+(.04+rnd()*.08)+')';x.lineWidth=.6+rnd()*1.2;x.beginPath();x.moveTo(px,y);x.lineTo(px+l,y+(rnd()-.5)*1.5);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,1);return t;
}
/* Bracelet retiré (EVOL Compas, 22/11/2026, demande d'Adri) : le compas est un objet seul, sans sangle, boucle ni passants
   (makeStrap, buildStrapRing, makeLoopStrap, makeStrapFade supprimés ; l'ancienne construction est décrite dans docs/ascension-boucle.md). */
/* Lecture du cap (plaque transparente au centre de l'écran) */
let msgMesh=null,msgCanvas=null,msgTex=null;   /* 05/12/2026 : « Un cairn, un projet. » gravée sur le cadran lui-même (demande d'Adri), au même endroit que l'azimut, qu'elle remplace pendant la plongée */
function drawMsg(){if(!msgCanvas)return;const P=dialPal(),x=msgCanvas.getContext('2d');x.clearRect(0,0,512,256);x.textAlign='center';x.textBaseline='alphabetic';let f=96;const F=n=>'italic 700 '+n+'px "Cordée Serif", Georgia, serif',T='Un cairn, un projet.';x.font=F(f);while(x.measureText(T).width>460&&f>30){f-=3;x.font=F(f)}x.shadowColor=P.bg;x.shadowBlur=18;x.fillStyle=P.bg;for(let i=0;i<3;i++)x.fillText(T,256,150);x.shadowBlur=0;x.fillStyle=P.rTitle;x.strokeStyle=P.rTitle;x.lineWidth=2.8;x.lineJoin='round';x.strokeText(T,256,150);x.fillText(T,256,150);if(msgTex)msgTex.needsUpdate=true}   /* halo de la couleur du fond du cadran (efface les courbes sous le texte) + léger contour : contraste ≥ 4,5:1 même sur le relief et pendant le clignotement de l'aiguille (05/12/2026) */
function makeMsg(){msgCanvas=document.createElement('canvas');msgCanvas.width=512;msgCanvas.height=256;msgTex=new THREE.CanvasTexture(msgCanvas);drawMsg();return msgTex}
function makeReadout(){readCanvas=document.createElement('canvas');readCanvas.width=512;readCanvas.height=256;readTex=new THREE.CanvasTexture(readCanvas);drawReadout(0,true);return readTex}
function drawReadout(deg,force){
  const az=(Math.round(deg)%360+360)%360,info=toolAim>=0&&TOOLS[toolAim]?{t:TOOLS[toolAim].n,d:TOOLS[toolAim].d}:null,key=info?'i:t'+toolAim:'a'+az;   // sans outil survolé : azimut en direct (« 342° NNO »), redessiné seulement quand le degré change   // cadran épuré : les zones du cadran s'expliquent dans l'infobulle HTML, plus sur l'écran   // survol d'un bouton du boîtier : l'écran de la montre affiche le contenu de la carte (titre et description), sans faire apparaître de nouvelle carte
  if(!force&&key===lastReadKey)return;lastReadKey=key;
  if(dialTool!==toolAim&&dialTex){dialTool=toolAim;dialOver=toolAim>=0&&TOOLS[toolAim]?TOOLS[toolAim]:null;makeDial();dialTex.needsUpdate=true}
  const P=dialPal(),x=readCanvas.getContext('2d');x.clearRect(0,0,512,256);x.textAlign='center';x.textBaseline='alphabetic';
  if(info&&!aimKey&&toolAim>=0){   // outil sélectionné dans « S'équiper » : plus de descriptif sur l'écran (18/11/2026, demande d'Adri) ; seul le nom reste sur le cadran, la phrase est dans la carte HUD
  }else if(info){
    let size=60;x.font='700 '+size+'px "JetBrains Mono", monospace';
    while(x.measureText(info.t).width>470&&size>30){size-=3;x.font='700 '+size+'px "JetBrains Mono", monospace'}
    x.fillStyle=P.rTitle;x.fillText(info.t,256,96);
    x.fillStyle=P.N;x.fillRect(206,118,100,4);
    x.fillStyle=P.rDesc;x.font='500 26px "JetBrains Mono", monospace';
    const words=info.d.split(' ');let line='',y=176;
    words.forEach(w=>{const t=line?line+' '+w:w;if(x.measureText(t).width>470&&line){x.fillText(line,256,y);y+=38;line=w}else line=t});
    x.fillText(line,256,y);
  }else{   // azimut en cours, à la place du nom : degrés sur 3 chiffres + point de la rose des vents (16 secteurs)
    const dg=String(az).padStart(3,'0')+'°',cp=AZ16[Math.round(az/22.5)%16];
    let f1=104,f2=80;const F=n=>'700 '+n+'px "JetBrains Mono", monospace',gap=24;   // point cardinal à 80 px (52 avant : peu lisible, 18/11/2026) ; l'ensemble est réduit s'il dépasse 490 px (« NNO »)
    const W=()=>{x.font=F(f1);const a=x.measureText(dg).width;x.font=F(f2);return [a,x.measureText(cp).width]};let [w1,w2]=W();
    while(w1+gap+w2>490){f1-=4;f2-=3;[w1,w2]=W()}const x0=256-(w1+gap+w2)/2;
    x.textAlign='left';x.fillStyle=P.val;x.font=F(f1);x.fillText(dg,x0,160);
    x.fillStyle=P.N;x.font=F(f2);x.fillText(cp,x0+w1+gap,160);x.textAlign='center';
  }
  if(roMesh)roMesh.position.y=info?-.32:.70;   // azimut en haut du cadran (place de l'ancien nom), description d'outil au centre
  readTex.needsUpdate=true;
}
let topoDay=false;
let topoBuilt=false;function topoEnsure(){if(topoBuilt||!topoMesh)return;topoBuilt=true;const nt=makeTopoTex();topoMesh.material.map=nt;topoMesh.material.needsUpdate=true;topoTex.dispose();topoTex=nt}
function makeTopoTex(){   // relief gravé dans le verre : EXACTEMENT ce que verra la caméra de la carte (mêmes courbes, même grille, même perspective), vu de dessus au départ
  const I=PARC.topoInfo(),c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');
  const DY=topoDay=theme==='light';   // jour : le relief s'écrit sur le même papier clair que le cadran (transition clair → clair)
  x.fillStyle=DY?'#F2EEE6':'#050607';x.fillRect(0,0,1024,1024);
  const RG=I.rfin/.55,hT=I.kappa*I.rfin,fx=I.hx,fz=I.hz,rx=-I.hz,rz=I.hx;   // la texture couvre RG de rayon ; la plongée en montre 55 % au centre, soit rfin au bord du cadran
  const mOf=h=>hT/(hT+I.gy0-h);   // grossissement d'un point selon son altitude, vu par la caméra de dessus (les points hauts sont plus proches)
  const P=(u,v,m)=>[512+m*u/RG*512,512-m*v/RG*512];
  // grille de la carte : une ligne tous les 14 unités de sol (tracée au niveau moyen du terrain autour du départ)
  const mg=mOf(I.gy0-8);x.lineWidth=1;x.strokeStyle=DY?'rgba(60,90,120,.22)':'rgba(90,140,190,.22)';x.beginPath();
  const toU=(gx,gz)=>[(gx-I.x0)*rx+(gz-I.z0)*rz,(gx-I.x0)*fx+(gz-I.z0)*fz];
  for(let m=Math.floor((I.x0-RG*2)/14);m<=Math.ceil((I.x0+RG*2)/14);m++){const a=toU(m*14,I.z0-RG*2),b=toU(m*14,I.z0+RG*2),pa=P(a[0],a[1],mg),pb=P(b[0],b[1],mg);x.moveTo(pa[0],pa[1]);x.lineTo(pb[0],pb[1])}
  for(let m=Math.floor((I.z0-RG*2)/14);m<=Math.ceil((I.z0+RG*2)/14);m++){const a=toU(I.x0-RG*2,m*14),b=toU(I.x0+RG*2,m*14),pa=P(a[0],a[1],mg),pb=P(b[0],b[1],mg);x.moveTo(pa[0],pa[1]);x.lineTo(pb[0],pb[1])}
  x.stroke();
  // courbes de niveau : mêmes altitudes (multiples de cstep) et mêmes courbes maîtresses (tous les 5) que la carte
  const cg=1.4,n=Math.round(RG*2.6/cg)+1,half=(n-1)*cg/2,f=new Float32Array(n*n);let lo=1e9,hi=-1e9;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i*cg-half,v=half-j*cg,h=I.heightAt(I.x0+rx*u+fx*v,I.z0+rz*u+fz*v);f[j*n+i]=h;if(h<lo)lo=h;if(h>hi)hi=h}
  for(let k=Math.ceil(lo/I.cstep);k<=Math.floor(hi/I.cstep);k++){
    const L=k*I.cstep,master=k%5===0,t=Math.max(0,Math.min(1,(L-I.hmin)/(I.hmax-I.hmin))),m=mOf(L);
    x.strokeStyle=DY?`rgba(${Math.round(128-21*t)},${Math.round(110-18*t)},${Math.round(92-15*t)},${master?.40:.30})`:`rgba(${Math.round(77+25*t)},${Math.round(94+28*t)},${Math.round(122+31*t)},${master?.45:.32})`;x.lineWidth=master?2.6:1.;x.beginPath();   // mêmes teintes ton sur ton, opacités et épaisseurs que la carte (18/11/2026) : la plongée reste continue
    marchLevel(f,n,n,cg,L,(x1,y1,x2,y2)=>{const a=P(x1-half,half-y1,m),b=P(x2-half,half-y2,m);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])});x.stroke();
  }
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
}
function marchLevel(f,nx,ny,cell,L,emit){
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const a=f[j*nx+i],b=f[j*nx+i+1],c=f[(j+1)*nx+i+1],dd=f[(j+1)*nx+i];
    const k=(a>L?8:0)|(b>L?4:0)|(c>L?2:0)|(dd>L?1:0);if(k===0||k===15)continue;
    const x0=i*cell,y0=j*cell,it=(v0,v1)=>(L-v0)/(v1-v0);
    const T=[x0+it(a,b)*cell,y0],R=[x0+cell,y0+it(b,c)*cell],B=[x0+it(dd,c)*cell,y0+cell],Lf=[x0,y0+it(a,dd)*cell];
    const segs={1:[[Lf,B]],2:[[B,R]],3:[[Lf,R]],4:[[T,R]],5:[[T,Lf],[B,R]],6:[[T,B]],7:[[T,Lf]],8:[[T,Lf]],9:[[T,B]],10:[[T,R],[Lf,B]],11:[[T,R]],12:[[Lf,R]],13:[[B,R]],14:[[Lf,B]]}[k];
    for(const [p,q] of segs)emit(p[0],p[1],q[0],q[1]);
  }
}
function initThree(){
  renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,QDPR()));
  scene3=new THREE.Scene();scene3.fog=new THREE.Fog(0x050811,50,400);
  cam=new THREE.PerspectiveCamera(30,1,.1,500);
  stand=new THREE.Group();scene3.add(stand);   // pivot du compas (sans bracelet depuis le 22/11/2026, il ne repose plus au sol)
  group=new THREE.Group();group.position.y=FOOT;stand.add(group);
  /* EVOL Compas (22/11/2026, d'après l'image de référence d'Adri) : lumière chaude de fin de journée, plus de lueur cyan
     (elle servait au massif en fil de fer, retiré le 17/11 ; cette scène ne contient que le compas, la carte a la sienne). */
  scene3.add(new THREE.HemisphereLight(0xFFF1DE,0x2A1A10,.6));
  const d=new THREE.DirectionalLight(0xFFF4E6,.9);d.position.set(-4,6,7);scene3.add(d);   // clé : haut gauche, comme le reflet du verre
  const l1=new THREE.PointLight(0xFFD9B0,.9,34);l1.position.set(-6,3,4);scene3.add(l1);
  const l2=new THREE.PointLight(0xE26D3B,1.1,34);l2.position.set(6,1,3);scene3.add(l2);   // contre-jour cuivré à droite (la roche de la photo)
  const l3=new THREE.PointLight(0xC8743E,.5,24);l3.position.set(0,-5,4);scene3.add(l3);
  const graze=new THREE.DirectionalLight(0xFFF2E2,.45);graze.position.set(-7,1.4,.9);scene3.add(graze);   // lumière rasante (02/12/2026) : presque dans le plan du cadran, elle allume les facettes de l'aiguille d'un côté et laisse l'autre dans l'ombre
  scene3.children.filter(o=>o.isLight).forEach(o=>{o.userData.i=o.intensity;caseLights.push(o)});   // nuit : éclairage du compas atténué (applyDialTheme), scène au clair de lune
  const env=makeWarmEnv(),brushed=makeBrushed();
  /* Objet horloger : boîtier épais et arrondi en bronze satiné, lunette polie en relief avec un plat gravé, colliers et poussoirs en bronze ;
     reflets d'un environnement chaud (ciel ivoire, roche cuivrée, sol brun) au lieu de l'environnement froid de l'ancienne montre. */
  const polymer=new THREE.MeshStandardMaterial({color:0x8E7462,metalness:.88,roughness:.4,roughnessMap:brushed,envMap:env,envMapIntensity:1});   // bronze satiné (nom gardé : boîtier, poussoirs)
  const orPoli=new THREE.MeshStandardMaterial({color:0xDCC0A8,metalness:.96,roughness:.14,envMap:env,envMapIntensity:1.5});   // bronze poli
  const reg=m=>{m.userData.env=m.envMapIntensity;caseMats.push(m);return m};reg(polymer);reg(orPoli);
  // boîtier : profil tourné, dos plat, flanc bombé (DoubleSide : l'orientation du profil n'a plus d'importance)
  {const pr=[[0,-.62],[2.16,-.62],[2.34,-.57],[2.45,-.45],[2.5,-.26],[2.5,-.06],[2.47,0]].map(([r,y])=>new THREE.Vector2(r,y));
   const g=new THREE.LatheGeometry(pr,128);g.rotateX(Math.PI/2);group.add(new THREE.Mesh(g,reg(new THREE.MeshStandardMaterial({color:0x8E7462,metalness:.88,roughness:.4,roughnessMap:brushed,envMap:env,envMapIntensity:1,side:THREE.DoubleSide}))))}
  // lunette : boudin poli à l'extérieur, plat gravé (anneau texturé) puis rebord intérieur qui descend sur le cadran
  const bp=[[2.5,-.02],[2.54,.07],[2.52,.15],[2.44,.2],[2.4,.2],[2.08,.2],[2.03,.15],[1.98,.08],[1.98,-.02]].map(([r,y])=>new THREE.Vector2(r,y));
  const bg=new THREE.LatheGeometry(bp,160);bg.rotateX(Math.PI/2);group.add(new THREE.Mesh(bg,reg(new THREE.MeshStandardMaterial({color:0xC2A189,metalness:.95,roughness:.24,envMap:env,envMapIntensity:1.1,side:THREE.DoubleSide}))));
  makeBezel();bezelTex=new THREE.CanvasTexture(bezelCanvas);bezelTex.anisotropy=8;
  const bz=new THREE.Mesh(new THREE.RingGeometry(2.08,2.4,160),reg(new THREE.MeshStandardMaterial({map:bezelTex,color:0x9C9C9C,metalness:.8,roughness:.5,envMap:env,envMapIntensity:.42})));bz.position.z=.202;group.add(bz);   // plat gravé : bronze mat, il ne doit pas virer au blanc sous le ciel clair
  // écran
  makeDial();dialTex=new THREE.CanvasTexture(dialCanvas);dialTex.anisotropy=8;
  const scr=new THREE.Mesh(new THREE.CircleGeometry(1.98,120),new THREE.MeshBasicMaterial({map:dialTex}));scr.position.z=.05;group.add(scr);dialMesh=scr;
  topoTex=new THREE.CanvasTexture(document.createElement('canvas'));   // relief gravé construit hors de la tâche de démarrage (topoEnsure, L7)
  topoMesh=new THREE.Mesh(new THREE.CircleGeometry(1.98,120),new THREE.MeshBasicMaterial({map:topoTex,transparent:true,opacity:0,depthWrite:false}));topoMesh.position.z=.053;topoMesh.visible=false;group.add(topoMesh);
  const ro=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.8),new THREE.MeshBasicMaterial({map:makeReadout(),transparent:true,depthWrite:false}));ro.position.set(0,toolAim>=0?-.32:.70,.06);group.add(ro);roMesh=ro;const mg=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.75),new THREE.MeshBasicMaterial({map:makeMsg(),transparent:true,depthWrite:false,depthTest:false,opacity:0}));mg.renderOrder=20;mg.position.set(0,.80,.065);mg.visible=false;group.add(mg);msgMesh=mg;
  // six boutons, un par carte de l'atelier : 10 h, 9 h, 8 h à gauche ; 2 h, 3 h, 4 h à droite (voir PUSH)
  const ledTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();   // halo des LED des poussoirs (teinté par la couleur du matériau)
  PUSH.forEach(clock=>{
    const phi=(90-clock)*Math.PI/180,ux=Math.cos(phi),uy=Math.sin(phi);
    // collés au boîtier : la bague s'enfonce dans le flanc (rayon 2,48) et le poussoir part de sa surface
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.2,24),polymer);cap.rotation.z=phi-Math.PI/2;cap.position.set(ux*PUSH_R,uy*PUSH_R,-.1);group.add(cap);
    // LED cuivrée sur le dessus du poussoir (« S'équiper », 18/11/2026) : c'est le bouton lui-même qui s'allume, pas un repère posé à côté ; elle suit l'enfoncement
    const led=new THREE.Mesh(new THREE.CircleGeometry(.085,24),new THREE.MeshBasicMaterial({color:0xF08A4B,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));led.position.set(0,.02,.172);cap.add(led);
    const glow=new THREE.Mesh(new THREE.CircleGeometry(.3,32),new THREE.MeshBasicMaterial({map:ledTex,color:0xF08A4B,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));glow.position.set(0,.02,.176);cap.add(glow);   // halo de la LED (additif)
    pushCaps.push({cap,led,glow,ux,uy});
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.1,24),orPoli);col.rotation.z=phi-Math.PI/2;col.position.set(ux*2.49,uy*2.49,-.1);group.add(col);
  });
  // bracelet, pattes et vis retirés (EVOL Compas, 22/11/2026, demande d'Adri) : le compas est un objet seul ; strapLow reste null (plus d'appui au sol à corriger)
  // aiguille de cap : losange braise (nord) et argent (sud), au centre du cadran
  needle=makeNeedle();needle.position.set(0,.06,.075);group.add(needle);applyDialTheme();
  const gl=new THREE.Mesh(new THREE.CircleGeometry(1.98,64),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(makeGlass()),transparent:true,depthWrite:false}));gl.position.z=.205;group.add(gl);
  /* Verre saphir (17/11/2026) : couche additive au-dessus des reflets peints. La lumière se reflète à l'opposé du curseur (parallaxe) :
     une bande de reflet en diagonale, décomposée en rouge / vert / bleu légèrement décalés (dispersion = réfraction du saphir),
     un liseré de Fresnel sur le bord et un point de lumière. Pilotée par le ressort de la souris (tiltS), donc figée sous mouvement réduit. */
  sapMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{uP:{value:new THREE.Vector2()},uK:{value:1},uF:{value:1}},
    vertexShader:'varying vec2 vU;void main(){vU=position.xy/1.98;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec2 vU;uniform vec2 uP;uniform float uK;uniform float uF;'+
      'float band(float d,float w){return exp(-d*d/w);}'+
      'void main(){float r=length(vU);vec2 c=vec2(-uP.x,uP.y)*.55;vec2 dir=normalize(vec2(.62,.78));'+
      'float d=dot(vU-c,dir);float o=.022+.02*length(uP);'+   // la dispersion s'élargit quand la lumière s'écarte du centre
      'vec3 b=vec3(band(d+o,.005),band(d,.004),band(d-o,.005))*.20;'+
      'b+=vec3(band(d+.42+o,.0018),band(d+.42,.0018),band(d+.42-o,.0018))*.08;'+   // reflet secondaire, plus fin
      'float rim=smoothstep(.80,1.0,r)*(.08+.16*max(0.,dot(normalize(vU+1e-4),normalize(-c+1e-4))));'+   // Fresnel : bord éclairé côté lumière
      'float spot=exp(-dot(vU-c*.9,vU-c*.9)/.006)*.16;'+
      'vec3 col=(b+vec3(rim)+vec3(1.,.93,.84)*spot)*smoothstep(1.0,.97,r);'+
      'gl_FragColor=vec4(col*uK*uF,1.0);}'});
  /* Verre bombé (EVOL Compas, 22/11/2026) : calotte sphérique de 0,13 de flèche posée sur la lunette. La couche saphir s'y dessine (le shader
     lit position.xy, inchangé sur la calotte) et une seconde couche additive y reflète l'environnement : seuls les reflets clairs s'ajoutent,
     le cadran reste lisible. Les deux s'effacent avant la plongée (uF / domeMat.opacity, voir update). */
  {const H=.13,Rs=(1.98*1.98+H*H)/(2*H),th=Math.asin(1.98/Rs),dg=new THREE.SphereGeometry(Rs,128,12,0,TAU,0,th);dg.rotateX(Math.PI/2);dg.translate(0,0,.2-(Rs-H));   // rebord du verre sur le plat de la lunette (z .2)
   const sp=new THREE.Mesh(dg,sapMat);sp.renderOrder=5;group.add(sp);
   domeMat=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.06,envMap:env,envMapIntensity:1,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending});
   const dm=new THREE.Mesh(dg,domeMat);dm.renderOrder=6;group.add(dm);domeMesh=dm}
  buildScenery();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{applyDialTheme();makeBezel();bezelTex.needsUpdate=true;if(staticMode)drawStatic()});
}
const NDL_DIAL=1;   /* 02/12/2026 : pointe nord à .5 du pivot (était .38) : à .38 la finition de l'aiguille ne se voyait pas */
function makeNeedle(){   // aiguille du cadran = l'aiguille signature (dropNeedle) à l'échelle du cadran (pointe nord à .5 × NDL_DIAL), dans un groupe que update fait grandir ; ombre portée douce sur le cadran
  const g=new THREE.Group(),inner=dropNeedle();inner.scale.setScalar(NDL_DIAL);g.add(inner);g.userData.inner=inner;
  const sh=ndlShadow(0x1E140C,.42);sh.scale.setScalar(NDL_DIAL*1.05);sh.position.z=-.028;sh.renderOrder=-1;g.add(sh);g.userData.sh=sh;   // posée juste au-dessus du cadran (z .05) ; décalée vers le bas à droite (lumière clé en haut à gauche), recalée à chaque image (updateCompass)
  return g;
}
function applyDialTheme(){   // cadran + aiguille + affichage selon le thème
  if(!dialTex)return;
  caseMats.forEach(m=>{m.envMapIntensity=m.userData.env*(theme==='light'?.68:.35)});caseLights.forEach(o=>{o.intensity=o.userData.i*(theme==='light'?.8:.55)});if(dialMesh)dialMesh.material.color.setHex(theme==='light'?0xECE2D2:0xFFFFFF);   /* 03/12/2026 (revue d'Adri : rupture entre la photo voilée et la boussole très nette) : de jour, reflets du boîtier .85 → .68, lumières .88 → .8, cadran ivoire réchauffé (multiplié par un sable clair) : l'objet prend la lumière douce et chaude du canyon au lieu d'éclater en blanc */   // jour : -12 à -15 % (revue du 23/11/2026, compas un peu trop lumineux)   // nuit : l'environnement chaud (ciel ivoire) ferait briller le bronze comme en plein jour
  makeDial();dialTex.needsUpdate=true;
  if(topoMesh&&topoBuilt&&topoDay!==(theme==='light')){const nt=makeTopoTex();topoMesh.material.map=nt;topoMesh.material.needsUpdate=true;topoTex.dispose();topoTex=nt}
  if(readCanvas)drawReadout(((-(needle?needle.rotation.z:0)*180/Math.PI)%360+360)%360,true);drawMsg();
  if(needle){needleTheme(needle.userData.inner,theme==='light',1);needle.userData.sh.material.color.setHex(theme==='light'?0x3A2414:0x000000)}   /* 02/12/2026 : aiguille signature (laque, titane, rubis), même habillage que celle de la carte */   // EVOL Compas : nord terracotta, sud bleu nuit (éclairci la nuit pour se détacher du fond noir), pivot bronze
}
/* ---------- Décor de l'accueil : sol rocheux, rochers, massif en fil de fer lumineux (cyan à gauche, cuivre à droite) ---------- */
const FOOT=4.23,PITCH=3.1*Math.PI/180,MNX=110,MNZ=64,MU0=1.35;
const lensEl=document.getElementById('lens');let lensK=-1;
/* voile de pluie (.veil, loop.source.css) : motifs de bruine et de grain dessinés une fois au canvas (masques, la couleur vient des jetons) ; opacité et teinte suivent le défilement */
let veilK=-1,veilT=-1,veilSk=-1;
function veilInit(){
  try{const r=document.createElement('canvas');r.width=r.height=256;const x=r.getContext('2d');x.lineCap='round';
    for(let i=0;i<46;i++){const px=Math.random()*256,py=Math.random()*256,l=24;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;   // bruine homogène : même longueur, même épaisseur, même opacité
      for(const oy of [0,-256,256]){x.beginPath();x.moveTo(px,py+oy);x.lineTo(px,py+oy+l);x.stroke()}}   // recopié en haut et en bas : le motif se raccorde
    const g=document.createElement('canvas');g.width=g.height=128;const y=g.getContext('2d'),im=y.createImageData(128,128);
    for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=Math.random()<.5?0:Math.floor(Math.random()*150)}y.putImageData(im,0,0);
    root.style.setProperty('--veil-rain',`url(${r.toDataURL()})`);root.style.setProperty('--veil-grain',`url(${g.toDataURL()})`)}catch(e){}}
function veilSet(p){
  if(veilK<0)veilInit();
  const k=staticMode?0:Math.max(.4*sm(.43,.478,p),sm(.478,.486,p))*(1-sm(.555,.59,p)),t=sm(.51,.545,p);   // bruine avant le dernier cairn, pleine sous l'averse et pendant la goutte, puis s'efface quand l'étape 4 est posée ; teinte : carte → flaque entre l'impact et le raccord
  {const r=(p-.478)/.062,dz=r<.6?1-sm(.08,.18,r):sm(.6,.64,r),d=+dz.toFixed(2);if(d!==veilSet.dz){veilSet.dz=d;root.style.setProperty('--veil-dz',String(d))}}   // .6 = impact (HERO_C) : la bruine du voile suit le ralenti de la pluie 3D (heroTS)
  const sk=staticMode?0:+ease(sm(.484,.5338,p)).toFixed(3);if(sk!==veilSk){veilSk=sk;root.style.setProperty('--veil-sk',String(sk))}   // ciel de la nuit qui monte avant le raccord 3 → 4 (P0, 26/11/2026)
  const kk=+k.toFixed(3),tt=+t.toFixed(3);if(kk!==veilK){veilK=kk;root.style.setProperty('--veil-k',String(kk))}if(tt!==veilT){veilT=tt;root.style.setProperty('--veil-t',String(tt))}}
const xlineEl=document.getElementById('xline'),xmsgEl=document.getElementById('xmsg'),dmsgEl=document.getElementById('dmsg');let dmsgK=-1,dmsgPos='';let flipKey='',xmsgK=-1,wlC=null,hLink=null,x45=0;   // hLink : dernier lien goutte / caméra de la carte (PARC.heroLink), gardé après la disparition de la carte
const hphotoEl=document.getElementById('hphoto');let hphotoK=-1,hphotoR=-1;
const atelierEl=document.getElementById('atelier');let atKey='',atOn=false;   /* établi de L'atelier (photo, voir .atelier dans loop.source.css) */
/* Ombre du compas sur la roche (23/11/2026, demande d'Adri : « l'ombre doit être très travaillée, réaliste ; si elle quitte la roche, l'effet disparaît »).
   Elle n'est plus dessinée dans la scène 3D (des aplats bruns par-dessus la photo) mais dans un calque 2D glissé DANS la photo (.rshade, entre le
   relief et les voiles), en mix-blend-mode: multiply : elle assombrit les pixels de la roche et garde leur grain, leurs fissures, leur relief.
   Forme : la silhouette du boîtier (deux cercles, face et dos) projetée le long de la lumière de la photo (haut gauche) sur le plan de la roche
   passant par le point de contact ; enveloppe convexe, puis trois passes (pénombre large et douce, ombre plus nette, occlusion serrée au contact).
   Découpée par le contour du rocher (ROCK, mesuré sur hero-roc, coordonnées 0-1 de l'image, recalé sur le cadrage cover) ; si le point de contact
   n'est pas sur le rocher, l'ombre s'efface (fondu sur 36 px depuis le bord). Redessinée seulement quand la pose change (clé arrondie). */
const ROCK=[[.385,1],[.405,.865],[.445,.765],[.5,.68],[.535,.635],[.6,.6],[.69,.575],[.8,.57],[.885,.585],[.95,.6],[1,.625],[1,1]];
const SH_L=THREE?new THREE.Vector3(.9,-.36,-.22).normalize():null,SH_N=THREE?new THREE.Vector3(0,Math.cos(.62),Math.sin(.62)):null;   // direction de la lumière : soleil bas à gauche de la photo, l'ombre s'allonge vers la droite sur la dalle (plus haut, elle tombait derrière le boîtier) ; normale du plan de la roche (relevé vers l'objectif)
let shadeCv=null,shadeX=null,shadeKey='',shadeOn=false;
if(hphotoEl&&THREE){shadeCv=document.createElement('canvas');shadeCv.className='rshade';shadeCv.setAttribute('aria-hidden','true');hphotoEl.appendChild(shadeCv);shadeX=shadeCv.getContext('2d')}
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
  for(const q of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q)}
  for(let i=P.length-1;i>=0;i--){const q=P[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}
  return lo.slice(0,-1).concat(up.slice(0,-1))}
function edgeIn(pt,poly){   // distance au bord du polygone si le point est dedans, sinon -1
  let inside=false,d=1e9;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];
    if(((a[1]>pt[1])!==(b[1]>pt[1]))&&(pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0]))inside=!inside;
    const vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((pt[0]-a[0])*vx+(pt[1]-a[1])*vy)/(vx*vx+vy*vy||1)));d=Math.min(d,Math.hypot(pt[0]-a[0]-vx*t,pt[1]-a[1]-vy*t))}
  return inside?d:-1}
function shadeDraw(k){
  if(!shadeCv)return;
  if(k<.01||staticMode){if(shadeOn){shadeX.setTransform(1,0,0,1,0,0);shadeX.clearRect(0,0,shadeCv.width,shadeCv.height);shadeOn=false;shadeKey=''}if(shadeCv.width>1){shadeCv.width=shadeCv.height=1;shadeKey=''}return}   /* 01/12/2026 (fluidité) : ombre éteinte (partout sauf au premier écran) : plus de lecture de mise en page à chaque image, canvas libéré (retaillé au retour) */
  const R=hphotoEl.getBoundingClientRect(),W=Math.round(R.width),H=Math.round(R.height),dpr=1;   // effet : DPR 1 (27/11/2026)
  if(!W||!H)return;
  if(shadeCv.width!==Math.round(W*dpr)||shadeCv.height!==Math.round(H*dpr)){shadeCv.width=Math.round(W*dpr);shadeCv.height=Math.round(H*dpr);shadeKey=''}
  const x=shadeX,clear=()=>{if(shadeOn){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,shadeCv.width,shadeCv.height);shadeOn=false;shadeKey=''}};
  if(k<.01||staticMode){clear();return}
  const C=cv.getBoundingClientRect(),toS=v=>{v.project(cam);return [(v.x*.5+.5)*C.width+C.left-R.left,(-v.y*.5+.5)*C.height+C.top-R.top]};
  const sc=Math.max(W/16,H/9),ox=(W-16*sc)/2,oy=(H-9*sc)/2,rock=ROCK.map(([u,v])=>[ox+u*16*sc,oy+v*9*sc]);   // contour du rocher à l'écran (même cadrage que background-size: cover)
  stand.updateMatrixWorld(true);
  const Pc=new THREE.Vector3(0,-2.45,-.25);group.localToWorld(Pc);
  const cS=toS(Pc.clone()),din=edgeIn(cS,rock),f=din<0?0:Math.min(1,din/36),a=k*f;
  if(a<.01){clear();return}
  const Pf=new THREE.Vector3(0,-2.52,.12);group.localToWorld(Pf);const fS=toS(Pf);   // bord bas AVANT du boîtier (le contact visible)
  const ctr=new THREE.Vector3();group.localToWorld(ctr);const e=new THREE.Vector3(2.5,0,0);group.localToWorld(e);const c0=toS(ctr.clone()),c1=toS(e.clone()),r=Math.hypot(c1[0]-c0[0],c1[1]-c0[1]);   // rayon du boîtier à l'écran (px)
  const L=theme==='light',key=[Math.round(fS[0]),Math.round(fS[1]),Math.round(r),Math.round(a*50),L,W,H,Math.round(group.rotation.x*100),Math.round(stand.rotation.y*200)].join(',');
  if(key===shadeKey)return;shadeKey=key;
  const pts=[],v=new THREE.Vector3(),tmp=new THREE.Vector3();
  for(const z of [.18,-.62])for(let i=0;i<40;i++){const t=i/40*TAU;v.set(Math.cos(t)*2.52,Math.sin(t)*2.52,z);group.localToWorld(v);
    const d=SH_L.dot(SH_N),u=tmp.copy(Pc).sub(v).dot(SH_N)/(Math.abs(d)>1e-4?d:1e-4);if(u>0)v.addScaledVector(SH_L,u);pts.push(toS(v))}   // chaque point du boîtier, projeté sur la roche le long de la lumière
  const hp=hull(pts),col=L?'62,46,40':'4,5,12';
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.save();
  x.beginPath();rock.forEach(([px,py],i)=>i?x.lineTo(px,py):x.moveTo(px,py));x.closePath();x.clip();   // rien hors du rocher
  /* flou par l'ombre du canvas (shadowBlur), pas par ctx.filter : le flou par filtre n'était pas affiché de façon fiable (Chrome). La forme est tracée
     hors champ (décalée de OFF) et seule son ombre floue, ramenée par shadowOffsetX, se dépose sur la roche. */
  const OFF=W+4000,soft=(path,blur,al)=>{x.save();x.shadowColor=`rgba(${col},${al.toFixed(3)})`;x.shadowBlur=blur*dpr;x.shadowOffsetX=OFF*dpr;x.shadowOffsetY=0;x.fillStyle='#000';x.translate(-OFF,0);path();x.fill();x.restore()};
  const shape=()=>{x.beginPath();hp.forEach(([px,py],i)=>i?x.lineTo(px,py):x.moveTo(px,py));x.closePath()};
  soft(shape,r*.16,.40*a);   // pénombre : large, douce (03/12/2026 : .34 → .40)
  soft(shape,r*.05,.36*a);   // ombre plus nette (.30 → .36)
  /* 03/12/2026 (revue d'Adri : la boussole paraissait « posée en suspension ») : l'ombre portée, poussée à droite par le soleil rasant, se cache presque toute
     derrière le boîtier ; une flaque d'ombre ambiante sous le bord avant, indépendante du soleil, ancre l'objet sur la roche, et l'occlusion de contact est plus marquée */
  soft(()=>{x.beginPath();x.ellipse(fS[0]+r*.08,fS[1]+r*.1,r*.9,r*.12,0,0,TAU)},Math.max(4,r*.1),.42*a);   // occlusion ambiante : pénombre qui déborde sous le bord avant
  soft(()=>{x.beginPath();x.ellipse(fS[0]+r*.62,fS[1]-r*.06,r*.62,r*.15,-.08,0,TAU)},Math.max(6,r*.14),.3*a);   // ombre portée allongée vers la droite (soleil rasant à gauche, comme sur la photo) : elle sort du boîtier
  soft(()=>{x.beginPath();x.ellipse(fS[0]+r*.08,fS[1]+r*.025,r*.66,r*.08,0,0,TAU)},Math.max(2,r*.04),.8*a);   // occlusion au contact : le boîtier écrase la roche (.6 → .8, plus large)
  soft(()=>{x.beginPath();x.ellipse(fS[0]+r*.02,fS[1]+r*.008,r*.4,r*.026,0,0,TAU)},Math.max(1,r*.012),.75*a);   // trait de contact, presque net
  x.restore();shadeOn=true;
}
   // fond photographique du premier écran (opacité 1 → 0 pendant les premiers pixels de défilement)
let gtxDay=null,gtxNight=null,sceneLt=null,stand,scenery,sceneryNear,mtnGeo,mtnMat,mtnMesh,nearGeo,nearMat,nearMesh,gndMat,rockMat,shadowMat;const farRocks=[],nearRocks=[];
const FAR_ALT={};   // grand écran : trois rochers qui tomberaient sur le bracelet (de x centré à x décalé) passent sur le côté gauche
function makeRockTex(){   // roche volcanique : basalte sombre vésiculaire (trous de gaz), fissures fines, éclats de cristaux ; teinte, relief et rugosité raccordables
  const N=512,H=new Float32Array(N*N),PT=new Float32Array(N*N);let sd=4321;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const hs=(ix,iy,P)=>{ix=((ix%P)+P)%P;iy=((iy%P)+P)%P;let n=Math.imul(ix,374761393)+Math.imul(iy,668265263)+Math.imul(P,2246822519);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
  const vn=(x,y,P)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return(hs(ix,iy,P)*(1-u)+hs(ix+1,iy,P)*u)*(1-v)+(hs(ix,iy+1,P)*(1-u)+hs(ix+1,iy+1,P)*u)*v};
  const fb=(i,j,base,oc)=>{let a=.5,s=0,k=1;for(let o=0;o<oc;o++){s+=a*vn(i/N*base*k,j/N*base*k,base*k);a*=.5;k*=2}return s};
  const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  for(let k=0;k<700;k++){   // vésicules : petites cuvettes, rares quand elles sont grandes
    const px=r()*N,py=r()*N,rad=1.4+r()*r()*8,dp=.2+r()*.45;
    for(let dy=-Math.ceil(rad);dy<=Math.ceil(rad);dy++)for(let dx=-Math.ceil(rad);dx<=Math.ceil(rad);dx++){const d2=dx*dx+dy*dy;if(d2>rad*rad)continue;const x=((Math.floor(px)+dx)%N+N)%N,y=((Math.floor(py)+dy)%N+N)%N;PT[y*N+x]+=dp*(1-d2/(rad*rad))}
  }
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const c=Math.abs(fb(i+37,j+11,3,4)-.5),crack=1-ss(0,.03,c);
    H[j*N+i]=fb(i,j,4,5)*.6+(fb(i+9,j+5,48,2)-.4)*.1-crack*.1-PT[j*N+i]*.7;
  }
  const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c},cm=mk(),cb=mk(),cr=mk(),xm=cm.getContext('2d'),xb=cb.getContext('2d'),xr=cr.getContext('2d');
  const im=xm.createImageData(N,N),ib=xb.createImageData(N,N),ir=xr.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const o=j*N+i,g=(x,y)=>H[((y+N)%N)*N+((x+N)%N)],hh=Math.min(1,Math.max(0,H[o]*1.15+.12));
    const sh=Math.min(1.5,Math.max(.3,.66+3.4*((g(i-1,j)-g(i+1,j))+(g(i,j+1)-g(i,j-1)))*.5));   // ombrage cuit dans la teinte : lumière rasante du haut gauche
    const grain=.9+.2*vn(i*.9,j*.9,N);
    let R=(24+36*hh)*sh*grain,G=(26+38*hh)*sh*grain,B=(30+42*hh)*sh*grain;
    if(r()<.0022){const b=70+r()*80;R+=b*.7;G+=b*.8;B+=b}   // éclats de cristaux
    const p=o*4;im.data[p]=R;im.data[p+1]=G;im.data[p+2]=B;im.data[p+3]=255;
    const bv=Math.min(255,Math.max(0,H[o]*255*1.1+40));ib.data[p]=ib.data[p+1]=ib.data[p+2]=bv;ib.data[p+3]=255;
    const rv=255*(.97+(.78-.97)*Math.min(1,PT[o]*1.4));ir.data[p]=ir.data[p+1]=ir.data[p+2]=rv;ir.data[p+3]=255;
  }
  xm.putImageData(im,0,0);xb.putImageData(ib,0,0);xr.putImageData(ir,0,0);
  const T=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
  return {map:T(cm),bump:T(cb),rough:T(cr)};
}
function makeGraniteTex(){   // granite alpin (bivouac) : grains de quartz, feldspath rosé et mica noir, fissures fines, plaques de lichen gris-vert et orangé ; teinte, relief et rugosité raccordables
  const N=512,H=new Float32Array(N*N),L=new Float32Array(N*N);let sd=2718;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const hs=(ix,iy,P)=>{ix=((ix%P)+P)%P;iy=((iy%P)+P)%P;let n=Math.imul(ix,374761393)+Math.imul(iy,668265263)+Math.imul(P,2246822519);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
  const vn=(x,y,P)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return(hs(ix,iy,P)*(1-u)+hs(ix+1,iy,P)*u)*(1-v)+(hs(ix,iy+1,P)*(1-u)+hs(ix+1,iy+1,P)*u)*v};
  const fb=(i,j,base,oc)=>{let a=.5,s=0,k=1;for(let o=0;o<oc;o++){s+=a*vn(i/N*base*k,j/N*base*k,base*k);a*=.5;k*=2}return s};
  const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c},cm=mk(),cb=mk(),cr=mk(),xm=cm.getContext('2d'),xb=cb.getContext('2d'),xr=cr.getContext('2d');
  const im=xm.createImageData(N,N),ib=xb.createImageData(N,N),ir=xr.createImageData(N,N),MIN=new Uint8Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const o=j*N+i,c=Math.abs(fb(i+53,j+17,3,4)-.5),crack=1-ss(0,.022,c);
    const g1=vn(i/4,j/4,N/4),g2=vn(i/3+40,j/3+9,Math.round(N/3));   // grains de 3 à 4 px
    MIN[o]=g1>.8?1:g1<.1?2:g2>.82?3:0;   // 1 quartz, 2 mica, 3 feldspath rosé, 0 fond gris
    const lm=ss(.6,.66,fb(i+101,j+7,5,4)+.12*(vn(i/6,j/6,Math.round(N/6))-.5));   // lichen : plaques à bord découpé
    L[o]=lm;H[o]=fb(i,j,4,5)*.55+(MIN[o]===1?.03:MIN[o]===2?-.02:0)-crack*.08+lm*.04;
  }
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const o=j*N+i,g=(x,y)=>H[((y+N)%N)*N+((x+N)%N)],hh=Math.min(1,Math.max(0,H[o]*1.2+.05));
    const sh=Math.min(1.2,Math.max(.7,.9+2*((g(i-1,j)-g(i+1,j))+(g(i,j+1)-g(i,j-1)))*.5));   // ombrage cuit, léger : lumière rasante du haut gauche
    const tone=.82+.36*fb(i+5,j+300,2,3);
    let R=(96+44*hh)*tone,G=(92+42*hh)*tone,B=(86+40*hh)*tone;
    const m=MIN[o];if(m===1){R=G=B=170+30*hh;B+=6}else if(m===2){R=R*.6;G=G*.6;B=B*.62}else if(m===3){R=158*tone;G=136*tone;B=122*tone}
    const lm=L[o];if(lm>0){const orange=vn(i/24+7,j/24,Math.round(N/24))>.72,rim=1-ss(.2,.6,lm)*.35;   // lichen gris-vert, quelques taches orangées
      const lr=orange?196:168,lg=orange?122:176,lb=orange?48:142;R=R+(lr*rim-R)*lm*.85;G=G+(lg*rim-G)*lm*.85;B=B+(lb*rim-B)*lm*.85}
    const p=o*4;im.data[p]=R*sh;im.data[p+1]=G*sh;im.data[p+2]=B*sh;im.data[p+3]=255;
    const bv=Math.min(255,Math.max(0,H[o]*255*1.15+30));ib.data[p]=ib.data[p+1]=ib.data[p+2]=bv;ib.data[p+3]=255;
    const rv=255*(m===1?.62:m===2?.7:.9+.08*lm);ir.data[p]=ir.data[p+1]=ir.data[p+2]=rv;ir.data[p+3]=255;   // quartz et mica un peu brillants à la lueur du feu
  }
  xm.putImageData(im,0,0);xb.putImageData(ib,0,0);xr.putImageData(ir,0,0);
  const T=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
  return {map:T(cm),bump:T(cb),rough:T(cr)};
}
function rockGeom(seed,ws=104,hs=68){   // pierre cassée : sphère irrégulière, base aplatie et enterrée, coupée par des plans de fracture, puis bruit fin ; normales lissées (arêtes usées), occlusion peinte en couleurs de sommets
  const g=new THREE.SphereGeometry(1,ws,hs),p=g.attributes.position;
  let sd=seed*9301+49297;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7+seed*13.1)*43758.5453;return s-Math.floor(s)};
  const n3=(x,y,z)=>{const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz),L=(a,b,t)=>a+(b-a)*t;
    return L(L(L(h3(ix,iy,iz),h3(ix+1,iy,iz),u),L(h3(ix,iy+1,iz),h3(ix+1,iy+1,iz),u),v),L(L(h3(ix,iy,iz+1),h3(ix+1,iy,iz+1),u),L(h3(ix,iy+1,iz+1),h3(ix+1,iy+1,iz+1),u),v),w)};
  const planes=[];for(let k=0;k<16;k++){const a=rnd()*6.283,b=Math.acos(2*rnd()-1);planes.push([Math.sin(b)*Math.cos(a),Math.cos(b)*(k<4?.4:1),Math.sin(b)*Math.sin(a),k<8?.36+rnd()*.3:.62+rnd()*.26])}
  planes.forEach(q=>{const l=Math.hypot(q[0],q[1],q[2]);q[0]/=l;q[1]/=l;q[2]/=l});
  const col=new Float32Array(p.count*3),V=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
    V.set(p.getX(i),p.getY(i),p.getZ(i));const r0=.9+.22*n3(V.x*1.3+3,V.y*1.3,V.z*1.3);V.multiplyScalar(r0);   // forme générale irrégulière
    V.y=Math.max(V.y,-.14);V.x*=1.1;
    for(const q of planes){const t=V.x*q[0]+V.y*q[1]+V.z*q[2];if(t>q[3]){const k=(t-q[3])*.985;V.x-=k*q[0];V.y-=k*q[1];V.z-=k*q[2]}}   // facettes de cassure
    V.y=Math.max(V.y,-.14);
    const f=.03*(n3(V.x*6+7,V.y*6,V.z*6)-.5)+.014*(n3(V.x*15,V.y*15+3,V.z*15)-.5);V.addScaledVector(V.clone().normalize(),f);
    p.setXYZ(i,V.x,V.y,V.z);
    const ao=.38+.62*Math.min(1,Math.max(0,(V.y+.14)/.62)),tone=.84+.3*n3(V.x*2.2+9,V.y*2.2,V.z*2.2),c=ao*tone;
    col[i*3]=c;col[i*3+1]=c*1.01;col[i*3+2]=c*1.05;
  }
  g.scale(1.5,1.5,1.5);   // les coupes enlèvent de la matière : on regonfle la pierre pour garder la taille voulue
  g.computeVertexNormals();g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const nrm=g.attributes.normal,uv=g.attributes.uv;   // projection en boîte : la texture ne s'étire pas sur les pentes
  for(let i=0;i<p.count;i++){const ax=Math.abs(nrm.getX(i)),ay=Math.abs(nrm.getY(i)),az=Math.abs(nrm.getZ(i)),x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(ay>=ax&&ay>=az)uv.setXY(i,x*1.1,z*1.1);else if(ax>=az)uv.setXY(i,z*1.1,y*1.1);else uv.setXY(i,x*1.1,y*1.1)}
  return g;
}
function makeShadowTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(0,0,0,.78)');g.addColorStop(.45,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
function mtnShape(u,d){   // massif : un sommet principal, des épaules, des crêtes qui s'abaissent vers l'avant
  const e=Math.pow(Math.min(1,d/.85),1.25);
  const P=[[-.08+.06*(d-.5),1,.2],[-.55+.06*(d-.5),.55,.2],[.4+.06*(.5-d),.62,.22],[.9,.4,.25],[-1,.3,.25],[0,.22,.9]];
  let h=0;for(const [bu,am,su] of P){const du=(u-bu)/su;h+=am*Math.exp(-du*du)}
  h*=.8+.2*Math.sin(u*23+d*9)*Math.sin(u*9-d*14);
  return Math.min(h,1)*e;
}
function sceneryCalc(){   // position de la montre pour qu'elle reste au point choisi de l'écran, caméra légèrement relevée
  const D=cam.position.z,sN=(.5-LAY.cy/LAY.H)*2,th=Math.atan(sN*Math.tan(15*Math.PI/180));
  const yD=D*Math.tan(th+PITCH);return {yD,s:vis/11.8,he:Math.max(0,FOOT-yD)};
}
function buildMountains(){
  if(!mtnGeo)return;
  const {s,he,yD}=sceneryCalc(),gy=yD-FOOT,asp=cam.aspect,tn=Math.tan(15*Math.PI/180),pos=mtnGeo.attributes.position.array;
  cam.updateMatrixWorld();
  // chaque sommet est placé par sa position à l'écran (le massif garde la même allure sur téléphone et sur ordinateur), puis ramené à sa profondeur
  const cp=cam.position,v=new THREE.Vector3(),dr=new THREE.Vector3(),kU=clamp(asp/1.6,.4,1),PK=.5;
  let k=0,hmax=1;
  for(let j=0;j<=MNZ;j++){
    const d=j/MNZ,zl=-(8+62*d),zw=zl*s;
    const yg=v.set(0,gy,zw).project(cam).y;   // horizon du sol à cette profondeur
    for(let i=0;i<=MNX;i++){
      const u=-MU0+2*MU0*i/MNX,h=mtnShape(u*kU,d);
      dr.set(u,yg+h*PK,.5).unproject(cam).sub(cp).normalize();
      const t=(zw-cp.z)/dr.z,px=cp.x+dr.x*t,hl=Math.max(0,(cp.y+dr.y*t-gy)/s);
      pos[k++]=px/s;pos[k++]=hl;pos[k++]=zl;if(hl>hmax)hmax=hl;
    }
  }
  mtnGeo.attributes.position.needsUpdate=true;mtnGeo.computeBoundingSphere();mtnMat.uniforms.uHmax.value=hmax;
  farRocks.forEach(m=>{const {u,dep,w}=(LAY.sx&&m.userData.alt)||m.userData,z=Math.min(20,22-(he/Math.tan(dep*Math.PI/180))/s),half=(22-z)*tn*asp,sx=w*half;   // placés à un angle de sol donné sous l'horizon, donc au premier plan quel que soit l'écran
    m.position.set(u*half,0,z);m.scale.set(sx,sx*.55,sx*.75)});   // taille et position en fraction de la largeur de l'écran
}

const NNX=110,NNZ=36,NEAR_DEP0=1.9,NEAR_DEP1=6.8;
function buildNear(){   // nappe de vagues en fil de fer qui passe DEVANT la montre : placée par l'angle de sol sous l'horizon, donc au premier plan quel que soit l'écran
  if(!nearGeo)return;
  const {s,he}=sceneryCalc(),asp=cam.aspect,tn=Math.tan(15*Math.PI/180),pos=nearGeo.attributes.position.array,hh=Math.max(he,.35);
  let k=0;
  for(let j=0;j<=NNZ;j++){
    const d=j/NNZ,zd=Math.min(20,22-(hh/Math.tan(lerp(NEAR_DEP0,NEAR_DEP1,d)*Math.PI/180))/s),z=Math.max(zd,lerp(1,3.5,d)),half=(22-z)*tn*asp*1.2;   // jamais derrière le plan de la montre : la nappe passe toujours devant elle
    for(let i=0;i<=NNX;i++){const u=-1+2*i/NNX;pos[k++]=u*half;pos[k++]=0;pos[k++]=z}
  }
  nearGeo.attributes.position.needsUpdate=true;nearGeo.computeBoundingSphere();
  const A=lerp(1.05,3.1,Math.pow(clamp((asp-.45)/1.15),.8));nearMat.uniforms.uA.value=A;nearMat.uniforms.uHm.value=A*1.1;
}
function buildScenery(){
  scenery=new THREE.Group();scene3.add(scenery);sceneryNear=new THREE.Group();scene3.add(sceneryNear);
  // sol, rochers et ombres 3D retirés (15/11/2026) : le premier écran et « S'équiper » reposent sur la photo minérale (#hphoto). Matériau factice conservé : update() règle son opacité.
  gndMat=rockMat=shadowMat=new THREE.MeshBasicMaterial({transparent:true,opacity:0});
  // éclairage du décor : rasant, cyan à gauche, cuivre à droite
  const c1=new THREE.PointLight(0x6FC6FF,.8,0);c1.position.set(-16,6,10);scenery.add(c1);
  const c2=new THREE.PointLight(0xE26D3B,.8,0);c2.position.set(16,4,10);scenery.add(c2);
  // massif : nappe en fil de fer lumineux
  mtnGeo=new THREE.BufferGeometry();
  const n=(MNX+1)*(MNZ+1),uv=new Float32Array(n*2),idx=[];let k=0;
  for(let j=0;j<=MNZ;j++)for(let i=0;i<=MNX;i++){uv[k++]=-MU0+2*MU0*i/MNX;uv[k++]=j/MNZ}
  for(let j=0;j<MNZ;j++)for(let i=0;i<MNX;i++){const a=j*(MNX+1)+i,b=a+1,c=a+MNX+1,d=c+1;idx.push(a,c,b,b,c,d)}
  mtnGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));mtnGeo.setAttribute('uv',new THREE.BufferAttribute(uv,2));mtnGeo.setIndex(idx);
  mtnMat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,extensions:{derivatives:true},
    uniforms:{uT:{value:0},uFade:{value:1},uHmax:{value:10},uK:{value:1},uCA:{value:new THREE.Color(0x8CCFE6)},uCB:{value:new THREE.Color(0xE26D3B)}},
    vertexShader:'varying vec2 vUv;varying float vH;varying float vZ;void main(){vUv=uv;vH=position.y;vZ=-position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec2 vUv;varying float vH;varying float vZ;uniform float uT;uniform float uFade;uniform float uHmax;uniform float uK;uniform vec3 uCA;uniform vec3 uCB;'+
      'float ln(float v){float w=fwidth(v);return 1.0-min(abs(fract(v-0.5)-0.5)/max(w,0.0001),1.0);}'+
      'void main(){float gu=ln(vUv.x/0.06);float gz=ln(vZ);float cont=ln(vH/1.1);float u01=clamp((vUv.x+1.35)/2.7,0.0,1.0);'+
      'vec3 col=mix(uCA,uCB,smoothstep(0.58,0.86,u01));float hn=clamp(vH/(uHmax*0.5),0.0,1.0);float slope=smoothstep(0.0,0.25,vH);'+
      'float a=(max(gu,gz)*1.0+cont*0.7)*slope+hn*0.11*smoothstep(0.0,0.2,hn);a*=0.8+0.2*sin(vZ*0.55-uT*1.3);a*=smoothstep(3.0,9.0,vZ)*(1.0-smoothstep(62.0,71.0,vZ));a*=1.0-smoothstep(1.15,1.35,abs(vUv.x));'+
      'col*=0.6+0.8*hn;gl_FragColor=vec4(col,a*uFade*0.62*uK);}'
  });
  const mtn=new THREE.Mesh(mtnGeo,mtnMat);mtn.frustumCulled=false;mtn.renderOrder=2;mtn.visible=false;mtnMesh=mtn;   // massif filaire retiré de la scène (17/11/2026) : le fond de gorge (#hphoto) suffit, plus de courbes par-dessus
  // nappe de vagues du premier plan : elle revient devant la montre, en lignes teal qui virent au cuivre sur la droite
  nearGeo=new THREE.BufferGeometry();
  {const n=(NNX+1)*(NNZ+1),ud=new Float32Array(n*2),idx=[];let k=0;
   for(let j=0;j<=NNZ;j++)for(let i=0;i<=NNX;i++){ud[k++]=-1+2*i/NNX;ud[k++]=j/NNZ}
   for(let j=0;j<NNZ;j++)for(let i=0;i<NNX;i++){const a=j*(NNX+1)+i,b=a+1,c=a+NNX+1,d=c+1;idx.push(a,c,b,b,c,d)}
   nearGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));nearGeo.setAttribute('aUD',new THREE.BufferAttribute(ud,2));nearGeo.setIndex(idx);}
  nearMat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,extensions:{derivatives:true},
    uniforms:{uT:{value:0},uA:{value:.6},uHm:{value:.7},uFade:{value:1},uK:{value:1},uCa:{value:new THREE.Color(0x4FE3C1)},uCb:{value:new THREE.Color(0xE26D3B)},uDial:{value:new THREE.Vector3(0,0,1)}},
    vertexShader:'attribute vec2 aUD;uniform float uT;uniform float uA;varying vec2 vUD;varying float vH;varying vec2 vS;'+
      'void main(){float u=aUD.x,d=aUD.y;'+
      'float w=0.55*sin(u*3.1+d*5.0+uT*0.7)+0.35*sin(u*5.3-d*3.0-uT*0.5)+0.2*sin(u*9.0+d*8.0+uT*1.2);w+=0.55*exp(-pow((d-0.52-0.16*sin(u*2.0-uT*0.35))*4.2,2.0))*(0.7+0.3*cos(u*2.6+uT*0.3));'+
      'float env=smoothstep(1.25,0.7,abs(u))*pow(sin(3.14159*clamp(d,0.0,1.0)),0.8);'+
      'float h=max(0.0,w+0.2)*uA*env;vH=h;vUD=vec2(u*0.5+0.5,d);'+
      'vec4 c=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.0,h,0.0),1.0);vS=c.xy/c.w;gl_Position=c;}',
    fragmentShader:'varying vec2 vUD;varying float vH;varying vec2 vS;uniform vec3 uCa;uniform vec3 uCb;uniform float uK;uniform float uHm;uniform float uFade;'+
      'uniform vec3 uDial;float ln(float v){float w=fwidth(v);return 1.0-min(abs(fract(v-0.5)-0.5)/max(w*1.7,0.0001),1.0);}'+
      'void main(){float lu=ln(vUD.x*34.0),ld=ln(vUD.y*26.0);float hn=clamp(vH/uHm,0.0,1.0);'+
      'float a=max(lu,ld)*(0.42+0.78*smoothstep(0.0,0.5,hn))+hn*0.16;'+
      'a*=smoothstep(0.0,0.12,vUD.y)*(1.0-smoothstep(0.86,1.0,vUD.y));a*=1.0-smoothstep(0.8,1.0,abs(vUD.x*2.0-1.0));'+
      'a*=smoothstep(-0.97,-0.68,vS.y);vec2 dq=(vS-uDial.xy)*vec2(uDial.z>0.0?1.0:1.0,1.0);a*=1.0-0.78*(1.0-smoothstep(0.82,1.08,length(vec2(dq.x*uDial.z,dq.y))));'+   // pas de lignes sur le pied de page
      'vec3 col=mix(uCa,uCb,smoothstep(0.55,0.95,vUD.x))*(0.65+0.7*hn);gl_FragColor=vec4(col,a*uFade*0.95*uK);}'
  });
  nearMesh=new THREE.Mesh(nearGeo,nearMat);nearMesh.frustumCulled=false;nearMesh.renderOrder=3;nearMesh.visible=false;   // nappe filaire du premier plan retirée (17/11/2026), voir mtn
}
function sizeThree(){
  gpuZz.fill(false);gpuOff.fill(0);   // nouvelle taille d'écran : tout est redimensionné, les scènes cachées se rendormiront
  sizeAurora();buildTopoBg();sizeWarp();PARC.resize();SHOE.resize();CAMP.resize();
  if(!THREE_OK){ return }
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);cam.aspect=w/h;
  vis=3.9*h/LAY.Rs;
  cam.position.set(0,0,vis/(2*Math.tan(THREE.MathUtils.degToRad(15))));cam.rotation.x=PITCH;
  cam.updateProjectionMatrix();buildMountains();buildNear();
  {const D0=cam.position.z,sc0=sceneryCalc().s;scene3.fog.near=D0+30*sc0;scene3.fog.far=D0+225*sc0}   // le sol se fond dans la nuit vers l'horizon
}
let nRot=0,nVel=0,lastTool=-1;const CAP_FROM=.79;   // 315° NO : direction du trait et du chemin (04 → 05)
/* ---------- Préchargement : l'aiguille HTML (#preload) rejoint l'aiguille 3D ----------
   Avant le démarrage, l'aiguille HTML tourne seule au centre de l'écran. Quand la montre 3D apparaît, elle glisse du centre
   de l'écran au centre du cadran (PRE_TRAVEL s) en prenant peu à peu la matrice écran exacte de l'aiguille 3D (position,
   taille, rotation, perspective), qui reste masquée pendant le trajet. À l'arrivée, l'aiguille 3D réapparaît dessous et
   l'aiguille HTML s'efface : le relais est invisible.
   Écran de la corde ouvert au démarrage : il recouvre la montre pendant le chargement, l'aiguille HTML n'apparaît pas. */
const preEl=document.querySelector('#preload .pre-needle'),preBox=document.getElementById('preload'),_preV=new THREE.Vector3();
const PRE_TRAVEL=reduce?0:.9,PRE_S0=.46;   // durée du trajet ; échelle de l'aiguille HTML au centre (CSS .pre-needle)
let preT0=-1;
function preAngle(){   // angle écran (sens horaire, CSS) de l'aiguille HTML -> rotation de l'aiguille 3D (sens anti-horaire)
  const m=/matrix\(([^)]+)\)/.exec(getComputedStyle(preEl).transform||'');if(!m)return 0;
  const v=m[1].split(',').map(Number);return -Math.atan2(v[1],v[0]);
}
const preTraveling=()=>preT0>=0&&tNow-preT0<PRE_TRAVEL;   // aiguille HTML en route vers le cadran : l'aiguille 3D attend
function preEnd(){if(!preEl||preT0===-2)return;preEl.classList.remove('sync');preBox.classList.add('fade','done');preT0=-2}
function preSync(){
  if(!preEl||preT0===-2)return;
  if(preT0===-1){
    preT0=tNow;preEl.classList.add('sync');preBox.classList.add('go');
  }
  const t=tNow-preT0;
  if(t>PRE_TRAVEL+.05)preBox.classList.add('fade');   // arrivée : l'aiguille 3D est visible dessous, l'aiguille HTML s'efface
  if(t>PRE_TRAVEL+.6){preEl.classList.remove('sync');preBox.classList.add('done');preT0=-2;return}
  needle.updateWorldMatrix(true,false);cam.updateMatrixWorld();
  const r=cv.getBoundingClientRect(),P=(x,y)=>{_preV.set(x,y,0);needle.localToWorld(_preV);_preV.project(cam);return[r.left+(_preV.x*.5+.5)*r.width,r.top+(.5-_preV.y*.5)*r.height]};
  const O=P(0,0),X=P(.01,0),Y=P(0,-.01);   // 1 unité du dessin SVG = 0,01 de l'espace de l'aiguille ; le dessin a son pivot en (12 px, 50 px)
  const k=PRE_TRAVEL?clamp(t/PRE_TRAVEL):1,e=k*k*(3-2*k);
  const f=lerp(PRE_S0/Math.max(1e-3,Math.hypot(X[0]-O[0],X[1]-O[1])),1,e);   // taille : celle du centre de l'écran -> celle du cadran
  const oy0=innerWidth<900?Math.max(innerHeight*.57,490):innerHeight/2;   /* 02/12/2026 : sur mobile, l'aiguille d'attente est posée sous le texte du hero (CSS .pre-needle, même calcul), là où arrive le cadran ; au centre de l'écran, elle recouvrait les boutons d'action */
  const ox=lerp(innerWidth/2,O[0],e),oy=lerp(oy0,O[1],e);   // pivot : point de départ -> centre du cadran
  preEl.style.transform=`matrix(${(X[0]-O[0])*f},${(X[1]-O[1])*f},${(Y[0]-O[0])*f},${(Y[1]-O[1])*f},${ox-12},${oy-50})`;
}
let lastSpx=-1e9;const DIAL={r:0,cx:0,cy:0};   // rayon et centre du cadran à l'écran (px CSS), pour caler la carte sur les lignes du verre
const tiltS={x:0,y:0,vx:0,vy:0},scrS={x:0,v:0,p:0},_emA=new THREE.Vector3(),_emB=new THREE.Vector3();let emNow=1;   /* emNow : échelle de naissance du compas (05 → 01), lue par drawCapStar */let lastBlinkOn=false;const MAP_LINE=new THREE.Color(0xE26D3B);
function updateCompass(p,dt){
  if(!THREE_OK)return;
  if(preT0===-1&&preEl)nRot=preAngle();   // l'aiguille 3D repart de l'angle où se trouvait l'aiguille HTML
  const tools=ATELIER_TOOLS&&p>=CS&&p<.25;   // balayage de l'aiguille vers les outils : seulement avec « Mes instruments »
  let target=0;
  if(tools){
    const idx=clamp(Math.floor((p-CS)/CST),0,TOOLS.length-1);target=-TOOLS[idx].a*Math.PI/180;
    if(idx!==lastTool){lastTool=idx;tick();haptic(8)}
  }else{
    lastTool=-1;
    if(p>.95&&p<.992&&!reduce&&!staticMode)target=CAP_FROM*(1-ease(sm(.974,.989,p)));   /* fermer la boucle (27/11/2026) : l'aiguille part de la direction du chemin de 04 → 05 (nord-ouest) et reprend sa position de départ, 000° N ; le pointeur ne la reprend qu'une fois le cap retrouvé */
    else if(p<.24||p>.95){
      if(orient.on&&orient.heading!=null)target=orient.heading*Math.PI/180;
      else if(tNow-ptr.t<4&&!paused)target=-Math.atan2(ptr.x-(DIAL.r>5?DIAL.cx:LAY.cx),-(ptr.y-(DIAL.r>5?DIAL.cy:LAY.cy)));
    }
  }
  {const sp=LAY.sx>0&&!staticMode,cap=reduce||staticMode||p>=.5?0:ease(sp?sm(.035,.095,p):sm(.02,.07,p))*(1-ease(sm(.18,.205,p)));   /* 01 → 02 (30/11/2026) : l'aiguille quitte la souris et pivote vers l'est, côté où arrive L'atelier ; elle revient au nord avant la plongée (la trace de la carte part sous son pivot) */
   if(cap>0)target=lerp(target,-Math.PI/2,cap)}
  /* L'atelier (02/12/2026, « synchroniser les interactions de la montre ») : l'aiguille se tourne vers l'offre survolée ou au focus (centre de la carte vu du centre
     du cadran), l'azimut du cadran suit ; elle revient à l'est en quittant la carte. Pas pendant la sortie de L'atelier ni sous mouvement réduit (aiguille fixe à l'est). */
  if(svcAimEl&&!reduce&&!staticMode&&p>.08&&p<.17&&DIAL.r>5&&(+head2.style.opacity||0)>.5){const r=svcAimEl.getBoundingClientRect();target=-Math.atan2(r.left+r.width/2-DIAL.cx,-(r.top+r.height/2-DIAL.cy))}
  if(aimKey&&HOT[aimKey])target=-HOT[aimKey].b*Math.PI/180;
  else if(toolAim>=0&&TOOLS[toolAim])target=-TOOLS[toolAim].a*Math.PI/180;
  if(!loaded){   // vitesse : part de celle de l'aiguille HTML (2π/1,7 s) puis monte en douceur vers celle du chargement (pas de coup d'accélérateur au relais)
    const k=preT0===-2?1:preT0<0?0:clamp((tNow-preT0)/.9,0,1),e=k*k*(3-2*k);
    nRot+=dt*(3.7+(11+Math.sin(tNow*3)*4-3.7)*e)}
  else{
    /* bain d'huile (02/12/2026) : plus d'inertie et un amortissement visqueux (était k 110 / c 9, vif et rebondissant) ; la traînée ∝ v² calme les grands élans */
    {const o={a:nRot,w:nVel};const d=target-nRot;o.a=nRot;oilStep(o,nRot+d,dt,46,8.4,.9);nRot=o.a;nVel=o.w}
  }
  needle.rotation.z=nRot+(loaded&&!paused&&!reduce?Math.sin(tNow*1.3)*.008:0);   // dérive lente dans l'huile (était un tremblement de .018 à 2,1 rad/s)
  if(needle.userData.sh){const r=-needle.rotation.z,ox=.026,oy=-.04;needle.userData.sh.position.x=ox*Math.cos(r)-oy*Math.sin(r);needle.userData.sh.position.y=ox*Math.sin(r)+oy*Math.cos(r)}   // l'ombre garde la direction de la lumière quand l'aiguille tourne
  drawReadout(((-nRot*180/Math.PI)%360+360)%360);   // lecture sans le léger tremblement de l'aiguille (sinon les chiffres clignotent)
  {const st=p>.989?0:p>.5?4:p<.07?0:(p>CSP+.03&&+head2.style.opacity<.05)?2:1;if(st!==dialStep&&dialTex){dialStep=st;makeDial();dialTex.needsUpdate=true}}   // la montre n'est visible qu'à la trace, à « S'équiper » et au bivouac ; dès que le paragraphe « S'équiper » a disparu, le cadran annonce « 03 L'ASCENSION » avant la plongée (18/11/2026)
  /* 05 → 01 « l'étoile du cap » (02/12/2026) : le compas ne ressort plus du verre (zoom arrière 4,6 → 1, centré, qui sautait à droite au rebouclage) ;
     il naît de l'étoile vue du bivouac, à sa place exacte du premier écran (à droite sur la roche en grand écran), et grandit autour de son pivot (emS) */
  const emS=p<.5?1:lerp(.04,1,1-Math.pow(1-sm(.962,.992,p),3));emNow=emS;
  const zi=sm(.2,.30,p),ant=reduce||staticMode||p>=.5?0:.07*Math.sin(Math.PI*clamp((p-.172)/.04)),scl=p<.5?lerp(1,4.6,zi)*(1-ant):(reduce||staticMode?1:emS);   /* 02 → 03 cinématique (01/12/2026) : anticipation, le compas recule de 7 % (p .172 → .212) comme on prend son élan, puis plonge */
  const hk=LAY.sx?(staticMode?1:(p<.5?1-sm(.075,.12,p):1)):0;   // fin de boucle : même pose que le premier écran (à droite, réduite de 14 %, de trois quarts), sinon le rebouclage à p = 0 la déplaçait d'un coup
  const hs=1-.14*hk;   // premier écran large : montre réduite de 14 % (hiérarchie titre > texte > action > montre), taille normale dès « S'équiper »
  const sc=sceneryCalc();stand.scale.setScalar(scl*hs);stand.position.y=sc.yD-FOOT*scl*hs+(staticMode||reduce||p>=.5?0:.55*scl*hs*Math.sin(Math.PI*clamp(LAY.sx>0?(p-.05)/.075:(p-.045)/.05)));   /* Le Cap → L'Atelier : léger arc pendant la traversée, posé à l'arrivée */const hk2=LAY.sx&&!staticMode&&p<.5?sm(.09,.125,p)*(1-sm(.17,.21,p)):0;hkMove=hk2;{let xr=hk*1.07-hk2;if(LAY.sx&&!staticMode&&p<.5){const t=clamp((p-.04)/.085),b=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;   /* 01 → 02 cinématique (01/12/2026) : le compas part tôt (p .04), accélère doucement, traverse, dépasse un peu sa place et s'y stabilise (.125) ; il revient au centre avant le zoom comme avant */
      const u=clamp((p-.16)/.05),rc=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;   /* 02 → 03 cinématique (01/12/2026) : retour au centre p .16 → .21, départ doux, arrivée posée */
      xr=lerp(1.07,-1.12,b+(reduce?0:.07*Math.sin(Math.PI*clamp((t-.6)/.4))))*(1-rc)}stand.position.x=xr*LAY.sx/(LAY.W||1)*vis*cam.aspect;
      {const tx=stand.position.x;if(reduce||staticMode||!loaded||!(dt>0)||Math.abs(p-scrS.p)>.05){scrS.x=tx;scrS.v=0}else{const h=Math.min(dt,.05);scrS.v+=((tx-scrS.x)*60-scrS.v*12)*h;scrS.x+=scrS.v*h}scrS.p=p;stand.position.x=scrS.x}}   /* inertie au défilement (01/12/2026) : la position suit sa cible par un ressort (≈ .6 s pour se poser) ; saut de défilement (lien direct, menu) : recalé net */   // « S'équiper » (grand écran) : la montre passe de l'autre côté (à gauche), le texte est à droite ; elle revient au centre avant le zoom
     // accueil large : la montre est à droite et le texte à gauche dès l'arrivée ; elle passe à gauche pour « S'équiper », puis revient au centre avant le zoom
    // le centre du cadran reste fixe pendant le zoom
  scenery.position.y=sceneryNear.position.y=sc.yD-FOOT;scenery.scale.setScalar(sc.s);
  // l'accueil se fond dans la carte : le sol et les rochers s'effacent d'abord, le massif se couche pour devenir le quadrillage de la carte (et prend sa teinte cuivre), l'aurore s'éteint en virant au cuivre
  const fG=p<.5?1-sm(.10,.24,p):sm(.96,1,p),fM=p<.5?1-sm(.20,.30,p):sm(.96,1,p),kf=p<.5?sm(.10,.28,p):0;
  const phK=staticMode?0:(p<.5?1-sm(.18,.27,p):sm(.958,.985,p)),gm=1-phK;
  /* Le Cap → L'Atelier (30/11/2026) : atK = présence de l'établi (table, carte topographique, lampe). La photo du rocher bascule et s'efface pendant qu'il apparaît ;
     le compas quitte la roche, décrit un léger arc et se pose à plat sur la carte ; tout s'efface avant la plongée (p .19 → .235). Rien en vue statique. */
  const atIn=staticMode||p>=.5?0:(LAY.sx>0?sm(.05,.105,p):sm(.035,.095,p)),atK=atIn*(1-sm(.19,.235,p)),atL=staticMode||p>=.5?0:Math.sin(Math.PI*clamp(LAY.sx>0?(p-.05)/.075:(p-.045)/.05));   // atL : levée du compas pendant sa traversée (0 posé → 1 au plus haut)   // photo minérale : visible sur le premier écran ET « S'équiper » (arrêt du menu à p = .155), elle s'efface juste avant la plongée vers la carte ; tant qu'elle est visible, les crêtes filaires restent retenues
  const calm=p<.5?lerp(theme==='light'?.28:.18,1,sm(.05,.13,p)):(theme==='light'?1:.18),fC=fM*calm*(1-.6*phK);   // premier écran (jour et nuit) : lignes du relief retenues (≈ 15-25 % d'opacité) pour laisser la montre et le texte au premier plan ; intensité pleine dès « S'équiper »   // premier écran : crêtes atténuées, la montre est en vedette ; intensité pleine dès « S'équiper »
  mtnMesh.scale.y=lerp(1,.03,kf);
  if(nearMesh){nearMesh.scale.y=lerp(1,.03,kf);nearMat.uniforms.uFade.value=fC;nearMat.uniforms.uT.value=paused?0:tNow*.4;/* ondulation de la nappe : 2,5 fois plus lente */nearMesh.visible=QC.tier<2&&fM>.01;{const W=LAY.W||1,H=LAY.H||1,r=DIAL.r>5?DIAL.r:LAY.Rs*1.15;nearMat.uniforms.uDial.value.set(((DIAL.r>5?DIAL.cx:LAY.cx)/W)*2-1,1-((DIAL.r>5?DIAL.cy:LAY.cy)/H)*2,(W/H)/((r/H)*2)*(1/ (W/H)))}}   // la nappe du premier plan se couche elle aussi en quadrillage de cartemtnMat.uniforms.uCA.value.setHex(0x8CCFE6).lerp(MAP_LINE,Math.min(1,kf*1.25));
  auroraK=(p<.5?1-.97*sm(.14,.30,p):1)*(theme==='light'?0:1);auroraW=p<.5?sm(.12,.26,p):0;
  if(sceneLt!==(theme==='light')){   // mode jour : lignes du relief sombres en mélange normal (le mélange additif les rend invisibles sur fond clair)
    sceneLt=theme==='light';const L=sceneLt;mtnMat.blending=nearMat.blending=L?THREE.NormalBlending:THREE.AdditiveBlending;
    mtnMat.uniforms.uCA.value.set(L?0x27465C:0x8CCFE6);mtnMat.uniforms.uCB.value.set(L?0x8A3A18:0xE26D3B);mtnMat.uniforms.uK.value=nearMat.uniforms.uK.value=L?.95:1;   // jour : filaire foncé (ardoise à gauche, cuivre brûlé à droite) pour bien se détacher du ciel clair
    nearMat.uniforms.uCa.value.set(L?0x27465C:0x4FE3C1);nearMat.uniforms.uCb.value.set(L?0x8A3A18:0xE26D3B);mtnMat.needsUpdate=nearMat.needsUpdate=true;
    scene3.fog.color.setHex(L?0xD8E0E4:0x050811)}
  {const sk=theme==='light'?+fG.toFixed(2):0;if(sk!==skyK){skyK=sk;document.documentElement.style.setProperty('--sky',String(sk))}}   // ciel du mode jour (dégradé CSS), fondu avec le sol
  {const lk=+fG.toFixed(2);if(lk!==lensK){lensK=lk;if(lensEl)lensEl.style.opacity=String(lk)}}   // voile de profondeur (flou du premier plan + vignettage) : suit le sol, s'efface pendant la plongée vers la carte
  {const pk=+(phK*(1-atIn)).toFixed(2);if(pk!==hphotoK){hphotoK=pk;if(hphotoEl)hphotoEl.style.opacity=String(pk);root.style.setProperty('--phk',String(pk))}}   // --phk : fond de secours derrière la scène (body::before), même opacité que la photo
  if(hphotoEl){const r=+hk2.toFixed(2);if(r!==hphotoR){hphotoR=r;hphotoEl.style.setProperty('--ph-r',String(r));hphotoEl.style.setProperty('--ph-l',String(+(1-r).toFixed(2)))}}   // voile de lisibilité : à gauche pour l'accroche, à droite pour « S'équiper » (grand écran)
  mtnMat.uniforms.uT.value=tNow;mtnMat.uniforms.uFade.value=fC;gndMat.opacity=rockMat.opacity=fG*gm;shadowMat.opacity=.85*fG*gm;scenery.visible=sceneryNear.visible=Math.max(fG,fM)>.01;
  const sw=paused?0:1;
  // ressort amorti : le boîtier a du poids, il suit le curseur avec un léger retard et un petit rebond
  aimK+=((aimKey&&!reduce?1:0)-aimK)*Math.min(1,dt*6);
  eqAnim(dt);   // pivot doux vers l'utilisateur pendant la visée d'une zone du cadran
  /* Le compas a du poids (01/12/2026, brief « la physique des objets ») : il ne suit pas la souris, il s'incline vers elle avec inertie (ressort lent,
     amortissement .65 : une légère surcourse, puis il se pose) ; curseur immobile depuis .8 s : il revient doucement au repos (≈ 1,5 s). L'aiguille garde son ressort à elle. */
  {const idle=tNow-ptr.t,rest=ptr.t<0?0:Math.exp(-Math.max(0,idle-.8)/1.4),k=16,c=5.2,mxv=reduce?0:mx*rest,myv=reduce?0:my*rest;tiltS.vx+=((mxv-tiltS.x)*k-tiltS.vx*c)*dt;tiltS.vy+=((myv-tiltS.y)*k-tiltS.vy*c)*dt;tiltS.x+=tiltS.vx*dt;tiltS.y+=tiltS.vy*dt}
  if(sapMat){sapMat.uniforms.uP.value.set(tiltS.x,tiltS.y);sapMat.uniforms.uK.value=.55;   /* 01/12/2026 : même intensité de nuit que de jour (à 1, le reflet arc-en-ciel délavait l'aiguille sur le verre noir) */sapMat.uniforms.uF.value=p<.5?1-sm(.19,.24,p):sm(.97,1,p);
    if(domeMat){const f=sapMat.uniforms.uF.value;domeMat.opacity=(theme==='light'?.16:.3)*f;domeMesh.visible=f>.01}}   // verre bombé : reflets d'environnement, effacés avec le saphir avant la plongée   // verre saphir : suit la souris ; atténué de jour (cadran clair) ; s'efface avant la plongée dans le verre
  /* Orbite : la caméra semble tourner autour de la montre (souris, défilement, balancement lent) ; face au visiteur pendant le zoom */
  const pc=p>.5?0:p,face=p<.5?1-sm(.22,.30,p):sm(.95,1,p);   // fin de boucle = début (mêmes angles)
  /* Compas posé sur la roche de la photo (EVOL Compas, 23/11/2026, d'après l'image de référence) : tant que la photo est là (gnd), le compas
     est couché en arrière contre la pente (COMPASS_TILT), ne se balance plus (un objet posé ne flotte pas) et suit à peine la souris ;
     une ombre portée douce, plus dense au point de contact, le colle au décor. Tout revient à la pose de face avant la plongée (face → 0). */
  const gnd=phK*(1-atIn)*face,idle=1-gnd,mk=1-.75*gnd,shK=gnd*(1-clamp(hkMove*4))*Math.pow(emS,4);   // fin de boucle : l'ombre ne vient qu'au moment où le compas se pose   // shK : les ombres s'effacent dès que le compas quitte le rocher vers la gauche
  group.rotation.set(-COMPASS_TILT*gnd-.42*atK*face,COMPASS_YAW*gnd-.08*atK*face,COMPASS_ROLL*gnd+.05*atK*face);   // sur la carte : couché sur la table photographiée presque à la verticale (≈ 24°), léger biais   // revue du 23/11/2026 : 7° de biais et 3° de roulis, un objet posé n'est jamais parfaitement de face
  if(dialMesh)dialMesh.material.color.setScalar(theme==='light'?1-.09*gnd:1);   // cadran ivoire un peu moins lumineux sur la roche (MeshBasic : non éclairé)
  stand.rotation.x=(-.1*idle+Math.sin(tNow*.8)*.03*sw*idle)*face+tiltS.y*.2*face*mk+eqRot.x;
  stand.rotation.y=(Math.sin(tNow*.55)*.1*sw*idle*(1-sm(.05,.2,pc)*.7)+tiltS.x*.32*mk+Math.sin(pc*11)*.14*idle-.42*hk*(1-.35*aimK)+.42*hk2)*face+eqRot.y;   // eqRot : pivot vers le poussoir actif de « S'équiper » ; -.42 rad : vue de trois quarts, cadran tourné vers le texte
  stand.rotation.z=reduce||staticMode?0:(-tiltS.x*.1*mk+clamp(scrS.v*.05,-.12,.12))*face;   // roulis : penche du côté du curseur ; en se déplaçant au défilement, le haut traîne un peu derrière (poids)
  if(stand.userData.z0===undefined)stand.userData.z0=stand.position.z;stand.position.z=stand.userData.z0;   // x et y sont recalculés à chaque image, pas z : sans ça la correction ci-dessous s'accumulerait
  if(emS<.999){   /* l'étoile devient le compas : il grandit autour du pivot de l'aiguille, qui reste sur l'étoile (= centre du cadran au premier écran) */
    const s0=stand.scale.x,y0=stand.position.y;stand.scale.setScalar(hs);stand.position.y=sc.yD-FOOT*hs;stand.updateMatrixWorld(true);needle.getWorldPosition(_emA);   // pose finale (échelle 1, posé sur la roche)
    stand.scale.setScalar(s0);stand.position.y=y0;stand.updateMatrixWorld(true);needle.getWorldPosition(_emB);stand.position.add(_emA.sub(_emB))}
  {const xs=LAY.sx?LAY.sx/(LAY.W||1)*vis*cam.aspect:0;   // grand écran : les cailloux restent posés au sol, mais ceux qui gêneraient le passage de la montre sont déplacés hors de son couloir (de x = 0 à x = xs)
   nearRocks.forEach((m,k)=>{const b=m.userData.b,a=xs&&m.userData.alt?m.userData.alt(xs):b;m.position.x=a[0];m.position.z=a[1]})}
  shadeDraw(shK);   // ombre du compas sur la roche de la photo (calque 2D en « produit », voir shadeDraw)
  // métamorphose : les aiguilles s'effacent, les données du cadran se dilatent en relief topographique
  const nf=p<.5?1-sm(.29,.33,p):sm(.958,.982,p),tf=p<.5?sm(.19,.26,p):1-sm(.965,.995,p);   // fin de boucle : l'aiguille est nette avant de pivoter vers le nord (.974) ; la carte du parcours s'efface du verre pendant que le compas se pose
  const tw=transW(p),bk=needleBlink(tNow),no=nf*(1-tw*(1-bk));   // pendant la transition, l'aiguille reste visible et clignote : c'est elle qui fait le halo
  NDL.w=nf;   // la carte ne recopie l'aiguille du cadran que tant qu'elle est visible
  needle.traverse(m=>{if(m.material)m.material.opacity=no*(m.userData.k||1)});needle.visible=no>.01&&!preTraveling();needle.scale.setScalar(1+.4*(1-nf)+tw*.18*bk);   // elle grandit autour de son pivot, posé sur le départ de la trace : en grandissant, elle recouvre un peu plus la trace
  {const on=tw>.2&&bk>.5;if(on&&!lastBlinkOn&&!paused&&!reduce)tickSoft();lastBlinkOn=on}
  roMesh.material.opacity=p<.5?1-sm(.17,.22,p):sm(.96,1,p);
  if(tf>.01)topoEnsure();
  topoMesh.material.opacity=tf;topoMesh.visible=tf>.01;
  const zz=lerp(1,.55,tf);topoTex.repeat.set(zz,zz);topoTex.offset.set((1-zz)/2,(1-zz)/2);
  // franchissement du verre : clic, souffle, vibration
  const into=p>.21&&p<.5;if(lastInto!==null&&into&&!lastInto){tick();swoosh();haptic([10,40,16])}lastInto=into;
  {stand.updateMatrixWorld(true);const e=new THREE.Vector3(1.98,0,.053),c0=new THREE.Vector3(0,0,.053);group.localToWorld(e);group.localToWorld(c0);e.project(cam);c0.project(cam);
   DIAL.r=Math.abs(e.x-c0.x)*LAY.W/2;DIAL.cx=(c0.x*.5+.5)*LAY.W;DIAL.cy=(.5-c0.y*.5)*LAY.H;
   if(LAY.sx&&Math.abs(DIAL.cx-lastSpx)>1){lastSpx=DIAL.cx;const sp=$('#spot');sp.style.setProperty('--spx',DIAL.cx.toFixed(0)+'px')}
   e.set(0,.5*NDL_DIAL,0);c0.set(0,0,0);needle.updateWorldMatrix(true,false);needle.localToWorld(e);needle.localToWorld(c0);e.project(cam);c0.project(cam);
   NDL.tip[0]=(e.x*.5+.5)*LAY.W;NDL.tip[1]=(.5-e.y*.5)*LAY.H;NDL.piv[0]=(c0.x*.5+.5)*LAY.W;NDL.piv[1]=(.5-c0.y*.5)*LAY.H;NDL.ok=true}
  if(!atOn&&atelierEl&&!staticMode&&!reduce&&p>.01){atOn=true;atelierEl.classList.add('on')}   /* la photo de l'établi ne se télécharge qu'au premier défilement (hors budget du premier écran) */
  {const k=+atK.toFixed(3),l=+(atL*atK).toFixed(3),key=k+'|'+l+'|'+Math.round(DIAL.cx)+'|'+Math.round(DIAL.cy)+'|'+Math.round(DIAL.r);   // établi : présence, levée, position du compas (ombre portée)
   if(key!==atKey){atKey=key;if(atelierEl){const st=atelierEl.style;st.setProperty('--atk',String(k));st.setProperty('--atl',String(l));st.setProperty('--dx',Math.round(DIAL.cx)+'px');st.setProperty('--dy',Math.round(DIAL.cy)+'px');st.setProperty('--dr',Math.max(40,Math.round(DIAL.r))+'px')}if(hphotoEl)hphotoEl.style.setProperty('--atk-photo',(atK*38).toFixed(1));   /* la photo bascule en arrière en s'effaçant : le relief se couche et devient la carte */}}
  renderer.render(scene3,cam);
  preSync();
  placeHot(p);
}

/* ---------- Carte ---------- */
const ringsG=$('#rings'),trace=$('#trace'),halo=$('#halo'),you=$('#you'),pathBase=$('#pathBase'),mapSvg=$('#mapSvg');
const ringsLitG=$('#ringsLit'),pool=$('#pool'),maskC=$('#maskC'),beamG=$('#beamGlow'),beamC=$('#beamCore');
const LIT=!(('ontouchstart' in window||navigator.maxTouchPoints>0)&&(navigator.hardwareConcurrency||4)<6);
const mk4=[0,1,2,3].map(i=>$('#mk'+i));
function catmull(P){
  let d=`M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for(let i=0;i<P.length-1;i++){
    const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
    d+=` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)},${c2[0].toFixed(1)} ${c2[1].toFixed(1)},${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}
/* Courbes de niveau : lignes d'isovaleur d'un relief (somme de collines), calculées par
   marching squares. Deux courbes ne peuvent donc jamais se croiser ni se chevaucher. */
function drawContours(W,H,portrait){
  ringsG.innerHTML='';ringsLitG.innerHTML='';
  const sc=Math.min(W,H)/(portrait?620:800)*1.1;
  const cell=Math.max(8,Math.round(Math.min(W,H)/50));
  const MX=.6*W,MY=.6*H,X0=-MX,Y0=-MY;
  const nx=Math.ceil((W+2*MX)/cell)+1,ny=Math.ceil((H+2*MY)/cell)+1;
  const P=[[WPX[0][0],WPX[0][1],1,170],[WPX[1][0],WPX[1][1],.62,150],[WPX[2][0],WPX[2][1],.78,160],[.9*W,.14*H,.5,130],[.25*W,.16*H,.42,110],[.6*W,.9*H,.46,120],[-.3*W,.5*H,.5,150],[1.3*W,.4*H,.55,150],[.5*W,-.3*H,.45,140],[.5*W,1.3*H,.5,150],[1.25*W,1.25*H,.4,130],[-.25*W,-.25*H,.4,130]];
  const f=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=X0+i*cell,y=Y0+j*cell;let h=0;
    for(const [px,py,a,sg] of P){const dx=(x-px)/1.25,dy=y-py,s2=sg*sc;h+=a*Math.exp(-(dx*dx+dy*dy)/(2*s2*s2))}
    h+=.05*Math.sin(x/(70*sc)+1.3)*Math.sin(y/(60*sc)+.4);
    f[j*nx+i]=h;
  }
  const NS='http://www.w3.org/2000/svg';
  for(let li=0;li<14;li++){
    const L=.08+li*.07;let d='';
    const it=(v0,v1)=>(L-v0)/(v1-v0);
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const a=f[j*nx+i],b=f[j*nx+i+1],c=f[(j+1)*nx+i+1],dd=f[(j+1)*nx+i];
      const k=(a>L?8:0)|(b>L?4:0)|(c>L?2:0)|(dd>L?1:0);
      if(k===0||k===15)continue;
      const x0=X0+i*cell,y0=Y0+j*cell;
      const T=[x0+it(a,b)*cell,y0],R=[x0+cell,y0+it(b,c)*cell],B=[x0+it(dd,c)*cell,y0+cell],Lf=[x0,y0+it(a,dd)*cell];
      const segs={1:[[Lf,B]],2:[[B,R]],3:[[Lf,R]],4:[[T,R]],5:[[T,Lf],[B,R]],6:[[T,B]],7:[[T,Lf]],8:[[T,Lf]],9:[[T,B]],10:[[T,R],[Lf,B]],11:[[T,R]],12:[[Lf,R]],13:[[B,R]],14:[[Lf,B]]}[k];
      for(const [p,q] of segs)d+=`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
    }
    if(!d)continue;
    const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class','ring'+(li%5===4?' m':''));ringsG.appendChild(p);
    if(LIT){const p2=p.cloneNode();p2.setAttribute('class','ringlit'+(li%5===4?' m':''));ringsLitG.appendChild(p2)}
  }
}
let LEN=1,WPX=[],WPF=[0,.3,.7,1],mapKey='',MW=1,MH=1;
const world=$('#world');
/* La carte est dessinée aux dimensions réelles de l'écran : tous les points restent visibles,
   en portrait (zigzag vertical) comme en paysage (diagonale). */
function buildMap(){
  const W=S[1].clientWidth,H=S[1].clientHeight;if(!W||!H)return;
  const key=W+'x'+H;if(key===mapKey)return;mapKey=key;
  mapSvg.setAttribute('viewBox',`0 0 ${W} ${H}`);MW=W;MH=H;
  const portrait=W<900;
  const F=portrait?[[.22,.31],[.76,.43],[.26,.57],[.70,.70]]:[[.15,.70],[.43,.31],[.75,.65],[.90,.875]];
  WPX=F.map(([a,b])=>[a*W,b*H]);
  const d=catmull(WPX);[pathBase,halo,trace,beamG,beamC].forEach(p=>p.setAttribute('d',d));
    LEN=trace.getTotalLength();trace.style.strokeDasharray=halo.style.strokeDasharray=LEN;
  WPF=WPX.map(([x,y])=>{let best=0,bd=1e9;for(let L=0;L<=LEN;L+=3){const q=trace.getPointAtLength(L);const dd=(q.x-x)**2+(q.y-y)**2;if(dd<bd){bd=dd;best=L}}return best/LEN});
  drawContours(W,H,portrait);
}
const cards=[$('#c0'),$('#c1'),$('#c2')], marks=[mk4[0],mk4[1],mk4[2]];
function placeCards(){
  if(isMobile()){cards.forEach(c=>{c.style.left='';c.style.top='';c.classList.remove('off')});return}
  const sr=S[1].getBoundingClientRect();
  const off=[[34,-70],[-150,40],[-320,36]];
  cards.forEach((c,i)=>{
    const r=marks[i].getBoundingClientRect();
    const out=r.right<sr.left+20||r.left>sr.right-20||r.bottom<sr.top+80||r.top>sr.bottom-20;
    c.classList.toggle('off',out);
    const cw=c.offsetWidth||280,ch=c.offsetHeight||110;
    let l=r.left+r.width/2+off[i][0]-sr.left,t=r.top+r.height/2+off[i][1]-sr.top;
    l=clamp(l,12,sr.width-cw-12);t=clamp(t,150,sr.height-ch-60);
    c.style.left=l+'px';c.style.top=t+'px';
  });
}
/* Caméra immersive : la carte est plus grande que l'écran ; elle suit la boule « vous êtes ici »,
   zoome à chaque étape (vue carte, le temps de lire), dézoome entre deux (vol),
   se penche légèrement dans les virages, puis révèle toute la trace à la fin. */
let lastCur=-1;
function updateMap(p,forceD){
  const d=forceD!==undefined?forceD:clamp((p-.31)/.18);
  const tilt=forceD!==undefined?0:56*(1-sm(.29,.37,p));   // vue en perspective de chemin, qui se redresse en vue carte
  mapSvg.style.transform=`perspective(1100px) rotateX(${tilt.toFixed(1)}deg)`;S[1].style.setProperty('--fog',(tilt/56).toFixed(2));
  const off=LEN*(1-d);trace.style.strokeDashoffset=off;halo.style.strokeDashoffset=off;
  const q=trace.getPointAtLength(LEN*d),q1=trace.getPointAtLength(LEN*clamp(d+.015)),q0=trace.getPointAtLength(LEN*clamp(d-.015));
  const ang=Math.atan2(q1.y-q0.y,q1.x-q0.x);
  const prox=Math.min(Math.abs(d-WPF[0]),Math.abs(d-WPF[1]),Math.abs(d-WPF[2]));
  const mob=isMobile();
  let z=lerp(mob?2.1:1.6,mob?1.35:1.2,sm(.03,.15,prox));
  const ov=sm(.9,1,d);
  z=lerp(z,1,ov);
  const tx=lerp(q.x,MW/2,ov),ty=lerp(q.y,MH/2,ov);
  const rot=lerp(-.25*Math.sin(ang),0,ov);
  world.setAttribute('transform',`translate(${MW/2} ${MH*lerp(.47,.5,ov)}) rotate(${(rot*57.2958).toFixed(2)}) scale(${z.toFixed(3)}) translate(${(-tx).toFixed(1)} ${(-ty).toFixed(1)})`);
  mapSvg.style.setProperty('--z',z.toFixed(3));
  /* Balayage de lumière : la boule éclaire la trace derrière elle et fait surgir les courbes de niveau autour d'elle */
  const pos=LEN*d,Lh=Math.min(pos,LEN*.10*(1+(paused||reduce?0:.14*Math.sin(tNow*3)))),lit=1-ov;
  [beamG,beamC].forEach(b=>{b.style.strokeDasharray=`${Lh.toFixed(1)} ${LEN.toFixed(1)}`;b.style.strokeDashoffset=(-(pos-Lh)).toFixed(1);b.style.opacity=(lit*(b===beamG?.9:1)).toFixed(2)});
  const R=(200/z)*(1-.92*ov);
  maskC.setAttribute('cx',q.x.toFixed(1));maskC.setAttribute('cy',q.y.toFixed(1));maskC.setAttribute('r',R.toFixed(1));
  pool.setAttribute('cx',q.x.toFixed(1));pool.setAttribute('cy',q.y.toFixed(1));pool.setAttribute('r',(250/z*(1-ov)+1).toFixed(1));
  WPX.forEach((pt,i)=>mk4[i].setAttribute('transform',`translate(${pt[0].toFixed(1)} ${pt[1].toFixed(1)}) scale(${(1/z).toFixed(3)})`));
  you.setAttribute('transform',`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${(1/z).toFixed(3)})`);
  let cur=0;
  cards.forEach((c,i)=>{const on=d>=WPF[i]-.005;c.classList.toggle('revealed',on);if(on)cur=i});
  cards.forEach((c,i)=>c.classList.toggle('current',i===cur));
  if(cur!==lastCur){if(lastCur>=0&&cur>lastCur){haptic(18);tick()}lastCur=cur}
  placeCards();
  return d;
}

/* ---------- Paire de chaussures de trail 3D, eau en 3D, éclaboussures de particules ---------- */
function isoLines(x,W,H,peaks,levels,cell,alpha,rgb,lw){   // vraies courbes de niveau d'un champ d'altitude (marching squares) : elles ne se croisent jamais, contrairement à des ellipses déformées une à une
  const nx=Math.ceil(W/cell)+1,ny=Math.ceil(H/cell)+1,f=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const px=i*cell,py=j*cell;let h=0;for(const [cx,cy,a,sx,sy] of peaks){const dx=(px-cx)/sx,dy=(py-cy)/sy;h+=a*Math.exp(-(dx*dx+dy*dy)/2)}f[j*nx+i]=h+.035*Math.sin(px/120+1.3)*Math.sin(py/90+.4)}
  for(let li=0;li<levels;li++){
    const L=.06+li/(levels-1)*.9;x.strokeStyle='rgba('+rgb+','+alpha(li,levels)+')';x.lineWidth=lw;x.beginPath();
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const a=f[j*nx+i],b=f[j*nx+i+1],c=f[(j+1)*nx+i+1],d=f[(j+1)*nx+i],k=(a>L?8:0)|(b>L?4:0)|(c>L?2:0)|(d>L?1:0);if(k===0||k===15)continue;
      const x0=i*cell,y0=j*cell,it=(v0,v1)=>(L-v0)/(v1-v0),T=[x0+it(a,b)*cell,y0],R=[x0+cell,y0+it(b,c)*cell],B=[x0+it(d,c)*cell,y0+cell],Lf=[x0,y0+it(a,d)*cell];
      const S={1:[[Lf,B]],2:[[B,R]],3:[[Lf,R]],4:[[T,R]],5:[[T,Lf],[B,R]],6:[[T,B]],7:[[T,Lf]],8:[[T,Lf]],9:[[T,B]],10:[[T,R],[Lf,B]],11:[[T,R]],12:[[Lf,R]],13:[[B,R]],14:[[Lf,B]]}[k];
      for(const [p,q] of S){x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1])}
    }
    x.stroke();
  }
}
const SHOE=(()=>{
  if(!THREE_OK)return {ready:()=>false,ensure(){},update(){},resize(){},impactScreen(){},rippleScreen(){},pointer(){},cursor(){},calm(){},rainRipple(){},layoutZones(){},setQuality(){},backdrop(){},waterline(){return null},heroDrop(){},closeUp(){},toPath(){},release(){},sleep(){},dispose(){}};
  const cv=$('#shoeCanvas');
  const PAIR_Y=-.03,MIR_A=.62,ENTRY_H=9;const MIR_U={uMirT:{value:0},uMirC:{value:new THREE.Color(0x3E5566)},uMirK:{value:.35}};   /* reflet : temps (ondulation), teinte et part de teinte de l'eau (jour / nuit) */let entryK=1,entryPrev=1;let mirG=null,contactG=null,contacts=[];const mirMats=[];   // mirMats : matériaux du reflet (survol de « Le Randonneur » : reflet plus net)   // ENTRY_H : la paire part hors cadre (même sur téléphone), elle n'apparaît plus en fantôme pendant le passage 3 → 4
  let dayK=0,renderer,scene,cam,ray,gmat,pair,shoes=[],mirrors=[],pGeo,pPos,pSize,pAl,pMat,inv=[],hemiL,keyL,rimL,ok=false,failed=false;
  const pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),RIP=[],PARTS=[],NP=320,RX=4.6,RZ=2.6;
  const ripBuf=new Float32Array(32),prevU=[0,0],ptrV=new THREE.Vector3(0,0,0),ptrT=new THREE.Vector3(0,0,0);   // uPtr : x, z du pointeur sur l'eau et force (0..1)
  const tmpV=new THREE.Vector3(),tmpQ=new THREE.Quaternion(),lampP=[new THREE.Vector3(0,1.2,0),new THREE.Vector3(0,1.2,0)],lampD=[new THREE.Vector3(1,-.3,0),new THREE.Vector3(1,-.3,0)];let lampL=[];
  let sway={x:0,y:0};
  /* --- textures --- */
  function hexTex(){
    const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
    x.fillStyle='#2A394A';x.fillRect(0,0,256,256);
    const r=22,h=r*Math.sqrt(3);x.strokeStyle='rgba(130,170,200,.42)';x.lineWidth=2.6;
    for(let row=-1;row<256/h+1;row++)for(let col=-1;col<256/(1.5*r)+1;col++){
      const cx=col*1.5*r,cy=row*h+(col%2?h/2:0);x.beginPath();
      for(let i=0;i<6;i++){const a=Math.PI/3*i;x.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a))}x.closePath();
      x.fillStyle='rgba(16,26,38,'+(.25+((row*7+col*13)%5)*.06)+')';x.fill();x.stroke();
    }
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/.7,1/.7);t.anisotropy=4;return t;
  }
  function makeEnvS(){
    const mk=(a,b,boxes)=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,64,64);(boxes||[]).forEach(([bx,by,bw,bh,col])=>{x.fillStyle=col;x.fillRect(bx,by,bw,bh)});return k};
    const t=new THREE.CubeTexture([mk('#3A2A28','#0A0C10',[[26,0,8,64,'rgba(255,190,140,.7)']]),mk('#1E2A3C','#080A0E',[[15,0,6,64,'rgba(170,200,255,.8)']]),mk('#9FB4D0','#10151C',[[12,14,40,12,'rgba(235,245,255,.95)']]),mk('#050607','#080A0C'),mk('#2A3544','#0A0D12'),mk('#10151C','#05070A')]);
    t.needsUpdate=true;return t;
  }
  function evaTex(){   // mousse EVA de semelle : fin grain mat, sans strates
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,128,128);
    let sd=11;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let k=0;k<2600;k++){const v=rn()>.5?255:0;x.fillStyle='rgba('+v+','+v+','+v+','+(.08+rn()*.14)+')';x.beginPath();x.arc(rn()*128,rn()*128,.5+rn()*1.1,0,6.283);x.fill()}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,4);return t;
  }
  /* ====== Chaussure de trail, d'après la Salomon Genesis / Ultra Glide (photos de référence) ======
     tige svelte en mesh tricoté très fin, renforts thermocollés sombres autour des passants, languette séparée plus haute que le col,
     col fin noir, laçage rapide type Quicklace (passants textiles, lacet fin, bloqueur plastique), semelle sculptée en mousse injectée,
     bande de gomme ondulée et crampons angulaires profonds visibles de profil.
     Couleurs regroupées dans COL : on peut les passer dans la palette du site sans toucher à la géométrie. */
  function heightNormalTex(cv,str,rx,ry){   // normal map (Sobel) calculée à partir d'une image de relief : blanc = haut
    const S=cv.width,d=cv.getContext('2d').getImageData(0,0,S,S).data,H=(u,v)=>d[(((v+S)%S)*S+((u+S)%S))*4]/255;
    const n=document.createElement('canvas');n.width=n.height=S;const nx=n.getContext('2d'),nd=nx.createImageData(S,S);
    for(let v=0;v<S;v++)for(let u=0;u<S;u++){const dx=(H(u+1,v)-H(u-1,v))*str,dy=(H(u,v+1)-H(u,v-1))*str,l=Math.hypot(dx,dy,1),k=(v*S+u)*4;
      nd.data[k]=(-dx/l*.5+.5)*255;nd.data[k+1]=(dy/l*.5+.5)*255;nd.data[k+2]=(1/l*.5+.5)*255;nd.data[k+3]=255}
    nx.putImageData(nd,0,0);const t=new THREE.CanvasTexture(n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.repeat.set(rx,ry);return t;
  }
  function weaveCanvases(){   // mesh tricoté fin : côtes serrées, micro-alvéoles en quinconce, fibres (couleur + relief)
    const S=256,col=document.createElement('canvas'),rel=document.createElement('canvas');col.width=col.height=rel.width=rel.height=S;
    const c=col.getContext('2d'),r=rel.getContext('2d');c.fillStyle='#E9E0CB';c.fillRect(0,0,S,S);r.fillStyle='#9c9c9c';r.fillRect(0,0,S,S);
    for(let y=0;y<S;y+=2){c.fillStyle=y%4?'rgba(255,250,236,.12)':'rgba(120,106,80,.10)';c.fillRect(0,y,S,1);r.fillStyle=y%4?'#b8b8b8':'#7c7c7c';r.fillRect(0,y,S,1)}
    const p=8;for(let j=0;j<S/p+1;j++)for(let i=0;i<S/p+1;i++){const cx=i*p+(j%2?p/2:0),cy=j*p;
      c.fillStyle='rgba(150,134,104,.30)';c.beginPath();c.arc(cx,cy,1.5,0,6.283);c.fill();r.fillStyle='#2c2c2c';r.beginPath();r.arc(cx,cy,1.7,0,6.283);r.fill()}
    let sd=5;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let k=0;k<1400;k++){const x0=rn()*S,y0=rn()*S,l=1.5+rn()*3,v=rn()>.5;c.strokeStyle=v?'rgba(255,252,242,.16)':'rgba(110,96,70,.14)';c.lineWidth=.6;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+l,y0+(rn()-.5));c.stroke()}
    return {col,rel};
  }
  function honeyCanvases(){   // fenêtre de languette : nid d'abeille ajouré, fond brun-sable
    const S=256,col=document.createElement('canvas'),rel=document.createElement('canvas');col.width=col.height=rel.width=rel.height=S;
    const c=col.getContext('2d'),r=rel.getContext('2d');c.fillStyle='#D9C7A3';c.fillRect(0,0,S,S);r.fillStyle='#e0e0e0';r.fillRect(0,0,S,S);
    const R=8,h=R*Math.sqrt(3);for(let row=-1;row<S/h+1;row++)for(let k=-1;k<S/(1.5*R)+1;k++){const cx=k*1.5*R,cy=row*h+(k%2?h/2:0);
      for(const [cv,fill,w,st] of [[c,'rgba(96,78,54,.88)',1.5,'rgba(246,236,212,.55)'],[r,'#202020',1.5,'#fafafa']]){cv.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i;cv.lineTo(cx+(R-2.2)*Math.cos(a),cy+(R-2.2)*Math.sin(a))}cv.closePath();cv.fillStyle=fill;cv.fill();
        cv.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i;cv.lineTo(cx+(R-.8)*Math.cos(a),cy+(R-.8)*Math.sin(a))}cv.closePath();cv.strokeStyle=st;cv.lineWidth=w;cv.stroke()}}
    return {col,rel};
  }
  function midCanvas(){   // flanc de semelle : mousse injectée, alvéoles irrégulières (taille, profondeur, position) qui s'estompent vers le haut, grain fin partout
    const W=1040,H=200,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#c4c4c4';x.fillRect(0,0,W,H);
    let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    const R=6.4,h=R*Math.sqrt(3);
    for(let row=0;row<H/h+1;row++)for(let k=0;k<W/(1.5*R)+1;k++){
      const cx=k*1.5*R+(rn()-.5)*2.6,cy=row*h+(k%2?h/2:0)+(rn()-.5)*2.6,v=1-cy/H;
      let f=1-Math.min(1,Math.max(0,(v-.18+.1*Math.sin(cx*.011))/.34));f*=.6+.4*Math.sin(cx*.017+cy*.04+rn()*.8)*.5+.2;if(f<=.04)continue;
      const rr=(1.4+2.6*f)*(.75+.5*rn());x.fillStyle='rgba(70,70,70,'+(.6*f)+')';x.beginPath();x.ellipse(cx,cy,rr*1.05,rr*.85,(rn()-.5)*.6,0,6.283);x.fill();
      x.strokeStyle='rgba(235,235,235,'+(.3*f)+')';x.lineWidth=1;x.beginPath();x.arc(cx,cy-.8,rr+.9,3.6,5.8);x.stroke()}
    for(let k=0;k<14000;k++){const v=rn()>.5?255:0;x.fillStyle='rgba('+v+','+v+','+v+','+(.015+rn()*.035)+')';x.fillRect(rn()*W,rn()*H,1,1)}
    return c;
  }
  /* --- sol : boue et flaque (shader) --- */
  /* texture de hauteur tuilable 256² générée au chargement (bruit de valeur périodique, 5 octaves ; déterministe, sans Math.random) : R = hauteur, G = copie de R, B = grain fin (bruit blanc adouci), A = 1 */
  function sandMaps(){
    const N=256,d=new Uint8Array(N*N*4),sm=t=>t*t*(3-2*t);
    const lat=k=>{const a=new Float32Array(k*k);let q=1234567+k*977;for(let i=0;i<a.length;i++){q=(q*16807)%2147483647;a[i]=q/2147483647}return a};
    const O=[4,8,16,32,64].map(k=>({k,a:lat(k)})),W=lat(N);
    const oct=(o,x,y)=>{const k=o.k;x*=k;y*=k;const ix=Math.floor(x),iy=Math.floor(y),fx=sm(x-ix),fy=sm(y-iy),x0=ix%k,y0=iy%k,x1=(x0+1)%k,y1=(y0+1)%k,A=o.a;
      return (A[y0*k+x0]*(1-fx)+A[y0*k+x1]*fx)*(1-fy)+(A[y1*k+x0]*(1-fx)+A[y1*k+x1]*fx)*fy};
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      let h=0,am=1,tot=0;for(const o of O){h+=oct(o,x/N,y/N)*am;tot+=am;am*=.55}
      h=Math.min(1,Math.max(0,(h/tot-.5)*2.1+.5));
      const n=(W[y*N+x]*2+W[((y+1)%N)*N+x]+W[y*N+(x+1)%N])/4,i=(y*N+x)*4;
      d[i]=d[i+1]=h*255;d[i+2]=n*255;d[i+3]=255}
    const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
  /* relief : une texture de hauteur tuilable (canal R = hauteur, B = grain), lue par le vertex shader (déplacement du plan subdivisé) et par le fragment shader (normales, masque de rugosité de la flaque). ht(p) : relief large (tuile de 45 u) ; shoreD(p) : distance elliptique au centre de la flaque, rivage rendu irrégulier par le même relief. */
  const GCOM=`uniform sampler2D uH;uniform float uAmp,uDry;
  float ht(vec2 p){return texture2D(uH,p*.022).r;}
  float shoreD(vec2 p){return length(p/vec2(4.6,2.6))*(1.+1.8*uDry)+(ht(p*1.9+vec2(3.1,7.7))-.5)*.3;}`;   /* uDry (04 → 05, 01/12/2026) : la flaque se rétracte (le rivage se resserre, le sable reprend sa place) */
  const GVS=`varying vec3 vW;`+GCOM+`
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);vec2 p=w.xz;
    float bank=smoothstep(.92,2.2,shoreD(p));   // 0 dans l'eau (plan à y = 0), le sable monte en berge puis en dunes
    w.y+=uAmp*bank*(.42+(ht(p)-.5)*1.25+(texture2D(uH,p*.07).r-.5)*.5);
    vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const GFS=`precision highp float;
  uniform float uT,uDay,uTopo,uRed,uFlK;uniform sampler2D uFl;uniform vec2 uFlS;uniform vec3 uPtr;uniform vec4 uRip[8];uniform vec4 uTrail[6];uniform vec3 uLP0,uLD0,uLP1,uLD1;varying vec3 vW;`+GCOM+`
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
  float caust(vec2 p){   // réseau de caustiques : lignes claires qui ondulent lentement à la surface de l'eau
    vec2 q=p*1.4;float t=uT*.35,c=0.;
    for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.7+t+float(i)*1.9),cos(q.x*1.5-t*1.2+float(i)))*.45;c+=pow(.5+.5*sin(q.x*3.+q.y*2.4),6.);}
    return c/3.;}
  vec3 sky(vec3 r){
    r=normalize(r);float h=clamp(r.y,0.,1.);
    vec3 c=mix(vec3(.46,.27,.30),vec3(.03,.04,.09),pow(h,.45));
    vec2 g=vec2(atan(r.x,r.z)*6.,asin(clamp(r.y,-1.,1.))*12.)*8.;vec2 id=floor(g);vec2 fr=fract(g)-.5;
    float hs=hash(id);float st=step(.94,hs);
    float dd=length(fr-(vec2(hash(id+1.3),hash(id+7.7))-.5)*.6);
    c+=vec3(.85,.93,1.)*st*smoothstep(.22,.0,dd)*(.6+.4*sin(uT*(1.5+hs*3.)+hs*40.))*smoothstep(.04,.3,h);
    float mo=dot(r,normalize(vec3(-.25,.2,-.95)));
    c+=vec3(.75,.85,1.)*(smoothstep(.9986,.9996,mo)*1.8+smoothstep(.97,.999,mo)*.3);
    return c;
  }
  vec3 lampTerm(vec3 P,vec3 Lp,vec3 D,vec3 R,float F){   // lampe frontale : tache de lumière chaude sur l'eau et reflet de la lampe
    float dist=length(P-Lp);vec3 Lw=(Lp-P)/dist;
    float cone=smoothstep(.78,.96,dot(-Lw,D))*exp(-dist*.15);
    vec3 hit=Lp+D*(-Lp.y/min(D.y,-.05));vec2 dd=P.xz-hit.xz;vec2 dr=normalize(D.xz+vec2(1e-4));float al=dot(dd,dr),pe=dot(dd,vec2(-dr.y,dr.x));
    float pch=exp(-(al*al/5.5+pe*pe/1.25));
    float spec=pow(max(dot(R,Lw),0.),60.);
    return vec3(1.,.76,.45)*(cone*(.1+.36*pch)+pch*.4+spec*1.5*(.35+F));
  }
  void main(){
    vec2 p=vW.xz;float r=shoreD(p);
    float m=1.-smoothstep(.9,1.02,r);   // eau : rivage organique (bruit du relief), plus de contour d'ellipse
    vec3 V=normalize(cameraPosition-vW);float dist=length(vW-cameraPosition);
    vec2 g=vec2(0.);float hh=0.;
    for(int i=0;i<8;i++){
      vec4 rp=uRip[i];float age=rp.z;
      if(age<0.||age>2.6)continue;
      vec2 d=p-rp.xy;float dd=length(d);float front=age*1.7;
      float env=exp(-abs(dd-front)*2.6)*exp(-age*1.2)*rp.w;
      float ph=(dd-front)*9.;
      hh+=sin(ph)*env;
      g+=normalize(d+vec2(1e-4))*cos(ph)*env*.55;
    }
    {vec2 dp=p-uPtr.xy;float dl=length(dp);float ph=dl*13.-uT*5.5;   // le pointeur déforme l'eau : onde circulaire douce autour du curseur, qui s'éteint avec la distance
      float e=exp(-dl*1.5)*uPtr.z*(1.-.6*uFlK);g+=normalize(dp+vec2(1e-4))*cos(ph)*e*.5;hh+=sin(ph)*e*.5;}
    /* surface d'eau simulée (01/12/2026) : hauteur uFl (équation des ondes, 128 × 72, calculée en JS) → pente et hauteur ajoutées aux ondes ; les reflets du ciel et les caustiques la suivent */
    if(uFlK>0.){vec2 fu=p/uFlS*.5+.5;if(fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){vec2 tx=vec2(1./128.,1./72.);float h0=texture2D(uFl,fu).r-.5;
      float hx=texture2D(uFl,fu+vec2(tx.x,0.)).r-texture2D(uFl,fu-vec2(tx.x,0.)).r,hz=texture2D(uFl,fu+vec2(0.,tx.y)).r-texture2D(uFl,fu-vec2(0.,tx.y)).r;
      g+=vec2(hx,hz)*uFlK*4.6;hh+=h0*uFlK*3.;}}
    g+=(vec2(vn(p*3.+uT*.2),vn(p*3.-uT*.17))-.5)*.03;
    vec3 N=normalize(vec3(-g.x,1.,-g.y));
    vec3 R=reflect(-V,N);R.y=abs(R.y);
    float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);
    vec3 waterN=vec3(.015,.025,.035)+sky(R)*(.25+.9*F)+vec3(.7,.85,1.)*pow(max(hh,0.),2.)*.5;
    vec3 waterD=mix(vec3(.50,.62,.69),vec3(.86,.93,.97),F)+vec3(1.,1.,.96)*pow(max(hh,0.),2.)*.55;   // eau de jour : ciel clair reflété
    float cs=caust(p+g*.6);   // les caustiques suivent les ondes
    vec3 water=mix(waterN+vec3(.45,.65,.9)*cs*.1,waterD+vec3(1.,1.,.97)*cs*.13,uDay);
    /* sable : normales issues de la texture de hauteur (relief large + grain fin qui s'efface au loin) */
    vec2 uv=p*.022,e=vec2(1./256.,0.);
    vec2 gc=vec2(texture2D(uH,uv+e.xy).r-texture2D(uH,uv-e.xy).r,texture2D(uH,uv+e.yx).r-texture2D(uH,uv-e.yx).r)/(2.*.1775);
    vec2 uf=p*.45;
    vec2 gf=vec2(texture2D(uH,uf+e.xy).r-texture2D(uH,uf-e.xy).r,texture2D(uH,uf+e.yx).r-texture2D(uH,uf-e.yx).r)/(2.*.00868);
    float bank=smoothstep(.92,2.2,r),fk=1.-smoothstep(4.,20.,dist);
    vec2 gs=gc*uAmp*1.6*bank+gf*.1*fk;
    vec3 Ns=normalize(vec3(-gs.x,1.,-gs.y));
    float grain=texture2D(uH,p*.9).b;
    float wet=(1.-m)*(1.-smoothstep(.95,1.75,r+(texture2D(uH,p*.11).r-.5)*.25));   // sable mouillé autour de l'eau
    float rough=mix(.9,.28+.5*grain,wet);   // masque de rugosité : sec = mat, mouillé = lisse et brillant, grain qui casse le reflet
    float gl=1.-rough;
    vec3 Ld=normalize(vec3(.5,.7,.45)),Hh=normalize(Ld+V);
    float dif=clamp(dot(Ns,Ld),0.,1.);
    float Fs=.04+.96*pow(1.-max(dot(Ns,V),0.),5.);
    float spec=pow(max(dot(Ns,Hh),0.),mix(6.,80.,gl))*gl*wet;
    vec3 sandD=mix(vec3(.74,.69,.61),vec3(.90,.86,.78),smoothstep(.2,.8,ht(p*1.3)))*(.94+.12*grain);
    sandD*=.7+.42*dif;
    sandD=mix(sandD,sandD*vec3(.52,.5,.5),wet);   // mouillé : plus sombre
    sandD+=vec3(.9,.95,1.)*(spec*.55+Fs*gl*wet*.75);
    float mud=vn(p*.9)*.6+vn(p*4.)*.4;
    vec3 groundN=vec3(.03,.045,.07)*(.6+mud*.8)*(.7+.9*clamp(dot(Ns,normalize(vec3(-.3,.8,-.5))),0.,1.))+sky(reflect(-V,Ns))*(.03+.1*wet*gl);
    vec3 ground=mix(groundN,sandD,uDay);
    vec3 col=mix(ground,water,m);
    col*=1.-.45*smoothstep(.75,1.,r)*m;
    float qs=length(p/vec2(2.2,1.3));   // socle : centre de l'eau éclairci, halo cuivré diffus qui déborde sur la boue
    col+=vec3(.16,.19,.22)*exp(-qs*qs*2.6)*m*(1.-uDay);
    col+=vec3(.5,.6,.72)*.05*exp(-qs*qs*.6)*m*(1.-uDay);   // plus de halo cuivré en ovale autour de la flaque : un simple éclaircissement bleuté au centre de l'eau
    /* courbes de niveau sur le sable (01/12/2026) : isolignes d'un champ d'altitude (rivage de la flaque + relief), trait net anti-crénelé (fwidth) ;
       au repos, un trait discret couleur d'encre de carte ; près du curseur et de sa traînée (uTrail : 6 dernières positions qui s'estompent), elles s'éclairent
       comme une fibre : cœur fin blanc chaud / ambre et halo léger, pulsation douce (aucune sous mouvement réduit, uRed). Jamais dans l'eau. */
    if(uTopo>.001){
      float hf=shoreD(p)*1.6+ht(p*.8)*1.1;float fq=hf*5.2,fw=max(fwidth(fq),1e-4),fd=min(fract(fq),1.-fract(fq));
      float core=1.-smoothstep(0.,fw*1.15,fd),halo=(1.-smoothstep(0.,fw*7.,fd))*.5;
      float zone=(1.-m)*smoothstep(.98,1.15,r)*(1.-smoothstep(9.,26.,dist));
      float glow=0.;for(int i=0;i<6;i++){vec4 t=uTrail[i];if(t.z<=.001)continue;float dd=length(p-t.xy);glow+=t.z*(1.-smoothstep(0.,3.6,dd));}
      glow=min(glow,1.)*(uRed>.5?1.:.85+.15*sin(uT*2.2+hf*2.));
      vec3 ink=mix(vec3(.55,.62,.72),vec3(.42,.32,.24),uDay);   // trait au repos : ardoise pâle de nuit, encre brune de jour
      vec3 lum=mix(vec3(.95,.82,.62),vec3(1.,.86,.62),uDay);    // lueur : blanc chaud / ambre, jamais saturé
      col=mix(col,ink,core*zone*uTopo*mix(.22,.16,uDay));
      col+=lum*(core*1.4+halo*.55)*glow*zone*uTopo*mix(.95,.75,uDay);}
    float dfade=1.-smoothstep(18.,44.,dist);
    gl_FragColor=vec4(col,mix(1.,.86,m)*dfade);
  }`;
  const PVS='attribute float size;attribute float alpha;varying float vA;varying vec3 vWp;uniform float uScale;void main(){vA=alpha;vWp=position;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uScale/-mv.z;gl_Position=projectionMatrix*mv;}';
  const PFS=`precision highp float;varying float vA;varying vec3 vWp;uniform vec3 uLP0,uLD0,uLP1,uLD1;
  float beamAt(vec3 P,vec3 Lp,vec3 D){vec3 w=normalize(Lp-P);return smoothstep(.72,.95,dot(-w,D))*exp(-length(P-Lp)*.14);}
  void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float bm=0.;
    float disk=smoothstep(.5,.43,d),rim=smoothstep(.5,.41,d)*smoothstep(.26,.45,d);   // goutte nette : corps translucide et bord lumineux
    float hl=smoothstep(.14,.0,length(c-vec2(-.14,-.15)));   // reflet principal
    float hl2=smoothstep(.08,.0,length(c-vec2(.15,.16)))*.55;   // reflet inverse, côté de la lampe
    float a=disk*.2+rim*.7+hl*1.15+hl2;
    gl_FragColor=vec4(mix(vec3(.78,.9,1.),vec3(1.,.84,.56),bm)*a*(1.+1.5*bm),min(1.,a)*vA);}`;
  function init(){
    renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,QDPR()));renderer.setClearColor(0x000000,0);
    scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(36,1,.1,200);ray=new THREE.Raycaster();
    hemiL=new THREE.HemisphereLight(0x9db4d0,0x2a1a10,.6);scene.add(hemiL);
    const moon=new THREE.DirectionalLight(0xbcd4ff,1.15);moon.position.set(-4,6,-6);scene.add(moon);
    const em=new THREE.PointLight(0xE26D3B,.3,16);em.position.set(3.5,.8,3.5);scene.add(em);
    const key=new THREE.DirectionalLight(0xFFE6D2,1.1);key.position.set(5,3.5,4);scene.add(key);keyL=key;
    rimL=new THREE.DirectionalLight(0xFFC27A,1.5);rimL.position.set(6,5.5,-2.5);scene.add(rimL);   // contre-jour doré venant du haut à droite : liseré de lumière sur l'empeigne, le talon et la semelle   // clé chaude de droite : la tige brune et la semelle claire prennent un liseré cuivré
    const env=makeEnvS();
    gmat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,extensions:{derivatives:true},uniforms:{uFl:{value:fluidTex()},uFlS:{value:new THREE.Vector2(FLX,FLZ)},uFlK:{value:reduce?0:1},uDry:{value:0},uTopo:{value:0},uRed:{value:reduce?1:0},uTrail:{value:trailBuf},uT:{value:0},uDay:{value:0},uH:{value:sandMaps()},uAmp:{value:.26},uPtr:{value:ptrV},uRip:{value:ripBuf},uLP0:{value:lampP[0]},uLD0:{value:lampD[0]},uLP1:{value:lampP[1]},uLD1:{value:lampD[1]}},
      vertexShader:GVS,fragmentShader:GFS});
    const SEG=[200,128,64][QC.tier]||128;   // plan subdivisé : le vertex shader le déplace (relief), moins de segments sur les petits appareils
    const gm=new THREE.Mesh(new THREE.PlaneGeometry(90,90,SEG,SEG),gmat);gm.rotation.x=-Math.PI/2;gm.renderOrder=1;scene.add(gm);
    buildPath();pair=new THREE.Group();pair.position.y=PAIR_Y;scene.add(pair);
    /* contact avec l'eau (18/11/2026) : la semelle s'enfonce un peu (PAIR_Y < 0), une ombre de contact douce sous chaque pied (dense au sol,
       plus large et plus pâle pied levé), et le reflet inversé, atténué, dans un groupe qui reproduit la paire en miroir (il suit sa rotation) */
    mirG=new THREE.Group();scene.add(mirG);
    {const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(64,32,0,64,32,64);g.addColorStop(0,'rgba(0,0,0,.9)');g.addColorStop(.45,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.setTransform(1,0,0,.5,0,16);x.fillRect(0,0,128,128);
     const tx=new THREE.CanvasTexture(c);contactG=new THREE.Group();scene.add(contactG);
     [0,1].forEach(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.5),new THREE.MeshBasicMaterial({map:tx,color:0x1A120C,transparent:true,opacity:.5,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=2;contactG.add(m);contacts.push(m)})}
    // (18/11/2026) les courbes de niveau concentriques qui flottaient dans le ciel derrière la paire (topoSpr) sont retirées : vues d'en face, elles
    // ressemblaient à un défaut de perspective, pas à des ondes ; la flaque porte déjà ses propres ondes
    const base=new THREE.Group();base.scale.setScalar(.72);   /* 01/12/2026 (demande d'Adri) : plus de chaussure dessinée par le code : les deux pieds sont des conteneurs vides, remplis par le modèle GLB dès son chargement ; sans GLB, pas de chaussure. Échelle .72 gardée (cadrage du modèle) */
    [0,1].forEach(f=>{
      const s=f?base:base.clone();s.position.z=f?1.05:-1.05;pair.add(s);shoes.push(s);
      const mir=s.clone();mir.scale.y=-1;mirG.add(mir);mirrors.push(mir);dimMirror(mir);
    });
    loadModel(env);
    // particules : gouttelettes qui accrochent la lumière des étoiles
    pGeo=new THREE.BufferGeometry();pPos=new Float32Array(NP*3);pSize=new Float32Array(NP);pAl=new Float32Array(NP);
    for(let i=0;i<NP;i++)pPos[i*3+1]=-100;
    pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('size',new THREE.BufferAttribute(pSize,1));pGeo.setAttribute('alpha',new THREE.BufferAttribute(pAl,1));
    pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uScale:{value:600},uLP0:{value:lampP[0]},uLD0:{value:lampD[0]},uLP1:{value:lampP[1]},uLD1:{value:lampD[1]}},vertexShader:PVS,fragmentShader:PFS});
    const pts=new THREE.Points(pGeo,pMat);pts.frustumCulled=false;pts.renderOrder=3;scene.add(pts);
    /* 01/12/2026 (demande d'Adri) : plus de cercles « Profil » / « Carnet » dans la flaque, ni de zones cliquables : les cartes Le Randonneur / Le Carnet sont les seuls accès (inv reste vide) */
    dropInit();
    ok=true;
  }
  /* --- modèle 3D importé (glTF/GLB) : seule chaussure de l'étape 4, posée dans les conteneurs dès son chargement ; fichier absent ou illisible → pas de chaussure ---
     Le modèle est remis à l'échelle et orienté automatiquement : longueur sur x, bout vers +x (le bout est l'extrémité la plus basse), semelle posée au sol.
     toe : 0 = détection auto, 1 / -1 pour forcer le sens ; right : le fichier est un pied droit (le pied gauche est obtenu en miroir). */
  const SHOE_GLB={url:'/models/trail-shoe.glb',toe:0,right:true,len:4.93};
  function fitModel(root,env){
    const wrap=new THREE.Group(),tilt=new THREE.Group(),piv=new THREE.Group();wrap.add(tilt);tilt.add(piv);piv.add(root);
    const pts=()=>{wrap.updateMatrixWorld(true);const out=[],v=new THREE.Vector3();
      root.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position,st=Math.max(1,Math.floor(a.count/4000));for(let i=0;i<a.count;i+=st)out.push(v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).clone())});return out};
    let P=pts();
    {   // lacet (rotation autour de y) qui rend la chaussure la plus étroite possible : sa longueur est alors sur x (les modèles générés sont souvent de biais)
      let best=0,bw=1e9;for(let d=0;d<180;d+=.5){const a=d*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);let lo=1e9,hi=-1e9;for(const p of P){const z=-p.x*sn+p.z*c;if(z<lo)lo=z;if(z>hi)hi=z}if(hi-lo<bw){bw=hi-lo;best=a}}
      piv.rotation.y=best;P=pts();
    }
    let box=new THREE.Box3().setFromPoints(P),dir=SHOE_GLB.toe;   // sens : pointe vers +x, avant de corriger l'assiette (sinon on relèverait le talon)
    if(!dir){const L=box.max.x-box.min.x,hi=e=>P.reduce((m,p)=>(e>0?p.x>box.max.x-.15*L:p.x<box.min.x+.15*L)?Math.max(m,p.y):m,-1e9);dir=hi(1)>hi(-1)?-1:1}   // le talon (col) est plus haut que la pointe
    if(dir<0){piv.rotation.y+=Math.PI;P=pts();box=new THREE.Box3().setFromPoints(P)}
    const soles=()=>{   // sommets du dessous de la semelle : normale tournée vers le bas, dans la moitié basse
      wrap.updateMatrixWorld(true);const out=[],v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3();
      root.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.normal)return;nm.getNormalMatrix(o.matrixWorld);const a=o.geometry.attributes.position,na=o.geometry.attributes.normal,st=Math.max(1,Math.floor(a.count/20000));
        for(let i=0;i<a.count;i+=st){nv.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();if(nv.y<-.7)out.push(v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).clone())}});
      const b0=new THREE.Box3().setFromPoints(P),lim=b0.min.y+.5*(b0.max.y-b0.min.y);return out.filter(p=>p.y<lim)};
    for(let it=0;it<4;it++){   // assiette : plan des moindres carrés y = a·x + b·z + c sur le dessous de la semelle, puis on le remet à l'horizontale
      const Q=soles();if(Q.length<20)break;
      let sx=0,sz=0,sy=0,sxx=0,szz=0,sxz=0,sxy=0,szy=0;const n=Q.length;for(const p of Q){sx+=p.x;sz+=p.z;sy+=p.y}const mx=sx/n,mz=sz/n,my=sy/n;
      for(const p of Q){const x=p.x-mx,z=p.z-mz,y=p.y-my;sxx+=x*x;szz+=z*z;sxz+=x*z;sxy+=x*y;szy+=z*y}
      const det=sxx*szz-sxz*sxz;if(Math.abs(det)<1e-12)break;const A=(sxy*szz-szy*sxz)/det,B=(szy*sxx-sxy*sxz)/det;
      tilt.rotation.z-=Math.atan(A);tilt.rotation.x+=Math.atan(B);P=pts();
    }
    box=new THREE.Box3().setFromPoints(P);
    const k=SHOE_GLB.len/(box.max.x-box.min.x),c=box.getCenter(new THREE.Vector3());
    wrap.scale.setScalar(k);wrap.position.set(-c.x*k,-box.min.y*k-.06,-c.z*k);
    root.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{
      if(m.map)m.map.encoding=THREE.LinearEncoding;if(m.emissiveMap)m.emissiveMap.encoding=THREE.LinearEncoding;   // la scène travaille en linéaire
      /* un peu plus de brillance (rugosité réduite, léger métal) : le soleil accroche la semelle, l'empeigne et les lacets */
      if(m.isMeshStandardMaterial){m.envMap=env;m.envMapIntensity=.9;m.roughness=Math.min(.78,m.roughness*.85);m.metalness=Math.max(m.metalness||0,.1)}m.needsUpdate=true})});
    return wrap;
  }
  function dimMirror(m){   // reflet : matériaux propres (ceux de la chaussure ne changent pas), assombris, transparents, dessinés par-dessus l'eau
    m.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];
      const nm=mats.map(x=>{if(x.userData.mir)return x;const c=x.clone();c.userData.mir=true;mirMats.push(c);c.transparent=true;c.opacity=MIR_A;c.depthWrite=false;if(c.color)c.color.multiplyScalar(.85);
        /* reflet de la flaque (refait le 01/12/2026, demande d'Adri) : vrai reflet d'eau plutôt qu'une copie grise inversée.
           – limité à l'eau : découpé là où le regard traverse la surface (intersection du rayon caméra → point reflété avec le plan de l'eau), fondu au bord de la flaque (ovale RX × RZ) : il ne déborde plus sur le sable ;
           – profondeur : net au contact de la semelle, puis s'estompe (2,6 unités) ;
           – eau : teinté par la couleur de l'eau (uMirC, plus marqué de nuit), un peu désaturé ;
           – ondulation : légers plis horizontaux qui bougent, plus marqués loin du contact (rien en mouvement réduit : uMirT figé). */
        c.onBeforeCompile=sh=>{Object.assign(sh.uniforms,MIR_U);
          sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uMirT;varying float vMirY;varying vec2 vMirP;')
            .replace('#include <project_vertex>','vec4 mwp=modelMatrix*vec4(transformed,1.);float dep=clamp(-mwp.y,0.,2.);mwp.x+=sin(mwp.z*5.+mwp.y*9.+uMirT*1.6)*.035*dep;mwp.z+=sin(mwp.x*4.+uMirT*1.1)*.02*dep;vec4 mvPosition=viewMatrix*mwp;gl_Position=projectionMatrix*mvPosition;vMirY=mwp.y;vMirP=mwp.xz;');
          sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uMirC;uniform float uMirK;varying float vMirY;varying vec2 vMirP;')
            .replace('#include <dithering_fragment>','#include <dithering_fragment>\n{float l=dot(gl_FragColor.rgb,vec3(.299,.587,.114));vec3 c=mix(gl_FragColor.rgb,vec3(l),.25);gl_FragColor.rgb=mix(c,uMirC,uMirK);'
              +'vec3 W=vec3(vMirP.x,vMirY,vMirP.y),dv=W-cameraPosition;vec2 hit=cameraPosition.xz+dv.xz*(cameraPosition.y/max(cameraPosition.y-W.y,1e-3));float e=length(hit/vec2('+RX.toFixed(2)+','+RZ.toFixed(2)+'));gl_FragColor.a*=(1.-smoothstep(.86,1.02,e))*smoothstep(-2.6,0.,vMirY);}')};
        return c});
      o.material=Array.isArray(o.material)?nm:nm[0];o.renderOrder=2})}
  function loadModel(env){
    const GL=LOADERS.GLTFLoader;if(!GL)return;
    new GL().load(SHOE_GLB.url,gltf=>{
      if(DEAD||!ok)return;
      try{
        const model=fitModel(gltf.scene,env);
        [shoes,mirrors].forEach(list=>list.forEach((s,f)=>{
          while(s.children.length)s.remove(s.children[0]);
          const c=model.clone();if((f===0)===SHOE_GLB.right)c.scale.z*=-1;s.add(c)}));   // f=0 : pied gauche (côté -z)
        mirMats.length=0;mirrors.forEach(dimMirror);
      }catch(e){}
    },undefined,()=>{});
  }
  function ensure(){
    if(ok||failed)return;
    try{init();const w=$('#waterCanvas');if(w)w.style.display='none';resize();setQuality(QC.tier);bdApply()}catch(e){failed=true;ok=false;console.warn('[boucle] flaque 3D indisponible :',e&&e.message)}
  }
  function resize(){
    if(!ok)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);cam.aspect=w/h;
    if(w/h<.9){cam.fov=44;cam.userData.base=[2.0,2.4,16.5]}else{cam.fov=36;cam.userData.base=[2.6,2.1,10.6]}cam.userData.fov=cam.fov;
    pMat.uniforms.uScale.value=h*.9;
    placeCam(0);cam.updateProjectionMatrix();layoutZones();
  }
  function placeCam(dt){
    const b=cam.userData.base||[2.6,2.1,10.6];
    sway.x+=(mxx()-sway.x)*(1-Math.exp(-dt*4));sway.y+=(myy()-sway.y)*(1-Math.exp(-dt*4));
    {/* 08/12/2026 (demande d'Adri) : la caméra accompagne l'aiguille au lieu de la survoler : elle descend vers un point bas derrière elle, la regarde tourner (k .10 → .55), puis tourne son regard le long du chemin qu'elle propose ; l'aiguille reste dans le cadre, en bas, et ne disparaît plus dans la flaque */
     const kp=reduce?0:ease(sm(.1,.7,xK)),kl=reduce?0:ease(sm(.08,.5,xK)),kl2=reduce?0:ease(sm(.5,1,xK)),ad=advD();
     const cx=NP1[0]+TRD.x*(.55*ad-4.6),cz=NP1[1]+TRD.y*(.55*ad-4.6);
     cam.position.set(lerp(b[0],cx,kp)+sway.x*.7*(1-kp),lerp(b[1],1.4,kp)+sway.y*.3*(1-kp),lerp(b[2],cz,kp));
     const tx=lerp(lerp(0,NP1[0],kl),NP1[0]+TRD.x*(ad+9),kl2),ty=lerp(lerp(1.2,.15,kl),.3,kl2),tz=lerp(lerp(0,NP1[1],kl),NP1[1]+TRD.y*(ad+9),kl2);
     cam.lookAt(tx,ty,tz)}
    if(dt>0&&(closeK<1||cam.fov!==cam.userData.fov)){   // recul depuis la goutte (27/11/2026) : jamais pendant resize (dt = 0), les zones restent calculées sur le cadrage de repos
      const k=closeK,fv=cam.userData.fov||36,rp=cam.position.clone();
      cam.position.lerpVectors(closeP,rp,k);   // le regard suit la goutte qui tombe, puis rejoint le centre de la flaque ; au départ, exactement l'orientation de la caméra de la carte
      cam.lookAt(0,lerp(Math.max(closeY,1.2),1.2,ease(clamp((k-.8)/.2))),0);cq.copy(cam.quaternion);cam.quaternion.copy(closeQ).slerp(cq,Math.min(1,k*5));
      cam.fov=lerp(closeFov,fv,k);cam.updateProjectionMatrix()}
  }
  /* gros plan sur la goutte (27/11/2026, « le sol doit être directement celui de l'étape 4 lorsqu'on le voit », puis « fais coïncider la goutte ») : la caméra part
     exactement de la pose de la caméra de la carte (PARC.heroLink, repère de la goutte ÷ HERO_MS, même focale), puis recule jusqu'au cadrage de repos.
     k : 0 = pose de la carte, 1 = repos. */
  const closeP=new THREE.Vector3(1.83,2.7,4.83),closeQ=new THREE.Quaternion(),cq=new THREE.Quaternion();let closeK=1,closeFov=18,closeY=1.2;
  function closeUp(k,L,y){closeK=clamp(k);closeY=y>0?y:1.2;if(L){closeP.fromArray(L.p);closeQ.fromArray(L.q);closeFov=L.fov}}
  const mxx=()=>reduce?0:mx,myy=()=>reduce?0:my;
  function toScreen(x,y,z){tmpV.set(x,y,z).project(cam);return [(tmpV.x*.5+.5)*sz(cv)[0],(-tmpV.y*.5+.5)*sz(cv)[1]]}
  /* zones tactiles : moitié gauche et moitié droite de la flaque */
  function layoutZones(){}   // zones de la flaque retirées le 01/12/2026 (gardée vide : appelée par la boucle)
  /* ligne d'eau (26/11/2026, « bascule du miroir ») : bord lointain de la flaque à l'écran (charnière où la carte se renverse), profondeur et largeur de la flaque */
  function horizon(D){if(!ok)return null;cam.updateMatrixWorld();cam.getWorldDirection(tmpV);tmpV.y=0;if(tmpV.lengthSq()<1e-6)return null;tmpV.normalize();tmpV.set(cam.position.x+tmpV.x*D,0,cam.position.z+tmpV.z*D).project(cam);return (-tmpV.y*.5+.5)*sz(cv)[1]}   // évaporation (01/12/2026) : ligne d'horizon du sol à l'écran
  function waterline(){if(!ok)return null;cam.updateMatrixWorld();const F=toScreen(0,0,-RZ),N=toScreen(0,0,RZ),L=toScreen(-RX,0,0),R=toScreen(RX,0,0);return {y:F[1],d:Math.max(20,N[1]-F[1]),w:Math.max(40,R[0]-L[0]),x:(L[0]+R[0])/2}}
  /* goutte jumelle (27/11/2026) : la goutte héroïne de la carte continue ici et tombe au centre de la flaque. Même géométrie, même shader et mêmes valeurs
     que la goutte de la carte (PARC.heroLink), posée au même endroit ramené à l'échelle de la flaque : au fondu, elles coïncident. La réfraction voit le fond
     de page (uBgC) au lieu de la scène de la carte, ce que la goutte de la carte réfracte aussi dans son ciel (ciel CSS derrière le canvas).
     L : lien de la carte (dernier connu) ; y : hauteur (< 0 : absente). Au contact de l'eau en descendant : impact existant (onde, gerbe, son). */
  const HERO_R_SHOE=.12;   // = HERO_R de la carte (géométrie identique ; l'échelle de la flaque passe par L.s)
  let hDrop=null,hPrev=-1,hNdl=null;const hBg=new THREE.DataTexture(new Uint8Array(4),1,1);hBg.needsUpdate=true;
  function heroDrop(L,y){
    if(!ok)return;
    if(!hDrop&&L&&L.mat){const m=L.mat,u=THREE.UniformsUtils.clone(m.uniforms);u.uBg.value=hBg;
      hDrop=new THREE.Mesh(new THREE.SphereGeometry(HERO_R_SHOE,40,30),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader}));
      hDrop.renderOrder=4;scene.add(hDrop);hNdl=dropNeedle();hNdl.children.forEach(m=>{m.renderOrder=5;m.material.depthTest=false});hNdl.visible=false;scene.add(hNdl)}
    if(!hDrop)return;
    const on=!!L&&y>.02;hDrop.visible=on;hNdl.visible=on&&!!L.n;   /* l'aiguille prise dans la goutte (30/11/2026) : dessinée par-dessus (la goutte jumelle est opaque), à la même place que sur la carte */
    if(hNdl.visible){hNdl.position.set(L.d[0]+L.n.p[0],y+L.n.p[1],L.d[2]+L.n.p[2]);hNdl.quaternion.fromArray(L.n.q);hNdl.scale.setScalar(L.n.len);needleTheme(hNdl,dayK>.5,1)}
    if(on){const u=hDrop.material.uniforms,mu=L.mat.uniforms;for(const k in mu){if(k==='uBg'||k==='uRes')continue;const v=mu[k].value;if(v&&v.copy)u[k].value.copy(v);else u[k].value=v}
      u.uRes.value.set(cv.width,cv.height);u.uVis.value=1;{const D=dayK>.5,fk=sm(.3,1,closeK);u.uRain.value.setHex(D?0x1F536A:0x7A909E);u.uA.value=D?.8:.6;u.uFlat.value=Math.max(u.uFlat.value,(D?.78:.45)*fk);if(D){u.uRim.value.setHex(0x27465C);u.uRimK.value=Math.max(u.uRimK.value,.25+.75*fk)}}   /* en s'éloignant, la goutte prend peu à peu la couleur des larmes de la flaque (uFlat → uRain, mêmes teintes que dropMesh) : de jour, sa réfraction d'un ciel clair la rendait invisible une fois petite */
      hDrop.position.set(L.d[0],y,L.d[2]);hDrop.scale.set(L.s[0],L.s[1],L.s[2]);hDrop.rotation.y=L.ry}
    if(hPrev>.02&&y>=0&&y<=.02&&!reduce)impact(0,0,1.25);
    hPrev=y}
  function screenToWorld(cx,cy){
    cam.updateMatrixWorld();const w=sz(cv)[0],h=sz(cv)[1];
    ray.setFromCamera(new THREE.Vector2(cx/w*2-1,-(cy/h)*2+1),cam);
    const pt=new THREE.Vector3();if(!ray.ray.intersectPlane(pl,pt))return null;
    const q=Math.hypot(pt.x/RX,pt.z/RZ);if(q>.92){pt.x*=.92/q;pt.z*=.92/q}return pt;
  }
  function ripple(x,z,a){RIP.push({x,z,t:0,a});if(RIP.length>24)RIP.shift()}
  /* arrivée de la basket (19/11/2026) : k de 0 (scène qui apparaît) à 1 (posée). À l'apparition, l'onde de la dernière goutte part du centre et
     s'élargit jusqu'au bord de la flaque ; la paire descend lentement dans le cadre et se pose avec une onde d'impact. Rien en mouvement réduit. */
  function entry(k){
    if(!ok)return;
    if(!reduce){if(entryPrev<=0&&k>0)ripple(0,0,1.25);if(entryPrev<.97&&k>=.97)impact(.3,0,1.1)}
    entryPrev=k;entryK=k;pair.position.y=PAIR_Y+Math.pow(1-k,2.2)*ENTRY_H;   /* 01/12/2026 : arrivée qui entre vite dans le cadre puis ralentit pour se poser (avant : ease in-out, la paire restait hors cadre au début et laissait la flaque seule) */
    {const v=k>0||closeK>=1;pair.visible=v;if(mirG)mirG.visible=v}}   /* gros plan sur la goutte (27/11/2026) : la paire, qui attend au-dessus du cadre avant son entrée, passait devant la caméra */
  function rippleScreen(cx,cy,a){const p=screenToWorld(cx,cy);if(p)ripple(p.x,p.z,a)}
  function pointer(cx,cy,on){if(!ok)return;if(!on){ptrT.z=0;return}const p=screenToWorld(cx,cy);if(!p){ptrT.z=0;return}ptrT.set(p.x,p.z,1)}   // curseur sur la flaque : l'eau se déforme autour
  const curT=new THREE.Vector3(),curV=new THREE.Vector3(),trailBuf=Array.from({length:6},()=>new THREE.Vector4(0,0,0,0)),TRAIL=[];let trailAcc=0;   // traînée lumineuse des courbes de niveau (6 dernières positions du curseur sur le sol)   // curseur libre sur le sol (x, z, force), sans limite à la flaque : pilote le temps des gouttes
  function cursor(cx,cy,on){if(!ok)return;if(!on){curT.z=0;ptrT.z=0;return}const r=cv.getBoundingClientRect();if(!r.width)return;cam.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1),cam);const pt=new THREE.Vector3();if(!ray.ray.intersectPlane(pl,pt)||Math.hypot(pt.x,pt.z)>16){curT.z=0;ptrT.z=0;return}curT.set(pt.x,pt.z,1);if(Math.hypot(pt.x/RX,pt.z/RZ)<.95)ptrT.set(pt.x,pt.z,1);else ptrT.z=0}   /* 01/12/2026 : SHOE.pointer n'est plus appelé (zones retirées) ; le curseur sur l'eau passe par ici : onde autour du curseur et sillage de la flaque fluide */
  let calmK=0;function calm(c){calmK=c}   // défilement dans la scène (0 → 1) : plus on avance vers le contact, plus la pluie ralentit
  /* 04 → 05 « le reflet devient le chemin » (27/11/2026) : l'aiguille du compas se reflète à l'avant de la flaque (losange cuivre / ardoise, comme NDL_C) ;
     au passage vers le bivouac (xK 0 → 1) la flaque se calme (plus d'ondes ni de pluie), l'aiguille pivote lentement vers l'arrière gauche, puis son reflet
     s'allonge en un trait lumineux qui sort de l'eau et suit le sable jusqu'à l'horizon (même relief que le sol : GCOM). Le bivouac reprend ce trait (CAMP, chemin du cairn). */
  /* 08/12/2026 (composition de l'étape 4, demande d'Adri) : les deux chaussures (z ± 1,05) occupent le centre de la flaque ; l'aiguille flotte au premier plan, devant elles (NP0, couchée le long de x, pointe à gauche : TH_0 = π/2), puis, quand elles s'envolent, glisse vers le centre (NP1) avant de tourner et de lancer le chemin */
  const NP0=[-.3,2.15],NP1=[-.4,.35],NLEN=2.1,TRD=new THREE.Vector2(-.8,-1).normalize(),TH_E=Math.atan2(-TRD.x,-TRD.y),TH_0=Math.PI/2,TRL=38;let xK=0,ndlMesh=null,ndlRing=null,trMesh=null;
  /* « La boussole de fortune » (02/12/2026, demande d'Adri : à l'étape 4, la même aiguille que sur tout le parcours, intégrée au décor pour la narration).
     En montagne, une aiguille aimantée posée sur l'eau flotte et indique le nord. Ici : la goutte qui portait l'aiguille tombe dans la flaque ; à l'impact,
     l'aiguille signature (dropNeedle) en ressort, se couche sur l'eau (relK 0 → .2, petite onde à son contact), dérive jusqu'à sa place à l'avant gauche
     en cherchant le nord (oscillation amortie), puis flotte au gré des ondes ; l'ancien reflet peint (ndlMesh) devient son miroitement dans l'eau et le cercle
     fin, le ménisque autour d'elle. Au passage vers le bivouac, c'est elle qui tourne et dont la pointe lance le chemin lumineux (rotation inchangée).
     relK suit le défilement (réversible) ; mouvement réduit et vue statique : posée d'emblée à sa place (relK = 1). */
  let relK=1,relPrev=1,fN=null,fNi=null;const FN_S=2.3;   // longueur de l'aiguille flottante : pointe nord à FN_S × .5 du pivot
  function toPath(k){xK=clamp(k)}
  const advD=()=>reduce?0:14*ease(sm(.58,1,xK));   /* 08/12/2026 : distance parcourue par l'aiguille le long du chemin qu'elle lance (la caméra la suit avec retard : effet de profondeur) */
  function release(k){relK=clamp(k)}
  function buildPath(){
    const C=()=>new THREE.Color();
    const ng=new THREE.PlaneGeometry(1,1);ng.rotateX(-Math.PI/2);
    ndlMesh=new THREE.Mesh(ng,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uN:{value:C()},uS:{value:C()},uA:{value:0},uT:{value:0},uW:{value:1},uSp:{value:0}},
      vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      /* reflet d'eau de l'aiguille (01/12/2026, demande d'Adri : « plus shader ») : la forme est lue à travers l'eau — houle et plis concentriques qui la
         déforment (plus forts quand l'eau bouge, uW, et pendant la rotation, uSp), bords adoucis, léger irisé (chaque canal lu un peu décalé), reflet de
         lumière qui glisse le long de l'aiguille, intensité qui respire avec les plis. Mouvement réduit : uT et uW à 0, image fixe. */
      fragmentShader:'uniform vec3 uN,uS;uniform float uA,uT,uW,uSp;varying vec2 vU;float shp(vec2 p){float d=abs(p.x)/.2+abs(p.y)/.49;return smoothstep(1.,.7,d);}'+
        'void main(){vec2 p=vU-.5;float r=length(p*vec2(2.4,1.)),w=uW+.8*uSp;vec2 q=p;q.x+=sin(p.y*16.+uT*2.1)*.035*w+sin(r*38.-uT*3.2)*.012*w;q.y+=sin(p.x*9.+uT*1.3)*.012*w+sin(r*30.-uT*2.6)*.008*w;'+
        'float ir=.007*(.4+w),ar=shp(q+vec2(ir,0.)),ag=shp(q),ab=shp(q-vec2(ir,0.)),a=max(ag,max(ar,ab));vec3 col=q.y>0.?uN:uS;vec3 c=col*vec3(ar,ag,ab)/max(a,1e-3);'+
        'float gl=exp(-pow((q.y-(fract(uT*.22)*1.4-.7))*9.,2.))*ag;float pv=smoothstep(.06,.025,length(q*vec2(1.,3.)));'+
        'c=mix(c,vec3(.96,.92,.85),pv*.7)+vec3(1.,.96,.88)*gl*.45;float br=1.-.18*w*(.5+.5*sin(r*30.-uT*2.));'+
        'gl_FragColor=vec4(c,(a*.85*br+pv*.4+gl*.25)*uA);}'}));
    ndlMesh.scale.set(.95,1,NLEN);ndlMesh.position.set(NP0[0],.035,NP0[1]);ndlMesh.renderOrder=2;scene.add(ndlMesh);   /* 01/12/2026 : plus large (vue rasante : la largeur était écrasée en un trait) et franchement dans l'eau */
    ndlRing=new THREE.Mesh(new THREE.RingGeometry(.98,1.02,120),new THREE.MeshBasicMaterial({color:0xF3E9DA,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
    ndlRing.rotation.x=-Math.PI/2;ndlRing.position.set(NP0[0],.03,NP0[1]);ndlRing.scale.setScalar(NLEN*.5);ndlRing.renderOrder=2;scene.add(ndlRing);   // cercle fin autour du reflet de l'aiguille (comme une boussole posée sur l'eau)
    fN=new THREE.Group();fNi=dropNeedle();fNi.children.forEach(m=>{m.renderOrder=3});fN.add(fNi);fN.visible=false;scene.add(fN);   // aiguille flottante (couchée : fNi.rotation.x = −π/2, nord vers −z local comme le reflet)
    const tg=new THREE.PlaneGeometry(1,1,1,220);
    trMesh=new THREE.Mesh(tg,new THREE.ShaderMaterial({...TRACE_BLEND,uniforms:{uH:gmat.uniforms.uH,uAmp:gmat.uniforms.uAmp,uP0:{value:new THREE.Vector2()},uD:{value:TRD},uL:{value:TRL},uW:{value:.9},uLen:{value:0},uA:{value:0},uC:{value:C()},uGl:{value:1},uT:{value:0}},
      vertexShader:GCOM+'uniform vec2 uP0,uD;uniform float uL,uW;varying vec2 vU;varying float vS;void main(){float s=uv.y*uL;vec2 c=uP0+uD*s,q=c+vec2(-uD.y,uD.x)*position.x*uW*(1.+s*.02);float bank=smoothstep(.92,2.2,shoreD(c));float y=.05+bank*(uAmp*.42+.12);vU=uv;vS=s;gl_Position=projectionMatrix*viewMatrix*vec4(q.x,y,q.y,1.);}',
      fragmentShader:'uniform vec3 uC;uniform float uL,uLen,uA,uGl,uT;varying vec2 vU;varying float vS;'+TRACE_GLSL+'void main(){vec4 r=trace((vU.x-.5)*2.,vS,uLen,uL,uT,uC,uGl,0.);gl_FragColor=r*(1.-smoothstep(uL*.45,uL,vS))*smoothstep(0.,.5,vS)*uA;}'}));   // trace dans le sable (TRACE_GLSL), plus de barre lumineuse en tête
    trMesh.frustumCulled=false;trMesh.renderOrder=2;scene.add(trMesh);
  }
  function stepPath(l){
    if(!ndlMesh)return;const L=dayK>.5,k=xK,nu=ndlMesh.material.uniforms,tu=trMesh.material.uniforms;
    if(nu.uN.value.userData!==L){nu.uN.value.userData=L;nu.uN.value.setHex(L?NDL_C.lN:NDL_C.dN);nu.uS.value.setHex(L?NDL_C.lS:NDL_C.dS);tu.uC.value.setHex(L?NDL_C.lN:NDL_C.dN);
      tu.uGl.value=L?.55:1}
    /* rotation (01/12/2026, demande d'Adri) : avant d'indiquer la nouvelle direction, l'aiguille tourne deux fois sur elle-même en ralentissant, puis oscille
       et se fixe sur le cap du chemin (TH_E), comme une boussole qui cherche le nord ; pilotée par le défilement (réversible). Mouvement réduit : simple pivot. */
    let th;nu.uSp.value=0;
    if(reduce)th=lerp(TH_0,TH_E,ease(sm(.12,.5,k)));
    else{const s1=sm(.10,.40,k),sp=1-Math.pow(1-s1,3),tot=(TH_E-TH_0)+2*Math.PI*2,q=clamp((k-.36)/.16);
      th=TH_0+.07*Math.sin(tNow*.5)*(1-s1)+tot*sp+(q>0&&q<1?.35*Math.exp(-5*q)*Math.sin(q*Math.PI*5):0);nu.uSp.value=Math.sin(Math.PI*s1)}
    /* boussole de fortune : sortie de la goutte, bascule sur l'eau, dérive en cherchant le nord, flottaison */
    const rk=relK,e1=ease(sm(0,.2,rk)),e2=ease(sm(.14,1,rk)),ke=reduce?1:ease(sm(.06,.34,k)),px0=lerp(lerp(0,NP0[0],e2),NP1[0],ke),pz0=lerp(lerp(0,NP0[1],e2),NP1[1],ke),ad=advD(),px=px0+TRD.x*ad,pz=pz0+TRD.y*ad,wv=reduce?0:1-sm(0,.4,k);
    const seek=reduce?0:.6*Math.exp(-4.2*rk)*Math.cos(rk*11)*(1-sm(.8,1,rk));   // la boussole « cherche » : oscillations amorties autour de son cap
    const head=lerp(0,th+seek,ease(sm(0,.24,rk)));   // dans la goutte elle faisait face à la caméra (cap 0) ; couchée, elle prend son cap
    if(!reduce&&relPrev<.2&&rk>=.2)ripple(px,pz,.55);relPrev=rk;   // contact avec l'eau
    const dz=reduce?0:sm(.93,1,k);   /* fondu final seulement (08/12/2026) : l'aiguille a quitté l'eau et s'éloigne sur le chemin ; le bivouac la reprend */   /* passage au bivouac : une fois le chemin lancé depuis sa pointe, l'aiguille se fond dans l'eau (s'enfonce, rétrécit, s'efface) ; le chemin continue sans elle, et la caméra rasante ne la survole plus */
    if(fN){fN.visible=rk>.002&&dz<.99;fN.position.set(px,.035-.07*(1-e1)+(ad>0?.05+sm(.95,1.7,Math.hypot(px/RX,pz/RZ))*(tu.uAmp.value*.42+.12):0)+(reduce?0:.012*Math.sin(tNow*1.35)*wv),pz);fN.rotation.set(reduce?0:.035*Math.sin(tNow*1.05)*wv,head,reduce?0:.03*Math.sin(tNow*.9+1)*wv,'YXZ');
      fNi.rotation.x=lerp(0,-Math.PI/2,e1);fN.scale.setScalar(FN_S*lerp(.2,1,ease(sm(0,.28,rk))));needleTheme(fNi,L,1-dz);
      fNi.children[0].material.color.multiplyScalar(.58);fNi.children.forEach(m=>{m.material.envMapIntensity*=.5})}   // la lumière dorée de la flaque (rimL) virait la laque au jaune : teinte et reflets atténués pour cette scène
    ndlMesh.position.set(px0,.03,pz0);ndlMesh.rotation.y=head;ndlMesh.scale.set(1.15,1,FN_S*1.06);nu.uT.value=reduce?0:tNow;nu.uW.value=wv;   // miroitement : le reflet de l'aiguille, troublé par l'eau, net quand la flaque se calme
    nu.uA.value=sm(.1,.4,rk)*(L?.34:.3)*(1+.25*sm(0,.3,k))*(1-sm(.58,.68,k));
    if(ndlRing){ndlRing.position.set(px0,.03,pz0);ndlRing.material.color.setHex(L?0x6B5646:0xF3E9DA);ndlRing.material.opacity=0}   // ménisque autour de l'aiguille : reste pendant la rotation (repère), puis s'efface une fois l'aiguille fixée
    tu.uP0.value.set(NP1[0]+TRD.x*FN_S*.5,NP1[1]+TRD.y*FN_S*.5);   // le trait part de la pointe nord de l'aiguille flottante
    tu.uT.value=reduce?0:tNow;const e=sm(reduce?.45:.52,1,k);tu.uLen.value=TRL*e*e*(3-2*e);tu.uA.value=(reduce?sm(.42,.5,k):sm(.5,.58,k))*(L?.9:1);trMesh.visible=k>(reduce?.42:.5);   // le trait part une fois l'aiguille stabilisée (fin de l'oscillation à k ≈ .52)
  }
  function rainRipple(){if(xK>.05)return;const a=Math.random()*6.283,r=Math.sqrt(Math.random())*.85;ripple(Math.cos(a)*RX*r,Math.sin(a)*RZ*r,.35)}
  function burst(x,z,amp){
    let n=Math.round(40*Math.min(amp,1.7)*[1,.55,.3][QC.tier]),i=0;
    for(const pt of PARTS){ if(pt.life<=0&&n>0){spawn(pt,x,z,amp);n--} }
    while(n>0&&PARTS.length<NP){const pt={life:0};PARTS.push(pt);spawn(pt,x,z,amp);n--}
  }
  function spawn(p,x,z,amp){
    const side=Math.random()<.5?-1:1,sp=(1.6+Math.random()*3.4)*Math.sqrt(amp);
    p.x=x+(Math.random()-.5)*.5;p.y=.06;p.z=z+(Math.random()-.5)*.4;
    p.vx=side*sp+(Math.random()-.5)*1.4;p.vz=(Math.random()-.5)*3;p.vy=3.2+Math.random()*4.4;
    p.life=1.7;p.size=.05+Math.random()*.1;p.id=Math.random()*50;
  }
  function impact(x,z,amp){fluidDrop(x,z,.7*amp,2.4);ripple(x,z,amp);ripple(x,z,amp*.6);RIP[RIP.length-1].t=-.12;burst(x,z,amp);splashSound();haptic(12)}
  function impactScreen(cx,cy,amp){const p=screenToWorld(cx,cy);if(p)impact(p.x,p.z,amp)}
  /* --- pas : deux pieds en alternance, pilotés par le défilement --- */
  function pose(l,dt,still){
    const phi=l*8;
    shoes.forEach((s,f)=>{
      const u=((phi*.5-f*.5)%1+1)%1;let lift=0,xo,pitch=0;
      if(u<.5){const t=u/.5;lift=Math.sin(Math.PI*t)*1.45;xo=-.45+.9*(1-Math.cos(Math.PI*t))/2;pitch=-.42*Math.sin(Math.PI*t)}
      else{const t=(u-.5)/.5;xo=.45-.9*t}
      s.position.x=xo+(f?.35:-.35);s.position.y=lift;s.rotation.z=pitch;
      const m=mirrors[f];m.position.set(s.position.x,-lift,s.position.z);m.rotation.z=-pitch;   // dans mirG (paire en miroir par rapport à l'eau)
      {const c=contacts[f],k=1-Math.min(1,lift/1.45);c.position.set(s.position.x+.15,0,s.position.z);c.scale.setScalar(1+lift*.45);c.material.opacity=(dayK>.5?.55:.65)*k*k*entryK*entryK*(1-liftK)}
      if(!still&&dt>0){
        const pu=prevU[f];
        if(pu<.5&&u>=.5&&u-pu<.3){impact(pair.position.x+s.position.x+.6,s.position.z,1)}
      }
      prevU[f]=u;
    });
    pair.rotation.y+=(((reduce?0:mx)*.35+.12)-pair.rotation.y)*(dt>0?1-Math.exp(-dt*5):1);
    pair.rotation.x=(reduce?0:my)*.06;
    mirG.position.set(pair.position.x,-pair.position.y,pair.position.z);mirG.rotation.set(-pair.rotation.x,pair.rotation.y,0);   // reflet : symétrique de la paire par rapport à l'eau (y = 0)
    contactG.position.set(pair.position.x,.012,pair.position.z);contactG.rotation.y=pair.rotation.y;
  }
  /* --- gouttelettes en suspension (InstancedMesh) : près du centre d'une zone cible, le temps de la goutte ralentit de façon exponentielle (easeOutExpo sur la distance) ; le curseur proche la soulève très lentement et la fait onduler. Coupé sous prefers-reduced-motion. --- */
  const ND=[80,56,32][QC.tier],ZR=2.6,dummy=new THREE.Object3D(),DROPS=[],NSP=[44,32,20][QC.tier],SPL=[];let dropMesh=null,splMesh=null,splMat=null,splI=0;
  function dropInit(){
    /* larmes d'eau, comme les gouttes du début de la séquence (24/11/2026, demande d'Adri) : forme de larme (bas rond, pointe en haut), eau brillante
       (reflets des lumières de la scène), chute lente ; avant : petites sphères 6 × 4 d'une couleur unie, étirées en traits */
    const m=new THREE.MeshPhongMaterial({color:0x2A6F8C,specular:0xffffff,shininess:120,transparent:true,opacity:.75,depthWrite:false});
    const tp=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;tp.push(new THREE.Vector2(Math.max(.001,Math.cos(a)),Math.sin(a)))}
    for(let i=1;i<=8;i++){const t=i/8;tp.push(new THREE.Vector2(Math.max(.001,(1-t)*(1-t)*.98),t*2.2))}   // profil : demi-sphère puis pointe effilée
    const tg=new THREE.LatheGeometry(tp,14);
    dropMesh=new THREE.InstancedMesh(tg,m,ND);dropMesh.frustumCulled=false;dropMesh.renderOrder=3;dropMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);dropMesh.count=0;scene.add(dropMesh);
    for(let i=0;i<ND;i++)DROPS.push({x:0,y:0,zz:0,v:0,r:0,id:Math.random()*50,age:0});
    // impacts dans la flaque : anneaux plats qui s'élargissent et s'effacent (un par goutte qui touche l'eau), en plus des ondes du shader d'eau
    const sg=new THREE.RingGeometry(.62,1,24);sg.rotateX(-Math.PI/2);sg.setAttribute('aLife',new THREE.InstancedBufferAttribute(new Float32Array(NSP),1));
    splMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uCol:{value:new THREE.Color(0x2A6F8C)}},
      vertexShader:'attribute float aLife;varying float vL;void main(){vL=aLife;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:'uniform vec3 uCol;varying float vL;void main(){gl_FragColor=vec4(uCol,pow(1.-vL,1.6)*.85);}'});
    splMesh=new THREE.InstancedMesh(sg,splMat,NSP);splMesh.frustumCulled=false;splMesh.renderOrder=3;splMesh.count=0;splMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(splMesh);
    for(let i=0;i<NSP;i++)SPL.push({x:0,z:0,t:1});
    DROPS.forEach(d=>dropSpawn(d,true));
  }
  /* pluie : flux rapide et dense sur toute la flaque (vitesse constante comme le dernier cairn, `RAIN`), le curseur en ralentit le temps autour de lui */
  function dropSpawn(d,seed){d.x=(Math.random()*2-1)*(RX+1.6);d.zz=(Math.random()*2-1)*(RZ+1.1);d.y=seed?Math.random()*4.6:3.6+Math.random()*1;d.v=11+Math.random()*3;d.r=.008+Math.random()*.006;d.age=0}
  const easeOutExpo=x=>1-Math.exp(-2.2*x*x);   // courbe exponentielle douce : le temps ralentit sur tout le rayon (easeOutExpo pur saturait à 1 dès 30 % du rayon)
  function stepDrops(dt){
    if(!dropMesh)return;
    if(reduce){dropMesh.count=0;splMesh.count=0;return}
    dt=Math.min(dt,.05);const k=busy?0:1;
    {const D=dayK>.5;dropMesh.material.color.set(D?0x1F536A:0x7A909E);dropMesh.material.emissive.set(D?0x0A2430:0x12181C);dropMesh.material.opacity=(D?.8:.6)*(closeK<1?sm(.35,.9,closeK):1)*(1-sm(0,.3,xK))}   /* 27/11/2026 : au raccord en gros plan, la pluie de la carte s'est éteinte (rainR .33 → .385) et celle de la flaque ne revient qu'avec le recul : pendant le fondu, la goutte héroïne est seule dans les deux images */   /* teinte calée sur les larmes de la carte (RAIN.dmat) telles qu'elles apparaissent à l'écran : l'éclairage de l'étape 4 est plus fort, la couleur de base est donc plus sombre (26/11/2026) */
    {const kk=Math.min(1,dt*10);curV.x+=(curT.x-curV.x)*kk;curV.y+=(curT.y-curV.y)*kk;curV.z+=(curT.z-curV.z)*Math.min(1,dt*9)}
    {trailAcc+=dt;if(trailAcc>.07){trailAcc=0;if(curV.z>.05){TRAIL.unshift({x:curV.x,z:curV.y,a:0});if(TRAIL.length>6)TRAIL.pop()}}   // courbes de niveau : la lueur suit le curseur et s'éteint derrière lui
     TRAIL.forEach(t=>{t.a+=dt});for(let i=0;i<6;i++){const t=TRAIL[i],b=trailBuf[i];if(!t){b.z=0;continue}b.x=t.x;b.y=t.z;b.z=Math.max(0,curV.z*Math.exp(-t.a*2.4)*(i===0?1:.85))}
     gmat.uniforms.uTopo.value=entryK*(1-xK)}   // courbes : avec la scène, retirées pendant le passage au bivouac
    const cs=Math.max(0,curV.z)*entryK*entryK;let n=0;   /* le ralentissement au curseur n'arrive qu'avec les chaussures (entryK) : pendant le fondu avec la carte, la pluie tombe comme celle de la carte (26/11/2026) */
    // ralentissement GLOBAL : plus le curseur approche d'une zone cible (±2,6), plus toute la pluie ralentit (courbe exponentielle sur la distance au centre de la zone la plus proche)
    const dz=Math.min(Math.hypot(curV.x-2.6,curV.y),Math.hypot(curV.x+2.6,curV.y)),gz=cs*Math.exp(-dz*dz/(2*7*7)),G=(1-.8*gz)*(1-.12*cs)*(1-.9*calmK);   // toutes les gouttes : bulle de 9 u autour du curseur (couvre toute la flaque), ralentissement global de 20 % dès que le curseur est sur la scène, jusqu'à ~16 % du débit sur une zone
    for(const d of DROPS){
      // temps de la goutte : bulle autour du curseur (distance au curseur, courbe exponentielle) ; loin du curseur, plein débit
      const cd=Math.hypot(d.x-curV.x,d.zz-curV.y,(d.y-.8)*.35),ts=1-cs*(1-(.025+.975*easeOutExpo(Math.min(1,cd/14)))),pr=cs*Math.exp(-cd*cd/2.4);
      const tg=ts*G;d.y-=d.v*tg*dt*.3;d.age+=dt;   // chute lente (×0,3) : des larmes visibles, comme au début de la séquence
      d.y+=.3*pr*dt;d.x+=Math.sin(tNow*.8+d.id)*.18*pr*dt;d.zz+=Math.cos(tNow*.65+d.id*1.7)*.18*pr*dt;   // élévation et dérive organique près du curseur
      if(d.y<=0){if(Math.hypot(d.x/RX,d.zz/RZ)<.95){const q=SPL[splI++%NSP];q.x=d.x;q.z=d.zz;q.t=0;if(Math.random()<.4)ripple(d.x,d.zz,.2);fluidDrop(d.x,d.zz,.1,1)}dropSpawn(d,false);continue}   // impact : anneau + onde d'eau

      if(d.age>20){dropSpawn(d,false);continue}
      const sq=1+tg*.6,sz=d.r*k*2;   // larme à peine étirée en chute, ronde quand le temps se fige (plus de trait) ; taille proche des larmes du début de la séquence
      dummy.position.set(d.x,d.y,d.zz);dummy.scale.set(sz,sz*sq,sz);dummy.updateMatrix();dropMesh.setMatrixAt(n++,dummy.matrix);
    }
    dropMesh.count=n;dropMesh.instanceMatrix.needsUpdate=true;
    {const lf=splMesh.geometry.attributes.aLife;let m=0;splMat.uniforms.uCol.value.set(dayK>.5?0x2A6F8C:0xCFEFFF);
      for(const q of SPL){if(q.t>=1)continue;q.t+=dt/.65;if(q.t>=1)continue;const e=1-Math.pow(1-q.t,2),sc=(.05+.34*e)*k;
        dummy.position.set(q.x,.045,q.z);dummy.scale.set(sc,1,sc);dummy.updateMatrix();splMesh.setMatrixAt(m,dummy.matrix);lf.array[m++]=q.t}
      splMesh.count=m;splMesh.instanceMatrix.needsUpdate=true;lf.needsUpdate=true}
  }
  /* Flaque fluide (01/12/2026, brief « effets fluides et shader, uniquement aux bons endroits » : la flaque est LE moment où l'on découvre l'effet).
     Hauteur de l'eau sur une grille 128 × 72 couvrant la flaque, équation des ondes (60 pas / s, amortissement ,986), envoyée au shader du sol (uFl).
     Le curseur laisse un sillage (gouttes le long de son trajet, selon sa vitesse) ; les gouttes de pluie, les pas et les impacts y font des ronds ;
     les ondes se propagent, rebondissent et s'entrecroisent. Rien sous mouvement réduit (uFlK = 0). */
  const FLW=128,FLH=72,FLX=RX*1.12,FLZ=RZ*1.15;let flA=new Float32Array(FLW*FLH),flB=new Float32Array(FLW*FLH),flTex=null,flAcc=0,flPrev=null;
  function fluidTex(){const d=new Uint8Array(FLW*FLH*4);for(let i=0;i<FLW*FLH;i++){d[i*4]=128;d[i*4+3]=255}flTex=new THREE.DataTexture(d,FLW,FLH,THREE.RGBAFormat);flTex.magFilter=flTex.minFilter=THREE.LinearFilter;flTex.needsUpdate=true;return flTex}
  function fluidDrop(x,z,amp,rad){
    if(reduce||!flTex)return;const cx=(x/FLX*.5+.5)*(FLW-1),cz=(z/FLZ*.5+.5)*(FLH-1),R=Math.max(.8,rad),R2=R*R;
    for(let j=Math.max(1,Math.floor(cz-R*2));j<=Math.min(FLH-2,Math.ceil(cz+R*2));j++)for(let i=Math.max(1,Math.floor(cx-R*2));i<=Math.min(FLW-2,Math.ceil(cx+R*2));i++){const q=((i-cx)*(i-cx)+(j-cz)*(j-cz))/R2;if(q<4)flA[j*FLW+i]-=amp*Math.exp(-q*1.5)}}
  function fluidStep(dt){
    if(reduce||!flTex)return;
    if(ptrT.z>0){const x=ptrT.x,z=ptrT.y;if(flPrev){const dx=x-flPrev[0],dz=z-flPrev[1],d=Math.hypot(dx,dz);if(d>.015){const n=Math.min(10,Math.ceil(d/.1)),a=Math.min(.55,d*1.8)/n;for(let k=1;k<=n;k++)fluidDrop(flPrev[0]+dx*k/n,flPrev[1]+dz*k/n,a,1.5)}}flPrev=[x,z]}else flPrev=null;   // sillage du curseur
    flAcc+=Math.min(dt,.1);let n=0;
    while(flAcc>=1/60&&n<3){flAcc-=1/60;n++;for(let j=1;j<FLH-1;j++){const o=j*FLW;for(let i=1;i<FLW-1;i++){const k=o+i;flB[k]=((flA[k-1]+flA[k+1]+flA[k-FLW]+flA[k+FLW])*.5-flB[k])*.986}}const t=flA;flA=flB;flB=t}
    if(n){const d=flTex.image.data;for(let k=0;k<FLW*FLH;k++){const v=128+flA[k]*90;d[k*4]=v<0?0:v>255?255:v}flTex.needsUpdate=true}}
  function stepSim(dt){
    for(let i=RIP.length-1;i>=0;i--){RIP[i].t+=dt;if(RIP[i].t>2.6)RIP.splice(i,1)}
    let k=0;
    PARTS.forEach((p,i)=>{
      if(p.life>0){p.life-=dt;p.vy-=13*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
        if(p.y<0&&p.vy<0){p.life=0;if(Math.random()<.25)ripple(p.x,p.z,.3)}}
      const a=p.life>0?Math.min(1,p.life*2.5):0;
      pPos[i*3]=p.x||0;pPos[i*3+1]=p.life>0?p.y:-100;pPos[i*3+2]=p.z||0;
      pSize[i]=(p.size||0)*(1+.5*Math.sin(tNow*9+(p.id||0)));pAl[i]=a;
    });
    pGeo.attributes.position.needsUpdate=true;pGeo.attributes.size.needsUpdate=true;pGeo.attributes.alpha.needsUpdate=true;
    stepDrops(dt);
  }
  /* 04 → 05 cinématique (01/12/2026) : la foulée s'achève, la paire s'élève et sort du cadre par le haut ; au départ, une dernière onde concentrique part du centre
     de la flaque, qui se rétracte (uDry) pendant que le reflet de l'aiguille devient le chemin. Piloté par xK (défilement, réversible) ; rien sous mouvement réduit. */
  let liftK=0,liftPrev=0;
  function update(l,dt,still){
    if(!ok)return;
    liftK=reduce?0:Math.pow(sm(.16,.62,xK),1.6);pair.position.y+=liftK*ENTRY_H*1.3;
    if(!reduce&&dt>0&&liftPrev<.02&&liftK>=.02){ripple(0,0,1.4);ripple(0,0,.8);RIP[RIP.length-1].t=-.25;fluidDrop(0,0,1.1,3.2)}   /* une onde concentrique seulement (pas de gerbe ni de son : la foulée s'achève, elle ne frappe pas) */liftPrev=liftK;
    gmat.uniforms.uDry.value=reduce?0:sm(.3,.9,xK);
    pose(l,dt,still);stepSim(dt);fluidStep(still?0:dt);placeCam(dt);
    if(mirG&&liftK>.3)mirG.visible=false;   /* la paire quitte le cadre : son reflet (semelles claires) restait dans l'eau comme une tache blanche */
    pair.updateMatrixWorld(true);
    shoes.forEach((s,i)=>{const L=s.userData.lamp;if(!L)return;tmpV.set(L.p[0],L.p[1],L.p[2]);s.localToWorld(tmpV);lampP[i].copy(tmpV);lampL[i].position.copy(tmpV);s.getWorldQuaternion(tmpQ);lampD[i].set(L.d[0],L.d[1],L.d[2]).applyQuaternion(tmpQ).normalize()});
    if(liftK>0)lampP.forEach(v=>{v.y+=liftK*40});   /* 04 → 05 : la paire s'élève, ses lampes ne doivent plus éclairer l'eau (le cône s'élargissait en une grande tache blanche de nuit) : faisceau éloigné, éteint par l'atténuation */
    ripBuf.fill(0);for(let i=0;i<8;i++)ripBuf[i*4+2]=-1;
    RIP.slice(-8).forEach((r,i)=>{ripBuf[i*4]=r.x;ripBuf[i*4+1]=r.z;ripBuf[i*4+2]=r.t;ripBuf[i*4+3]=r.a});
    {const kk=Math.min(1,dt*10);ptrV.x+=(ptrT.x-ptrV.x)*kk;ptrV.y+=(ptrT.y-ptrV.y)*kk;ptrV.z+=((reduce?0:ptrT.z)-ptrV.z)*Math.min(1,dt*6)}
    gmat.uniforms.uT.value=tNow;stepPath(l);
    const refK=0;mirMats.forEach(m=>{m.opacity=MIR_A});{const D=dayK;MIR_U.uMirC.value.setRGB(lerp(.10,.55,D),lerp(.14,.66,D),lerp(.20,.74,D));MIR_U.uMirK.value=lerp(.3,.2,D);if(!reduce)MIR_U.uMirT.value=tNow}   // reflet : teinte de l'eau (nuit plus sombre et plus marquée), ondulation   // survol / focus de « Le Randonneur » : le reflet devient plus net (26/11/2026)
    {const tg=theme==='light'?1:0;dayK+=(tg-dayK)*Math.min(1,dt*5+(still?1:0));if(Math.abs(tg-dayK)<.005)dayK=tg;gmat.uniforms.uDay.value=dayK;hemiL.intensity=.6+.5*dayK;keyL.intensity=1.1+.4*dayK;rimL.intensity=(1.5+.8*dayK)*(1+.35*refK);   // de jour le fond sable est très clair : la chaussure reçoit plus de lumière pour ne pas paraître sombre et plate
         // flaque de jour : eau claire, lignes de niveau et anneaux en encre
      inv.forEach(r=>{const L=dayK>.5;if(r.material.userData.L!==L){r.material.userData.L=L;r.material.blending=L?THREE.NormalBlending:THREE.AdditiveBlending;r.material.color.set(L?0xB23F27:0xE26D3B);r.material.needsUpdate=true;const fx=r.userData.fx;if(fx)[fx.halo].forEach(m=>{m.material.blending=L?THREE.NormalBlending:THREE.AdditiveBlending;m.material.color.set(L?0x2A6F8C:0xCFEFFF);m.material.needsUpdate=true})}})}
    inv.forEach((r,i)=>{const fx=r.userData.fx;if(!fx)return;const k=busy?0:1,L=dayK>.5,se=$(i?'#sideR':'#sideL'),hv=se&&se.matches(':hover,:focus-visible')?1:0;   // survol ou focus de la zone : le halo se renforce (retour visuel)
      fx.hv=(fx.hv||0)+(hv-(fx.hv||0))*Math.min(1,dt*8);
      if(!reduce&&!busy&&xK<.05){fx.nr=(fx.nr===undefined?i*1.4:fx.nr)-dt;if(fx.nr<=0){const hw=hv&&i===1;fx.nr=hw?1.1:3.4;ripple(r.position.x+(Math.random()-.5)*.4,(Math.random()-.5)*.4,hw?.42:.2)}}   // vraies ondes dans le shader d'eau (reflets du ciel qui se déforment) : au repos toutes les ~3 s, au survol / focus toutes les ~1 s, plus marquées   // halo qui respire et trois ondes décalées (≈ 3 s) ; mouvement réduit : halo fixe, une onde figée
      fx.halo.material.opacity=k*((reduce?.1:.07+.04*Math.sin(tNow*1.4+i*2))*(L?1.8:1)+.1*fx.hv);   // voile d'eau translucide
      {const fv=se&&se.matches(':focus-visible')?1:0;fx.fv=(fx.fv||0)+(fv-(fx.fv||0))*Math.min(1,dt*10);const mm=fx.foc.material;
        if(mm.userData.L!==L){mm.userData.L=L;mm.blending=THREE.NormalBlending;mm.color.set(L?0x12222B:0xF2EEE6);mm.needsUpdate=true}   // encre de jour, clair de nuit : ≥ 3:1 sur l'eau
        mm.opacity=k*fx.fv*.95;fx.foc.scale.setScalar(.8)}});
    renderer.render(scene,cam);
  }
  function setQuality(t){
    if(!ok)return;renderer.setPixelRatio(Math.min(devicePixelRatio,QDPR()));
    mirrors.forEach(m=>m.visible=t<2);
    [pair,...mirrors].forEach(r=>r.traverse(o=>{if(o.userData&&o.userData.bead)o.visible=t===0}));
    resize();
  }
  /* stèle floue en fond (19/11/2026) : image et plan fournis par la carte (PARC.steleShot), coordonnées de la flaque ; elle reste derrière la
     paire (test de profondeur), dessinée après le sol transparent ; décorative comme tout le canvas */
  let bdMesh=null,bdPend=null;
  function backdrop(c,s){bdPend={c,s};bdApply()}
  function bdApply(){if(!ok||!bdPend)return;const {c,s}=bdPend;bdPend=null;
    if(!bdMesh){bdMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));bdMesh.renderOrder=2;scene.add(bdMesh)}
    const m=bdMesh.material;if(m.map)m.map.dispose();m.map=new THREE.CanvasTexture(c);m.needsUpdate=true;
    bdMesh.position.set(s.p[0],s.p[1],s.p[2]);bdMesh.quaternion.set(s.q[0],s.q[1],s.q[2],s.q[3]);bdMesh.scale.set(s.w,s.h,1);m.opacity=s.o==null?1:s.o}
  return {ready:()=>ok,ensure,update,resize,sleep(){if(ok)renderer.setSize(1,1,false)},impactScreen,rippleScreen,pointer,cursor,calm,rainRipple,layoutZones,setQuality,entry,backdrop,waterline,horizon,heroDrop,closeUp,toPath,release,dispose(){if(ok)try{renderer.forceContextLoss();renderer.dispose()}catch(e){}}};
})();

/* ---------- Bivouac 3D : feu de camp, montre GPS, carnet, tasse ---------- */
const OK_THREE_COLOR=()=>THREE_OK?new THREE.Color():null;
const CAMP=(()=>{
  if(!THREE_OK)return {ready:()=>false,ensure(){},update(){},resize(){},sleep(){},stoke(){},setQuality(){},dispose(){}};
  const cv=$('#campCanvas'),sky4=$('#sky4');
  let renderer,scene,cam,ok=false,failed=false,light,logMat,ember,flames=[],bloom,fSys,sSys,mSys,qm=1,stokeT=0,stokeV=0,wind=0,acc={f:0,s:0,m:0,u:0};
  let hemi,fillL,moonL,sunL,capM,groundM,dayC=0,fireK=1;   // jour : dayC 0 (nuit, feu allumé) → 1 (jour, feu éteint)
  const _ca=OK_THREE_COLOR(),_cb=OK_THREE_COLOR();
  const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
  function tex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep,rep);t.anisotropy=4;return t}
  function sdRnd(sd){return()=>{sd=(sd*16807)%2147483647;return sd/2147483647}}
  const mossTex=()=>tex(512,512,(x,w,h)=>{
    x.fillStyle='#1F2F19';x.fillRect(0,0,w,h);const r=sdRnd(5);
    for(let i=0;i<140;i++){x.fillStyle=['rgba(52,84,36,.55)','rgba(68,104,44,.45)','rgba(14,22,10,.5)'][i%3];x.beginPath();x.arc(r()*w,r()*h,8+r()*30,0,6.283);x.fill()}
    for(let i=0;i<5000;i++){x.fillStyle=r()<.5?'rgba(96,140,62,.35)':'rgba(10,14,8,.4)';x.fillRect(r()*w,r()*h,1+r()*2,1+r()*3)}
    x.strokeStyle='rgba(90,62,34,.45)';x.lineWidth=1;for(let i=0;i<260;i++){const px=r()*w,py=r()*h,a=r()*6.283;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*10,py+Math.sin(a)*10);x.stroke()}
    for(let i=0;i<40;i++){x.fillStyle='rgba(120,118,108,.55)';x.beginPath();x.ellipse(r()*w,r()*h,3+r()*6,2+r()*4,r()*3,0,6.283);x.fill()}},7);

  const sandTex=()=>tex(1024,1024,(X)=>{X.scale(2,2);const x=X,w=512,h=512;   // sable du bivouac : mêmes teintes que le sol de Persévérer (sable clair de jour), dunes douces, grain fin
    x.fillStyle='#BDB09C';x.fillRect(0,0,w,h);const r=sdRnd(9);
    for(let i=0;i<70;i++){const px=r()*w,py=r()*h,rr=50+r()*110,c=r()<.5?'rgba(120,104,84,.16)':'rgba(240,228,205,.2)';   // grandes ondulations : casse la répétition (dessinées aussi de l'autre côté du bord)
      [[0,0],[-w,0],[w,0],[0,-h],[0,h]].forEach(([ox,oy])=>{const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,rr);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px+ox-rr,py+oy-rr,rr*2,rr*2)})}
    for(let i=0;i<9000;i++){x.fillStyle=r()<.5?'rgba(255,246,228,.22)':'rgba(96,80,60,.22)';x.fillRect(r()*w,r()*h,1,1)}   // grain
    for(let i=0;i<160;i++){const px=r()*w,py=r()*h,rr=1.5+r()*3;x.fillStyle=`rgba(${120+r()*40|0},${106+r()*34|0},${88+r()*30|0},.55)`;x.beginPath();x.ellipse(px,py,rr,rr*.7,r()*3,0,6.283);x.fill()}   // petits cailloux
  },6);
  const fabricTex=(base,rep)=>tex(256,256,(x,w,h)=>{   // toile technique : trame serrée, bruit fin
    x.fillStyle=base;x.fillRect(0,0,w,h);const r=sdRnd(21);
    for(let i=0;i<9000;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.13)';x.fillRect(r()*w,r()*h,1,2)}
    x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=1;for(let i=0;i<w;i+=3){x.beginPath();x.moveTo(i+.5,0);x.lineTo(i+.5,h);x.stroke()}for(let i=0;i<h;i+=3){x.beginPath();x.moveTo(0,i+.5);x.lineTo(w,i+.5);x.stroke()}
  },rep||2);
  const barkTex=()=>tex(128,256,(x,w,h)=>{x.fillStyle='#3A2A1E';x.fillRect(0,0,w,h);const r=sdRnd(31);
    for(let i=0;i<260;i++){x.strokeStyle=`rgba(${r()<.5?'18,10,6':'110,84,58'},${.18+r()*.3})`;x.lineWidth=1+r()*2.5;const px=r()*w;x.beginPath();x.moveTo(px,r()*h);x.lineTo(px+(r()-.5)*8,r()*h);x.stroke()}},1);
  const ringTex=()=>tex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#D9B98A');g.addColorStop(1,'#B8935F');x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let i=1;i<14;i++){x.strokeStyle=`rgba(90,58,28,${.25+.2*(i%2)})`;x.lineWidth=1;x.beginPath();x.arc(64+(i%3-1),64,i*4.4,0,6.283);x.stroke()}
    x.strokeStyle='rgba(60,36,16,.55)';x.beginPath();x.moveTo(64,64);x.lineTo(64+30,64-22);x.stroke();x.strokeStyle='rgba(40,26,14,.8)';x.lineWidth=3;x.beginPath();x.arc(64,64,62,0,6.283);x.stroke()},1);

  function gravelMaps(t){   // relief et brillance du gravier déduits de la texture : normal map marquée + roughness map (cailloux clairs plus lisses, donc reflets rasants du feu)
    const c=t.image,w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,H=new Float32Array(w*h);
    for(let i=0;i<w*h;i++)H[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
    const N=document.createElement('canvas'),R=document.createElement('canvas');N.width=R.width=w;N.height=R.height=h;
    const nx=N.getContext('2d'),rx=R.getContext('2d'),ni=nx.createImageData(w,h),ri=rx.createImageData(w,h),S=7;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,dx=H[y*w+(x+1)%w]-H[y*w+(x-1+w)%w],dy=H[((y+1)%h)*w+x]-H[((y-1+h)%h)*w+x];
      let a=-dx*S,b=dy*S,l=Math.hypot(a,b,1);a/=l;b/=l;const n=1/l;
      ni.data[i*4]=(a*.5+.5)*255;ni.data[i*4+1]=(b*.5+.5)*255;ni.data[i*4+2]=(n*.5+.5)*255;ni.data[i*4+3]=255;
      const v=H[i],q=Math.min(1,Math.max(0,(v-.12)/.28)),rg=(.96-.62*q*q*(3-2*q))*255;ri.data[i*4]=ri.data[i*4+1]=ri.data[i*4+2]=rg;ri.data[i*4+3]=255}
    nx.putImageData(ni,0,0);rx.putImageData(ri,0,0);
    const mk=cv=>{const tt=new THREE.CanvasTexture(cv);tt.wrapS=tt.wrapT=THREE.RepeatWrapping;tt.repeat.copy(t.repeat);tt.anisotropy=4;return tt};
    return {normal:mk(N),rough:mk(R)};
  }
  function logGeo(len,r,sd){   // bûche irrégulière : section bosselée, léger fléchissement, coupes obliques et inégales
    const g=new THREE.CylinderGeometry(r,r*1.05,len,18,10),p=g.attributes.position,rn=sdRnd(sd*13+7),ph=[rn()*6,rn()*6,rn()*6];
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+.09*Math.sin(a*3+ph[0]+y*4)+.06*Math.sin(a*7+ph[1]-y*9)+.05*Math.sin(y*6+ph[2]);
      let yy=y;if(Math.abs(y)>len/2-1e-4)yy+=(y>0?1:-1)*(x*.07+.012*Math.sin(a*5+ph[0]));
      p.setXYZ(i,x*k+Math.sin(y*3+ph[1])*.012,yy,z*k)}
    g.computeVertexNormals();return g;
  }
  const charTex=(emis)=>tex(256,256,(x,w,h)=>{   // bois brûlé : écailles de charbon noires, fissures qui rougeoient (carte émissive)
    x.fillStyle=emis?'#000':'#1B1411';x.fillRect(0,0,w,h);const r=sdRnd(emis?61:62);
    if(!emis){for(let i=0;i<500;i++){const g=14+r()*30|0;x.fillStyle=`rgba(${g+8},${g+4},${g},.8)`;x.fillRect(r()*w,r()*h,3+r()*10,2+r()*5)}}
    x.lineCap='round';for(let i=0;i<70;i++){let px=r()*w,py=r()*h,a=r()*6.283;x.strokeStyle=emis?`rgba(255,${90+r()*70|0},20,${.55+r()*.45})`:'rgba(0,0,0,.7)';x.lineWidth=emis?1+r()*2.2:1+r()*2;x.beginPath();x.moveTo(px,py);for(let k=0;k<7;k++){a+=(r()-.5)*1.1;px+=Math.cos(a)*(6+r()*10);py+=Math.sin(a)*(6+r()*10);x.lineTo(px,py)}x.stroke()}
  },1);
  const glowTex=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,170,80,.9)');g.addColorStop(.25,'rgba(255,120,30,.45)');g.addColorStop(.6,'rgba(220,70,10,.12)');g.addColorStop(1,'rgba(160,30,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)};
  const watchScreen=()=>tex(256,256,(x,w,h)=>{   // écran de montre GPS : tracé, altitude
    x.fillStyle='#07150F';x.fillRect(0,0,w,h);
    x.strokeStyle='rgba(120,230,190,.22)';x.lineWidth=1;for(let k=1;k<7;k++){x.beginPath();for(let a=0;a<=60;a++){const th=a/60*6.283,rr=18*k*(1+.12*Math.sin(3*th+k*.5));a?x.lineTo(150+rr*Math.cos(th)*1.1,92+rr*Math.sin(th)*.8):x.moveTo(150+rr*Math.cos(th)*1.1,92+rr*Math.sin(th)*.8)}x.closePath();x.stroke()}
    x.strokeStyle='#E8864A';x.lineWidth=4;x.lineJoin='round';x.beginPath();[[46,150],[70,128],[96,138],[120,104],[150,112],[176,78],[206,70]].forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();
    x.fillStyle='#F5EBDD';x.beginPath();x.arc(206,70,6,0,6.283);x.fill();
    x.textAlign='center';x.fillStyle='rgba(180,230,210,.8)';x.font='500 22px "JetBrains Mono", monospace';x.fillText('ALT',128,186);
    x.fillStyle='#F5EBDD';x.font='700 48px "JetBrains Mono", monospace';x.fillText('277 m',128,232);
  },1);
  /* écran de la montre (01/12/2026) : à l'arrivée, la courbe de dénivelé verte se trace comme si l'activité venait d'être mise en pause, puis « ARRÊT ENREGISTRÉ » */
  let wScr=null,wK=-1;
  function watchDraw(k){if(!wScr)return;const q=Math.round(k*40)/40;if(q===wK)return;wK=q;const x=wScr.image.getContext('2d'),w=256,h=256;
    x.fillStyle='#07150F';x.fillRect(0,0,w,h);
    x.strokeStyle='rgba(120,230,190,.18)';x.lineWidth=1;for(let k2=1;k2<6;k2++){x.beginPath();for(let a=0;a<=60;a++){const th=a/60*6.283,rr=16*k2*(1+.12*Math.sin(3*th+k2*.5));a?x.lineTo(150+rr*Math.cos(th)*1.1,80+rr*Math.sin(th)*.8):x.moveTo(150+rr*Math.cos(th)*1.1,80+rr*Math.sin(th)*.8)}x.closePath();x.stroke()}
    x.strokeStyle='#E8864A';x.lineWidth=4;x.lineJoin='round';x.beginPath();[[46,128],[70,108],[96,118],[120,88],[150,96],[176,64],[206,58]].forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();
    const P=[];for(let i=0;i<=48;i++){const t=i/48;P.push([34+188*t,198-(.5+.5*Math.sin(t*5.2-1.2))*26-t*18-6*Math.sin(t*17)])}
    const n=Math.max(1,Math.round(q*48));x.fillStyle='rgba(76,214,140,.18)';x.beginPath();x.moveTo(P[0][0],204);for(let i=0;i<=n;i++)x.lineTo(P[i][0],P[i][1]);x.lineTo(P[n][0],204);x.fill();
    x.strokeStyle='#5CE08F';x.lineWidth=3;x.beginPath();for(let i=0;i<=n;i++)i?x.lineTo(P[i][0],P[i][1]):x.moveTo(P[i][0],P[i][1]);x.stroke();
    x.fillStyle='#F5EBDD';x.beginPath();x.arc(P[n][0],P[n][1],5,0,6.283);x.fill();
    x.textAlign='center';x.globalAlpha=sm(.85,1,q);x.fillStyle='#F5EBDD';x.font='700 19px "JetBrains Mono", monospace';x.fillText('ARRÊT ENREGISTRÉ',128,232);x.globalAlpha=1;
    wScr.needsUpdate=true}
  function buildWatchGps(env){   // montre GPS posée à plat, écran rétroéclairé
    const g=new THREE.Group(),scr=watchScreen();wScr=scr;wK=-1;watchDraw(1);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.5,.52,.22,48),new THREE.MeshStandardMaterial({color:0x23272C,roughness:.42,metalness:.65,envMap:env,envMapIntensity:1}));body.position.y=.03;g.add(body);   // boîtier de 0,22 (21 % du diamètre) : épaisseur d'une montre GPS
    const bez=new THREE.Mesh(new THREE.TorusGeometry(.47,.045,10,48),new THREE.MeshStandardMaterial({color:0xA9B1B8,roughness:.3,metalness:.9,envMap:env,envMapIntensity:1.3}));bez.rotation.x=Math.PI/2;bez.position.y=.145;g.add(bez);
    const gl=new THREE.Mesh(new THREE.CircleGeometry(.43,48),new THREE.MeshStandardMaterial({map:scr,emissive:0xFFFFFF,emissiveMap:scr,emissiveIntensity:.85,roughness:.12,metalness:0}));gl.rotation.x=-Math.PI/2;gl.position.y=.143;g.add(gl);
    [[-.62,0],[.62,0],[-.62,Math.PI],[.62,Math.PI]].forEach(([th0,off])=>{const th=th0+off,bt=new THREE.Mesh(roundBox(.11,.07,.16,.02,4),new THREE.MeshStandardMaterial({color:0x3A3F45,roughness:.5,metalness:.7})),R=.52;   // poussoirs collés au flanc : posés sur le cercle du boîtier (rayon .52), orientés vers l'extérieur, la moitié rentre dans le boîtier
      bt.position.set(Math.cos(th)*R,.06,Math.sin(th)*R);bt.rotation.y=-th;g.add(bt)});
    const sm=new THREE.MeshStandardMaterial({map:fabricTex('#1E2126',3),roughness:.9}),steel=new THREE.MeshStandardMaterial({color:0xB4BBC1,roughness:.3,metalness:.9,envMap:env,envMapIntensity:1.1}),dark=new THREE.MeshStandardMaterial({color:0x0C0E11,roughness:.8}),Z0=.4,LL=1.65,LS=1.2;   // brin long (trous) ≈ 1,9 diamètre au-delà du boîtier, brin court (boucle) ≈ 1,2 : proportions d'une vraie montre
    // bracelet fini : deux brins qui rentrent sous le boîtier (barrettes visibles), brin à trous à bout arrondi et rétréci, brin à boucle ardillon, passant orange
    const strapGeo=(round,L)=>{const sh=new THREE.Shape();sh.moveTo(-.25,0);sh.lineTo(.25,0);
      if(round){sh.lineTo(.2,L-.16);sh.bezierCurveTo(.2,L-.05,.1,L,0,L);sh.bezierCurveTo(-.1,L,-.2,L-.05,-.2,L-.16)}else{sh.lineTo(.23,L);sh.lineTo(-.23,L)}
      sh.lineTo(-.25,0);const ge=new THREE.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:1,steps:1,curveSegments:10});ge.rotateX(-Math.PI/2);ge.translate(0,-.07,-Z0);return ge};
    [-1,1].forEach(sg=>{
      const L=sg>0?LL:LS,grp=new THREE.Group();grp.rotation.x=sg*.04;g.add(grp);
      const st=new THREE.Mesh(strapGeo(sg>0,L),sm);if(sg>0)st.rotation.y=Math.PI;grp.add(st);
      const zs=sg*(Z0+L),top=-.018;
      if(sg>0){   // brin à trous : cinq trous, couture fine sur les bords
        for(let k=0;k<5;k++){const h=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.004,14),dark);h.position.set(0,top,Z0+L-.62+k*.1);grp.add(h)}
        [-.205,.205].forEach(x=>{const sw=new THREE.Mesh(new THREE.BoxGeometry(.006,.003,L-.34),new THREE.MeshStandardMaterial({color:0x3A3F45,roughness:.9}));sw.position.set(x,top,Z0+(L-.34)/2+.05);grp.add(sw)});
        const lp=new THREE.Mesh(roundBox(.54,.07,.1,.02),new THREE.MeshStandardMaterial({color:0xE26D3B,roughness:.6}));lp.position.set(0,-.045,Z0+.2);grp.add(lp);   // passant orange
      }else{   // brin à boucle : cadre en acier, ardillon posé sur le brin
        const zb=-(Z0+L)+.03,bt=.032;
        [-1,1].forEach(x=>{const r=new THREE.Mesh(roundBox(bt,.045,.2,.012,4),steel);r.position.set(x*.275,-.045,zb-.03);grp.add(r)});
        const cb=new THREE.Mesh(roundBox(.58,.045,bt,.012,4),steel);cb.position.set(0,-.045,zb-.13);grp.add(cb);
        const hb=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.54,10),steel);hb.rotation.z=Math.PI/2;hb.position.set(0,-.045,zb+.07);grp.add(hb);
        const tg=new THREE.Mesh(roundBox(.024,.02,.2,.008,4),steel);tg.position.set(0,-.012,zb-.02);grp.add(tg);
      }
      // barrette et cornes : le bracelet est tenu au boîtier
      const bar=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.54,10),steel);bar.rotation.z=Math.PI/2;bar.position.set(0,-.045,sg*.49);g.add(bar);
      [-1,1].forEach(x=>{const lg=new THREE.Mesh(roundBox(.06,.1,.15,.02,4),new THREE.MeshStandardMaterial({color:0x23272C,roughness:.42,metalness:.65,envMap:env,envMapIntensity:1}));lg.position.set(x*.28,-.02,sg*.5);g.add(lg)});
    });
    return g;
  }
  function roundBox(w,h,d,r,seg){   // pavé aux arêtes arrondies (sac, poches)
    const g=new THREE.BoxGeometry(w,h,d,seg||8,seg||8,seg||8),p=g.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3(),hx=w/2-r,hy=h/2-r,hz=d/2-r;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(Math.max(-hx,Math.min(hx,v.x)),Math.max(-hy,Math.min(hy,v.y)),Math.max(-hz,Math.min(hz,v.z)));v.sub(c);if(v.lengthSq()>0)v.normalize().multiplyScalar(r);v.add(c);p.setXYZ(i,v.x,v.y,v.z)}
    g.computeVertexNormals();return g;
  }
  function buildNotebook(){
    const g=new THREE.Group(),r0=sdRnd(11);
    const cover=tex(256,192,(x,w,h)=>{
      x.fillStyle='#5B3A22';x.fillRect(0,0,w,h);
      for(let i=0;i<3500;i++){x.fillStyle=r0()<.55?'rgba(25,12,4,'+(.12+r0()*.15)+')':'rgba(255,200,140,'+(.05+r0()*.08)+')';x.beginPath();x.arc(r0()*w,r0()*h,.5+r0()*1.4,0,6.283);x.fill()}
      const e=x.createLinearGradient(0,0,w,h);e.addColorStop(0,'rgba(255,210,150,.18)');e.addColorStop(.5,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=e;x.fillRect(0,0,w,h);
      for(let i=0;i<14;i++){x.strokeStyle='rgba(222,190,150,'+(.1+r0()*.2)+')';x.lineWidth=1+r0()*2;x.beginPath();const px=r0()*w,py=r0()*h;x.moveTo(px,py);x.lineTo(px+20+r0()*50,py+(r0()-.5)*30);x.stroke()}
      x.setLineDash([7,5]);x.strokeStyle='rgba(232,216,184,.75)';x.lineWidth=2.8;x.strokeRect(12,12,w-24,h-24);x.setLineDash([]);
      x.textAlign='center';x.font='italic 400 30px "Cordée Serif", Georgia, serif';x.fillStyle='rgba(255,230,190,.35)';x.fillText('Carnet',w/2+1,h/2+13);x.fillStyle='rgba(28,14,5,.8)';x.fillText('Carnet',w/2,h/2+12);
      x.strokeStyle='rgba(28,14,5,.7)';x.lineWidth=2;x.beginPath();x.arc(w/2,h/2-28,14,0,6.283);x.stroke();x.beginPath();x.moveTo(w/2,h/2-40);x.lineTo(w/2+4,h/2-28);x.lineTo(w/2,h/2-16);x.lineTo(w/2-4,h/2-28);x.closePath();x.stroke()},1);
    const side=new THREE.MeshStandardMaterial({color:0x4A2E1A,roughness:.85}),top=new THREE.MeshStandardMaterial({map:cover,roughness:.8});
    g.add(new THREE.Mesh(new THREE.BoxGeometry(.7,.08,.5),[side,side,top,side,side,side]));
    const pg=new THREE.Mesh(new THREE.BoxGeometry(.66,.05,.46),new THREE.MeshStandardMaterial({color:0xE9DFC8,roughness:.9}));pg.position.set(.02,-.005,.0);g.add(pg);
    const band=new THREE.Mesh(new THREE.BoxGeometry(.03,.088,.5),new THREE.MeshStandardMaterial({color:0x14100C,roughness:.7}));band.position.x=.22;g.add(band);
    return g;
  }
  function buildAxe(env){
    const g=new THREE.Group();
    const steel=new THREE.MeshStandardMaterial({color:0xA0A8AE,metalness:.85,roughness:.35,envMap:env,envMapIntensity:1.1});
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.45,12),new THREE.MeshStandardMaterial({color:0x2B4A6B,roughness:.5,metalness:.35}));g.add(shaft);
    const pk=new THREE.Shape();pk.moveTo(0,0);pk.quadraticCurveTo(.22,.06,.36,-.07);pk.lineTo(.31,-.08);pk.quadraticCurveTo(.2,0,0,-.04);pk.closePath();
    const pg=new THREE.ExtrudeGeometry(pk,{depth:.035,bevelEnabled:false});pg.translate(0,0,-.0175);
    const pick=new THREE.Mesh(pg,steel);pick.position.y=.72;g.add(pick);
    const ad=new THREE.Mesh(new THREE.BoxGeometry(.13,.05,.035),steel);ad.position.set(-.08,.72,0);g.add(ad);
    const sp=new THREE.Mesh(new THREE.ConeGeometry(.03,.12,8),steel);sp.position.y=-.78;sp.rotation.z=Math.PI;g.add(sp);
    const grip=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.3,12),new THREE.MeshStandardMaterial({color:0xE26D3B,roughness:.8}));grip.position.y=-.35;g.add(grip);
    return g;
  }
  function buildMug(env){
    const g=new THREE.Group();
    const pts=[[0.001,0],[.12,0],[.13,.02],[.135,.17],[.142,.18],[.135,.186],[.12,.17],[.112,.03],[0.001,.022]].map(([r,y])=>new THREE.Vector2(r,y));
    const enamel=new THREE.MeshStandardMaterial({color:0xC4CAD0,roughness:.2,metalness:.8,side:THREE.DoubleSide,envMap:env,envMapIntensity:1.7});   // tasse en acier brossé
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts,28),enamel));
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.139,.008,8,28),new THREE.MeshStandardMaterial({color:0x8E959C,metalness:.8,roughness:.35}));rim.rotation.x=Math.PI/2;rim.position.y=.182;g.add(rim);
    const h=new THREE.Mesh(new THREE.TorusGeometry(.06,.013,8,16,Math.PI),enamel);h.position.set(.14,.09,0);h.rotation.z=-Math.PI/2;g.add(h);
    const cof=new THREE.Mesh(new THREE.CircleGeometry(.118,24),new THREE.MeshStandardMaterial({color:0x2A1608,roughness:.15,metalness:.1,emissive:0x1A0C04,envMap:env}));cof.rotation.x=-Math.PI/2;cof.position.y=.158;g.add(cof);
    return g;
  }

  function buildLogs(){   // petit tas de bois : bûches coupées, bout clair avec cernes
    const g=new THREE.Group(),sd=sdRnd(41),bark=new THREE.MeshStandardMaterial({map:barkTex(),bumpMap:barkTex(),bumpScale:.05,roughness:1}),cap=new THREE.MeshStandardMaterial({color:0xA89A88,map:ringTex(),roughness:.9});
    const L=[[.12,-.2,0],[.12,0,.04],[.12,.2,-.03],[.29,-.1,.02],[.29,.1,0],[.46,0,.03]];
    L.forEach(([y,z,jx],i)=>{const len=.62+sd()*.14,r=.085+sd()*.02,lg=new THREE.Mesh(logGeo(len,r,i+3),[bark,cap,cap]);lg.rotation.z=Math.PI/2;lg.rotation.y=(sd()-.5)*.25;lg.position.set(jx,y,z);g.add(lg)});
    return g;
  }
  function buildCloth(){   // tissu plié sur la dalle
    const geo=new THREE.PlaneGeometry(1.7,1.25,28,20),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.014*Math.sin(x*6.5+y*2.3)+.01*Math.sin(x*13+y*7)+.02*Math.max(0,x-.5))}
    geo.computeVertexNormals();geo.rotateX(-Math.PI/2);
    return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:fabricTex('#4B515B',4),roughness:1,side:THREE.DoubleSide}));
  }
  const FLV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FLF=`precision highp float;varying vec2 vUv;uniform float uT;uniform float uS;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
  void main(){
    float y=vUv.y;float sway=(n(vec2(y*2.6,uT*1.6))-.5)*.5*y;float x=(vUv.x-.5)+sway;
    float w=(1.-pow(y,.75))*(.35+.65*smoothstep(0.,.22,y))*.5;
    float nz=n(vec2(vUv.x*4.,y*5.-uT*4.2))*.6+n(vec2(vUv.x*10.,y*12.-uT*7.5))*.4;
    float d=abs(x)/max(w,.001);
    float shape=smoothstep(1.,.15,d+(nz-.5)*.7*(y+.15));
    shape*=smoothstep(1.,.78,y+(nz-.5)*.3)*smoothstep(0.,.05,y);
    float t=clamp(y*1.3+(nz-.5)*.35+d*.4,0.,1.);
    vec3 col=mix(vec3(1.,.95,.66),vec3(1.,.55,.12),smoothstep(.08,.42,t));col=mix(col,vec3(.8,.13,.02),smoothstep(.5,1.,t));
    gl_FragColor=vec4(col*shape*1.35*uS,shape*(1.-y*.4)*.92);
  }`;
  function buildFlame(o,sc){
    const geo=new THREE.PlaneGeometry(1.05,1.75);geo.translate(0,.875,0);
    const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uS:{value:1}},vertexShader:FLV,fragmentShader:FLF}));
    m.userData.o=o;m.scale.setScalar(sc);m.renderOrder=2;return m;
  }
  function topoBg(){   // courbes de niveau fines dans le ciel (même motif que la page d'accueil)
    const c=document.createElement('canvas');c.width=1400;c.height=520;const x=c.getContext('2d'),r=sdRnd(77),ph=[r()*6,r()*6,r()*6];
    isoLines(x,1400,520,[[420,130,1,330,150],[1150,70,.8,260,110]],22,8,(k,n)=>Math.max(.05,.05+.17*k/(n-1)).toFixed(3),'255,236,214',1.1);   // deux sommets : les lignes restent emboîtées, jamais entremêlées
    x.globalCompositeOperation='destination-in';const gr=x.createLinearGradient(0,0,0,520);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.6,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,1400,520);
    return 'url('+c.toDataURL('image/png')+')';
  }
  const PVS='attribute float size;attribute float age;varying float vAge;uniform float uScale;void main(){vAge=age;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uScale/-mv.z;gl_Position=projectionMatrix*mv;}';
  const FFS=`precision highp float;varying float vAge;
  void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.04,d);
    vec3 col=mix(vec3(1.,.95,.62),vec3(1.,.45,.08),smoothstep(0.,.45,vAge));col=mix(col,vec3(.55,.08,.02),smoothstep(.45,1.,vAge));
    float fade=(1.-vAge)*smoothstep(0.,.06,vAge+.03);gl_FragColor=vec4(col*a*1.3,a*fade*.7);}`;
  const SFS=`precision highp float;varying float vAge;
  void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.0,d);float cr=smoothstep(.05,.0,abs(c.x))*smoothstep(.5,.1,abs(c.y))+smoothstep(.05,.0,abs(c.y))*smoothstep(.5,.1,abs(c.x));
    vec3 col=mix(vec3(1.,.9,.55),vec3(1.,.4,.1),vAge);gl_FragColor=vec4(col*(a+cr*.8),(a+cr*.6)*(1.-vAge));}`;
  const MFS=`precision highp float;varying float vAge;
  void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(vec3(.75,.72,.68),a*.11*(1.-vAge)*smoothstep(0.,.15,vAge+.02));}`;
  function mkSys(n,fs,blend){
    const g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),size=new Float32Array(n),age=new Float32Array(n);
    for(let i=0;i<n;i++)pos[i*3+1]=-100;
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('size',new THREE.BufferAttribute(size,1));g.setAttribute('age',new THREE.BufferAttribute(age,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,uniforms:{uScale:{value:700}},vertexShader:PVS,fragmentShader:fs});
    const pts=new THREE.Points(g,m);pts.frustumCulled=false;
    return {g,pos,size,age,m,pts,n,P:Array.from({length:n},()=>({life:0,t:1})),cur:0};
  }
  function emit(sys,init){for(let k=0;k<sys.n;k++){const p=sys.P[(sys.cur+k)%sys.n];if(p.t>=p.life){sys.cur=(sys.cur+k+1)%sys.n;p.t=0;init(p);return}}}
  function step(sys,dt,upd){
    sys.P.forEach((p,i)=>{
      if(p.t<p.life){p.t+=dt;if(p.t>=p.life){sys.pos[i*3+1]=-100;sys.size[i]=0;return}upd(p,dt,p.t/p.life)
        sys.pos[i*3]=p.x;sys.pos[i*3+1]=p.y;sys.pos[i*3+2]=p.z;sys.size[i]=p.sz;sys.age[i]=p.t/p.life}
    });
    sys.g.attributes.position.needsUpdate=true;sys.g.attributes.size.needsUpdate=true;sys.g.attributes.age.needsUpdate=true;
  }
  function simulate(dt){
    const st=stokeV;
    acc.f+=dt*(70+130*st)*Math.max(.55,qm)*fireK;acc.s+=dt*(14+42*st)*qm*fireK;acc.m+=dt*7*qm*(.45+.55*fireK);acc.u+=dt*9*qm*steamK;   // feu éteint (jour) : plus de flammes ni d'étincelles, un mince filet de fumée reste
    while(acc.f>=1){acc.f--;emit(fSys,p=>{const a=Math.random()*6.283,r=Math.random()*.2;p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;p.y=.14;p.vx=(Math.random()-.5)*.4+wind*.3;p.vy=(.9+Math.random()*.9)*(1+.5*st);p.vz=(Math.random()-.5)*.4;p.life=.6+Math.random()*.6;p.s0=(.45+Math.random()*.4)*(1+.35*st);p.id=Math.random()*50})}
    while(acc.s>=1){acc.s--;emit(sSys,p=>{p.x=(Math.random()-.5)*.3;p.z=(Math.random()-.5)*.3;p.y=.3;p.vx=(Math.random()-.5)*.6+wind*.7;p.vy=2.2+Math.random()*3.4+st;p.vz=(Math.random()-.5)*.6;p.life=2.4+Math.random()*2.2;p.s0=.045+Math.random()*.07;p.id=Math.random()*50})}
    while(acc.m>=1){acc.m--;emit(mSys,p=>{p.x=(Math.random()-.5)*.25;p.z=(Math.random()-.5)*.25;p.y=.9;p.vx=wind*.15;p.vy=.45+Math.random()*.3;p.vz=0;p.life=3+Math.random();p.s0=.3;p.grow=1}) }
    while(acc.u>=1){acc.u--;emit(mSys,p=>{p.x=MUG[0]+(Math.random()-.5)*.05;p.z=MUG[2]+(Math.random()-.5)*.05;p.y=MUG[1]+.17*MUGS;p.vx=wind*.05;p.vy=.2+Math.random()*.12;p.vz=0;p.life=2+Math.random()*.8;p.s0=.14;p.grow=2.4})}
    step(fSys,dt,(p,d,a)=>{p.vx+=Math.sin(tNow*7+p.id)*d*1.2+wind*d*.3;p.x+=p.vx*d;p.y+=p.vy*d;p.z+=p.vz*d;p.vy*=1-d*.55;p.sz=p.s0*(1-a*.55)*(1+.15*Math.sin(tNow*19+p.id))});
    step(sSys,dt,(p,d,a)=>{p.vx+=wind*d*.9+Math.sin(tNow*3+p.id)*d*.5;p.vy-=d*.25;p.x+=p.vx*d;p.y+=p.vy*d;p.z+=p.vz*d;p.sz=p.s0*(.7+.6*Math.abs(Math.sin(tNow*11+p.id)))});
    step(mSys,dt,(p,d,a)=>{p.vx+=wind*d*.12+Math.sin(tNow*1.6+p.y*3)*d*.2;p.x+=p.vx*d;p.y+=p.vy*d;p.z+=p.vz*d;p.sz=p.s0*(1+a*p.grow*2.2)});
  }
  /* 04 → 05 « le trait devient le chemin » (27/11/2026) : le trait lumineux né du reflet de l'aiguille (SHOE) devient ici un chemin qui part du premier plan,
     passe à gauche du foyer, entre les pierres, et monte sur une butte jusqu'à un petit cairn. Il se dessine à l'arrivée (l 0 → .28), puis se pose (plus discret)
     pour laisser la place au formulaire ; sous mouvement réduit et en vue statique, il est dessiné d'emblée. Décoratif comme tout le canvas. */
  const MND=[-1.8,-7.1,3.2,2.4,.75],mndY=(x,z)=>{const a=(x-MND[0])/MND[2],b=(z-MND[1])/MND[3];return -.06+MND[4]*Math.sqrt(Math.max(0,1-a*a-b*b))};
  let pathM=null,cairnG=null,cairnGlow=null,campG=null,campNi=null,campCu=null,campTop=null;
  function buildPath(rmat,RG){
    const mound=new THREE.Mesh(new THREE.SphereGeometry(1,40,20,0,6.283,0,Math.PI/2),groundM);mound.scale.set(MND[2],MND[4],MND[3]);mound.position.set(MND[0],-.06,MND[1]);scene.add(mound);
    const pts=[[-2.35,5.4],[-2.246,3.4],[-2.147,1.5],[-2.07,0],[-2.015,-1.05],[-1.961,-2.1],[-1.888,-3.5],[-1.81,-5.0],[-1.735,-6.45]].map(([x,z])=>new THREE.Vector3(x,0,z));
    const cu=campCu=new THREE.CatmullRomCurve3(pts),N=240,W=.45,pos=[],uv=[],aS=[],idx=[],P=cu.getSpacedPoints(N);
    for(let i=0;i<=N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N,i+1)],tx=b.x-a.x,tz=b.z-a.z,tl=Math.hypot(tx,tz)||1,nx=-tz/tl,nz=tx/tl,w=W*(1-.35*i/N);
      [-1,1].forEach(sd=>{const x=P[i].x+nx*w*sd,z=P[i].z+nz*w*sd;pos.push(x,Math.max(.014,mndY(x,z)+.02),z);uv.push(sd<0?0:1,i/N);aS.push(i/N)});
      if(i<N){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aS',new THREE.Float32BufferAttribute(aS,1));g.setIndex(idx);
    pathM=new THREE.ShaderMaterial({...TRACE_BLEND,uniforms:{uC:{value:new THREE.Color(NDL_C.dN)},uLen:{value:0},uA:{value:1},uGl:{value:1},uFt:{value:0},uFw:{value:0},uPL:{value:cu.getLength()},uT:{value:0}},
      vertexShader:'attribute float aS;varying float vS;varying vec2 vU;void main(){vS=aS;vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      /* 11/12/2026 : même trace dans le sable que l'étape 4 (TRACE_GLSL), s en unités ; impulsions vers le cairn conservées (fl) */
      fragmentShader:'uniform vec3 uC;uniform float uLen,uA,uGl,uFt,uFw,uPL,uT;varying float vS;varying vec2 vU;'+TRACE_GLSL+'void main(){float q=(fract(vS*2.2-uFt)-.5)*6.;float fl=uFw*exp(-q*q);gl_FragColor=trace((vU.x-.5)*2.,vS*uPL,uLen*(uPL+4.),uPL,uT,uC,uGl,fl)*uA;}'});
    const pm=new THREE.Mesh(g,pathM);pm.renderOrder=1;scene.add(pm);
    cairnG=new THREE.Group();const CX=-1.72,CZ=-6.75,top=mndY(CX,CZ);cairnG.position.set(CX,top-.05,CZ);scene.add(cairnG);   // cairn : cinq pierres empilées, de plus en plus petites, légèrement décalées
    let y=0;[[.72,.8],[.6,.85],[.48,.9],[.38,.95],[.27,1]].forEach(([r,sy],i)=>{const s=r/1.5,m=new THREE.Mesh(RG[(i+1)%4],rmat);m.scale.set(s,s*sy,s);y+=.17*s*sy*(i?1.6:1);m.position.set((i%2?.04:-.03),y,(i%2?-.03:.02));m.rotation.y=i*1.9;cairnG.add(m);y+=.17*s*sy*1.4});
    campTop=new THREE.Vector3(CX,top-.05+y,CZ);campG=new THREE.Group();campNi=dropNeedle();campNi.children.forEach(m=>{m.renderOrder=3});campNi.rotation.x=-Math.PI/2;campG.add(campNi);campG.visible=false;scene.add(campG);compose(cairnG,0);   /* 08/12/2026 : l'aiguille de l'étape 4 reprend ici : elle guide le long du chemin jusqu'au cairn et s'y pose */
    cairnGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:false}));cairnGlow.scale.set(2.4,2.4,1);cairnGlow.position.set(CX,top+y*.55,CZ+.3);scene.add(cairnGlow);
  }
  function stepPath(l,still){
    if(!pathM)return;const L=dayC>.5,u=pathM.uniforms;
    if(u.uC.value.userData!==L){u.uC.value.userData=L;u.uC.value.setHex(L?NDL_C.lN:NDL_C.dN);u.uGl.value=L?.5:1}
    const ug=still||reduce?1:ease(clamp((l-.2)/.5)),e=still||reduce?1:Math.min(1,ug+.02);u.uLen.value=1;u.uT.value=reduce?0:tNow;/* 08/12/2026 : le chemin est déjà entièrement tracé à l'arrivée, comme à la fin de l'étape 4 (sinon deux images différentes se superposent) */   /* le chemin s'allume derrière l'aiguille qui le guide */u.uFt.value=reduce?0:tNow*.16;u.uFw.value=reduce||still?0:(L?.55:1)*sm(.3,.5,l);   /* 01/12/2026 : une fois le chemin dessiné, des impulsions de lumière le parcourent vers le cairn (la prochaine étape), lentement */u.uA.value=(L?.75:.9)*(1-.4*sm(.32,.6,still||reduce?1:l));   // dessiné à l'arrivée, puis plus discret
    if(campG&&campCu){const w=still||reduce?1:ease(clamp((l-.66)/.14)),uu=still||reduce?1:lerp(.535,1,Math.min(1,ug)),P=campCu.getPointAt(uu),T=campCu.getTangentAt(uu),gy=Math.max(.014,mndY(P.x,P.z)+.02)+.05;
      campG.position.set(lerp(P.x,campTop.x,w),lerp(gy,campTop.y+.05,w)+Math.sin(Math.PI*w)*.4,lerp(P.z,campTop.z,w));campG.rotation.y=Math.atan2(-T.x,-T.z);
      campG.scale.setScalar(still||reduce?.5:lerp(2.1,.5,Math.min(1,ug)));needleTheme(campNi,L,1);campG.visible=still||reduce||l>.001}   // profondeur : elle rapetisse en s'éloignant, puis se pose sur la dernière pierre
    if(cairnGlow)cairnGlow.material.opacity=(L?.12:.45)*sm(.85,1,e)*(1-.5*sm(.32,.6,still||reduce?1:l));
  }
  /* 04 → 05 cinématique (01/12/2026) : le décor se compose à l'approche, par plans : gros blocs au fond (0), pile de bûches (1), foyer (2), dalle et tasse (3),
     montre au premier plan (4) ; chaque objet sort du sable en grandissant (.72 → 1), décalé selon son plan. Piloté par l (défilement) ; complet en vue statique et mouvement réduit. */
  const COMP=[],COMP_T=[[0,.16],[.04,.2],[.08,.24],[.14,.3],[.18,.34]];
  function compose(o,lv){COMP.push({o,lv,y:o.position.y,s:o.scale.clone()})}
  function composeStep(l,still){for(const c of COMP){const w=COMP_T[c.lv],e=still||reduce?1:1-Math.pow(1-sm(w[0],w[1],l),3),k=.72+.28*e;c.o.scale.copy(c.s).multiplyScalar(k);c.o.position.y=c.y-(1-e)*.45*c.s.y;c.o.visible=e>.01}}
  let steamK=1;
  const MUG=[.78,.03,1.22],MUGS=1.5;   // gamelle agrandie et avancée : premier plan, bien lisible
  function init(){
    renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,QDPR()));renderer.setClearColor(0x000000,0);
    scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x080C14,.05);cam=new THREE.PerspectiveCamera(40,1,.1,80);   // brouillard bleu nuit : noie l'horizon, raccorde le sol au ciel
    hemi=new THREE.HemisphereLight(0x5A6B8C,0x1A1008,.45);scene.add(hemi);
    light=new THREE.PointLight(0xFF7700,2.4,11,1.6);light.position.set(0,.65,0);scene.add(light);
    const fill=new THREE.PointLight(0xffb070,.5,14,2);fill.position.set(2,1.5,3);scene.add(fill);fillL=fill;
    const moon=new THREE.DirectionalLight(0x7F9CD8,.5);moon.position.set(-3,4,-4);scene.add(moon);moonL=moon;
    sunL=new THREE.DirectionalLight(0xFFF0D6,0);sunL.position.set(-4.5,6.5,3.5);scene.add(sunL);   // soleil du bivouac de jour   // liseré froid sur les pierres et le sac
    const env=(()=>{const mk=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,32);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,32,32);return c};const t=new THREE.CubeTexture([mk('#6A3A1A','#0A0F18'),mk('#6A3A1A','#0A0F18'),mk('#2A3A5C','#0A0E18'),mk('#0A0806','#0A0F18'),mk('#8A4A20','#0A0F18'),mk('#1A2438','#0A0E18')]);t.needsUpdate=true;return t})();
    const gtx=sandTex(),gmaps=gravelMaps(gtx),ground=new THREE.Mesh(new THREE.CircleGeometry(16,48),new THREE.MeshStandardMaterial({map:gtx,normalMap:gmaps.normal,normalScale:new THREE.Vector2(.7,.7),roughness:.92,metalness:0}));   // sable mat comme au pas précédent (relief fin par normal map)
    ground.rotation.x=-Math.PI/2;scene.add(ground);groundM=ground.material;
    // pierres : granite alpin (grains, fissures, lichen) sur des pierres cassées aux arêtes usées, ombre peinte à la base
    const gt=makeGraniteTex(),rmat=new THREE.MeshStandardMaterial({color:0x948D86,map:gt.map,bumpMap:gt.bump,bumpScale:.25,roughnessMap:gt.rough,roughness:1,metalness:0,vertexColors:true});
    const RG=[11,12,13,14].map(s=>rockGeom(s,48,32));   // 4 formes partagées, version légère (1 600 sommets chacune)
    const stone=(k,r,x,z,ry,sy=1,sz=1)=>{const s=r/1.5,m=new THREE.Mesh(RG[k%4],rmat);m.scale.set(s,s*sy,s*sz);m.position.set(x,.17*s*sy,z);m.rotation.y=ry;scene.add(m);return m};   // base de la forme à -0,21 : légèrement enterrée
    for(let i=0;i<10;i++){const a=i/10*6.283+.2,r=.82+hash(i,3)*.12;compose(stone(i,.2+hash(i,7)*.12,Math.cos(a)*r,Math.sin(a)*r,i*1.7,.7),2)}   // cercle du foyer
    [[-3.1,-1.6,.8],[2.8,-2.2,1.1],[-4.2,-3,1.4],[4.4,-1,.9],[0.4,-3.6,1.2],[-.95,-2.6,.6]].forEach(([x,z,r],i)=>compose(stone(i+2,r,x,z,i*1.3,.8),0));   /* 11/12/2026 : rochers de part et d'autre du chemin (axe x ≈ -2,35 - ,0519 (z - 5,4), demi-largeur ≤ ,34), jamais dessus : rayon réel ≈ ,67 r, bord ≥ ,15 du halo */
    compose(stone(3,.55,1.4,.95,.4,.35,.8),3);   // dalle plate (pour la tasse)
    const ctx_=charTex(false);logMat=new THREE.MeshStandardMaterial({color:0x8A7A6E,map:ctx_,bumpMap:ctx_,bumpScale:.06,roughness:1,emissive:0xFF5A10,emissiveMap:charTex(true),emissiveIntensity:.8});const capMat=new THREE.MeshStandardMaterial({color:0x4A3B2E,map:ringTex(),roughness:1,emissive:0x7A2A08,emissiveIntensity:.35});capM=capMat;
    for(let i=0;i<5;i++){const lg=new THREE.Mesh(logGeo(1.05,.085,i+1),[logMat,capMat,capMat]);lg.rotation.z=Math.PI/2+(i%2?.12:-.1);lg.rotation.y=i*1.26+.4;lg.position.set(0,.1+(i>2?.11:0),0);scene.add(lg);compose(lg,2)}
    const gr=document.createElement('canvas');gr.width=gr.height=128;{const x=gr.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,150,60,.95)');g.addColorStop(.5,'rgba(220,70,20,.5)');g.addColorStop(1,'rgba(120,20,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
    ember=new THREE.Mesh(new THREE.CircleGeometry(.6,32),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gr),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));ember.rotation.x=-Math.PI/2;ember.position.y=.03;scene.add(ember);
    bloom=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5,fog:false}));bloom.scale.set(4.2,4.2,1);bloom.position.set(0,.75,.15);bloom.renderOrder=1;scene.add(bloom);   // halo de bloom autour du cœur de la flamme (additif, sans post-traitement)
    const lgs=buildLogs();lgs.position.set(2.9,0,-.55);lgs.rotation.y=.55;scene.add(lgs);compose(lgs,1);
    flames=[buildFlame(0,1),buildFlame(2.7,.78)];flames[1].position.set(.1,.05,.08);flames.forEach(f=>{f.position.y+=.1;scene.add(f)});
    sky4.style.setProperty('--topo',topoBg());
    const wtc=buildWatchGps(env);wtc.scale.setScalar(.46);wtc.rotation.y=-1.15;wtc.position.set(-.3,.07,1.6);scene.add(wtc);compose(wtc,4);
    const mg=buildMug(env);mg.scale.setScalar(MUGS);mg.position.set(MUG[0],MUG[1],MUG[2]);scene.add(mg);compose(mg,3);
    buildPath(rmat,RG);
    fSys=mkSys(200,FFS,THREE.AdditiveBlending);sSys=mkSys(260,SFS,THREE.AdditiveBlending);mSys=mkSys(110,MFS,THREE.NormalBlending);
    [mSys,fSys,sSys].forEach((q,i)=>{q.pts.renderOrder=3+i;scene.add(q.pts)});
    for(let i=0;i<100;i++)simulate(1/50);
    ok=true;
  }
  function ensure(){if(ok||failed)return;try{init();resize();setQuality(QC.tier)}catch(e){failed=true;ok=false;console.warn('[boucle] scène 3D indisponible :',e&&e.message)}}
  const _hz=new THREE.Vector3();
  function horizon(D){if(!ok)return null;cam.updateMatrixWorld();cam.getWorldDirection(_hz);_hz.y=0;if(_hz.lengthSq()<1e-6)return null;_hz.normalize();_hz.set(cam.position.x+_hz.x*D,0,cam.position.z+_hz.z*D).project(cam);return (-_hz.y*.5+.5)*sz(cv)[1]}
  function resize(){
    if(!ok)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);cam.aspect=w/h;
    const mob=w/h<.9;cam.fov=mob?52:40;   /* 08/12/2026 : coïncidence avec l'image de fin de l'étape 4 : le chemin est une droite (axe x = -2.35 - .0519 (z - 5.4)), la caméra démarre exactement dessus, à 1,4 de haut, avec le même champ (36° / 44° mobile) et la même inclinaison (≈ -3,2°) que la caméra de la flaque : le chemin est un trait vertical au centre et l'horizon est à la même hauteur ; le champ s'ouvre ensuite vers le cadrage final */
    /* 08/12/2026 (demande d'Adri : l'étape 5 arrive le long de l'image de fin de l'étape 4) : la caméra démarre sur l'axe du chemin, à hauteur d'yeux, et regarde son point de fuite (le cairn à l'horizon), comme la caméra de la flaque ; elle avance ensuite et s'ouvre vers le campement (cadrage final inchangé) */
    cam.userData.b=mob?{x0:-2.609,y0:1.4,z0:10.4,x1:0,y1:1.9,z1:7.0,tx:0,ty:-.25,f0:44,f1:52,ly:.46}:{x0:-2.578,y0:1.4,z0:9.8,x1:0,y1:1.35,z1:4.9,tx:.9,ty:.55,f0:36,f1:40,ly:.49};
    [fSys,sSys,mSys].forEach(q=>q.m.uniforms.uScale.value=h*.9);
    cam.updateProjectionMatrix();
  }
  function update(l,dt,still,up){
    if(!ok)return;
    const d=reduce||still?0:dt,t=tNow;up=up||0;   // up (05 → 01, 02/12/2026) : on lève les yeux vers le ciel, le feu baisse
    stokeV+=(stokeT-stokeV)*(1-Math.exp(-dt*5));
    wind+=(((reduce?0:mx)*1.5)-wind)*(1-Math.exp(-dt*3));
    composeStep(l,still);steamK=reduce||still?1:sm(.3,.45,l);watchDraw(reduce||still?1:sm(.3,.5,l));   // vapeur de la tasse : une fois la caméra posée (marque la pause) ; montre : l'activité vient d'être mise en pause
    const b=cam.userData.b,q=(l-.26)/.4,e=reduce?1:ease(clamp(q));   /* 08/12/2026 : la caméra reste immobile (= dernière image de l'étape 4) tant que la flaque n'a pas fini de s'effacer (p .815 → l .26), puis avance */   // mouvement réduit : pas de travelling (cadrage final)
    cam.position.set(lerp(b.x0,b.x1,e)+(reduce?0:mx)*.35*e,lerp(b.y0,b.y1,e)+(reduce?0:-my)*.12*e-.3*up,lerp(b.z0,b.z1,e));
    {const lk=reduce?1:ease(clamp((q-.2)/.8)),fv=lerp(b.f0,b.f1,e);if(Math.abs(cam.fov-fv)>.01){cam.fov=fv;cam.updateProjectionMatrix()}cam.lookAt(lerp(-1.735,b.tx,lk),lerp(b.ly,b.ty,lk)+1.6*up,lerp(-6.45,0,lk))}   // le regard quitte le point de fuite du chemin pour le foyer
    light.intensity=reduce?2.6:2.3+.7*Math.sin(t*23)+.5*Math.sin(t*37+1.3)+.3*Math.sin(t*61)+1.4*stokeV;
    light.position.set(Math.sin(t*5)*.06,.65+.05*Math.sin(t*11),Math.cos(t*4)*.06);
    if(bloom)bloom.material.opacity=reduce?.5:.42+.1*Math.sin(t*9)+.06*Math.sin(t*23)+.28*stokeV;
    stepPath(l,still);
    logMat.emissiveIntensity=reduce?.8:.7+.3*Math.sin(t*9)+.5*stokeV;
    ember.material.opacity=reduce?.6:.55+.25*Math.sin(t*3)+.2*stokeV;
    flames.forEach(f=>{f.rotation.y=Math.atan2(cam.position.x-f.position.x,cam.position.z-f.position.z);f.material.uniforms.uT.value=t+f.userData.o;f.scale.y=(f.userData.base||(f.userData.base=f.scale.x))*(reduce?1:1+.08*Math.sin(t*7+f.userData.o)+.4*stokeV);f.material.uniforms.uS.value=reduce?1:.92+.1*Math.sin(t*23+f.userData.o)+.25*stokeV});
    if(d>0){simulate(d);if(!paused&&Math.random()<d*(2.5+14*stokeV)*fireK)crackle(stokeV)}
    sky4.style.setProperty('--fire',((.5+(reduce?0:.12*Math.sin(t*23))+.25*stokeV)*fireK).toFixed(3));
    {   // jour / nuit : en mode jour, ciel clair, soleil, brume légère et feu éteint (bûches noircies, plus de flamme ni de lueur)
      const tg=theme==='light'?1:0;dayC+=(tg-dayC)*(still?1:1-Math.exp(-dt*3.5));if(Math.abs(tg-dayC)<.004)dayC=tg;
      const D=dayC,N=1-D;fireK=N;
      light.intensity*=N;fillL.intensity=.5*N;moonL.intensity=.5*N;sunL.intensity=D*1.55;
      hemi.color.set(0x5A6B8C).lerp(_ca.set(0xD4E6F6),D);hemi.groundColor.set(0x1A1008).lerp(_cb.set(0x9A8A74),D);hemi.intensity=.45+.55*D;
      scene.fog.color.set(0x080C14).lerp(_ca.set(0xCFE1EE),D);scene.fog.density=.05+.014*D;
      if(bloom)bloom.material.opacity*=N;ember.material.opacity*=N;logMat.emissiveIntensity*=N;capM.emissiveIntensity=.35*N;
      logMat.color.set(0x8A7A6E).lerp(_ca.set(0x3A3430),D);   // bois noirci, cendres
      groundM.color.set(0x4A5466).lerp(_ca.set(0xE8E8E8),D);   // nuit : boue bleutée sombre ; jour : sable clair, comme Persévérer
      flames.forEach(f=>{f.visible=N>.03;f.material.uniforms.uS.value*=N});
    }
    if(up>0){const k=1-.45*up;light.intensity*=k;if(bloom)bloom.material.opacity*=k;ember.material.opacity*=k;sky4.style.setProperty('--fire',((.5+.25*stokeV)*fireK*k).toFixed(3))}   // le campement s'endort : le feu baisse sans s'éteindre
    renderer.render(scene,cam);
  }
  function stoke(on){stokeT=on?1:0}
  function setQuality(t){qm=[1,.6,.35][t];if(ok){renderer.setPixelRatio(Math.min(devicePixelRatio,QDPR()));resize()}}
  return {ready:()=>ok,horizon,ensure,update,resize,sleep(){if(ok)renderer.setSize(1,1,false)},stoke,setQuality,dispose(){if(ok)try{renderer.forceContextLoss();renderer.dispose()}catch(e){}}};
})();

/* ---------- Flaque : eau en shader (reflet du ciel étoilé, ondes), pas virtuel, choix gauche / droite ---------- */
const pc=$('#puddleCanvas'),px=pc.getContext('2d'),waterCv=$('#waterCanvas');let pcDirty=true;
let PW=0,PH=0,DPR=1,gy=0,prx=0,pry=0,k=1;
const drops=[],ripples=[],flights=[],prints=[];let lastStep=-1,waterGL=null,waterU=null,busy=false;
const WATER_FS=`precision highp float;
uniform vec2 uRes;uniform float uT;uniform vec2 uC;uniform vec2 uR;uniform vec4 uRip[8];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
void main(){
  vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 q=(f-uC)/uR;float r=length(q);
  float inside=1.-smoothstep(.93,1.,r);
  if(inside<.002){gl_FragColor=vec4(0.);return;}
  vec2 grad=vec2(0.);float hh=0.;
  for(int i=0;i<8;i++){
    vec4 rp=uRip[i];float age=rp.z;
    if(age<0.||age>2.4)continue;
    vec2 d=(f-rp.xy)/vec2(1.,.26);
    float dist=length(d)/uR.x,front=age*.24;
    float env=exp(-abs(dist-front)*9.)*exp(-age*1.3)*rp.w;
    hh+=sin((dist-front)*38.)*env;
    grad+=normalize(d+vec2(1e-4))*cos((dist-front)*38.)*env*.6;
  }
  vec2 s=vec2(q.x*.55+.5,.5-q.y*.5)+grad*.05+vec2(vn(q*4.+uT*.05)-.5,vn(q*4.-uT*.04)-.5)*.012;
  vec3 sky=mix(vec3(.05,.06,.12),vec3(.40,.24,.30),smoothstep(.0,1.,1.-s.y));
  vec2 g=s*vec2(uRes.x/uRes.y,1.)*55.;vec2 id=floor(g);vec2 fr=fract(g)-.5;
  float h=hash(id);float st=step(.93,h);
  float dd=length(fr-(vec2(hash(id+1.3),hash(id+7.7))-.5)*.6);
  sky+=vec3(.85,.92,1.)*st*smoothstep(.22,.0,dd)*(.6+.4*sin(uT*(1.5+h*3.)+h*40.));
  vec3 col=mix(vec3(.02,.03,.04),sky,.78);
  col+=vec3(.9,.95,1.)*pow(max(hh,0.),2.)*.9;
  col*=1.-.4*smoothstep(.55,1.,r);
  float a=inside*.94;
  gl_FragColor=vec4(col*a,a);
}`;
function initWater(){
  let gl=null;try{gl=waterCv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'})}catch(e){}
  if(!gl)return;
  const mk=(t,src)=>{const sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh);return gl.getShaderParameter(sh,gl.COMPILE_STATUS)?sh:null};
  const vs=mk(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'),fs=mk(gl.FRAGMENT_SHADER,WATER_FS);
  if(!vs||!fs)return;
  const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
  gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  waterGL=gl;waterU={res:gl.getUniformLocation(pr,'uRes'),t:gl.getUniformLocation(pr,'uT'),c:gl.getUniformLocation(pr,'uC'),r:gl.getUniformLocation(pr,'uR'),rip:gl.getUniformLocation(pr,'uRip')};
}
const RIPBUF=new Float32Array(32);
function drawWater(){
  if(!waterGL||!PW)return;
  const gl=waterGL,sx=waterCv.width/PW,sy=waterCv.height/PH;
  gl.uniform2f(waterU.res,waterCv.width,waterCv.height);gl.uniform1f(waterU.t,tNow);
  gl.uniform2f(waterU.c,PW/2*sx,gy*sy);gl.uniform2f(waterU.r,prx*sx,pry*sy);
  RIPBUF.fill(0);for(let i=0;i<8;i++){RIPBUF[i*4+2]=-1}
  const live=ripples.slice(-8);
  live.forEach((r,i)=>{RIPBUF[i*4]=r.x*sx;RIPBUF[i*4+1]=(r.y||gy)*sy;RIPBUF[i*4+2]=r.t;RIPBUF[i*4+3]=r.a||1});
  gl.uniform4fv(waterU.rip,RIPBUF);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
function sizePuddle(){
  DPR=1;PW=pc.clientWidth;PH=pc.clientHeight;if(!PW)return;   // surcouche 2D de la flaque : DPR 1 (27/11/2026)
  pc.width=PW*DPR;pc.height=PH*DPR;px.setTransform(DPR,0,0,DPR,0,0);
  gy=PH*(isMobile()?.76:.72);prx=Math.min(PW*.4,470);pry=prx*.2;k=clamp(PW/1200,.55,1.15);
  const wq=SHOE.ready()?0:.7;waterCv.width=Math.max(2,Math.round(PW*wq));waterCv.height=Math.max(2,Math.round(PH*wq));pcDirty=true;   /* eau 2D : seulement pour le repli sans 3D */if(waterGL)waterGL.viewport(0,0,waterCv.width,waterCv.height);
  const top=gy-pry*1.5,h=pry*3;
  // cartes Randonneur / Carnet : jamais sur le titre ni sur sa phrase, quelle que soit la largeur de l'écran
  const hd=$('#s3 .head').getBoundingClientRect(),s3r=S[2].getBoundingClientRect();
  ['#pAbout','#pBlog'].forEach(id=>{$(id).style.top=isMobile()?'':Math.max(PH*.26,hd.bottom-s3r.top+16)+'px'});
  if(SHOE.ready())SHOE.layoutZones();
}
function shoeX(l){return PW*(.34+.32*l)}
function ripAt(cx,cy,a){if(SHOE.ready())SHOE.rippleScreen(cx,cy,a);else ripples.push({x:cx,y:cy,t:0,a})}
function splash(x,y=gy,amp=1){
  if(SHOE.ready()){SHOE.impactScreen(x,y,amp);return}
  for(let i=0;i<30*Math.min(amp,1.6);i++){
    const a=-Math.PI/2+(Math.random()-.5)*2.5,sp=(200+Math.random()*440)*k*Math.min(amp,1.4);
    drops.push({x:x+(Math.random()-.5)*40*k,y,vx:Math.cos(a)*sp*.9+70*k,vy:Math.sin(a)*sp,r:(1.6+Math.random()*3.4)*k,age:0,e:Math.random()<.2});
  }
  ripples.push({x,y,t:0,a:amp},{x:x+30*k,y,t:-.15,a:amp*.6});
}
function fly(which,x0,y0,cb){
  const el=which==='about'?$('#pAbout'):$('#pBlog'),r=el.getBoundingClientRect(),sr=pc.getBoundingClientRect();
  flights.push({t:0,dur:.95,x0,y0,x1:r.left+r.width/2-sr.left,y1:r.top+30-sr.top,cb});
}
/* Pas virtuel : empreinte, onde, éclaboussure, goutte qui file vers la carte choisie, puis ouverture */
function stomp(side,cx,cy){
  if(busy)return;busy=true;
  const left=side==='left';
  splash(cx,cy,1.7);prints.push({x:cx,y:cy,t:0});splashSound();haptic([12,40,18]);
  const card=$(left?'#pAbout':'#pBlog'),open=()=>{busy=false;card.classList.remove('lit');left?openProfile():openCarnet()};
  if(reduce||staticMode){setTimeout(open,250);return}
  fly(left?'about':'blog',cx,cy-20*k,()=>{card.classList.add('lit');setTimeout(open,350)});
}
let lastL=0;
function stepParticles(dt){
  for(let i=drops.length-1;i>=0;i--){
    const d=drops[i];d.vy+=1500*k*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.age+=dt;
    if((d.y>gy&&d.vy>0)||d.age>2.2){if(Math.random()<.22)ripples.push({x:d.x,y:gy+(Math.random()-.5)*pry*.4,t:0,a:.4});drops.splice(i,1)}
  }
  for(let i=ripples.length-1;i>=0;i--){ripples[i].t+=dt;if(ripples[i].t>2.4)ripples.splice(i,1)}
  for(let i=prints.length-1;i>=0;i--){prints[i].t+=dt;if(prints[i].t>.9)prints.splice(i,1)}
  for(let i=flights.length-1;i>=0;i--){flights[i].t+=dt;if(flights[i].t>=flights[i].dur){const cb=flights[i].cb;flights.splice(i,1);if(cb)cb()}}
}
function drawShoe(ctx,x,y,rot,sq,flip,alpha){
  ctx.save();ctx.translate(x,y);if(flip)ctx.scale(1,-1);ctx.rotate(rot);ctx.scale(k,k*sq);ctx.globalAlpha=alpha;
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.fillStyle=pal['--fg'];
  for(let i=0;i<17;i++){const lx=-134+i*16;ctx.beginPath();ctx.moveTo(lx,-6);ctx.lineTo(lx+12,-6);ctx.lineTo(lx+6,1);ctx.closePath();ctx.fill()}
  ctx.beginPath();ctx.moveTo(-146,-34);ctx.lineTo(148,-34);ctx.quadraticCurveTo(158,-20,146,-6);ctx.lineTo(-140,-6);ctx.quadraticCurveTo(-154,-20,-146,-34);ctx.closePath();
  ctx.fillStyle=pal['--card'];ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=pal['--fg'];ctx.stroke();
  ctx.beginPath();ctx.moveTo(-142,-34);ctx.bezierCurveTo(-146,-72,-126,-100,-100,-106);ctx.bezierCurveTo(-80,-110,-64,-104,-48,-112);
  ctx.bezierCurveTo(-30,-124,-6,-122,10,-104);ctx.bezierCurveTo(50,-96,110,-84,136,-56);ctx.bezierCurveTo(146,-46,148,-38,146,-34);ctx.closePath();
  ctx.fillStyle=pal['--acc'];ctx.fill();ctx.stroke();
  ctx.strokeStyle=pal['--bg'];ctx.lineWidth=3;
  for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-36+i*17,-114+i*6);ctx.lineTo(-20+i*17,-97+i*6);ctx.stroke()}
  ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-108,-56);ctx.bezierCurveTo(-60,-52,0,-70,64,-78);ctx.stroke();
  ctx.restore();
}
function drawFlights(ctx){
  flights.forEach(f=>{
    const e=ease(f.t/f.dur);
    const fx=lerp(f.x0,f.x1,e),fy=lerp(f.y0,f.y1,e)-Math.sin(Math.PI*e)*PH*.22;
    f.tr=f.tr||[];f.tr.push([fx,fy]);if(f.tr.length>22)f.tr.shift();
    // traînée lumineuse : les gouttelettes se fondent en un trait qui file vers la carte
    ctx.lineCap='round';
    for(let i=1;i<f.tr.length;i++){const a=i/f.tr.length;ctx.strokeStyle=`rgba(255,${170+a*70|0},${110+a*90|0},${a*.85})`;ctx.lineWidth=(2+a*8)*k;ctx.beginPath();ctx.moveTo(f.tr[i-1][0],f.tr[i-1][1]);ctx.lineTo(f.tr[i][0],f.tr[i][1]);ctx.stroke()}
    ctx.fillStyle='#E6F4F1';ctx.beginPath();ctx.arc(fx,fy,8*k*(1-.35*e),0,TAU);ctx.fill();
  });
}
function drawPuddle(l,dt,still){
  const ctx=px;if(!SHOE.ready()||flights.length||pcDirty){ctx.clearRect(0,0,PW,PH);pcDirty=flights.length>0}   /* avec la 3D, la surcouche 2D ne porte que les traînées des clics : effacée seulement quand il y a quelque chose à effacer (27/11/2026, charge GPU) */
  SHOE.ensure();const three=SHOE.ready();if(three&&waterCv.width>2){waterCv.width=waterCv.height=2}   // 01/12/2026 : l'eau 2D de repli, dimensionnée avant le chargement de la 3D, est libérée dès que la flaque 3D est prête
  const dc=charte==='expe'?(theme==='dark'?'255,237,229':'255,255,255'):(theme==='dark'?'157,176,176':'47,93,107');
  const phi=l*8,fr=phi-Math.floor(phi),si=Math.floor(phi);
  const x=shoeX(l);lastL=l;
  if(!still){
    if(!three&&lastStep!==si){
      if(lastStep>=0&&Math.abs(si-lastStep)===1&&!paused){splash(x);splashSound();haptic(12)}
    }
    lastStep=si;
    if(!paused&&!reduce&&Math.random()<dt*6){three?SHOE.rainRipple():ripples.push({x:PW/2+(Math.random()*2-1)*prx*.85,y:gy+(Math.random()*2-1)*pry*.6,t:0,a:.32})}   // gouttes de pluie
    stepParticles(paused?0:dt);
  }
  $('#pAbout').classList.toggle('on',l>.1);
  $('#pBlog').classList.toggle('on',l>.1);
  // pluie fine en traits 2D : seulement sans 3D (repli) ; avec la 3D, la pluie est faite des larmes (une seule pluie, 25/11/2026)
  if(!reduce&&!three){
    ctx.strokeStyle='rgba(210,228,240,.15)';ctx.lineWidth=1;ctx.beginPath();
    for(let i=0;i<[70,36,0][QC.tier];i++){const rx=((i*0.618034)%1)*PW,sp=520+((i*0.271)%1)*360,yy=((((i*0.137)%1)*PH*1.3)+(paused?0:tNow)*sp)%(PH*1.2)-PH*.1;ctx.moveTo(rx,yy);ctx.lineTo(rx-5,yy+20)}
    ctx.stroke();
  }
  {const cm=sm(.3,.92,l);SHOE.calm(cm);const pk=l>(isMobile()?.8:.22)&&x45<.5;$('#pAbout').classList.toggle('peek',pk);$('#pBlog').classList.toggle('peek',pk)}   // fin de scène : la pluie est presque figée et les deux cartes (Le Randonneur / Le Carnet) s'affichent d'elles-mêmes avant le passage au contact
  if(three){SHOE.update(l,paused?0:dt,still);drawFlights(ctx);return}
  drawWater();
  // repli 2D sans 3D : flaque, reflet de la basket, ondes, empreinte
  ctx.save();ctx.beginPath();ctx.ellipse(PW/2,gy,prx,pry,0,0,TAU);
  if(!waterGL){const g=ctx.createRadialGradient(PW/2,gy,8,PW/2,gy,prx);g.addColorStop(0,`rgba(${dc},.30)`);g.addColorStop(1,`rgba(${dc},.10)`);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=`rgba(${dc},.6)`;ctx.stroke()}
  ctx.clip();
  const lift=96*k*Math.sin(Math.PI*fr);
  const rot=.26*Math.sin(Math.PI*fr)-.05;
  const sq=1-.1*Math.max(0,1-Math.min(fr,1-fr)/.12);
  drawShoe(ctx,x,gy+lift,rot,sq,true,.16);
  ctx.restore();
  if(!waterGL){
    ctx.lineWidth=2;
    ripples.forEach(r=>{if(r.t<0)return;const a=r.t/2.4,rr=8*k+a*prx*.5;ctx.strokeStyle=`rgba(${dc},${(1-a)*.7*(r.a||1)})`;ctx.beginPath();ctx.ellipse(r.x,(r.y||gy)+2,rr,rr*.22,0,0,TAU);ctx.stroke()});
  }
  prints.forEach(p=>{const a=1-p.t/.9,sc=1+p.t*.5;ctx.fillStyle=`rgba(0,0,0,${.42*a})`;ctx.beginPath();ctx.ellipse(p.x,p.y,58*k*sc,20*k*sc,0,0,TAU);ctx.fill();ctx.strokeStyle=`rgba(${dc},${.5*a})`;ctx.lineWidth=2;ctx.stroke()});
  drawShoe(ctx,x,gy-lift,rot,sq,false,1);
  drops.forEach(d=>{
    const sp=Math.hypot(d.vx,d.vy);ctx.fillStyle=d.e?pal['--acc']:`rgba(${dc},.85)`;
    ctx.beginPath();ctx.ellipse(d.x,d.y,d.r*(1+sp/1100),d.r,Math.atan2(d.vy,d.vx),0,TAU);ctx.fill();
  });
  drawFlights(ctx);
}

/* ---------- Choix : profil (gauche) ou carnet hors-piste (droite) ---------- */
const dlgProfil=$('#dlgProfil'),dlgCarnet=$('#dlgCarnet'),dlgTool=$('#dlgTool');
/* Carnet de l'accueil (01/12/2026, demande d'Adri : « un visiteur ne doit voir que du contenu publié ») : seuls les articles publiés (/api/loop-content,
   saisis dans /admin/carnet) sont listés. Plus de liste de brouillons de lancement en repli ni de pastille « Brouillon » : sans article, la fenêtre
   le dit simplement et renvoie à la page Carnet. */
let ARTICLES=[];
const carList=$('#carList');
{const real=(CMS.articles||[]).filter(a=>a.title),nt=$('#dlgCarnet .sh-note');
  if(real.length){
    const cl=c=>/course|récit|recit|trail|sortie|course/i.test(c)?'course':/mat[ée]riel|outil|matos|gear|chauss/i.test(c)?'matos':'coulisses';
    ARTICLES=real.map(a=>({t:a.title,c:cl(a.category||''),cat:a.category||'Carnet',d:a.excerpt||'',bd:a.date||''}));
  }else if(nt)nt.textContent='Les récits arrivent bientôt : retrouvez-les sur la page Carnet.';
}
ARTICLES.forEach(a=>{const li=document.createElement('li');li.dataset.c=a.c;li.innerHTML=`<p class="cat">${esc(a.cat)}</p><h3>${esc(a.t)}</h3><p>${esc(a.d)}</p>${a.bd?`<span class="bd">${esc(a.bd)}</span>`:''}`;carList.appendChild(li)});
$$('.sh-filters button').forEach(b=>b.addEventListener('click',()=>{
  $$('.sh-filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  [...carList.children].forEach(li=>{li.hidden=b.dataset.f!=='all'&&li.dataset.c!==b.dataset.f});
}));
function openProfile(){root.style.overflow='hidden';dlgProfil.showModal()}
function showSheet(title,f,opener,back,proj){   // fiche descriptive : atelier (outils) et carte (projets) ; proj.gps = « Km … · Altitude … m » de l'étape sur la trace
  const gps=proj&&proj.gps;dlgTool.classList.toggle('is-proj',!!proj);
  // fiche projet : une seule ligne de coordonnées de parcours (étape · lieu · rôle · km · altitude · période) ; atelier : surtitre et statut séparés
  $('#toolE').innerHTML=proj?esc([f.e,gps,f.st].filter(Boolean).join(' · ')):esc(f.e);$('#toolT').textContent=title;$('#toolS').textContent=proj?'':f.st;$('#toolS').hidden=!!proj;$('#toolL').textContent=f.l;
  {const ph=$('#toolPh');ph.textContent=f.ph||'Prestations';ph.hidden=!f.ph}   /* jamais vide (28/11/2026), masqué quand la fiche n'a pas de liste */   // intitulé de la liste (« Prestations » pour les offres de L'atelier), absent ailleurs
  $('#toolP').innerHTML=(f.pts||[]).map(x=>`<li>${esc(x)}</li>`).join('');$('#toolK').innerHTML=(f.k||[]).map((x,i)=>`<li style="--d:${i*70}ms">${esc(x)}</li>`).join('');
  // chiffres clés (3 au plus) juste sous le titre, puis la photo d'ambiance sous verre ; absents des données = rien d'affiché
  const sl=$('#toolStats');sl.innerHTML=(f.stats||[]).slice(0,3).map(x=>`<li><b>${esc(x.value)}</b> <span>${esc(x.label)}</span></li>`).join('');sl.hidden=!sl.children.length;
  const fig=$('#toolM'),img=$('#toolImg'),src=okUrl(f.cover);fig.hidden=!src;
  if(src){if(img.getAttribute('src')!==src)img.src=src;const cu=okUrl(f.coverCreditUrl);
    $('#toolMc').innerHTML=f.coverCredit?'Photo : '+(cu?`<a href="${esc(cu)}" target="_blank" rel="noopener">${esc(f.coverCredit)}<span class="sr-only"> (nouvel onglet)</span></a>`:esc(f.coverCredit)):''}
  const nt=$('#toolN');nt.textContent=f.note||'';nt.hidden=!f.note;
  const acts=$('#toolActs'),bk=$('#toolBack');acts.querySelectorAll('.dyn').forEach(a=>a.remove());
  (f.links||[]).forEach((x,j)=>{if(x.go){const b=document.createElement('button');b.type='button';b.className='dyn '+(j?'sh-alt':'sh-main');b.textContent=x.l;b.addEventListener('click',()=>{dlgTool.close();jumpTo(.845);live.textContent='Contact. Posons le sac.'});acts.insertBefore(b,bk);return}
    const a=document.createElement('a');a.className='dyn '+(j?'sh-alt':'sh-main');a.href=x.u;if(!x.same){a.target='_blank';a.rel='noopener'}a.innerHTML=esc(x.l)+(x.same?'':'<span class="sr-only"> (nouvel onglet)</span>');acts.insertBefore(a,bk)});
  bk.textContent=back||'';bk.hidden=!back;toolOpener=opener||null;root.style.overflow='hidden';dlgTool.showModal();
  requestAnimationFrame(drawLeads);
}
/* Offres de L'atelier (23/11/2026) : « Voir les prestations » est un <details> (contenu lisible sans JavaScript) ; avec JavaScript, il ouvre la fiche
   (même dialogue que les projets) : surtitre « L'atelier · Offre 01 », phrase-titre (plus de statut « Offre prioritaire » depuis le 01/12/2026) et description, prestations,
   technologies, exemples ; action « Décrire votre projet » vers le bivouac (contact). Le contenu est relu dans le balisage (admin compris). */
{const L=$('#svcList');if(L){const set=e=>{svcAimEl=e.target.closest&&e.target.closest('.svc-i')||null};L.addEventListener('pointerover',set);L.addEventListener('focusin',set);L.addEventListener('pointerleave',()=>{svcAimEl=document.activeElement&&L.contains(document.activeElement)?document.activeElement.closest('.svc-i'):null});L.addEventListener('focusout',e=>{if(!L.contains(e.relatedTarget))svcAimEl=null})}}   // offre visée (aiguille, updateCompass)
$('#svcList')?.addEventListener('click',e=>{
  const sm=e.target.closest('.svc-go,summary'),li=sm&&sm.closest('.svc-i');if(!li)return;e.preventDefault();   // 01/12/2026 : la carte entière (bouton titre) ouvre la fiche
  const h=li.querySelector('.svc-t'),n=(li.querySelector('.svc-n')||{}).textContent||'',t=[...h.childNodes].filter(x=>!(x.classList&&x.classList.contains('svc-n'))).map(x=>x.textContent).join('').trim();   // 02/12/2026 : le numéro de l'offre principale est dans son surtitre
  const q=c=>{const el=li.querySelector(c);return el?el.textContent.trim():''},k=q('.svc-k').replace(/^Technologies : /,'');
  showSheet(t,{e:"Offre "+n.replace(/\D/g,''),   /* 13/12/2026 : le nom de l'étape est déjà dans l'en-tête */st:'',l:[q('.svc-h'),q('.svc-d')].filter(Boolean).join(' '),
    ph:'Prestations',pts:[...li.querySelectorAll('.svc-l li')].map(x=>x.textContent.trim()),k:k?k.split(' · '):[],note:q('.svc-e'),links:[{l:(li.querySelector('.svc-a a')?.textContent||'').trim()||'Décrire votre projet',go:'contact'}].concat(li.querySelector('.svc-b a')?[{l:li.querySelector('.svc-b a').textContent.trim(),u:li.querySelector('.svc-b a').getAttribute('href'),same:true}]:[])},sm,'');   // 09/12/2026 : plus de « Revenir aux offres » (la croix ferme déjà la fiche)
});
/* Fiche projet : micro-lignes de fuite (filaire SVG, décoratif) qui relient chaque chiffre clé à la fenêtre d'altimètre de la photo.
   Recalculées à l'ouverture, au chargement de la photo et quand la fiche change de taille ; rien sans chiffres ou sans photo. */
const leadsSvg=$('#toolLeads');
function drawLeads(){
  const body=leadsSvg.parentNode,glass=$('#toolM .sh-glass'),items=[...$$('#toolStats li')];
  if(!dlgTool.open||!dlgTool.classList.contains('is-proj')||$('#toolM').hidden||$('#toolStats').hidden||!items.length){leadsSvg.innerHTML='';return}
  const B=body.getBoundingClientRect(),G=glass.getBoundingClientRect(),st=body.scrollTop,W=body.scrollWidth,H=body.scrollHeight;if(!G.width){leadsSvg.innerHTML='';return}   // repère du contenu : le corps de la fiche défile
  leadsSvg.setAttribute('viewBox',`0 0 ${W} ${H}`);leadsSvg.setAttribute('width',W);leadsSvg.setAttribute('height',H);
  const gy=G.top-B.top+st,gl=G.left-B.left,gw=G.width,n=items.length;
  leadsSvg.innerHTML=items.map((li,i)=>{const L=li.getBoundingClientRect(),v=(li.querySelector('b')||li).getBoundingClientRect(),
      x0=L.left-B.left-12,y0=(v.top+v.bottom)/2-B.top+st,y2=gy-16,x1=gl+gw*(i+1)/(n+1),y1=gy+1;   // nœud dans la marge à gauche du chiffre, descente verticale dans cette marge (jamais à travers un texte), puis fuite vers un point réparti sur le haut de la fenêtre
    const f=v=>v.toFixed(1);
    return `<path class="ld" pathLength="1" d="M${f(x0+8)} ${f(y0)} L${f(x0)} ${f(y0)} L${f(x0)} ${f(y2)} L${f(x1)} ${f(y1)}"/><circle class="nd" cx="${f(x0+8)}" cy="${f(y0)}" r="2"/><circle class="nd" cx="${f(x1)}" cy="${f(y1)}" r="2.4"/>`}).join('')}
if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(dlgTool.open)drawLeads()});ro.observe(dlgTool);__sig.addEventListener('abort',()=>ro.disconnect())}
$('#toolImg').addEventListener('load',drawLeads);
function openTool(i,opener){const t=TOOLS[i],f=TOOL_INFO[i];if(!f)return;showSheet(t.n,f,opener,"Revenir à l'atelier")}
$('#toolImg').addEventListener('error',()=>{$('#toolM').hidden=true});   // photo introuvable : la fiche reste sans média
{ // photo sous verre : légère inclinaison 3D qui suit la souris, reflet de la vitre sous le pointeur (souris seulement, jamais en mouvement réduit)
  const gl=$('#toolM .sh-glass');
  gl.addEventListener('pointermove',e=>{if(reduce||e.pointerType!=='mouse')return;const r=gl.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);
    gl.style.setProperty('--ry',((x-.5)*9).toFixed(2)+'deg');gl.style.setProperty('--rx',((.5-y)*7).toFixed(2)+'deg');gl.style.setProperty('--gx',(x*100).toFixed(1)+'%');gl.style.setProperty('--gy',(y*100).toFixed(1)+'%');gl.classList.add('tilt')});
  gl.addEventListener('pointerleave',()=>{gl.classList.remove('tilt');gl.style.setProperty('--rx','0deg');gl.style.setProperty('--ry','0deg')});
}
let toolOpener=null;
dlgTool.addEventListener('close',()=>{const o=toolOpener;toolOpener=null;if(o&&o.isConnected&&getComputedStyle(o).visibility!=='hidden')o.focus({preventScroll:true})});   // le focus revient sur la carte qui a ouvert la fiche
$('#tools').addEventListener('click',e=>{const b=e.target.closest('.cb');if(!b)return;openTool([...$('#tools').children].indexOf(b.closest('li')),b)});
function openCarnet(){root.style.overflow='hidden';document.body.classList.add('horspiste');dlgCarnet.showModal()}
[dlgProfil,dlgCarnet,dlgTool].forEach(d=>{
  d.addEventListener('close',()=>{document.body.classList.remove('horspiste');root.style.overflow=''});
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
});
$('#toolX').addEventListener('click',()=>dlgTool.close());$('#toolBack').addEventListener('click',()=>dlgTool.close());
$('#proX').addEventListener('click',()=>dlgProfil.close());$('#proBack').addEventListener('click',()=>dlgProfil.close());
$('#carBack').addEventListener('click',()=>dlgCarnet.close());$('#carBack2').addEventListener('click',()=>dlgCarnet.close());
/* curseur libre : la pluie ralentit autour de la souris où qu'elle soit sur la scène (souris seulement, jamais sous prefers-reduced-motion ; au clavier ou au tactile la pluie garde son rythme) */
addEventListener('pointermove',e=>{if(!reduce&&e.pointerType==='mouse'&&SHOE.ready())SHOE.cursor(e.clientX,e.clientY,true)},{passive:true});
document.addEventListener('pointerleave',()=>SHOE.cursor(0,0,false));
function zonePoint(e){const r=pc.getBoundingClientRect();if(SHOE.ready())return [e.clientX-r.left,e.clientY-r.top];return [clamp(e.clientX-r.left,PW/2-prx*.9,PW/2+prx*.9),clamp(e.clientY-r.top,gy-pry*.6,gy+pry*.6)]}
[['left','pAbout'],['right','pBlog']].forEach(([side,card])=>{   // 01/12/2026 : plus de zones dans la flaque ; le bouton de la carte fait le pas dans l'eau puis ouvre la fiche
  const c=$('#'+card);
  c.querySelector('.route').addEventListener('click',()=>stomp(side,PW/2+(side==='left'?-1:1)*prx*.45,gy));
});

/* ---------- Bivouac ---------- */
const ball=$('#ball'),bivtext=$('#bivtext'),stars=$('#stars'),tent=$('#tent'),restartBtn=$('#restart');
/* courbe cubic-bezier(.22, 1, .36, 1) appliquée au défilement (résolution de x par Newton) */
const BEZ_POSE=(()=>{const X1=.22,Y1=1,X2=.36,Y2=1,cx=3*X1,bx=3*(X2-X1)-cx,ax=1-cx-bx,cy=3*Y1,by=3*(Y2-Y1)-cy,ay=1-cy-by;
  return x=>{if(x<=0)return 0;if(x>=1)return 1;let t=x;for(let i=0;i<6;i++){const f=((ax*t+bx)*t+cx)*t-x,dv=(3*ax*t+2*bx)*t+cx;if(Math.abs(dv)<1e-6)break;t-=f/dv}return((ay*t+by)*t+cy)*t}})();
function updateBivouac(p){
  const o=trap(p,.825,.85,.93,.955);   /* 04 → 05 (01/12/2026) : la carte n'arrive qu'une fois le campement cadré, et se pose : 28 px, courbe (.22, 1, .36, 1), sans rebond */
  const mv=!staticMode&&!reduce;
  bivtext.style.setProperty('--bv-y',!mv?'0px':p>.9?(-sm(.93,.955,p)*24).toFixed(1)+'px':((1-BEZ_POSE(sm(.825,.85,p)))*28).toFixed(1)+'px');   // 05 → 01 : la carte monte en s'effaçant, le regard suit vers le ciel
  bivtext.style.opacity=o;bivtext.style.visibility=o<.02?'hidden':'visible';bivtext.style.pointerEvents=o<.3?'none':'auto';
  const ro=trap(p,.895,.92,.94,.955);   // le bouton laisse la place à l'étoile (était .955 → .975)
  restartBtn.style.opacity=ro;restartBtn.style.visibility=ro<.02?'hidden':'visible';
  const up=mv?ease(sm(.928,.968,p)):0;
  stars.style.opacity=trap(p,.79,.83,.95,.975);
  stars.style.transform=   /* le ciel descend : on lève les yeux */up>0?`translateY(${(up*14).toFixed(2)}vh)`:'';
  return up;
}
/* 05 → 01 « l'étoile du cap » (02/12/2026) : phrase du passage, entre le ciel du bivouac et le retour du titre (.945 → .972) */
const lmsgEl=$('#lmsg');let lmsgK=-1;
function updateLoopMsg(p){
  if(!lmsgEl)return;
  const li=sm(.945,.955,p),lo=sm(.966,.973,p),k=staticMode?1:+(li*(1-lo)).toFixed(3);
  lmsgEl.style.setProperty('--lq-y',staticMode||reduce?'0px':((1-li)*14-lo*22).toFixed(1)+'px');
  if(k!==lmsgK){lmsgK=k;lmsgEl.style.setProperty('--lq-k',String(k));lmsgEl.classList.toggle('on',k>.02)}
}
/* Contact : e-mail, LinkedIn, rendez-vous, formulaire ; le feu réagit au survol */
const CONTACT={email:'adrien.neyron@gmail.com',linkedin:'https://www.linkedin.com/in/adrienneyron/',github:'https://github.com/adrien-neyron',rdv:''};   // e-mail, LinkedIn et GitHub repris du site en ligne ; lien d'agenda à renseigner
{const c=CMS.contact||{};   // coordonnées saisies dans /admin/profil (e-mail, réseaux LinkedIn / GitHub, lien de rendez-vous)
  if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email||''))CONTACT.email=c.email;
  ['linkedin','github','rdv'].forEach(k=>{const u=okUrl(c[k]);if(u&&/^https?:/.test(u))CONTACT[k]=u})}
{const p=CMS.profile||{};   // texte de la fiche « Profil » et lien du CV
  const lead=$('#dlgProfil .lead'),facts=$('#dlgProfil .facts'),cvs=$$('a[download][data-cv]');   // tous les liens CV (fiche Profil et pied de page)
  if(p.lead&&lead)lead.textContent=p.lead;
  if(p.facts&&facts)facts.textContent=p.facts;
  const u=okUrl(p.cvUrl);if(u&&/^https?:|^\//.test(p.cvUrl))cvs.forEach(a=>{a.href=u})}
const cntStatus=$('#cntStatus');
{const rb=$('#bivtext .cnt[data-k="rdv"]');if(rb&&!CONTACT.rdv)rb.hidden=true}
/* bivouac (27/11/2026) : « Entrer en contact » déplie les liens directs et le formulaire (ouverts sans JavaScript). Le bouton Contact du pied de page les ouvre aussi. */
const bivOpen=$('#bivOpen'),bivMore=$('#bivMore');function bivSet(o){if(!bivOpen||!bivMore)return;bivMore.hidden=!o;bivOpen.setAttribute('aria-expanded',String(o))}
bivSet(false);if(bivOpen)bivOpen.addEventListener('click',()=>bivSet(bivMore.hidden));   // pas de bouton vide tant que le lien de prise de rendez-vous n'est pas renseigné
$$('#bivtext .cnt').forEach(b=>b.addEventListener('click',()=>{
  const k=b.dataset.k,u=CONTACT[k];
  if(!u){cntStatus.textContent={email:'L\'adresse e-mail reste à renseigner.',linkedin:'Le lien LinkedIn reste à renseigner.',rdv:'Le lien de prise de rendez-vous reste à renseigner.',github:'Le lien GitHub reste à renseigner.'}[k];return}
  if(k==='email')location.href='mailto:'+u;else window.open(u,'_blank','noopener');
}));
$('#cntForm').addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,btn=f.querySelector('.cnt-send');
  if(!f.checkValidity()){cntStatus.textContent='Merci de remplir les trois champs, avec une adresse e-mail valide.';const bad=f.querySelector(':invalid');if(bad)bad.focus();return}
  if(btn.disabled)return;
  btn.disabled=true;cntStatus.textContent='Envoi en cours…';
  const mailto=()=>CONTACT.email?' Vous pouvez aussi écrire à '+CONTACT.email+'.':'';
  try{   // envoi réel par POST /api/contact ; le texte saisi n'est jamais effacé en cas d'échec
    const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nom:f.elements.nom.value,email:f.elements.email.value,message:f.elements.message.value,site:f.elements.site.value})});
    if(r.ok){cntStatus.textContent='Message envoyé. Je réponds sous 48 h.';f.reset();CAMP.stoke(1);setTimeout(()=>CAMP.stoke(0),900)}
    else{let m='';try{m=(await r.json()).statusMessage||''}catch(_){}cntStatus.textContent=(m||'Le message n\'a pas pu être envoyé.')+mailto()}
  }catch(_){cntStatus.textContent='Le serveur ne répond pas. Votre texte est conservé.'+mailto()}
  btn.disabled=false;
});
$$('#bivtext .cnt,#bivtext .biv-go,#bivtext input,#bivtext textarea,#bivtext .cnt-send,#restart').forEach(el=>{
  el.addEventListener('pointerenter',()=>CAMP.stoke(1));el.addEventListener('pointerleave',()=>CAMP.stoke(0));
  el.addEventListener('focus',()=>CAMP.stoke(1));el.addEventListener('blur',()=>CAMP.stoke(0));
});
/* Recommencer l'aventure : accélération à travers les étoiles, faisceau sur le cadran, retour au départ */
const warpCv=$('#warp'),wctx=warpCv.getContext('2d'),WSTARS=Array.from({length:220},()=>({a:Math.random()*6.283,r:Math.random(),s:.3+Math.random()*.7}));let warpOn=false;
function sizeWarp(){const q=.7;warpCv.width=Math.max(2,Math.round(innerWidth*q));warpCv.height=Math.max(2,Math.round(innerHeight*q))}
const GPU_SLEEP=[
  ()=>{if(THREE_OK&&renderer)renderer.setSize(1,1,false);auroraCv.width=auroraCv.height=2;if(shadeCv){shadeCv.width=shadeCv.height=1}},
  ()=>PARC.sleep(),
  ()=>{SHOE.sleep();pc.width=pc.height=1;waterCv.width=waterCv.height=2},
  ()=>CAMP.sleep()];
const GPU_WAKE=[
  ()=>{if(THREE_OK&&renderer)renderer.setSize(cv.clientWidth,cv.clientHeight,false);sizeAurora()},
  ()=>PARC.resize(),
  ()=>{SHOE.resize();sizePuddle()},
  ()=>CAMP.resize()];
function gpuSleep(i,now){
  if(S[i].style.visibility==='visible'){gpuOff[i]=0;if(gpuZz[i]){gpuZz[i]=false;GPU_WAKE[i]()}return}
  if(!gpuOff[i]){gpuOff[i]=now;return}
  if(!gpuZz[i]&&now-gpuOff[i]>GPU_IDLE){gpuZz[i]=true;GPU_SLEEP[i]()}
}
const transW=p=>p<.5?trap(p,.14,.16,.245,.262):0;   /* 02/12/2026 (Adri) : le clignotement s'arrête au début de l'étape 3 (arrivée de la carte, p .262) ; était .30 → .32 */   /* 30/11/2026 (demande d'Adri) : l'aiguille clignote pendant TOUTE la transition 02 → 03, dès qu'on quitte L'atelier (p .14 → .16) jusqu'à l'arrivée sur la carte (.30 → .32) ; avant : .20 → .32 */
   // fenêtre de la transition : l'aiguille clignote et fait le halo ; elle démarre avec le zoom vers le cadran (zi, p .20), pas dès l'arrivée sur « S'équiper » (était .10 → .15 avant le 18/11/2026)
const BLINK_HZ=.55;   // un éclat toutes les 1,8 s environ
const NEEDLE_BLINK=true;   /* éclat de l'aiguille pendant la transition 02 → 03 (false = aiguille et halo fixes, comme en mouvement réduit) */
function needleBlink(t){   // éclat bref et rare (bien sous le seuil de 3 éclats par seconde) ; fixe en mouvement réduit, en pause ou si NEEDLE_BLINK est coupé
  if(reduce||paused||!NEEDLE_BLINK)return .7;
  return .2+.8*sm(.35,.7,Math.sin(t*6.2832*BLINK_HZ));
}
function drawNeedleHalo(Hw,W,H,q,cx,cy,t){   // le halo naît de l'aiguille : cuivre au cœur, onde de blanc givre à chaque éclat
  const b=needleBlink(t),ph=(reduce||paused||!NEEDLE_BLINK)?.5:(t*BLINK_HZ)%1,a=Hw*(.05+.4*b);
  wctx.globalCompositeOperation='lighter';
  const R=(70+110*b)*q*(.7+.3*Hw),g=wctx.createRadialGradient(cx,cy,0,cx,cy,R);
  g.addColorStop(0,`rgba(255,238,222,${.7*a})`);g.addColorStop(.25,`rgba(240,140,90,${.4*a})`);g.addColorStop(1,'rgba(226,109,59,0)');
  wctx.fillStyle=g;wctx.beginPath();wctx.arc(cx,cy,R,0,6.2832);wctx.fill();
  const rr=(30+240*ph)*q,al=Hw*(1-ph)*(.3+.3*b);
  wctx.lineWidth=(1.5+2.5*(1-ph))*q;wctx.strokeStyle=`rgba(230,244,241,${al*.45})`;wctx.beginPath();wctx.arc(cx,cy,rr,0,6.2832);wctx.stroke();
  wctx.globalCompositeOperation='source-over';
}
/* 05 → 01 « l'étoile du cap » (02/12/2026). Au bivouac on lève les yeux : une étoile s'allume, exactement là où sera le centre du cadran au premier écran.
   Puis ses quatre rayons tournent de 45° et s'allongent jusqu'au bord du cadran qui grandit autour d'elle : ils deviennent N, E, S, O ; le cœur devient le pivot de l'aiguille.
   a : apparition (.943 → .958), e : métamorphose (.962 → .99), f : extinction (.978 → .992). Mouvement réduit : l'étoile apparaît et s'efface, sans scintiller ni tourner. */
function drawCapStar(p,q,cx,cy,t){
  const a=sm(.943,.958,p),e=reduce?0:sm(.962,.99,p),f=1-sm(.978,.992,p),k=a*f;if(k<=.003)return;
  const L=theme==='light',tw=reduce||paused?0:.5+.5*Math.sin(t*2.3)*Math.sin(t*.9+1),
    rFin=(DIAL.r>0?DIAL.r/Math.max(emNow,.04):120)*q,   /* rayon du cadran une fois posé (DIAL.r est proportionnel à l'échelle du compas qui grandit) */len=lerp(30*q,rFin*.92,1-Math.pow(1-e,2)),rot=Math.PI/4*(1-e),
    ra=k*(1-sm(.55,1,e)),c1=L?'158,66,32':'255,246,232',c2=L?'232,168,56':'238,143,94';   // jour : encre cuivre sur halo doré ; nuit : blanc chaud sur halo cuivre
  wctx.save();wctx.globalCompositeOperation=L?'source-over':'lighter';
  const R=(34+14*tw)*q*(1-.55*e),g=wctx.createRadialGradient(cx,cy,0,cx,cy,R);   // halo
  g.addColorStop(0,`rgba(${c1},${(.85*k).toFixed(3)})`);g.addColorStop(.18,`rgba(${c2},${(.45*k).toFixed(3)})`);g.addColorStop(1,`rgba(${c2},0)`);
  wctx.fillStyle=g;wctx.beginPath();wctx.arc(cx,cy,R,0,6.2832);wctx.fill();
  const ray=(ang,l,w,al)=>{if(al<=.003)return;const dx=Math.sin(ang),dy=-Math.cos(ang),gr=wctx.createLinearGradient(cx,cy,cx+dx*l,cy+dy*l);   // rayon effilé, du cœur à la pointe
    gr.addColorStop(0,`rgba(${c1},${al.toFixed(3)})`);gr.addColorStop(1,`rgba(${c2},0)`);wctx.fillStyle=gr;wctx.beginPath();
    wctx.moveTo(cx-dy*w,cy+dx*w);wctx.lineTo(cx+dx*l,cy+dy*l);wctx.lineTo(cx+dy*w,cy-dx*w);wctx.closePath();wctx.fill()};
  for(let i=0;i<4;i++){const ang=rot+i*Math.PI/2;ray(ang,len*(1+.12*tw*(1-e)),(1.6+.8*e)*q,ra);ray(ang+Math.PI/4,len*.42,1.1*q,ra*.6*(1-e))}   // quatre grands rayons (futurs N E S O) et quatre petits
  wctx.fillStyle=`rgba(${c1},${(k*(1-.6*e)).toFixed(3)})`;wctx.beginPath();wctx.arc(cx,cy,(2.4+.8*tw)*q,0,6.2832);wctx.fill();   // cœur : devient le pivot de l'aiguille
  wctx.restore();
}
function drawWarp(p){
  const wEnd=p>.94&&p<.999?1:0,wHalo=transW(p),w=Math.max(wEnd,wHalo);   // fin de boucle : l'étoile du cap et l'onde du cap retrouvé ; plongée dans le verre : seulement le halo de l'aiguille
  if(w<=.001){if(warpOn){wctx.clearRect(0,0,warpCv.width,warpCv.height);warpOn=false}return}
  warpOn=true;
  const dOK=DIAL.r>5||(p>.94&&DIAL.r>0);   // fin de boucle : le compas naissant fait moins de 5 px, son centre reste juste
  const W=warpCv.width,H=warpCv.height,q=W/innerWidth,cx=(dOK?DIAL.cx:(LAY.cx||innerWidth/2))*q,cy=(dOK?DIAL.cy:(LAY.cy||innerHeight/2))*q,R=Math.hypot(W,H)*.6   /* le halo suit le centre réel du cadran, qui se déplace en grand écran */,t=paused?0:tNow;
  wctx.clearRect(0,0,W,H);
  if(wHalo>.001)drawNeedleHalo(wHalo,W,H,q,cx,cy,t);
  if(wEnd<=.001)return;
  drawCapStar(p,q,cx,cy,t);
  {const lk=reduce?0:sm(.988,.998,p);if(lk>0&&lk<1){const R0=(DIAL.r>5?DIAL.r:120)*q;wctx.lineWidth=(.6+2.4*(1-lk))*q;wctx.strokeStyle=`rgba(${theme==='light'?'201,96,47':'238,143,94'},${(.85*(1-lk)).toFixed(3)})`;wctx.beginPath();wctx.arc(cx,cy,R0*(.35+1.25*lk),0,6.2832);wctx.stroke()}}   /* cap retrouvé : une onde cuivre part du centre du cadran au moment où l'aiguille se cale sur le nord */
}
function restartAdventure(){
  if(staticMode){lap++;setLap();staticGo('s1');return}
  restartBtn.blur();cinematicTo(1,3200);   // 05 → 01 : accéléré puis posé (était 2,4 s en accélération seule, l'étoile et le compas passaient en un éclair)
}
restartBtn.addEventListener('click',restartAdventure);

/* ---------- Boucle : rendu ---------- */
const NAMES=['Le cap','L\'atelier','Les réalisations','Le parcours','La prochaine cordée'];   // annonces « Scène n sur 5 » : mêmes noms que le menu (découpage du 19/11/2026)
let curName=-1,sceneSay='';   // sceneSay : annonce de scène à joindre à celle de l'étape (en entrant sur la carte, l'une n'écrase pas l'autre)
function sceneIndex(p){return p<.07?0:p<DIVE_PIVOT-.004?1:p<.545?2:p<.80?3:p<.975?4:0}   // 05 → 01 : « Le cap » est annoncé quand le titre revient, plus pendant que le bivouac est encore à l'écran
/* Deux palettes pour la barre de progression : la boucle (cuivre, la teinte de la marque) et la trace de la carte (blanc givre et émeraude, comme la trace) ; elle passe de l'une à l'autre en fondu quand la carte apparaît et disparaît */
const RT_A={d:[240,162,122],l:[183,154,138],g:[226,109,59],a:[247,176,138],h:[255,226,204]},RT_B={d:[242,251,248],l:[169,189,196],g:[0,245,160],a:[242,251,248],h:[0,245,160]};
const RT_BL={d:[47,72,86],l:[112,126,132],g:[47,72,86],a:[47,72,86],h:[255,255,255]};   // de jour, la carte est claire : le givre et l'émeraude y disparaissaient (repère 03 illisible, 19/11/2026) ; ardoise foncée à la place
function railTone(k){const el=railTone.el||(railTone.el=document.querySelector('.altrail'));if(!el)return;const lt=document.documentElement.getAttribute('data-theme')==='light',q=Math.round(k*50)+(lt?'l':'d');if(q===railTone.q)return;railTone.q=q;
  const B=lt?RT_BL:RT_B,m=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join(','),st=el.style;
  st.setProperty('--rd','rgb('+m(RT_A.d,B.d)+')');st.setProperty('--rl','rgb('+m(RT_A.l,B.l)+')');st.setProperty('--rg','rgba('+m(RT_A.g,B.g)+',.6)');st.setProperty('--ra','rgb('+m(RT_A.a,B.a)+')');st.setProperty('--rh','rgb('+m(RT_A.h,B.h)+')')}
/* fondu « net » entre scènes : sous 15 % rien n'est affiché et la montée est plus raide, pour qu'un texte de la scène voisine ne reste jamais à l'état de fantôme (contraste ≈ 1,1:1, bruit visuel, RGAA 3.2) quand le défilement s'arrête entre deux scènes */
const crisp=k=>{const o=k<.15?0:Math.pow((k-.15)/.85,2);return o<.05?0:o};   // montée raide, et sous 5 % la scène voisine est retirée (le dernier 5 % d'un fondu reste invisible à l'œil mais pas aux tests de contraste)
let hdrK=-1;
function setVisible(el,o){el.style.opacity=o;el.style.visibility=o<.01?'hidden':'visible'}
function announce(i){
  if(i===curName)return;curName=i;
  live.textContent=`Scène ${i+1} sur 5 : ${NAMES[i]}`;sceneSay=i===2?live.textContent:'';
  $$('#railNav button').forEach((b,j)=>b.setAttribute('aria-current',j===i?'true':'false'));
  $('#burgerSteps').parentNode.style.setProperty('--i',i);   // le repère de la rose des vents suit l'étape courante
  railMark(i);
}
/* Garde « fantôme » (18/11/2026, demande d'Adri : « beaucoup d'éléments invisibles passent en Tab ») : les blocs interactifs des
   scènes s'effacent par l'opacité (fondus, carte d'étape, cartes du randonneur, bivouac…) et restaient atteignables au clavier,
   cliquables et lus par le lecteur d'écran alors qu'on ne les voyait pas. Environ 10 fois par seconde, on mesure l'opacité réelle
   de chaque bloc (produit des opacités de ses ancêtres) ; sous GHOST_MIN (35 % : illisible), le bloc devient inert, il revient dès
   qu'il réapparaît. Pas en vue statique (tout y est visible). Un nouveau bloc interactif qui s'efface par l'opacité : l'ajouter à GHOST_SEL. */
const GHOST_MIN=.35,GHOST_SEL='#head1,#head2,#eqA,#eqB,#eqHud,.pl-stages,.pl-dock,#plMore,#stopCard,#s3,#bivtext,#restart,.hot';   // #s3 entier, pas ses cartes : une carte du randonneur est transparente tant que sa zone n'a pas le focus, et Tab depuis la zone doit atterrir sur son bouton
let ghostT=0,ghostEls=null;
function effOpacity(el){let o=1;for(let e=el;e&&e!==document.body;e=e.parentElement){o*=+getComputedStyle(e).opacity;if(o<.01)return 0}return o}
function ghostGuard(){
  const now=performance.now();if(now-ghostT<250)return;ghostT=now;
  ghostEls=ghostEls||[...document.querySelectorAll(GHOST_SEL)];
  for(const el of ghostEls){const off=!staticMode&&effOpacity(el)<GHOST_MIN;if(el.inert!==off)el.inert=off}
}
/* Titres de scène par mots (01/12/2026, brief « les titres ne doivent pas simplement apparaître ») : chaque titre est découpé en mots (span.w, texte conservé
   dans le titre : lu normalement) ; quand sa scène apparaît, les mots montent depuis le bas en se redressant (2,5°), ralentissent et se posent, 75 ms d'écart ;
   puis plus rien ne bouge. Ils se remettent en place, sans animation, une fois la scène vraiment partie (sous 3 %), pour rejouer au retour. Par mots, jamais
   par lettres. Le titre du premier écran garde au premier chargement l'entrée du préchargeur (lignes masquées) : à cet instant il reçoit les deux classes
   ensemble, sans transition. Rien en vue statique ni sous mouvement réduit. Le bloc v-html étant recréé au démarrage, les titres sont recherchés à nouveau
   s'ils ont quitté le document. */
const TW=[['#h1',()=>+head1.style.opacity],['#h-svc',()=>+head2.style.opacity],['#h-map',()=>(+S[1].style.getPropertyValue('--hd')||0)*(+S[1].style.opacity||0)],
  ['#h-flaque',()=>(+S[2].style.getPropertyValue('--h3k')||0)*(+S[2].style.opacity||0)],['#h-biv',()=>(+bivtext.style.opacity||0)*(+S[3].style.opacity||0)]].map(([q,f])=>({q,f,el:null,on:false}));
function wordSplit(el){
  if(el.querySelector('.w'))return;let i=0;
  const walk=n=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);if(!c.textContent.trim())return;const fr=document.createDocumentFragment();
      parts.forEach(t=>{if(!t)return;if(/^\s+$/.test(t))fr.appendChild(document.createTextNode(t));else{const w=document.createElement('span');w.className='w';w.style.setProperty('--i',String(i++));w.textContent=t;fr.appendChild(w)}});c.replaceWith(fr)}
    else if(c.nodeType===1&&!c.classList.contains('sr-only'))walk(c)})};
  walk(el)}
function twStep(){
  const anim=!staticMode&&!reduce;
  for(const t of TW){
    if(!t.el||!t.el.isConnected){t.el=document.querySelector(t.q);t.on=false;if(!t.el)continue}
    wordSplit(t.el);t.el.classList.toggle('tw-anim',anim);if(!anim){t.el.classList.remove('tw-in');continue}
    const v=t.f()||0;
    if(!t.on&&v>=.35){t.on=true;t.el.classList.add('tw-in')}else if(t.on&&v<.03){t.on=false;t.el.classList.remove('tw-in')}}}
/* ---------- Évaporation 04 → 05 (01/12/2026, demande d'Adri : « l'évaporation de l'eau des sapins en montagne qui crée les nuages ») ----------
   Un calque 2D par scène (#evap3 devant le sol de l'étape 4, que l'horizon estompe déjà ; #evap4 derrière la 3D du bivouac, les rochers restent devant).
   Trois plans seulement (brief « parallaxe intelligent ») : arrière-plan = crête de sapins (deux rangées dessinées par le code, posées sur l'horizon réel
   de chaque scène, SHOE.horizon / CAMP.horizon) ; plan intermédiaire = vapeur qui monte des cimes, ralentit en altitude et s'étale en nuages ; ambiance =
   bande de nuages qui se forme au-dessus du bivouac. Pendant que la flaque se rétracte, de fins filets montent aussi de l'eau. Les particules sont rangées
   par rapport à l'horizon : les deux calques montrent la même vapeur pendant le fondu. Parallaxe légère à la souris (crête 10 px, nuages 4 px, vapeur 16 px).
   Décoratif (aria-hidden), DPR 1, calques réduits à 1 × 1 hors de leur fenêtre. Mouvement réduit : crête et nuages fixes, pas de vapeur. Vue statique : masqué. */
const EVAP=(()=>{
  const cv=[$('#evap3'),$('#evap4')].map(c=>c?{c,x:c.getContext('2d'),w:0,h:0,on:false}:null);
  let ridge=null,rKey='',spr=null,sKey='',mxS=0,acc=0,accP=0;const P=[],PMAX=220;
  const seed=s0=>{let s=s0;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
  function fit(o){const w=sz(o.c)[0],h=sz(o.c)[1];if(o.w!==w||o.h!==h){o.w=w;o.h=h;o.c.width=Math.max(1,w);o.c.height=Math.max(1,h)}}
  function buildRidge(w,L){
    /* forêt de sapins : posée sur des collines (relief lent), sapins fins et irréguliers (4 étages de branches tombantes), bosquets et clairières ; deux
       rangées (la plus lointaine plus pâle, noyée dans la brume) ; les sources de vapeur sont choisies dans quelques bosquets (colonnes) */
    const W=w+160,H=230,base=205,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=seed(31),tips=[];
    const hill=(u,ri)=>Math.sin(u*.0042+ri*1.7)*22+Math.sin(u*.0109+ri*.6)*9+Math.sin(u*.031)*3;   // relief : collines douces
    const dens=u=>.5+.5*Math.sin(u*.0071+1.3)*Math.sin(u*.0023+.4);   // bosquets / clairières
    const fir=(px,y0,th)=>{const tw=th*(.44+r()*.1);x.beginPath();
      for(let k=0;k<4;k++){const yb=y0-th*k*.21,wb=tw*(1-k*.2)/2,yt=yb-th*(.3+.03*k),sag=th*.04;x.moveTo(px-wb,yb+sag);x.quadraticCurveTo(px-wb*.4,yb-sag,px,yt);x.quadraticCurveTo(px+wb*.4,yb-sag,px+wb,yb+sag);x.closePath()}
      x.moveTo(px,y0-th*1.04);x.lineTo(px+1,y0-th*.9);x.lineTo(px-1,y0-th*.9);x.fill()};
    [{col:L?'#B7C3C6':'#222B3C',a:.62,h:[16,40],sp:[4,9],dy:-20},{col:L?'#7E8F8C':'#121925',a:.92,h:[26,70],sp:[6,14],dy:0}].forEach((R,ri)=>{
      x.fillStyle=R.col;x.globalAlpha=R.a;
      x.beginPath();x.moveTo(0,H);for(let u=0;u<=W;u+=8)x.lineTo(u,base+R.dy-hill(u,ri)+4);x.lineTo(W,H);x.closePath();x.fill();   // sol de la colline
      let px=-12;
      while(px<W+12){const dn=dens(px+ri*300),y0=base+R.dy-hill(px,ri)+5;
        if(r()<.35+.65*dn){const th=(R.h[0]+r()*(R.h[1]-R.h[0]))*(.55+.6*dn);fir(px,y0,th);if(ri===1&&dn>.62)tips.push({x:px,y:y0-th*.8})}
        px+=(R.sp[0]+r()*(R.sp[1]-R.sp[0]))*(1.4-.7*dn)}});
    x.globalAlpha=1;const g=x.createLinearGradient(0,base-70,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,L?'rgba(226,234,238,.55)':'rgba(22,28,40,.55)');g.addColorStop(1,L?'rgba(226,234,238,.97)':'rgba(22,28,40,.97)');x.fillStyle=g;x.fillRect(0,base-70,W,H-base+70);   // brume couchée au pied des sapins
    if(!tips.length)tips.push({x:W/2,y:base-40});
    return {c,tips,base,W};
  }
  function sprite(L){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),col=L?'252,253,255':'196,208,224';
    g.addColorStop(0,`rgba(${col},.9)`);g.addColorStop(.45,`rgba(${col},.45)`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);return c}
  const CL=Array.from({length:8},(_,i)=>({u:i/8+.05*Math.sin(i*7),dy:-.2-.1*((i*.618)%1),r:.16+.08*((i*.37)%1)}));   // bande de nuages : 8 masses douces
  function emit(L,W,H,k,kp,dt){
    if(!ridge)return;acc+=dt*56*k;accP+=dt*22*kp;
    while(acc>=1&&P.length<PMAX){acc--;const t=ridge.tips[Math.random()*ridge.tips.length|0];   /* sources dans les bosquets denses : des colonnes de vapeur, pas un voile uniforme */
      P.push({x:t.x-80+(Math.random()-.5)*10,dy:t.y-ridge.base,r:5+Math.random()*5,vx:2+Math.random()*5,vy:-(8+Math.random()*10),age:0,max:8+Math.random()*5,pud:false,sx:.55+Math.random()*.25,ph:Math.random()*6.28})}
    if(acc>=1)acc=0;
    const wl=kp>0&&SHOE.waterline?SHOE.waterline():null;
    while(accP>=1&&P.length<PMAX){accP--;if(!wl)break;P.push({x:wl.x+(Math.random()-.5)*wl.w*.75,y:wl.y+Math.random()*wl.d*.8,r:4+Math.random()*4,vx:(Math.random()-.5)*6,vy:-(14+Math.random()*10),age:0,max:2.4+Math.random()*1.4,pud:true})}
    if(accP>=1)accP=0;
  }
  function sim(dt,H){for(let i=P.length-1;i>=0;i--){const q=P[i];q.age+=dt;if(q.age>q.max){P.splice(i,1);continue}
    const hi=!q.pud&&q.dy<-H*.17;if(hi)q.vy+=(-2.5-q.vy)*Math.min(1,dt*.9);   // en altitude, la vapeur ralentit et s'étale : elle devient nuage
    q.x+=q.vx*dt;if(q.pud)q.y+=q.vy*dt;else q.dy+=q.vy*dt;q.r=Math.min(q.pud?40:64,q.r+dt*(q.pud?7:hi?11:6))}}
  function step(p,dt){
    if(!cv[0]&&!cv[1])return;
    const L=theme==='light',act=[!staticMode&&p>.725&&p<.83&&S[2].style.visibility==='visible',!staticMode&&p>.775&&S[3].style.visibility==='visible'];
    if(!act[0]&&!act[1]){cv.forEach(o=>{if(o&&o.on){o.c.width=o.c.height=1;o.w=o.h=0;o.on=false}});if(P.length&&p<.7)P.length=0;return}
    dt=Math.min(dt||0,.05);mxS+=((reduce?0:mx)-mxS)*Math.min(1,dt*2.5);
    const ek=reduce?0:sm(.742,.772,p)*(1-.75*sm(.845,.9,p)),pk=reduce?0:sm(.748,.768,p)*(1-sm(.79,.806,p)),ck=sm(.765,.84,p);
    const ref=cv[act[1]?1:0];if(!ref)return;fit(ref);
    const key=ref.w+'|'+L;if(key!==rKey){rKey=key;ridge=buildRidge(ref.w,L)}
    if(sKey!==String(L)){sKey=String(L);spr=sprite(L)}
    if(!paused){emit(L,ref.w,ref.h,ek,act[0]?pk:0,dt);sim(dt,ref.h)}
    cv.forEach((o,i)=>{
      if(!o)return;if(!act[i]){if(o.on){o.c.width=o.c.height=1;o.w=o.h=0;o.on=false}return}o.on=true;fit(o);
      const x=o.x,W=o.w,H=o.h,hz=i?(CAMP.horizon?CAMP.horizon(19):null):(SHOE.horizon?SHOE.horizon(30):null);x.clearRect(0,0,W,H);if(hz==null||!isFinite(hz))return;
      const vis=i?1:sm(.738,.77,p),hy=clamp(hz,H*.12,H*.92);x.globalAlpha=vis;
      // ambiance : bande de nuages (le plan le plus lent)
      if(ck>.01){const t=reduce?0:tNow*3;for(const c of CL){const cx=((c.u*W*1.3+t)%(W*1.3))-W*.15-mxS*4,cy=hy+c.dy*H,rr=c.r*W;x.globalAlpha=vis*ck*(L?.55:.3);x.drawImage(spr,cx-rr,cy-rr*.42,rr*2,rr*.84)}}
      // arrière-plan : crête de sapins posée sur l'horizon
      if(i){x.globalAlpha=vis*.85;x.drawImage(ridge.c,-80-mxS*10,hy-ridge.base+8)}   /* 01/12/2026 (demande d'Adri) : pas de sapins à l'étape 4, seulement derrière le bivouac ; à l'étape 4 la vapeur monte de la brume de l'horizon */
      // plan intermédiaire : vapeur
      for(const q of P){if(q.pud&&i)continue;const a=sm(0,1.1,q.age)*(1-sm(q.max*.55,q.max,q.age))*(q.pud?.45:.2);if(a<.01)continue;
        const px=q.x-mxS*16+(q.pud||reduce?0:Math.sin(tNow*.6+q.ph)*q.r*.25),py=q.pud?q.y:hy+q.dy+6,rr=q.r,hi=q.pud?0:sm(-.08,-.26,q.dy/H),ex=q.pud?.7:lerp(q.sx,2.4,hi),ey=q.pud?1.3:lerp(1.25,.5,hi);   // volute : étroite et haute en montant, s'étale à plat en altitude (nuage)
        x.globalAlpha=Math.min(1,vis*a*(L?1.15:.8));x.drawImage(spr,px-rr*ex,py-rr*ey,rr*2*ex,rr*2*ey)}
      x.globalAlpha=1});
  }
  return {step};
})();
function draw(p,dt){
  pal=palette(p);setVars(root,pal);updateBg(p);if(loaded)prewarm(p);
  setVisible(S[0],p>.9?sm(.94,.95,p):crisp(trap(p,-1,0,.24,.30)));   /* 05 → 01 (02/12/2026) : le premier écran est posé tôt SOUS le bivouac (z 3), invisible : le compas y est déjà calé et l'étoile connaît le centre du cadran ; ses textes ont leur propre fondu (head1, --lq) */
  S[0].inert=!staticMode&&p>.9&&p<.976;   // tant qu'il est caché sous le bivouac, rien du premier écran n'entre dans l'ordre de tabulation
  {const fit=DIAL.r>5?sm(40,100,DIAL.r):0,dk=+(staticMode||!dmsgEl?0:trap(p,.204,.216,.25,.258)*fit*(1-sm(.03,.25,+head2.style.opacity||0))).toFixed(3);   /* plongée : phrase posée DANS le verre (30/11/2026) : entre le N et l'aiguille, à la taille du cadran, seulement quand le verre est assez grand pour la contenir */
   if(dk!==dmsgK){dmsgK=dk;if(msgMesh){msgMesh.material.opacity=dk;msgMesh.visible=dk>.01}}
   }
  /* Passage 3 → 4 sans fondu visible (19/11/2026, revue d'Adri) : la caméra de la carte finit sur le cadrage exact de l'étape 4 (goutte héroïne, rainR .90 = p .5338),
     puis l'étape 4, qui est au-dessus, apparaît par-dessus en fondu linéaire (.5338 → .5372) pendant que la carte reste pleine ; la carte ne s'efface qu'ensuite,
     cachée derrière (.5372 → .5395). Avant, les deux s'échangeaient en même temps avec des courbes raides (crisp) : l'image se vidait un instant (creux sombre la nuit,
     voile clair le jour). Les textes de l'étape 4 n'arrivent que bien après (--h3k), donc pas de texte fantôme pendant ce fondu linéaire. */
  const FLIP=false;   // bascule du miroir retirée le 26/11/2026 (demande d'Adri) : retour au fondu enchaîné ; remettre `!staticMode&&!reduce` pour la rétablir ;   // bascule du miroir (26/11/2026) ; en mouvement réduit, l'ancien fondu enchaîné
  const DRP=!staticMode&&!reduce;
     // 27/11/2026 : la goutte tombe dans la flaque de l'étape 4 ; fondu enchaîné en gros plan sur la goutte (.502 → .506), les deux gouttes coïncident (PARC.heroLink) ; mouvement réduit : ancien fondu
  {const mo=p<.4?trap(p,.235,.28,1,2):FLIP?1-sm(.540,.548,p):DRP?1-sm(.5045,.5060,p):1-sm(.5300,.5318,p);
   setVisible(S[1],p<.4?crisp(mo):mo);document.documentElement.style.setProperty('--hudk',(p<.4?1-mo:sm(.545,.565,p)).toFixed(3));railTone(mo)}   // altitude, scène et lieu en bas à gauche : masqués dans l'expérience de la trace
  setVisible(S[2],p<.6?(FLIP?(p>=.521?1:0):DRP?sm(.5020,.5045,p):sm(.5251,.5300,p)):(reduce&&!staticMode?(p<.80?1:0):crisp(trap(p,.5338,.540,.798,.815))));   /* 04 → 05 (27/11/2026) : l'étape 4 reste pleine sous le bivouac qui arrive au-dessus (.785 → .81), puis s'efface derrière lui ; avant .77 → .81 / .78 → .82, creux sombre au milieu */   /* sol 3 → 4 (25/11/2026) : fondu enchaîné long et doux, pendant la fin de l'élargissement de l'onde (rainR .76 → .91) ; les ciels étant identiques, seul le sol se transforme (sable plat → sable en relief, ovale → flaque) */   // même fenêtre que la carte : l'anneau de la goutte passe directement à la flaque   // la flaque arrive en fondu pendant le zoom arrière au-dessus du dernier cairn sous la pluie (fondu plus long depuis le 19/11/2026 : le sable prend le relais des courbes qui pâlissent)
  S[2].style.setProperty('--h3k',(staticMode||reduce?1:sm(.566,.584,p)).toFixed(3));
  /* Bascule du miroir (26/11/2026, demande d'Adri : « la carte et le dernier cairn se renversent dans la flaque : le haut devient le reflet, et l'étape 4
     apparaît à l'endroit. Pas de coupe. ») La charnière est la ligne d'eau : le bord lointain de la flaque de l'étape 4 (SHOE.waterline).
     (1) .521 → .525 : l'étape 4, déjà opaque sous la carte, monte du bas jusqu'à la ligne d'eau (masque de la carte) ; seul le sol change, les deux images coïncident.
     (2) .525 → .535 : la carte (sa moitié au-dessus de l'eau) pivote autour de la ligne d'eau, le haut part en profondeur ; à 90° elle est sur la tranche
         (un trait de lumière marque la surface, #xline), puis son revers se couche sous la ligne, renversé : c'est son reflet, resserré dans l'ovale de la flaque.
     (3) .536 → .548 : le reflet s'efface dans l'eau de la flaque 3D, qui reste seule ; la basket arrive (.541).
     Tout suit le défilement et se rejoue à l'envers ; rien en mouvement réduit ni en vue statique (fondu enchaîné). Le canvas de la carte continue d'être rendu
     pendant la bascule : la pluie et l'onde de l'impact bougent dans le miroir. */
  {const on=FLIP&&p>.519&&p<.549;let key='';
   if(on){SHOE.ensure();const w=SHOE.waterline();if(w&&w.y>40&&w.y<innerHeight-20)wlC=w;
     const W=wlC||{y:innerHeight*.62,d:innerHeight*.16,w:innerWidth*.8,x:innerWidth/2},H=W.y,vh=innerHeight;
     const wl=sm(.521,.525,p),fk=sm(.525,.535,p),e=fk<.5?2*fk*fk:1-2*(1-fk)*(1-fk),th=180*e,back=th>90;
     const cut=(vh+60)+(H-(vh+60))*wl;   // bord bas du masque : du bas de l'écran (rien de masqué) à la ligne d'eau
     const u=back?clamp((th-90)/90):0,sc=1+(clamp(W.d*1.1/Math.max(1,H),.12,1)-1)*u;   // revers : l'image entière (ciel, pluie, cairn) se tasse vers la ligne d'eau pour tenir dans la profondeur de la flaque
     const er=sm(.526,.535,p),rx=(1-er)*innerWidth*3+er*W.w*.64,ry=(1-er)*vh*3+er*H*2.2;   // et se resserre dans l'ovale (masque en coordonnées de la carte, avant le tassement)
     const op=back?(1-.35*sm(.531,.535,p))*(1-sm(.538,.548,p)):1;   // le reflet se pose à 65 %, tient jusqu'à l'arrivée de la basket puis se fond dans l'eau 3D
     const gl=Math.max(0,1-Math.abs(th-90)/38)*(1-sm(.536,.542,p))+.55*wl*(1-fk);   // trait de surface : à la montée de l'eau, culmine quand la carte est sur la tranche
     key=[H|0,cut|0,th.toFixed(1),sc.toFixed(3),rx|0,ry|0,op.toFixed(3),gl.toFixed(2),e.toFixed(2)].join();
     if(key!==flipKey){flipKey=key;const st=S[1].style;
       st.zIndex='3';st.transformOrigin=`50% ${H.toFixed(1)}px`;st.transform=th>.05?`perspective(${Math.round(vh*1.5)}px) rotateX(${th.toFixed(2)}deg) scaleY(${sc.toFixed(4)})`:'';
       const m=`linear-gradient(to bottom,#000 ${(cut-28).toFixed(1)}px,transparent ${cut.toFixed(1)}px),radial-gradient(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${W.x.toFixed(1)}px ${H.toFixed(1)}px,#000 40%,transparent 88%),linear-gradient(to bottom,transparent 0,#000 ${(e*H*.5).toFixed(1)}px)`;   // P1 (26/11/2026) : ovale plus serré + fondu du haut de l'image au revers (le bord du calque retourné se voyait comme un trapèze clair ; un reflet s'estompe avec la distance)
       st.webkitMaskImage=st.maskImage=m;st.webkitMaskComposite='source-in,source-in';st.maskComposite='intersect,intersect';
       if(back)st.opacity=String(Math.min(+st.opacity||1,op));
       xlineEl.style.setProperty('--xl-y',H.toFixed(1)+'px');xlineEl.style.setProperty('--xl-k',gl.toFixed(2));xlineEl.style.setProperty('--xl-w',(W.w*1.25).toFixed(0)+'px')}
     else if(back)S[1].style.opacity=String(Math.min(+S[1].style.opacity||1,op))}
   if(!on&&flipKey){flipKey='';const st=S[1].style;st.zIndex=st.transform=st.transformOrigin=st.maskImage=st.webkitMaskImage=st.maskComposite=st.webkitMaskComposite='';xlineEl.style.setProperty('--xl-k','0')}}
  /* message 03 → 04 (« Du sommet au reflet ») : apparaît une fois le reflet posé, s'efface avant le titre de l'étape 4 (--h3k .578) */
  /* 03 → 04 cinématique (01/12/2026) : trois temps qui ne se chevauchent plus : (1) le message sur la flaque calme, juste après le zoom arrière (.524 → .556),
     (2) la paire descend pendant que le message monte et s'efface (.548 → .577), (3) le titre de l'étape 4 (.576 → .60). Avant, le message (.536 → .577) et la descente (.541 → .575)
     se jouaient ensemble : la chaussure passait derrière le voile clair du texte et paraissait fantôme ; la flaque restait seule et vide vers .53. Le message entre par le bas et sort par le haut (--xq-y). */
  {const xi=sm(.5255,.5315,p),xo=sm(.545,.552,p),xq=staticMode?1:xi*(1-xo),xqk=+xq.toFixed(3);S[2].style.setProperty('--xq-y',staticMode||reduce?'0px':((1-xi)*14-xo*22).toFixed(1)+'px');
   if(xqk!==xmsgK){xmsgK=xqk;S[2].style.setProperty('--xq-k',String(xqk));xmsgEl.classList.toggle('on',xqk>.02)}}
  {const o4=staticMode?crisp(trap(p,.78,.82,.97,.985)):reduce?(p>=.80?1:0)*(1-sm(.962,.978,p)):crisp(trap(p,.785,.81,.962,.978));   /* 05 → 01 : le bivouac s'efface pendant que l'étoile devient le compas (était .97 → .985) */   /* mouvement réduit (01/12/2026) : bascule nette à p .80, adoucie par un fondu CSS de 300 ms (body.rm-x) */
  {const a=p>=.83&&p<.95;if(a&&!bivArr&&lastP45<.83&&p-lastP45<.05)watchBeep();bivArr=a;lastP45=p}setVisible(S[3],o4);const hk=+o4.toFixed(2);if(hk!==hdrK){hdrK=hk;root.style.setProperty('--hdr-k',String(hk))}}   // halo du menu : se fond dans le ciel du bivouac pendant cette scène (voir --hdr-halo)
  veilSet(p);
  // s1
  const split=LAY.sx>0&&!staticMode;CS=split?.17:.07;CST=split?.012:STEP;CSP=split?.12:.07;CEND=split?[.26,.29]:[.24,.28];CREV=split?[.20,.225]:[.19,.22];   // grand écran : accueil = texte à gauche, montre à droite
  document.documentElement.classList.toggle('hero-split',split);head1.style.opacity=p>=.5?sm(.976,.992,p):split?1-sm(.05,.095,p):1-sm(.04,.075,p);   /* 05 → 01 (02/12/2026) : le titre revient en grand écran aussi (il restait à 0 et réapparaissait d'un coup au rebouclage), après la phrase du passage ; ses mots montent un à un (twStep) */
  head2.style.opacity=split?trap(p,.09,.125,.178,.205):trap(p,.075,.105,.24,.28);   /* 02 → 03 cinématique (01/12/2026) : fondu sur 2,7 % du défilement (était .19 → .20, une coupe) */
  /* 01 → 02 « l'aiguille donne le cap » (30/11/2026) : --pan (0 premier écran → 1 L'atelier) fait glisser l'accroche vers la gauche et dériver la photo,
     --pin fait entrer L'atelier par la droite, élément par élément (CSS, fin de loop.source.css). Suit le défilement, réversible ; rien sous mouvement réduit ni en vue statique. */
  {const mv=!staticMode&&!reduce&&p<.5,pan=mv?(split?sm(.03,.11,p):sm(.03,.105,p)):0,pin=mv?(split?sm(.09,.125,p):sm(.075,.105,p)):1,pk=pan.toFixed(3)+'|'+pin.toFixed(3);
   if(pk!==panKey){panKey=pk;root.style.setProperty('--pan',pan.toFixed(3));root.style.setProperty('--pin',pin.toFixed(3))}
   /* 02 → 03 cinématique (01/12/2026) : --pout 0 → 1 fait sortir L'atelier vers la droite, élément par élément (les cartes d'abord, puis l'en-tête), avant la plongée */
   const po=mv&&split?sm(.155,.20,p):0,pok=po.toFixed(3);if(pok!==poutKey){poutKey=pok;root.style.setProperty('--pout',pok)}}
  /* L'atelier en deux temps (20/11/2026, demande d'Adri) : les domaines d'intervention (#eqA), puis le laboratoire « Mes instruments » (#eqB) avec
     les outils reliés aux boutons de la montre ; la carte des outils, le fil et les boutons n'arrivent qu'au second temps (eqVis) */
  /* Apparition des offres (23/11/2026, revue « animations et micro-interactions ») : après la migration du compas (hkMove ≥ .95 sur grand écran)
     et une fois le bloc de L'atelier presque opaque, la liste reçoit .in (cascade CSS de 100 ms entre les cartes, 550 ms ease-out), puis .done
     (le survol répond sans délai). Elle ne se rejoue qu'après être vraiment sorti de la section (bloc sous 5 %), dans un sens ou dans l'autre :
     pas de relance à chaque petit défilement. Ni cascade ni translation sous mouvement réduit ou en vue statique (cartes visibles d'emblée). */
  if(svcListEl){const anim=!staticMode&&!reduce,o=+head2.style.opacity||0;svcListEl.classList.toggle('svc-anim',anim);
    if(anim&&o>=.55&&(!split||hkMove>=.55)&&!svcListEl.classList.contains('in')){svcListEl.classList.add('in');clearTimeout(svcT);svcT=setTimeout(()=>svcListEl.classList.add('done'),1000)}
    else if(o<.05&&svcListEl.classList.contains('in')){svcListEl.classList.remove('in','done');clearTimeout(svcT)}}
  {const ab=!ATELIER_TOOLS?0:split?sm(.148,.158,p):sm(.165,.18,p);eqAB=ab;setVisible(eqAEl,1-ab);setVisible(eqBEl,ab)}   // le titre « S'équiper » attend que l'accroche ait disparu
  $$('#head2 .eq-more').forEach(e=>e.classList.toggle('on',+head2.style.opacity>=.05));   // « Décrire votre projet » (offres) et lien d'inventaire (masqué) suivent le fondu du bloc   // le lien suit le fondu du paragraphe (18/11/2026) : retiré seulement sous 5 %, comme les textes de scène (crisp), plus à mi-fondu
  placeHud(S[0].style.visibility==='visible'?p:-1);   // lien « Explorer l'inventaire complet » : dans le bloc du titre, visible (et focalisable) avec lui
  ghostGuard();
  chips.forEach((c,i)=>{
    const o=hoverCards()
      ?trap(p,CS,CS+.03,CEND[0],CEND[1])*Math.max(cardReveal(i,dt),sm(CREV[0],CREV[1],p))   // souris : la carte du bouton survolé, puis toutes en fin de scène
      :clamp((p-(CS+i*CST))/.03)*(p<CEND[0]?1:1-sm(CEND[0],CEND[1],p));
    c.li.style.opacity=o;c.li.style.visibility=o<.04?'hidden':'visible';
    c.li.style.transform=isMobile()?`translateY(${(1-o)*10}px)`:`scale(${.92+.08*o})`;
    c.ln.style.strokeDashoffset=1-clamp((p-(CS+i*CST))/.03);c.ln.style.opacity=o;
  });
  twStep();
  if(!staticMode){const now=performance.now();for(let i=0;i<4;i++)gpuSleep(i,now)}
  if(S[0].style.visibility==='visible'){updateCompass(p,dt);if(auroraK>.01&&hphotoK<.99)drawAurora(tNow+20)}else{preEnd();NDL.w=0}   // premier écran quitté pendant le trajet de l'aiguille : on la retire, sinon elle resterait figée au centre de la carte
  if(THREE_OK&&group)placePush(S[0].style.visibility==='visible'?p:-1);
  // s2
  S[1].style.setProperty('--hd',(p<.5?sm(.262,.292,p):1).toFixed(3));
  mapCardOK=staticMode||reduce||p>=.288;mapArrK=staticMode||reduce||p>=.5?1:sm(.262,.31,p);   /* 02 → 03 cinématique (01/12/2026) : arrivée sur la carte par couches : la stèle avec la plongée, puis le titre et la frise (--hd .262 → .292), puis la fiche du Départ (p .288, sa cascade .rev) ; avant, les trois apparaissaient dans le même fondu (p .26) */
  if(S[1].style.visibility==='visible'){PARC.ensure();PARC.update(clamp((p-.30)/.19),dt,1-sm(.31,.38,p),clamp((p-.478)/.062),p<.478?sm(.42,.47,p):0)}   // dernier argument : bruine qui commence bien avant le dernier cairn (19/11/2026)
  // s3
  if(S[2].style.visibility==='visible'&&!staticMode&&PARC.steleShot){const sh=PARC.steleShot();if(sh&&sh.key!==shoeBd){shoeBd=sh.key;SHOE.backdrop(sh.c,sh.s)}}   // étape 4 : la stèle floue reste en fond (même image que la fin de la goutte héroïne)
  if(S[2].style.visibility==='visible'){{const L=DRP&&PARC.heroLink?PARC.heroLink():null;if(L)hLink=L;const H=DRP&&p<.535?hLink:null,hy=H?H.d[1]*(1-Math.pow(clamp((p-.5062)/.0193),1.15)):-1;SHOE.heroDrop(H,hy);SHOE.release(DRP?sm(.5245,.548,p):1);SHOE.closeUp(DRP?ease(sm(.5062,.522,p)):1,H,hy)}x45=staticMode||reduce?0:sm(.735,.79,p);S[2].style.setProperty('--x4o',(staticMode||reduce?0:sm(.735,.765,p)).toFixed(3));SHOE.toPath(x45);SHOE.entry(staticMode||reduce?1:sm(.545,.568,p));drawPuddle(clamp((p-.55)/.24),dt)}   // la basket descend dans le cadre à la fin du zoom arrière
  // s4
  if(S[3].style.visibility==='visible'){const up=updateBivouac(p);CAMP.ensure();CAMP.update(clamp((p-.78)/.14),dt,false,up)}
  updateLoopMsg(p);
  EVAP.step(p,dt);
  drawWarp(p);
  announce(sceneIndex(p));
  const intro=p<.25;document.body.classList.toggle('intro',intro);
  hint.textContent='';hint.style.opacity=0;   // 05 → 01 : « Retour au cap de départ » / « Cap retrouvé » remplacés par la phrase du passage (#lmsg), qui ne disparaît plus d'un coup au rebouclage
  const ctaOn=p<(split?.085:.05)||p>.988;   // fin de boucle : l'action principale revient avec le titre, pour que p = 1 et p = 0 soient la même imagecta.style.opacity=ctaOn?1:0;cta.style.visibility=ctaOn?'visible':'hidden';
}

/* ---------- Mode statique ---------- */
const STATIC_P=[.0,.41,.66,.86];
function drawStatic(){
  S.forEach((s,i)=>{setVars(s,palette(STATIC_P[i]));s.style.opacity=1;s.style.visibility='visible'});
  pal=palette(.66);
  layoutTools();sizeThree();sizePuddle();
  head1.style.opacity=1;head2.style.opacity=1;if(eqAEl){eqAEl.style.opacity=1;eqAEl.style.visibility='visible';eqBEl.style.opacity=1;eqBEl.style.visibility='visible'}
  chips.forEach(c=>{c.li.style.opacity=1;c.li.style.visibility='visible';c.li.style.transform=isMobile()?'none':'scale(1)';c.ln.style.strokeDashoffset=0;c.ln.style.opacity=1});
  if(THREE_OK){nRot=0;pal=palette(0);updateCompass(.2,0)}
  drawAurora(14);
  pal=palette(.4);PARC.ensure();PARC.staticView();
  drops.length=0;ripples.length=0;flights.length=0;
  pal=palette(.66);
  splash(shoeX(.5));for(let i=0;i<14;i++)stepParticles(.016);
  drawPuddle(.5,0,true);
  $('#pAbout').classList.add('on');$('#pBlog').classList.add('on');
  $('#pAbout').style.transitionDelay=$('#pBlog').style.transitionDelay='0s';
  bivtext.style.opacity=1;bivtext.style.visibility='visible';bivtext.style.pointerEvents='auto';stars.style.opacity=1;restartBtn.style.opacity=1;restartBtn.style.visibility='visible';CAMP.ensure();CAMP.update(1,0,true);
  $('#s4').style.background='var(--bg)';
}
/* Saut vers une scène en vue statique : le focus suit jusqu'au titre (tabindex -1, comme le h1 des pages), sinon la tabulation repartirait de l'ancien endroit */
function staticGo(id,h){
  const sc=document.getElementById(id),eq=h==='equiper',t=eq?$('#head2 h2'):sc.querySelector('h1,h2');
  (eq?$('#head2'):sc).scrollIntoView({behavior:'auto'});
  t.tabIndex=-1;t.focus({preventScroll:true});
}
function setStatic(v){
  staticMode=v;lenisSet(!v);document.body.classList.toggle('static',v);
  $('#tgStatic').setAttribute('aria-pressed',String(v));
  if(v){root.style.overflow='';drawStatic();scrollTo(0,0)}
  else{
    S.forEach(s=>{['--bg','--fg','--muted','--line','--acc','--acc-text','--card'].forEach(n=>s.style.removeProperty(n));s.style.background=''});
    $('#pAbout').style.transitionDelay=$('#pBlog').style.transitionDelay='';
    layoutTools();sizeThree();sizePuddle();
    drops.length=0;ripples.length=0;flights.length=0;lastStep=-1;pS=0;
  }
}

/* ---------- Défilement infini ---------- */
const maxScroll=()=>document.documentElement.scrollHeight-innerHeight;
function jumpTo(p){lenisSync();scrollTo(0,unwarp(p)*maxScroll());lenisSync();pS=p}
let lastY=0,wheelAcc=0,lap=1;
function setLap(){}   // le premier écran n'affiche plus « Se repérer · Km 0 » (nom et métier à la place) ; le tour reste compté dans lap
addEventListener('scroll',()=>{
  if(staticMode)return;
  finishLoad();
  const y=scrollY,m=maxScroll();
  if(y>=m-2&&y>lastY){lap++;setLap();jumpTo(.0004);lastY=scrollY;return}
  lastY=y;
},{passive:true});
/* Pas de retour en arrière avant l'accueil : remonter tout en haut s'arrête sur le premier écran (le tour ne revient plus à la fin de la boucle). Seule la fin du parcours reboucle vers l'accueil. */
addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2},{passive:true});

/* ---------- Commandes ---------- */
$('#railNav').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(staticMode){staticGo(b.dataset.s,b.dataset.h);return}
  smoothTo(unwarp(parseFloat(b.dataset.p))*maxScroll());
});
/* « Voir les réalisations » du hero (02/12/2026) : vrai lien vers /projects (sans JavaScript, ou ouvert dans un nouvel onglet), sinon vol direct vers l'étape 03
   de la boucle, même cible que « Les réalisations » du menu Étapes ; n'attend pas le calage de l'aiguille */
$('#ctaAlt')?.addEventListener('click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const b=$('#railNav [data-h="ascension"]');if(!b)return;e.preventDefault();
  if(TOUR.on)tourEnd(false);
  if(staticMode){staticGo(b.dataset.s,b.dataset.h);return}
  if(!loaded)finishLoad();
  smoothTo(unwarp(parseFloat(b.dataset.p))*maxScroll())});
/* Invitation à poursuivre (#scue, EVOL Compas) : même cible que « L'atelier » du menu Étapes (data-p lu dans #railNav, une seule source) */
$('#scue')?.addEventListener('click',()=>{const b=$('#railNav [data-h="equiper"]');if(!b)return;
  if(staticMode){staticGo(b.dataset.s,b.dataset.h);return}
  smoothTo(unwarp(parseFloat(b.dataset.p))*maxScroll())});
/* ---------- Menus en burger : étapes du parcours et outils de réglage (motif « disclosure » : bouton, état, panneau) ---------- */
const burgers=[...$$('.burger')];
function menuOf(b){return document.getElementById(b.getAttribute('aria-controls'))}
function setMenu(b,open){b.setAttribute('aria-expanded',String(open));const m=menuOf(b);clearTimeout(m._mo);m.classList.remove('m-out');m.inert=false;
  if(open||m.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('static')||document.documentElement.classList.contains('mnav-open')){m.hidden=!open;return}   // lectures directes : setMenu peut servir avant la déclaration de reduce / staticMode (zone morte temporelle)
  m.classList.add('m-out');m.inert=true;m._mo=setTimeout(()=>{m.classList.remove('m-out');m.inert=false;m.hidden=true},motMs('--t-ui',180))}   // sortie = entrée à l'envers (table de mouvement, docs/mouvement.md)
function closeMenus(except){burgers.forEach(b=>{if(b!==except&&b.getAttribute('aria-expanded')==='true')setMenu(b,false)})}
burgers.forEach(b=>{
  b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')!=='true';closeMenus(open?b:null);setMenu(b,open)});
  menuOf(b).addEventListener('focusout',e=>{const n=e.relatedTarget;if(n&&(menuOf(b).contains(n)||b.contains(n)))return;if(n)setMenu(b,false)});   // le focus quitte le menu : il se ferme
});
addEventListener('pointerdown',e=>{if(!e.target.closest('.menu,.burger'))closeMenus(null)});
/* Survol (souris seulement, ≥ 900 px) : « Outils » se déplie à l'horizontale ; il se referme au départ du pointeur s'il n'a pas été épinglé par un clic ou le clavier. */
{const lg=$('.ft-legal ul'),h1=$('#h1');   /* 04/12/2026 : la ligne de mentions légales s'aligne sur la marge gauche du titre (--legal-x) */
 const alignLegal=()=>{if(!lg||!h1||!document.documentElement.classList.contains('at-hero'))return;lg.style.setProperty('--legal-x','0px');const a=lg.querySelector('a');if(!a)return;const x=h1.getBoundingClientRect().left-(a.getBoundingClientRect().left+parseFloat(getComputedStyle(a).paddingLeft));lg.style.setProperty('--legal-x',Math.max(0,x).toFixed(1)+'px')};
 addEventListener('resize',alignLegal);setTimeout(alignLegal,1200);setTimeout(alignLegal,3500);document.fonts&&document.fonts.ready.then(alignLegal)}
{const tb=$('#burgerTools'),wrap=tb&&tb.closest('.hm-r'),fine=matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)');let ho=false,tOpen=0,tShut=0;
 if(wrap)(()=>{
  wrap.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||!fine.matches||staticMode)return;clearTimeout(tShut);if(tb.getAttribute('aria-expanded')==='true')return;clearTimeout(tOpen);tOpen=setTimeout(()=>{closeMenus(tb);setMenu(tb,true);ho=true},120)});
  wrap.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;clearTimeout(tOpen);if(!ho)return;tShut=setTimeout(()=>{if(ho&&!wrap.contains(document.activeElement)){setMenu(tb,false)}ho=false},260)});
  tb.addEventListener('click',e=>{if(ho){ho=false;e.stopImmediatePropagation()}},true);   // clic pendant l'ouverture au survol : on épingle le panneau au lieu de le fermer
  tb.addEventListener('keydown',()=>{ho=false});
 })();}
addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;const b=burgers.find(x=>x.getAttribute('aria-expanded')==='true');
  if(!b||document.querySelector('dialog[open]'))return;
  e.menuHandled=true;setMenu(b,false);b.focus();
});
$('#railNav').addEventListener('click',()=>{if(TOUR.on)tourEnd(false)},true);   // choisir une étape reprend la main sur le parcours guidé
$('#railNav').addEventListener('click',()=>closeMenus(null));
$('#openSet').addEventListener('click',()=>closeMenus(null));
$$('#menuTools [data-dlg],#menuTools a').forEach(b=>b.addEventListener('click',()=>closeMenus(null)));   // 03/12/2026 : Accessibilité et Back-office (démo) rejoignent le menu « Outils » ; le menu se ferme comme pour « Réglages »
/* Menu mobile (27/11/2026, < 900 px) : un seul bouton « Menu » déplie #topnav (Étapes, Projets, Outils). Échap, un clic dehors ou le focus qui sort le referment ;
   choisir une étape, Projets, le Carnet ou Réglages aussi. À partir de 900 px, le bouton est masqué et le panneau revient à la barre habituelle. */
const mnavBtn=$('#mnavBtn'),topnavEl=$('#topnav');
function mnavSet(o,back){if(!mnavBtn)return;root.classList.toggle('mnav-open',o);mnavBtn.setAttribute('aria-expanded',String(o));if(!o&&back)mnavBtn.focus()}
if(mnavBtn&&topnavEl){
  mnavBtn.addEventListener('click',()=>mnavSet(mnavBtn.getAttribute('aria-expanded')!=='true'));
  topnavEl.addEventListener('click',e=>{if(root.classList.contains('mnav-open')&&e.target.closest('#railNav button,.sec-nav a,.top-link,#openSet,#menuTools [data-dlg],#menuTools a,.top-ico'))mnavSet(false)});
  topnavEl.addEventListener('focusout',e=>{const n=e.relatedTarget;if(n&&!topnavEl.contains(n)&&n!==mnavBtn)mnavSet(false)});
  addEventListener('pointerdown',e=>{if(root.classList.contains('mnav-open')&&!e.target.closest('#topnav,#mnavBtn'))mnavSet(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('mnav-open')&&!document.querySelector('dialog[open]')){e.menuHandled=true;mnavSet(false,true)}});
  matchMedia('(min-width:900px)').addEventListener('change',m=>{if(m.matches)mnavSet(false)});
}
$('#brand').addEventListener('click',e=>{e.preventDefault();staticMode?scrollTo(0,0):jumpTo(.0004);$('#main').focus({preventScroll:true})});
/* « Aller au contenu » (18/11/2026, demande d'Adri : il menait au même endroit que le logo, #main = haut de l'accueil) : il saute
   l'en-tête et va au contenu de la scène affichée, sur son titre, sans changer de scène ; le Tab suivant atterrit sur la première
   commande de la scène. Le logo, lui, ramène au début de l'accueil. Vue statique : le premier titre de scène encore à l'écran. */
$('.skip').addEventListener('click',e=>{
  e.preventDefault();
  const hdr=document.querySelector('header.top'),hb=hdr?hdr.getBoundingClientRect().bottom:0;
  let t=staticMode?HW.find(h=>h&&h.getBoundingClientRect().bottom>hb):HW[Math.max(0,curName)];
  if(!t||t.closest('[inert]'))t=$('#main');
  if(t.tabIndex<0&&!t.hasAttribute('tabindex'))t.tabIndex=-1;
  t.focus({preventScroll:!staticMode});
});
/* Préférences de lecture (09/12/2026) : taille du texte et espacement WCAG 1.4.12, clé partagée avec les pages (utils/readingPrefs.ts) ; la classe sur <html> change les rem, on relance donc la mise en page. */
let RD={size:0,spacing:false};try{const j=JSON.parse(localStorage.getItem('reading-prefs')||'');RD={size:j.size===1||j.size===2?j.size:0,spacing:j.spacing===true}}catch(e){}
const RD_LBL=['100 %','112,5 %','125 %'];
function rdApply(){const c=document.documentElement.classList;c.toggle('rd-text-1',RD.size===1);c.toggle('rd-text-2',RD.size===2);c.toggle('rd-spacing',RD.spacing);
  const t=$('#tgText');t.textContent='Taille du texte : '+RD_LBL[RD.size];t.setAttribute('aria-label','Taille du texte : '+RD_LBL[RD.size]+'. Changer');$('#tgSpacing').setAttribute('aria-pressed',String(RD.spacing));
  try{localStorage.setItem('reading-prefs',JSON.stringify(RD))}catch(e){}
  setTimeout(()=>dispatchEvent(new Event('resize')),0)}
$('#tgText').addEventListener('click',()=>{RD.size=(RD.size+1)%3;rdApply()});
$('#tgSpacing').addEventListener('click',()=>{RD.spacing=!RD.spacing;rdApply()});
{const t=$('#tgText');t.textContent='Taille du texte : '+RD_LBL[RD.size];t.setAttribute('aria-label','Taille du texte : '+RD_LBL[RD.size]+'. Changer');$('#tgSpacing').setAttribute('aria-pressed',String(RD.spacing))}
/* Lien « Passer en vue statique » (premier Tab) : même effet que le bouton « Vue statique » des réglages, choix mémorisé, focus sur le premier titre. */
$('#skipStatic').addEventListener('click',e=>{e.preventDefault();if(!staticMode){setStatic(true);try{localStorage.setItem('asc-static','1')}catch(err){}}
  live.textContent='Vue statique activée.';const t=HW.find(h=>h)||$('#main');if(t){if(t.tabIndex<0&&!t.hasAttribute('tabindex'))t.tabIndex=-1;t.focus({preventScroll:false})}});
$('#tgPause').addEventListener('click',e=>{paused=!paused;document.body.classList.toggle('paused',paused);e.currentTarget.setAttribute('aria-pressed',String(paused))});
/* Perte de contexte WebGL (GPU saturé, onglet en arrière-plan, pilote) : un écouteur en capture sur le document couvre les quatre scènes, la boussole, la carte, la flaque et le bivouac, sans toucher à chacune. On bascule en vue statique, qui ne dépend pas de la 3D, et on l'annonce. */
document.addEventListener('webglcontextlost',e=>{
  if(DEAD||staticMode||!(e.target instanceof HTMLCanvasElement))return;
  setStatic(true);
  live.textContent='Le rendu 3D a été interrompu par votre appareil. La vue statique, qui contient les mêmes contenus, a pris le relais.';
},{capture:true,signal:__sig});
$('#tgStatic').addEventListener('click',()=>{setStatic(!staticMode);try{localStorage.setItem('asc-static',staticMode?'1':'0')}catch(e){}});
$('#tgNight').addEventListener('click',e=>{
  theme=theme==='dark'?'light':'dark';root.dataset.theme=theme;applyDialTheme();
  try{localStorage.setItem('color-mode',theme)}catch(err){}
  dispatchEvent(new CustomEvent('cordee-theme',{detail:theme}));   // LoopHome.vue met à jour useColorMode : les pages suivent sans rechargement
  e.currentTarget.setAttribute('aria-pressed',String(theme==='dark'));
  if(staticMode)drawStatic();
});
root.dataset.theme=theme;$('#tgNight').setAttribute('aria-pressed',String(theme==='dark'));
$('#tgStatic').setAttribute('aria-pressed',String(staticMode));
// Mode terrain : bascule la classe, mémorise, et passe en vue statique ; en le quittant, retour à la 3D sauf si le visiteur, son appareil ou sa connexion demandent la vue statique
$('#tgField').setAttribute('aria-pressed',String(prefField));
$('#tgField').addEventListener('click',e=>{
  const on=!document.documentElement.classList.contains('field-mode');
  document.documentElement.classList.toggle('field-mode',on);
  try{localStorage.setItem('field-mode',on?'1':'0')}catch(err){}
  e.currentTarget.setAttribute('aria-pressed',String(on));
  let keepStatic=false;try{keepStatic=localStorage.getItem('asc-static')==='1'}catch(err){}
  if(on&&!staticMode)setStatic(true);
  else if(!on&&staticMode&&!reduce&&!(LOADERS&&LOADERS.lite)&&!keepStatic)setStatic(false);
});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{layoutTools();sizeThree();sizePuddle();if(staticMode)drawStatic()},80)});


/* ---------- Raccourci recruteur, pied de page, dialogues ---------- */
const dlg=$('#dlg');
$('#ftContact').addEventListener('click',()=>{
  finishLoad();
  bivSet(true);
  if(staticMode){staticGo('s4');return}
  root.style.overflow='';jumpTo(.845);$('#main').focus({preventScroll:true});
});
const DLG={
  legal:{t:'Mentions légales',b:`<h3>Éditeur</h3><p>Adrien Neyron, entrepreneur individuel, 1435 route de la Barliette, 74300 Araches-la-Frasse (France). SIRET : 834 362 758 00031.</p>
    <h3>Directeur de la publication</h3><p>Adrien Neyron.</p>
    <h3>Contact</h3><p><a href="mailto:adrien.neyron@gmail.com">adrien.neyron@gmail.com</a></p>
    <h3>Hébergeur</h3><p>Vercel Inc., États-Unis (vercel.com).</p>
    <h3>Crédits</h3><p>Les photos d\'ambiance viennent d\'Unsplash ; chaque crédit figure sur la fiche du projet concerné.</p><p>Titres : police « Cormorant Garamond » © The Cormorant Project Authors, licence <a href="https://openfontlicense.org/" target="_blank" rel="noopener">SIL OFL 1.1<span class="sr-only"> (nouvel onglet)</span></a>, hébergée sur ce site.</p>
    <h3>Données personnelles</h3><p>Météo locale : pour afficher l\'altitude et la météo en bas de l\'écran, votre ville approximative est déduite de votre adresse IP par l\'hébergeur (Vercel). Seules des coordonnées arrondies (à une dizaine de kilomètres près) sont transmises au service météo Open-Meteo (open-meteo.com), sans votre adresse IP. Aucune de ces données n\'est conservée.</p><p>Le formulaire de contact sert uniquement à répondre à votre demande. Droits d\'accès, de rectification et de suppression : <a href="mailto:adrien.neyron@gmail.com">adrien.neyron@gmail.com</a>.</p><p><a href="/mentions-legales">Version complète</a></p>`},
  a11y:{t:'Déclaration d\'accessibilité',b:`<p>Ce site vise la conformité au niveau AA des WCAG 2.1 et au RGAA 4.1.</p>
    <h3>État de conformité</h3><p>Non évalué à ce jour : un audit RGAA complet sera réalisé et cette déclaration mise à jour. Des contrôles automatisés (axe-core) sont exécutés à chaque livraison.</p>
    <h3>Ce qui est prévu</h3><ul><li>Tout le contenu est en texte ; la 3D et les décors sont ignorés par les lecteurs d'écran.</li><li>Un plan de navigation permet d'atteindre chaque scène au clavier.</li><li>Boutons « Pause », « Vue statique » et « Mode nuit ». La vue statique s'active seule si votre appareil demande moins d'animations.</li><li>Lien d'évitement, focus visible, cibles d'au moins 44 px.</li></ul>
    <h3>Signaler un problème</h3><p><a href="mailto:adrien.neyron@gmail.com">adrien.neyron@gmail.com</a> — <a href="/accessibilite">version complète</a></p>
    <h3>Voie de recours</h3><p>Sans réponse satisfaisante, vous pouvez saisir le Défenseur des droits (defenseurdesdroits.fr).</p>
    <h3>Établie le</h3><p>29 septembre 2026.</p>`}
};
$$('[data-dlg]').forEach(b=>b.addEventListener('click',()=>{
  const c=DLG[b.dataset.dlg];$('#dlgT').textContent=c.t;$('#dlgB').innerHTML=c.b;
  root.style.overflow='hidden';dlg.showModal();
}));
$('#dlgX').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{root.style.overflow=''});



/* ---------- Détails vivants : aiguille, vibrations, sons en couches, ligne du jour ---------- */
const ptr={x:0,y:0,t:-99};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){ptr.x=e.clientX;ptr.y=e.clientY;ptr.t=tNow}},{passive:true});
const orient={on:false,heading:null};
function onOrient(e){
  let h=null;
  if(typeof e.webkitCompassHeading==='number')h=e.webkitCompassHeading;
  else if(e.absolute&&e.alpha!=null)h=360-e.alpha;
  if(h!=null)orient.heading=h;
}
async function setOrient(on){
  const b=$('#tgOrient');
  if(on){
    try{
      if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
        const r=await DeviceOrientationEvent.requestPermission();
        if(r!=='granted'){b.setAttribute('aria-pressed','false');return}
      }
      addEventListener('deviceorientationabsolute',onOrient,true);addEventListener('deviceorientation',onOrient,true);
      orient.on=true;
    }catch(err){orient.on=false}
  }else{
    removeEventListener('deviceorientationabsolute',onOrient,true);removeEventListener('deviceorientation',onOrient,true);
    orient.on=false;orient.heading=null;
  }
  b.setAttribute('aria-pressed',String(orient.on));
}
$('#tgOrient').addEventListener('click',()=>setOrient(!orient.on));
if(('ontouchstart' in window||navigator.maxTouchPoints>0)&&typeof DeviceOrientationEvent!=='undefined')$('#rowOrient').hidden=false;

let hapticOn=true;try{hapticOn=localStorage.getItem('asc-haptic')!=='0'}catch(e){}
function haptic(p){if(hapticOn&&!reduce&&!paused&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}
if(navigator.vibrate)$('#rowHaptic').hidden=false;
$('#tgHaptic').setAttribute('aria-pressed',String(hapticOn));
$('#tgHaptic').addEventListener('click',e=>{hapticOn=!hapticOn;e.currentTarget.setAttribute('aria-pressed',String(hapticOn));try{localStorage.setItem('asc-haptic',hapticOn?'1':'0')}catch(err){}if(hapticOn)haptic(15)});

let lastBlip=0;
function blip(freq,dur,vol,q=1.2,type='bandpass'){
  if(!soundOn||!actx||!whiteBuf)return;
  const t=actx.currentTime;if(t-lastBlip<.06)return;lastBlip=t;
  const src=actx.createBufferSource();src.buffer=whiteBuf;
  const f=actx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
  const g=actx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  src.connect(f);f.connect(g);g.connect(actx.destination);src.start(t,Math.random(),dur+.05);
}
const tick=()=>blip(2800,.045,.3,6);
const tickSoft=()=>blip(3600,.028,.14,8);   // clic d'horlogerie discret au survol des métriques
const crunch=()=>blip(2600+Math.random()*1400,.09,.22,.8,'highpass');
let lastStepIdx=-1;
function stepSounds(p){
  const i=Math.floor(p/.004);
  if(i!==lastStepIdx){lastStepIdx=i;if(p>.3&&p<.5)crunch()}
}

/* Bas d'écran : altitude, heure et météo du lieu du visiteur (heure du navigateur ; altitude et météo via /api/local-weather,
   géolocalisation IP de Vercel + Open-Meteo). Sans position connue (en local, ou si l'API échoue) : seulement l'heure. */
function updateLive(){
  $('#live2').textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
}
function updateWeather(){
  fetch('/api/local-weather').then(r=>r.ok?r.json():null).then(w=>{
    if(!w||!w.located)return;
    $('#alt').textContent=w.altitude.toLocaleString('fr-FR');$('#hudAlt').hidden=false;
    $('#hudWx').textContent=` · ${w.temperature} °C${w.weather?' '+w.weather:''}`;$('#hudWx').hidden=false;
  }).catch(()=>{});
}
updateWeather();__ivs.push(setInterval(updateWeather,15*60000));
updateLive();__ivs.push(setInterval(updateLive,30000));

/* ---------- Grands mots, altimètre latéral, son ---------- */
/* WAYFINDER, C. Altitude (18/11/2026) : la barre de droite devient l'indicateur de navigation. Repère actif = l'étape
   réellement affichée (announce ← sceneIndex(p)), numéro « 02 / 05 » (5 étapes, total connu), étapes passées marquées.
   Au clavier (html.wf-kb, posé par utils/wayfinder.ts) le repère actif s'affiche à côté du curseur ; au survol de la barre,
   le nom de chaque repère, le suivant signalé. Décoratif (aria-hidden) : le menu « Étapes » porte la même information
   (aria-current). Échap masque les noms affichés au survol (WCAG 1.4.13). Voir docs/wayfinder.md. */
let railLbl=null,railI=-1;
function railMark(i){
  const rail=document.querySelector('.altrail');if(!rail)return;
  if(!railLbl){
    const names=$$('#railNav button .m').map(b=>b.textContent.trim()),ticks=[...rail.querySelectorAll('.tk')];ticks.forEach((t,j)=>{t.dataset.k=j});   // data-k : repère stable pour la mise en page de la carte (CSS)
    railLbl=ticks.map((t,j)=>{const l=document.createElement('span');l.className='wl';l.dataset.i=j;l.style.top=t.style.top;
      l.innerHTML='<b>'+String(j+1).padStart(2,'0')+'</b> '+esc(names[j]||'')+'<em> · suivant</em>';rail.appendChild(l);return l});
    rail.addEventListener('mouseleave',()=>rail.classList.remove('hush'));
    addEventListener('keydown',e=>{if(e.key==='Escape')rail.classList.add('hush')});   // pas d'arrêt de propagation : Échap garde son rôle ailleurs
    {const cap=$('#railCap');if(cap)cap.addEventListener('click',()=>{const b=$$('#railNav button')[railI+1];if(b)b.click()})}   // capsule (EVOL Compas) : étape suivante, raccourci souris du menu « Étapes »
    /* 02/12/2026 : chaque repère de la barre devient un vrai bouton (saut direct, état actif aria-current="step"). La barre reste décorative (aria-hidden) :
       les boutons vivent dans une nav sœur posée juste avant elle (aucun élément focusable dans une zone aria-hidden), alignés sur les repères ;
       même action que le menu « Étapes » (clic délégué : fin de la visite, vue statique, défilement). Survol ou focus d'un bouton : la liste des noms s'affiche (CSS). */
    {const nav=document.createElement('nav');nav.className='railjump';nav.id='railJump';nav.setAttribute('aria-label','Accès direct aux étapes');
     nav.innerHTML=ticks.map((t,j)=>'<button type="button" style="top:'+t.style.top+'" data-i="'+j+'" data-tip="'+esc(names[j]||'')+'" aria-label="Étape '+String(j+1).padStart(2,'0')+' sur '+String(ticks.length).padStart(2,'0')+' : '+esc(names[j]||'')+'"><i aria-hidden="true"></i></button>').join('');
     /* corde à nœuds de huit (03/12/2026) : en bas de la corde, « Défiler » mène à l'étape suivante (vrai bouton, même action que le menu « Étapes ») */
     nav.insertAdjacentHTML('beforeend','<button type="button" class="rj-next" data-next="1" aria-label="Défiler vers l\'étape suivante"><span aria-hidden="true">Défiler</span><svg aria-hidden="true" focusable="false" viewBox="0 0 10 14" width="10" height="14"><path d="M5 0v12M1.5 8.5 5 12l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg></button>');
     rail.before(nav);nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const m=$$('#railNav button')[b.dataset.next?railI+1:+b.dataset.i];if(m)m.click()})}
  }
  if(i===railI)return;railI=i;
  const n=railLbl.length,nm=$$('#railNav button .m')[i];
  $('#railNum').textContent=String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
  $('#railName').textContent=nm?nm.textContent.trim():'';
  {const hs=$('#hdrStep');if(hs){hs.querySelector('.hs-n').textContent=String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');hs.querySelector('.hs-t').textContent=nm?nm.textContent.trim():''}}   /* 12/12/2026 : étape courante dans l'en-tête mobile (la barre de droite n'a pas de noms sans survol) */
  railLbl.forEach((l,j)=>{l.classList.toggle('on',j===i);l.classList.toggle('past',j<i);l.classList.toggle('next',j===i+1)});
  $$('#railJump button').forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  {const cn=$('#railCapN');if(cn){const v=String(i+1).padStart(2,'0');if(cn.textContent!==v){const up=+v>+(cn.textContent||0);cn.textContent=v;if(!reduce&&cn.animate)cn.animate([{transform:`translateY(${up?70:-70}%)`,opacity:0},{transform:'none',opacity:1}],{duration:motMs('--t-ui',180),easing:'cubic-bezier(.2,.7,.2,1)'})}}   /* 01/12/2026 : le numéro roule (vers le haut en avançant) */{const tks=[...rail.querySelectorAll('.tk')];tks.forEach((t,j)=>{t.classList.toggle('past',j<i);t.classList.toggle('on',j===i)});rail.classList.toggle('last',i>=n-1);{const nx=$('#railJump .rj-next');if(nx)nx.hidden=i>=n-1}
   /* règle graduée (03/12/2026, inspiration SafeWorld) : un crochet encadre l'étape en cours, de son repère au suivant */
   const brk=rail.querySelector('.brk')||(()=>{const e=document.createElement('i');e.className='brk';rail.appendChild(e);return e})(),t0=parseFloat(tks[i].style.top),t1=i<n-1?parseFloat(tks[i+1].style.top):100;brk.style.top=t0+'%';brk.style.height=Math.max(2,t1-t0)+'%'}}   // capsule numérotée, repères passés pleins, pas de flèche à la dernière étape
  rail.classList.toggle('map',i===2);rail.classList.toggle('biv',i===4);rail.classList.toggle('nm-hover',i<2);   /* 03/12/2026 (Adri) : étapes 01 et 02, le nom vertical doublait le titre de la scène : il n'apparaît qu'au survol (ou au focus clavier) */{const rj=$('#railJump');if(rj)rj.classList.toggle('map',i===2)}   // altimètre (03/12/2026) : au bivouac, la carte « Posons le sac » longe la barre, les altitudes s'effacent   // carte des étapes : les points des cairns sont la navigation, le repère « 03 / 05 » et la liste du survol s'effacent (pas de doublon)
}
const railDot=$('#railDot'),railDone=$('#railDone');let mapRail=null,trkSet=null,railAlv=null;
const RAIL_J=parseFloat(($$('.altrail .tk')[2]||{style:{top:'41%'}}).style.top)||41;   // repère 03 « L'ascension » sur la barre globale : point de jonction de la ligne des cairns
const HW=[$('#h1'),$('#head2 h2'),$('#h-map'),$('#h-flaque'),$('#h-biv')];
function updateExtras(p,pr){
  const skew=(reduce||paused)?0:clamp((pr-p)*500,-8,8);
  {const r=mapRail?mapRail(p):null;   // zone de la carte : la barre globale se fige sur le repère 03 et la ligne secondaire des cairns se déploie (trkSet, plus bas)
   {const tv=r?lerp(p*100,RAIL_J,r.zk):p*100,tp=tv.toFixed(2)+'%';railDot.style.top=tp;railDone.style.height=tp;railDot.classList.toggle('up',tv>55);
    {const A=railAlv||(railAlv=$$('.altrail .alv').map(e=>[e,parseFloat(e.style.top)]));A.forEach(([e,t])=>e.classList.toggle('near',Math.abs(t-tv)<6))}}   // altimètre : l'altitude que croise le curseur s'efface (sa pastille la recouvrirait)
   if(trkSet)trkSet(r);}
  if(!reduce){
    const W=[[HW[0],p<.5?lerp(800,350,sm(0,.05,p)):lerp(350,800,sm(.95,1,p))],[HW[1],lerp(800,350,sm(.06,.14,p))],[HW[2],lerp(800,350,sm(.27,.36,p))],[HW[3],lerp(800,350,sm(.51,.6,p))],[HW[4],lerp(800,350,sm(.79,.86,p))]];
    W.forEach(([el,w])=>{el.style.fontVariationSettings=`'wght' ${Math.round(w)}`});
  }
}
let actx=null,windG=null,noiseBuf=null,whiteBuf=null,soundOn=false,lastWind=0;
function initAudio(){
  actx=new (window.AudioContext||window.webkitAudioContext)();
  const len=actx.sampleRate*2;
  noiseBuf=actx.createBuffer(1,len,actx.sampleRate);whiteBuf=actx.createBuffer(1,len,actx.sampleRate);
  const a=noiseBuf.getChannelData(0),b=whiteBuf.getChannelData(0);let last=0;
  for(let i=0;i<len;i++){const w=Math.random()*2-1;b[i]=w;last=(last+.02*w)/1.02;a[i]=last*3.5}
  const src=actx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
  const lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;
  const lfo=actx.createOscillator();lfo.frequency.value=.12;const lg=actx.createGain();lg.gain.value=180;lfo.connect(lg);lg.connect(lp.frequency);
  windG=actx.createGain();windG.gain.value=0;
  src.connect(lp);lp.connect(windG);windG.connect(actx.destination);src.start();lfo.start();
}
function setSound(on){
  soundOn=on;$('#tgSound').setAttribute('aria-pressed',String(on));$('#tgSoundTop').setAttribute('aria-pressed',String(on));
  if(on){if(!actx)initAudio();actx.resume()}
  if(windG)windG.gain.setTargetAtTime(on?.16*(1-.9*sm(.8,.9,pS)):0,actx.currentTime,.4);
}
function watchBeep(){   /* 04 → 05 (01/12/2026) : arrivée au bivouac, son activé seulement : deux bips très doux de montre GPS (« arrêt enregistré ») */
  if(!soundOn||!actx)return;const t=actx.currentTime;
  [0,.14].forEach(o=>{const os=actx.createOscillator(),g=actx.createGain();os.type='sine';os.frequency.value=1760;g.gain.setValueAtTime(0,t+o);g.gain.linearRampToValueAtTime(.035,t+o+.01);g.gain.exponentialRampToValueAtTime(.0005,t+o+.09);os.connect(g).connect(actx.destination);os.start(t+o);os.stop(t+o+.1)})}
function splashSound(){   // pas dans l'eau : bruit feutré qui s'assombrit, avec un petit « plop » grave
  if(!soundOn||!actx)return;
  const t=actx.currentTime,src=actx.createBufferSource();src.buffer=whiteBuf;
  const lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(2400,t);lp.frequency.exponentialRampToValueAtTime(500,t+.3);
  const g=actx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.34);
  src.connect(lp);lp.connect(g);g.connect(actx.destination);src.start(t,Math.random(),.4);
  const o=actx.createOscillator(),og=actx.createGain();o.type='sine';o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(90,t+.16);
  og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(.07,t+.01);og.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(og);og.connect(actx.destination);o.start(t);o.stop(t+.22);
}
$('#tgSound').addEventListener('click',()=>setSound(!soundOn));
$('#tgSoundTop').addEventListener('click',()=>setSound(!soundOn));
const tgEco=$('#tgEco');
function ecoSync(){tgEco.setAttribute('aria-pressed',String(QC.tier>=1))}
tgEco.addEventListener('click',()=>{const on=QC.tier<1;QC.tier=on?Math.max(1,QC.base):0;try{localStorage.setItem('asc-eco',on?'1':'0')}catch(e){}applyQuality();ecoSync()});
ecoSync();
function setCharte(v){
  charte=v?'expe':'papier';root.dataset.charte=charte;$('#tgCharte').setAttribute('aria-pressed',String(v));
  try{localStorage.setItem('asc-charte',charte)}catch(e){}
  if(staticMode)drawStatic();
}
$('#tgCharte').addEventListener('click',()=>setCharte(charte!=='expe'));
root.dataset.charte=charte;$('#tgCharte').setAttribute('aria-pressed',String(charte==='expe'));
const setDlg=$('#setDlg');
$('#openSet').addEventListener('click',()=>{root.style.overflow='hidden';setDlg.showModal()});
$('#setX').addEventListener('click',()=>setDlg.close());
setDlg.addEventListener('click',e=>{if(e.target===setDlg)setDlg.close()});
setDlg.addEventListener('close',()=>{root.style.overflow=''});


/* ---------- Points d'interaction : qualités aux points cardinaux, compétences, expérience ---------- */
const HOT={   // ton éditorial (23/11/2026) : k surtitre (point cardinal), t titre, d chapô, x paragraphe (textes fixes, pas dans /admin ; plus de « Ex. »)
  n:{k:'Nord',t:'Résilience',d:'Garder le cap quand un bug bloque tout.',x:'En production, je reproduis le problème, je l\'isole, je le corrige. Puis un test l\'empêche de revenir.',b:0,p:[0,1.40],r:.42},
  e:{k:'Est',t:'Écoute active',d:'Comprendre avant de construire.',x:'Avant d\'écrire une ligne, je reformule le besoin avec l\'équipe pour vérifier que nous parlons de la même chose.',b:90,p:[1.36,0],r:.42},
  s:{k:'Sud',t:'Stabilité',d:'Rester clair sous la pression.',x:'Quand la livraison se resserre, je découpe, je garde l\'essentiel et je tiens l\'équipe informée.',b:180,p:[0,-1.46],r:.40},
  o:{k:'Ouest',t:'Ouverture d\'esprit',d:'Apprendre en construisant.',x:'Ce portfolio en est la preuve : un compas 3D en Three.js, appris pièce par pièce.',b:270,p:[-1.36,0],r:.42}
};
const tip=$('#tip'),tipT=$('#tipT'),tipD=$('#tipD'),tipK=$('#tipK'),tipL=$('#tipL');let tipShown=null;   // surtitre, titre, chapô, paragraphe
/* Centre du cadran = second déclencheur de la visite guidée existante (23/11/2026, demande d'Adri ; pas une nouvelle fonctionnalité).
   Au clic : onde terracotta et libellé « Visite guidée » (confirmation), puis startTour(), exactement comme le bouton « Lancer la visite guidée » :
   même parcours, même barre (étape n / total, étape suivante, pause, arrêt). Raccourci souris / tactile : aria-hidden et hors tabulation,
   l'équivalent clavier est le bouton #cta. Visible avec les zones du cadran (premier écran), jamais pendant la visite ni en vue statique. */
const dialGo=document.createElement('button');dialGo.type='button';dialGo.className='dial-go';dialGo.tabIndex=-1;dialGo.setAttribute('aria-hidden','true');
dialGo.innerHTML='<i class="dg-ring"></i><i class="dg-ring dg-r2"></i><span class="dg-l">Visite guidée</span>';S[0].appendChild(dialGo);
let dialGoT=0;
dialGo.addEventListener('click',()=>{if(!loaded||staticMode||TOUR.on)return;haptic(10);tick();
  dialGo.classList.remove('fire');void dialGo.offsetWidth;dialGo.classList.add('fire');
  clearTimeout(dialGoT);dialGoT=setTimeout(()=>{dialGo.classList.remove('fire');startTour()},reduce?0:560)});
const hotEls=Object.keys(HOT).map(k=>{
  const b=document.createElement('button');b.type='button';b.className='hot';b.dataset.k=k;
  b.setAttribute('aria-label',HOT[k].t);b.setAttribute('aria-pressed','false');   // chapô et paragraphe : lus via aria-describedby → #tip au focus (surtitre et titre aria-hidden : pas de répétition du nom)
  S[0].appendChild(b);return b;
});
let aimK=0;   // pivot de la montre vers l'utilisateur pendant la visée d'une zone (survol, focus, clic)
function refreshAim(){
  aimKey=pinnedKey||hoverKey;
  hotEls.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.k===pinnedKey));if(b.dataset.k===aimKey)b.setAttribute('aria-describedby','tip');else b.removeAttribute('aria-describedby')});
  if(dialAimK!==aimKey&&dialTex){dialAimK=aimKey;makeDial();dialTex.needsUpdate=true}
    if(aimKey){const H=HOT[aimKey];if(tipShown!==aimKey){tipShown=aimKey;tipK.textContent=H.k+' · '+String(H.b).padStart(3,'0')+'°';tipT.textContent=H.t;tipL.textContent=H.d;tipD.textContent=H.x;
      tip.classList.remove('rv');void tip.offsetWidth;requestAnimationFrame(()=>{if(tipShown)tip.classList.add('rv')})}   // cascade rejouée à chaque nouveau point
      tip.classList.add('on')}else{tip.classList.remove('on','rv');tipShown=null}
}
hotEls.forEach(b=>{
  const k=b.dataset.k;
  // survol : géré par les secteurs (sectorAt), plus par le bouton lui-même
  b.addEventListener('focus',()=>{hoverKey=k;refreshAim();tickSoft()});
  b.addEventListener('blur',()=>{if(hoverKey===k)hoverKey=null;refreshAim()});
  b.addEventListener('click',()=>{pinnedKey=pinnedKey===k?null:k;refreshAim();haptic(10);tick()});
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&pinnedKey){pinnedKey=null;refreshAim()}});
/* Azimuts du cadran (18/11/2026, demande d'Adri, remplace les secteurs de 90° et les balises de la veille) :
   l'aiguille suit la souris ; quand la souris passe à l'azimut d'un point cardinal (±12° autour de N, E, S, O, vu du centre du cadran),
   l'aiguille s'y cale, la lettre s'éclaire et la carte HUD s'ouvre ; entre deux points, rien n'est ouvert (l'azimut défile en direct).
   On ne quitte le point qu'au-delà de ±18° (pas de bascule). Angles mesurés vers les boutons de zone projetés (inclinaison prise en compte).
   Zone utile : toute la page (AZ_REACH), hors du centre du cadran (18 % du rayon). Souris / stylet seulement. */
const AZ_IN=12,AZ_OUT=18,SECT_DEAD=.18,AZ_REACH=Infinity;   // AZ_REACH : portée en rayons d'écran ; toute la page depuis le 18/11/2026 (demande d'Adri ; avant : 2,6)
let sectorKey=null,sectorOn=false,ptrIn=false;
addEventListener('pointermove',e=>{ptrIn=e.pointerType!=='touch'},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{ptrIn=false;updateSector()});
/* 02/12/2026 (correction 02) : souris sur le texte du hero (#head1, marge 24 px) → aucune carte ne s'ouvre ; avant, la colonne de gauche étant à l'azimut « O »,
   la carte Ouest venait couvrir la fin du titre. Rectangle relu au plus toutes les 500 ms (pas de lecture de mise en page à chaque image). */
let headR=null,headAt=-1e9;
function overHeadText(){const n=performance.now();if(n-headAt>500){headAt=n;const h=$('#head1');headR=h?h.getBoundingClientRect():null}
  return !!headR&&headR.width>0&&ptr.x>=headR.left-24&&ptr.x<=headR.right+24&&ptr.y>=headR.top-24&&ptr.y<=headR.bottom+24}
function sectorAt(){
  if(!ptrIn||!sectorOn)return null;
  if(overHeadText())return null;
  const c=hotEls.map(b=>[parseFloat(b.style.left),parseFloat(b.style.top)]),cx=(c[1][0]+c[3][0])/2,cy=(c[0][1]+c[2][1])/2;   // centre = milieu E–O et N–S
  const dx=ptr.x-cx,dy=ptr.y-cy,dist=Math.hypot(dx,dy),R=Math.max(...c.map(([x,y])=>Math.hypot(x-cx,y-cy)))*DIAL_R/1.4;   // R : bord de l'écran (les zones sont à ~1,4 unité du centre, l'écran à 1,98)
  if(dist>R*AZ_REACH||dist<R*SECT_DEAD)return dist<R*SECT_DEAD?sectorKey:null;   // portée : tout autour de la montre (pas seulement l'écran : en pratique la souris tourne autour du boîtier) ; centre : on garde le point en cours
  const a=Math.atan2(dy,dx),diff=i=>{let d=Math.abs(Math.atan2(c[i][1]-cy,c[i][0]-cx)-a)*57.3;return d>180?360-d:d};
  const ks=Object.keys(HOT),ds=ks.map((k,i)=>diff(i)),best=ds.indexOf(Math.min(...ds)),cur=ks.indexOf(sectorKey);
  if(cur>=0&&ds[cur]<AZ_OUT)return sectorKey;   // on reste calé tant qu'on ne s'éloigne pas de plus de 18°
  return ds[best]<AZ_IN?ks[best]:null;
}
function updateSector(){
  const k=sectorAt();if(k===sectorKey)return;sectorKey=k;
  hoverKey=k;refreshAim();document.body.style.cursor=k?'pointer':'';
  if(k){if(!paused&&!reduce)tickSoft();hintGone()}
}
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')updateSector()},{passive:true});
addEventListener('click',e=>{if(sectorKey&&!e.target.closest('a,button,input,textarea,select,label,dialog,.tip')){pinnedKey=pinnedKey===sectorKey?null:sectorKey;refreshAim();haptic(10);tick()}});   // clic quand un point est visé : épingle sa carte (comme le bouton)
/* Indication d'accueil sur le cadran : le cercle de la zone « Écoute » (E) pulse (.hot.hint). La micro-carte « Explorer l'instrument » (#dhint) a été retirée le 18/11/2026 (demande d'Adri).
   Une fois par visite ; disparaît à la première interaction (clic, touche, molette, toucher, survol d'une zone du cadran) ou après 8 s.
   Le simple mouvement de la souris ne la ferme pas : c'est justement ce qu'elle invite à faire. */
const HINT_MS=8000;let hintState=0,hintT=0;   // 0 en attente, 1 affichée, 2 terminée
try{if(sessionStorage.getItem('cordee-hint'))hintState=2}catch(e){}
function hintGone(){if(hintState===2)return;hintState=2;clearTimeout(hintT);hotEls.forEach(b=>b.classList.remove('hint'));try{sessionStorage.setItem('cordee-hint','1')}catch(e){}}
['pointerdown','keydown','wheel','touchstart'].forEach(t=>addEventListener(t,hintGone,{passive:true,capture:true}));
hotEls.forEach(b=>b.addEventListener('pointerenter',hintGone));
const TIP_LEAD=40,TIP_DIAL_R=2.3;   // TIP_DIAL_R : rayon extérieur de la lunette (unités de la montre), le trait part de la zone et sort du cadran ; TIP_LEAD : longueur minimale du trait lumineux entre la zone et l'infobulle (bureau), = --lead de .tip.side-r/-l
const _pv=THREE_OK?new THREE.Vector3():null,_pw=THREE_OK?new THREE.Vector3():null;
function placeHot(p){
  if(aimKey){const D=57.3,ry=clamp(stand.rotation.y*D*.6,-16,16),rx=clamp(-stand.rotation.x*D*.6,-12,12);   // infobulle holographique : elle pivote avec le cadran (orientation atténuée pour rester lisible) ; le reflet suit la souris
    tip.style.setProperty('--ry',ry.toFixed(1)+'deg');tip.style.setProperty('--rx',rx.toFixed(1)+'deg');tip.style.setProperty('--sx',(50+tiltS.x*40).toFixed(1)+'%')}
  const w=sz(cv)[0],h=sz(cv)[1],vis1=loaded?(p<.5?(1-sm(CSP-.02,CSP,p))*(1-clamp(hkMove*8)):sm(.98,1,p)):0;   // (23/11/2026) et dès que le compas glisse vers la gauche : plus de carte des points cardinaux pendant le déplacement   // les zones du cadran ne sont plus disponibles dès que les boutons du boîtier apparaissent
  stand.updateMatrixWorld(true);
  hotEls.forEach(b=>{
    const H=HOT[b.dataset.k];
    _pv.set(H.p[0],H.p[1],.06);group.localToWorld(_pv);_pv.project(cam);
    _pw.set(H.p[0]+H.r,H.p[1],.06);group.localToWorld(_pw);_pw.project(cam);
    const x=(_pv.x*.5+.5)*w,y=(-_pv.y*.5+.5)*h,d=Math.max(44,Math.abs(_pw.x-_pv.x)*w);
    b.style.left=x.toFixed(1)+'px';b.style.top=y.toFixed(1)+'px';b.style.width=b.style.height=d.toFixed(1)+'px';
    b.style.opacity=vis1.toFixed(2);b.style.visibility=vis1<.05?'hidden':'visible';
    if(b.dataset.k===aimKey){   // bureau : à côté de la zone, relié par un trait horizontal qui sort du cadran ; mobile ou pas de place : dessous, filet vertical
      const k=b.dataset.k,ex=Math.sqrt(Math.max(0,TIP_DIAL_R*TIP_DIAL_R-H.p[1]*H.p[1]));   // demi-largeur du cadran (bord de la lunette) à la hauteur de la zone
      _pw.set(ex,H.p[1],.06);group.localToWorld(_pw);_pw.project(cam);const eR=(_pw.x*.5+.5)*w;
      _pw.set(-ex,H.p[1],.06);group.localToWorld(_pw);_pw.project(cam);const eL=(_pw.x*.5+.5)*w;
      const tw=tip.offsetWidth,th=tip.offsetHeight;   /* 04/12/2026 : micro-étiquette de visée (cap · mot-clé), posée sous le cadran, jamais sur le rail d'étapes à droite ni sur le cadran ; mobile : sous la zone */
      tip.classList.remove('side-r','side-l');tip.style.removeProperty('--lead');
      if(w>=1000&&DIAL.r>5){const RAIL=132,cx=clamp(DIAL.cx,tw/2+16,w-tw/2-RAIL);tip.style.left=cx.toFixed(1)+'px';tip.style.top=Math.min(DIAL.cy+DIAL.r*1.14+10,h-th-16).toFixed(1)+'px'}
      else{tip.style.left=clamp(x,tw/2+16,w-tw/2-16).toFixed(1)+'px';tip.style.top=(y+d/2+14).toFixed(1)+'px'}}
  });
  {const on=vis1>.5&&!staticMode&&!TOUR.on&&DIAL.r>5,d=Math.max(44,DIAL.r*.42);   // centre du cadran : déclencheur de la visite guidée
   dialGo.style.left=DIAL.cx.toFixed(1)+'px';dialGo.style.top=DIAL.cy.toFixed(1)+'px';dialGo.style.width=dialGo.style.height=d.toFixed(1)+'px';
   dialGo.style.visibility=on||dialGo.classList.contains('fire')?'visible':'hidden'}
  sectorOn=loaded&&vis1>.5&&!staticMode&&(reduce||p<(LAY.sx>0?.035:.02));if(ptrIn||sectorKey)updateSector();   /* 30/11/2026 : l'aimantage aux points cardinaux s'arrête dès que l'aiguille prend le cap de L'atelier (sinon la carte « Ouest » s'ouvrait en plein passage) */
  if(!sectorOn&&(aimKey||pinnedKey||hoverKey)){pinnedKey=hoverKey=sectorKey=null;document.body.style.cursor='';refreshAim();if(hotEls.includes(document.activeElement))document.activeElement.blur()}   // étape suivante (zones masquées) : la carte se ferme toujours, même épinglée ou ouverte au clavier
  if(hintState===0&&loaded&&vis1>.95&&!staticMode&&/\balt-(end|skip)\b/.test(root.className)){   /* 02/12/2026 : l'anneau d'invitation attend que le texte du hero soit posé (pas de concurrence pendant l'entrée) */hintState=1;hotEls.find(b=>b.dataset.k==='e').classList.add('hint');hintT=setTimeout(hintGone,HINT_MS)}
}

/* ---------- Boutons du boîtier : chacun fait apparaître une carte de l'atelier (survol ou focus), le clic ouvre sa fiche ----------
   Avec une souris, les cartes restent cachées tant qu'aucun bouton n'est survolé, puis toutes s'affichent en fin de scène. Sur écran tactile, sur mobile,
   en vue statique ou sans 3D, toutes les cartes restent visibles comme avant. */
const hoverCards=()=>THREE_OK&&!staticMode&&!isMobile()&&matchMedia('(hover:hover) and (pointer:fine)').matches;
let cardHover=-1,REV=TOOLS.map(()=>0);   // pastille « Cliquer sur les boutons de la montre » (#eqTip) retirée le 18/11/2026 à la demande d'Adri
/* « S'équiper », HUD connecté (18/11/2026) : un outil sélectionné (eqSel, 01 à l'arrivée sur l'étape), affiché dans la carte #eqHud et sur l'écran de la montre (toolAim) ;
   sélection par les poussoirs (souris / tactile), les onglets de la carte (clic, Tab puis ← → Début Fin). Voir docs/ecran-accueil-corde.md. */
const eqHud=$('#eqHud'),eqTabs=$('#eqTabs'),eqPanel=$('#eqPanel'),eqWire=$('#eqWire'),eqPath=eqWire.querySelector('path'),eqOpen=$('#eqOpen');
let eqSel=0,eqShown=false;
const pad2=i=>String(i+1).padStart(2,'0');
const eqTabEls=TOOLS.map((t,i)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.id='eqTab'+i;b.setAttribute('aria-controls','eqPanel');
  b.innerHTML=`${pad2(i)}<span class="sr-only"> ${esc(t.n)}</span>`;
  b.addEventListener('click',()=>eqSelect(i,false,true));
  eqTabs.appendChild(b);return b;
});
eqTabs.addEventListener('keydown',e=>{
  const n=TOOLS.length,k={ArrowRight:eqSel+1,ArrowLeft:eqSel-1,Home:0,End:n-1}[e.key];
  if(k===undefined)return;e.preventDefault();e.stopPropagation();eqSelect((k+n)%n,true,true);
});
eqOpen.addEventListener('click',()=>{haptic(10);tick();openTool(eqSel,eqOpen)});
function eqSelect(i,focusTab,press){
  const ch=i!==eqSel;eqSel=i;
  if(press&&!reduce){PRESS[i]=1;const q=pushCaps[i];if(q){eqRot.vy+=q.ux*.9;eqRot.vx-=q.uy*.6}}   // le poussoir s'enfonce ; la pression repousse un instant la montre, qui revient se tourner vers lui
  eqTabEls.forEach((b,j)=>{b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1});
  if(focusTab)eqTabEls[i].focus();
  const t=TOOLS[i],f=TOOL_INFO[i];
  $('#eqK').textContent='Outil '+pad2(i)+' / '+pad2(TOOLS.length-1);
  $('#eqT').textContent=t.n;$('#eqD').textContent=t.d;
  eqPanel.setAttribute('aria-labelledby','eqTab'+i);
  eqOpen.hidden=!f;$('#eqOpenSr').textContent=' : '+t.n;
  if(f)eqPanel.removeAttribute('tabindex');else eqPanel.tabIndex=0;   // onglet sans fiche (« À venir ») : le panneau reste atteignable au clavier
  pushEls.forEach((b,j)=>b.classList.toggle('on',j===i));
  if(ch){eqWire.classList.remove('draw');void eqWire.getBoundingClientRect();eqWire.classList.add('draw');haptic(8);if(!paused)tickSoft()}
}
const pushEls=TOOLS.map((t,i)=>{
  const b=document.createElement('button');b.type='button';b.className='push';
  b.tabIndex=-1;b.setAttribute('aria-hidden','true');   // raccourci souris / tactile : au clavier et au lecteur d'écran, ce sont les onglets de la carte
  // pas de numéro autour du poussoir (retiré le 18/11/2026, demande d'Adri) : la LED 3D (pushCaps) et les onglets 01-06 de la carte suffisent
  S[0].appendChild(b);
  b.addEventListener('click',()=>{haptic(10);tick();eqSelect(i,false,true)});
  return b;
});
eqSelect(0);
/* Étape 2 du HUD (18/11/2026) : poussoir qui s'enfonce (vite) et remonte sur ressort, LED du poussoir actif qui respire, les autres en veille ;
   la montre se tourne légèrement vers le poussoir actif (ressort amorti, après le petit recul de la pression). Rien de tout ça hors de l'étape. */
function eqAnim(dt){
  const on=eqShown&&!staticMode,a=reduce||paused?0:1;
  const ty=on?-.07*(pushCaps[eqSel]?pushCaps[eqSel].ux:0):0,tx=on?.05*(pushCaps[eqSel]?pushCaps[eqSel].uy:0):0;
  if(reduce){eqRot.x=tx;eqRot.y=ty;eqRot.vx=eqRot.vy=0}
  else{const k=55,c=9,h=Math.min(dt,.05);eqRot.vx+=((tx-eqRot.x)*k-eqRot.vx*c)*h;eqRot.vy+=((ty-eqRot.y)*k-eqRot.vy*c)*h;eqRot.x+=eqRot.vx*h;eqRot.y+=eqRot.vy*h}
  pushCaps.forEach((q,i)=>{
    PRESS[i]*=Math.exp(-dt*7);if(PRESS[i]<.002)PRESS[i]=0;
    const act=on&&i===eqSel,d=.08*Math.min(1,PRESS[i]*1.5)+(act?.015:0),r=PUSH_R-d;   // enfoncé de 0,08 au clic, reste à peine engagé quand il est actif
    q.cap.position.x=q.ux*r;q.cap.position.y=q.uy*r;
    const br=act?.8+.2*Math.sin(tNow*3.2)*a:0;   // actif : respire (≈ 2 s)
    q.led.material.opacity=on?(act?.85+.15*br:.45):0;   // autres : veille ; hors étape : éteintes
    q.glow.material.opacity=on?(act?.55*br+.35*Math.min(1,PRESS[i]*2):0):0;q.glow.visible=q.glow.material.opacity>.01;
  });
}
// visibilité de la carte HUD, du fil et des poussoirs : arrivée avec les boutons du boîtier (CSP), départ EN MÊME TEMPS que le bloc
// « S'équiper » (#head2) quand on défile vers la suite (18/11/2026, demande d'Adri) : avant, la carte restait jusqu'à CEND, après le titre
const eqVis=p=>p<0||p>=.5?0:Math.min(trap(p,CSP,CSP+.03,CEND[0],CEND[1]),p>CSP+.03?+head2.style.opacity||0:1,eqAB);   // second temps de L'atelier seulement (eqAB)
function placeHud(p){   // visibilité et place de la carte (sans la 3D aussi) ; le fil et les repères sont posés par placePush
  const vis=staticMode?0:eqVis(p),on=vis>=.05;
  eqHud.style.opacity=vis.toFixed(2);eqHud.style.visibility=on?'visible':'hidden';
  if(on&&!eqShown&&!eqHud.contains(document.activeElement))eqSelect(0);   // arrivée sur l'étape : 01 par défaut
  if(!on&&eqHud.contains(document.activeElement))document.activeElement.blur();
  eqShown=on;toolAim=on&&!staticMode?eqSel:-1;
  if(!on)return;
  const sr=S[0].getBoundingClientRect(),hh=eqHud.offsetHeight||180;
  if(LAY.sx>0){   // grand écran : dans la colonne du texte, sous le lien « Explorer l'inventaire complet »
    const r=eqBEl.getBoundingClientRect();   // sous le bloc « Mes instruments » (les domaines, superposés, sont plus hauts)
    eqHud.style.left=(r.left-sr.left)+'px';eqHud.style.top=Math.max(80,Math.min(r.bottom-sr.top+28,sr.height-hh-110))+'px';
  }else{   // écran étroit : en bas, au-dessus du pied de page
    const w=Math.min(420,sr.width-32);eqHud.style.width=w+'px';eqHud.style.left=((sr.width-w)/2)+'px';eqHud.style.top=Math.max(80,sr.height-hh-(isMobile()?92:118))+'px';
  }
}
chips.forEach((c,i)=>{
  c.li.addEventListener('pointerenter',()=>{clearTimeout(pushOff);cardHover=i});
  c.li.addEventListener('pointerleave',()=>{if(cardHover===i)cardHover=-1});
});
function cardReveal(i,dt){
  const tg=(i===cardHover)?1:0;   // le survol d'un bouton n'ouvre plus la carte : il change l'écran de la montre
  REV[i]=reduce?tg:REV[i]+(tg-REV[i])*(1-Math.exp(-dt*14));
  return REV[i];
}
function placePush(p){
  if(!ATELIER_TOOLS){if(!placePush.off){placePush.off=true;pushEls.forEach(b=>{b.style.opacity='0';b.style.visibility='hidden'});if(eqWire)eqWire.style.opacity='0'}return}   // 01/12/2026 : étape « Mes instruments » retirée, plus de calcul à chaque image
  const w=sz(cv)[0],h=sz(cv)[1],vis=loaded?eqVis(p):0;
  stand.updateMatrixWorld(true);
  const pts=[];
  pushEls.forEach((b,i)=>{
    b.style.opacity=vis.toFixed(2);b.style.visibility=vis<.05?'hidden':'visible';
    if(vis<.05)return;
    const phi=(90-PUSH[i])*Math.PI/180;
    _pv.set(Math.cos(phi)*PUSH_R,Math.sin(phi)*PUSH_R,PUSH_Z);group.localToWorld(_pv);_pv.project(cam);   // sur la LED du poussoir : le fil part du bouton lui-même
    const x=(_pv.x*.5+.5)*w,y=(-_pv.y*.5+.5)*h;pts[i]=[x,y];
    b.style.left=x.toFixed(1)+'px';b.style.top=y.toFixed(1)+'px';
  });
  eqWire.style.opacity=(vis*(eqShown?1:0)).toFixed(2);
  if(vis<.05||!eqShown||!pts.length)return;
  // centre du boîtier à l'écran = milieu des poussoirs ; fil : poussoir actif → anneau autour du boîtier → carte
  const cx=pts.reduce((a,q)=>a+q[0],0)/pts.length,cy=pts.reduce((a,q)=>a+q[1],0)/pts.length,R=Math.max(...pts.map(q=>Math.hypot(q[0]-cx,q[1]-cy)))+20;
  const sr=S[0].getBoundingClientRect(),hr=eqHud.getBoundingClientRect(),P=pts[eqSel];
  const T=LAY.sx>0?[hr.left-sr.left,hr.top-sr.top+26]:[hr.left-sr.left+hr.width/2,hr.top-sr.top];
  const a0=Math.atan2(P[1]-cy,P[0]-cx),a1=Math.atan2(T[1]-cy,T[0]-cx);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  const Q=[cx+R*Math.cos(a0),cy+R*Math.sin(a0)],E=[cx+R*Math.cos(a1),cy+R*Math.sin(a1)],f=n=>n.toFixed(1);
  const inside=Math.hypot(T[0]-cx,T[1]-cy)<R;   // carte posée sur l'anneau (petits écrans) : trait direct
  eqPath.setAttribute('d',inside?`M${f(P[0])} ${f(P[1])}L${f(T[0])} ${f(T[1])}`:`M${f(P[0])} ${f(P[1])}L${f(Q[0])} ${f(Q[1])}A${f(R)} ${f(R)} 0 0 ${da>0?1:0} ${f(E[0])} ${f(E[1])}L${f(T[0])} ${f(T[1])}`);
}

/* ---------- Fond vivant : relief topographique, halos de lumière, parallaxe ---------- */
const bgfx=$('#bgfx'),topoSvg=$('#topo'),halosEl=bgfx.querySelector('.halos');let topoKey='';
function buildTopoBg(){
  const W=innerWidth,H=innerHeight,key=W+'x'+H;if(key===topoKey||!W||!H)return;topoKey=key;
  topoSvg.setAttribute('viewBox',`0 0 ${W} ${H}`);topoSvg.innerHTML='';
  const cell=Math.max(12,Math.round(Math.min(W,H)/40)),nx=Math.ceil(W/cell)+1,ny=Math.ceil(H/cell)+1;
  let sd=31;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const P=[];for(let i=0;i<9;i++)P.push([rnd()*W*1.1-.05*W,rnd()*H*1.1-.05*H,.4+rnd()*.6,Math.min(W,H)*(.18+rnd()*.22)]);
  const f=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=i*cell,y=j*cell;let h=0;
    for(const [px,py,a,sg] of P){const dx=(x-px)/1.3,dy=y-py;h+=a*Math.exp(-(dx*dx+dy*dy)/(2*sg*sg))}
    f[j*nx+i]=h+.06*Math.sin(x/90+1.7)*Math.sin(y/70+.3);
  }
  const NS='http://www.w3.org/2000/svg';
  for(let li=0;li<18;li++){
    const L=.08+li*.055;let d='';
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const a=f[j*nx+i],b=f[j*nx+i+1],c=f[(j+1)*nx+i+1],dd=f[(j+1)*nx+i];
      const k=(a>L?8:0)|(b>L?4:0)|(c>L?2:0)|(dd>L?1:0);if(k===0||k===15)continue;
      const x0=i*cell,y0=j*cell,it=(v0,v1)=>(L-v0)/(v1-v0);
      const T=[x0+it(a,b)*cell,y0],R=[x0+cell,y0+it(b,c)*cell],B=[x0+it(dd,c)*cell,y0+cell],Lf=[x0,y0+it(a,dd)*cell];
      const segs={1:[[Lf,B]],2:[[B,R]],3:[[Lf,R]],4:[[T,R]],5:[[T,Lf],[B,R]],6:[[T,B]],7:[[T,Lf]],8:[[T,Lf]],9:[[T,B]],10:[[T,R],[Lf,B]],11:[[T,R]],12:[[Lf,R]],13:[[B,R]],14:[[Lf,B]]}[k];
      for(const [p,q] of segs)d+=`M${p[0].toFixed(0)} ${p[1].toFixed(0)}L${q[0].toFixed(0)} ${q[1].toFixed(0)}`;
    }
    if(!d)continue;
    const pa=document.createElementNS(NS,'path');pa.setAttribute('d',d);if(li%5===4)pa.setAttribute('class','m');topoSvg.appendChild(pa);
  }
}
let bgLight=false;
function updateBg(p){
  // teinte claire ou sombre selon le fond courant
  const m=pal['--bg'].match(/\d+/g),light=(.299*m[0]+.587*m[1]+.114*m[2])/255>.5;
  if(light!==bgLight){bgLight=light;bgfx.classList.toggle('light',light)}
  const t=paused||reduce?0:tNow;
  // halos : lampe frontale qui balaie, reflet de lune, éclat sur le métal
  bgfx.style.setProperty('--lx',(34+26*Math.sin(p*7+t*.05)).toFixed(1)+'vw');
  bgfx.style.setProperty('--ly',(36+12*Math.cos(p*5+t*.04)).toFixed(1)+'vh');
  bgfx.style.setProperty('--mx2',(80-16*Math.sin(p*4+1)).toFixed(1)+'vw');
  bgfx.style.setProperty('--my2',(16+8*Math.sin(p*6)).toFixed(1)+'vh');
  bgfx.style.setProperty('--gx',(((p*3.2+t*.004)%1.3)*110-10).toFixed(1)+'vw');
  bgfx.style.setProperty('--gy',(58-14*Math.sin(p*9)).toFixed(1)+'vh');
  // parallaxe : le relief suit le curseur en sens inverse, les halos dans le même sens, plus loin
  if(!reduce){
    topoSvg.style.transform=`translate3d(${(-mx*16).toFixed(1)}px,${(-my*11).toFixed(1)}px,0)`;
    halosEl.style.transform=`translate3d(${(mx*26).toFixed(1)}px,${(my*18).toFixed(1)}px,0)`;
  }
}


/* ---------- Transition : souffle, ligne GPX qui s'échappe du cadran, départ de l'expédition ---------- */
function swoosh(){
  if(!soundOn||!actx||!whiteBuf)return;
  const t=actx.currentTime,src=actx.createBufferSource();src.buffer=whiteBuf;
  const bp=actx.createBiquadFilter();bp.type='bandpass';bp.Q.value=.8;bp.frequency.setValueAtTime(350,t);bp.frequency.exponentialRampToValueAtTime(2600,t+.7);
  const g=actx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.25);g.gain.linearRampToValueAtTime(0,t+.85);
  src.connect(bp);bp.connect(g);g.connect(actx.destination);src.start(t,Math.random(),1);
}
function crackle(v){
  if(!soundOn||!actx||!whiteBuf)return;
  const t=actx.currentTime,src=actx.createBufferSource();src.buffer=whiteBuf;
  const bp=actx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500+Math.random()*3800;bp.Q.value=1.1;
  const g=actx.createGain(),pk=.03+.12*(v||0)*Math.random()+.03*Math.random(),dur=.012+Math.random()*.03;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.003);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  src.connect(bp);bp.connect(g);g.connect(actx.destination);src.start(t,Math.random(),dur+.02);
}
/* Lenis (12/12/2026) : lisse seulement la molette de souris (smoothWheel) ; le défilement reste le défilement natif de la page (sticky, ancres, clavier, doigt, lecteur d'écran).
   Piloté depuis frame() (autoRaf: false) : une seule boucle, lue avant `scrollY`. Absent en vue statique et sous mouvement réduit. Les fenêtres et les panneaux qui débordent gardent leur molette (prevent).
   Tout défilement programmatique (cinematicTo, rail, reboucle) resynchronise d'abord Lenis (lenisSync), sinon il continuerait vers son ancienne cible. */
const lenisPrevent=node=>{for(let n=node;n&&n!==document.body&&n.nodeType===1;n=n.parentElement){if(n.tagName==='DIALOG'||n.hasAttribute('data-lenis-prevent'))return true;if(n.scrollHeight>n.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(n).overflowY))return true}return false};
const lenisSync=()=>{if(lenis)lenis.scrollTo(scrollY,{immediate:true,force:true})};
function lenisSet(on){
  if(on&&!lenis&&!reduce)lenis=new Lenis({autoRaf:false,smoothWheel:true,syncTouch:false,lerp:.1,wheelMultiplier:1,prevent:lenisPrevent,respectReducedMotion:true});
  else if(!on&&lenis){lenis.destroy();lenis=null}
}
const smoothTo=y=>{lenisSync();scrollTo({top:y,behavior:reduce?'auto':'smooth'})};
const cta=$('#cta');let cine=null;
/* mode 'glide' (12/12/2026, passages 01 ↔ 02 et 02 ↔ 03) : courbe d'Hermite qui part à la vitesse du geste en cours (v0, px/ms : relais de Lenis ou de
   l'inertie du pad, sans arrêt puis redémarrage) et se pose avec une vitesse nulle, comme l'aiguille amortie dans l'huile ; pente de départ bornée
   (≤ 2,4 × la distance) pour ne jamais dépasser la cible. v0 = 0 : simple entrée et sortie douces. */
let cineDir=0;   // sens du glissement 'glide' en cours : un geste dans le même sens ne l'interrompt pas (fin d'inertie), un geste contraire reprend la main
/* hold (12/12/2026, Adri : « laisser le temps de voir l'inscription nette ») : [q, a] = les premiers q de la distance prennent a de la durée, à vitesse lente
   (départ doux, légère accélération), puis la chute reprend sur une courbe d'Hermite raccordée en vitesse, posée à vitesse nulle. Sert à la chute 02 → 03 :
   « Un cairn, un projet. » reste lisible sur le cadran avant la plongée. */
/* Temps forts (12/12/2026, passage 03 → 04) : hold = [[p, k], …] : la progression p est atteinte à la fraction k de la durée. Interpolation cubique monotone
   (Fritsch-Carlson) : jamais de recul ni de dépassement, pas d'arrêt entre deux temps forts, départ et pose à vitesse nulle. Chaque temps fort du récit
   dispose ainsi de son temps de lecture, quelle que soit la place que lui donne la table de défilement. */
function beats(pts,y0,y1,m){
  const D=y1-y0||1,P=[[0,0],...pts.map(([p,k])=>[k,clamp((unwarp(p)*m-y0)/D)]).filter(([k,x])=>k>0&&k<1&&x>0&&x<1),[1,1]];
  for(let i=1;i<P.length;i++)if(P[i][1]<P[i-1][1])P[i][1]=P[i-1][1];
  const n=P.length,dk=[],sl=[],t=new Array(n).fill(0);
  for(let i=0;i<n-1;i++){dk[i]=P[i+1][0]-P[i][0];sl[i]=(P[i+1][1]-P[i][1])/dk[i]}
  for(let i=1;i<n-1;i++)t[i]=sl[i-1]*sl[i]<=0?0:3*(dk[i-1]+dk[i])/((2*dk[i]+dk[i-1])/sl[i-1]+(dk[i]+2*dk[i-1])/sl[i]);
  return k=>{let i=0;while(i<n-2&&k>P[i+1][0])i++;const h=dk[i],u=(k-P[i][0])/h,u2=u*u,u3=u2*u;
    return (2*u3-3*u2+1)*P[i][1]+(u3-2*u2+u)*h*t[i]+(-2*u3+3*u2)*P[i+1][1]+(u3-u2)*h*t[i+1]}}
function cinematicTo(pt,dur0,mode,v0=0,hold=null){
  lenisSync();
  const m=maxScroll(),y0=scrollY,y1=unwarp(pt)*m;
  if(reduce){scrollTo(0,y1);return}
  if(cine)cancelAnimationFrame(cine);
  const dur=dur0||2800,t0=performance.now(),D=y1-y0,s0=mode==='glide'&&D&&Math.sign(v0)===Math.sign(D)?Math.sign(D)*Math.min(Math.abs(v0*dur),2.4*Math.abs(D)):0;
  cineDir=mode==='glide'?Math.sign(D):0;
  const bt=hold&&Array.isArray(hold[0])?beats(hold,y0,y1,m):null;
  const step=now=>{const k=clamp((now-t0)/dur);
    if(bt)scrollTo(0,y0+D*bt(k));
    else if(hold){const [q,a]=hold;let x;if(k<a){const u=k/a;x=q*(.35*u+.65*u*u)}else{const u=(k-a)/(1-a),s=q*1.65/a*(1-a)/(1-q);x=q+(1-q)*(3*u*u-2*u*u*u+s*(u*u*u-2*u*u+u))}scrollTo(0,y0+D*x)}
    else if(mode==='glide'){const k2=k*k,k3=k2*k;scrollTo(0,y0+D*(3*k2-2*k3)+s0*(k3-2*k2+k))}
    else{const e=mode==='in'?k*k*k:mode==='out'?1-Math.pow(1-k,3):(k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2);scrollTo(0,y0+D*e)}
    cine=k<1?requestAnimationFrame(step):null;if(!cine)cineDir=0};
  cine=requestAnimationFrame(step);
}
const stopCine=e=>{if(!cine)return;if(cineDir&&e&&e.type==='wheel'&&Math.sign(e.deltaY)===cineDir)return;cancelAnimationFrame(cine);cine=null;cineDir=0};
addEventListener('wheel',stopCine,{passive:true});addEventListener('touchstart',stopCine,{passive:true});
/* Carte des expériences : un cran de défilement = un projet. Un geste (cran de molette, glissé du pavé tactile ou du doigt) lance une transition
   vers le cairn suivant ou précédent ; pendant la transition et tant que la traîne d'inertie continue, les événements sont absorbés (jamais deux projets d'un coup).
   Aux deux bouts (avant le Départ, après la dernière étape), le défilement normal reprend : vers la montre, vers la pluie et la flaque.
   Clavier (flèches, Page suivante) et menu « Étapes » inchangés ; rien pendant la visite guidée, une fenêtre, un menu ouvert, ni en vue statique. */
{const gate=createWheelGate();let ty0=null;
 const stopP=()=>PARC.stopPs().map(s=>s.p),curP=()=>warp(clamp(scrollY/Math.max(1,maxScroll())));
 const inMap=()=>{const P=stopP(),p=curP();return p>P[0]-.03&&p<P[P.length-1]+.004};   // au-delà du dernier cairn (goutte héroïne), la molette défile normalement dans les deux sens : la cinématique se rembobine cran par cran
 const target=dir=>{const P=stopP(),p=curP();if(dir>0)return P.findIndex(x=>x>p+.0015);for(let k=P.length-1;k>=0;k--)if(P[k]<p-.0015)return k;return -1};
 const go=dir=>{const i=target(dir);if(i<0)return false;gate.busy=performance.now()+(reduce?300:LOCK_MS);gate.tail=true;cinematicTo(stopP()[i],STEP_MS,'out');return true};   // ease-out : la carte bouge dès le cran, puis se pose en douceur
 const blocked=()=>TOUR.on||staticMode||!loaded||cineDir!==0||!!document.querySelector('dialog[open]')||!!document.querySelector('.burger[aria-expanded="true"]');   // cineDir : un passage 02 → 03 en cours garde la main jusqu'au Départ
 const scrollsInside=(el,dy)=>{for(let n=el;n&&n!==document.body&&n.nodeType===1;n=n.parentElement){const cs=getComputedStyle(n);if(n.scrollHeight>n.clientHeight+1&&/(auto|scroll)/.test(cs.overflowY))if(dy>0?n.scrollTop+n.clientHeight<n.scrollHeight-1:n.scrollTop>0)return true}return false};   // le panneau d'étape défile d'abord
 const inScroller=el=>{for(let n=el;n&&n!==document.body&&n.nodeType===1;n=n.parentElement){if(n.scrollHeight>n.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(n).overflowY))return true}return false};   // le curseur est sur un panneau qui déborde (la card) : sa molette lui appartient, jamais à la trace
 const swallow=e=>{e.preventDefault();e.stopImmediatePropagation()};
 addEventListener('wheel',e=>{
   if(e.ctrlKey||blocked()||!inMap())return;
   if(inScroller(e.target)){if(!scrollsInside(e.target,e.deltaY))swallow(e);return}   // bout du panneau : rien ne remonte à la trace (ni cran, ni défilement de la page)
   const r=wheelGate(gate,performance.now(),e.deltaMode===1?e.deltaY*16:e.deltaY,d=>target(d)>=0);
   if(r.type==='pass')return;swallow(e);if(r.type==='step')go(r.dir)},{capture:true,passive:false});
 /* clavier (27/11/2026) : sur la carte, flèches, Page suivante / précédente et Espace avancent d'un cairn, comme un cran de molette ou un glissé du doigt */
 const KEY_DIR={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1};
 addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||blocked()||!inMap())return;
   const t=e.target,field=t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]');if(field)return;
   let dir=KEY_DIR[e.key]||0;if(e.key===' '){if(t&&t.closest&&t.closest('button,a,summary,[role="button"]'))return;dir=e.shiftKey?-1:1}
   if(!dir||inScroller(t))return;
   if(performance.now()<gate.busy){e.preventDefault();return}
   if(target(dir)<0)return;e.preventDefault();go(dir)},{capture:true});
 addEventListener('touchstart',e=>{ty0=(e.touches.length===1&&!blocked()&&inMap())?e.touches[0].clientY:null},{passive:true});
 addEventListener('touchmove',e=>{if(ty0==null)return;const dy=ty0-e.touches[0].clientY;if(Math.abs(dy)<6)return;if(inScroller(e.target)){ty0=null;return}   // le doigt est sur la card qui déborde : elle défile seule (overscroll-behavior: contain), la trace ne bouge pas
   
   if(target(Math.sign(dy))<0&&performance.now()>=gate.busy){ty0=null;return}   // bout de la carte : le doigt fait défiler normalement
   e.preventDefault()},{passive:false});
 addEventListener('touchend',e=>{if(ty0==null)return;const t=e.changedTouches[0],dy=t?ty0-t.clientY:0;ty0=null;if(Math.abs(dy)<40||performance.now()<gate.busy)return;go(Math.sign(dy))},{passive:true});
}
/* Aimantage doux (27/11/2026, « snapping doux sur les étapes ») : quand le défilement s'arrête (molette, clavier, doigt ou barre de défilement,
   180 ms sans mouvement) à moins de SNAP_R × hauteur d'écran de l'étape QUI EST DEVANT (dans le sens du dernier geste), la page glisse jusqu'à elle
   (ease-out, 300 à 650 ms). Jamais vers l'arrière : un cran de molette (100 px) ou une flèche (40 px) depuis une étape s'en éloigne librement, au lieu
   d'y être ramené (version symétrique essayée le même jour : on ne pouvait plus quitter une étape cran par cran). Plus loin, le défilement reste libre. Étapes : le haut de l'accueil, L'atelier, chaque cairn, Le parcours, La prochaine cordée
   (positions du menu « Étapes »). Jamais sous mouvement réduit, en vue statique, pendant la visite guidée, une fenêtre ou un menu ouvert, doigt posé
   ou bouton de souris enfoncé ; un nouveau geste reprend la main (stopCine). */
{const SNAP_R=.4,SNAP_IDLE=180;let tmr=0,touching=false,held=false,sy=scrollY,sdir=0,vy=0,vt=performance.now(),vY=scrollY;
 const anchors=()=>{const a=[0,.135,DIVE_PIVOT,.67,.845];try{PARC.stopPs().forEach(s=>a.push(s.p))}catch(e){}return a};
 const blocked=()=>reduce||staticMode||!loaded||TOUR.on||cine||touching||held||!!document.querySelector('dialog[open]')||!!document.querySelector('.burger[aria-expanded="true"]')||root.classList.contains('mnav-open');
 /* Passages (12/12/2026, Adri : « au bout d'un scroll le défilement se termine tout seul ; plus smooth, cohérent avec la navigation ; pareil entre 2 et 3 ») :
    entre le premier écran et L'atelier (0 ↔ .135), puis entre L'atelier et le Départ de la carte (.135 ↔ premier cairn, plongée dans le cadran comprise),
    tout geste, même court, termine le passage dans son sens : une scène à la fois, comme « un cran = une étape » sur la carte. Glissement 'glide' :
    il reprend la vitesse du geste et se pose en douceur ; durée selon la distance (01 ↔ 02 : 0,8 à 1,3 s ; 02 ↔ 03 : 1,1 à 1,8 s, la plongée reste lisible).
    Avant : seulement si l'on s'arrêtait entre p .045 et .125, donc un balayage de pad court (≈ 400 px sur 1 600) restait en plan au début du passage. */
 const passages=()=>{let d0=.30;try{d0=PARC.stopPs()[0].p}catch(e){}let dn=.486;try{const s=PARC.stopPs();dn=s[s.length-1].p}catch(e){}
   return [[0,.135,800,1300,600,.4],[DIVE_PIVOT,d0,900,1500,700,.6],[dn,STEP4_REST,1100,1700,800,.5],[STEP4_REST,STEP5_REST,1200,1800,800,.3]]};   // 02 → 03 (12/12/2026, Adri) : défilement libre de L'atelier au cadran recentré (DIVE_PIVOT), puis chute automatique sur le Départ
 /* Chute 02 → 03 (12/12/2026, Adri : « un peu plus lent pour laisser le temps de voir l'inscription nette ») : « Un cairn, un projet. » est net sur le cadran
    de p .216 à .25 (drawMsg). La moitié de la durée sert à traverser ce passage lentement, puis la page plonge et se pose sur le Départ (2,2 à 3 s au total,
    était 0,9 à 1,5 s). Le retour (Départ → cadran) garde le glissement court. */
 const MSG_END=.25;
 /* 03 → 04 « la goutte, puis la personne » en un geste (12/12/2026, Adri : « même transition qu'entre 1 et 2 ; cette étape ne doit pas être une perte de temps »).
    Depuis le dernier cairn, un cran (ou un geste) déroule toute la séquence jusqu'à l'étape 4 posée (titre et cartes visibles, STEP4_REST), en 3,6 s, avec
    un temps par temps fort au lieu d'un défilement uniforme (qui aurait fait passer la phrase en 0,3 s) : la goutte tombe (30 %), l'impact et la phrase
    « Après les projets, la personne. » restent lisibles (≈ 0,8 s), les chaussures se posent, le titre entre mot à mot, les cartes arrivent. */
 const STORY34=[[.5255,.30],[.5315,.40],[.545,.62],[.568,.78],[.584,.90]];
 /* 04 → 05 « on s'arrête de marcher » en un geste (12/12/2026, Adri : « pareil pour l'étape 4 à 5 ») : depuis l'étape 4 posée, un cran déroule la séquence
    jusqu'au bivouac posé (STEP5_REST : caméra arrêtée, aiguille couchée sur le cairn), en 5,4 s (4,4 s le même jour, allongé à la demande d'Adri). Temps forts : la fin calme de l'étape 4 passe vite (8 %),
    les cartes et le titre partent (20 %), les chaussures s'envolent pendant que l'aiguille tourne et lance le chemin lumineux (45 %), fondu vers le bivouac
    (58 %), le campement se monte et la carte « Posons le sac » se pose (80 %), la caméra et l'aiguille arrivent au cairn (100 %). */
 const STORY45=[[.735,.08],[.765,.20],[.79,.45],[.815,.58],[.85,.80]];
 function story(tp,dir,a,m,y){
   if(dir<=0)return false;
   if(tp===STEP4_REST){cinematicTo(tp,3600,'glide',0,STORY34);return true}
   if(tp===STEP5_REST){cinematicTo(tp,5400,'glide',0,STORY45);return true}
   return false}
 function fall(tp,dir,a,m,y){
   if(story(tp,dir,a,m,y))return true;
   if(!(dir>0&&a===DIVE_PIVOT))return false;
   const y1=unwarp(tp)*m,d=y1-y,q=clamp((unwarp(MSG_END)*m-y)/Math.max(1,d),0,.9);
   cinematicTo(tp,Math.round(clamp(2000+d*1.2,2200,3000)),'glide',0,q>.02?[q,.5]:null);return true}
 function passage(dir,m,y){
   const pz=warp(clamp(y/Math.max(1,m)));
   for(const [a,b,lo,hi,base,k] of passages()){if(!(pz>a+.003&&pz<b-.003))continue;
     const tp=dir>0?b:a,d=Math.abs(unwarp(tp)*m-y);if(d<2)return true;
     if(fall(tp,dir,a,m,y))return true;
     cinematicTo(tp,Math.round(clamp(base+d*k,lo,hi)),'glide',vy);return true}
   return false}
 function check(){
   if(blocked())return;const m=maxScroll(),y=scrollY;if(y>m*.97)return;   // fin de boucle : pas d'aimant, le reboucle garde la main
   if(!sdir)return;
   if(passage(sdir,m,y))return;
   let best=null,bd=Infinity;for(const p of anchors()){const ya=unwarp(p)*m,d=(ya-y)*sdir;if(d>=0&&d<bd){bd=d;best=p}}   // étape devant soi uniquement
   if(best==null||bd<2||bd>SNAP_R*innerHeight)return;
   cinematicTo(best,Math.round(clamp(260+bd*.5,300,650)),'out')}
 /* Molette et pad (12/12/2026, Adri : « un temps de décalage entre le scroll et le défilement ») : comme « un cran = un cairn » sur la carte, le PREMIER
    cran (ou les premiers 24 px du pad) lance le passage tout de suite ; le reste du geste et son inertie sont absorbés (wheelGate), Lenis ne les voit pas.
    Avant : on attendait la fin du geste (130 ms après le dernier événement d'inertie), et la page avançait au ralenti de Lenis dans une zone où rien ne bouge. */
 const pgate=createWheelGate();let pTo=null;
 const pFind=(dir,pz)=>{for(const q of passages()){const [a,b]=q;if(dir>0?(pz>=a-.003&&pz<b-.003):(pz>a+.003&&pz<=b+.003))return q}return null};
 addEventListener('wheel',e=>{
   if(e.ctrlKey||!e.deltaY)return;
   if(reduce||staticMode||!loaded||TOUR.on||held||!!document.querySelector('dialog[open]')||!!document.querySelector('.burger[aria-expanded="true"]')||root.classList.contains('mnav-open'))return;
   const m=maxScroll(),pz=warp(clamp(scrollY/Math.max(1,m)));
   const r=wheelGate(pgate,performance.now(),e.deltaMode===1?e.deltaY*16:e.deltaY,d=>!!pFind(d,pz)||(!!cine&&cineDir===d));
   if(r.type==='pass')return;e.preventDefault();e.stopImmediatePropagation();
   if(r.type!=='step')return;
   const q=pFind(r.dir,pz);if(!q)return;const tp=r.dir>0?q[1]:q[0];
   if(cine&&cineDir===r.dir&&pTo===tp)return;   // déjà en route vers cette scène
   const [,,lo,hi,base,k]=q,d=Math.abs(unwarp(tp)*m-scrollY),dur=Math.round(clamp(base+d*k,lo,hi));
   pTo=tp;clearTimeout(tmr);if(fall(tp,r.dir,q[0],m,scrollY))return;cinematicTo(tp,dur,'glide',r.dir*1.4*d/dur)},{capture:true,passive:false});   // départ immédiat avec un peu d'élan (pente 1,4 × la distance), puis pose à vitesse nulle
 addEventListener('scroll',()=>{const y=scrollY,t=performance.now();if(t>vt){const v=(y-vY)/(t-vt);vy=t-vt>120?v:vy+(v-vy)*.5;vt=t;vY=y}   // vitesse (px/ms), lissée
   if(cine){sy=y;return}if(Math.abs(y-sy)>.5){sdir=Math.sign(y-sy);sy=y}
   if(sdir>0&&!blocked()){const m=maxScroll(),pz=warp(clamp(y/Math.max(1,m)));let d0=.30;try{d0=PARC.stopPs()[0].p}catch(e){}if(pz>DIVE_PIVOT+.002&&pz<d0-.003&&passage(1,m,y))return}   // cadran passé au centre (Lenis, doigt relâché, barre) : on « tombe » tout de suite
   clearTimeout(tmr);tmr=setTimeout(()=>{vy=0;check()},SNAP_IDLE)},{passive:true});
 addEventListener('touchstart',()=>{touching=true},{passive:true});addEventListener('touchend',()=>{touching=false;clearTimeout(tmr);tmr=setTimeout(check,SNAP_IDLE)},{passive:true});addEventListener('touchcancel',()=>{touching=false},{passive:true});
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')held=true},{passive:true});addEventListener('pointerup',()=>{if(held){held=false;clearTimeout(tmr);tmr=setTimeout(check,SNAP_IDLE)}},{passive:true});
 addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp',' ','Home','End'].includes(e.key)&&!e.defaultPrevented)stopCine()});}
/* Raccord 3 → 4 : plus d'animation en un geste (26/11/2026, brief « Du sommet au reflet ») ; la transition suit exactement le défilement, se rejoue à l'envers et ne bloque jamais le scroll. */
/* ---------- Parcours guidé : « Commencer l'expédition » déroule toute la boucle, avec un temps de lecture à chaque étape ---------- */
const tourEl=$('#tour'),tourLbl=$('#tourLbl'),tPause=$('#tPause'),tSkip=$('#tSkip'),tStop=$('#tStop'),tPauseIc=$('#tPauseIc');
const TOUR={on:false,paused:false,hold:0,i:0,pts:[],phase:'dwell',t:0,dw:0,y0:0,y1:0,dur:1,raf:0,last:0,hide:0};
function tourPlan(){
  const sp=LAY.sx>0&&!staticMode,pts=[{p:0,move:0,dwell:.9,name:'Le cap'},{p:.135,move:3.2,dwell:5,name:'L\'atelier · les offres'}];if(ATELIER_TOOLS)pts.push({p:sp?.175:.205,move:1.6,dwell:3.6,name:'L\'atelier · mes instruments'});   // L'atelier en deux temps (20/11/2026)
  PARC.stopPs().forEach((s,i)=>pts.push({p:s.p,move:i===0?3.4:2.4,dwell:i===0?2.2:3.6,name:s.name}));
  pts.push({p:.64,move:4,dwell:4.5,name:'Le parcours'},{p:.875,move:4.6,dwell:5.5,name:'La prochaine cordée'},{p:.918,move:2.4,dwell:3,name:'Recommencer'});
  return pts;
}
function tourGoto(i){
  const P=TOUR.pts[i];TOUR.i=i;TOUR.y0=scrollY;TOUR.y1=unwarp(P.p)*maxScroll();TOUR.dur=Math.max(.01,P.move);TOUR.t=0;TOUR.dw=0;TOUR.phase=P.move>0?'move':'dwell';
  tourLbl.textContent=(i+1)+'/'+TOUR.pts.length+' · '+P.name;
  live.textContent='Parcours guidé, étape '+(i+1)+' sur '+TOUR.pts.length+' : '+P.name;
}
function tourTick(ts){
  if(!TOUR.on||DEAD)return;
  const dt=Math.min(.1,(ts-TOUR.last)/1000);TOUR.last=ts;
  if(!TOUR.paused&&!TOUR.hold&&!document.hidden){
    const P=TOUR.pts[TOUR.i];
    if(TOUR.phase==='move'){
      if(reduce){scrollTo(0,TOUR.y1);TOUR.phase='dwell';TOUR.dw=0}
      else{TOUR.t+=dt;const k=clamp(TOUR.t/TOUR.dur);scrollTo(0,lerp(TOUR.y0,TOUR.y1,ease(k)));if(k>=1){TOUR.phase='dwell';TOUR.dw=0}}
    }else{
      TOUR.dw+=dt;
      if(TOUR.dw>=P.dwell){if(TOUR.i>=TOUR.pts.length-1){tourEnd(true);return}tourGoto(TOUR.i+1)}
    }
  }
  TOUR.raf=requestAnimationFrame(tourTick);
}
function tourSetPaused(v){
  TOUR.paused=v;tPause.setAttribute('aria-pressed',String(v));
  tPause.setAttribute('aria-label',v?'Reprendre le parcours':'Mettre le parcours en pause');tPause.title=v?'Reprendre':'Pause';
  tPauseIc.setAttribute('d',v?'M7 5l12 7-12 7z':'M8 5v14M16 5v14');tPauseIc.setAttribute('fill',v?'currentColor':'none');
}
function startTour(){
  if(!loaded||staticMode||TOUR.on)return;
  stopCine();clearTimeout(TOUR.hide);TOUR.pts=tourPlan();TOUR.on=true;tourSetPaused(false);
  tourEl.classList.add('on');TOUR.last=performance.now();tourGoto(0);TOUR.raf=requestAnimationFrame(tourTick);
}
function tourEnd(done){
  const was=TOUR.on;TOUR.on=false;cancelAnimationFrame(TOUR.raf);if(!was)return;
  if(done){tourLbl.textContent='Parcours terminé';live.textContent='Parcours terminé. Vous pouvez recommencer ou explorer librement.';TOUR.hide=setTimeout(()=>tourEl.classList.remove('on'),6000)}
  else{tourEl.classList.remove('on');live.textContent='Parcours arrêté. Vous avez la main.'}
}
tPause.addEventListener('click',()=>tourSetPaused(!TOUR.paused));
tSkip.addEventListener('click',()=>{if(!TOUR.on)return;if(TOUR.i>=TOUR.pts.length-1)tourEnd(true);else tourGoto(TOUR.i+1)});
tStop.addEventListener('click',()=>{if(TOUR.on)tourEnd(false);else tourEl.classList.remove('on')});
// reprise en main : molette, geste de défilement, touches de navigation, Échap
addEventListener('wheel',e=>{if(TOUR.on&&e.deltaY!==0)tourEnd(false)},{passive:true});
addEventListener('touchmove',()=>{if(TOUR.on)tourEnd(false)},{passive:true});
addEventListener('keydown',e=>{
  if(!TOUR.on)return;const tg=(e.target&&e.target.tagName)||'';
  if(e.key==='Escape'&&!e.menuHandled&&!document.querySelector('dialog[open]')&&!document.querySelector('.burger[aria-expanded="true"]')){tourEnd(false);return}
  if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.key)&&!/INPUT|TEXTAREA|SELECT/.test(tg))tourEnd(false);
});
// une fenêtre ouverte (profil, carnet, réglages…) met le parcours en attente ; il reprend à sa fermeture
if(window.HTMLDialogElement){const sm0=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){TOUR.hold++;this.addEventListener('close',()=>{TOUR.hold=Math.max(0,TOUR.hold-1)},{once:true});return sm0.call(this)}}
cta.addEventListener('click',()=>{window.__loopTour=0;root.classList.remove('tour-wait');if(staticMode){document.getElementById('s2').scrollIntoView({behavior:'auto'});return}if(!loaded)finishLoad();startTour()});   /* 02/12/2026 : plus d'attente du calage de l'aiguille, le bouton est actif dès que la boucle tourne */

let parcAlt=null;
const PARC=(()=>{
const DATA=[[45.8925,6.8002,1006],[45.8929,6.7995,995],[45.8937,6.7992,987],[45.8941,6.7982,985],[45.8949,6.7986,996],[45.8958,6.7986,1015],[45.8968,6.7989,1038],[45.8972,6.7988,1061],[45.8964,6.7979,1071],[45.8959,6.7968,1089],[45.896,6.7961,1109],[45.8959,6.7949,1122],[45.8965,6.7937,1133],[45.897,6.7925,1142],[45.8975,6.7913,1147],[45.8979,6.7901,1157],[45.8986,6.7891,1167],[45.8997,6.789,1178],[45.9002,6.7901,1190],[45.9004,6.7915,1197],[45.9009,6.7927,1203],[45.9009,6.7927,1216],[45.9009,6.7913,1230],[45.9012,6.7906,1247],[45.9016,6.7893,1267],[45.9021,6.7882,1279],[45.9025,6.7878,1293],[45.9032,6.7868,1310],[45.9041,6.787,1314],[45.9044,6.7883,1315],[45.9047,6.7895,1314],[45.9051,6.7901,1332],[45.9057,6.7911,1347],[45.9065,6.7903,1359],[45.9071,6.79,1377],[45.9079,6.7895,1415],[45.9085,6.7908,1433],[45.9094,6.791,1450],[45.9101,6.79,1467],[45.911,6.7894,1482],[45.912,6.7888,1495],[45.9128,6.7894,1511],[45.9137,6.7892,1535],[45.9147,6.7891,1548],[45.9156,6.7895,1564],[45.9166,6.7894,1573],[45.9177,6.7892,1581],[45.9186,6.7887,1600],[45.9196,6.7883,1617],[45.9206,6.7879,1632],[45.9216,6.7879,1647],[45.9226,6.7876,1666],[45.9236,6.7875,1689],[45.9246,6.7877,1707],[45.924,6.7886,1729],[45.9239,6.7894,1759],[45.9233,6.7905,1783],[45.9232,6.791,1805],[45.9233,6.7916,1830],[45.9234,6.7921,1854],[45.9227,6.7923,1884],[45.9221,6.7933,1907],[45.9225,6.7934,1934],[45.9225,6.7943,1956],[45.9222,6.7955,1975],[45.9219,6.7965,1994],[45.9219,6.7975,2029],[45.9217,6.7985,2060],[45.9213,6.7997,2091],[45.921,6.8007,2129],[45.9206,6.802,2170],[45.9203,6.8029,2211],[45.9201,6.8036,2225],[45.9207,6.8045,2219],[45.9199,6.8045,2179],[45.919,6.8049,2151],[45.9185,6.8061,2128],[45.9178,6.8072,2105],[45.9174,6.8085,2091],[45.9168,6.8097,2076],[45.916,6.8104,2043],[45.9153,6.8114,2015],[45.9148,6.8127,1997],[45.9146,6.814,1978],[45.9141,6.8128,1956],[45.914,6.8113,1938],[45.9137,6.81,1920],[45.9135,6.8086,1915],[45.9133,6.8071,1905],[45.9133,6.8057,1883],[45.9135,6.8042,1866],[45.9136,6.8028,1842],[45.9129,6.8032,1821],[45.9123,6.8043,1800],[45.9118,6.8054,1785],[45.9112,6.8067,1778],[45.9106,6.808,1779],[45.9103,6.8093,1766],[45.9104,6.8107,1742],[45.9101,6.812,1710],[45.9098,6.8134,1671],[45.9095,6.8147,1639],[45.9091,6.8161,1613],[45.9094,6.817,1631],[45.9099,6.8182,1647],[45.9104,6.8193,1652],[45.9109,6.8206,1661],[45.9118,6.8209,1660],[45.9124,6.8211,1681],[45.9124,6.8221,1703],[45.9127,6.8232,1724],[45.9132,6.8245,1742],[45.9141,6.8251,1768],[45.9149,6.8257,1797],[45.9156,6.8266,1825],[45.9162,6.8274,1853],[45.9165,6.8277,1884],[45.9171,6.8274,1915],[45.9179,6.8273,1928],[45.9189,6.8272,1947],[45.9197,6.8273,1965],[45.9201,6.8272,2001],[45.9204,6.8269,2031],[45.9211,6.8273,2056],[45.9216,6.8279,2087],[45.9222,6.8281,2131],[45.9222,6.8291,2160],[45.9226,6.8294,2175],[45.9233,6.8289,2193],[45.9239,6.8284,2210],[45.924,6.8291,2226],[45.9244,6.8292,2243],[45.9252,6.8297,2263],[45.925,6.8295,2256],[45.925,6.8305,2268],[45.9253,6.8317,2273],[45.9258,6.8329,2270],[45.9265,6.8334,2285],[45.9272,6.8334,2285],[45.9282,6.8338,2282],[45.9291,6.8345,2293],[45.9299,6.8344,2317],[45.9306,6.835,2331],[45.9316,6.835,2348],[45.9322,6.8351,2371],[45.9316,6.8361,2388],[45.9318,6.8364,2407],[45.9323,6.8367,2428],[45.933,6.8365,2455],[45.9336,6.8366,2477],[45.9337,6.8372,2499],[45.9338,6.8377,2521],[45.9341,6.8374,2501],[45.9345,6.8371,2480],[45.9354,6.8376,2461],[45.9363,6.8376,2444],[45.9366,6.8384,2427],[45.9355,6.8385,2410],[45.9353,6.8392,2385],[45.9356,6.8401,2358],[45.9349,6.8406,2335],[45.9359,6.841,2314],[45.9369,6.841,2296],[45.9378,6.8416,2277],[45.9371,6.8419,2247],[45.9374,6.8427,2224],[45.9375,6.8432,2205],[45.9375,6.8437,2184],[45.9378,6.8446,2163],[45.9376,6.8457,2144],[45.9373,6.8469,2119],[45.9378,6.8481,2100],[45.9379,6.8493,2071],[45.9375,6.8505,2054],[45.9367,6.851,2036],[45.9366,6.8502,2017],[45.9364,6.8497,1990],[45.9361,6.8495,1962],[45.936,6.8492,1937],[45.9356,6.8488,1908],[45.9353,6.8491,1887],[45.9351,6.849,1864],[45.9345,6.8499,1848],[45.9344,6.8493,1823],[45.934,6.849,1798],[45.9336,6.8489,1777],[45.9329,6.848,1762],[45.9319,6.8478,1741],[45.9326,6.8487,1714],[45.9318,6.8488,1691],[45.9313,6.8489,1668],[45.9315,6.8498,1643],[45.9309,6.8497,1619],[45.9312,6.851,1602],[45.931,6.8524,1590],[45.9306,6.8536,1581],[45.9303,6.8549,1564],[45.93,6.8558,1548],[45.93,6.8572,1526],[45.9295,6.8567,1494],[45.9289,6.8564,1468],[45.9284,6.8559,1444],[45.9287,6.8569,1430],[45.9279,6.8568,1403],[45.9279,6.8575,1378],[45.9274,6.8572,1353],[45.9271,6.8573,1334],[45.9275,6.8585,1316],[45.9269,6.858,1303],[45.9264,6.8579,1287],[45.927,6.859,1272],[45.9264,6.8586,1256],[45.9257,6.8577,1239],[45.9255,6.8587,1221],[45.9255,6.8591,1203],[45.9261,6.8601,1186],[45.9258,6.8605,1166],[45.9254,6.8611,1146],[45.9252,6.8624,1126],[45.9246,6.8633,1107],[45.9239,6.8641,1092],[45.9237,6.8656,1075],[45.9235,6.867,1061],[45.9242,6.8679,1056],[45.924,6.8693,1048],[45.9227,6.8692,1049],[45.922,6.8682,1050],[45.9211,6.8675,1050],[45.9203,6.8667,1050],[45.9195,6.8659,1050],[45.9189,6.8646,1050],[45.9184,6.8633,1050],[45.9181,6.8619,1051],[45.9179,6.8605,1055],[45.9177,6.8591,1055],[45.9174,6.8576,1055],[45.9172,6.8561,1054],[45.917,6.8548,1052],[45.9166,6.8532,1047],[45.9164,6.852,1041],[45.9161,6.8505,1032],[45.9156,6.8493,1028],[45.915,6.8482,1029],[45.9146,6.8469,1028],[45.9136,6.8461,1032],[45.9126,6.8458,1030],[45.9117,6.8453,1029],[45.9109,6.8443,1033],[45.9102,6.8433,1036],[45.9095,6.8423,1032],[45.909,6.841,1033],[45.9087,6.8397,1031],[45.9081,6.8384,1026],[45.9076,6.8372,1017],[45.9074,6.8359,1018],[45.9066,6.8349,1018],[45.9063,6.8336,1029],[45.9055,6.8328,1018],[45.9049,6.8316,1026],[45.9043,6.8305,1018],[45.9034,6.8295,1016],[45.9026,6.8287,1009],[45.9025,6.8273,1007],[45.9016,6.8267,1006],[45.9012,6.8253,1005],[45.9009,6.824,1005],[45.9007,6.8226,1005],[45.9005,6.8212,1004],[45.9007,6.8198,1023],[45.9008,6.8185,1036],[45.9012,6.8171,1038],[45.9016,6.8159,1039],[45.9017,6.8144,1040],[45.9016,6.8129,1043],[45.9015,6.8114,1044],[45.9012,6.81,1034],[45.9009,6.8087,1024],[45.9004,6.8074,1012],[45.8999,6.8061,1006],[45.8993,6.805,1003],[45.8986,6.8039,1005],[45.8979,6.8028,1008],[45.8975,6.8015,1010],[45.8971,6.8004,1008],[45.8962,6.7997,1003],[45.8953,6.7992,997],[45.8943,6.7987,992],[45.8939,6.7986,986],[45.8933,6.7998,995],[45.8926,6.7997,1007]];
const cv=$('#parcCanvas');

/* ---------- Étapes de la trace : source unique (admin « Étapes », utils/stages.ts, docs/admin-boucle.md) ----------
   Départ, étapes numérotées, bivouac (petit marqueur sans numéro) et cairn final (« Étape à écrire ensemble », lien vers Contact), dans l'ordre chronologique.
   Abscisses, km et D+ viennent de buildStageView : étapes à intervalles égaux, bivouac entre ses deux voisins. Les liens mènent aux vraies fiches (/projects/<slug>).
   Les fiches de l'atelier (PROJECT_INFO, CV_FACTS) ne pilotent plus la trace. */
const STAGES=loopStages(CMS);
const PROJECTS=STAGES.map((s,i)=>({id:i===0?'depart':s.kind==='final'?'next':'st-'+(s.key||i),sg:s,kind:s.kind,when:s.stelePeriod||s.period,title:s.title,cairnTitle:s.steleTitle||s.title,place:s.place||'',stage:s.label,
  tags:s.steleTags||(s.figure?[s.keyResult]:s.links.map(l=>l.title)),result:s.keyResult,mat:s.kind==='final'?'ghost':'stone',t:s.t,small:s.kind==='bivouac'}));   // tags : ligne du bas de la stèle (saisie dans l'admin, sinon chiffre, sinon fiches liées : calculé par buildStageView)
const OFFICIAL=TRAIL_TOTAL;   // ≈ 180 km et 10 200 m de D+ (simulation inspirée de la Diagonale des Fous), répartis entre les étapes

/* ---------- Trace et relief : position locale (1 unité = 10 m), altitudes exagérées de 50 % ---------- */
const SC=.1,EX=1.5;
const lat0=DATA.reduce((a,p)=>a+p[0],0)/DATA.length,lon0=DATA.reduce((a,p)=>a+p[1],0)/DATA.length;
const kx=111320*Math.cos(lat0*Math.PI/180)*SC,kz=110540*SC;
const PR=DATA.map(([la,lo,al])=>({x:(lo-lon0)*kx,z:-(la-lat0)*kz,y:al*SC*EX,alt:al}));
/* Itinéraire fluide : les points GPS bruts (en dents de scie) sont lissés par deux passes d'une fenêtre en cloche, les extrémités restent fixes ; les altitudes brutes (alt) servent toujours aux chiffres */
const smoothPath=a=>{const W=[1,4,9,16,20,16,9,4,1],n=a.length;return a.map((p,i)=>{let sx=0,sz=0,sy=0,sw=0;for(let k=-4;k<=4;k++){const q=a[i+k];if(!q)continue;const w=W[k+4];sx+=q.x*w;sz+=q.z*w;sy+=q.y*w;sw+=w}
  const e=Math.min(1,Math.min(i,n-1-i)/8),u=e*e*(3-2*e);return {x:p.x+(sx/sw-p.x)*u,z:p.z+(sz/sw-p.z)*u,y:p.y+(sy/sw-p.y)*u,alt:p.alt}})};
/* Trace apaisée : en plus, un lissage gaussien large en plan (σ = TRACE_SIGMA points, ≈ 100 m chacun, soit ≈ 1,5 km ; fenêtre 3σ) efface les lacets du sentier.
   La hauteur (y) est lissée de la même façon : la trace, plus courte, ne grimpe pas en épingle sur les pics (le relief, reconstruit autour d'elle, la suit). Les chiffres (altitude, D+) gardent les altitudes GPS (alt).
   Les extrémités restent fixes (fondu sur 4 points) : le Départ reste sous l'aiguille. */
const TRACE_SIGMA=15;
const calmPath=(a,sg)=>{const R=Math.ceil(sg*3),n=a.length,W=Array.from({length:2*R+1},(_,k)=>Math.exp(-((k-R)**2)/(2*sg*sg)));
  return a.map((p,i)=>{let sx=0,sz=0,sy=0,sw=0;for(let k=-R;k<=R;k++){const q=a[Math.min(n-1,Math.max(0,i+k))],w=W[k+R];sx+=q.x*w;sz+=q.z*w;sy+=q.y*w;sw+=w}
    const e=Math.min(1,Math.min(i,n-1-i)/4),u=e*e*(3-2*e);return {x:p.x+(sx/sw-p.x)*u,z:p.z+(sz/sw-p.z)*u,y:p.y+(sy/sw-p.y)*u,alt:p.alt}})};
const P=(()=>{const A=smoothPath(smoothPath(PR)),B=calmPath(A,TRACE_SIGMA),len=Q=>{let L=0;for(let i=1;i<Q.length;i++)L+=Math.hypot(Q[i].x-Q[i-1].x,Q[i].z-Q[i-1].z);return L};
  const k=len(A)/len(B),x0=B[0].x,z0=B[0].z;   // le lissage raccourcit la trace (≈ −23 %) : on lui rend sa longueur en plan, sinon les étapes se rapprochent et la caméra (92 unités derrière l'aiguille) bute sur le cairn précédent
  return B.map(p=>({x:x0+(p.x-x0)*k,z:z0+(p.z-z0)*k,y:p.y,alt:p.alt}))})();
/* Une trace continue, qui ne revient pas à son point de départ : le tracé réel est une boucle (arrivée à 40 m du départ). On l'ouvre en décalant ses points vers l'extérieur de la boucle, de plus en plus (nul au départ, 4,2 km à l'arrivée) : le premier kilomètre reste intact et l'arrivée tombe loin du départ. Les altitudes (alt, y) ne changent pas. */
const DRIFT_KM=4.2;
(()=>{const n=P.length,L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z));const tot=L[n-1]||1;
  let cx=0,cz=0;P.forEach(p=>{cx+=p.x;cz+=p.z});cx/=n;cz/=n;
  const dx=P[0].x-cx,dz=P[0].z-cz,dl=Math.hypot(dx,dz)||1,D=DRIFT_KM*100;   // 1 unité = 10 m
  P.forEach((p,i)=>{const s=Math.pow(L[i]/tot,1.7);p.x+=dx/dl*D*s;p.z+=dz/dl*D*s})})();
/* Chiffres du parcours : kilomètre et dénivelé positif cumulé à l'abscisse t du tracé, ramenés aux totaux officiels */
const fmtN=n=>Math.round(n).toLocaleString('fr-FR'),kmAt=t=>OFFICIAL.km*Math.min(1,Math.max(0,t));
const gainAtT=t=>OFFICIAL.gain*Math.min(1,Math.max(0,t));   // dénivelé réparti à parts égales le long de la trace (≈ 10 200 m) : chaque étape en porte la même part, comme les km ; même calcul que utils/stages.ts (liste statique)
const kmLine=t=>'Km '+fmtN(kmAt(t))+' · D+ '+fmtN(Math.round(gainAtT(t)/10)*10)+' m',kmSpeech=t=>'Kilomètre '+fmtN(kmAt(t))+', '+fmtN(Math.round(gainAtT(t)/10)*10)+' mètres de dénivelé positif cumulé';
/* km, D+ et altitude d'une étape : ce qui est saisi dans l'admin (sg.km, sg.gain, sg.altitude), sinon le calcul d'après sa position sur la trace */
const stageKmLine=sg=>'Km '+fmtN(sg.km)+' · D+ '+fmtN(sg.gain)+' m',stageKmSpeech=sg=>'Kilomètre '+fmtN(sg.km)+', '+fmtN(sg.gain)+' mètres de dénivelé positif cumulé';
const altOf=(sg,t)=>sg&&Number.isFinite(sg.altitude)&&sg.altitude!==null?sg.altitude:altAt(t);
const KAPPA=4,RFIN=44;   // KAPPA : hauteur de la caméra de dessus = KAPPA fois le rayon visible ; le champ de vision s'ajuste pour que le cadran ait la bonne taille
//   // rayon de sol (en unités) visible au bord du cadran à la fin de la plongée
const hd=(()=>{let tot=0;for(let i=1;i<P.length;i++)tot+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);let acc=0,q=P[P.length-1];for(let i=1;i<P.length;i++){acc+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);if(acc>=.05*tot){q=P[i];break}}const dx=q.x-P[0].x,dz=q.z-P[0].z,l=Math.hypot(dx,dz)||1;return {x:dx/l,z:dz/l}})();   // direction de la trace sur ses premiers 5 %
/* La trace part droit dans l'axe de l'aiguille (hd, qui indique le nord pendant la plongée) : sur ses START_STRAIGHT premières unités elle suit exactement cet axe (l'aiguille la recouvre sans qu'elle sorte par un flanc), puis elle rejoint en douceur le tracé réel jusqu'à START_BLEND */
const START_STRAIGHT=18,START_BLEND=50;
{let acc=0;const x0=P[0].x,z0=P[0].z;for(let i=1;i<P.length;i++){acc+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);if(acc>=START_BLEND)break;
  const k=1-sm(START_STRAIGHT,START_BLEND,acc);P[i].x=lerp(P[i].x,x0+hd.x*acc,k);P[i].z=lerp(P[i].z,z0+hd.z*acc,k)}}
const PIV=RFIN*NEEDLE_PIV/DIAL_R,C0={x:P[0].x-hd.x*PIV,z:P[0].z-hd.z*PIV};   // centre du cadran sur le sol : le départ de la trace est sous le pivot de l'aiguille, qui indique le nord pendant la plongée : son triangle nord recouvre le début de la trace
const xs=P.map(p=>p.x),zs=P.map(p=>p.z),pad=170;
const bx0=Math.min(...xs)-pad,bx1=Math.max(...xs)+pad,bz0=Math.min(...zs)-pad,bz1=Math.max(...zs)+pad;
const cell0=7,NX0=Math.ceil((bx1-bx0)/cell0),NZ0=Math.ceil((bz1-bz0)/cell0);
let ecoSaved=false;try{ecoSaved=localStorage.getItem('asc-eco')==='1'}catch(e){}
const UPF=ecoSaved?1:2,cell=cell0/UPF,NX=NX0*UPF,NZ=NZ0*UPF;   // relief calculé grossièrement (7 unités), lissé, puis ré-échantillonné en cubique : mailles de 3,5 unités sauf en mode économe
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vnoise=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return lerp(lerp(hash(ix,iy),hash(ix+1,iy),u),lerp(hash(ix,iy+1),hash(ix+1,iy+1),u),v)};
const fbm=(x,y)=>{let a=.5,f=1,s=0;for(let o=0;o<5;o++){s+=a*vnoise(x*f,y*f);a*=.5;f*=2.03}return s};
/* Relief bâti AUTOUR de la trace : la hauteur en un point est la moyenne (pondérée par la proximité) des altitudes des points
   du tracé, diminuée d'une pente qui croît avec la distance à chacun d'eux. Près de la trace, c'est donc son altitude locale
   moins une pente latérale : les courbes de niveau la longent de part et d'autre (U emboîtés) et ne la coupent qu'aux altitudes
   qu'elle franchit, comme sur une carte autour d'une crête. Loin d'elle, un bruit doux donne un paysage naturel. */
const RK=.7,RDC=50,ridgeFall=d=>RK*Math.min(d,RDC)+.25*RK*Math.max(0,d-RDC);
const Ys=P.map((p,i)=>{let s=0,n=0;for(let k=-4;k<=4;k++){const q=P[i+k];if(q){s+=q.y;n++}}return s/n});   // altitudes lissées : le bruit du GPS ne fait pas trembler les courbes
/* Relief calculé à la première utilisation (terrainAt, topoInfo, maillage), plus au chargement du script : sort ≈ 140 ms de la tâche de démarrage (L7, 25/11/2026) */
let H0,H,hmin=1e9,hmax=-1e9,terrainReady=false;
function buildTerrain(){if(terrainReady)return;terrainReady=true;
H0=new Float32Array((NX0+1)*(NZ0+1));
for(let j=0;j<=NZ0;j++)for(let i=0;i<=NX0;i++){
  const x=bx0+i*cell0,z=bz0+j*cell0;let sw=0,sy=0,dmin=1e9;
  for(let q=0;q<P.length;q++){const p=P[q],d=Math.hypot(p.x-x,p.z-z);if(d<dmin)dmin=d;const w=1/(d*d*d+40);sw+=w;sy+=w*(Ys[q]-ridgeFall(d))}
  const amp=lerp(.5,40,sm(14,170,dmin));
  H0[j*(NX0+1)+i]=sy/sw+(fbm(x*.011,z*.011)-.5)*amp*1.6+(fbm(x*.04,z*.04)-.5)*amp*.12;
}
/* Courbes de niveau fluides : flou binomial (deux passes) pour effacer les bosses autour de chaque point GPS, puis ré-échantillonnage cubique (Catmull-Rom) sur une grille plus fine */
(()=>{const W=NX0+1,T=new Float32Array(H0.length),at=(a,i,j)=>a[Math.min(NZ0,Math.max(0,j))*W+Math.min(NX0,Math.max(0,i))];
  for(let pa=0;pa<2;pa++){
    for(let j=0;j<=NZ0;j++)for(let i=0;i<=NX0;i++)T[j*W+i]=(at(H0,i-2,j)+4*at(H0,i-1,j)+6*at(H0,i,j)+4*at(H0,i+1,j)+at(H0,i+2,j))/16;
    for(let j=0;j<=NZ0;j++)for(let i=0;i<=NX0;i++)H0[j*W+i]=(at(T,i,j-2)+4*at(T,i,j-1)+6*at(T,i,j)+4*at(T,i,j+1)+at(T,i,j+2))/16;
  }})();
H=UPF===1?H0:(()=>{const W0=NX0+1,W=NX+1,out=new Float32Array(W*(NZ+1)),at=(i,j)=>H0[Math.min(NZ0,Math.max(0,j))*W0+Math.min(NX0,Math.max(0,i))];
  const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  for(let j=0;j<=NZ;j++){const fj=j/UPF,j0=Math.floor(fj),v=fj-j0;
    for(let i=0;i<=NX;i++){const fi=i/UPF,i0=Math.floor(fi),u=fi-i0;
      const r=[-1,0,1,2].map(dj=>cr(at(i0-1,j0+dj),at(i0,j0+dj),at(i0+1,j0+dj),at(i0+2,j0+dj),u));
      out[j*W+i]=cr(r[0],r[1],r[2],r[3],v)}}
  return out})();
for(const h of H){if(h<hmin)hmin=h;if(h>hmax)hmax=h}}
function terrainAt(x,z){buildTerrain();
  const fx=clamp((x-bx0)/cell,0,NX-.001),fz=clamp((z-bz0)/cell,0,NZ-.001),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,W=NX+1;
  return lerp(lerp(H[j*W+i],H[j*W+i+1],u),lerp(H[(j+1)*W+i],H[(j+1)*W+i+1],u),v);
}

/* ---------- Arrêts : départ, un par projet, bivouac ---------- */
const STOPS=PROJECTS.map(p=>({t:p.t,proj:p,name:p.title,ttl:p.stage+(p.place?' · '+p.place:''),sg:p.sg}));   // un arrêt par étape (départ et cairn final compris)
const PC0=.30,PCW=.19;   // la carte se termine à 49 % ; de 48 à 54 % il pleut sur le dernier cairn (zoom avant, zoom arrière), la flaque apparaît à 53 %
const NS=STOPS.length,DW=.042,TRAV=(1-NS*DW)/(NS-1);
STOPS.forEach((s,i)=>{s.a=i*(DW+TRAV);s.b=s.a+DW});
function param(p){
  for(let i=0;i<NS;i++){
    const s=STOPS[i];
    if(p<=s.b)return p>=s.a?s.t:(i===0?0:lerp(STOPS[i-1].t,s.t,ease((p-STOPS[i-1].b)/(s.a-STOPS[i-1].b))));   // entre deux cairns, l'aiguille accélère puis ralentit (plus de départ ni d'arrêt secs)
  }
  return 1;
}
const STOP_RAMP=Math.min(.05,TRAV*.48);   // montée et descente du poids d'arrêt : jamais plus d'une moitié de trajet, sinon deux arrêts voisins se chevauchent et la caméra bascule d'un cairn à l'autre à mi-chemin
function stopWeight(i,p){const s=STOPS[i];return Math.min(sm(s.a-STOP_RAMP,s.a,p),1-sm(s.b,s.b+STOP_RAMP,p))}

/* ---------- Scène ---------- */
const OK=THREE_OK;
let renderer,scene,cam,curve,tube,tubeSeg=1400,ball,mat,ray;
const camPos=OK?new THREE.Vector3():{},camTgt=OK?new THREE.Vector3():{};
/* Câble (la cordée) : spline lisse en traits d'épaisseur constante à l'écran (pixels). Deux passes :
   - le câble mat sur toute la trace (mode 0), bleu-noir discret ;
   - l'onde lumineuse sur la partie parcourue (mode 1, uGlow) : cœur net et halo doux en travers, ondes d'énergie qui courent vers la tête (uTime, figées en mouvement réduit),
     couleur cyan-bleu loin derrière qui vire au cuivre-or à la tête, éclat maximal à la tête. Elle avance et recule exactement avec le défilement (uT = position de la tête). */
const FAT_V='attribute vec3 aStart,aEnd;attribute float aSel,aSide,aT;uniform vec2 uRes;uniform float uW,uCap,uLen;varying float vT,vSide,vS;'+
  'void main(){vT=aT;vSide=aSide;vS=aT*uLen;mat4 M=projectionMatrix*modelViewMatrix;vec4 a=M*vec4(aStart,1.),b=M*vec4(aEnd,1.);float nr=.1;if(a.w<nr&&b.w<nr){gl_Position=vec4(2.,2.,2.,1.);return;}if(a.w<nr)a=mix(a,b,(nr-a.w)/(b.w-a.w));if(b.w<nr)b=mix(b,a,(nr-b.w)/(a.w-b.w));'+
  'vec2 sa=a.xy/a.w*uRes*.5,sb=b.xy/b.w*uRes*.5,d=sb-sa;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);bool e=aSel>.5;vec4 c=e?b:a;vec2 sc=e?sb:sa;float W=uW+1.;sc+=d*(e?1.:-1.)*uCap*W*.5;vec2 o=vec2(-d.y,d.x)*aSide*W*.5;gl_Position=vec4((sc+o)/(uRes*.5)*c.w,c.z,c.w);}';
/* uH0..uH1 : portion de la trace recouverte par l'aiguille (de sa base à sa pointe), jamais dessinée : ni le câble ni la lueur ne dépassent de l'aiguille, même dans un virage ; au départ (uH0 = 0), le bout arrondi du câble avant la trace est masqué aussi */
/* uV0..uV1 : tronçon visible de la trace, d'un cairn au suivant (fondu de uVF au-delà de chaque bout) ; le reste du tracé n'est pas dessiné */
/* 23/12/2026 (Adri : « le nuage autour du titre doit épouser l'inscription ») : le titre de la carte n'estompe plus un grand rectangle
   (les blocs prennent 520 px de large) mais une forme arrondie qui suit chaque ligne de texte : uMR = jusqu'à 4 rectangles serrés
   (pixels du canvas, bas-gauche → haut-droite), mDist = distance au plus proche, coins arrondis ; uMask reste leur union (test rapide) */
const MASK_N=4,MASK_GLSL='uniform vec4 uMR['+MASK_N+'];float mDist(vec2 g){float m=1e5;for(int i=0;i<'+MASK_N+';i++){vec4 r=uMR[i];if(r.z>r.x){vec2 c=(r.xy+r.zw)*.5,h=(r.zw-r.xy)*.5;m=min(m,length(max(abs(g-c)-h,0.)));}}return m*1.65;}';   /* × 1,65 : fondu ≈ 29 px au lieu de 48 (uFe reste 48 pour la bande du menu) */
const MASK_R={value:Array.from({length:MASK_N},()=>new THREE.Vector4(0,0,0,0))};
const FAT_F='precision highp float;uniform vec3 uColor,uC2;uniform float uAlpha,uT,uMode,uW,uGlow,uTime,uLen,uBoost,uH0,uH1,uV0,uV1,uVF,uDash,uFe;uniform vec4 uMask;'+MASK_GLSL+'varying float vT,vSide,vS;'+
  'void main(){if(uMode>.5&&vT>uT)discard;if(vT<uH1&&(vT>uH0||uH0<=0.))discard;float vis=smoothstep(uV0-uVF,uV0,vT)*(1.-smoothstep(uV1,uV1+uVF,vT));if(vis<=.001)discard;float a=uAlpha*vis;vec3 col=uColor;'+
  'if(uGlow>.5){float d=abs(vSide),dh=max(0.,uT*uLen-vS);float core=exp(-d*d*70.),glow=exp(-d*d*9.)*.5,bloom=exp(-d*d*2.2)*.22;'+
  'float wave=.6+.4*smoothstep(.35,1.,sin(vS*.16-uTime*5.));'+
  'col=mix(uC2,uColor,smoothstep(0.,90.,dh))*uBoost;col=mix(min(col,vec3(1.)),vec3(1.),core*.3);a*=clamp((core+glow+bloom)*(.55*wave+.45),0.,1.);}'+
  'else{if(uDash>0.&&vT>uT&&fract(vS/uDash)>.22)discard;a*=clamp(uW*.5+.5-abs(vSide)*(uW+1.)*.5,0.,1.);}'+   // uDash : le chemin qui reste à parcourir est en pointillé (18/11/2026)
  'if(uMask.z>uMask.x)a*=mix(.04,1.,smoothstep(0.,uFe,mDist(gl_FragCoord.xy)));'+   /* 05/12/2026 : la trace s'efface sous le surtitre et le titre de la scène, comme les courbes de niveau (lisibilité, WCAG 1.4.3) ; 23/12/2026 : au plus près de chaque ligne (mDist) */
  'if(a<=.003)discard;gl_FragColor=vec4(col,a);}';
const FATMASK={uMask:{value:new THREE.Vector4(0,0,0,0)},uFe:{value:48}};
const FATS=[];
function fatGeo(pts){const m=pts.length-1,S=new Float32Array(m*12),E=new Float32Array(m*12),sel=new Float32Array(m*4),sd=new Float32Array(m*4),tt=new Float32Array(m*4),idx=[];   // un quadrilatère par segment, découpé au plan proche de la caméra dans le shader
  for(let i=0;i<m;i++){const a=pts[i],b=pts[i+1];for(let k=0;k<4;k++){const v=i*4+k;S.set([a.x,a.y,a.z],v*3);E.set([b.x,b.y,b.z],v*3);sel[v]=k>>1;sd[v]=k&1?1:-1;tt[v]=(i+(k>>1))/m}
    const q=i*4;idx.push(q,q+1,q+2,q+1,q+3,q+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(S,3));g.setAttribute('aStart',new THREE.BufferAttribute(S,3));g.setAttribute('aEnd',new THREE.BufferAttribute(E,3));g.setAttribute('aSel',new THREE.BufferAttribute(sel,1));g.setAttribute('aSide',new THREE.BufferAttribute(sd,1));g.setAttribute('aT',new THREE.BufferAttribute(tt,1));g.setIndex(idx);g.userData.m=m;return g}
function fatLine(geo,o){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:FAT_V,fragmentShader:FAT_F,
    uniforms:{uRes:{value:new THREE.Vector2(1,1)},uW:{value:o.w},uCap:{value:o.cap==null?1:o.cap},uColor:{value:new THREE.Color(o.c)},uC2:{value:new THREE.Color(o.c2||o.c)},uAlpha:{value:o.a},uT:{value:0},uMode:{value:o.mode},
      uLen:{value:geo.userData.len},uDash:{value:o.dash||0},uH0:{value:0},uH1:{value:0},uV0:{value:0},uV1:{value:1},uVF:{value:.004},uGlow:{value:o.glow?1:0},uTime:{value:0},uBoost:{value:o.boost||1},uMask:FATMASK.uMask,uFe:FATMASK.uFe,uMR:MASK_R}});
  m.userData.cw=o.w;m.userData.o=o;FATS.push(m);const mesh=new THREE.Mesh(geo,m);mesh.frustumCulled=false;mesh.renderOrder=o.order||2;scene.add(mesh);return mesh}
const CLEAR=8.6,GAP=.28,SMALL_K=.62,NEEDLE_OUT=[.004,.03],NEEDLE_SUB=1;   // NEEDLE_OUT : entre ces abscisses le triangle de l'aiguille passe de l'opacité pleine à NEEDLE_SUB, puis reste, discret, en tête du faisceau jusqu'au dernier cairn   // SMALL_K : échelle du marqueur de bivouac (pierre gravée et cairn)   // hauteur de la pierre gravée au-dessus du wire ; jeu entre les pierres où passe le wire (≈ 3 px à l'arrêt)
const blocks=[];let heroW=0,rake=null,pulse=null,nextHalo=null,mapNdl=null,mapSh=null;const OIL={a:0,w:0,on:false},oilQ=new THREE.Quaternion();   // {holder,mesh,shadow,pole,proj,base,lift,stopIdx,tex,canvas}
/* année gravée : période du projet, sinon un statut daté de la fiche (« 2026 – en cours »), sinon rien */
function yearOf(pr){const f=PROJECT_INFO[pr.id],st=f&&f.st||'';return pr.when||(/\d{4}/.test(st)?st:'')}
function paintBlock(b){
  const c=b.canvas,x=c.getContext('2d'),W=512,Hh=384,pr=Object.assign({},b.proj,{mat:'stone'});   // une seule matière : pierre mate ; mise en page en 512 × 384, dessinée à l'échelle du canvas
  x.setTransform(c.width/W,0,0,c.height/Hh,0,0);
  let seed=b.proj.title.length*13+7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  if(pr.mat==='stone'){
    const g=x.createLinearGradient(0,0,W,Hh);g.addColorStop(0,'#BDB6AA');g.addColorStop(1,'#A29B8F');x.fillStyle=g;x.fillRect(0,0,W,Hh);
    for(let i=0;i<5000;i++){x.fillStyle=rnd()<.5?'rgba(255,255,255,'+(.03+rnd()*.05)+')':'rgba(30,26,20,'+(.04+rnd()*.07)+')';x.fillRect(rnd()*W,rnd()*Hh,1+rnd()*2,1+rnd()*2)}
    x.lineWidth=1.3;for(let i=0;i<9;i++){x.strokeStyle='rgba(235,228,215,'+(.12+rnd()*.12)+')';x.beginPath();let px=rnd()*W,py=rnd()*Hh;x.moveTo(px,py);for(let k=0;k<7;k++){px+=30+rnd()*50;py+=(rnd()-.5)*60;x.lineTo(px,py)}x.stroke()}
    const gl=x.createLinearGradient(0,0,W,Hh*.6);gl.addColorStop(0,'rgba(255,255,255,.22)');gl.addColorStop(.35,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(0,0,W,Hh);
  }else if(pr.mat==='metal'){   // schiste : gris bleuté, feuilleté en strates
    const g=x.createLinearGradient(0,0,W*.3,Hh);g.addColorStop(0,'#B4BABD');g.addColorStop(1,'#979EA2');x.fillStyle=g;x.fillRect(0,0,W,Hh);
    for(let i=0;i<60;i++){const y=rnd()*Hh;x.strokeStyle=(rnd()<.5?'rgba(255,255,255,':'rgba(20,28,34,')+(.05+rnd()*.08)+')';x.lineWidth=1+rnd()*3;x.beginPath();x.moveTo(0,y);for(let px=0;px<=W;px+=32)x.lineTo(px,y+Math.sin(px*.012+i)*6+(rnd()-.5)*3);x.stroke()}
    for(let i=0;i<3500;i++){x.fillStyle=rnd()<.5?'rgba(255,255,255,'+(.03+rnd()*.05)+')':'rgba(20,26,30,'+(.04+rnd()*.06)+')';x.fillRect(rnd()*W,rnd()*Hh,1+rnd()*2,1+rnd()*2)}
  }else if(pr.mat==='ghost'){
    const g=x.createLinearGradient(0,0,W,Hh);g.addColorStop(0,'#22344D');g.addColorStop(.5,'#16233A');g.addColorStop(1,'#101B2E');x.fillStyle=g;x.fillRect(0,0,W,Hh);
    x.strokeStyle='rgba(150,190,230,.10)';x.lineWidth=1;for(let i=-Hh;i<W;i+=26){x.beginPath();x.moveTo(i,Hh);x.lineTo(i+Hh,0);x.stroke()}
    const gl=x.createLinearGradient(0,0,W,Hh*.6);gl.addColorStop(0,'rgba(255,255,255,.20)');gl.addColorStop(.4,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(0,0,W,Hh);
    x.setLineDash([14,12]);x.lineWidth=3;x.strokeStyle='rgba(20,8,2,.55)';x.strokeRect(25,25,W-50,Hh-50);x.strokeStyle='#F0A27A';x.strokeRect(23.5,23.5,W-50,Hh-50);x.setLineDash([]);
  }else{   // grès : ocre chaud, grain de sable et veines
    const g=x.createLinearGradient(0,0,W,Hh);g.addColorStop(0,'#D2B38C');g.addColorStop(1,'#BC9A70');x.fillStyle=g;x.fillRect(0,0,W,Hh);
    for(let i=0;i<7000;i++){x.fillStyle=rnd()<.55?'rgba(70,40,15,'+(.05+rnd()*.08)+')':'rgba(255,240,215,'+(.05+rnd()*.07)+')';x.fillRect(rnd()*W,rnd()*Hh,1+rnd()*1.5,1+rnd()*1.5)}
    for(let i=0;i<7;i++){const y=rnd()*Hh;x.strokeStyle='rgba(150,95,50,'+(.10+rnd()*.1)+')';x.lineWidth=4+rnd()*8;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(W*.3,y+(rnd()-.5)*60,W*.7,y+(rnd()-.5)*60,W,y+(rnd()-.5)*40);x.stroke()}
  }
  // typographie lisible, contraste visé AAA : encre pleine selon la matière (noir sur pierre et métal clairs, blanc sur cuir et verre sombre), graisse 600 à 700, tailles agrandies
  const TX={stone:{ink:'#0A0805',hi:'rgba(255,255,255,.35)',fill:'rgba(255,255,255,.30)'},metal:{ink:'#05080A',hi:'rgba(255,255,255,.4)',fill:'rgba(255,255,255,.30)'},leather:{ink:'#140A03',hi:'rgba(255,240,220,.4)',fill:'rgba(255,248,236,.30)'},ghost:{ink:'#FFFFFF',sh:'rgba(0,0,0,.8)',fill:'rgba(0,0,0,.28)',stage:'#FFC4A0'}}[pr.mat];
  /* gravure : étape, lieu et année en haut, nom du projet au centre, kilomètre et dénivelé cumulés, altitude, puis les technos. Le reste (rôle, résumé, chiffres, points clés) est dans le panneau d'étape #stopCard.
     La stèle est décorative (aria-hidden) : le panneau redonne ces mêmes informations aux lecteurs d'écran (#scSr). */
  const SERIF='"Cordée Serif", Georgia, serif',MONO='"JetBrains Mono", ui-monospace, monospace',F=sz=>'italic 600 '+sz+'px '+SERIF,cx=W/2,MW=W-96;
  const engrave=(t,y,font)=>{x.font=font;x.fillStyle=TX.hi;x.fillText(t,cx+1.2,y+1.2);x.fillStyle=TX.ink;x.fillText(t,cx,y)};   // gravure : encre pleine et arête claire décalée
  const track=(t,sp)=>t.toUpperCase().split('').join(String.fromCharCode(8202).repeat(sp));   // capitales espacées (espaces fines) : la mono gravée respire
  const fitMono=(t,w,max,min)=>{let sz=max;x.font='600 '+sz+'px '+MONO;while(x.measureText(t).width>w&&sz>min){sz-=1;x.font='600 '+sz+'px '+MONO}return sz};
  x.textAlign='center';x.textBaseline='middle';
  const stage=pr.stage||'',kmT=(pr.sg?stageKmLine(pr.sg):kmLine(pr.t||0)).toUpperCase(),tags=(pr.tags||[]).slice(0,4),altT=('Altitude '+fmtN(altOf(pr.sg,pr.t||0))+' m').toUpperCase(),geoT=[pr.place,yearOf(pr)].filter(Boolean).join('  ·  ').toUpperCase();
  // étape, puis lieu et année
  {const t=track(stage,1),sz=fitMono(t,MW,23,14);engrave(t,58,'600 '+sz+'px '+MONO)}
  if(geoT){const sz=fitMono(geoT,MW,16,12);engrave(geoT,86,'500 '+sz+'px '+MONO)}
  x.strokeStyle=TX.ink;x.globalAlpha=.55;x.lineWidth=2;x.beginPath();x.moveTo(cx-34,106);x.lineTo(cx+34,106);x.stroke();x.globalAlpha=1;
  // nom du projet
  const fit=(t,max)=>{let sz=max;x.font=F(sz);while(x.measureText(t).width>MW&&sz>30){sz-=2;x.font=F(sz)}return sz};
  const cTitle=pr.cairnTitle||pr.title;let lines=[cTitle],size=fit(cTitle,76);
  if(size<54&&cTitle.includes(' ')){   // nom long : deux lignes équilibrées plutôt qu'une gravure trop petite
    const ws=cTitle.split(' ');let best=null;
    for(let i=1;i<ws.length;i++){const l1=ws.slice(0,i).join(' '),l2=ws.slice(i).join(' '),m=Math.max(l1.length,l2.length);if(!best||m<best.m)best={l1,l2,m}}
    lines=[best.l1,best.l2];size=Math.min(fit(best.l1,56),fit(best.l2,56));
  }
  {const lh=size*1.04,y0=172-(lines.length-1)*lh/2;lines.forEach((l,i)=>engrave(l,y0+i*lh,F(size)))}
  // kilomètre et dénivelé cumulés, puis altitude
  {const sz=fitMono(kmT,MW,23,14);engrave(kmT,246,'600 '+sz+'px '+MONO)}
  {const sz=fitMono(altT,MW,16,12);engrave(altT,276,'500 '+sz+'px '+MONO)}
  // technos : une ligne, séparées par des points ; si elle ne tient pas, la dernière techno part (elle reste dans le texte du panneau pour les lecteurs d'écran)
  {let ts=tags.slice(),t='',sz=0;for(;;){t=ts.map(v=>v.toUpperCase()).join('  ·  ');sz=fitMono(t,MW,18,13);x.font='600 '+sz+'px '+MONO;if(x.measureText(t).width<=MW||ts.length<=1)break;ts.pop()}
   if(t)engrave(t,318,'500 '+sz+'px '+MONO)}
  x.textBaseline='alphabetic';
  b.tex.needsUpdate=true;
}
function makeEnvP(){
  const mk=(a,c,boxes)=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,a);g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,64,64);(boxes||[]).forEach(([bx,by,bw,bh,col])=>{x.fillStyle=col;x.fillRect(bx,by,bw,bh)});return k};
  const t=new THREE.CubeTexture([mk('#3A2A20','#0A0C10',[[26,0,8,64,'rgba(255,200,150,.8)']]),mk('#1E2A3C','#080A0E',[[15,0,6,64,'rgba(150,190,255,.7)']]),mk('#E8EEF4','#2A3038',[[10,12,44,14,'rgba(255,255,255,.95)']]),mk('#050607','#080A0C'),mk('#D8DEE4','#2A2E34',[[8,7,48,10,'rgba(255,255,255,.85)']]),mk('#10151C','#05070A')]);
  t.needsUpdate=true;return t;
}
const RFAR=Math.max(520,Math.round(Math.max(...P.map(p=>Math.hypot(p.x-(bx0+bx1)/2,p.z-(bz0+bz1)/2)))+170));   // le relief reste visible jusqu'aux points les plus éloignés du tracé
function initScene(){
  renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,QDPR()));renderer.setClearColor(0x000000,0);
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(42,1,.5,4000);ray=new THREE.Raycaster();
  scene.add(new THREE.HemisphereLight(0xbcd0e4,0x1a1410,.7));
  const dl=new THREE.DirectionalLight(0xffd9b0,1.1);dl.position.set(-40,60,30);scene.add(dl);
  rake=new THREE.DirectionalLight(0xfff0dc,1.2);rake.target=new THREE.Object3D();scene.add(rake,rake.target);   // lumière rasante sur la stèle affichée (rig) : la gravure et les arêtes ressortent
  buildTerrain();const g=new THREE.PlaneGeometry(bx1-bx0,bz1-bz0,NX,NZ);g.rotateX(-Math.PI/2);
  const pos=g.attributes.position;
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const k=j*(NX+1)+i;pos.setY(k,H[k]);pos.setX(k,bx0+i*cell);pos.setZ(k,bz0+j*cell)}
  mat=new THREE.ShaderMaterial({
    extensions:{derivatives:true},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{uWv:{value:new THREE.Vector4(0,0,0,0)},uWw:{value:RFAR*.07},uLineK:{value:1},uT:{value:0},uBr:{value:0},uMask:{value:new THREE.Vector4(0,0,0,0)},uMR:MASK_R,uHdr:{value:0},uFbH:{value:1},uFe:{value:48},uMk:{value:1},cLo:{value:new THREE.Vector3(.30,.37,.48)},cHi:{value:new THREE.Vector3(.40,.48,.60)},cGrid:{value:new THREE.Vector3(.35,.55,.75)},cstep:{value:20*SC*EX},uMin:{value:hmin},uMax:{value:hmax},uGlow:{value:1},uC:{value:new THREE.Vector2((bx0+bx1)/2,(bz0+bz1)/2)},uR0:{value:Math.round(.8*RFAR)},uR1:{value:RFAR},uF:{value:new THREE.Vector2()},uFk:{value:0},uFR:{value:90},cF:{value:new THREE.Vector3(1,.28,.08)}},
    vertexShader:'uniform vec4 uWv;uniform float uWw;varying float vH;varying vec3 vW;varying vec3 vView;void main(){vec3 q=position;float d=length(q.xz-uWv.xy);q.y+=uWv.w*exp(-pow((d-uWv.z)/uWw,2.));vH=q.y;vW=q;vec4 mv=modelViewMatrix*vec4(q,1.);vView=mv.xyz;gl_Position=projectionMatrix*mv;}',   /* uWv : onde de relief (centre x z, front, amplitude), 01/12/2026 */
    fragmentShader:`precision highp float;
      uniform vec3 cLo,cHi,cGrid,cF;uniform float cstep,uMin,uMax,uGlow,uR0,uR1,uFk,uFR,uHdr,uMk,uFbH,uFe,uLineK,uT,uBr;uniform vec2 uC,uF;uniform vec4 uMask;${MASK_GLSL}
      varying float vH;varying vec3 vW;varying vec3 vView;
      void main(){
        float t=smoothstep(uMin,uMax,vH);
        /* courbes de niveau (revue du 18/11/2026) : ton sur ton, fines (≈ 0,75 px), une courbe maîtresse plus épaisse (≈ 1,8 px) toutes les cinq ;
           opacité 30 % (maîtresse 40 %), au lieu de 55 / 85 % : le cairn reste le seul point focal */
        float hb=vH+uBr*sin(uT*.35+vW.x*.004+vW.z*.003)*cstep;float f=hb/cstep;float g=abs(fract(f-.5)-.5)/fwidth(f);float line=1.-min(g/.75,1.);
        float m=hb/(cstep*5.);float gm=abs(fract(m-.5)-.5)/fwidth(m);float master=1.-min(gm/1.8,1.);
        vec2 gp=vW.xz/14.;vec2 gg=abs(fract(gp-.5)-.5)/fwidth(gp);float grid=1.-min(min(gg.x,gg.y),1.);
        float edge=1.-smoothstep(uR0,uR1,length(vW.xz-uC));
        float depthFade=1.-smoothstep(240.,640.,length(vView));
        vec3 col=mix(cLo,cHi,t)*mix(1.,.7+.6*master,uMk)*uGlow;   // uMk : nuit (additif) la maîtresse est plus claire ; jour, même teinte, elle se distingue par l'épaisseur
        col=mix(col,cGrid,grid*(1.-line)*.6);
        float fz=uFk*(1.-smoothstep(uFR*.25,uFR,length(vW.xz-uF)));   // étape du projet affiché : son relief se réchauffe, sans crier
        col=mix(col,cF,fz*.5);
        float a=clamp(max(line*.30,master*.40)*(1.+fz*.35)+grid*.07,0.,1.)*edge*depthFade;
        // estompées sous le texte : le surtitre et le titre de la scène (uMask, rectangle en pixels de l'écran, haut-gauche → bas-droite) et la bande du menu (uHdr)
        if(uMask.z>uMask.x)a*=mix(.1,1.,smoothstep(0.,uFe,mDist(gl_FragCoord.xy)));   // 23/12/2026 : au plus près de chaque ligne (MASK_GLSL)
        if(uHdr>0.)a*=mix(.1,1.,smoothstep(uHdr,uHdr+uFe,uFbH-gl_FragCoord.y));
        a*=uLineK;
        gl_FragColor=vec4(col,a);}`
  });
  const tm=new THREE.Mesh(g,mat);tm.renderOrder=2;scene.add(tm);
  const pts=P.map(p=>new THREE.Vector3(p.x,Math.max(p.y,terrainAt(p.x,p.z)+.8)+1.6,p.z));
  curve=new THREE.CatmullRomCurve3(pts,false,'centripetal');
  const pathPts=Array.from({length:tubeSeg+1},(_,i)=>curve.getPointAt(i/tubeSeg)),fgeo=fatGeo(pathPts);
  fgeo.userData.len=curve.getLength();
  // câble inactif : bleu ardoise mat #1E293B sur toute la trace (3 px) ; pulse actif sur la partie parcourue : cyan électrique #00F2FE à la tête vers bleu glacier #38BDF8 derrière,
  // émissif ×2,5 et halo large dans le shader (« fil chaud / fibre optique sous tension »), à la place d'un Bloom en post-traitement (voir docs/admin-boucle.md)
  // 18/11/2026 (« la trace racontée ») : le chemin qui reste est en pointillé (encre le jour, ardoise claire la nuit : on le voit sur le fond sombre) ;
  // le chemin parcouru est plein (noyau de 4 px) sous la lueur
  fatLine(fgeo,{w:3,c:0x94A3B8,cl:0x1E293B,a:.85,al:.9,mode:0,order:2,dash:6});   // pointillé aéré : tiret de ≈ 1,3 unité tous les 6 (22 % plein) ; la trace vers le cairn suivant est loin, la perspective resserre les tirets
  fatLine(fgeo,{w:4,c:0xBAE6FD,cl:0x0369A1,a:1,al:1,mode:1,order:3});
  tube=fatLine(fgeo,{w:18,c:0x38BDF8,c2:0x00F2FE,cl:0x0369A1,c2l:0x0891B2,a:1,al:1,boost:2.5,boostl:1,mode:1,glow:true,add:true,cap:0,order:3});
  /* aiguille de la carte : le triangle nord (braise, deux facettes) de l'aiguille du cadran, à l'échelle du sol (RFIN / DIAL_R) ; sa base est le pivot.
     Couché sur la trace, pointe vers l'avant, avec une arête centrale légèrement relevée. Pendant la plongée, il recouvre exactement celui du cadran (voir NDL dans rig). */
  {const k=RFIN/DIAL_R,W=.12*k,N=.38*k,R=.04*k;   // matériaux transparents (opacité 1) : au Départ, l'aiguille est triée avec la pierre gravée et passe devant elle
    ball=new THREE.Group();ball.userData.n=N;
    const face=(a,b,c,col)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c],3));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,transparent:true}))};
    const tip=[0,0,N],l=[-W,0,0],r=[W,0,0],c=[0,R,0];   // +z : direction de la trace (lookAt), +y : vers le ciel
    [face(tip,l,c,0xF59A5C),face(tip,c,r,0xD4581F)].forEach(m=>ball.add(m));
    scene.add(ball);
    mapNdl=dropNeedle();mapNdl.visible=false;mapNdl.children.forEach(m=>{m.renderOrder=4});scene.add(mapNdl);
    mapSh=ndlShadow(0x000000,1);mapSh.visible=false;mapSh.renderOrder=3;mapSh.material.polygonOffset=true;mapSh.material.polygonOffsetFactor=-2;mapSh.material.polygonOffsetUnits=-2;scene.add(mapSh)}   // ombre portée douce de l'aiguille sur le sol (02/12/2026)   /* 02/12/2026 (Adri) : sur la carte, l'aiguille reste en 3D, celle de la signature (nord cuivre, sud ardoise, pivot ivoire) ; le triangle plat ne sert plus qu'au relais avec le cadran pendant la plongée */
  /* tête de trace : deux anneaux qui pulsent au sol autour du triangle (un seul, fixe, en mouvement réduit) ;
     cairn suivant : un halo doux qui respire au-dessus de lui, l'indice de la prochaine étape (18/11/2026) */
  {const rg=new THREE.RingGeometry(.82,1,56);pulse=[0,1].map(()=>{const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:0xF59A5C,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.renderOrder=4;scene.add(m);return m});
   const hc=document.createElement('canvas');hc.width=hc.height=128;{const x=hc.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
   nextHalo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(hc),color:0xF59A5C,transparent:true,opacity:0,depthWrite:false,depthTest:false}));nextHalo.renderOrder=1;scene.add(nextHalo)}
  buildBlocks();
}
const DEP_SIDE=17,DEP_BACK=20;   // cairn du Départ, en unités de sol : à gauche de la trace sur écran large (la pierre gravée fait ≈ 12 de demi-largeur), derrière l'aiguille sur écran étroit (sinon il sortirait de l'image)
function depOff(bk){   // cairns des deux bouts de la trace : Départ (axe hd, recul derrière l'aiguille sur écran étroit) et dernière étape (axe de la fin de trace, au-delà du bout sur écran étroit)
  const end=bk.stopIdx>0,d=end?(()=>{const g=curve.getTangentAt(1);const l=Math.hypot(g.x,g.z)||1;return {x:g.x/l,z:g.z/l}})():hd,k=end?1:-1;
  return cam.aspect<.9?[k*d.x*DEP_BACK,k*d.z*DEP_BACK]:[d.z*DEP_SIDE,-d.x*DEP_SIDE]}
/* Liseré cuivré des pierres (19/11/2026) : un reflet de bord (Fresnel) fin, couleur bronze, ajouté aux galets et à la tranche de la stèle ;
   il détache les volumes sombres du fond, de jour comme de nuit, sans toucher à la gravure (le dessus de la stèle garde sa matière) */
const STONE_RIM={c:{value:new THREE.Color(0xC8844E)},k:{value:.3}};
function stoneRim(m){m.onBeforeCompile=sh=>{sh.uniforms.uRimC=STONE_RIM.c;sh.uniforms.uRimK=STONE_RIM.k;
  sh.fragmentShader='uniform vec3 uRimC;uniform float uRimK;\n'+sh.fragmentShader.replace('#include <tonemapping_fragment>','{float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.);gl_FragColor.rgb+=uRimC*fr*uRimK;}\n#include <tonemapping_fragment>')};return m}
function buildBlocks(){
  const env=makeEnvP();
  /* Cairn sobre, une seule matière (pierre mate) : 2 pierres sous le wire, un jeu où il passe, 2 pierres au-dessus, puis la pierre gravée (contour irrégulier, bords arrondis) */
  const w=8,h=6,stoneShape=seed=>{const s=new THREE.Shape(),N=40;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),sn=Math.sin(a),e=.25,k=1+.045*Math.sin(a*3+seed)+.03*Math.sin(a*7+seed*2.3);
      const x=Math.sign(c)*Math.pow(Math.abs(c),e)*w*k,y=Math.sign(sn)*Math.pow(Math.abs(sn),e)*h*k;i?s.lineTo(x,y):s.moveTo(x,y)}s.closePath();return s};
  /* Galets du cairn (retravaillés le 19/11/2026, revue d'Adri) : avant, des icosaèdres à facettes plates, presque noirs à contre-jour. Désormais des galets
     lisses : sphère fine déformée par un bruit 3D à deux octaves (bosses larges, irrégularités fines), dessus et dessous aplatis pour l'empilement (−0,62 → +0,7,
     comme avant), normales lissées (les sommets d'un même point sont regroupés : la géométrie de three r128 n'est pas indexée), et des couleurs par sommet :
     teinte de granit propre à chaque galet, moucheture fine, arêtes un peu plus claires (usure). */
  const n3=(x,y,z)=>{const h=(a,b,c)=>{const t=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return t-Math.floor(t)};const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),w=yf*yf*(3-2*yf),q=zf*zf*(3-2*zf);
    const L=(a,b,t)=>a+(b-a)*t;return L(L(L(h(xi,yi,zi),h(xi+1,yi,zi),u),L(h(xi,yi+1,zi),h(xi+1,yi+1,zi),u),w),L(L(h(xi,yi,zi+1),h(xi+1,yi,zi+1),u),L(h(xi,yi+1,zi+1),h(xi+1,yi+1,zi+1),u),w),q)};
  const TINTS=[[1.04,1.0,.94],[.96,.97,1.0],[1.08,1.02,.93],[.98,.96,.95]];
  const rockGeo=idx=>{const g=new THREE.IcosahedronGeometry(1,4),p=g.attributes.position,v=new THREE.Vector3(),sd=idx*3.7+1,tn=TINTS[idx%4],col=new Float32Array(p.count*3),cv=[];
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();
      const big=n3(v.x*1.4+sd,v.y*1.4,v.z*1.4)-.5,fine=n3(v.x*4.2,v.y*4.2+sd,v.z*4.2)-.5,sp=n3(v.x*14+sd,v.y*14,v.z*14);
      v.multiplyScalar(1+.24*big+.06*fine);const raw=v.y;v.y=clamp(v.y,-.62,.7);
      const flat=Math.abs(raw-v.y)>.001?1:0,b=(.82+.3*sp)*(1+.08*flat)*(1+.12*(fine+.5)*.5);   // moucheture ; faces d'appui un peu plus claires (usées)
      col[i*3]=tn[0]*b;col[i*3+1]=tn[1]*b;col[i*3+2]=tn[2]*b;p.setXYZ(i,v.x,v.y,v.z)}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
    {const nm=g.attributes.normal,acc=new Map(),key=i=>Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4);   // normales lissées par point partagé
     for(let i=0;i<p.count;i++){const k=key(i),a=acc.get(k)||[0,0,0];a[0]+=nm.getX(i);a[1]+=nm.getY(i);a[2]+=nm.getZ(i);acc.set(k,a)}
     for(let i=0;i<p.count;i++){const a=acc.get(key(i)),l=Math.hypot(a[0],a[1],a[2])||1;nm.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}}
    return g};
  const ROCKS=[0,1,2,3].map(i=>rockGeo(i));
  const STONE=0x9A9387;
  const sc=document.createElement('canvas');sc.width=sc.height=128;{const x=sc.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
  const shTex=new THREE.CanvasTexture(sc);
  STOPS.forEach((st,si)=>{
    const pr=st.proj;   // chaque étape a son cairn (Départ et cairn final compris), gravé avec ses données d'étape
    if(!pr)return;
    const cnv=document.createElement('canvas'),GK=[2.5,2,1.5][QC.tier]||1.5;cnv.width=512*GK;cnv.height=384*GK;   // 2,5 × la mise en page (512 × 384) sur un appareil complet (2 × allégé, 1,5 × économe) : la gravure fine (km, technos) reste nette de près
    const tex=new THREE.CanvasTexture(cnv);tex.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());tex.repeat.set(1/(2*(w+.7)),1/(2*(h+.7)));tex.offset.set(.5,.5);
    const geo=new THREE.ExtrudeGeometry(stoneShape(si*1.9),{depth:1.4,bevelEnabled:true,bevelThickness:1.1,bevelSize:1,bevelSegments:4,curveSegments:6});
    const top=new THREE.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.22,roughness:.95,metalness:0,envMap:env,envMapIntensity:.15,transparent:true});   // la gravure sert aussi de relief : l'encre sombre est en creux, la lumière rasante la fait ressortir
    const side=stoneRim(new THREE.MeshStandardMaterial({color:STONE,roughness:.95,metalness:0,envMap:env,envMapIntensity:.15,transparent:true}));
    const mesh=new THREE.Mesh(geo,[top,side]);mesh.rotation.x=-Math.PI/2+.42;mesh.position.y=0;
    const holder=new THREE.Group();holder.add(mesh);holder.scale.setScalar(1.3*(pr.small?SMALL_K:1));scene.add(holder);   // bivouac : petit marqueur, pas une étape
    const t=st.t,pt=curve.getPointAt(t),a=curve.getPointAt(clamp(t-.03)),b=curve.getPointAt(clamp(t+.03));
    let dx=b.x-a.x,dz=b.z-a.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
    const nx=-dz,nz=dx,side1=1;   // le cairn est posé sur la trace : le wire le traverse
    // sauf celui du Départ : la pointe de l'aiguille marque le départ de la trace, son cairn est posé à côté (depOff, appliqué dans placeBlocks), sans rien sous l'aiguille
    const bx=pt.x,bz=pt.z,by=pt.y+CLEAR;
    holder.position.set(bx,by,bz);
    const camAt=t>0?curve.getPointAt(clamp(t-.03)):pt.clone().multiplyScalar(2).sub(curve.getPointAt(.03));   // au Départ, rien avant la trace : on prolonge la trace en arrière
    const faceYaw=Math.atan2(camAt.x-bx,camAt.z-bz);holder.rotation.y=faceYaw;
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(42,34),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false,opacity:.85}));   // ombre portée plus dense et plus large (18/11/2026), décalée à l'opposé de la lumière rasante (placeBlocks)
    shadow.rotation.x=-Math.PI/2;shadow.position.set(bx,terrainAt(bx,bz)+.4,bz);scene.add(shadow);
    // pierres du cairn (placées par placeBlocks)
    const rockM=stoneRim(new THREE.MeshStandardMaterial({color:STONE,vertexColors:true,roughness:.9,metalness:0,envMap:env,envMapIntensity:.18,transparent:true}));   // galets lisses (couleurs par sommet), plus de facettes
    const cairn=new THREE.Group();for(let k=0;k<4;k++){const m=new THREE.Mesh(ROCKS[(k+si)%4],rockM);m.rotation.y=(k*2.1+si)%6.283;cairn.add(m)}scene.add(cairn);
    // perle enfilée sur le wire, dans le jeu : pleine sur le cairn actif, simple point sur les cairns passés, absente sur ceux à venir
    const bead=new THREE.Mesh(new THREE.SphereGeometry(.42,18,12),new THREE.MeshBasicMaterial({color:0xF2FBF8,transparent:true}));{const bp=curve.getPointAt(clamp(t+(si===0?11:-11)/curve.getLength()));bead.position.copy(bp)}scene.add(bead);   // à la sortie du cairn, côté caméra : visible, et enfilée sur le wire
    const bk={holder,mesh,shadow,cairn,bead,mats:[top,side,rockM],vis:si===1?1:.3,proj:pr,base:by,lift:0,stopIdx:si,tex,canvas:cnv,faceYaw,pos:new THREE.Vector3(bx,by,bz),t,ty:pt.y,pt:new THREE.Vector3(pt.x,0,pt.z),n:[nx*side1,nz*side1],camAt:new THREE.Vector3(camAt.x,0,camAt.z)};
    blocks.push(bk);paintBlock(bk);
  });
  placeBlocks();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>blocks.forEach(paintBlock));
}
const baseFov=()=>cam.aspect<.9?54:42;
/* Sur écran étroit : blocs plus près du sentier et champ de vision plus large, pour qu'ils restent dans l'image */
function placeBlocks(){
  blocks.forEach(bk=>{
    const o=(bk.stopIdx===0||bk.t>=1)?depOff(bk):[0,0],bx=bk.pt.x+o[0],bz=bk.pt.z+o[1],gy=terrainAt(bx,bz);
    const rk=bk.proj&&bk.proj.small?SMALL_K:1;bk.base=bk.ty+CLEAR*rk;bk.faceYaw=Math.atan2(bk.camAt.x+o[0]-bx,bk.camAt.z+o[1]-bz);
    bk.holder.position.set(bx,bk.base,bz);bk.pos.set(bx,bk.base,bz);
    {const px=Math.cos(bk.faceYaw),pz=-Math.sin(bk.faceYaw);bk.shadow.position.set(bx+px*6,gy+.4,bz+pz*6)}   // la lumière rasante vient de la gauche de la stèle : l'ombre part à droite
    // 2 pierres sous le wire (du sol, un peu enterrées, jusqu'au jeu), 2 au-dessus (du jeu jusque sous la pierre gravée) ; dessus et dessous plats : le jeu est net
    const wy=bk.ty,lo0=Math.min(gy-.5,wy-GAP/2-1.2),lo1=wy-GAP/2,hi0=wy+GAP/2,hi1=Math.max(hi0+1.6*rk,bk.base-3.4*rk);
    const span=[[lo0,(lo0+lo1)/2,6.4*rk],[(lo0+lo1)/2,lo1,5.6*rk],[hi0,(hi0+hi1)/2,5.2*rk],[(hi0+hi1)/2,hi1,4.4*rk]];
    bk.cairn.children.forEach((m,k)=>{const [y0,y1,r]=span[k],th=y1-y0,sy=th/1.32;   // la géométrie va de −0,62 à +0,7 (1,32)
      m.scale.set(r*(1+.08*Math.sin(k*2.3)),sy,r*(.86+.08*Math.cos(k*1.7)));m.position.set(bx+Math.sin(k*2.9)*.35,y0+.62*sy,bz+Math.cos(k*3.3)*.35);m.rotation.x=.05*Math.sin(k*1.9+bk.stopIdx);m.rotation.z=.05*Math.cos(k*2.7+bk.stopIdx)});   // empilement un peu irrégulier (pierres légèrement inclinées), comme un vrai cairn
  });
}
/* ---------- Pluie sur le dernier cairn (« À déterminer ») : transition vers la flaque ----------
   rainR (0 → 1) suit le défilement après la dernière étape : bruine dès l'arrêt, averse, la pierre se mouille ;
   la caméra plonge sur la stèle (zoom avant) puis remonte très haut (zoom arrière) pendant que la flaque apparaît en fondu.
   Chaque goutte connaît son point d'impact dès sa naissance (lancer de rayon sur la stèle et les pierres, sinon le sol) : elle éclate en anneau là où elle tombe.
   prefers-reduced-motion : ni gouttes ni zoom, la pierre se mouille et le fondu fait la transition. */
/* Réfraction des gouttes (19/11/2026, revue d'Adri : « les gouttes sont encore à affiner ») : pendant la séquence, la scène est rendue une seconde fois sans les
   gouttes, en demi-résolution (refractPass) ; chaque goutte y lit ce qui est derrière elle, déformé comme par une lentille d'eau (image retournée et
   resserrée vers les bords) avec une dispersion chromatique légère (rouge, vert, bleu décalés de 2 à 4 %). Le fond transparent du rendu prend la couleur
   de la page (uBgC). Sans ce rendu (uRefK = 0), l'ancien aspect translucide reste. */
const REFR_GLSL='uniform sampler2D uBg;uniform vec2 uRes;uniform vec3 uBgC;uniform float uRefK;vec3 bgAt(vec2 uv){vec4 t=texture2D(uBg,clamp(uv,.002,.998));return t.rgb+uBgC*(1.-t.a);}'+
  'vec3 refr(vec3 n,float f,float k){vec2 uv=gl_FragCoord.xy/uRes;vec2 o=-n.xy*(.05+.09*f)*k;return vec3(bgAt(uv+o).r,bgAt(uv+o*1.02).g,bgAt(uv+o*1.04).b);}';
const RAIN_OUT=[.355,.39];   /* extinction de la pluie de la carte avant le raccord (était .33 → .385) : 01/12/2026, après la capture de l'aiguille (NDL_CAP .32 → .35), sinon la pluie se clairsemait pendant la capture */
let rainR=0;const RAIN={on:false,drops:null,splash:[],n:240,acc:0,wet:-1,filled:false,
  water:{uBg:{value:null},uRes:{value:new THREE.Vector2(1,1)},uBgC:{value:new THREE.Color()},uRefK:{value:0},uTint:{value:new THREE.Color(0x8FC8DE)},uSky:{value:new THREE.Color(0xDDEBF2)},uRim:{value:new THREE.Color(0x27465C)},uRimK:{value:0},uA:{value:.8},uK:{value:1}}};   // eau commune à la pluie et à la goutte héroïne
/* ---------- Goutte héroïne : transition 3 → 4 en cinématique (19/11/2026, refaite le même jour à la demande d'Adri) ----------
   Sur le dernier cairn, piloté par rainR (donc par le défilement, rejoué à l'envers ; aucun minuteur) :
   (a) .12 → .30 la pluie passe au ralenti (heroTS) ; la caméra quitte la face gravée et vient au ras de l'arête la plus basse d'une extrémité
       de la stèle, en contre-jour bleu-gris (lumière rasante passée derrière la pierre) : la gravure n'est jamais vue de près, seulement le chant
       de la pierre ; une goutte y perle, grossit et s'étire (col qui s'allonge) ;
   (b) .30 → .60 elle se détache et tombe (chute en t² : départ lent, accélération) ; la caméra la suit, descend avec elle et ralentit
       au ras du sol (maximum doux), où l'impact se prépare ;
   (c) .60 → .68 impact : couronne (planche d'images, vue de côté), trois anneaux, sable mouillé ; la pluie reprend vite ;
   (d) .68 → .90 la caméra recule et s'ouvre jusqu'au cadrage exact de l'étape 4 ; l'eau s'étale ; la stèle, derrière, passe au flou
       (« mise au point » sur la flaque : la pierre nette s'efface sous son image floue, heroShot) ;
   (e) .90 → 1 raccord : même image que l'étape 4, où la même stèle floue reste en fond (SHOE.backdrop).
   Tout est dans un groupe G posé au point d'impact, son axe -z tourné vers la stèle (HERO_YAW de biais) : la stèle est derrière la flaque.
   Mouvement réduit et vue statique : rien (rig ne l'appelle pas) ; l'étape 4 garde la stèle floue en fond si la carte a été chargée.
   27/11/2026 (demande d'Adri : « la goutte solitaire doit directement se jeter dans la flaque de l'étape 4 ; on oublie la création de la flaque ») :
   plus d'impact ni d'eau sur la carte (ni écrasement, ni onde, ni sable mouillé, ni perle). La goutte tombe jusqu'à HERO_YM (.30 → .55) et reste
   suspendue au ralenti pendant que la caméra recule jusqu'au cadrage de l'étape 4 (HERO_D .44 → .60) ; le fondu enchaîné vers l'étape 4 a lieu
   goutte en l'air (draw, p .515 → .520), puis sa jumelle de l'étape 4 (SHOE.heroDrop, même point, même hauteur) finit la chute dans la vraie flaque.
   HERO_C ne marque plus que le raccord (la pluie reprend un peu de vitesse). */
/* 30/11/2026 : HERO_A commence à .16 (était .12) : la position de repos du dernier cairn (rainR ≈ .13) tombait dans la séquence, sa fiche et le titre de la scène étaient masqués ; ils s'affichent désormais comme aux autres cairns et disparaissent quand la caméra part vers la goutte */
const HERO_A=[.16,.30],HERO_B=[.30,.55],HERO_C=[.60,.68],HERO_D=[.95,1],HERO_YM=1.32,HERO_R=.12,HERO_MS=.6,HERO_SR=40,HERO_YAW=.15,HERO_Z=.55,HERO_BO=1,HERO_TOP=8,HERO_FALL_S=16,HERO_FAR=[110,140,170,200];
const HERO_LOW=4;   // la goutte n'est jamais plus de HERO_LOW unités sous le pied de la dernière stèle (01/12/2026)
const PUD={rx:4.6,rz:2.6,cam:[[2.6,2.1,10.6],36],camN:[[2.0,2.4,16.5],44],ty:1.2};   // scène de la flaque (SHOE) : ovale et caméra de repos (écran large / étroit)
let HERO=null,heroFov=0,heroD=0;
const hh=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};   // hasard fixe : la couronne est irrégulière mais identique à chaque visite
const smax=(a,b,k)=>(a+b+Math.sqrt((a-b)*(a-b)+k*k))/2;   // maximum doux : la caméra freine au ras du sol au lieu de s'y cogner
const HERO_LIFT=.5;   // pose de repos de la pierre gravée à l'arrêt (bk.lift = mw × .5) : la séquence la fige dans cette pose (son image floue est prise dans cette pose)
const heroTheta=(dx,dz)=>{const c=Math.cos(HERO_YAW),s=Math.sin(HERO_YAW),ex=dx*c+dz*s,ez=-dx*s+dz*c;return Math.atan2(-ex,-ez)};   // axe -z de G : vers la stèle, un peu de biais (elle est derrière la flaque, décalée)
/* Point d'impact (19/11/2026, revue d'Adri : « la goutte doit tomber beaucoup plus loin ») : loin devant la stèle (110 à 200 unités), pour que la stèle,
   à sa vraie taille et à sa vraie distance, se tienne dans le cadre final de l'étape 4 (plus de vue reculée truquée). Parmi les distances et les angles
   autour de l'axe de la face, on garde celui où : la caméra finale est au-dessus du relief, la ligne de vue vers la stèle passe au-dessus du relief,
   et la stèle tombe dans le haut du cadre, un peu de côté (derrière la paire de chaussures sans être cachée par elle). */
function heroPlace(end){
  const F=heroFinal(),c=new THREE.PerspectiveCamera(F.fov,cam.aspect,.5,4000),q=new THREE.Vector3(),q2=new THREE.Vector3();let best=null;
  /* 01/12/2026 (Adri : « après le dernier cairn l'itinéraire change subitement ») : la goutte est cherchée dans le PROLONGEMENT de la trace (direction de son
     dernier tronçon), plus devant la face de la stèle : elle était à 160-170° de ce cap, l'aiguille faisait demi-tour. Les angles proches du cap sont fortement favorisés. */
  const P0=curve.getPointAt(1),T0=curve.getTangentAt(1),a0=Math.atan2(T0.x,T0.z);
  /* et la caméra suit l'aiguille PAR DERRIÈRE, regard vers l'avant, comme entre deux cairns (axe -z de G = cap de la trace) : elle ne se retourne plus vers la stèle.
     La stèle n'est donc plus en fond de la flaque à l'étape 4 (heroShot rend une image vide). On garde : caméra finale au-dessus du relief, regard dégagé devant. */
  for(const D of HERO_FAR)for(let k=-6;k<=6;k++){
    const a=a0+k*.08,ix=P0.x+Math.sin(a)*D,iz=P0.z+Math.cos(a)*D,iy=Math.max(terrainAt(ix,iz),end.base-HERO_LOW);   // si le relief descend devant, la goutte reste à hauteur du pied de la stèle (elle ne touche jamais le sol de la carte : elle tombe dans la flaque de l'étape 4)
    const th=heroTheta(Math.sin(a),Math.cos(a)),cs=Math.cos(th),sn=Math.sin(th),loc=(v,o)=>o.set(ix+v.x*cs+v.z*sn,iy+v.y,iz-v.x*sn+v.z*cs);
    loc(F.p,c.position);loc(F.t,q2);
    if(terrainAt(c.position.x,c.position.z)>c.position.y-.3)continue;
    q.copy(q2).sub(c.position).normalize();let blk=0;for(let j=1;j<=24;j++){const d=j*5,x=c.position.x+q.x*d,z=c.position.z+q.z*d,y=c.position.y+q.y*d;if(terrainAt(x,z)>y-.5)blk++}   // relief qui bouche la vue devant la goutte
    if(blk>8)continue;
    const sc=.15*Math.abs(k)+.002*D+.05*blk;
    if(!best||sc<best.sc)best={sc,ix,iy,iz,th}}
  if(!best){const ix=P0.x+Math.sin(a0)*150,iz=P0.z+Math.cos(a0)*150;best={ix,iy:Math.max(terrainAt(ix,iz),end.base-HERO_LOW),iz,th:heroTheta(Math.sin(a0),Math.cos(a0))}}   // repli : 150 unités dans le prolongement de la trace
  return best}
function heroInit(end){
  const pl=heroPlace(end),gx=pl.ix,gy=pl.iy,gz=pl.iz,th=pl.th;
  const fx=Math.sin(th),fz=Math.cos(th),rx=Math.cos(th),rz=-Math.sin(th);   // f : axe +z de G (vers la caméra) ; r : axe +x (droite à l'écran)
  const G=new THREE.Group();G.position.set(gx,gy,gz);G.rotation.y=th;scene.add(G);G.visible=false;
  scene.traverse(o=>{if(o.isLight)o.layers.enable(5)});end.mesh.layers.enable(5);end.cairn.children.forEach(m=>m.layers.enable(5));   // calque 5 : la stèle seule, pour son image floue (heroShot)
  // goutte en matière d'eau : centre presque transparent, bord Fresnel, un reflet
  const wMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTint:RAIN.water.uTint,uSky:RAIN.water.uSky,uRim:RAIN.water.uRim,uRimK:RAIN.water.uRimK},
    vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 uTint,uSky,uRim;uniform float uRimK;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),2.2);vec3 h=normalize(normalize(vV)+vec3(-.45,.7,.35));float sp=pow(max(dot(normalize(vN),h),0.),60.);vec3 c=mix(mix(uTint,uSky,f),uRim,f*uRimK)+sp;gl_FragColor=vec4(c,clamp(.3+.65*f+sp,0.,1.));}'});
  // la goutte : même eau, déformée en larme (uS : bas rond, haut effilé ; accrochée à la pierre, le col s'allonge) ; uBk : contre-jour (liseré clair sur le bord)
  const dMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTint:wMat.uniforms.uTint,uSky:wMat.uniforms.uSky,uRim:wMat.uniforms.uRim,uRimK:wMat.uniforms.uRimK,uS:{value:0},uFlat:{value:0},uVis:{value:0},uRain:{value:new THREE.Color(0xCFE8F2)},uA:{value:.75},uR:{value:HERO_R},uBk:{value:0},uBc:{value:new THREE.Color(0xDCEBF5)},uBg:RAIN.water.uBg,uRes:RAIN.water.uRes,uBgC:RAIN.water.uBgC,uRefK:RAIN.water.uRefK,uNdN:{value:new THREE.Color(NDL_C.dN)},uNdS:{value:new THREE.Color(NDL_C.dS)},uNdK:{value:0},uNdA:{value:.35},uNdC:{value:new THREE.Vector2(.44,.6)},uNdZ:{value:1}},
    vertexShader:'uniform float uS,uR;varying vec3 vN;varying vec3 vV;void main(){vec3 p=position/uR;float t=max(p.y,0.);float pin=1.-uS*.82*pow(t,1.35);p.xz*=pin;p.y+=uS*2.3*t*t*t+uS*.35*t;p.y*=1.-uS*.08*step(p.y,0.);'+
      'vec3 n=normalize(vec3(normal.x,normal.y+uS*1.1*t*(1.-pin)*2.,normal.z));vec4 mv=modelViewMatrix*vec4(p*uR,1.);vN=normalize(normalMatrix*n);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 uTint,uSky,uRain,uRim,uBc;uniform float uFlat,uA,uRimK,uVis,uBk;varying vec3 vN;varying vec3 vV;'+REFR_GLSL+NDL_REFL_GLSL+'void main(){vec3 n=normalize(vN);float f=pow(1.-max(dot(n,normalize(vV)),0.),2.2);vec3 h=normalize(normalize(vV)+vec3(-.45,.7,.35));float sp=pow(max(dot(n,h),0.),70.);'+
      'vec3 c0=mix(mix(uTint,uSky,f),uRim,f*uRimK);vec3 cr=mix(refr(n,f,1.)*mix(vec3(1.),uTint,.15),uSky,f*.5);cr=mix(cr,uRim,f*f*uRimK*.7);vec3 c=mix(c0,cr,uRefK)+sp;float a=mix(clamp(.28+.67*f+sp,0.,1.),1.,uRefK);float bk=uBk*pow(f,1.6)*(.6+.4*max(normalize(vN).y,0.));c=mix(c,uBc,bk);a=max(a,bk);c=mix(c,uRain,uFlat);a=mix(a,uA,uFlat);vec3 nc;float nk=ndlRefl(n,normalize(vV),nc);c=mix(c,nc,nk);a=max(a,nk);gl_FragColor=vec4(c,a*uVis);}'});
  const drop=new THREE.Mesh(new THREE.SphereGeometry(HERO_R,40,30),dMat);drop.renderOrder=13;G.add(drop);
  // reflet ponctuel (inutilisé depuis le 19/11 : la goutte n'apparaît qu'en gros plan ; gardé pour un repère lointain éventuel)
  const gc=document.createElement('canvas');gc.width=gc.height=64;{const x=gc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
  const glint=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),transparent:true,depthTest:false,depthWrite:false,sizeAttenuation:false}));glint.scale.setScalar(.035);glint.renderOrder=14;glint.visible=false;G.add(glint);
  // sol local : sable mouillé autour de l'impact, qui se remplit d'eau dans un ovale qui grandit (uWa) ; mélange normal, jour et nuit
  const gMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{uK:{value:0},uWet:{value:0},uSpk:{value:0},uRp:{value:0},uRa:{value:0},uWa:{value:new THREE.Vector2(0,0)},uSand:{value:new THREE.Color(0xD9CDBA)},uDamp:{value:new THREE.Color(0x9C8C78)},uWater:{value:new THREE.Color(0xB7D2DE)},uSky:{value:new THREE.Color(0xE4EEF5)},uR:{value:HERO_SR}},
    vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uK,uWet,uR,uSpk,uRp,uRa;uniform vec2 uWa;uniform vec3 uSand,uDamp,uWater,uSky;varying vec2 vP;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
      'void main(){float d=length(vP)/uR;float edge=1.-smoothstep(.35,1.,d);float g=n(vP*24.)*.4+n(vP*7.)*.6;vec3 c=uSand*(.93+.12*g);'+
      'float dw=uWa.x>.001?length(vP/uWa):99.;float water=1.-smoothstep(.94,1.,dw);float halo=(1.-smoothstep(1.,1.35,dw))*uWet;c=mix(c,uDamp*(.95+.08*g),halo);'+
      'vec3 wc=mix(uWater,uSky,.25+.35*clamp(vP.y/max(uWa.y,.001)*.5+.5,0.,1.));float rim=smoothstep(.86,.97,dw)*water;wc=mix(wc,uSky,rim*.5);{vec2 q=vP/max(uWa,vec2(.001))*vec2(3.6,2.2)-vec2(0.,.3);wc+=uSpk*exp(-dot(q,q))*vec3(.85,.88,.95);}c=mix(c,wc,water);'+
      '{float dr=length(vP),w=0.;for(int k=0;k<3;k++){float fr=uRp*(1.-.28*float(k)),x=(dr-fr)*7.;w+=sin(x*5.2)*exp(-x*x)*(1.-.3*float(k));}w*=uRa*smoothstep(.0,.06,dr);c=mix(c,uSky,clamp(w,0.,1.)*.4);c*=1.-clamp(-w,0.,1.)*.22;}gl_FragColor=vec4(c,edge*uK);}'});
  const ground=new THREE.Mesh(new THREE.CircleGeometry(HERO_SR,96),gMat);ground.rotation.x=-Math.PI/2;ground.position.y=.02;ground.renderOrder=11;G.add(ground);
  /* Impact (refait le 19/11/2026, revue d'Adri : « trop cartoon ») : plus de planche d'images ni d'anneaux tracés. Une éclaboussure en 3D, dans la même eau
     en réfraction que les gouttes : une lame d'eau fine et évasée (couronne) dont le bord se découpe en pointes, des gouttelettes en larme qui s'en
     détachent sur des trajectoires balistiques, puis le jet central (colonne qui monte, s'amincit et lâche une goutte). Les ondes sont dans le shader
     de l'eau (uRp, uRa). Tout est piloté par le défilement (rejouable à l'envers), géométries recalculées seulement pendant l'impact. */
  const spl=new THREE.Group();spl.visible=false;G.add(spl);
  const mkS=hc=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uHc:hc,uTint:RAIN.water.uTint,uSky:RAIN.water.uSky,uRim:RAIN.water.uRim,uRimK:RAIN.water.uRimK,uBg:RAIN.water.uBg,uRes:RAIN.water.uRes,uBgC:RAIN.water.uBgC,uRefK:RAIN.water.uRefK,uOp:{value:1}},
    vertexShader:'varying vec3 vN;varying vec3 vV;varying float vY;void main(){vY=position.y;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 uTint,uSky,uRim;uniform float uRimK,uOp,uHc;varying vec3 vN;varying vec3 vV;varying float vY;'+REFR_GLSL+'void main(){vec3 n=normalize(vN);float ff=gl_FrontFacing?1.:.12;if(!gl_FrontFacing)n=-n;float f=pow(1.-abs(dot(n,normalize(vV))),2.2);vec3 h=normalize(normalize(vV)+vec3(-.45,.7,.35));float sp=pow(max(dot(n,h),0.),70.)*ff;'+
      'vec3 c0=mix(mix(uTint,uSky,f),uRim,f*uRimK);vec3 cr=mix(min(refr(n,f,.35),vec3(.85))*mix(vec3(1.),uTint,.15),uSky,f*.35);cr=mix(cr,uRim,f*f*uRimK*.6);float crest=uHc>.001?smoothstep(.72,1.,vY/uHc):0.;vec3 c=mix(c0,cr,uRefK)+sp*.5+uSky*crest*.4*ff;gl_FragColor=vec4(c,uOp*clamp(.1+.72*f*mix(.6,1.,ff)+sp*.4+crest*.35,0.,1.));}'});   // bourrelet du bord : la crête de la couronne accroche la lumière
  const sMat=mkS({value:0}),cMat=mkS({value:.3});   // lame d'eau : pellicule fine, surtout visible par ses bords (Fresnel) ; réfraction atténuée (elle ne recopie plus le reflet clair de la flaque en plaques blanches)
  const CU=72,CV=10,cg=new THREE.BufferGeometry(),cp=new Float32Array((CU+1)*(CV+1)*3),ci=[];
  for(let v=0;v<CV;v++)for(let u=0;u<CU;u++){const a=v*(CU+1)+u,b=a+1,c=a+CU+1,d=c+1;ci.push(a,c,b,b,c,d)}
  cg.setAttribute('position',new THREE.BufferAttribute(cp,3));cg.setIndex(ci);
  const crown=new THREE.Mesh(cg,cMat);crown.renderOrder=13;crown.frustumCulled=false;spl.add(crown);
  /* P1 (26/11/2026) : épaisseur — second voile, un peu plus étroit et plus haut, sur la même géométrie : le bord de la couronne a une lèvre, pas une feuille de papier */
  const crown2=new THREE.Mesh(cg,cMat);crown2.scale.set(.9,1.04,.9);crown2.renderOrder=13;crown2.frustumCulled=false;spl.add(crown2);spl.scale.setScalar(1.35);
  const JN=24,jProf=[];for(let k=0;k<=JN;k++)jProf.push(new THREE.Vector2(0,0));
  const jet=new THREE.Mesh(new THREE.LatheGeometry(jProf,24),sMat);jet.renderOrder=13;jet.frustumCulled=false;spl.add(jet);
  const jDrop=new THREE.Mesh(tearGeo(.045,.3),sMat);jDrop.renderOrder=13;spl.add(jDrop);
  const NSD=28,sDrops=new THREE.InstancedMesh(tearGeo(.1,.35),sMat,NSD);sDrops.visible=false;   // matière posée à la première utilisation (heroSplash) : celle des gouttes de pluie, toujours visiblesDrops.renderOrder=13;sDrops.frustumCulled=false;spl.add(sDrops);
  const SPK=Array.from({length:14},(_,i)=>({a:i/14*Math.PI*2+(hh(i+20)-.5)*.3,h:.6+.6*hh(i+30)}));   // pointes du bord (fixes : même éclaboussure à chaque visite)
  const SD=Array.from({length:NSD},(_,i)=>({k:i%14,v:1.6+1.2*hh(i+60),u:.35+.5*hh(i+70),t0:.18+.12*hh(i+80),s:.7+.6*hh(i+90)}));
  const splash={spl,crown,crown2,cg,cp,CU,CV,jet,jProf,JN,jDrop,sDrops,SPK,SD,sMat,cMat,o:new THREE.Object3D()};
  // la stèle floue (mise au point sur la flaque) : un plan face à la caméra finale, à la profondeur de la stèle, avec son image floue (heroShot)
  const blur=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,depthTest:false,opacity:0}));blur.renderOrder=11.5;blur.visible=false;G.add(blur);
  /* l'aiguille et son sillage (30/11/2026) : en coordonnées du monde ; le sillage est un ruban face caméra recalculé à chaque image pendant le vol */
  const ndl=dropNeedle();ndl.visible=false;ndl.children.forEach(m=>{m.renderOrder=14;m.material.depthTest=false});scene.add(ndl);   // par-dessus la goutte (comme sa jumelle de l'étape 4) : la réfraction de la goutte, en loupe inversée, la déformait en taches
  const TN=240,tp=new Float32Array(TN*2*3),tu=new Float32Array(TN*2*2),ti=[];for(let i=0;i<TN;i++){tu[i*4]=0;tu[i*4+1]=i/(TN-1);tu[i*4+2]=1;tu[i*4+3]=i/(TN-1)}
  for(let i=0;i<TN-1;i++){const a=2*i;ti.push(a,a+1,a+2,a+1,a+3,a+2)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('uv',new THREE.BufferAttribute(tu,2));tg.setIndex(ti);
  const tMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uC:{value:new THREE.Color(0xF59A5C)},uH:{value:new THREE.Color(0xFFE9D6)},uT:{value:new THREE.Color(0x38BDF8)},uA:{value:0}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 uC,uH,uT;uniform float uA;varying vec2 vU;void main(){float x=abs(vU.x-.5)*2.;float core=smoothstep(.34,.08,x);float glow=pow(1.-x,2.2)*.55;float v=vU.y;float tail=mix(.55,1.,pow(v,1.4));float head=exp(-pow((1.-v)*26.,2.));vec3 c=mix(mix(uT,uC,smoothstep(.0,.45,v)),uH,core*.55+head*.6);gl_FragColor=vec4(c,min(1.,(core+glow)*tail+head*core)*uA*smoothstep(1.,.8,x));}'});
  const trail=new THREE.Mesh(tg,tMat);trail.frustumCulled=false;trail.renderOrder=12;trail.visible=false;scene.add(trail);
  HERO={G,drop,dMat,glint,splash,ground,gMat,wMat,blur,end,gx,gy,gz,fx,fz,rx,rz,top:HERO_TOP,shot:null,ndl,trail,tp,TN,nq:new THREE.Quaternion()}}
/* Trajet de l'aiguille (30/11/2026) : u de 0 (bout de la trace, au pied du dernier cairn) à 1 (centre de la goutte). Jusqu'à NDL_SPLIT : une grande courbe
   qui s'élève et revient vers la goutte ; ensuite une spirale qui se resserre autour d'elle (un tour un quart) et s'y enferme. */
const NDL_T0=.165;   /* l'aiguille, déjà entière au repos sur le dernier cairn (rig), s'envole à partir d'ici (heroNeedle) */
const NDL_FLY=[.17,.35],NDL_SPLIT=1,NDL_CAP=[.32,.35];   /* calés sur la caméra (30/11/2026) : l'aiguille reste derrière elle dans le recul (sinon elle la doublait et sortait du cadre) et n'atteint la goutte qu'une fois la caméra tournée vers elle ; la courbe s'écarte du même côté que l'arc de la caméra (moins en portrait) */
const nb={a0:-Math.PI/2-.6,S:new THREE.Vector3(),T:new THREE.Vector3(),D:new THREE.Vector3(),A:new THREE.Vector3(),C1:new THREE.Vector3(),C2:new THREE.Vector3(),ex:new THREE.Vector3(),ez:new THREE.Vector3(),ta:new THREE.Vector3()};
function ndlPath(u,o){
  if(u<=NDL_SPLIT){const t=u/NDL_SPLIT,a=1-t;o.set(0,0,0).addScaledVector(nb.S,a*a*a).addScaledVector(nb.C1,3*a*a*t).addScaledVector(nb.C2,3*a*t*t).addScaledVector(nb.A,t*t*t);return o}
  const s=(u-NDL_SPLIT)/(1-NDL_SPLIT),an=nb.a0,R=.55*(1-ease(s));   /* 07/12/2026 : plus de spirale (2,5 tours) autour de la goutte, l'aiguille y entre en ligne droite */
  return o.copy(nb.D).addScaledVector(nb.ex,Math.cos(an)*R).addScaledVector(nb.ez,Math.sin(an)*R).setY(nb.D.y+.22*(1-ease(s))*(1-s)-.01*ease(s))}

function heroTrace(k){const L=theme==='light';FATS.forEach(m=>{const o=m.userData.o;if(o)m.uniforms.uAlpha.value=(L?o.al:o.a)*k})}   // la trace GPS s'efface pendant la séquence : en reculant au ras de la carte, la caméra la survolait (grand trait au premier plan)
/* l'aiguille quitte le bout de la trace, file vers la goutte en laissant un sillage cuivré (la trace continue), tourne autour d'elle et s'y fige ;
   ensuite elle suit la goutte dans sa chute. Piloté par le défilement (réversible). Taille constante à l'écran pendant le vol, taille réelle dans la goutte. */
const nm=new THREE.Matrix4(),nq2=new THREE.Quaternion(),nv1=new THREE.Vector3(),nv2=new THREE.Vector3(),nv3=new THREE.Vector3(),nv4=new THREE.Vector3();
function heroNeedle(H,r,L,now){
  const op=1,n=H.ndl,tr=H.trail;   // avant NDL_T0, l'aiguille est posée, entière, au bout de la trace (rig) ; ici, elle s'envole
  if(r<NDL_T0){tr.visible=false;return}
  n.visible=true;
  const G=H.G,bl=ball.userData.n*ball.scale.x;   // longueur réelle du triangle (base = pivot, pointe = bout de la trace)
  nb.S.copy(ball.position);nb.T.set(0,0,1).applyQuaternion(ball.quaternion).normalize();   // départ : le pivot de l'aiguille est la base du triangle, la pointe nord dans le sens de la trace
  nb.D.copy(H.drop.position);G.localToWorld(nb.D);
  nb.ex.set(H.rx,0,H.rz);nb.ez.set(H.fx,0,H.fz);
  {const hx=nb.D.x-nb.S.x,hz=nb.D.z-nb.S.z,tx=hx*nb.ex.x+hz*nb.ex.z,tz=hx*nb.ez.x+hz*nb.ez.z;nb.a0=Math.atan2(-tz,-tx);const n=Math.hypot(tx,tz)||1;nb.ta.set(0,0,0).addScaledVector(nb.ex,tx/n).addScaledVector(nb.ez,tz/n)}   /* 08/12/2026 : l'aiguille arrive dans la goutte par derrière, dans le cap du vol (avant : tangente à un anneau, d'où un coude à 90° une fois la spirale retirée) */   // la spirale commence exactement dans le cap d'arrivée : son sens d'entrée prolonge le vol, sans angle
  nb.A.copy(nb.D);   /* 08/12/2026 : l'aiguille file droit au centre de la goutte (plus de point d'approche décalé : il dessinait un crochet autour d'elle) */
  const dd=nb.S.distanceTo(nb.A);
  nb.C1.copy(nb.S).addScaledVector(nb.T,dd*.3);nb.C1.y+=dd*.01;   // la trace se prolonge d'abord au ras du sol, dans son propre sens ; la montée vient ensuite (vers C2 et la goutte)
  nv1.copy(nb.A).sub(nb.C1).normalize();nb.C2.copy(nb.A).addScaledVector(nv1,-dd*.3);   /* arrivée dans le sens de la montée vers la goutte : une seule courbe douce, sans S ni coude */   // arrive à plat, dans le sens de la spirale : pas d'angle au raccord
  const u=ease(clamp((r-NDL_FLY[0])/(NDL_FLY[1]-NDL_FLY[0])));
  ndlPath(u,n.position);
  H.nu=u;(H.nh||(H.nh=new THREE.Vector3())).set(nb.D.x-nb.S.x,0,nb.D.z-nb.S.z).normalize();   // cap du vol (pour la caméra de poursuite)
  // orientation : en vol, la pointe nord dans le sens du trajet ; dans la goutte, face à nous, oscillation amortie de boussole qui cherche le nord
  const cap=sm(NDL_CAP[0],NDL_CAP[1],r);
  ndlPath(Math.min(1,u+.004),nv1);nv1.sub(n.position);if(nv1.lengthSq()<1e-10)nv1.copy(nb.T);nv1.normalize();
  nv2.copy(cam.position).sub(n.position).normalize();nv3.copy(nv2).addScaledVector(nv1,-nv2.dot(nv1));if(nv3.lengthSq()<1e-6)nv3.set(0,1,0);nv3.normalize();nv4.crossVectors(nv1,nv3);
  nm.makeBasis(nv4,nv1,nv3);n.quaternion.setFromRotationMatrix(nm);
  {const k0=sm(NDL_FLY[0],NDL_FLY[0]+.05,r);if(k0<1){nv3.set(0,1,0);nv4.crossVectors(nb.T,nv3).normalize();nv3.crossVectors(nv4,nb.T).normalize();nm.makeBasis(nv4,nb.T,nv3);nq2.setFromRotationMatrix(nm);n.quaternion.slerp(nq2,1-k0)}}   // au relais : couchée sur la trace, comme le triangle
  if(cap>0){const c2=clamp((r-NDL_CAP[1])/.12),th=.55+.9*Math.exp(-5*c2)*Math.cos(c2*15)*(1-c2*.2)+(reduce?0:.05*Math.sin(now*.9));
    const up=nv1.set(0,1,0).applyQuaternion(cam.quaternion),rt=nv4.set(1,0,0).applyQuaternion(cam.quaternion),bz=nv3.set(0,0,1).applyQuaternion(cam.quaternion);
    const y=up.multiplyScalar(Math.cos(th)).addScaledVector(rt,Math.sin(th)).normalize(),x=nv2.crossVectors(y,bz).normalize();
    nm.makeBasis(x,y,bz);nq2.setFromRotationMatrix(nm);n.quaternion.slerp(nq2,cap)}
  const dist=cam.position.distanceTo(n.position),len=lerp(lerp(2*bl,.065*dist,sm(NDL_FLY[0],NDL_FLY[0]+.06,r)),.16,cap);   // au relais : moitié nord = le triangle
  n.scale.set(len,len,len);needleTheme(n,L,op*lerp(1,.9,cap));
  {const G2=H.G;nv1.copy(n.position);G2.worldToLocal(nv1);H.nlp=[nv1.x,nv1.y,nv1.z];nq2.copy(G2.getWorldQuaternion(new THREE.Quaternion())).invert().multiply(n.quaternion);H.nq.copy(nq2);H.nlen=len}
  // sillage : du bout de la trace à l'aiguille, ruban face caméra de largeur constante à l'écran ; s'éteint une fois l'aiguille prise
  /* 08/12/2026 : le sillage s'arrête à la paroi de la goutte (rayon réel projeté dans le monde) ; une fois l'aiguille passée de l'autre côté il se dissout, comme absorbé par l'eau */
  const gs=H.G.getWorldScale(nv3),dr=HERO_R*Math.max(H.drop.scale.x,H.drop.scale.z)*Math.max(gs.x,gs.z),uCut=clamp(1-dr*1.05/Math.max(dd,1e-4),.5,.995),ut=Math.min(u,uCut);
  const ta=op*(1-sm(NDL_CAP[1],NDL_CAP[1]+.06,r))*(1-sm(uCut,Math.min(1,uCut+.06),u));tr.visible=ta>.01&&u>.002;
  if(tr.visible){const P=H.tp,N=H.TN;
    for(let i=0;i<N;i++){const f=i/(N-1),ui=ut*(1-Math.pow(1-f,1.8));   // points resserrés vers la tête (proche de la caméra) et la moitié pour la spirale : jamais anguleux
      ndlPath(ui,nv1);ndlPath(Math.min(1,ui+.003),nv2);nv2.sub(nv1).normalize();nv3.copy(cam.position).sub(nv1);const w=.0045*nv3.length();nv4.crossVectors(nv2,nv3).normalize().multiplyScalar(w);
      P[i*6]=nv1.x-nv4.x;P[i*6+1]=nv1.y-nv4.y;P[i*6+2]=nv1.z-nv4.z;P[i*6+3]=nv1.x+nv4.x;P[i*6+4]=nv1.y+nv4.y;P[i*6+5]=nv1.z+nv4.z}
    tr.geometry.attributes.position.needsUpdate=true;const m=tr.material;m.uniforms.uA.value=ta;m.uniforms.uC.value.setHex(L?0xC9602F:0xF59A5C);m.uniforms.uH.value.setHex(L?0xF7C9A8:0xFFE9D6);m.uniforms.uT.value.setHex(L?0x0891B2:0x38BDF8);   // naissance du sillage : couleur de la trace GPS (fatLine c / c2l)
    m.blending=L?THREE.NormalBlending:THREE.AdditiveBlending}
}
/* éclaboussure de l'impact, pour t ∈ [0, 1] (t < 0 : rien) */
const HERO_SPLASH=false;
const IMP_PRE=.006,IMP_END=.016;   // fenêtre (en rainR) de l'écrasement de la goutte : avant et après l'instant de contact HERO_C[0]
function heroSplash(S,t){
  S.spl.visible=t>=0;if(t<0)return;
  // couronne : lame qui monte et s'évase (0 → .5), retombe (.5 → .8) ; bord découpé en pointes ; s'efface en retombant
  {const life=t<.8?1:0;S.crown.visible=S.crown2.visible=life>0;if(life){const ri=.06+.42*Math.sqrt(Math.min(t/.8,1)),hm=.34*Math.sin(Math.PI*Math.min(1,t/.8)),P=S.cp;
    for(let v=0;v<=S.CV;v++)for(let u=0;u<=S.CU;u++){const a=u/S.CU*Math.PI*2,vv=v/S.CV;let sp=0;for(const k of S.SPK){const da=Math.atan2(Math.sin(a-k.a),Math.cos(a-k.a));sp+=k.h*Math.exp(-da*da*220)}
      const hy=hm*(vv+.55*vv*vv*vv*sp*(1-sm(.3,.6,t))),rr=ri*(1+.55*Math.pow(vv,1.6))+.01*Math.sin(a*9)*vv,o=(v*(S.CU+1)+u)*3;
      P[o]=Math.cos(a)*rr;P[o+1]=hy;P[o+2]=Math.sin(a)*rr}
    S.cg.attributes.position.needsUpdate=true;S.cg.computeVertexNormals();S.crown.material.uniforms.uOp.value=1-sm(.55,.8,t);S.cMat.uniforms.uHc.value=Math.max(.001,hm*1.2)}}
  // gouttelettes : elles quittent la pointe du bord (vers .2–.3) et retombent (balistique) ; même larme et même eau que toutes les gouttes
  if(!S.dMat&&RAIN.mat){S.dMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({},RAIN.water,{uK:{value:1}}),vertexShader:RAIN.mat.vertexShader,fragmentShader:RAIN.mat.fragmentShader});S.sDrops.material=S.dMat;S.sDrops.geometry.dispose();S.sDrops.geometry=RAIN.geo}
  S.sDrops.visible=!!S.dMat;
  {let k=0;for(const d of S.SD){const tt=t-d.t0;if(tt<0)continue;const sp=S.SPK[d.k],ri=.06+.42*Math.sqrt(Math.min(d.t0/.8,1)),h0=.34*Math.sin(Math.PI*d.t0/.8)*(1+.55*sp.h),
      x=(ri*1.5+d.u*tt)*Math.cos(sp.a),z=(ri*1.5+d.u*tt)*Math.sin(sp.a),y=h0+d.v*.45*tt-3.2*tt*tt;if(y<0)continue;
      const o=S.o;o.position.set(x,y,z);const vy=d.v*.45-6.4*tt;o.rotation.set(vy>0?Math.PI:0,0,0);o.scale.setScalar(.8*d.s*(1-.4*tt));o.updateMatrix();S.sDrops.setMatrixAt(k++,o.matrix)}
   S.sDrops.count=k;S.sDrops.instanceMatrix.needsUpdate=true}
  // jet de Worthington : monte (.35 → .6), s'amincit, lâche une goutte au sommet (.6), retombe
  {const j=sm(.32,.58,t)*(1-sm(.72,.92,t)),Hj=.62*j;S.jet.visible=Hj>.01;if(S.jet.visible){const pr=S.jProf;for(let k=0;k<=S.JN;k++){const y=k/S.JN,neck=1-.55*Math.exp(-Math.pow((y-.82)*7,2))*sm(.5,.62,t);pr[k].set(Math.max(.0005,(.075*(1-y)+.012)*Math.pow(1-y*.92,.5)*neck),y*Hj)}
     pr[S.JN].x=.0005;const ng=new THREE.LatheGeometry(pr,24);S.jet.geometry.dispose();S.jet.geometry=ng}
   const dt0=t-.6;S.jDrop.visible=dt0>0&&t<.9;if(S.jDrop.visible){S.jDrop.position.set(0,.62*.96+.9*dt0-2.6*dt0*dt0,0);S.jDrop.scale.setScalar(1);S.jDrop.rotation.x=dt0<.17?Math.PI:0}}
}
/* perle de rebond (audit v2, lot 2) : une seule petite goutte (la vraie physique d'un impact de goutte isolée), qui part du point de contact, monte d'à peine un diamètre de goutte et retombe dans l'onde ; même larme et même eau que le reste (jDrop / sMat) */
function heroBead(S,t){
  const on=t>0&&t<1&&!HERO_SPLASH;if(!on)return;
  if(!S.dMat&&RAIN.mat){S.dMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({},RAIN.water,{uK:{value:1}}),vertexShader:RAIN.mat.vertexShader,fragmentShader:RAIN.mat.fragmentShader});S.sDrops.material=S.dMat;S.sDrops.geometry.dispose();S.sDrops.geometry=RAIN.geo}
  if(!S.dMat)return;   // la matière des gouttes de pluie (même rendu que toutes les gouttes) n'est pas encore prête
  S.spl.visible=true;S.spl.scale.setScalar(1);S.crown.visible=S.crown2.visible=false;S.jet.visible=false;S.jDrop.visible=false;
  const u=t,h=4*u*(1-u),o=S.o;o.position.set(.07*u,.05+.5*h,0);o.rotation.set(u<.5?Math.PI:0,0,0);o.scale.setScalar(1.7*(1-.3*u));o.updateMatrix();
  S.sDrops.setMatrixAt(0,o.matrix);S.sDrops.count=1;S.sDrops.instanceMatrix.needsUpdate=true;S.sDrops.visible=true;
}
function heroHide(){if(HERO&&HERO.G.visible)heroTrace(1);if(HERO){HERO.G.visible=false;HERO.ndl.visible=false;HERO.trail.visible=false}heroFov=0;heroD=0;if(rake)rake.color.setHex(0xfff0dc)}
/* vitesse du temps de la pluie pendant la séquence : ralenti (presque figé) pendant l'approche et la chute, puis averse rapide dès l'impact */
function heroTS(r){if(r<=0)return 1;return r<HERO_C[0]?lerp(1,.035,ease(sm(.07,.18,r))):lerp(.035,.3,sm(HERO_C[0],HERO_C[0]+.04,r))}   // après l'impact : la pluie reprend un peu de vitesse mais reste lente (.3, avant 1,6) : les gouttes restent des larmes jusqu'à la flaque (24/11/2026, demande d'Adri)
/* lumière rasante de l'arrêt sur un cairn (rig et heroShot) */
function rakeFor(blk){const fx=Math.sin(blk.faceYaw),fz=Math.cos(blk.faceYaw);   // de la gauche de la stèle, basse (≈ 14°), un peu vers l'avant
  rake.position.set(blk.pos.x-fz*60+fx*16,blk.base+16,blk.pos.z+fx*60+fz*16);rake.target.position.copy(blk.pos);rake.intensity=theme==='light'?1.2:.85;rake.color.setHex(0xfff0dc)}
/* cadrage final (celui de l'étape 4, à l'échelle HERO_MS), en coordonnées de G */
function heroFinal(){const pc=cam.aspect<.9?PUD.camN:PUD.cam,M=HERO_MS;return {p:new THREE.Vector3(pc[0][0]*M,pc[0][1]*M,pc[0][2]*M),t:new THREE.Vector3(0,PUD.ty*M,0),fov:pc[1]}}
/* Image floue de la stèle, vue du cadrage final : rendu du seul calque 5 (stèle, rochers, lumières) dans une petite cible, flou gaussien
   approché (3 flous boîte séparables), puis posé sur un plan à la profondeur de la stèle, dans G (carte) et dans la scène de la flaque
   (SHOE.backdrop, même plan divisé par HERO_MS : la caméra de l'étape 4 est celle de G divisée par HERO_MS, donc l'image coïncide).
   Recalculée seulement si le thème ou le format de l'écran change. */
function blurBox(a,W,H,r){const t=new Float32Array(a.length);
  for(let pass=0;pass<3;pass++){
    for(let y=0;y<H;y++)for(let c=0;c<4;c++){let s=0;const o=y*W;for(let x=-r;x<=r;x++)s+=a[(o+clamp(x,0,W-1))*4+c];for(let x=0;x<W;x++){t[(o+x)*4+c]=s/(2*r+1);s+=a[(o+Math.min(x+r+1,W-1))*4+c]-a[(o+Math.max(x-r,0))*4+c]}}
    for(let x=0;x<W;x++)for(let c=0;c<4;c++){let s=0;for(let y=-r;y<=r;y++)s+=t[(clamp(y,0,H-1)*W+x)*4+c];for(let y=0;y<H;y++){a[(y*W+x)*4+c]=s/(2*r+1);s+=t[(Math.min(y+r+1,H-1)*W+x)*4+c]-t[(Math.max(y-r,0)*W+x)*4+c]}}}}
function heroShot(){
  const H=HERO,end=H.end,key=theme+'|'+Math.round(cam.aspect*50)+'|'+(cam.aspect<.9?'n':'w');if(H.shot&&H.shot.key===key)return H.shot;
  const F=heroFinal(),G=H.G;G.updateMatrixWorld(true);
  const sc=new THREE.PerspectiveCamera(F.fov,cam.aspect,.5,4000);sc.position.copy(G.localToWorld(F.p.clone()));sc.lookAt(G.localToWorld(F.t.clone()));sc.layers.set(5);   // la vraie caméra finale (la goutte tombe assez loin pour que la stèle soit dans son champ, à sa vraie taille) ; calque 5 : la stèle seule
  sc.updateMatrixWorld(true);
  const W=Math.round(clamp(cv.clientWidth/3,240,480)),Hh=Math.max(2,Math.round(W/cam.aspect));
  const rt=new THREE.WebGLRenderTarget(W,Hh),buf=new Uint8Array(W*Hh*4);
  const saved=end.mats.map(m=>[m.opacity,m.depthWrite,m.depthTest]),rs=[rake.position.clone(),rake.target.position.clone(),rake.intensity,rake.color.getHex()];
  end.mats.forEach(m=>{m.opacity=1;m.depthWrite=true;m.depthTest=true});rakeFor(end);rake.target.updateMatrixWorld();
  try{renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(scene,sc);renderer.readRenderTargetPixels(rt,0,0,W,Hh,buf)}finally{renderer.setRenderTarget(null);rt.dispose()}
  end.mats.forEach((m,i)=>{[m.opacity,m.depthWrite,m.depthTest]=saved[i]});rake.position.copy(rs[0]);rake.target.position.copy(rs[1]);rake.intensity=rs[2];rake.color.setHex(rs[3]);
  const f=new Float32Array(W*Hh*4);for(let y=0;y<Hh;y++)for(let x=0;x<W*4;x++)f[y*W*4+x]=buf[(Hh-1-y)*W*4+x];   // lignes à l'endroit (la lecture GPU part du bas)
  blurBox(f,W,Hh,Math.max(2,Math.round(W*.007)));
  {const dk=theme==='light'?.82:.68;for(let i=0;i<f.length;i+=4){f[i]*=dk;f[i+1]*=dk;f[i+2]*=dk}}   // en retrait : plus sombre (silhouette en contre-jour, surtout la nuit)
  const c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d'),im=x.createImageData(W,Hh);
  for(let i=0;i<W*Hh;i++){const a=f[i*4+3];if(a<.5)continue;for(let k=0;k<3;k++)im.data[i*4+k]=Math.min(255,f[i*4+k]*255/a);im.data[i*4+3]=Math.min(255,a*.9)}   // couleurs prémultipliées (fond transparent) → couleurs droites ; un peu de transparence (brume)
  x.putImageData(im,0,0);
  // plan à la profondeur de la stèle, plein cadre de la caméra finale
  const fc=G.localToWorld(F.p.clone()),dir=new THREE.Vector3();sc.getWorldDirection(dir);const d=28,hgt=2*d*Math.tan(F.fov*Math.PI/360),wid=hgt*cam.aspect;   // plan plein cadre à 28 unités de la caméra finale : derrière la flaque et la paire
  const pw=fc.clone().addScaledVector(dir,d),pl=G.worldToLocal(pw.clone()),ql=G.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(sc.quaternion);
  const m=H.blur.material;if(m.map)m.map.dispose();m.map=new THREE.CanvasTexture(c);m.needsUpdate=true;H.blur.position.copy(pl);H.blur.quaternion.copy(ql);H.blur.scale.set(wid,hgt,1);
  const M=HERO_MS;H.shot={key,c,s:{p:[pl.x/M,pl.y/M,pl.z/M],q:[ql.x,ql.y,ql.z,ql.w],w:wid/M,h:hgt/M,o:HERO_BO}};return H.shot}
/* pour l'étape 4 : l'image floue de la stèle et son plan (null tant que la carte et ses cairns ne sont pas construits) */
/* Lien avec l'étape 4 (27/11/2026, « fais coïncider la goutte de l'étape 3 et 4 ») : pose de la caméra de la carte dans le repère de la goutte (groupe G),
   ramenée à l'échelle de la flaque (÷ HERO_MS), focale, position / échelle / rotation de la goutte et sa matière. L'étape 4 s'en sert pour poser sa caméra
   exactement là et dessiner la même goutte avec le même shader : au fondu enchaîné, les deux images de la goutte se superposent. Lu après le rendu de la carte. */
const hlQ=new THREE.Quaternion();
function heroLink(){if(!HERO||!HERO.G.visible||!HERO.drop.visible)return null;const G=HERO.G,M=HERO_MS,d=HERO.drop;G.updateMatrixWorld(true);
  const lp=G.worldToLocal(cam.position.clone()).divideScalar(M);G.getWorldQuaternion(hlQ);const lq=hlQ.clone().invert().multiply(cam.quaternion);
  return {p:lp.toArray(),q:lq.toArray(),fov:cam.fov,d:[d.position.x/M,d.position.y/M,d.position.z/M],s:[d.scale.x/M,d.scale.y/M,d.scale.z/M],ry:d.rotation.y,mat:HERO.dMat,
    n:HERO.ndl.visible&&HERO.nlp?{p:[(HERO.nlp[0]-d.position.x)/M,(HERO.nlp[1]-d.position.y)/M,(HERO.nlp[2]-d.position.z)/M],q:HERO.nq.toArray(),len:HERO.nlen/M}:null}}
function steleShot(){if(!inited||!rake)return null;const end=blocks.find(x=>x.t>=1);if(!end)return null;if(!HERO)heroInit(end);try{return heroShot()}catch(e){return null}}
/* place la goutte, l'impact, l'eau ; modifie le cadrage de la caméra (camP, camT) ; renvoie le poids de la séquence (0 hors séquence) */
function heroStep(r,end,camP,camT){
  if(!HERO)heroInit(end);
  const H=HERO,L=theme==='light',G=H.G;
  if(r<=HERO_A[0]){heroHide();return 0}
  G.visible=true;G.updateMatrixWorld(true);heroTrace(1-sm(HERO_A[0],HERO_A[0]+.07,r));
  if(r>=HERO_B[0]-.02)heroShot();   // avant la mise au point (calculée une fois, puis gardée)
  // la goutte : une goutte de pluie, loin devant la stèle ; elle n'apparaît qu'à l'arrivée de la caméra (ralenti : presque immobile), puis tombe en t² en s'étirant un peu
  // ralenti vivant (19/11/2026, revue d'Adri) : dès que la caméra est sur la goutte, elle descend d'elle-même, lentement (HERO_FALL_S pour 90 % de la chute),
  // même sans défiler ; le défilement peut aller plus vite (on garde le plus avancé des deux), remonter la ramène (le temps ne dépasse jamais le défilement en arrière)
  const now=tNow,dtt=Math.min(.1,Math.max(0,now-(H.lt==null?now:H.lt))),fs=clamp((r-HERO_B[0])/(HERO_B[1]-HERO_B[0]));H.lt=now;
  if(r<HERO_A[1]-.02)H.tf=0;else{H.tf=Math.min(.9,(H.tf||0)+dtt/HERO_FALL_S);if(H.lr!=null&&r<H.lr-1e-5)H.tf=Math.min(H.tf,fs)}H.lr=r;
  const R=HERO_R,fb=Math.max(fs,H.tf),y=lerp(H.top,HERO_YM,.3*fb+.7*fb*fb);   // la goutte s'arrête en l'air (HERO_YM) : elle tombe dans la flaque de l'étape 4 (27/11/2026)   // départ visible tout de suite (part linéaire), puis accélération
  {const du=H.dMat.uniforms;du.uVis.value=sm(HERO_A[1]-.025,HERO_A[1],r);du.uS.value=.25+.35*fb;du.uBk.value=(L?0:.9)*(1-sm(HERO_B[1]-.1,HERO_B[1],r));du.uBc.value.setHex(L?0xFFFFFF:0xDCEBF5);du.uNdN.value.setHex(L?NDL_C.lN:NDL_C.dN);du.uNdS.value.setHex(L?NDL_C.lS:NDL_C.dS);du.uNdK.value=0;du.uNdA.value=.35+(reduce?0:.07*Math.sin(now*.8));
   H.drop.visible=du.uVis.value>.001;
   /* contact (audit v2, lot 2, 26/11/2026) : la goutte s'écrase dans l'eau au lieu de disparaître — elle s'aplatit et s'élargit (q), s'arrondit (plus de col), s'enfonce
      jusqu'au ras du sol et se fond dans l'eau ; au même instant l'onde part (uRp) et une seule perle rebondit (heroBead) */
   const q=0;   // plus d'écrasement sur la carte (27/11/2026) : le contact a lieu dans la flaque de l'étape 4
   H.drop.position.set(0,lerp(y,.02+HERO_R*.3,q),0);du.uS.value*=1-q;du.uVis.value*=1-sm(.45,1,q);
   {const w=(.055+.12*Math.sin(Math.PI*clamp((r-NDL_CAP[1]+.015)/.04))*(reduce?0:1))*Math.sin(now*5.2)*(1-sm(.85,1,fb))*(1-q);H.drop.scale.set(1+w+.95*q,1-w-.72*q,1+w+.95*q);H.drop.rotation.y=now*.6}}   // la surface oscille (une vraie goutte qui tombe vibre) et le reflet tourne : jamais figée
  heroNeedle(H,r,L,now);
  // impact
  const uc=clamp((r-HERO_C[0])/(HERO_C[1]-HERO_C[0])),ud=ease(sm(HERO_D[0],HERO_D[1],r)),inC=r>=HERO_C[0];
  const ax=HERO_MS*PUD.rx,az=HERO_MS*PUD.rz,st=clamp((r-HERO_C[0])/(.80-HERO_C[0]));   // st : temps de l'éclaboussure (impact → .80)
  heroSplash(H.splash,-1);
  heroBead(H.splash,-1);   // éclaboussure 3D retirée le 26/11/2026 (« pas naturelle », Adri) : la goutte tombe dans l'eau et ne laisse que les ondes ; HERO_SPLASH = true la rétablit
  {const gu=H.gMat.uniforms;gu.uRp.value=0;gu.uRa.value=0}   // ni onde ni flaque sur la carte (27/11/2026) : le sable seul
  {const gu=H.gMat.uniforms,w0=.9*ease(sm(HERO_C[0]+.01,HERO_C[1],r));gu.uK.value=sm(HERO_B[0],HERO_B[1]-.1,r);gu.uWet.value=0;
   gu.uWa.value.set(0,0);
   gu.uSpk.value=(L?.12:.22)*sm(.4,1,ud);gu.uSand.value.setHex(L?0xDCD3C4:0x13171E);gu.uDamp.value.setHex(L?0xA8A094:0x0C0F14);gu.uWater.value.setHex(L?0xA4B9C2:0x1B1E28);gu.uSky.value.setHex(L?0xD2DEE3:0x1E2130)}   /* nuit : reflet de ciel et point de lumière atténués (25/11/2026) : l'eau de la carte est sombre comme la flaque de l'étape 4 au raccord */   // teintes mesurées sur l'image de l'étape 4 (sable, rive mouillée, eau) : le passage 3 → 4 ne change plus de couleur   // nuit : eau sombre et sable bleu nuit, comme la flaque de l'étape 4
  // mise au point sur la flaque : la stèle nette s'efface sous son image floue (heroD agit sur les matières du cairn, dans update)
  heroD=ud;{const b=H.blur;b.visible=!!b.material.map&&ud>0;b.material.opacity=ud*HERO_BO}
  // caméra : elle recule depuis la stèle jusqu'à la goutte en gardant la stèle dans l'axe (elle rapetisse au loin) et zoome (a), suit la chute en descendant (b),
  // freine au ras du sol (maximum doux) pour l'impact (c), puis recule jusqu'au cadrage de l'étape 4, où la même stèle est au fond (d, e)
  const ua=ease(sm(HERO_A[0],HERO_A[1],r)),ut=ease(sm(lerp(HERO_A[0],HERO_A[1],.6),HERO_A[1],r)),F=heroFinal(),ff=inC?1:fb;   // le regard reste sur la stèle pendant le recul (elle rapetisse au loin), puis descend sur la goutte
  const fol=new THREE.Vector3(lerp(.5,1.1,ff),smax(y+lerp(.15,.3,ff),.45,.3),lerp(2.6,2.9,ff)),tgt=new THREE.Vector3(0,inC?.14:Math.max(y,.14),0);
  if(ud>0){fol.lerp(F.p,ud);tgt.lerp(F.t,ud)}
  G.localToWorld(fol);G.localToWorld(tgt);
  camP.lerp(fol,ua);{const arc=Math.sin(Math.PI*ua);camP.x+=H.rx*arc*14;camP.z+=H.rz*arc*14;camP.y+=arc*5}   // recul en arc, par le côté : la caméra ne traverse jamais l'endroit où la goutte va apparaître
  if(ua<1){const gh=terrainAt(camP.x,camP.z)+3*(1-ua);if(camP.y<gh)camP.y=gh}   // pendant le recul, jamais sous le relief
  {const pw=reduce?0:ua*(1-ud);H.mx=(H.mx||0)+(mx-(H.mx||0))*Math.min(1,dtt*3);H.my=(H.my||0)+(my-(H.my||0))*Math.min(1,dtt*3);   // micro-parallaxe à la souris : la caméra pivote autour de la goutte (elle reste fixe, l'arrière-plan et les autres gouttes glissent)
   if(pw>0){camP.x+=H.rx*H.mx*.14*pw;camP.z+=H.rz*H.mx*.14*pw;camP.y-=H.my*.08*pw}}
  camT.lerp(tgt,ut);
  /* caméra de poursuite (01/12/2026) : pendant le vol, derrière l'aiguille et un peu au-dessus, regard vers l'avant dans le cap de la trace, comme entre deux cairns ;
     elle se rapproche en avançant (16 → 3 unités derrière) et rejoint le cadrage final derrière la goutte au moment de la capture */
  if(H.ndl.visible&&H.nh){const cw=sm(NDL_FLY[0],NDL_FLY[0]+.05,r)*(1-sm(NDL_CAP[0]-.03,NDL_CAP[1],r));
   if(cw>0){const u=H.nu||0,back=lerp(16,3,u),hg=lerp(5,.45,u);v3.copy(H.ndl.position).addScaledVector(H.nh,-back);v3.y+=hg;{const gh=terrainAt(v3.x,v3.z)+3*(1-u);if(v3.y<gh)v3.y=gh}
    camP.lerp(v3,cw);v3.copy(H.ndl.position).addScaledVector(H.nh,10);nb.ta.copy(H.drop.position);H.G.localToWorld(nb.ta);v3.lerp(nb.ta,sm(.45,.95,u));camT.lerp(v3,cw)}}   // regard : devant l'aiguille, puis sur la goutte en fin de vol
  {const zf=baseFov()*HERO_Z;heroFov=ud>0?lerp(zf,F.fov,ud):lerp(baseFov(),zf,ut)}   /* 01/12/2026 : zoom seulement quand le regard passe sur la goutte (ut) ; pendant le recul la caméra regarde l'aiguille près de la stèle, le zoom la grossissait en gros plan */   // le recul s'accompagne d'un zoom : la goutte grossit pendant que la stèle s'éloigne
  // contre-jour bleu-gris : la lumière rasante passe derrière la goutte (côté stèle) pendant la chute, puis revient
  {const w=ua*(1-ud)*(L?.45:.85);if(w>0){v3.set(-4,16,-30);G.localToWorld(v3);rake.position.lerp(v3,w);rake.target.position.lerp(v3.set(H.gx,H.gy+H.top*.5,H.gz),w);rake.intensity=lerp(rake.intensity,L?1.5:1.35,w);rake.color.setHex(0xfff0dc).lerp(new THREE.Color(L?0xD6E4EE:0xA9C4DA),w)}}
  return ua}
/* Une seule forme de goutte (19/11/2026, revue d'Adri : « toutes les gouttes ne se ressemblent pas ») : la larme de la goutte héroïne (même déformation
   que son vertex shader, uS = .35), précalculée ; les gouttes ralenties autour d'elle et celles du volume de pluie l'utilisent toutes, avec la même eau
   en réfraction. Seule la taille change (distance, petite variation par goutte). À pleine vitesse, toutes redeviennent des traits. */
function tearGeo(r,sS){const g=new THREE.SphereGeometry(r,18,14),p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).divideScalar(r);const t=Math.max(v.y,0),pin=1-sS*.82*Math.pow(t,1.35);v.x*=pin;v.z*=pin;v.y+=sS*2.3*t*t*t+sS*.35*t;if(v.y<0)v.y*=1-sS*.08;v.multiplyScalar(r);p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return g}
/* larme décorative, la même qu'à l'étape 4 (dropInit) : demi-sphère puis pointe effilée, à l'échelle des gouttes de la carte */
function decoTearGeo(){const tp=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;tp.push(new THREE.Vector2(Math.max(.001,Math.cos(a)),Math.sin(a)))}
  for(let i=1;i<=8;i++){const t=i/8;tp.push(new THREE.Vector2(Math.max(.001,(1-t)*(1-t)*.98),t*2.2))}const g=new THREE.LatheGeometry(tp,14);g.scale(.1,.1,.1);return g}
function rainInit(){
  const DN=RAIN.n,g=tearGeo(.1,.35);   // la larme commune ; à pleine vitesse l'instance est étirée en trait
  const W=RAIN.water,m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:W,   // même eau que la goutte héroïne : Fresnel, reflet, liseré sombre de jour
    vertexShader:'varying vec3 vN;varying vec3 vV;void main(){mat4 mm=modelMatrix*instanceMatrix;vec4 mv=viewMatrix*mm*vec4(position,1.);vN=normalize(mat3(viewMatrix)*mat3(mm)*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 uTint,uSky,uRim;uniform float uRimK,uA,uK;varying vec3 vN;varying vec3 vV;'+REFR_GLSL+'void main(){vec3 n=normalize(vN);float f=pow(1.-abs(dot(n,normalize(vV))),2.2);vec3 h=normalize(normalize(vV)+vec3(-.45,.7,.35));float sp=pow(max(dot(n,h),0.),70.);vec3 c0=mix(mix(uTint,uSky,f),uRim,f*uRimK);vec3 cr=mix(refr(n,f,1.)*mix(vec3(1.),uTint,.15),uSky,f*.5);cr=mix(cr,uRim,f*f*uRimK*.7);vec3 c=mix(c0,cr,uRefK)+sp;gl_FragColor=vec4(c,uK*mix(uA*clamp(.28+.67*f+sp,0.,1.),1.,uRefK));}'});   // exactement la matière de la goutte héroïne (mêmes Fresnel, reflet, réfraction)
  RAIN.geo=g;RAIN.mat=m;RAIN.dgeo=decoTearGeo();RAIN.dmat=new THREE.MeshPhongMaterial({color:0xCFEFFF,specular:0xffffff,shininess:120,transparent:true,opacity:.6,depthWrite:false});
  const im=new THREE.InstancedMesh(RAIN.dgeo,RAIN.dmat,DN);im.frustumCulled=false;im.renderOrder=12;im.count=0;scene.add(im);   /* gouttes décoratives : la larme de l'étape 4 (25/11/2026, demande d'Adri) ; la goutte héroïne et ses éclaboussures gardent l'eau réfractive (RAIN.geo, RAIN.mat) */
  RAIN.drops={im,p:Array.from({length:DN},()=>({on:false,x:0,y:0,z:0,v:0,hy:0,hn:new THREE.Vector3(0,1,0)})),o:new THREE.Object3D(),ray:new THREE.Raycaster(),dn:new THREE.Vector3(0,-1,0),o3:new THREE.Vector3()};
  RL.mid=rlMake(DN,12,false);rvInit();   // gouttes qui touchent la stèle + volume de pluie autour de la caméra (loin et près)
  impInit();   /* 02/12/2026 : impacts réalistes (IMP) à la place des anneaux épais et des couronnes en planche d'images (RAIN.splash, RL.crowns, restés vides) */
  RAIN.on=true}
function rainSpawn(d,bk,hk=0){
  const D=RAIN.drops;
  if(HERO&&RAIN.vol){const H=HERO,bz=1.5+Math.random()*12,bx=(Math.random()-.5)*(2.4+.8*bz)-.2*bz;   // -.2 × bz : entre l'axe de la goutte et l'axe de visée de la caméra finale (décalée de ≈ 1,1 à droite, 2,6 devant) ; la caméra passe de l'un à l'autre pendant la capture   // ralenti : l'air derrière la goutte (dans le champ de la caméra qui la suit), sur toute la hauteur de sa chute
    d.x=H.gx+H.rx*bx-H.fx*bz;d.z=H.gz+H.rz*bx-H.fz*bz;{const yc=H.gy+H.drop.position.y,hh=.34*(2.6+bz)+.4;d.y=Math.max(H.gy+.4,yc+(Math.random()*2-.75)*hh)}   /* 01/12/2026 : hauteur centrée sur la goutte et proportionnelle à la profondeur (tout le champ de la caméra qui la suit, du haut au bas de l'écran) ; avant, une tranche fixe du sol à son point de départ ne remplissait que le bas de l'écran */d.v=62+Math.random()*16;d.on=true;d.sm=true;d.hy=H.gy+.04;d.hn.set(0,1,0);return}
  if(HERO&&Math.random()<hk){const a=Math.random()*6.283,rr=1.2+Math.sqrt(Math.random())*6.5;   // autour de la goutte héroïne, puis de la flaque : la pluie tombe dans l'eau
    d.x=HERO.gx+Math.cos(a)*rr;d.z=HERO.gz+Math.sin(a)*rr;d.y=HERO.gy+4+Math.random()*16;d.v=62+Math.random()*16;d.on=true;d.sm=true;d.hy=HERO.gy+.04;d.hn.set(0,1,0);return}
  d.sm=false;const a=Math.random()*6.283,rr=Math.sqrt(Math.random())*(Math.random()<.45?11:18);   // près de la moitié au-dessus de la pierre (elle fait ≈ 10 de demi-largeur) : la pluie se voit sur la stèle   // disque de 18 unités autour du cairn (la stèle fait ≈ 10 de demi-largeur)
  d.x=bk.pos.x+Math.cos(a)*rr;d.z=bk.pos.z+Math.sin(a)*rr;d.y=bk.base+26+Math.random()*34;d.v=62+Math.random()*16;d.on=true;
  D.o3.set(d.x,bk.base+80,d.z);D.ray.set(D.o3,D.dn);
  const hit=D.ray.intersectObjects([bk.mesh,...bk.cairn.children],false)[0];
  d.rk=1;
  if(hit){d.hy=hit.point.y;d.hn.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);d.k=1;d.rk=impFit(hit.object,hit.point,d.hn,D.ray)}else{d.hy=terrainAt(d.x,d.z)+.3;d.hn.set(0,1,0);d.k=0}}   // d.k : surface touchée (1 pierre, 0 sol ; les gouttes d.sm tombent dans l'eau : 2) ; d.rk : part du rayon de l'onde qui reste sur la pierre
/* l'onde et la lame ne débordent pas de la pierre (02/12/2026) : quatre sondes dans le plan de la face, à ,7 puis ,35 puis ,18 unité du point d'impact ;
   chaque sonde relance un rayon vers la face (depuis ,4 au-dessus) ; le plus grand rayon dont les quatre sondes retombent sur la même face (à ,12 près) est gardé ;
   aucune sonde valable (arête, coin) : onde minuscule (,12). Les gouttelettes, elles, peuvent sauter du bord. */
const FIT_T1=OK?new THREE.Vector3():null,FIT_T2=OK?new THREE.Vector3():null,FIT_O=OK?new THREE.Vector3():null,FIT_N=OK?new THREE.Vector3():null;
function impFit(obj,p,n,ray){
  if(Math.abs(n.y)<.9)FIT_T1.set(0,1,0);else FIT_T1.set(1,0,0);FIT_T1.cross(n).normalize();FIT_T2.crossVectors(n,FIT_T1);FIT_N.copy(n).negate();
  for(const f of [1,.5,.25]){let ok=true;
    for(let j=0;j<4&&ok;j++){const t=j<2?FIT_T1:FIT_T2,sg=j%2?-1:1;FIT_O.copy(p).addScaledVector(t,.7*f*sg).addScaledVector(n,.4);ray.set(FIT_O,FIT_N);
      const h=ray.intersectObject(obj,false)[0];if(!h||Math.abs(h.distance-.4)>.12)ok=false}
    if(ok)return f}
  return .12}
function rainSplash(x,y,z,n,small,kind,rk=1){impSplash(x,y,z,n,small?.45:1,kind==null?(small?2:0):kind,heroW>.02?.3:1,rk)}   // pendant la goutte héroïne, les impacts ordinaires restent discrets (× .3)
/* ---------- Impacts de pluie réalistes (02/12/2026, dernier cairn) ----------
   Ce que fait une vraie goutte sur une pierre couverte d'un film d'eau, en trois temps qui se recouvrent :
   1. lame : une collerette d'eau très fine, évasée, qui monte et retombe en ≈ 0,1 s (bord lumineux, corps presque transparent ; Fresnel) ;
      seulement sur une face à peu près horizontale (dessus de la stèle, pierres, eau), jamais sur le sol meuble ;
   2. gouttelettes secondaires : éjectées presque à l'horizontale (pierre 10–35°, eau 35–65°), balistiques (gravité), étirées dans le sens de la vitesse
      par le flou de bougé (déplacement par image / rayon), donc rondes au ralenti de la goutte héroïne (elles suivent le temps de la pluie, tdt) ;
      elles disparaissent en retraversant le plan de la surface ; même eau réfractive que les gouttes (RAIN.mat) ;
   3. onde capillaire dans le film : crête claire, creux sombre juste derrière (lecture de réfraction), deuxième onde plus faible, amortie (shader IMP_RF).
   Échelle : une goutte fait ≈ 0,1 unité ; onde ≤ 0,5 (pierre), lame ≤ 0,26, gouttelettes à 0,3–0,9 de l'impact. Les anciens anneaux montaient à 2,4.
   Réserves de taille fixe selon la qualité (QC.tier) : un impact sans place libre est simplement ignoré. Rien sous mouvement réduit (rainStep s'arrête avant). */
const IMP={rip:[],sh:[],dp:null,dn:0,im:null,o:null,up:null,t1:null,t2:null,v:null};
const IMP_RV='varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const IMP_RF='uniform float uT,uA,uW;uniform vec3 uC,uD;varying vec2 vU;void main(){float r=length(vU);if(r>1.)discard;float R=.12+.85*sqrt(uT),w=uW*(.6+.8*uT);'+
  'float cr=exp(-pow((r-R)/w,2.)),tr=exp(-pow((r-R+1.7*w)/w,2.)),R2=R*.58,c2=exp(-pow((r-R2)/(w*.75),2.))*.5*smoothstep(.2,.45,uT);'+
  'float fl=exp(-r*r/.012)*(1.-smoothstep(0.,.12,uT))*1.6;'+   // éclat au contact : la goutte s'écrase et renvoie la lumière pendant quelques centièmes de seconde
  'float l=cr+c2+fl,a=l*uA,d=tr*uA*.35;vec3 c=mix(uD,uC,l/(l+d+1e-4));gl_FragColor=vec4(c,clamp(a+d,0.,1.)*(1.-smoothstep(.8,1.,r)));}';
const IMP_SV='varying vec3 vN;varying vec3 vV;varying float vY;void main(){vY=uv.y;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
const IMP_SF='uniform float uA;uniform vec3 uC;varying vec3 vN;varying vec3 vV;varying float vY;void main(){vec3 n=normalize(vN),v=normalize(vV);float f=pow(1.-abs(dot(n,v)),1.6),rim=smoothstep(.72,1.,vY),'+
  'sp=pow(max(abs(dot(n,normalize(v+vec3(-.4,.75,.3)))),0.),40.);gl_FragColor=vec4(uC*(.75+.35*f)+sp*.6,uA*clamp(.06+.55*f+.8*rim+sp,0.,1.)*smoothstep(0.,.12,vY));}';
function impInit(){if(IMP.im)return;
  const NR=[64,48,28][QC.tier]||48,NS=[40,30,18][QC.tier]||30,ND=[420,300,180][QC.tier]||300,pg=new THREE.PlaneGeometry(1,1),sg=new THREE.CylinderGeometry(1,.5,1,28,1,true);sg.translate(0,.5,0);   // lame : cône ouvert, base (rayon ,5) au point d'impact, bord (rayon 1) en haut
  for(let i=0;i<NR;i++){const m=new THREE.Mesh(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide,
    uniforms:{uT:{value:0},uA:{value:0},uW:{value:.06},uC:{value:new THREE.Color()},uD:{value:new THREE.Color()}},vertexShader:IMP_RV,fragmentShader:IMP_RF}));m.visible=false;m.renderOrder=12;m.userData={t:-1,life:.4,a:0};scene.add(m);IMP.rip.push(m)}
  for(let i=0;i<NS;i++){const m=new THREE.Mesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uA:{value:0},uC:{value:new THREE.Color()}},vertexShader:IMP_SV,fragmentShader:IMP_SF}));
    m.visible=false;m.renderOrder=13;m.userData={t:-1,s:1,a:1};scene.add(m);IMP.sh.push(m)}
  IMP.dn=ND;IMP.dp=new Float32Array(ND*14);   // par gouttelette : position (3), vitesse (3), rayon, vie restante, point d'impact (3), normale (3)
  IMP.im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),RAIN.dmat,ND);   // même matière que les gouttes qui tombent (Phong spéculaire) : les gouttelettes accrochent la lumière comme ellesIMP.im.frustumCulled=false;IMP.im.renderOrder=13;IMP.im.count=0;IMP.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(IMP.im);
  IMP.o=new THREE.Object3D();IMP.up=new THREE.Vector3(0,1,0);IMP.t1=new THREE.Vector3();IMP.t2=new THREE.Vector3();IMP.v=new THREE.Vector3()}
/* kind : 1 pierre, 0 sol meuble, 2 eau ; s : taille (1 ou ,45 pour les petites gouttes) ; fade : atténuation globale */
function impSplash(x,y,z,n,s,kind,fade,rk=1){
  if(!IMP.im)impInit();const L=theme==='light';
  {const m=IMP.rip.find(q=>q.userData.t<0);if(m){const u=m.userData,U=m.material.uniforms,R=s*rk*(kind===2?.9:kind===1?.7:.36);   // onde capillaire (rk : ne déborde pas de la pierre)
    u.t=0;u.life=kind===2?.75:kind===1?.45:.32;u.a=(kind===2?.85:kind===1?.75:.35)*fade;U.uW.value=kind===2?.035:.045;
    U.uC.value.setHex(L?0xF7FAFC:0xB9D0DE);U.uD.value.setHex(L?0x2C3A45:0x030508);   // crête : reflet du ciel ; creux : la pierre mouillée vue à travers l'eau, plus sombre
    m.scale.setScalar(R*2);m.position.set(x+n.x*.015,y+n.y*.015,z+n.z*.015);m.lookAt(x+n.x,y+n.y,z+n.z);m.visible=true}}
  if(n.y>.5&&kind!==0){const m=IMP.sh.find(q=>q.userData.t<0);if(m){const u=m.userData;u.t=0;u.s=s*Math.min(1,rk*1.4)*(kind===2?1.15:1)*(.8+.4*Math.random());u.a=fade;   // lame
    m.position.set(x,y,z);m.quaternion.setFromUnitVectors(IMP.up,n);m.rotateY(Math.random()*6.2832);m.scale.setScalar(.001);m.material.uniforms.uC.value.setHex(L?0xEAF2F6:0xC8DEEA);m.visible=true}}
  const cnt=Math.round((kind===1?6+Math.random()*7:kind===2?3+Math.random()*3:2+Math.random()*2)*(s<.6?.55:1)*(fade<1?.5:1));   // gouttelettes secondaires
  const t1=IMP.t1,t2=IMP.t2,P=IMP.dp;if(Math.abs(n.y)<.9)t1.set(0,1,0);else t1.set(1,0,0);t1.cross(n).normalize();t2.crossVectors(n,t1);
  for(let i=0,made=0;i<IMP.dn&&made<cnt;i++){const o=i*14;if(P[o+7]>0)continue;made++;
    const a=Math.random()*6.2832,el=kind===2?.6+Math.random()*.55:.17+Math.random()*.45,sp=s*(kind===2?2.2:3)*(1+1.3*Math.random()),ce=Math.cos(el),se=Math.sin(el),ca=Math.cos(a),sa=Math.sin(a);
    P[o]=x+n.x*.02;P[o+1]=y+n.y*.02;P[o+2]=z+n.z*.02;
    P[o+3]=((t1.x*ca+t2.x*sa)*ce+n.x*se)*sp;P[o+4]=((t1.y*ca+t2.y*sa)*ce+n.y*se)*sp;P[o+5]=((t1.z*ca+t2.z*sa)*ce+n.z*se)*sp;
    P[o+6]=s*(.018+.04*Math.random()*Math.random())*(kind===0?.8:1);P[o+7]=.7;P[o+8]=x;P[o+9]=y;P[o+10]=z;P[o+11]=n.x;P[o+12]=n.y;P[o+13]=n.z}}
function impStep(tdt){
  if(!IMP.im)return;
  if(!IMP.im.parent)scene.add(IMP.im);   // 02/12/2026 : constaté détaché de la scène en cours de séquence (cause non identifiée) : on le raccroche
  IMP.rip.forEach(m=>{const u=m.userData;if(u.t<0)return;u.t+=tdt/u.life;if(u.t>=1){u.t=-1;m.visible=false;return}const U=m.material.uniforms;U.uT.value=u.t;U.uA.value=u.a*Math.pow(1-u.t,1.6)});
  IMP.sh.forEach(m=>{const u=m.userData;if(u.t<0)return;u.t+=tdt/.12;if(u.t>=1){u.t=-1;m.visible=false;return}
    const k=u.t,r=u.s*(.07+.24*Math.sqrt(k)),h=u.s*.2*Math.sin(Math.PI*Math.min(1,k/.75));m.scale.set(r,Math.max(.001,h),r);m.material.uniforms.uA.value=.85*u.a*Math.pow(1-k,1.2)});
  const P=IMP.dp,o3=IMP.o,v=IMP.v;let k=0;
  for(let i=0;i<IMP.dn;i++){const o=i*14;if(P[o+7]<=0)continue;
    P[o+4]-=26*tdt;P[o]+=P[o+3]*tdt;P[o+1]+=P[o+4]*tdt;P[o+2]+=P[o+5]*tdt;P[o+7]-=tdt;
    const h=(P[o]-P[o+8])*P[o+11]+(P[o+1]-P[o+9])*P[o+12]+(P[o+2]-P[o+10])*P[o+13],r=P[o+6];
    if(P[o+7]<=0||h<-r){P[o+7]=0;continue}   // retombée sur la surface (ou fin de vie) : la gouttelette rejoint le film d'eau
    v.set(P[o+3],P[o+4],P[o+5]);const sp=v.length();if(sp>1e-4)v.multiplyScalar(1/sp);else v.set(0,1,0);
    o3.position.set(P[o],P[o+1],P[o+2]);o3.quaternion.setFromUnitVectors(IMP.up,v);o3.scale.set(r,r*(1+Math.min(3,sp*tdt/(2*r))),r);o3.updateMatrix();IMP.im.setMatrixAt(k++,o3.matrix)}   // étirée par le flou de bougé : traînée = déplacement pendant l'image
  IMP.im.count=k;IMP.im.instanceMatrix.needsUpdate=true}
function impHide(){if(!IMP.im)return;IMP.rip.forEach(m=>{m.userData.t=-1;m.visible=false});IMP.sh.forEach(m=>{m.userData.t=-1;m.visible=false});IMP.dp.fill(0);IMP.im.count=0}
function rainStep(r,dt,bk,dz=0,hv=0){   // hv : averse du dernier cairn, dès que la caméra s'y pose (0 → 1 avec stopW)
  const L=theme==='light',col=L?0x27465C:0xCFE8F2;   // jour : gouttes et anneaux à l'encre de la carte ; nuit : eau claire
  // la pierre se mouille : plus sombre et plus brillante (sans gouttes en mouvement réduit)
  {const w=Math.max(sm(0,.14,r),.8*Math.pow(dz,1.5),.8*hv);if(Math.abs(w-RAIN.wet)>.002){RAIN.wet=w;const[top,side,rock]=bk.mats;   // mouillée dès les premières gouttes (avant : à mi-séquence, on ne la voyait pas foncer)
    top.roughness=side.roughness=rock.roughness=lerp(.95,.38,w);top.color.setScalar(lerp(1,.66,w));side.color.setHex(0x9A9387).multiplyScalar(lerp(1,.68,w));rock.color.setHex(0x9A9387).multiplyScalar(lerp(1,.68,w))}}
  if(reduce)return;
  if(!RAIN.on){if(r<=0&&dz<=0&&hv<=0)return;rainInit()}
  const D=RAIN.drops,rate=r>0?lerp(120,150,sm(0,.3,r))*(1+1.5*sm(HERO_C[0],HERO_C[0]+.04,r))*(1-sm(RAIN_OUT[0],RAIN_OUT[1],r)):Math.max(dz>0?lerp(10,240,Math.pow(dz,1.6)):0,hv*120);   // dernier cairn : averse (≈ 17 × la bruine des cairns précédents), sans creux au début de la séquence   // dz : bruine (14 gouttes / s au plus) avant le dernier cairn   // bruine à l'arrêt, averse pendant le zoom
  const W3=RAIN.water;{const W=W3;W.uTint.value.setHex(L?0xA9D0E0:0x8FC8DE);W.uSky.value.setHex(L?0xFFFFFF:0xDDEBF2);W.uRimK.value=L?1:0;W.uA.value=L?.92:.8}
  const ts=heroTS(r),hk=HERO&&r>HERO_A[0]?(r>=HERO_C[0]?.92:.4):0,tdt=dt*ts;   // ts : ralenti (goutte héroïne) ; hk : part des gouttes autour d'elle
  if(hk>0&&!RAIN.filled){RAIN.filled=true;RAIN.vol=true;let n=0;for(const d of D.p){if(!d.on&&n<190){rainSpawn(d,bk,1);n++}}RAIN.vol=false}   // au début du ralenti, l'air autour de la goutte est déjà plein de pluie (la caméra est encore loin : rien n'apparaît sous ses yeux)
  else if(hk===0)RAIN.filled=false;
  RAIN.acc+=rate*tdt;
  if(HERO&&hk>0&&r<HERO_C[0]){RAIN.vacc=(RAIN.vacc||0)+dt*18;for(const d of D.p){if(RAIN.vacc<1)break;if(!d.on){RAIN.vol=true;rainSpawn(d,bk,1);RAIN.vol=false;RAIN.vacc-=1}}RAIN.vacc=Math.min(RAIN.vacc,3)}else RAIN.vacc=0;   // ralenti : apport continu (en temps réel, ≈ 30 / s) de gouttes autour de la goutte héroïne, sinon l'air se vidait en quelques secondes pendant qu'elle descend
  const kS=0,M=RL.mid;W3.uK.value=1-kS;if(RAIN.dmat){RAIN.dmat.color.setHex(L?0x2A6F8C:0xCFEFFF);RAIN.dmat.emissive.setHex(L?0x163F50:0x3A4850);RAIN.dmat.opacity=(L?.8:.6)*(r>0?1-sm(RAIN_OUT[0],RAIN_OUT[1],r):1)}let k=0,km=0;   // kS : pleine vitesse → traits nets ; ralenti → gouttes 3D rondes   /* toujours des larmes 3D, même à pleine vitesse (une seule pluie sur tous les écrans) */
  const hNear=HERO&&HERO.G.visible?1-sm(9,18,Math.hypot(cam.position.x-HERO.gx,cam.position.y-HERO.gy-HERO.top*.5,cam.position.z-HERO.gz)):1;   /* 01/12/2026 : les gouttes ralenties autour de la goutte n'apparaissent qu'à l'approche de la caméra (vues de loin, elles formaient un nuage dense au milieu du ciel) */
  for(const d of D.p){
    if(!d.on&&RAIN.acc>=1){RAIN.acc-=1;rainSpawn(d,bk,r>=HERO_C[0]?hk:0)}   // 01/12/2026 : plus de disque de pluie autour de la goutte pendant le vol (il faisait une colonne dense au milieu de l'écran) ; la pluie de fond (rvStep) reste homogène
    if(!d.on)continue;
    d.y-=d.v*tdt;
    if(d.y<=d.hy){d.on=false;rainSplash(d.x,d.hy,d.z,d.hn,d.sm,d.sm?2:d.k,d.sm?1:d.rk);continue}
    if(heroW>.05&&cam.position.distanceToSquared(v3.set(d.x,d.y,d.z))<100)continue;   // pendant la goutte héroïne : pas de goutte ordinaire à moins de 3 unités de la caméra (elle deviendrait un grand éclat)
    if(kS>.01){const dd=cam.position.distanceTo(v3.set(d.x,d.y,d.z));rlPut(M,km++,d.x,d.y,d.z,Math.max(.001,d.v*ts*.032*clamp(dd/24,.5,3)),1.3,(L?.42:.5)*.8*kS)}   // même trait que le volume de pluie (pluie homogène, 24/11/2026)
    if(kS>.99)continue;if(d.sm&&hNear<.02)continue;D.o.position.set(d.x,d.y,d.z);{const q=Math.min(ts,1),hs=d.sm?hNear:1;D.o.scale.set(lerp(1,.75,q)*hs,lerp(1,2.2,q)*hs,lerp(1,.75,q)*hs)}D.o.updateMatrix();D.im.setMatrixAt(k++,D.o.matrix)}   // au ralenti, plus de traînée : la goutte redevient ronde
  RAIN.acc=Math.min(RAIN.acc,4);D.im.count=k;D.im.instanceMatrix.needsUpdate=true;rlEnd(M,km);
  {const rs=renderer.getSize(new THREE.Vector2());[RV.far,RL.mid,RV.near].forEach(q=>q.m.uniforms.uRes.value.copy(rs));
   RV.far.m.uniforms.uC.value.setHex(L?0x55707F:0xB8D0DC);M.m.uniforms.uC.value.setHex(L?0x27465C:0xCFE8F2);RV.near.m.uniforms.uC.value.setHex(L?0x46657A:0xDDEEF6);
   rvStep(r>0?1-sm(RAIN_OUT[0],RAIN_OUT[1],r):Math.max(dz,hv),tdt,ts,L)}   // volume de pluie : intensité de la bruine de l'avant-dernier cairn jusqu'à l'averse, puis s'éteint au raccord avec l'étape 4
  impStep(tdt)}   // impacts : onde, lame, gouttelettes (même horloge que la pluie : ralentis avec elle)
function rainHide(){if(!RAIN.on)return;RAIN.drops.im.count=0;RAIN.drops.p.forEach(d=>d.on=false);impHide();RAIN.acc=0;rlHide()}
/* ---------- Pluie en trois couches + planche d'éclaboussure (19/11/2026) ----------
   La profondeur fait l'immersion, plus que la quantité :
   - loin (RV.far, volume de pluie dans le monde, rvStep) : beaucoup de traits fins et pâles ;
   - milieu (RL.mid) : les gouttes de RAIN.drops, celles qui touchent la stèle, en traits nets de 2 px (à pleine vitesse ; au ralenti, les gouttes 3D rondes prennent le relais) ;
   - devant (RV.near) : rares, grandes, floues, tout près de la caméra.
   Les traits sont des quads dessinés en pixels écran (largeur constante, bouts ronds) : visibles à toute distance, sans scintillement.
   Couches lointaine et proche : dans un repère qui suit la caméra (lacet seulement : elles tombent toujours à la verticale du monde).
   La couronne d'éclaboussure est une planche de 12 images dessinée ici même au canvas (aucune image externe, libre de droits, quelques Ko) :
   petite sur la stèle et le sol, grande à l'impact de la goutte héroïne (pilotée par le défilement, donc rejouable à l'envers). */
const RL={far:null,mid:null,near:null,crowns:[],atlas:null,fh:null,rh:null};
const RL_V='attribute vec3 aP;attribute vec3 aQ;uniform vec2 uRes,uWd;varying vec2 vX;varying float vL;varying float vW;varying float vA;'+
  'void main(){mat4 pv=projectionMatrix*viewMatrix;vec4 h=pv*vec4(aP,1.);vec4 t=pv*vec4(aP+vec3(uWd.x,1.,uWd.y)*aQ.x,1.);'+
  'if(h.w<.2||t.w<.2){gl_Position=vec4(2.,2.,2.,1.);return;}'+
  'vec2 hs=h.xy/h.w*uRes*.5,ts=t.xy/t.w*uRes*.5,d=ts-hs;float L=length(d);vec2 dr=L>.001?d/L:vec2(0.,1.),nr=vec2(-dr.y,dr.x);'+
  'float w=aQ.y*.5,e=w+1.5;vX=vec2(position.x*e,mix(-e,L+e,position.y));vL=L;vW=w;vA=aQ.z;'+
  'vec4 c=mix(h,t,position.y);vec2 sp=hs+dr*vX.y+nr*vX.x;c.xy=sp/(uRes*.5)*c.w;gl_Position=c;}';
const RL_F='uniform vec3 uC;uniform float uSoft,uFbH,uFe,uHdr;uniform vec4 uMask;varying vec2 vX;varying float vL;varying float vW;varying float vA;'+
  'void main(){float y=clamp(vX.y,0.,vL);float r=length(vec2(vX.x,vX.y-y));float hard=1.-smoothstep(vW-.5,vW+.75,r);float soft=exp(-2.6*r*r/max(vW*vW,.25));'+
  'float a=mix(hard,soft,uSoft)*(1.-.55*y/max(vL,1.));'+
  'vec2 g=gl_FragCoord.xy;float dm=max(max(uMask.x-g.x,g.x-uMask.z),max(uMask.y-g.y,g.y-uMask.w));a*=mix(.1,1.,smoothstep(0.,uFe,dm))*mix(.1,1.,smoothstep(uHdr,uHdr+uFe,uFbH-g.y));'+   // comme les courbes : estompé sous le titre de la scène et sous le menu (contraste du texte)
  'if(a<.004)discard;gl_FragColor=vec4(uC,a*vA);}';
function rlMake(n,order,soft,wd){
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);
  const aP=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3),aQ=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);aP.setUsage(THREE.DynamicDrawUsage);aQ.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aP',aP);g.setAttribute('aQ',aQ);g.instanceCount=0;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uRes:{value:new THREE.Vector2(1,1)},uWd:wd||{value:new THREE.Vector2(0,0)},uC:{value:new THREE.Color()},uSoft:{value:soft?1:0},uMask:mat.uniforms.uMask,uFbH:mat.uniforms.uFbH,uFe:mat.uniforms.uFe,uHdr:mat.uniforms.uHdr},vertexShader:RL_V,fragmentShader:RL_F});
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=order;scene.add(mesh);
  return {mesh,g,aP,aQ,m,n,k:0,p:Array.from({length:n},()=>({u:0,w:0,y:NaN,v:0,wd:0,a:0}))}}
function rlPut(L,i,x,y,z,len,wpx,a){const P=L.aP.array,Q=L.aQ.array;P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;Q[i*3]=len;Q[i*3+1]=wpx;Q[i*3+2]=a}
function rlEnd(L,k){L.g.instanceCount=k;L.aP.needsUpdate=true;L.aQ.needsUpdate=true;L.mesh.visible=k>0}
/* planche de l'éclaboussure : 12 images 128 px (4 × 3), vue de côté. Couronne qui monte et s'évase, pointes du bord, gouttelettes qui se détachent,
   puis jet central (Worthington) et anneau au sol. Remplissage clair et liseré d'encre : lisible sur le sable de jour comme sur l'eau de nuit. */
function splashAtlas(){
  const F=12,S=256,c=document.createElement('canvas');c.width=S*4;c.height=S*3;const x=c.getContext('2d'),K=12,wh=a=>`rgba(255,255,255,${a})`;
  for(let f=0;f<F;f++){
    const t=f/(F-1),ox=(f%4)*S,oy=Math.floor(f/4)*S,cx=ox+S/2,by=oy+S*.8,fade=1-sm(.75,1,t);
    x.save();x.beginPath();x.rect(ox,oy,S,S);x.clip();x.lineCap='round';x.lineJoin='round';
    x.shadowColor='rgba(39,70,92,.35)';x.shadowBlur=4;   // ombre douce plutôt qu'un liseré : lisible sur le sable clair, invisible la nuit
    const R0=S*(.05+.16*Math.pow(t,.5)),Rt=R0*(1.2+.4*sm(0,.4,t)),Hh=S*.22*Math.sin(Math.PI*Math.min(1,t/.62)),ey=.22,top=by-Hh;
    if(Hh>1.5){
      // lame d'eau évasée (tulipe) : presque transparente à la base, plus dense vers le bord
      const g=x.createLinearGradient(0,top,0,by);g.addColorStop(0,wh(.16*fade));g.addColorStop(.6,wh(.04*fade));g.addColorStop(1,wh(0));
      x.fillStyle=g;x.beginPath();x.moveTo(cx-R0,by);x.bezierCurveTo(cx-R0*1.02,by-Hh*.55,cx-Rt*.92,top+Hh*.12,cx-Rt,top);x.ellipse(cx,top,Rt,Rt*ey,0,Math.PI,0,false);
      x.bezierCurveTo(cx+Rt*.92,top+Hh*.12,cx+R0*1.02,by-Hh*.55,cx+R0,by);x.ellipse(cx,by,R0,R0*ey,0,0,Math.PI,false);x.closePath();x.fill();
      x.lineWidth=1;x.strokeStyle=wh(.12*fade);x.beginPath();x.moveTo(cx-R0,by);x.bezierCurveTo(cx-R0*1.02,by-Hh*.55,cx-Rt*.92,top+Hh*.12,cx-Rt,top);x.stroke();
      x.beginPath();x.moveTo(cx+R0,by);x.bezierCurveTo(cx+R0*1.02,by-Hh*.55,cx+Rt*.92,top+Hh*.12,cx+Rt,top);x.stroke();
      // bord : arrière discret, avant brillant
      x.lineWidth=1.2;x.strokeStyle=wh(.25*fade);x.beginPath();x.ellipse(cx,top,Rt,Rt*ey,0,Math.PI,0,false);x.stroke();
      x.lineWidth=1.8;x.strokeStyle=wh(.6*fade);x.beginPath();x.ellipse(cx,top,Rt,Rt*ey,0,0,Math.PI,false);x.stroke()}
    // pointes effilées du bord (avant la retombée), puis gouttelettes qui se détachent et retombent (fixes : même éclaboussure à chaque visite)
    for(let i=0;i<K;i++){const a=i/K*6.2832+(hh(i+40)-.5)*.35,front=Math.sin(a)>0,px=cx+Math.cos(a)*Rt,py=top+Math.sin(a)*Rt*ey,al=(front?.9:.5)*fade;
      const sl=Hh*(.22+.3*hh(i+50))*(1-sm(.3,.55,t)),lean=Math.cos(a)*.35;
      if(sl>1.5){x.fillStyle=wh(al);x.beginPath();x.moveTo(px-2.2,py);x.quadraticCurveTo(px+lean*sl*.5,py-sl*.6,px+lean*sl,py-sl);x.quadraticCurveTo(px+lean*sl*.5+1,py-sl*.6,px+2.2,py);x.closePath();x.fill();
        x.beginPath();x.arc(px+lean*sl,py-sl-1.5,2.2+1.6*hh(i+80),0,6.2832);x.fill()}
      const u=sm(.28,1,t);if(u>0&&hh(i+90)>.25){const v=.6+.8*hh(i+60),qx=px+Math.cos(a)*u*S*.16*v,qy=py-S*.2*v*Math.sin(Math.PI*Math.min(1,u*1.05))+Math.max(0,u-.55)*S*.12,rad=1.6+2.4*hh(i+70);
        x.fillStyle=wh(al);x.beginPath();x.arc(qx,qy,rad,0,6.2832);x.fill()}}
    // jet central : colonne effilée qui monte quand la couronne retombe, une goutte se détache au sommet
    const j=sm(.4,.6,t)*(1-sm(.82,1,t));if(j>.01){const jh=S*.34*j,w0=6.5,w1=2.4;
      x.fillStyle=wh(.82*fade);x.beginPath();x.moveTo(cx-w0,by);x.quadraticCurveTo(cx-w1,by-jh*.6,cx-w1*.6,by-jh);x.lineTo(cx+w1*.6,by-jh);x.quadraticCurveTo(cx+w1,by-jh*.6,cx+w0,by);x.closePath();x.fill();
      const dy=by-jh-8-S*.1*sm(.62,.9,t);x.beginPath();x.arc(cx,dy,4.6,0,6.2832);x.fill()}
    x.restore()}
  const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;return tx}
function crownMake(parent,size){   // un plan face caméra, base de l'éclaboussure à son origine
  if(!RL.atlas)RL.atlas=splashAtlas();
  const g=new THREE.PlaneGeometry(size,size);g.translate(0,size*.3,0);   // base de l'éclaboussure à 20 % du bas de l'image
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:RL.atlas,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=13;m.visible=false;m.userData={t:-1,f:-1};parent.add(m);return m}
function crownFrame(m,f){f=Math.max(0,Math.min(11,f|0));if(m.userData.f===f)return;m.userData.f=f;const u0=(f%4)/4,v0=1-(Math.floor(f/4)+1)/3,u1=u0+.25,v1=v0+1/3,uv=m.geometry.attributes.uv;
  uv.array.set([u0,v1,u1,v1,u0,v0,u1,v0]);uv.needsUpdate=true}
function rlHide(){if(RV.im)RV.im.count=0;[RV.far,RL.mid,RV.near].forEach(L=>{if(L){L.g.instanceCount=0;L.mesh.visible=false;L.p.forEach(q=>q.y=NaN)}});RL.crowns.forEach(c=>{c.userData.t=-1;c.visible=false})}
/* ---------- Volume de pluie (19/11/2026, revue d'Adri : « la pluie doit être retravaillée depuis l'avant-dernier cairn pour un effet cohérent lors du recul de la caméra ») ----------
   Avant : deux couches accrochées à la caméra (à profondeur fixe devant elle) : quand la caméra reculait de 100 unités et plus, la pluie reculait avec elle,
   sans parallaxe. Désormais, un vrai volume de gouttes dans le monde, recyclé autour de la caméra (boîte de 84 × 84 unités, plutôt devant elle) :
   - chaque goutte a sa position, sa vitesse, son opacité ; en reculant ou en descendant, la caméra traverse la pluie (parallaxe réelle) ;
   - un vent commun penche les traits (uWd) et pousse les gouttes, avec des rafales lentes ;
   - profondeur : de près (< 6 unités), quelques gouttes larges et floues (RV.near) ; plus loin, des traits nets dont la largeur et l'opacité baissent
     avec la distance (brume) ;
   - au sol, autour de la caméra, une partie des gouttes éclabousse (anneau et petite couronne) ;
   - le ralenti (heroTS) agit sur tout le volume : les traits raccourcissent jusqu'à devenir des points ;
   - intensité continue (stormK, dans update) : bruine dès l'arrivée sur l'avant-dernier cairn, de plus en plus forte jusqu'à l'averse du dernier.
   Nombre de gouttes selon la qualité (2 100 / 1 400 / 800) ; seules celles devant la caméra sont dessinées. */
const RV={n:0,p:null,far:null,near:null,wd:{value:new THREE.Vector2()},fresh:true},RV_UP=new THREE.Vector3(0,1,0);
function rvInit(){if(RV.p)return;const N=[3400,2300,1300][QC.tier]||2300;RV.n=N;RV.p=new Float32Array(N*6);RV.im=new THREE.InstancedMesh(RAIN.dgeo,RAIN.dmat,N);RV.im.frustumCulled=false;RV.im.renderOrder=12;RV.im.count=0;RV.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(RV.im);RV.o=new THREE.Object3D();RV.far=rlMake(N,11.7,false,RV.wd);RV.near=rlMake(90,15,true,RV.wd)}   // boîte élargie (BX 56) : plus de gouttes pour garder la même densité sur tout le champ
function rvStep(k,tdt,ts,L){
  if(!RV.p)rvInit();
  const n=Math.round(RV.n*clamp(k)*Math.min(1,.45*Math.pow(Math.max(1,baseFov()/cam.fov),1.6)));   // 01/12/2026 : même densité à l'écran quand la caméra zoome (séquence de la goutte) : plus de gouttes dans un champ plus étroitif(n<=0){rlEnd(RV.far,0);rlEnd(RV.near,0);RV.im.count=0;RV.fresh=true;return}
  const kS=0;let ki=0;   // une seule pluie sur tous les écrans (25/11/2026, demande d'Adri) : toujours des larmes 3D (même eau que la goutte héroïne), jamais de traits ; seule la vitesse change   // kS : pleine vitesse → traits ; ralenti → les mêmes larmes 3D que la goutte héroïne (jusqu'à 70 unités ; au-delà, de simples points)
  const cp=cam.position,f=v3.set(0,0,-1).applyQuaternion(cam.quaternion),fx=f.x,fy=f.y,fz=f.z,fl=Math.hypot(fx,fz)||1,BX=56,HU=30,HD=58;   // vers le bas, jusqu'à 58 unités sous la caméra : à l'arrêt sur un cairn, elle est haute et filme vers le bas
  const cx=cp.x+fx/fl*34,cz=cp.z+fz/fl*34,cy=cp.y,g=.5+.5*Math.sin(tNow*.37)*Math.sin(tNow*.13+1.7),wx=.08+.07*g,wz=.03;   // rafales lentes
  RV.wd.value.set(-wx,-wz);
  const P=RV.p,fogA=L?.42:.5,nearA=L?.1:.13,slow=1-sm(.15,.6,ts),sw=lerp(1,4,slow),sa=lerp(1,1.8,slow);let kf=0,kn=0;   // au ralenti, les traits deviennent des gouttes : plus larges et un peu plus présentes, sinon des points de 1 px disparaissaient
  for(let i=0;i<n;i++){const o=i*6;
    if(RV.fresh||P[o+5]===0){P[o]=cx+(Math.random()*2-1)*BX;P[o+2]=cz+(Math.random()*2-1)*BX;P[o+1]=cy-HD+Math.random()*(HU+HD);P[o+3]=58;P[o+4]=.8;P[o+5]=1}   // pluie homogène (24/11/2026, demande d'Adri) : même vitesse et même opacité pour toutes les gouttes
    const v=P[o+3]*tdt;P[o]+=wx*v;P[o+2]+=wz*v;P[o+1]-=v;
    {const dx=P[o]-cx;if(dx>BX)P[o]-=2*BX;else if(dx<-BX)P[o]+=2*BX;const dz=P[o+2]-cz;if(dz>BX)P[o+2]-=2*BX;else if(dz<-BX)P[o+2]+=2*BX}   // la boîte suit la caméra : une goutte qui en sort revient de l'autre côté
    const gy=terrainAt(P[o],P[o+2]);
    if(P[o+1]<gy||P[o+1]<cy-HD){
      if(P[o+1]<gy&&Math.random()<.22){const dd=Math.hypot(P[o]-cp.x,P[o+2]-cp.z);if(dd<22&&dd>2.5)rainSplash(P[o],gy,P[o+2],RV_UP,true,0)}   // éclaboussure au sol, autour de la caméra
      P[o]=cx+(Math.random()*2-1)*BX;P[o+2]=cz+(Math.random()*2-1)*BX;P[o+1]=cy+HU-Math.random()*8}
    else if(P[o+1]>cy+HU)P[o+1]-=HU+HD;
    const ex=P[o]-cp.x,ey=P[o+1]-cp.y,ez=P[o+2]-cp.z;if(ex*fx+ey*fy+ez*fz<.5)continue;   // derrière la caméra : rien à dessiner
    const d=Math.hypot(ex,ey,ez);if(d<.9)continue;
    const len=Math.max(.05,P[o+3]*ts*.032*clamp(d/24,.5,3));   // longueur proportionnelle à la distance : même longueur de trait à l'écran, de près comme de loin
    if(kS<.99&&d<10)continue;   // ralenti : pas de grosse larme collée à la caméra (pluie homogène, 24/11/2026)
    const near3=kS<.99&&d<70;
    if(near3){const o3=RV.o;o3.position.set(P[o],P[o+1],P[o+2]);const sz=(.8+.5*P[o+4])*.6,q=Math.min(ts,1);o3.scale.set(sz*lerp(1,.75,q),sz*lerp(1,2.2,q),sz*lerp(1,.75,q));o3.updateMatrix();RV.im.setMatrixAt(ki++,o3.matrix)}
    if(!near3)continue;   /* plus de points lointains : en perspective, ils s'accumulaient en une bande à l'horizon (25/11/2026) ; seules les larmes, à la taille de celles de l'étape 4 */
    const ka=near3?kS:1;if(ka<=.01)continue;
    if(d<6)continue;   // plus de grosses gouttes floues au premier plan (RV.near) : elles faisaient les longues traînées claires
    rlPut(RV.far,kf++,P[o],P[o+1],P[o+2],kS<.99?.05:len,1.3*sw,fogA*P[o+4]*sa*ka)}   /* au ralenti, les gouttes lointaines (au-delà des larmes 3D) restent des points, comme au début de la séquence */   // même finesse et même opacité partout (plus de variation avec la profondeur)
  RV.fresh=false;rlEnd(RV.far,kf);rlEnd(RV.near,kn);RV.im.count=ki;RV.im.instanceMatrix.needsUpdate=true}
function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||!OK)return;renderer.setSize(w,h,false);{const bs=renderer.getDrawingBufferSize(new THREE.Vector2()),k=bs.x/w;FATS.forEach(m=>{m.uniforms.uRes.value.copy(bs);m.uniforms.uW.value=m.userData.cw*k})}cam.aspect=w/h;if(!staticMode)cam.fov=heroFov||baseFov();cam.updateProjectionMatrix();placeBlocks()}   // pendant la séquence de la goutte, garder sa focale (sinon une image à la focale normale : saut de zoom, 01/12/2026)

/* ---------- Caméra : vol bas, en légère contre-plongée ; arrêts devant chaque projet ---------- */
const nT=OK?new THREE.Vector3():null,nP=OK?new THREE.Vector3():null,nQ=OK?new THREE.Quaternion():null,v1=OK?new THREE.Vector3():null,v2=OK?new THREE.Vector3():null,camA=OK?new THREE.PerspectiveCamera():null,camB=OK?new THREE.PerspectiveCamera():null,v3=OK?new THREE.Vector3():null;
const trWin=[0,1];   // tronçon de trace affiché [début, fin], en abscisse t
const CAIRN_NEXT=.5;   // opacité du cairn suivant (et du précédent, le temps de le quitter) ; les autres cairns sont masqués
const STOP_ZOOM=[1.0,1.0],STOP_D=[70/STOP_ZOOM[0],80/STOP_ZOOM[1]],STOP_H=[26/STOP_ZOOM[0],26/STOP_ZOOM[1]],STOP_SIDE=.35,STOP_LOW=-9/STOP_ZOOM[1];   // 18/11/2026 : caméra 1,2 × plus proche (même angle) : avec la perspective, la stèle paraît ≈ 1,5 × plus grande (mesuré) et devient le seul point focal ; à 1,5 × elle sortait de l'écran sur grand écran   // cadrage aux arrêts : recul [grand écran, téléphone], hauteur, décalage latéral (part du recul) pour la carte de droite, visée plus basse sur téléphone (carte en bas)
let mWave=null,mWaveStop=-1,stopW=0,curT=0,activeStop=0,hoverIdx=-1,pinnedIdx=-1,focusIdx=-1,ptrIdx=-1,ptr={x:0,y:0,in:false};
function onPlane(q,o,y){   // point de l'écran (px) -> point du plan horizontal de hauteur y, vu par la caméra de la carte
  cam.updateMatrixWorld();o.set(q[0]/sz(cv)[0]*2-1,1-q[1]/sz(cv)[1]*2,.5).unproject(cam).sub(cam.position);return o.multiplyScalar((y-cam.position.y)/o.y).add(cam.position)}
const fA=OK?{p:new THREE.Vector3(),t:new THREE.Vector3()}:null,fB=OK?{p:new THREE.Vector3(),t:new THREE.Vector3()}:null,STOP_ARC=18;   // STOP_ARC : hauteur de l'arc entre deux arrêts
function frameOf(i,o){   // cadrage d'arrêt de l'étape i (position, visée) ; false si l'étape n'a pas de cairn
  const blk=blocks.find(x=>x.stopIdx===i);if(!blk)return false;
  const nar=cam.aspect<.9,fx=Math.sin(blk.faceYaw),fz=Math.cos(blk.faceYaw),D=nar?STOP_D[1]:STOP_D[0];
  o.p.set(blk.pos.x+fx*D,blk.base+(nar?STOP_H[1]:STOP_H[0]),blk.pos.z+fz*D);
  const card=cardShut!==i&&!!blk.proj,side=!nar&&card?D*STOP_SIDE:0;   // grand écran : la carte est à droite, la stèle passe à gauche du centre ; téléphone : la carte est en bas, la stèle remonte
  o.t.set(blk.pos.x+fz*side,blk.base+(nar&&card?STOP_LOW:1.5),blk.pos.z-fx*side);return true}
function frameFollow(pt,dx,dz,o){o.p.set(pt.x-dx*80,pt.y+40,pt.z-dz*80);o.t.set(pt.x,pt.y+10,pt.z)}   // repli sans cairn : derrière l'aiguille
function rig(p,dt,snap,intro=0){
  const t=param(p);
  let aw=0,bd=9;for(let i=0;i<NS;i++){const d=Math.abs(p-(STOPS[i].a+STOPS[i].b)/2);if(d<bd){bd=d;aw=i}}
  const mw=stopWeight(aw,p);activeStop=aw;stopW=mw;
  const pt=curve.getPointAt(clamp(t)),a=curve.getPointAt(clamp(t-.05)),b=curve.getPointAt(clamp(t+.05));
  if(mw>.9&&aw!==mWaveStop&&mapArrK>=1){mWaveStop=aw;mWave={x:pt.x,z:pt.z,t:tNow}}   // arrivée sur un cairn : une onde de relief très douce part de lui
  let dx=b.x-a.x,dz=b.z-a.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
  const blk=blocks.find(x=>x.stopIdx===aw);
  if(rake&&blk)rakeFor(blk);   // lumière rasante sur la stèle affichée
  /* cadrage continu : à l'arrêt, face à la stèle (dans l'axe où elle regarde), à distance fixe ; entre deux arrêts, la caméra glisse du cadrage
     de l'un à celui du suivant, en arc léger, en gardant l'aiguille dans le champ. Pas de vue de poursuite intermédiaire : plus de bascule de 90° d'un coup. */
  {let i1=NS-1;for(let i=0;i<NS;i++)if(p<=STOPS[i].b){i1=i;break}
   const s1=STOPS[i1];
   if(!frameOf(i1,fB))frameFollow(pt,dx,dz,fB);
   if(p>=s1.a||i1===0){v1.copy(fB.p);v2.copy(fB.t)}
   else{const s0=STOPS[i1-1],u=ease(clamp((p-s0.b)/(s1.a-s0.b))),arc=Math.sin(Math.PI*u);
     if(!frameOf(i1-1,fA))frameFollow(pt,dx,dz,fA);
     v1.copy(fA.p).lerp(fB.p,u);v1.y+=arc*STOP_ARC;
     v2.copy(fA.t).lerp(fB.t,u);v3.copy(pt);v3.y+=4;v2.lerp(v3,arc*.4)}   // à mi-trajet, le regard se porte un peu sur l'aiguille
   const gh=terrainAt(v1.x,v1.z)+14;if(v1.y<gh)v1.y=gh}
  if(rainR>0&&!reduce&&!staticMode){   // pluie sur le dernier cairn : zoom avant sur la stèle mouillée, puis zoom arrière très haut, la flaque apparaît en fondu (draw)
    const end=blocks.find(x=>x.t>=1);
    if(end){const zo=0;   // plus de recul vers le haut : la séquence se termine sur le cadrage exact de l'étape 4 (raccord, heroStep)
      heroW=heroStep(rainR,end,v1,v2);document.getElementById('s2').classList.toggle('hero',rainR>HERO_A[0]);document.getElementById('s2').classList.toggle('hhd',rainR>HERO_A[0]-.005);   // pendant la séquence : fiche et lien du bas masqués (cinématique sans interface)
      let ex=v1.x-end.pos.x,ez=v1.z-end.pos.z;const el=Math.hypot(ex,ez)||1;ex/=el;ez/=el;   // on garde l'axe de vue
      if(zo>0){v3.set(end.pos.x+ex*34,end.base+175,end.pos.z+ez*34);v1.lerp(v3,zo);v3.set(end.pos.x,end.base+2.5,end.pos.z);v2.lerp(v3,zo)}}}
  else{heroW=0;heroHide();document.getElementById('s2').classList.remove('hero');document.getElementById('s2').classList.remove('hhd')}
  {const u=mat.uniforms,fk=blk&&STOPS[aw].proj?mw:0;if(blk)u.uF.value.set(blk.pos.x,blk.pos.z);u.uFk.value+=(fk-u.uFk.value)*(snap?1:1-Math.exp(-dt*4))}   // relief de l'étape : s'allume à l'arrêt, s'éteint en repartant   // téléphone : à l'arrêt, la caméra vise exactement le bloc (centré, jamais rogné sur le côté)
  const k=snap||heroW>.02?1:1-Math.exp(-dt*9);   // pendant la goutte héroïne, la caméra colle au cadrage (le défilement est déjà lissé)   // caméra réactive : elle rejoint le cadrage de l'étape en ≈ 0,1 s
  if(intro>.001){
    // début : vue de dessus à hauteur fixe (KAPPA x rayon), centrée sous le cadran ; le champ de vision est celui qui donne au sol la taille du cadran : les courbes de la carte recouvrent celles du verre
    const e=ease(intro),ok=DIAL.r>5,w=sz(cv)[0],h=sz(cv)[1],hT=KAPPA*RFIN,sP=ok?.98*DIAL.r/RFIN:(h/2)/(hT*Math.tan(baseFov()*Math.PI/360));   // 0,98 : écart d'échelle mesuré entre le disque du cadran et ses courbes
    const fovT=2*Math.atan((h/2)/(sP*hT))*180/Math.PI;
    const ox=(ok?DIAL.cx:w/2)-w/2,oy=(ok?DIAL.cy:h/2)-h/2,rx=-hd.z,rz=hd.x;
    const tx=C0.x-rx*(ox/sP)+hd.x*(oy/sP),tz=C0.z-rz*(ox/sP)+hd.z*(oy/sP),gy=terrainAt(C0.x,C0.z);
    camA.position.copy(v1);camA.up.set(0,1,0);camA.lookAt(v2);
    camB.position.set(tx,gy+hT,tz);camB.up.set(hd.x,0,hd.z);camB.lookAt(tx,gy,tz);
    camPos.copy(v1).lerp(camB.position,e);camTgt.copy(v2).lerp(v3.set(tx,gy,tz),e);
    cam.position.copy(camPos);cam.quaternion.slerpQuaternions(camA.quaternion,camB.quaternion,e);
    const fv=lerp(baseFov(),fovT,e);if(Math.abs(cam.fov-fv)>.01){cam.fov=fv;cam.updateProjectionMatrix()}
    if(NDL.ok){   // calage fin : le départ de la trace (à sa vraie hauteur) tombe exactement sous le pivot de l'aiguille du cadran, sans jour entre les deux
      const p0=curve.getPointAt(0);onPlane(NDL.piv,nT,p0.y);cam.position.x+=(p0.x-nT.x)*e;cam.position.z+=(p0.z-nT.z)*e}
  }else{
    camPos.lerp(v1,k);camTgt.lerp(v2,k);
    cam.position.copy(camPos);cam.up.set(0,1,0);cam.lookAt(camTgt);
    {const tf=heroFov||baseFov();if(!staticMode&&Math.abs(cam.fov-tf)>.01){cam.fov=tf;cam.updateProjectionMatrix()}}   // pendant le raccord, la focale de l'étape 4
  }
  // l'aiguille suit la trace, pointe en tête ; à l'arrêt sur un cairn, sa pointe s'arrête juste devant lui (côté caméra) et le désigne.
  // Au Départ, son pivot est sur le départ de la trace et elle recouvre le début de la trace, comme l'aiguille du cadran pendant la plongée
  const tb=clamp(t-(blk&&aw>0&&STOPS[aw].t<1?mw*11/curve.getLength():0));   // aux deux bouts de la trace (Départ, dernière étape), la pointe va exactement jusqu'au bout : leurs cairns sont posés à côté
  // base et pointe du triangle sont toutes deux SUR la trace (corde entre deux points de la courbe) : il la recouvre, même dans les virages ; jamais avant le départ
  const sc=lerp(1,.75,sm(0,.03,t)),nL=ball.userData.n*sc/curve.getLength(),tt=clamp(Math.max(tb,nL)),tB=clamp(tt-nL);
  {const pT=curve.getPointAt(tt);ball.position.copy(curve.getPointAt(tB));ball.scale.setScalar(Math.max(.01,ball.position.distanceTo(pT)/ball.userData.n));ball.lookAt(pT);
   if(intro>.001&&NDL.ok&&t<.006){   // vue de dessus : on reprend à l'écran la pointe et le pivot de l'aiguille du cadran (ramenés au plan de la trace), puis on glisse vers la trace en quittant le Départ
     const y=curve.getPointAt(0).y,e=ease(intro)*(1-sm(0,.006,t))*NDL.w;   // dès que la trace avance, l'aiguille la rejoint (la caméra, elle, reste en vue de dessus un peu plus longtemps)
     const s0=ball.scale.x;onPlane(NDL.tip,nT,y);onPlane(NDL.piv,nP,y);const so=nT.distanceTo(nP)/ball.userData.n;
     nQ.copy(ball.quaternion);v3.copy(ball.position);ball.position.copy(nP);ball.lookAt(nT);
     nQ.slerp(ball.quaternion,e);ball.quaternion.copy(nQ);ball.position.copy(v3).lerp(nP,e);ball.scale.setScalar(lerp(s0,so,e))}
   const top=aw===0&&intro>.5;if(ball.userData.top!==top){ball.userData.top=top;ball.children.forEach(m=>{m.material.depthTest=!top;m.renderOrder=top?11:4})}}   // pendant la vue de dessus du Départ (plongée), l'aiguille passe devant la pierre gravée, comme sur le cadran ; une fois la caméra inclinée (18/11/2026), la pierre et sa gravure repassent devant
  /* Le fil se dessine au fil de l'avancée, sans point qui se déplace : le triangle n'existe qu'au Départ (relais de l'aiguille du cadran pendant la plongée),
     il s'atténue (NEEDLE_OUT → NEEDLE_SUB) dès que la trace avance mais reste en tête du faisceau jusqu'au dernier cairn ; la lueur part alors du départ et s'arrête à l'abscisse atteinte (tt), sans trou sous l'aiguille. */
  const nv=lerp(1,NEEDLE_SUB,sm(NEEDLE_OUT[0],NEEDLE_OUT[1],t))*(reduce?1-sm(.05,.15,rainR):1-sm(NDL_T0-.003,NDL_T0,rainR));ball.visible=nv>.01;   /* la flèche s'efface dès le début de la séquence de la goutte (25/11/2026) : le cairn arrive sans elle au raccord avec l'étape 4 */ball.children.forEach(m=>{m.material.opacity=nv});
  /* l'aiguille redevient complète en approchant du dernier cairn (30/11/2026, demande d'Adri : « pas de transformation à la fin ») : pendant la seconde moitié
     du trajet vers lui, le triangle laisse la place à l'aiguille 3D couchée au même endroit (nord = le triangle), dont la moitié sud et le pivot apparaissent ;
     au repos sur le dernier cairn elle est entière, et la séquence de la goutte n'a plus qu'à la soulever (heroNeedle). Mouvement réduit : le triangle reste. */
  /* cap de l'aiguille 3D « en bain d'huile » (02/12/2026) : elle suit la direction de la trace avec inertie et amortissement visqueux (léger dépassement dans les virages,
     puis elle se pose) ; exacte pendant le relais avec le cadran (vue de dessus), en mouvement réduit, et après un saut (lien direct) */
  {nv1.set(0,0,1).applyQuaternion(ball.quaternion).normalize();const tg=Math.atan2(nv1.x,nv1.z),fy=nv1.y,jump=OIL.on&&Math.abs(Math.atan2(Math.sin(tg-OIL.a),Math.cos(tg-OIL.a)))>2.2;
   if(!OIL.on||snap||intro>.001||reduce||jump){OIL.a=tg;OIL.w=0;OIL.on=true}else oilStep(OIL,tg,dt,30,6.5,.8);
   const hz=Math.sqrt(Math.max(0,1-fy*fy));nv1.set(Math.sin(OIL.a)*hz,fy,Math.cos(OIL.a)*hz);nv3.set(0,1,0);nv4.crossVectors(nv1,nv3).normalize();nv3.crossVectors(nv4,nv1).normalize();nm.makeBasis(nv4,nv1,nv3);oilQ.setFromRotationMatrix(nm)}
  {const tp=NS>1?STOPS[NS-2].t:0,ak=!reduce&&!staticMode&&NS>1&&rainR<NDL_T0?sm(.45,.95,clamp((t-tp)/Math.max(1e-6,1-tp))):0;
   if(ak>0&&!HERO){const end=blocks.find(x=>x.t>=1);if(end)heroInit(end)}
   if(HERO){const n=HERO.ndl;
    if(ak>0){ball.visible=false;n.visible=true;HERO.trail.visible=false;n.position.copy(ball.position);
     n.quaternion.copy(oilQ);
     n.scale.setScalar(2*ball.userData.n*ball.scale.x);needleTheme(n,theme==='light',1);n.children[1].material.opacity=1;n.children[2].material.opacity=1}   /* 02/12/2026 : l'aiguille 3D est déjà entière sur toute la carte (mapNdl) : plus d'apparition du sud */
    else if(rainR<NDL_T0)n.visible=false}}
  /* aiguille 3D de la carte (02/12/2026) : couchée sur la trace à la place du triangle (pivot = base du triangle, nord = le triangle), dès l'arrivée sur la carte, Départ compris
     (elle a, comme l'aiguille du cadran, un nord et un sud : le relais de la plongée reste juste) ; au dernier cairn, l'aiguille de la goutte (HERO.ndl) prend le relais au même endroit, à l'identique */
  if(mapNdl){const w=1,hand=!!(HERO&&HERO.ndl.visible),show=ball.visible&&!hand;mapNdl.visible=show;
   {const top=!!ball.userData.top;if(mapNdl.userData.top!==top){mapNdl.userData.top=top;mapNdl.children.forEach(m=>{m.material.depthTest=!top;m.renderOrder=top?11:4})}}   // vue de dessus du Départ : devant la pierre gravée, comme le triangle
   if(show){const sc=2*ball.userData.n*ball.scale.x,lift=ball.userData.top?0:sc*.05;mapNdl.position.copy(ball.position);mapNdl.position.y+=lift;mapNdl.quaternion.copy(oilQ);   // soulevée d'un rien (sauf en vue de dessus, relais exact avec le cadran) : l'ombre la détache du sol
    mapNdl.scale.setScalar(sc);needleTheme(mapNdl,theme==='light',nv*w);
    ball.children.forEach(m=>{m.material.opacity=nv*(1-w)});if(1-w<.01)ball.visible=false}
   if(mapSh){const on=mapNdl.visible&&!ball.userData.top;mapSh.visible=on;if(on){const sc=mapNdl.scale.x;mapSh.quaternion.copy(oilQ);mapSh.scale.setScalar(sc*1.05);mapSh.position.copy(ball.position);mapSh.position.x+=sc*.07;mapSh.position.z-=sc*.05;mapSh.position.y+=sc*.004;mapSh.material.opacity=nv*(theme==='light'?.3:.55)}}}   // ombre décalée à l'opposé de la lumière principale (dl, en haut à gauche)
  const tg0=tB,hB=tB,hT=tt;   // tant que le triangle est là, la lueur s'arrête à sa base et rien n'est dessiné dessous
  // tronçon visible : du cairn où l'on est (ou que l'on vient de quitter) au suivant ; à la dernière étape, de l'avant-dernier cairn au bout. Il glisse en douceur d'un tronçon au suivant
  {const L=curve.getLength(),eps=12/L;let k=0;for(let i=0;i<NS;i++)if(STOPS[i].t<=tt+eps)k=i;
   const v0=k>=NS-1?STOPS[NS-2].t:Math.min(STOPS[k].t,tB),v1=k>=NS-1?1:STOPS[k+1].t,kk=snap||reduce?1:1-Math.exp(-dt*3.5);
   trWin[0]+=(v0-trWin[0])*kk;trWin[1]+=(v1-trWin[1])*kk;}
  FATS.forEach(m=>{const glow=m.uniforms.uMode.value>.5;m.uniforms.uT.value=tg0;m.uniforms.uH0.value=hB;m.uniforms.uH1.value=hT;m.uniforms.uTime.value=reduce?0:tNow;m.uniforms.uV0.value=glow?0:trWin[0];m.uniforms.uV1.value=trWin[1];m.uniforms.uVF.value=6/curve.getLength()});   // le fil parcouru reste dessiné depuis le départ (uV0 = 0) ; le câble mat ne montre que le tronçon jusqu'au prochain cairn   // uT : avancement du pulse, lié au défilement (param(p)) à chaque image
  curT=t;parcAlt=altAt(t);
  if(pulse){const L=theme==='light',col=L?0xB23F27:0xF59A5C,show=false&&intro<.1&&!staticMode&&rainR<.05,   /* 02/12/2026 (Adri) : les deux anneaux pulsants sous l'aiguille de la trace sont retirés */mid=curve.getPointAt(clamp((tB+tt)/2)),R=ball.userData.n*.42;
    pulse.forEach((m,i)=>{m.material.color.setHex(col);m.visible=show;if(!show)return;m.position.set(mid.x,mid.y-.6,mid.z);
      if(reduce){m.scale.setScalar(R*(i?0:1.6)||.001);m.material.opacity=i?0:.5}
      else{const ph=((tNow/1.6)+i*.5)%1;m.scale.setScalar(R*(1+1.1*ph));m.material.opacity=.6*(1-ph)*(1-ph)}});
    const nb=blocks.find(b=>b.stopIdx===aw+1);   // indice de la prochaine étape : halo au-dessus du cairn suivant, à l'arrêt seulement
    nextHalo.visible=!!nb&&show;if(nextHalo.visible){const br=reduce?1:.75+.25*Math.sin(tNow*1.8);nextHalo.position.set(nb.pos.x,nb.base+4,nb.pos.z);nextHalo.scale.setScalar(30);
      nextHalo.material.color.setHex(L?0xF0B080:0xF59A5C);nextHalo.material.blending=L?THREE.NormalBlending:THREE.AdditiveBlending;nextHalo.material.opacity=(L?.6:.42)*br*mw*Math.min(1,nb.vis/CAIRN_NEXT)}}
  // blocs : soulèvement au survol ou à l'arrêt, pivot vers la caméra
  blocks.forEach((bk,i)=>{
    const sel=(hoverIdx===bk.stopIdx||pinnedIdx===bk.stopIdx)?1:0,act=(aw===bk.stopIdx)?mw*.5:0;
    bk.lift+=(Math.max(sel,act)-bk.lift)*(1-Math.exp(-dt*7));
    if(bk.t>=1&&rainR>HERO_A[0]&&!reduce&&!staticMode){bk.air=0;bk.landT=null;bk.lift=HERO_LIFT}   // goutte héroïne : la pierre du dernier cairn est figée dans sa pose de repos (le point de goutte y est calculé)
    const l=ease(bk.lift);
    // le cairn se pose (18/11/2026) : la pierre gravée du cairn suivant attend un peu soulevée au-dessus de ses pierres (l'étape reste à atteindre) ;
    // à l'arrivée, caméra posée, elle descend sur ses pierres en 0,75 s avec un petit rebond. Rien en mouvement réduit ni en vue statique.
    {const dd=bk.stopIdx-aw,arr=dd===0&&mw>.95,goal=(reduce||staticMode)?0:dd===1?1:0;
     if(bk.air==null)bk.air=0;
     if(dd===0&&arr&&bk.air>.02&&bk.landT==null&&!reduce&&!staticMode){bk.landT=0;bk.air0=bk.air}
     if(bk.landT!=null){bk.landT+=dt;const u=Math.min(1,bk.landT/.75),e=u<.72?sm(0,1,u/.72):1+.07*Math.sin(Math.PI*(u-.72)/.28);bk.air=bk.air0*(1-e);if(u>=1){bk.landT=null;bk.air=0}}
     else if(dd!==0)bk.air+=(goal-bk.air)*(snap?1:1-Math.exp(-dt*3));}   // cairn en cours : on garde sa hauteur (soulevé en approche, posé en repartant)
    const drop=bk.air*5;
    bk.holder.position.y=bk.base+l*2.6+drop;   // la pierre gravée se soulève un peu du cairn
    bk.shadow.scale.setScalar(1+.25*l+drop*.05);bk.shadow.material.opacity=(.85-.35*l)*(1-Math.min(.6,drop*.08));   // ombre dense (.85, réglée ici : c'est cette ligne qui fixe l'opacité à chaque image) ; en l'air, elle s'élargit et pâlit
    bk.holder.rotation.y=bk.faceYaw+clamp((curT-bk.t)*8,-.55,.55)*.5;
    bk.mesh.rotation.x=-Math.PI/2+.42-.12*l;
    // état : cairn actif à 100 % (l'aiguille arrêtée devant lui le désigne), le suivant en discret (la destination), le précédent seulement le temps de le quitter ; tous les autres sont masqués : un seul repère à lire à la fois
    const st=bk.stopIdx===aw?2:bk.stopIdx<aw?1:0,d=bk.stopIdx-aw,goal=d===0?1:d===1?CAIRN_NEXT:d===-1?CAIRN_NEXT*(1-mw):0;
    bk.vis+=(goal-bk.vis)*(snap?1:1-Math.exp(-dt*6));if(bk.vis<.004)bk.vis=0;
    {const on=bk.vis>0;bk.holder.visible=bk.cairn.visible=bk.shadow.visible=on}
    bk.shadow.material.opacity*=Math.min(1,bk.vis/CAIRN_NEXT);
    {const vv=bk.vis*(bk.t>=1?1-heroD:1);bk.mats.forEach(m=>{m.opacity=vv;m.depthWrite=vv>.97})}   // mise au point sur la flaque : la stèle nette s'efface sous son image floue (heroShot), qui reste en fond à l'étape 4
    {const on=st===2&&!(bk.t>=1&&heroW>.02);bk.mesh.renderOrder=on?10:0;if(bk.mats[0].depthTest===on){bk.mats[0].depthTest=bk.mats[1].depthTest=!on}}   // la pierre gravée du cairn actif passe devant le wire et les courbes : son texte reste lisible
    const bs=[0,.38,0][st];   // cairn actif : pas de perle, l'aiguille le désigne
    bk.bead.scale.setScalar(Math.max(.001,bk.bead.scale.x+(bs-bk.bead.scale.x)*(snap?1:1-Math.exp(-dt*6))));bk.bead.visible=bk.bead.scale.x>.02&&bk.vis>0;
  });
}

/* ---------- Ciel de crépuscule : du bleu minéral au bivouac ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const SKY=[{p:0,t:hex('#050811'),b:hex('#0A1220'),g:0},{p:.5,t:hex('#0A1020'),b:hex('#121B2B'),g:.25},{p:.8,t:hex('#0E1426'),b:hex('#3A2530'),g:.6},{p:1,t:hex('#04060E'),b:hex('#14100F'),g:.35}];   // ciel : bleu nuit arctique, puis une lueur cuivrée vers le bivouac
const sky=$('#sky2');
const SKYL=[{p:0,t:hex('#E4EEF5'),b:hex('#F3EEE4'),g:0},{p:.5,t:hex('#DCE8F1'),b:hex('#F1EBDD'),g:.18},{p:.8,t:hex('#E8EEF3'),b:hex('#F6E6D0'),g:.3},{p:1,t:hex('#E4EEF5'),b:hex('#F3EEE4'),g:0}];   // ciel de jour de la carte
let parcLt=null;
function parcTheme(L){   // carte de jour : relief en teintes cuivre foncé en mélange normal (l'additif s'efface sur fond clair), trace encre
  if(!mat)return;parcLt=L;
  mat.blending=L?THREE.NormalBlending:THREE.AdditiveBlending;mat.needsUpdate=true;
  mat.uniforms.cLo.value.set(...(L?[.50,.43,.36]:[.30,.37,.48]));mat.uniforms.cHi.value.set(...(L?[.42,.36,.30]:[.40,.48,.60]));mat.uniforms.uMk.value=L?0:1;mat.uniforms.cGrid.value.set(...(L?[.20,.34,.48]:[.35,.55,.75]));mat.uniforms.cF.value.set(...(L?[.62,.12,.03]:[1,.28,.08]));   // ton sur ton (18/11/2026) : jour brun-gris du papier, nuit bleu ardoise du ciel ; plus d'orange vif
  FATS.forEach(m=>{const o=m.userData.o;if(!o)return;
    m.blending=(o.add&&!L)?THREE.AdditiveBlending:THREE.NormalBlending;m.needsUpdate=true;   // l'additif s'efface sur fond clair
    m.uniforms.uColor.value.set(L?o.cl:o.c);m.uniforms.uC2.value.set(L?(o.c2l||o.cl):(o.c2||o.c));m.uniforms.uAlpha.value=L?o.al:o.a;m.uniforms.uBoost.value=L?(o.boostl||1):(o.boost||1)});
  blocks.forEach(b=>{b.bead.material.color.set(L?0x0B2E3A:0xF2FBF8)});STONE_RIM.c.value.setHex(L?0xB0683A:0xD08A55);STONE_RIM.k.value=L?.22:.32;
  if(ball){(L?[0xC9602F,0x9E4220]:[0xEE8F5E,0xC85A2C]).forEach((h,i)=>ball.children[i].material.color.setHex(h))}   // mêmes teintes que le nord de l'aiguille du cadran
}
function updateSky(p){
  if(parcLt!==(theme==='light'))parcTheme(theme==='light');
  const SK=theme==='light'?SKYL:SKY;
  let i=0;while(i<SK.length-2&&p>SK[i+1].p)i++;
  const a=SK[i],b=SK[i+1],u=clamp((p-a.p)/(b.p-a.p)),m=k=>a[k].map((v,j)=>Math.round(lerp(v,b[k][j],u))),g=lerp(a.g,b.g,u);
  sky.style.background=`radial-gradient(ellipse 90% 45% at 50% 105%,rgba(240,120,60,${(g*(theme==='light'?.3:.55)).toFixed(3)}),transparent 70%),linear-gradient(to bottom,rgb(${m('t')}),rgb(${m('b')}))`;
  if(mat)mat.uniforms.uGlow.value=1+g*.5;
  /* raccord 3 → 4 invisible (25/11/2026, demande d'Adri) : pendant que l'onde de la goutte s'élargit en flaque (rainR .64 → .90, juste avant le raccord),
     le ciel de la carte s'efface et laisse voir le fond uni #hback (--hero-top), qui est exactement le ciel de l'étape 4 : au raccord, les deux ciels sont identiques. */
  {const o=(1-sm(.28,.40,rainR)).toFixed(3);   // 27/11/2026 : fini avant le fondu enchaîné, avancé goutte en l'air
  if(sky.style.opacity!==o)sky.style.opacity=o}
}

/* ---------- Interface : étapes, métriques, étiquettes holographiques ---------- */
const stageList=$('#pStageList'),plist=$('#pList'),tagsEl=$('#pTags');
const DIRS=['N','NE','E','SE','S','SO','O','NO'];
function altAt(t){const f=clamp(t)*(P.length-1),i=Math.floor(f),u=f-i,j=Math.min(i+1,P.length-1);return lerp(P[i].alt,P[j].alt,u)}
function bearingAt(t){const a=curve.getPointAt(clamp(t-.02)),b=curve.getPointAt(clamp(t+.02));return ((Math.atan2(b.x-a.x,-(b.z-a.z))*180/Math.PI)%360+360)%360}
const fmt=n=>Math.round(n).toLocaleString('fr-FR');
const pjName=sg=>{const t=String((sg.links&&sg.links[0]&&sg.links[0].title)||sg.title||sg.label||'').trim();return t.length>1&&t===t.toUpperCase()?t.charAt(0)+t.slice(1).toLowerCase():t};   /* libellé de la ligne des cairns : nom du projet, sinon titre de l'étape ; un titre saisi tout en capitales passe en casse de phrase */
STOPS.forEach((st,i)=>{
  const li=document.createElement('li'),b=document.createElement('button'),sg=st.sg,num=sg.kind==='depart'?'00':sg.num?String(sg.num).padStart(2,'0'):sg.kind==='bivouac'?'BV':'∞';b.type='button';b.dataset.i=i;
  const yrs=[...new Set((sg.period||'').match(/\d{4}/g)||[])].join('–');   // années de l'étape, affichées au survol et au focus (18/11/2026) ; aucune si la période n'en a pas (cairn final)
  b.innerHTML=`<span class="dot" aria-hidden="true"></span><span class="pj" aria-hidden="true">${esc(pjName(sg))}</span><span class="stip"><i aria-hidden="true">${num}</i><span class="lb">${esc(sg.label)} · ${esc(sg.title)}</span>${yrs?`<span class="sr-only">, </span><b class="yr">${esc(yrs)}</b>`:''}</span>`;   // nom lu : « Départ · Le camp de base, 2010–2021 » ; à l'écran, les années suivent le numéro (ordre CSS)
  if(sg.kind==='bivouac')li.classList.add('biv');   // bivouac : petit marqueur, pas une étape
  if(sg.href)b.dataset.fiche='1';b.addEventListener('click',()=>{if(i===activeStop&&sg.href){location.assign(sg.href);return}   /* 2e clic sur le cairn affiché : ouvre la fiche (même destination que la stèle et que « Fiche … ») */
    pinnedIdx=pinnedIdx===i?-1:i;gotoStop(i)});
  b.addEventListener('pointerenter',()=>{focusIdx=i});b.addEventListener('pointerleave',()=>{focusIdx=-1});
  b.addEventListener('focus',()=>{focusIdx=i});b.addEventListener('blur',e=>{if(focusIdx===i&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.pl-dock')))focusIdx=-1});   // vers le lien du bas (« Écrire la suite », « Voir la fiche ») : la sélection reste, sinon le lien changeait avant qu'on puisse le valider (18/11/2026)
  li.style.top=(i/(STOPS.length-1)*100).toFixed(2)+'%';   // les étapes sont réparties sur toute la hauteur de la barre de progression
  li.appendChild(b);stageList.appendChild(li);
  // la liste des étapes (#pList : dates, chiffre, liens vers les fiches) est rendue côté serveur (utils/loopMarkup.ts) : rien à construire ici
});
const stageBtns=[...stageList.querySelectorAll('button')],holos=[...tagsEl.querySelectorAll('.holo')];
$('#plMore').addEventListener('blur',e=>{if(!(e.relatedTarget&&stageList.contains(e.relatedTarget)))focusIdx=-1});   // en quittant le lien du bas (ailleurs que vers la liste des étapes), on revient à l'étape en cours
/* barre de progression : dans la zone de la carte, la pastille parcourt les points d'étapes posés sur la barre */
mapRail=p=>{
  const zk=p<.5?sm(.27,.31,p)*(1-sm(.5,.545,p)):0;if(zk<=0)return null;
  const l=clamp((p-PC0)/PCW),n=STOPS.length,c=STOPS.map(s=>(s.a+s.b)/2);let q=0;
  if(l>=c[n-1])q=1;else if(l>c[0]){let i=0;while(i<n-2&&l>c[i+1])i++;q=(i+(l-c[i])/(c[i+1]-c[i]))/(n-1)}
  return {q,zk};
};
/* Deux niveaux de navigation (19/11/2026, proposition d'Adri) : la barre globale = l'expédition (5 étapes), la ligne secondaire = les cairns
   de « L'ascension ». En entrant sur la carte, la pastille globale se fige sur le repère 03, un coude orange part de ce repère, la ligne des
   cairns se déploie vers le haut et le bas depuis la jonction, puis les points apparaissent du plus proche au plus lointain ; le chemin
   parcouru est un trait orange plein, le reste en pointillé (comme la trace de la carte). En sortant, tout se replie vers la jonction.
   Transitions CSS courtes déclenchées par la classe .on (pas liées à la vitesse du défilement) ; aucune sous prefers-reduced-motion. */
{const nav=stageList.parentElement,lbl=$('#trkH'),n=STOPS.length;let on=null,q=-1;
 nav.style.setProperty('--trk-j',RAIL_J+'%');
 [...stageList.children].forEach((li,i)=>li.style.setProperty('--d',Math.abs(i/(n-1)-RAIL_J/100).toFixed(3)));
 trkSet=r=>{const o=!!r&&r.zk>.5;if(o!==on){on=o;nav.classList.toggle('on',o)}
   if(r){const v=Math.round(r.q*1000)/1000;if(v!==q){q=v;nav.style.setProperty('--trk-q',v)}}};
 trkSet.label=i=>{const sg=STOPS[Math.max(i,0)].sg;if(lbl.textContent!==sg.label)lbl.textContent=sg.label};}
function gotoStop(i){const s=STOPS[i];cinematicTo(PC0+PCW*(s.a+s.b)/2)}
const mapTot=$('#mapTot');let totK=-1,totG=-1;
/* Compteur « Km · D+ » à rouleaux (18/11/2026, demande d'Adri) : chaque chiffre est un rouleau 0-9 qui tourne jusqu'à sa nouvelle valeur,
   comme un compteur kilométrique ; libellés petits et gris, chiffres en gras. Décoratif (#mapTot aria-hidden : le total est dans le
   .sr-only voisin, chaque étape est annoncée dans #live). Mouvement réduit : pas de rotation (CSS). Le gabarit (nombre de chiffres,
   espaces) n'est reconstruit que s'il change ; sinon seuls les rouleaux bougent. */
const ODO_DIG=Array.from({length:10},(_,i)=>'<span>'+i+'</span>').join('');
function odoNum(el,txt){
  const mask=txt.replace(/\d/g,'#');
  if(el.dataset.mask!==mask){el.dataset.mask=mask;el.innerHTML=[...txt].map(c=>/\d/.test(c)?'<span class="od"><span class="od-c">'+ODO_DIG+'</span></span>':'<span class="od-s">'+c+'</span>').join('')}
  const cells=el.querySelectorAll('.od-c');let i=0;
  for(const c of txt)if(/\d/.test(c)){cells[i].style.transform='translateY('+(-+c*10)+'%)';i++}
}
function odoSet(km,dp){
  if(!mapTot.querySelector('.num')){mapTot.innerHTML='<span class="lab">Km</span> <span class="num" id="odoK"></span><span class="sep"> · </span><span class="lab">D+</span> <span class="num" id="odoD"></span> <span class="lab">m</span>'}
  odoNum($('#odoK'),fmtN(km));odoNum($('#odoD'),fmtN(dp));
}
const plMore=$('#plMore');   // la plaque de métriques sous la carte (.pl-metrics) a été retirée : stèle, panneau d'étape et annonces portent ces informations
const plDock=plMore.parentElement;
// « Voir la fiche » (#plMore) est un vrai lien : son href suit l'étape affichée (première fiche liée, /contact au cairn final), voir updateUi
/* Fiche d'étape : à l'arrêt sur un cairn (caméra posée), un résumé compact apparaît sur le côté (en bas sur téléphone), sans prendre le focus ni bloquer le défilement ;
   « Fiche complète » ouvre la fenêtre détaillée. Elle disparaît en repartant. Le visiteur peut la masquer pour la session (le bouton « Voir la fiche » revient). */
const sCard=$('#stopCard'),sMore=$('#scMore'),s2el=$('#s2');let cardIdx=-1,cardShut=-1;   // cardShut : étape dont le panneau a été fermé (✕ ou Échap) ; il revient à l'étape suivante
/* résumé d'étape condensé : une ou deux phrases (≈ 150 signes au plus), la fiche complète garde tout le texte */
function brief(t,max=150){const ph=String(t||'').trim().split(/(?<=[.!?…])\s+/);let out='';for(const x of ph){if(out&&(out+' '+x).length>max)break;out=out?out+' '+x:x}return out}
/* La stèle gravée porte l'étape, le lieu, l'année, le nom, le kilomètre, le dénivelé, l'altitude et les technos ; la carte donne le reste : rôle, résumé, chiffres et points clés.
   La stèle est décorative (aria-hidden) : le titre (h3) et la ligne #scSr redonnent aux lecteurs d'écran ce qui n'est écrit que dans la pierre. */
/* Panneau d'étape (verre sombre, à droite de la 3D) : année · catégorie, titre, résumé, points clés, technos, « Voir le site ↗ » et « Code source ↗ », lien vers la fiche complète.
   La stèle gravée garde étape, lieu, km, D+ et altitude : ils sont redonnés aux lecteurs d'écran (#scSr), la stèle étant décorative. */
const cap=(t,max)=>{t=String(t||'').trim();if(t.length<=max)return t;const c=t.slice(0,max);return c.slice(0,Math.max(c.lastIndexOf(' '),max*.7)).replace(/[\s.,;:–-]+$/,'')+'…'};   // coupe au mot : la fiche complète garde le texte entier
const isCode=u=>/github\.com|gitlab\.|bitbucket\.org/i.test(u);
/* Aperçus du panneau d'étape : une image par projet lié (3 au plus). Capture d'écran saisie dans /admin, sinon celle du repli data/projects.ts, sinon la photo d'ambiance ;
   jamais l'image « bientôt » (/projectsoon.png) ; en dernier recours, l'image de repli par slug de data/stageImages.ts (projets absents de data/projects.ts). Capture claire ou sombre selon le thème choisi. Rien d'inventé : pas de projet lié ou pas d'image, pas d'aperçu.
   Décoratives (alt vide) : le titre du projet est écrit sous chaque image et les liens « Fiche … » du panneau portent l'information. */
const IMG_SEEN=new Set();
function stageImgs(sg){
  const light=document.documentElement.getAttribute('data-theme')==='light',out=[],seen=new Set();
  (sg.images||[]).forEach(x=>{const src=okUrl(x.src);if(src&&!seen.has(src)&&out.length<3){seen.add(src);out.push({src,title:x.title||shortT(sg.title)})}});   // images saisies pour l'étape (admin › Étapes) : d'abord ; les projets liés complètent jusqu'à 3
  const shot=o=>{const im=(o&&o.image)||{},x=(light?im.light:im.dark)||im.light||im.dark||'';return /projectsoon/i.test(x)?'':x};
  (sg.links||[]).forEach(l=>{
    const a=(CMS.projects||[]).find(p=>p.slug===l.slug),s=SITE_PROJECTS.find(p=>p.id===l.slug);
    const src=okUrl(shot(a)||shot(s)||(a&&a.cover)||(s&&s.cover)||(IMG_FB[l.slug]&&IMG_FB[l.slug].src)||'');
    if(src&&!seen.has(src)&&out.length<3){seen.add(src);out.push({src,title:shortT(l.title)})}
  });
  return out}
function preloadStageImgs(from){   // les images des deux étapes suivantes arrivent pendant que la caméra est posée : pas d'image qui apparaît d'un coup
  idle(()=>[from+1,from+2].forEach(i=>{const s=STOPS[i];if(s)stageImgs(s.sg).forEach(x=>{if(IMG_SEEN.has(x.src))return;IMG_SEEN.add(x.src);const im=new Image();im.decoding='async';im.src=x.src})}))}
function fillCard(pr){const sg=pr.sg,t=pr.t||0;
  sCard.setAttribute('aria-label',"Détails de l'étape "+sg.title);
  $('#scM').textContent=[sg.label,sg.period].filter(Boolean).join(' · ');
  $('#scT').textContent=sg.title;
  $('#scSr').textContent=[(sg.steleTitle&&sg.steleTitle!==sg.title?'Gravé sur la stèle : '+sg.steleTitle:''),(sg.stelePeriod&&sg.stelePeriod!==sg.period?'Période gravée : '+sg.stelePeriod:''),sg.place,'Altitude '+fmtN(altOf(sg,t))+' mètres',stageKmSpeech(sg)].filter(Boolean).join('. ')+'.';   // ce que seule la stèle (décorative) montre
  /* Trois niveaux (18/11/2026, demande d'Adri : « la fiche est un mur de texte ») : le titre, le chiffre-preuve en grand, les images ;
     le récit de l'étape passe derrière « Lire le parcours » (details/summary natif, refermé à chaque étape), puis les liens. */
  const f=$('#scF');$('#scFv').textContent=sg.figure||'';$('#scFu').textContent=sg.figure?(sg.figureLabel||''):'';f.hidden=!sg.figure;   // sans chiffre saisi : rien (jamais de valeur inventée)
  const l=$('#scL'),d=$('#scD');l.innerHTML=summaryHtml(sg.summary,esc);d.hidden=!l.children.length;d.open=false;   // paragraphes et retours à la ligne saisis dans l'admin conservés
  const kl=$('#scK');kl.innerHTML='';kl.hidden=true;
  const L=sg.kind==='final'?[{href:'/contact',title:sg.cta||'Écrire la suite ensemble',txt:sg.cta||'Écrire la suite ensemble'}]:sg.links.map((x,k)=>({href:x.href,title:x.title,txt:k===0&&sg.cta?sg.cta:'Fiche '+x.title})),acts=$('#scActs');   // texte du lien principal : saisi dans l'admin (sg.cta), sinon « Fiche … »
  acts.innerHTML=L.map((x,k)=>`<a class="${k?'sc-code':'sc-cta'}" href="${esc(x.href)}">${esc(x.txt)}<span aria-hidden="true"> →</span></a>`).join('');   // vrais liens : ils marchent aussi sans 3D (même liste dans #pList)
  acts.hidden=!acts.children.length;sMore.hidden=true;
  const il=$('#scI'),ims=stageImgs(sg);il.className='sc-imgs n'+ims.length;il.hidden=!ims.length;
  il.innerHTML=ims.map(x=>`<li><figure><img src="${esc(x.src)}" alt="" loading="lazy" decoding="async" width="320" height="200"><figcaption>${esc(x.title)}</figcaption></figure></li>`).join('');
  il.querySelectorAll('img').forEach(im=>im.addEventListener('error',()=>{const li=im.closest('li');if(li)li.remove();il.hidden=!il.children.length},{once:true}));   // image introuvable : l'aperçu disparaît, le reste du panneau ne bouge pas
  preloadStageImgs(STOPS.findIndex(x=>x.sg===sg));
  sCard.classList.remove('rev');void sCard.offsetWidth;sCard.classList.add('rev')}   // chorégraphie de la fiche relancée à chaque étape (CSS #stopCard.rev)
function updateCard(){
  const as=STOPS[activeStop],pr=as&&(as.proj||(activeStop===0?(blocks.find(b=>b.stopIdx===0)||{}).proj:null)),ok=!staticMode&&mapCardOK&&cardShut!==activeStop&&pr&&pr.sg&&!(rainR>HERO_A[0]&&!reduce);   // pendant la goutte héroïne, la fiche s'efface (19/11/2026)   // chaque étape a son panneau (Départ, bivouac et cairn final compris)
  const cand=!ok?-1:stopW>.9?activeStop:(stopW>.55&&cardIdx===activeStop?activeStop:-1);   // hystérésis : apparaît caméra posée, reste jusqu'au vrai départ
  if(cardShut>=0&&activeStop!==cardShut)cardShut=-1;   // on a quitté l'étape fermée : son panneau reviendra la prochaine fois
  const now=performance.now();if(cand!==updateCard.c){updateCard.c=cand;updateCard.t=now}
  const want=cand>=0&&now-updateCard.t<120?cardIdx:cand;   // arrêt d'au moins 0,12 s : le panneau suit vite, sans clignoter aux étapes survolées pendant un saut
  if(want===cardIdx)return;
  if(cardIdx>=0&&want<0&&sCard.contains(document.activeElement))plMore.focus({preventScroll:true});   // le focus ne se perd pas dans une carte qui disparaît
  cardIdx=want;if(want>=0)fillCard(pr);sCard.classList.toggle('on',want>=0);s2el.classList.toggle('card-on',want>=0)}
function shutCard(){if(cardIdx<0)return;cardShut=activeStop;const inside=sCard.contains(document.activeElement);updateCard();if(inside)plMore.focus({preventScroll:true});live.textContent='Panneau fermé. Le lien Voir la fiche reste disponible.'}
$('#scX').addEventListener('click',shutCard);
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented||TOUR.on||cardIdx<0||document.querySelector('dialog[open]')||document.querySelector('.burger[aria-expanded="true"]'))return;shutCard()},true);   // capture : passe avant l'écouteur de la visite guidée (qui l'arrête). Échap ferme le panneau d'étape (jamais pendant la visite guidée, une fenêtre ou un menu ouvert)
let lastShown=-2;
function updateUi(p){
  const sel=pinnedIdx>=0?pinnedIdx:(ptrIdx>=0?ptrIdx:(focusIdx>=0?focusIdx:-1));
  const cur=sel>=0?sel:activeStop;
  stageBtns.forEach((b,i)=>{b.setAttribute('aria-current',String(i===activeStop));b.classList.toggle('past',i<activeStop)});
  trkSet.label(activeStop);   // repère de la ligne des cairns : nom du cairn actif (« Départ », « Étape 02 »…)
  const st=STOPS[Math.max(cur,0)],t=st.proj?st.t:(cur===0?0:1);
  const alt=altAt(t),brg=bearingAt(t);
  {const sg=st.sg,nx=sg.kind==='final',href=sg.href;   // « Voir la fiche » : lien vers la première fiche liée ; au cairn final, vers Contact
   if(href){plMore.hidden=false;plMore.href=href;plMore.querySelector('.t').textContent=nx?'Écrire la suite':'Voir la fiche';plMore.querySelector('.n').textContent=' : '+(nx?'Contact':sg.links[0].title);plDock.classList.add('on-proj')}else{plMore.hidden=true;plDock.classList.remove('on-proj')}}
  if(cur!==lastShown||sceneSay){lastShown=cur;if(cur>=0){const sg=st.sg;live.textContent=(sceneSay?sceneSay+'. ':'')+[sg.label+' : '+sg.title,sg.period,sg.keyResult].filter(Boolean).join(', ')+'. '+stageKmSpeech(sg)+'.'}sceneSay=''}   // chaque changement d'étape est annoncé (#live, aria-live)
  // étiquettes
  holos.forEach(h=>{const i=+h.dataset.i;const on=(i===sel)||(sel<0&&i===activeStop);h.classList.toggle('on',on)});
  updateCard();
}
const _v=OK?new THREE.Vector3():null;
function placeHolos(){
  if(!OK)return;const w=sz(cv)[0],h=sz(cv)[1];
  holos.forEach(el=>{
    if(!el.classList.contains('on'))return;
    const bk=blocks.find(b=>b.stopIdx===+el.dataset.i);if(!bk)return;
    _v.copy(bk.holder.position);_v.y+=10;_v.project(cam);
    const x=(_v.x*.5+.5)*w,y=(-_v.y*.5+.5)*h;
    el.style.transform=`translate(${clamp(x,140,w-140).toFixed(1)}px,${clamp(y-50,110,h-150).toFixed(1)}px)`;
  });
}
function pick(){
  if(!OK||!ptr.in||!blocks.length){ptrIdx=-1;return}
  const w=sz(cv)[0],h=sz(cv)[1];
  cam.updateMatrixWorld();scene.updateMatrixWorld();
  ray.setFromCamera(new THREE.Vector2(ptr.x/w*2-1,-(ptr.y/h)*2+1),cam);
  const hit=ray.intersectObjects(blocks.filter(b=>b.vis>.1).map(b=>b.mesh),false)[0];   // un cairn masqué ne réagit pas au survol
  ptrIdx=hit?blocks.find(b=>b.mesh===hit.object).stopIdx:-1;hoverIdx=ptrIdx;   /* 01/12/2026 : le survol d'un cairn le fait réagir (sa pierre gravée se redresse vers la caméra, bk.lift) ; hoverIdx n'était jamais renseigné */
  cv.style.cursor=ptrIdx>=0?'pointer':'';
}
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top;ptr.in=true});
cv.addEventListener('pointerleave',()=>{ptr.in=false;ptrIdx=-1;hoverIdx=-1});
cv.addEventListener('click',e=>{   // toucher le bloc 3D : sur l'étape en cours, il ouvre la fiche ; sur un autre bloc, la caméra s'y rend
  const r=cv.getBoundingClientRect();ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top;ptr.in=true;pick();
  if(ptrIdx<0)return;const st=STOPS[ptrIdx];
  if(ptrIdx===activeStop&&st&&st.sg&&st.sg.href){location.assign(st.sg.href);return}   // clic sur la stèle de l'étape affichée : même destination que « Voir la fiche »
  pinnedIdx=pinnedIdx===ptrIdx?-1:ptrIdx;gotoStop(ptrIdx)});
addEventListener('keydown',e=>{if(e.key==='Escape')pinnedIdx=-1});

/* ---------- Vue statique et interface publique ---------- */
function staticView(){
  if(!inited)return;resize();updateSky(.3);
  const cx=(bx0+bx1)/2,cz=(bz0+bz1)/2,tn=Math.tan(14*Math.PI/180),hs=Math.max(900,(bz1-bz0-2*pad)*.74/tn,(bx1-bx0-2*pad)*.74/(tn*cam.aspect));camPos.set(cx,hs,cz+70);camTgt.set(cx,0,cz);   // emprise entière de la trace, dans le bandeau comme sur téléphone
 cam.position.copy(camPos);cam.lookAt(camTgt);cam.fov=28;cam.updateProjectionMatrix();
  FATS.forEach(m=>{const u=m.uniforms;u.uT.value=1;u.uTime.value=0;u.uV0.value=0;u.uV1.value=1;u.uH0.value=u.uH1.value=0});   // vue statique : toute la trace, sans aiguille
  if(ball)ball.visible=false;if(mapNdl)mapNdl.visible=false;if(mapSh)mapSh.visible=false;
  blocks.forEach(b=>{b.lift=0;b.holder.position.y=b.base});
  renderer.render(scene,cam);
}
function dynamicView(){if(!inited)return;resize()}
let inited=false;
function ensure(){if(inited||!OK)return;inited=true;initScene();resize();camPos.set(0,0,0);camTgt.set(0,0,0);first=true}
let first=true,lastT=0;
const s2Head=document.querySelector('#s2 .head'),topHdr=document.querySelector('header.top');
function textMask(){   // courbes estompées sous le texte (le surtitre, le titre et les km de la scène ; la bande du menu)
  {const now=performance.now();if(now-(textMask.t||0)<150)return;textMask.t=now}   // 01/12/2026 (fluidité) : trois lectures de mise en page par image → au plus une fois toutes les 150 ms (les rectangles bougent peu)
  const u=mat.uniforms,d=renderer.getPixelRatio(),cr=renderer.domElement.getBoundingClientRect(),H=cr.height*d;u.uFbH.value=H;u.uFe.value=48*d;
  if(s2Head){   // 23/12/2026 : un rectangle serré par ligne de texte visible (surtitre, ligne(s) du titre, km), au lieu de l'étendue des blocs
    const rg=textMask.r=textMask.r||document.createRange(),lines=[];
    for(const el of s2Head.querySelectorAll('#mapEyebrow,#h-map,#mapTot')){rg.selectNodeContents(el);
      for(const q of rg.getClientRects()){if(q.width<1||q.height<1)continue;const cy=(q.top+q.bottom)/2,L=lines.find(l=>cy>l.t&&cy<l.b);
        if(L){L.l=Math.min(L.l,q.left);L.r=Math.max(L.r,q.right);L.t=Math.min(L.t,q.top);L.b=Math.max(L.b,q.bottom)}else lines.push({l:q.left,r:q.right,t:q.top,b:q.bottom})}}
    lines.sort((a,b)=>a.t-b.t);while(lines.length>MASK_N){const z=lines.pop(),y=lines[lines.length-1];y.l=Math.min(y.l,z.l);y.r=Math.max(y.r,z.r);y.b=Math.max(y.b,z.b)}
    const px=6,py=2,M=MASK_R.value;let U=null;
    for(let i=0;i<MASK_N;i++){const l=lines[i];if(!l){M[i].set(0,0,0,0);continue}
      M[i].set((l.l-cr.left-px)*d,H-(l.b-cr.top+py)*d,(l.r-cr.left+px)*d,H-(l.t-cr.top-py)*d);
      U=U?U.set(Math.min(U.x,M[i].x),Math.min(U.y,M[i].y),Math.max(U.z,M[i].z),Math.max(U.w,M[i].w)):M[i].clone()}
    if(U)u.uMask.value.copy(U);else u.uMask.value.set(0,0,0,0);
  }
  FATMASK.uMask.value.copy(u.uMask.value);FATMASK.uFe.value=u.uFe.value;
  u.uHdr.value=topHdr?Math.max(0,(topHdr.getBoundingClientRect().bottom-cr.top)*d):0;
}
/* intensité de la pluie avant la séquence (19/11/2026) : nulle avant l'avant-dernier cairn, bruine (30 %) à son arrivée, puis de plus en plus forte
   jusqu'au dernier cairn (100 %) ; continue, donc cohérente quand on avance comme quand on recule */
function stormK(l){const nS=STOPS.length;if(nS<2)return 0;let i2=nS-2;while(i2>0&&STOPS[i2].sg&&STOPS[i2].sg.kind==='bivouac')i2--;   // avant-dernier vrai cairn (le bivouac n'est qu'un petit marqueur)
  const c2=(STOPS[i2].a+STOPS[i2].b)/2,c1=(STOPS[nS-1].a+STOPS[nS-1].b)/2;return sm(c2-.05,c2,l)*lerp(.45,1,sm(c2,c1,l))}
function update(l,dt,intro,rain=0,drizzle=0){
  if(!inited)return;
  /* Étape 03 (01/12/2026) : déformation très légère du terrain pendant les transitions : à l'arrivée de la plongée (p .262 → .31) une onde de relief part
     du départ de la trace et traverse la carte ; à chaque arrivée sur un cairn, une onde plus faible part de lui (≈ 4 s). Les courbes de niveau la suivent. Rien sous mouvement réduit. */
  {const u=mat.uniforms.uWv.value,cs=mat.uniforms.cstep.value;if(reduce||staticMode)u.w=0;else if(mapArrK<1){const p0=curve.getPointAt(0);u.set(p0.x,p0.z,mapArrK*RFAR*1.15,cs*.9*sm(0,.12,mapArrK)*(1-sm(.7,1,mapArrK)))}
   else if(mWave){const age=tNow-mWave.t;u.set(mWave.x,mWave.z,age*RFAR*.3,age>4.5?0:cs*.45*Math.exp(-age*.8)*sm(0,.15,age))}else u.w=0}
  mat.uniforms.uT.value=tNow;mat.uniforms.uBr.value=reduce||staticMode||paused?0:.08*sm(.05,.15,l);   // respiration des courbes : jamais pendant la plongée (raccord exact avec le verre du cadran), ni en mouvement réduit
  mat.uniforms.uLineK.value=1-sm(.35,.95,rain);   // sous la pluie du dernier cairn, les courbes de niveau pâlissent au lieu de disparaître d'un coup
  textMask();
  rainR=staticMode?0:rain;
  const iL=1-sm(STOPS[0].a,(STOPS[0].a+STOPS[0].b)/2,l);   // la vue de dessus (alignée sur le verre) ne dure que l'instant de la plongée : en arrivant au Départ, la caméra s'incline et cadre son cairn comme aux autres étapes (18/11/2026 : avant, elle restait de dessus tout le Départ et le cairn passait sous la fiche)
  updateSky(l);rig(l,dt,first||iL>0,iL);first=false;
  {const tt=param(l),k=Math.round(kmAt(tt)),g=Math.round(gainAtT(tt)/10);if(k!==totK||g!==totG){totK=k;totG=g;odoSet(kmAt(tt),Math.round(gainAtT(tt)/10)*10)}}   /* sous le titre : kilomètre et dénivelé cumulés évoluent avec l'avancée sur la trace */
  pick();updateUi(l);
  {const end=blocks.find(x=>x.t>=1),act=blocks.find(x=>x.stopIdx===activeStop),dz=0,hv=staticMode||!end||act!==end?0:stopW,bk=rainR>0?end:(act||end);if(bk)rainStep(rainR,dt,bk,dz,hv);if(rainR<=0&&dz<=0&&hv<=0)rainHide()}   // bruine : quelques gouttes autour du cairn affiché, avant l'averse du dernier
  warmAhead();refractPass();renderer.render(scene,cam);placeHolos();
}
/* Préchauffage des cairns à venir. Un cairn (pierre gravée 768×576, galets, ombre, perle) n'est envoyé au GPU et ses shaders compilés qu'au premier rendu où il est visible ET dans le champ de la caméra :
   sans ça, tout se paie en un saut d'image au moment où le cairn apparaît (sensation de « chargement » en arrivant sur un projet). Ici, à l'arrêt sur l'étape n, on fait dessiner les cairns n+1 et n+2
   (WARM_AHEAD), un seul par image, dans un coin de 1 px (scissor) que le rendu normal recouvre aussitôt après. Les cairns restent masqués : visibilité et culling sont rétablis juste après. */
const WARM_AHEAD=2;
const REF={rt:null,sz:new THREE.Vector2()};
function refractPass(){
  const W=RAIN.water,hd=HERO&&HERO.G.visible?HERO.drop:null,im=RAIN.drops&&RAIN.drops.im,need=!reduce&&!staticMode&&heroW>.02&&((hd&&hd.visible)||(HERO&&HERO.splash.spl.visible)||(((im&&im.count>0)||(RV.im&&RV.im.count>0))&&W.uK.value>.01));
  W.uRefK.value=need?1:0;if(!need)return;
  renderer.getDrawingBufferSize(REF.sz);const w=Math.max(2,REF.sz.x>>1),h=Math.max(2,REF.sz.y>>1);
  if(!REF.rt){REF.rt=new THREE.WebGLRenderTarget(w,h);W.uBg.value=REF.rt.texture}else if(REF.rt.width!==w||REF.rt.height!==h)REF.rt.setSize(w,h);
  W.uRes.value.copy(REF.sz);try{W.uBgC.value.setStyle(pal['--bg'])}catch(e){}
  const nd=HERO&&HERO.ndl,ndv=nd?nd.visible:false;if(nd)nd.visible=false;const hv=hd?hd.visible:false,iv=im?im.visible:false,rv=RV.im?RV.im.visible:false,sv=HERO?HERO.splash.spl.visible:false;if(HERO)HERO.splash.spl.visible=false;if(hd)hd.visible=false;if(im)im.visible=false;if(RV.im)RV.im.visible=false;
  try{renderer.setRenderTarget(REF.rt);renderer.clear();renderer.render(scene,cam)}finally{renderer.setRenderTarget(null)}
  if(nd)nd.visible=ndv;if(hd)hd.visible=hv;if(im)im.visible=iv;if(RV.im)RV.im.visible=rv;if(HERO)HERO.splash.spl.visible=sv}
function warmAhead(){
  if(staticMode||!OK||!inited||stopW<.9)return;   // seulement caméra posée sur une étape, jamais en plein mouvement
  let bk=null;blocks.forEach(b=>{if(!b.warm&&b.stopIdx>activeStop&&b.stopIdx<=activeStop+WARM_AHEAD&&(!bk||b.stopIdx<bk.stopIdx))bk=b});
  if(!bk)return;bk.warm=true;
  const saved=[];[bk.holder,bk.cairn,bk.shadow,bk.bead].forEach(o=>o&&o.traverse(c=>{saved.push([c,c.visible,c.frustumCulled]);c.visible=true;c.frustumCulled=false}));
  try{renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);renderer.render(scene,cam)}catch(e){}
  try{renderer.setScissorTest(false)}catch(e){}
  saved.forEach(([c,v,f])=>{c.visible=v;c.frustumCulled=f});
}
function sizeIt(){if(inited)resize()}
function setQuality(){if(inited){renderer.setPixelRatio(Math.min(devicePixelRatio,QDPR()));resize()}}
function stopPs(){return STOPS.map(s=>({p:PC0+PCW*(s.a+s.b)/2,name:s.name}))}
return {ensure,update,resize:sizeIt,sleep(){if(inited&&OK)renderer.setSize(1,1,false)},staticView,dynamicView,setQuality,stopPs,steleShot,heroLink,topoInfo(){buildTerrain();return {heightAt:terrainAt,x0:C0.x,z0:C0.z,gy0:terrainAt(C0.x,C0.z),hx:hd.x,hz:hd.z,cstep:20*SC*EX,rfin:RFIN,kappa:KAPPA,hmin,hmax}},dispose(){if(inited)try{renderer.forceContextLoss();renderer.dispose()}catch(e){}}};

})();

/* ---------- Calage de l'aiguille ---------- */
function finishLoad(){
  if(loaded)return;
  try{localStorage.setItem('asc-seen','1')}catch(e){}
  loaded=true;
  (window.requestIdleCallback||(f=>setTimeout(f,1500)))(()=>{try{topoEnsure()}catch(e){}},{timeout:5000});   // relief du cadran construit au repos (L7)
  nRot=((nRot%TAU)+TAU)%TAU;if(nRot>Math.PI)nRot-=TAU;nVel=-2.2;
  live.textContent='Boussole calée sur le nord. Faites défiler pour explorer.';
  gotoHash();
}
/* Lien profond depuis les pages (`/#equiper`, `/#ascension`, `/#randonneur`, `/#bivouac`) : le menu des pages et ceux de l'accueil
   mènent aux mêmes scènes. Ouvre directement la scène, sans animation de défilement (mouvement réduit respecté d'office). */
function gotoHash(){
  const h=decodeURIComponent(location.hash.slice(1));
  const b=h&&document.querySelector('#railNav button[data-h="'+h+'"]');if(!b)return;
  if(staticMode)staticGo(b.dataset.s,b.dataset.h);
  else jumpTo(parseFloat(b.dataset.p));
}
/* Chargement progressif : chaque scène 3D (et la chaussure de 1 Mo) n'est préparée qu'à l'approche de sa scène,
   pendant un temps libre du navigateur ; un saut direct par le menu la prépare à l'arrivée (ensure() dans draw). */
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:800}):f=>setTimeout(f,60);
const PREWARM=[[.17,()=>PARC],[.44,()=>SHOE],[.70,()=>CAMP]];const warmed=new Set();
function prewarm(p){
  PREWARM.forEach(([at,get],i)=>{if(p>=at&&!warmed.has(i)){warmed.add(i);idle(()=>{try{get().ensure()}catch(e){}})}});
}

/* ---------- Démarrage ---------- */
initAurora();if(!THREE_OK)initWater();
if(THREE_OK)initThree();
applyQuality();
layoutTools();sizeThree();sizePuddle();
if(staticMode){setStatic(true);loaded=true;gotoHash()}
else{setVisible(S[0],1);root.classList.toggle('hero-split',LAY.sx>0);lenisSet(true)}   // le premier écran garde sa place et sa visibilité jusqu'au premier rendu 3D (parfois long)
let fpsEma=.016,slowT=0;
function frame(ts){
  if(DEAD)return;
  const dt=Math.min(.05,(ts-last)/1000);last=ts;
  fpsEma+=(dt-fpsEma)*.05;
  if(loaded&&!staticMode&&!document.hidden&&ts-loadT0>LOAD_MS+4000){
    if(fpsEma>.03)slowT+=dt;else slowT=Math.max(0,slowT-dt*.5);
    if(slowT>2.5&&QC.tier<2){QC.tier++;applyQuality();slowT=0;fpsEma=.016;ecoSync()}   // la page ralentit : on allège
  }
  if(!paused)tNow+=dt;
  if(!loaded&&ts-loadT0>=LOAD_MS)finishLoad();
  if(!staticMode){
    if(lenis)lenis.raf(ts);   // avant la lecture de scrollY
    const pr=loaded?warp(clamp(scrollY/Math.max(1,maxScroll()))):0;
    pRate+=((cine?20:lenis?14:9)-pRate)*(1-Math.exp(-dt*6));   /* amortissement (27/11/2026) : taux qui glisse vers 20/s pendant une transition, 9/s sinon, sans bascule d'une image à l'autre */
    if(Math.abs(pr-pS)>.5)pS=pr;else pS+=(pr-pS)*(1-Math.exp(-dt*pRate));   // pendant une transition (déjà lissée), la scène suit le défilement presque sans retard
    draw(pS,dt);updateExtras(pS,pr);stepSounds(pS);
    if(soundOn&&windG&&tNow-lastWind>.3){lastWind=tNow;windG.gain.setTargetAtTime(.16*(1-.9*sm(.8,.9,pS)),actx.currentTime,.3)}
  }
  if(!readyMk){readyMk=true;root.classList.add('loop-ready');   /* 02/12/2026 : première image dessinée → fin de l'indicateur de progression du hero (.hload) */
    if(window.__loopTour){window.__loopTour=0;root.classList.remove('tour-wait');if(!staticMode){finishLoad();startTour()}}   // « Explorer le portfolio » cliqué pendant le chargement : la visite part maintenant
    else if(location.hash.length>1&&!loaded)finishLoad()}   // lien profond (ou « Voir les réalisations » cliqué pendant le chargement) : la scène s'ouvre sans attendre le calage
  requestAnimationFrame(frame);
}
let readyMk=false;
requestAnimationFrame(t=>{last=t;loadT0=t;frame(t)});

  return {destroy(){
    DEAD=true;lenisSet(false);__ac.abort();__ivs.forEach(clearInterval);
    try{if(renderer){renderer.forceContextLoss();renderer.dispose()}}catch(e){}
    try{PARC.dispose();SHOE.dispose();CAMP.dispose()}catch(e){}
    try{const g=auroraCv.getContext('webgl'),ext=g&&g.getExtension('WEBGL_lose_context');if(ext)ext.loseContext()}catch(e){}
    try{if(actx&&actx.close)actx.close()}catch(e){}
    root.style.overflow='';document.body.removeAttribute('data-q');document.body.classList.remove('static','light');
  }};
}
