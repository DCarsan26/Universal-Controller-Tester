// Out of Control! · Chispa, la técnica encogida, y sus armas hechas con repuestos.
// Esqueleto simple por grupos; los brazos se resuelven con cinemática inversa hacia las empuñaduras.
import{T,cl,lerp,ang,TAU,rnd,suav,material,pieza,junta,tubo,caja,cil,torno}from'./base.js?v=2.0';
const esf=(r=1,a=14,b=10)=>new T.SphereGeometry(r,a,b),cap=(r,l,s=10)=>new T.CapsuleGeometry(r,l,4,s);
const OV='#f2a516',OV2='#c97a0c',NEG='#1b1c20',PIEL='#b87850',PELO='#e8431f',MOR='#6a34a8',BOTA='#3a2a22',HUE='#ece2c4',MET='#a9b0b4';
const V3=T.Vector3,AB=new V3(0,-1,0),t1=new V3,t2=new V3,t3=new V3,t4=new V3,q0=new T.Quaternion;

export const ARMAS=[
  {id:'smg',n:'La Zumbadora',d:'Subfusil de ráfaga continua',cad:.072,dano:10,carg:48,rec:1.45,disp:.013,flor:.045,fov:43,dist:2.35,auto:true,pata:.0065},
  {id:'esc',n:'La Rompeplacas',d:'Escopeta de corredera',cad:.86,dano:15,perd:11,carg:8,rec:.44,porUno:true,disp:.08,mira:.048,fov:51,dist:2.9,pata:.085},
  {id:'cau',n:'El Cautín',d:'Descarga cargada que atraviesa',cad:.55,dano:120,carg:4,rec:1.7,disp:0,fov:36,dist:3.1,carga:.8,pata:.05}];

/* ── armas: la empuñadura está en el origen y el cañón apunta a -z ── */
function zumbadora(m,mm){const g=new T.Group(),b=[],k=[];
  b.push(pieza(caja(.13,.2,.62,.03),'#26282d',[0,.09,-.16]),pieza(caja(.1,.07,.5,.02),'#34373d',[0,.215,-.2]),pieza(caja(.075,.24,.1,.02),NEG,[0,-.08,.02],[.28,0,0]),pieza(caja(.02,.05,.14,.01,1),'#3d4147',[0,-.02,-.1]));
  // cargador curvo, envuelto en cinta verde
  for(let i=0;i<4;i++)b.push(pieza(caja(.085,.13,.13,.02),i%2?'#2f6e3f':'#2a5f37',[0,-.08-.1*i,-.27-.022*i*i],[.1+i*.12,0,0]));b.push(pieza(caja(.092,.05,.14,.015),'#e3c51d',[0,-.17,-.292],[.24,0,0]));
  // culata de alambre y puño delantero, un potenciómetro
  k.push(pieza(tubo([[.045,.16,.12],[.05,.17,.36],[.05,.02,.42],[0,-.03,.42],[-.05,.02,.42],[-.05,.17,.36],[-.045,.16,.12]],.014,24,6),MET));b.push(pieza(cil(.045,.05,.2,12),'#7b2fa0',[0,-.08,-.5]),pieza(cil(.052,.052,.03,12),HUE,[0,-.19,-.5]));
  // cañón con camisa perforada, bobina de cobre y miras
  k.push(pieza(cil(.034,.034,.62,12),'#6f767b',[0,.1,-.74],[Math.PI/2,0,0]));for(let i=0;i<9;i++)k.push(pieza(new T.TorusGeometry(.055,.013,6,16),'#c77b35',[0,.1,-.5-i*.03]));for(let i=0;i<5;i++)k.push(pieza(new T.TorusGeometry(.05,.016,6,14),'#8b9297',[0,.1,-.82-i*.05]));k.push(pieza(cil(.05,.042,.12,12),'#3b3f44',[0,.1,-1.08],[Math.PI/2,0,0]));
  b.push(pieza(caja(.02,.17,.03,.005,1),NEG,[0,.22,-.92]),pieza(esf(.013,8,6),'#b6f02c',[0,.315,-.92],[0,0,0],1,2),pieza(caja(.055,.06,.03,.01,1),NEG,[0,.275,.05]),pieza(esf(.02,8,6),'#ff3a24',[.068,.14,-.02],[0,0,0],1,1.5),pieza(caja(.015,.05,.12,.005,1),HUE,[.068,.09,-.2]));
  const cal=new T.Mesh(cil(.036,.036,.34,12).rotateX(Math.PI/2).translate(0,.1,-.95),new T.MeshBasicMaterial({color:'#ff5a14',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));
  const a=new T.Mesh(junta(b),m),c=new T.Mesh(junta(k),mm);a.castShadow=c.castShadow=true;g.add(a,c,cal);return{g,cal,izq:new V3(0,-.1,-.5),der:new V3(0,-.06,.03),boca:new V3(0,.1,-1.17),exp:new V3(.09,.16,-.1),funda:[.27,-.02,.47,-.42,.9,.05,.86]}}
function rompeplacas(m,mm){const g=new T.Group(),b=[],k=[];
  // culata de madera con cinta aisladora
  const f=new T.Shape();f.moveTo(0,.1);f.lineTo(.18,.12);f.lineTo(.58,.02);f.lineTo(.6,-.2);f.lineTo(.5,-.2);f.lineTo(.2,-.03);f.lineTo(.06,-.2);f.lineTo(-.04,-.17);f.lineTo(0,0);b.push(pieza(new T.ExtrudeGeometry(f,{depth:.06,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2,steps:1}).translate(0,0,-.03).rotateY(-Math.PI/2),'#7a4420'));
  b.push(pieza(caja(.1,.25,.045,.01,1),'#17181b',[0,-.085,.6],[.02,0,0]),pieza(caja(.095,.16,.08,.02),'#1f2126',[0,.0,.34],[-.2,0,0]),pieza(caja(.098,.15,.05,.02),'#2557c0',[0,.02,.25],[-.2,0,0]));
  k.push(pieza(caja(.12,.2,.46,.03),'#565c61',[0,.1,-.2]),pieza(caja(.05,.012,.2,.004,1),'#23262a',[.05,.17,-.2]));
  // dos tubos: cañón ancho y depósito, unidos por abrazaderas
  k.push(pieza(cil(.058,.058,.95,16,true),'#7d858a',[0,.15,-.88],[Math.PI/2,0,0]),pieza(cil(.066,.062,.09,16),'#3a3e43',[0,.15,-1.33],[Math.PI/2,0,0]),pieza(cil(.043,.043,.06,12),'#08090a',[0,.15,-1.355],[Math.PI/2,0,0]),pieza(cil(.045,.045,.8,14),'#9aa1a5',[0,.045,-.8],[Math.PI/2,0,0]),pieza(cil(.05,.05,.05,14),'#c77b35',[0,.045,-1.2],[Math.PI/2,0,0]));for(const z of[-.52,-1.14])k.push(pieza(caja(.15,.22,.045,.015),'#3a3e43',[0,.1,z]));
  k.push(pieza(tubo([[0,0,-.06],[0,-.08,-.04],[0,-.09,-.14],[0,0,-.17]],.011,12,5),'#3a3e43'));b.push(pieza(esf(.015,8,6),'#ff7a1f',[0,.225,-1.3],[0,0,0],1,1.6));
  // cartuchos de repuesto al costado
  for(let i=0;i<5;i++){b.push(pieza(cil(.022,.022,.11,8),'#d01c1c',[-.085,.12,-.05-i*.055]),pieza(cil(.024,.024,.04,8),'#d6a13a',[-.085,.05,-.05-i*.055],[0,0,0],1,.05))}
  const co=new T.Group(),cm=[pieza(cil(.072,.072,.27,14),'#8a4d22',[0,.045,0],[Math.PI/2,0,0])];for(let i=0;i<6;i++)cm.push(pieza(new T.TorusGeometry(.073,.008,5,14),'#4b2710',[0,.045,-.1+i*.04]));const cc=new T.Mesh(junta(cm),m);cc.castShadow=true;co.add(cc);co.position.z=-.72;
  const a=new T.Mesh(junta(b),m),c=new T.Mesh(junta(k),mm);a.castShadow=c.castShadow=true;g.add(a,c,co);return{g,co,izq:new V3(0,-.01,-.72),der:new V3(0,-.06,.05),boca:new V3(0,.15,-1.42),exp:new V3(.09,.17,-.2),funda:[-.3,-.12,.44,.46,.88,.04,.84]}}
function cautin(m,mm){const g=new T.Group(),b=[],k=[];
  b.push(pieza(cil(.062,.075,.5,14),'#ff6a13',[0,.05,-.06],[Math.PI/2,0,0]),pieza(cil(.08,.08,.05,14),NEG,[0,.05,-.33],[Math.PI/2,0,0]),pieza(caja(.075,.2,.1,.02),NEG,[0,-.09,.03],[.25,0,0]),pieza(cil(.05,.05,.16,10),NEG,[0,-.07,-.42]),pieza(caja(.1,.1,.18,.02),'#2f6e3f',[0,.15,-.06]),pieza(esf(.02,8,6),'#ffb21f',[.03,.21,-.02],[0,0,0],1,1.6),pieza(esf(.02,8,6),'#ffb21f',[-.03,.21,-.02],[0,0,0],1,1.6));for(let i=0;i<4;i++)b.push(pieza(new T.TorusGeometry(.07,.008,5,14),'#a83e06',[0,.05,.1-i*.08]));
  k.push(pieza(cil(.036,.05,.62,14),'#b9bfc2',[0,.05,-.66],[Math.PI/2,0,0]),pieza(cil(.05,.05,.06,14),'#7c8489',[0,.05,-.96],[Math.PI/2,0,0]));for(let i=0;i<5;i++)k.push(pieza(new T.TorusGeometry(.052,.01,6,14),'#7c8489',[0,.05,-.42-i*.05]));
  const pu=new T.Mesh(new T.ConeGeometry(.034,.3,12).rotateX(-Math.PI/2).translate(0,.05,-1.13),new T.MeshStandardMaterial({color:'#c08a4a',metalness:.9,roughness:.35,emissive:'#ff5a14',emissiveIntensity:.25}));
  const a=new T.Mesh(junta(b),m),c=new T.Mesh(junta(k),mm);a.castShadow=c.castShadow=true;g.add(a,c,pu);return{g,pu,izq:new V3(0,-.08,-.42),der:new V3(0,-.06,.04),boca:new V3(0,.05,-1.3),exp:new V3(.09,.1,-.1),funda:[-.27,.62,.24,-.12,-.98,.1,.86]}}

/* ── cuerpo ── */
export function chispa(S){
  const m=material({roughness:.62}),mb=material({roughness:.3,metalness:.25}),mm=material({roughness:.3,metalness:1}),raiz=new T.Group(),cad=new T.Group(),tor=new T.Group(),cab=new T.Group();S.add(raiz);raiz.add(cad);cad.add(tor);tor.add(cab);cad.position.y=.86;const M=(l,mt=m)=>{const o=new T.Mesh(junta(l),mt);o.castShadow=o.receiveShadow=true;return o};
  // caderas y cinturón con herramientas
  cad.add(M([pieza(cap(.17,.1),OV,[0,-.02,0],[0,0,Math.PI/2],[1,1,.85]),pieza(new T.TorusGeometry(.2,.032,8,22),'#4a2c18',[0,.07,0],[Math.PI/2,0,0],[1.05,.88,1.5]),pieza(caja(.1,.09,.035,.015),'#d6a13a',[0,.07,-.185]),pieza(caja(.11,.15,.08,.02),'#4a2c18',[.24,-.02,.03]),pieza(cil(.018,.018,.2,8),'#c4161c',[.25,.08,.02]),pieza(cil(.012,.012,.18,8),MET,[.22,.1,.05]),pieza(caja(.1,.12,.07,.02),'#4a2c18',[-.24,-.01,.02]),pieza(torno([[.05,0],[.055,.06],[.03,.075]],12),'#c77b35',[-.25,.05,.02])]));
  // torso: overol, tirantes, bandolera de fusibles
  const t=[pieza(cap(.185,.2,14),HUE,[0,.27,0],[0,0,0],[1.06,1,.8]),pieza(cap(.192,.1,14),OV,[0,.18,0],[0,0,0],[1.05,1,.82]),pieza(caja(.24,.2,.05,.03),OV,[0,.32,-.135],[-.05,0,0]),pieza(caja(.12,.08,.02,.01),OV2,[0,.31,-.165],[-.05,0,0]),pieza(caja(.055,.28,.03,.012),OV,[-.1,.42,-.125],[.28,0,.08]),pieza(caja(.055,.28,.03,.012),OV,[.1,.42,-.125],[.28,0,-.08]),pieza(esf(.018,8,6),'#d6a13a',[-.09,.4,-.158]),pieza(esf(.018,8,6),'#d6a13a',[.09,.4,-.158]),pieza(cil(.06,.075,.09,10),PIEL,[0,.53,0]),pieza(new T.TorusGeometry(.08,.034,7,16),MOR,[0,.5,0],[Math.PI/2+.15,0,0],[1.15,1.1,1.3]),pieza(new T.ConeGeometry(.07,.2,5),MOR,[.05,.43,.16],[2.7,0,.2])];
  for(let i=0;i<8;i++){const k=i/7,x=lerp(-.17,.18,k),y=lerp(.49,.13,k),z=-.17-.025*Math.sin(k*Math.PI);t.push(pieza(cil(.016,.016,.075,8),'#d9f2ff',[x,y,z],[.1,0,.6],1,.1),pieza(cil(.018,.018,.018,8),MET,[x-.022,y+.032,z],[.1,0,.6]),pieza(cil(.018,.018,.018,8),MET,[x+.022,y-.032,z],[.1,0,.6]))}t.push(pieza(tubo([[-.2,.52,-.08],[-.08,.41,-.18],[.08,.24,-.185],[.21,.09,-.1]],.022,14,6),'#4a2c18'));
  tor.add(M(t));
  // mochila: una batería de 9 V, con sus bornes y el cable al arma
  tor.add(M([pieza(caja(.36,.46,.2,.035,3),'#15161a',[0,.28,.27]),pieza(caja(.366,.16,.206,.035,3),'#c4161c',[0,.4,.27]),pieza(caja(.28,.05,.01,.004,1),HUE,[0,.4,.377]),pieza(caja(.16,.09,.01,.004,1),'#ffd21f',[0,.24,.372]),pieza(caja(.06,.36,.05,.02),'#4a2c18',[-.13,.28,.15]),pieza(caja(.06,.36,.05,.02),'#4a2c18',[.13,.28,.15])],mb));tor.add(M([pieza(torno([[.055,0],[.055,.05],[.04,.06],[.04,.035],[0,.035]],12),MET,[-.09,.51,.27]),pieza(new T.CylinderGeometry(.07,.06,.05,6),MET,[.09,.535,.27])],mm));
  // cabeza: pelo electrizado y antiparras de soldar
  const c=[pieza(esf(.205,20,16),PIEL,[0,.2,0],[0,0,0],[.95,1.06,.98]),pieza(esf(.03,8,6),'#a5673f',[0,.17,-.205]),pieza(caja(.08,.014,.01,.004,1),'#6a2f22',[.012,.1,-.185],[0,0,.14]),pieza(esf(.035,8,6),PIEL,[-.195,.18,0]),pieza(esf(.035,8,6),PIEL,[.195,.18,0]),pieza(caja(.07,.018,.012,.004,1),'#3a1a10',[-.08,.315,-.19],[0,.2,-.18]),pieza(caja(.07,.018,.012,.004,1),'#3a1a10',[.08,.315,-.19],[0,-.2,.18]),pieza(new T.TorusGeometry(.2,.022,7,22),NEG,[0,.235,0],[Math.PI/2+.06,0,0],[1,1.03,1.5])];
  for(const s of[-1,1])c.push(pieza(cil(.078,.084,.07,16),NEG,[s*.085,.232,-.2],[Math.PI/2,0,0]),pieza(new T.TorusGeometry(.074,.012,6,18),'#c77b35',[s*.085,.232,-.238]),pieza(cil(.064,.064,.012,16),'#54e8d8',[s*.085,.232,-.238],[Math.PI/2,0,0],1,.55),pieza(esf(.012,6,5),'#ffffff',[s*.085-.022,.256,-.246],[0,0,0],1,.8));
  c.push(pieza(esf(.212,18,12),PELO,[0,.245,.025],[0,0,0],[1.02,1.03,1.02]));const pu=[[0,1,-.25,.3],[.35,.95,-.1,.27],[-.35,.95,-.1,.29],[0,1,.35,.32],[.6,.75,.2,.26],[-.6,.75,.2,.27],[.35,.8,.6,.28],[-.35,.8,.6,.27],[0,.6,.9,.27],[.7,.35,.55,.24],[-.7,.35,.55,.25],[.3,.2,.95,.24],[-.3,.2,.95,.23],[.75,.55,-.2,.22],[-.75,.55,-.2,.22],[0,-.1,1,.2],[.17,1,.12,.36],[-.2,1,.15,.33]];
  for(const[x,y,z,l]of pu){const d=new V3(x,y,z).normalize(),q=new T.Quaternion().setFromUnitVectors(new V3(0,1,0),d),e=new T.Euler().setFromQuaternion(q);c.push(pieza(new T.ConeGeometry(.062,l,6),l>.31?'#ffb21f':l>.265?'#ff6a24':PELO,[d.x*(.17+l/2),.25+d.y*(.17+l/2),.025+d.z*(.17+l/2)],[e.x,e.y,e.z]))}
  cab.position.y=.57;cab.add(M(c));
  // extremidades
  const seg=(l,mt)=>M(l,mt),brazo=s=>{const a=new T.Group(),b=new T.Group();a.add(seg([pieza(cap(.062,.2),HUE,[0,-.13,0]),pieza(esf(.082,12,9),HUE,[0,-.01,0]),pieza(cil(.07,.066,.05,12),OV2,[0,-.2,0])]));b.add(seg([pieza(cap(.05,.2),PIEL,[0,-.12,0]),pieza(cil(.066,.06,.12,12),'#e0561a',[0,-.2,0]),pieza(esf(.062,12,9),'#e0561a',[0,-.285,0],[0,0,0],[.9,1.1,1]),pieza(cap(.018,.05,6),'#e0561a',[s*-.04,-.3,-.04],[-.6,0,0])]));tor.add(a,b);a.position.set(s*.235,.44,0);return{a,b,s}};const bd=brazo(1),bi=brazo(-1);
  const pierna=s=>{const a=new T.Group(),b=new T.Group();a.position.set(s*.105,-.06,0);a.add(seg([pieza(cap(.092,.2),OV,[0,-.18,0]),pieza(caja(.05,.1,.08,.02),OV2,[s*.085,-.16,0])]));b.position.y=-.37;b.add(seg([pieza(cap(.075,.18),OV,[0,-.12,0]),pieza(caja(.12,.12,.06,.03),NEG,[0,-.01,-.075]),pieza(cil(.088,.08,.16,12),BOTA,[0,-.3,0]),pieza(caja(.15,.12,.29,.045,3),BOTA,[0,-.385,-.045]),pieza(caja(.16,.035,.3,.012,1),NEG,[0,-.435,-.045]),pieza(new T.TorusGeometry(.084,.012,6,14),'#d6a13a',[0,-.24,0],[Math.PI/2,0,0])]));a.add(b);cad.add(a);return{a,b}};const pd=pierna(1),pi=pierna(-1);
  // escudo: una burbuja con patrón de panal
  const esc=new T.Mesh(new T.IcosahedronGeometry(1.35,3),new T.MeshBasicMaterial({color:'#3ab8ff',transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending,fog:false})),mal=new T.Mesh(new T.IcosahedronGeometry(1.36,2),new T.MeshBasicMaterial({color:'#8fe0ff',wireframe:true,transparent:true,opacity:.22,depthWrite:false,fog:false}));const es=new T.Group();es.add(esc,mal);es.position.y=1;es.visible=false;raiz.add(es);
  const armas=[zumbadora(m,mm),rompeplacas(m,mm),cautin(m,mm)];armas.forEach(a=>{tor.add(a.g);const f=a.funda;a.fp=new V3(f[0],f[1],f[2]);a.fq=new T.Quaternion().setFromUnitVectors(new V3(0,0,-1),new V3(f[3],f[4],f[5]).normalize());a.fs=f[6]});const cable=new T.Mesh(new T.BufferGeometry(),mb);tor.add(cable);
  // brazo de dos huesos: del hombro a la mano, con el codo hacia el polo dado
  const L1=.27,L2=.29,ik=(b,meta,px,py,pz)=>{const o=b.a.position;t1.subVectors(meta,o);let d=t1.length();const mx=L1+L2-.004;if(d>mx){t1.multiplyScalar(mx/d);d=mx}t2.copy(t1).divideScalar(d);const x=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-x*x));t3.set(px,py,pz);t3.addScaledVector(t2,-t3.dot(t2)).normalize();t4.copy(t2).multiplyScalar(x).addScaledVector(t3,h);b.a.quaternion.setFromUnitVectors(AB,t3.copy(t4).normalize());b.b.position.copy(o).add(t4);b.b.quaternion.setFromUnitVectors(AB,t3.copy(t1).sub(t4).normalize())};
  const P={arma:0,sal:0,ret:0,sube:0,act:0,peso:0,aire:0,dolor:0,respira:0,ladeo:0,cal:0},mo=new V3,ma=new T.Matrix4,ey=new T.Euler();
  return{raiz,esc:es,armas,P,
    // punta del cañón y ventana de expulsión, en el mundo
    boca(v){const a=armas[P.arma];return a.g.localToWorld(v.copy(a.boca))},expulsa(v){const a=armas[P.arma];return a.g.localToWorld(v.copy(a.exp))},
    // e: estado del jugador en este cuadro
    pose(dt,e){const k=(v)=>Math.min(1,v*dt);P.respira+=dt;P.act=lerp(P.act,e.activo?1:0,k(e.activo?18:7));P.aire=lerp(P.aire,e.suelo?0:1,k(12));P.dolor=Math.max(0,P.dolor-dt*3);P.ret=Math.max(0,P.ret-dt*(P.arma===1?5.2:13));P.cal=Math.max(0,P.cal-dt*.45);
      raiz.position.set(e.x,e.y,e.z);const sp=Math.hypot(e.vx,e.vz),mov=cl(sp/5.5,0,1.35),R=raiz.rotation;R.order='YXZ';
      if(e.rueda>0){const u=1-e.rueda/e.durR;R.y=Math.atan2(-e.rx,-e.rz);cad.rotation.set(-u*TAU,0,0);cad.position.y=.5+Math.sin(u*Math.PI)*.18;tor.rotation.set(-1.1,0,0);for(const q of[pd,pi]){q.a.rotation.set(1.9,0,0);q.b.rotation.set(-2.2,0,0)}cab.rotation.set(-.7,0,0)}
      else{cad.rotation.x=0;R.y=e.pies;const f=e.fase,co=e.corre?1.15:.85,at=e.atras?-1:1,sn=Math.sin(f)*mov*co*at,cs=Math.cos(f)*mov*at,ai=P.aire;
        pd.a.rotation.set(lerp(sn*.95,.75,ai),0,.04);pi.a.rotation.set(lerp(-sn*.95,.2,ai),0,-.04);pd.b.rotation.x=lerp(-Math.max(0,cs)*1.25-.08,-1.35,ai);pi.b.rotation.x=lerp(-Math.max(0,-cs)*1.25-.08,-.7,ai);
        cad.position.y=.86+Math.abs(Math.cos(f))*.05*mov-mov*.035-.05*P.act*(1-ai)+Math.sin(P.respira*2.1)*.006;cad.rotation.z=Math.sin(f)*.045*mov;cad.rotation.y=Math.sin(f)*.09*mov;P.ladeo=lerp(P.ladeo,cl(ang(e.yaw-e.pies),-1.35,1.35),k(16));
        tor.rotation.order='YXZ';tor.rotation.y=P.ladeo-cad.rotation.y*1.6-P.act*.3;tor.rotation.x=-(e.corre?.3:.1)*mov*(1-P.act)-.05+P.dolor*.35+(P.arma===1?P.ret*.2:0)*1+cl(e.pitch,-.7,.7)*.35*P.act;tor.rotation.z=-cad.rotation.z*1.3;cab.rotation.order='YXZ';cab.rotation.set(-tor.rotation.x*.75+cl(e.pitch,-.8,.8)*.5*(1-P.act*.4),P.act*.28+(1-P.act)*Math.sin(P.respira*.7)*.12*(1-Math.min(1,mov)),Math.sin(f)*.03*mov)}
      // arma en mano: del pecho al hombro según se use
      const A=P.act,cor=(1-A)*Math.min(1,mov),cb=e.cambia>0?Math.sin(e.cambia*Math.PI):0;armas.forEach((a,i)=>{const g=a.g;if(i!==P.arma){g.position.copy(a.fp);g.quaternion.copy(a.fq);g.scale.setScalar(a.fs);return}g.scale.setScalar(1);const re=P.ret,baja=e.recarga>0?suav(Math.min(1,e.recarga*4))*suav(Math.min(1,(1-e.recarga)*4)):0;
        g.rotation.order='YXZ';g.position.set(lerp(.1,.235,A),lerp(.17,.4,A)-cb*.35-baja*.07,lerp(-.3,-.27,A)+re*(i===1?.17:.05));g.rotation.set(lerp(-.32,cl(e.pitch,-.9,.9)*.65+.05,A)+re*(i===1?.36:.06)-cb*1.1+baja*.5+cor*.1,lerp(.62,.3,A)+cor*Math.sin(e.fase)*.09,lerp(.12,0,A)-baja*.75)});
      const a=armas[P.arma];if(a.co)a.co.position.z=-.72+e.bombeo*.17;if(a.cal)a.cal.material.opacity=cl(P.cal,0,1)*.8;if(a.pu)a.pu.material.emissiveIntensity=.25+e.carga*3.2;a.g.updateMatrix();
      if(e.rueda>0){ik(bd,mo.set(.2,.1,-.3),1,-1,.4);ik(bi,mo.set(-.2,.1,-.3),-1,-1,.4)}else{ik(bd,mo.copy(a.der).applyMatrix4(a.g.matrix),.9,-1,.55);mo.copy(a.izq);if(P.arma===1)mo.z+=e.bombeo*.17;mo.applyMatrix4(a.g.matrix);if(e.recarga>0){const u=e.recarga,b=P.arma===1?Math.sin(Math.min(1,u*1)*Math.PI):suav(Math.min(1,u*3.2))*suav(Math.min(1,(1-u)*3.2));mo.lerp(t1.set(-.2,.02,-.16),b*.92)}ik(bi,mo,-.9,-1,.35)}
      es.visible=e.cubre;if(e.cubre){es.rotation.y+=dt*.6;esc.material.opacity=.07+.12*e.energia+P.dolor*.3;mal.material.opacity=.1+.2*e.energia}
      raiz.visible=e.visible}}}
