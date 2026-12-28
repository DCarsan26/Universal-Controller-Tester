// Dentro del control: juego de prueba del Universal Controller Tester.
// Tercera persona sobre la placa de un control gigante. Los sticks, botones y motores del escenario se mueven con los del control real.
// Recibe del tester un objeto `io` con la lectura del control y la vibración; no lee el control por su cuenta.
import * as T from './lib/three.js';

/* ───────── 1. Datos ───────── */
const ORDEN=['up','right','down','left','tri','cir','cro','squ','L1','R1','L2','R2','L3','R3','sel','sta'];
const SIM={up:'↑',right:'→',down:'↓',left:'←',tri:'△',cir:'○',cro:'✕',squ:'□',L1:'L1',R1:'R1',L2:'L2',R2:'R2',L3:'L3',R3:'R3',sel:'Select',sta:'Start'};
const ACC=[['Stick izq.','Moverse'],['Stick der.','Cámara y mira'],['R2','Disparar'],['L2','Apuntar'],['✕','Saltar'],['○','Esquivar'],['□','Recargar'],['△','Cambiar de arma'],['L1','Escudo, mantenido'],['R1','Granada'],['L3','Correr'],['R3','Mirar a la falla más cercana'],['← ↑ →','Elegir arma'],['↓','Usar un repuesto (recupera vida)'],['Start','Pausa'],['Select','Agrandar el mapa']];
const POS={up:[-21,-9],down:[-21,-1],left:[-25,-5],right:[-17,-5],tri:[21,-9],cro:[21,-1],squ:[17,-5],cir:[25,-5],L2:[-23,-17.5],L1:[-13,-17.5],R1:[13,-17.5],R2:[23,-17.5],sel:[-5,3.5],sta:[5,3.5],L3:[-11,9],R3:[11,9]};
const COL={tri:'#3fc9b0',cir:'#ff6b6b',cro:'#6fa8ff',squ:'#e38bd0'};
const ARMAS=[
  {n:'Pulso',cad:.11,dano:12,carg:30,rec:1.1,disp:.012},
  {n:'Abanico',cad:.75,dano:10,carg:6,rec:1.5,disp:.075,perd:8},
  {n:'Carga',cad:.5,dano:95,carg:4,rec:1.7,disp:0,carga:.75}];
const RONDAS=[{rebote:5},{rebote:4,deriva:3},{rebote:3,deriva:2,corto:1}];
const LX=31,LZ=20,GRAV=22;
const OPC={dz:12,sens:100,inv:false,vib:true,son:true};

/* ───────── 2. Utilidades ───────── */
const cl=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,k)=>a+(b-a)*k, rnd=(a=1,b=0)=>b+Math.random()*(a-b), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const ang=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const h=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k==='on'?e.onclick=a.on:k==='html'?e.innerHTML=a.html:e.setAttribute(k,a[k]);e.append(...c);return e};
const lienzo=(w,hh,f)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;f(c.getContext('2d'),w,hh);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const mat=(c,o={})=>new T.MeshLambertMaterial({color:c,...o});
const malla=(g,m,x=0,y=0,z=0,s=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);if(s){o.castShadow=true;o.receiveShadow=true}return o};

const CSS=`
#jg{position:fixed;inset:0;z-index:50;background:#e9ecee;color:#15181c;font:16px/1.45 B612,Verdana,sans-serif;overflow:hidden;user-select:none}
#jg.jugando{cursor:none}
#jg canvas.v{position:absolute;inset:0;width:100%;height:100%;display:block}
#jg .t{font-family:"Saira Semi Condensed","Arial Narrow",sans-serif;font-weight:700}
#jg .hud{position:absolute;inset:0;pointer-events:none}
#jg .pl{position:absolute;background:#ffffffe8;border-radius:10px;padding:8px 14px}
#jg .ron{left:18px;top:18px}#jg .ron b{font-size:22px;line-height:1.1;display:block}
#jg .vid{left:18px;bottom:18px;width:270px}#jg .vid b{font-size:24px;line-height:1}
#jg .ba{height:10px;border-radius:5px;background:#cfd4d8;margin-top:6px;overflow:hidden}#jg .ba i{display:block;height:100%;width:100%;background:#15181c;transform-origin:left}
#jg .ba.e{height:6px}#jg .ba.e i{background:#2a7fd4}#jg .vid.mal .ba:not(.e) i{background:#c4162a}
#jg .arm{right:18px;bottom:18px;text-align:right;min-width:180px}#jg .arm b{font-size:30px;line-height:1}#jg .arm span{display:block;font-size:14px;color:#4c555e}
#jg .map{right:18px;top:18px;padding:6px;line-height:0}
#jg .ent{left:50%;bottom:18px;transform:translateX(-50%);display:flex;gap:4px;align-items:center;padding:6px 10px}
#jg .ent span{min-width:25px;height:25px;padding:0 4px;border-radius:6px;display:grid;place-items:center;font:600 13px "Saira Semi Condensed",sans-serif;color:#7b848d;box-shadow:inset 0 0 0 1.5px #c9ced3}
#jg .ent .u{color:#15181c;box-shadow:inset 0 0 0 2px #d9ad00}#jg .ent .o{background:#ffd21f;color:#15181c;box-shadow:inset 0 0 0 2px #15181c}
#jg .ent svg{width:32px;height:32px;flex:none}
#jg .mi{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;transition:transform .12s}#jg .mi.ap{transform:scale(.62)}#jg .mi.en path{stroke:#c4162a}
#jg .av{left:50%;top:15%;transform:translateX(-50%);text-align:center;font-size:18px;padding:10px 22px;max-width:min(560px,80vw)}#jg .av b{display:block;font-size:34px;line-height:1.1}
#jg .av:empty,#jg .nota:empty{display:none}
#jg .nota{left:50%;bottom:74px;transform:translateX(-50%);font-size:15px;max-width:80vw}
#jg .dan{position:absolute;inset:0;box-shadow:inset 0 0 130px 30px #c4162a;opacity:0}
#jg .jef{left:50%;top:18px;transform:translateX(-50%);width:min(420px,40vw)}#jg .jef .ba i{background:#c4162a}
#jg .menu{position:absolute;inset:0;display:grid;place-items:center;background:#e9ecee99;overflow:auto;padding:24px}
#jg .caja{background:#fff;border-radius:16px;padding:30px 34px;width:min(860px,100%)}
#jg .caja h2{font-size:42px;line-height:1.02;margin:0 0 8px}#jg .caja p{max-width:62ch;margin:0 0 18px}
#jg .acc{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:0 28px;margin:0 0 20px;font-size:15px}
#jg .acc div{display:grid;grid-template-columns:92px 1fr;gap:10px;padding:6px 0;border-bottom:1px solid #d9dcdf}#jg .acc dt{font-weight:700;font-family:"Saira Semi Condensed",sans-serif;font-size:16px}#jg .acc dd{margin:0}
#jg .op{display:grid;gap:6px}#jg .op button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;justify-content:space-between;gap:20px;padding:11px 16px;border-radius:8px;font:600 19px/1.2 "Saira Semi Condensed",sans-serif;box-shadow:inset 0 0 0 1.5px #c9ced3}
#jg .op button.f{background:#ffd21f;box-shadow:inset 0 0 0 2px #15181c}#jg .op button:focus-visible{outline:3px solid #15181c;outline-offset:2px}
#jg .op.h{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
#jg .ayu{font-size:14px;color:#59626c;margin:14px 0 0!important}
#jg .res{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin:0 0 18px}#jg .res div{border-radius:8px;box-shadow:inset 0 0 0 1.5px #c9ced3;text-align:center;padding:8px 2px;font-size:13px;color:#59626c}
#jg .res b{display:block;font:700 18px "Saira Semi Condensed",sans-serif;color:#15181c}#jg .res .u{background:#ffd21f;box-shadow:none;color:#15181c}
#jg .cif{display:flex;flex-wrap:wrap;gap:6px 34px;margin:0 0 18px}#jg .cif b{font-size:24px}
@media(max-width:900px){#jg .ent{display:none}#jg .res{grid-template-columns:repeat(4,1fr)}#jg .vid{width:200px}}
@media(max-width:560px){#jg .caja{padding:22px 18px}#jg .caja h2{font-size:32px}}`;

/* ───────── 3. Sonido, sintetizado ───────── */
function sonido(){let x,g,ru;const ini=()=>{if(x)return;x=new AudioContext();g=x.createGain();g.gain.value=.22;g.connect(x.destination);ru=x.createBuffer(1,x.sampleRate,x.sampleRate);const d=ru.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
  const env=(v,t)=>{const e=x.createGain();e.gain.setValueAtTime(v,x.currentTime);e.gain.exponentialRampToValueAtTime(.001,x.currentTime+t);e.connect(g);return e};
  const tono=(f,f2,t,v,k='square')=>{if(!x||!OPC.son)return;const o=x.createOscillator();o.type=k;o.frequency.setValueAtTime(f,x.currentTime);o.frequency.exponentialRampToValueAtTime(f2,x.currentTime+t);o.connect(env(v,t));o.start();o.stop(x.currentTime+t)};
  const ruido=(f,t,v,k='lowpass')=>{if(!x||!OPC.son)return;const s=x.createBufferSource(),q=x.createBiquadFilter();s.buffer=ru;q.type=k;q.frequency.setValueAtTime(f,x.currentTime);q.frequency.exponentialRampToValueAtTime(Math.max(40,f/8),x.currentTime+t);s.connect(q).connect(env(v,t));s.start(0,Math.random()*.5);s.stop(x.currentTime+t)};
  return{ini,fin(){x?.close();x=null},tiro:i=>{i===2?(tono(900,90,.35,.5,'sawtooth'),ruido(4000,.3,.5)):i===1?ruido(2600,.22,.9):(tono(520,160,.07,.25),ruido(5000,.05,.25))},
    boom:v=>ruido(900,.7,1.2*v),da:()=>tono(180,60,.25,.5,'sawtooth'),toca:()=>tono(1400,900,.04,.12),mata:()=>{tono(300,900,.16,.25);ruido(1800,.2,.4)},ui:()=>tono(660,880,.06,.15,'sine'),salto:()=>tono(240,460,.12,.18,'sine'),rec:()=>tono(320,320,.04,.2),vida:()=>tono(520,1040,.25,.25,'sine'),carga:k=>tono(180+k*500,200+k*520,.05,.08,'sine')}}

/* ───────── 4. Escenario: la placa de un control ───────── */
function escenario(E){
  const S=E.scene,cols=[],K=28,W=66,H=44,px=x=>(x+W/2)*K,pz=z=>(z+H/2)*K;
  const caja=(x,z,hx,hz,hh)=>cols.push({k:'b',x,z,hx,hz,h:hh}),cil=(x,z,r,hh)=>cols.push({k:'c',x,z,r,h:hh});
  const placa=lienzo(W*K,H*K,(c,w,hh)=>{c.fillStyle='#0f5f4b';c.fillRect(0,0,w,hh);
    const linea=(pts,an,co)=>{c.strokeStyle=co;c.lineWidth=an;c.lineJoin='round';c.beginPath();pts.forEach(([x,z],i)=>i?c.lineTo(px(x),pz(z)):c.moveTo(px(x),pz(z)));c.stroke()};
    // pistas: de cada botón al chip central, con quiebres a 45°
    Object.entries(POS).forEach(([k,[x,z]],i)=>{for(let j=-1;j<2;j++){const o=j*.55,tx=(i-7.5)*.42+o*.4,tz=-6+(z>-6?4.6:-4.6),dz=tz-z,dx=tx-x,q=Math.min(Math.abs(dz),Math.abs(dx))*.6;
      linea([[x+o,z],[x+o,z+dz-Math.sign(dz)*q],[x+o+Math.sign(dx)*q,tz],[tx,tz]],6,'#2b9a7c')}});
    c.globalAlpha=.5;for(let i=0;i<70;i++){const x=rnd(30,-30),z=rnd(19,-19),l=rnd(5,1.5),q=Math.random()<.5;linea(q?[[x,z],[x+l,z],[x+l+1.2,z+1.2]]:[[x,z],[x,z+l],[x+1.2,z+l+1.2]],4,'#2b9a7c')}c.globalAlpha=1;
    for(let i=0;i<46;i++){const x=rnd(30,-30),z=rnd(19,-19);if(Object.values(POS).some(([a,b])=>Math.hypot(a-x,b-z)<4.6)||(Math.abs(x)<6&&Math.abs(z+6)<6))continue;c.fillStyle='#c9a545';c.fillRect(px(x)-15,pz(z)-8,8,16);c.fillRect(px(x)+7,pz(z)-8,8,16);c.fillStyle=i%3?'#1d2023':'#b98d55';c.fillRect(px(x)-8,pz(z)-8,16,16)}
    for(let i=0;i<150;i++){const x=rnd(W/2,-W/2),z=rnd(H/2,-H/2);c.fillStyle='#c9a545';c.beginPath();c.arc(px(x),pz(z),5,0,7);c.fill();c.fillStyle='#0b4437';c.beginPath();c.arc(px(x),pz(z),2.2,0,7);c.fill()}
    c.strokeStyle='#c9a545';c.lineWidth=16;c.strokeRect(20,20,w-40,hh-40);
    c.fillStyle=c.strokeStyle='#e4eee9';c.lineWidth=3;c.font='600 34px "Saira Semi Condensed","Arial Narrow",sans-serif';c.textAlign='center';
    const rot=(t,x,z)=>c.fillText(t,px(x),pz(z));
    for(const[k,[x,z]]of Object.entries(POS)){if(k==='L3'||k==='R3'){c.strokeRect(px(x)-4.1*K,pz(z)-4.1*K,8.2*K,8.2*K);rot(k==='L3'?'Stick izquierdo':'Stick derecho',x,z+5.4)}else if(/^[LR]/.test(k))c.strokeRect(px(x)-3.5*K,pz(z)-1.7*K,7*K,3.4*K);else{c.beginPath();c.arc(px(x),pz(z),2*K,0,7);c.stroke();if(k==='sel'||k==='sta')rot(SIM[k],x,z+3.2)}}
    c.strokeRect(px(-5),pz(-11),10*K,10*K);rot('Motor grande',-24.5,17.6);rot('Motor pequeño',24.5,17.6);c.globalAlpha=.75;c.font='600 26px "Saira Semi Condensed","Arial Narrow",sans-serif';rot('Universal Controller Tester',0,20.3)});
  const base=malla(new T.BoxGeometry(W,1.2,H),[0,1,2,3,4,5].map(i=>i===2?mat('#fff',{map:placa}):mat('#0a4536')),0,-.6,0);base.castShadow=false;S.add(base);
  const mesa=malla(new T.PlaneGeometry(400,400),mat('#e3e6e8'),0,-1.25,0);mesa.rotation.x=-Math.PI/2;mesa.castShadow=false;S.add(mesa);
  // carcasa: el borde inferior del control, con sus postes de tornillo
  const plas=new T.MeshPhongMaterial({color:'#2b2f33',specular:'#59626a',shininess:36}),fon=malla(new T.BoxGeometry(84,.4,60),mat('#33383d'),0,-1.35,0);fon.castShadow=false;S.add(fon);
  for(const[x,z,l,g]of[[0,-31,80,0],[0,31,80,0],[-43,0,56,1],[43,0,56,1]]){const b=malla(new T.CapsuleGeometry(3.4,l-6,8,20),plas,x,0,z);b.rotation.z=Math.PI/2;if(g){b.rotation.z=0;b.rotation.x=Math.PI/2}b.scale.set(1,1,g?1.5:1);if(!g)b.scale.set(1.5,1,1);S.add(b)}
  for(const x of[-38,38])for(const z of[-26,26]){S.add(malla(new T.SphereGeometry(6.4,24,16),plas,x,-1,z));S.add(malla(new T.CylinderGeometry(1.1,1.4,6,18),plas,x*.93,1,z*.92),malla(new T.CylinderGeometry(.6,.6,.2,16),mat('#c9a545'),x*.93,4.05,z*.92))}
  const viva={};
  // botones de goma
  for(const[k,[x,z]]of Object.entries(POS)){if(k==='L3'||k==='R3')continue;const barra=/^[LR]/.test(k),tx=lienzo(256,barra?110:256,(c,w,hh)=>{c.fillStyle='#24282c';c.fillRect(0,0,w,hh);c.fillStyle=COL[k]||'#dfe4e8';c.font=`700 ${k==='sel'||k==='sta'?70:barra?86:150}px "Saira Semi Condensed","Arial Narrow",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(SIM[k],w/2,hh/2+6)});
    const lado=mat('#24282c'),arr=mat('#fff',{map:tx,emissive:'#ffd21f',emissiveIntensity:0}),g=barra?new T.BoxGeometry(6,.6,2.5):new T.CylinderGeometry(1.45,1.6,.6,28);
    if(!barra)g.rotateY(Math.PI/2);const m=malla(g,barra?[lado,lado,arr,lado,lado,lado]:[lado,arr,lado],x,.05,z);S.add(m);viva[k]={m,arr};barra?caja(x,z,3,1.25,.32):cil(x,z,1.5,.32)}
  // módulos de los sticks
  const metal=mat('#aeb5bb'),goma=mat('#1d2023');
  for(const k of['L3','R3']){const[x,z]=POS[k];S.add(malla(new T.BoxGeometry(6.6,1.3,6.6),metal,x,.65,z),malla(new T.BoxGeometry(2,1,1.4),mat('#2f7d4a'),x+(k==='L3'?-4.1:4.1),.5,z));const p=new T.Group();p.position.set(x,1.3,z);const top=mat('#2a2e32',{emissive:'#ffd21f',emissiveIntensity:0});
    p.add(malla(new T.SphereGeometry(1.7,20,10,0,7,0,1.57),goma),malla(new T.CylinderGeometry(.62,.8,2.6,16),mat('#d6dade'),0,1.6,0),malla(new T.CylinderGeometry(2.1,1.7,.7,32),top,0,3.1,0),(()=>{const t=malla(new T.TorusGeometry(1.85,.28,10,36),top,0,3.42,0);t.rotation.x=Math.PI/2;return t})());
    S.add(p);viva[k]={p,arr:top};caja(x,z,3.3,3.3,1.3);cil(x,z,1.7,5)}
  // motores con su contrapeso
  const motor=(x,z,r,l,s)=>{const c=malla(new T.CylinderGeometry(r,r,l,24),metal,x,r+.35,z);c.rotation.z=Math.PI/2;S.add(c,malla(new T.BoxGeometry(l*.8,.7,r*2.3),goma,x,.35,z));const g=new T.Group();g.position.set(x+s*(l/2+.75),r+.35,z);const w=malla(new T.CylinderGeometry(r*1.25,r*1.25,.9,24,1,false,0,Math.PI),mat('#c98a3c'));w.rotation.z=Math.PI/2;g.add(w);const eje=malla(new T.CylinderGeometry(.18,.18,1.4,10),mat('#dfe3e6'));eje.rotation.z=Math.PI/2;g.add(eje);S.add(g);caja(x+s*.5,z,l/2+1,r*1.2,r*2);return g};
  viva.mG=motor(-25,13.5,1.7,4.2,1);viva.mP=motor(25,13.5,1.1,3,-1);
  // chip central
  const chip=lienzo(512,512,(c)=>{c.fillStyle='#202427';c.fillRect(0,0,512,512);c.fillStyle='#8f989f';c.textAlign='center';c.font='600 74px "Saira Semi Condensed","Arial Narrow",sans-serif';c.fillText('UCT-16',256,250);c.font='400 34px "B612 Mono",monospace';c.fillText('Santiago 2026',256,310);c.beginPath();c.arc(58,454,17,0,7);c.fill()}),ne=mat('#202427');
  S.add(malla(new T.BoxGeometry(9,1.1,9),[ne,ne,mat('#fff',{map:chip}),ne,ne,ne],0,.62,-6));caja(0,-6,4.5,4.5,1.17);
  const pat=new T.InstancedMesh(new T.BoxGeometry(.34,.5,.9),metal,48),o=new T.Object3D();for(let i=0;i<48;i++){const l=i>>2>5?i%4:i%4,j=(i/4|0)-5.5;o.position.set(l<2?j*.72:(l===2?-4.85:4.85),.25,l<2?-6+(l?4.85:-4.85):-6+j*.72);o.rotation.y=l<2?0:Math.PI/2;o.updateMatrix();pat.setMatrixAt(i,o.matrix)}S.add(pat);
  // condensadores y resistencias, para cubrirse
  for(const[x,z]of[[-10.5,-11],[10.5,-11],[-14.8,1.6],[14.8,1.6],[-29,4],[29,4]]){S.add(malla(new T.CylinderGeometry(1.25,1.25,3.9,24),mat('#27313c'),x,1.95,z),malla(new T.CylinderGeometry(1.12,1.12,.12,24),mat('#d3d8dc'),x,3.95,z));const f=malla(new T.CylinderGeometry(1.27,1.27,3.7,8,1,true,0,.7),mat('#dfe4e8'),x,1.95,z);S.add(f);cil(x,z,1.25,3.95)}
  const bandas=['#8a4b20','#15181c','#c4162a','#c9a545'];
  for(const[x,z,g]of[[-18,17,0],[18,17,0],[-6,-16,0],[6,-16,0],[-29.3,-12,1],[29.3,-12,1]]){const r=new T.Group();r.position.set(x,.85,z);r.rotation.y=g?Math.PI/2:0;const c=malla(new T.CapsuleGeometry(.62,2.6,6,16),mat('#d8bd8f'));c.rotation.z=Math.PI/2;r.add(c);bandas.forEach((b,i)=>{const t=malla(new T.CylinderGeometry(.65,.65,.28,18),mat(b),-1.1+i*.62,0,0);t.rotation.z=Math.PI/2;r.add(t)});for(const s of[-1,1]){const p=malla(new T.CylinderGeometry(.1,.1,1,8),metal,s*2.35,-.35,0);r.add(p)}S.add(r);caja(x,z,g?.65:2,g?2:.65,1.45)}
  // cinta flexible, al fondo
  const cinta=malla(new T.PlaneGeometry(15,9,1,10),mat('#c98a3c',{side:T.DoubleSide}),0,2,-22.6),v=cinta.geometry.attributes.position;for(let i=0;i<v.count;i++){const k=(v.getY(i)+4.5)/9;v.setY(i,k*4.6-2.1);v.setZ(i,-k*k*5)}cinta.geometry.computeVertexNormals();S.add(cinta);
  return{cols,viva}}

/* ───────── 5. Geometría de choques ───────── */
function fisica(cols){
  const dentro=(c,x,z,r)=>c.k==='c'?(x-c.x)**2+(z-c.z)**2<(c.r+r)**2:Math.abs(x-c.x)<c.hx+r&&Math.abs(z-c.z)<c.hz+r;
  return{
    suelo(x,z,y,r=.25){let s=0;for(const c of cols)if(c.h<=y+.42&&c.h>s&&dentro(c,x,z,r))s=c.h;return s},
    empuja(p,r){for(const c of cols){if(p.y>c.h-.42||!dentro(c,p.x,p.z,r))continue;if(c.k==='c'){const d=Math.hypot(p.x-c.x,p.z-c.z)||.001,k=(c.r+r)/d;p.x=c.x+(p.x-c.x)*k;p.z=c.z+(p.z-c.z)*k}else{const dx=p.x-c.x,dz=p.z-c.z,ax=c.hx+r-Math.abs(dx),az=c.hz+r-Math.abs(dz);if(ax<az)p.x+=ax*(dx<0?-1:1);else p.z+=az*(dz<0?-1:1)}}
      p.x=cl(p.x,-LX,LX);p.z=cl(p.z,-LZ,LZ)},
    // primer choque de un rayo con el escenario
    rayo(o,d,max){let t=max;if(d.y<0)t=Math.min(t,-o.y/d.y);
      for(const c of cols){let a=0,b=t;const corte=(p,v,lo,hi)=>{if(Math.abs(v)<1e-6)return p>=lo&&p<=hi;let u=(lo-p)/v,w=(hi-p)/v;if(u>w)[u,w]=[w,u];a=Math.max(a,u);b=Math.min(b,w);return a<=b};
        if(!corte(o.y,d.y,0,c.h))continue;if(c.k==='b'){if(!corte(o.x,d.x,c.x-c.hx,c.x+c.hx)||!corte(o.z,d.z,c.z-c.hz,c.z+c.hz))continue}
        else{const x=o.x-c.x,z=o.z-c.z,A=d.x*d.x+d.z*d.z,B=x*d.x+z*d.z,C=x*x+z*z-c.r*c.r;if(A<1e-9){if(C>0)continue}else{const D=B*B-A*C;if(D<0)continue;const q=Math.sqrt(D);a=Math.max(a,(-B-q)/A);b=Math.min(b,(-B+q)/A);if(a>b)continue}}
        if(a>0&&a<t)t=a}
      return Math.max(0,t)}}}
const esfera=(o,d,c,r)=>{const x=c.x-o.x,y=c.y-o.y,z=c.z-o.z,b=x*d.x+y*d.y+z*d.z,q=b*b-(x*x+y*y+z*z)+r*r;return q<0||b<0?Infinity:Math.max(0,b-Math.sqrt(q))};

/* ───────── 6. Personajes ───────── */
function robot(){const g=new T.Group(),am=mat('#ffd21f'),ne=mat('#1d2023'),gr=mat('#8d969d'),t=new T.Group();
  const cab=malla(new T.BoxGeometry(.66,.46,.56),am,0,1.52,0);t.add(malla(new T.CapsuleGeometry(.36,.36,6,14),am,0,.98,0),cab,malla(new T.BoxGeometry(.54,.2,.08),mat('#1d2023',{emissive:'#7fe7ff',emissiveIntensity:.55}),0,1.54,-.28),malla(new T.BoxGeometry(.5,.6,.26),ne,0,1.02,.36),malla(new T.CylinderGeometry(.025,.025,.36,6),gr,.22,1.9,.1),malla(new T.SphereGeometry(.07,8,8),mat('#c4162a'),.22,2.1,.1));
  const arma=new T.Group();arma.position.set(.46,1.12,-.1);arma.add(malla(new T.BoxGeometry(.17,.22,.85),ne,0,0,-.32),malla(new T.CylinderGeometry(.06,.06,.4,10).rotateX(Math.PI/2),gr,0,.03,-.9),malla(new T.CapsuleGeometry(.1,.3,4,8),am,0,-.1,.12));t.add(arma);
  const bi=malla(new T.CapsuleGeometry(.1,.34,4,8),am,-.46,.98,-.12);bi.rotation.x=.5;t.add(bi);const pi=[-.2,.2].map(x=>{const p=new T.Group();p.position.set(x,.62,0);p.add(malla(new T.CapsuleGeometry(.12,.3,4,8),ne,0,-.26,0),malla(new T.BoxGeometry(.24,.13,.4),ne,0,-.55,-.05));g.add(p);return p});
  g.add(t);const esc=new T.Mesh(new T.IcosahedronGeometry(1.35,2),new T.MeshBasicMaterial({color:'#2a7fd4',transparent:true,opacity:.22,depthWrite:false}));esc.position.y=1;esc.visible=false;g.add(esc);return{g,t,arma,pi,esc}}
const FALLA={rebote:{r:.8,vida:40,pts:'Rebote'},deriva:{r:.85,vida:55,pts:'Deriva'},corto:{r:2.1,vida:800,pts:'Cortocircuito'}};
function falla(k){const g=new T.Group(),ro=mat('#c4162a',{emissive:'#ff3b30',emissiveIntensity:.12}),ne=mat('#2a1013'),ojo=mat('#fff',{emissive:'#fff',emissiveIntensity:.8});let c;
  if(k==='rebote'){c=malla(new T.SphereGeometry(.8,20,14),ro);for(let i=0;i<3;i++){const t=malla(new T.TorusGeometry(.5-.06*i,.07,8,20),ne,0,-.62-.16*i,0);t.rotation.x=Math.PI/2;g.add(t)}}
  else if(k==='deriva'){c=malla(new T.OctahedronGeometry(.95),ro);const a=malla(new T.TorusGeometry(1.25,.08,8,30),ne);a.rotation.x=1.2;g.add(a);g.userData.aro=a}
  else{c=malla(new T.IcosahedronGeometry(1.9,1),ro);for(let i=0;i<12;i++){const a=i/12*6.283,p=malla(new T.CylinderGeometry(0,.34,1.5,6),ne,Math.cos(a)*2,(i%3-1)*.9,Math.sin(a)*2);p.lookAt(0,0,0);p.rotateX(-Math.PI/2);g.add(p)}}
  const e=k==='corto'?1.7:.72,s=k==='corto'?.34:.16;for(const x of[-1,1])c.add(malla(new T.SphereGeometry(s,10,8),ojo,x*s*1.9,s*.8,-e,0));g.add(c);g.userData.c=c;g.userData.m=ro;return g}

/* ───────── 7. Partida ───────── */
export function abrir(io){
  const raiz=h('div',{id:'jg',role:'dialog','aria-label':'Juego de prueba'}),est=h('style');est.textContent=CSS;const cv=h('canvas',{class:'v'});raiz.append(est,cv);
  let ren;try{ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch{return false}
  document.body.append(raiz);const scrollAntes=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;let pr=Math.min(devicePixelRatio||1,1.5);
  const E={scene:new T.Scene()},S=E.scene,cam=new T.PerspectiveCamera(60,1,.1,260);S.background=new T.Color('#e9ecee');S.fog=new T.Fog('#e9ecee',50,130);
  S.add(new T.HemisphereLight('#ffffff','#7d9a90',2.1));const sol=new T.DirectionalLight('#fff6e6',2.4);sol.position.set(16,30,14);sol.castShadow=true;Object.assign(sol.shadow.camera,{left:-38,right:38,top:28,bottom:-28,near:5,far:75});sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0006;sol.shadow.normalBias=.04;S.add(sol);
  const{cols,viva}=escenario(E),F=fisica(cols),son=sonido(),R=robot();S.add(R.g);
  try{Object.assign(OPC,JSON.parse(localStorage.getItem('bc.juego')||'{}'))}catch{}
  const guarda=()=>{try{localStorage.setItem('bc.juego',JSON.stringify(OPC))}catch{}};
  const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;

  // piezas reutilizables
  const NP=260,par=new T.InstancedMesh(new T.BoxGeometry(.16,.16,.16),new T.MeshLambertMaterial(),NP),ps=Array.from({length:NP},()=>({v:0})),ob=new T.Object3D(),co=new T.Color();par.instanceMatrix.setUsage(T.DynamicDrawUsage);par.frustumCulled=false;for(let i=0;i<NP;i++){ob.scale.setScalar(0);ob.updateMatrix();par.setMatrixAt(i,ob.matrix);par.setColorAt(i,co)}S.add(par);let pi=0;
  const chispa=(p,n,c,f=5)=>{for(let i=0;i<n;i++){const q=ps[pi];pi=(pi+1)%NP;Object.assign(q,{x:p.x,y:p.y,z:p.z,a:rnd(f,-f),b:rnd(f*1.3,.5),c:rnd(f,-f),v:rnd(.7,.3),t:.7,e:rnd(1.6,.5)});par.setColorAt((pi+NP-1)%NP,co.set(c))}par.instanceColor.needsUpdate=true};
  const traz=Array.from({length:26},()=>{const m=new T.Mesh(new T.BoxGeometry(.06,.06,1),new T.MeshBasicMaterial({color:'#ffb300',transparent:true}));m.visible=false;S.add(m);return{m,v:0}});let ti=0;
  const trazo=(a,b,g=1,c='#ffb300')=>{const q=traz[ti=(ti+1)%traz.length],d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);q.m.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);q.m.lookAt(b.x,b.y,b.z);q.m.scale.set(g,g,d);q.m.material.color.set(c);q.m.visible=true;q.v=q.t=g>1?.3:.09};
  const bolas=[],anillos=[],granadas=[],cajas=[],ondas=[];
  const gB=new T.SphereGeometry(.34,12,10),mB=new T.MeshBasicMaterial({color:'#ff2d20'}),gG=new T.IcosahedronGeometry(.26,0),mG=mat('#15181c',{emissive:'#ffd21f',emissiveIntensity:.5}),gO=new T.SphereGeometry(1,20,14),gA=new T.RingGeometry(.93,1,56);

  // interfaz
  const hud=h('div',{class:'hud'}),pl=(c,...x)=>{const e=h('div',{class:'pl '+c},...x);hud.append(e);return e};
  const D={dan:h('div',{class:'dan'}),mi:h('div',{class:'mi',html:'<svg viewBox="-22 -22 44 44"><path d="M0-20V-8M0 20V8M-20 0H-8M20 0H8" stroke="#fff" stroke-width="6"/><path d="M0-20V-8M0 20V8M-20 0H-8M20 0H8" stroke="#15181c" stroke-width="3"/><circle r="2.2" fill="#15181c" stroke="#fff"/></svg>'})};hud.append(D.dan,D.mi);
  D.ron=pl('ron');D.vid=pl('vid',D.vt=h('b',{class:'t'}),h('div',{class:'ba'},D.vb=h('i')),h('div',{class:'ba e'},D.eb=h('i')));D.arm=pl('arm',D.ac=h('b',{class:'t'}),D.an=h('span'),D.ag=h('span'));D.map=pl('map',D.mc=h('canvas',{width:180,height:120}));D.av=pl('av');D.av.setAttribute('aria-live','polite');D.nota=pl('nota');
  D.jef=pl('jef',h('span',{class:'t'},'Cortocircuito'),h('div',{class:'ba'},D.jb=h('i')));D.jef.hidden=true;
  const pal=()=>{const e=h('span',{html:'<svg viewBox="-16 -16 32 32"><circle r="13" fill="none" stroke="#c9ced3" stroke-width="1.5"/><circle class="p" r="5" fill="#15181c"/></svg>'});e.style.cssText='box-shadow:none;padding:0';return e};
  D.ent=pl('ent',D.pl=pal(),...ORDEN.map(k=>(D['e_'+k]=h('span',{},k==='sel'?'Se':k==='sta'?'St':SIM[k]))),D.pr=pal());raiz.append(hud);
  const menu=h('div',{class:'menu'});raiz.append(menu);

  /* entrada */
  const I={ok:false,b:{},p:{},n:{},lx:0,ly:0,rx:0,ry:0,dig:false};let usos={},alc=[0,0],bo0={};
  const palanca=(x,y,e=1)=>{const d=OPC.dz/100,m=Math.hypot(x,y);if(m<=d)return[0,0];const k=Math.pow(Math.min(1,(m-d)/(.95-d)),e)/m;return[x*k,y*k]};
  function leer(){const s=io.state();I.ok=!!s;if(!s){for(const k of ORDEN){I.b[k]=false;I.p[k]=false}I.lx=I.ly=I.rx=I.ry=0;return}
    I.dig=s.dig;for(const k of ORDEN){const n=io.count(k),a=I.n[k]??n;I.p[k]=n>a;if(n>a)usos[k]=(usos[k]||0)+n-a;I.n[k]=n;I.b[k]=s.b[k]>.3||I.p[k]}
    if(I.dig){const x=(I.b.right?1:0)-(I.b.left?1:0),y=(I.b.down?1:0)-(I.b.up?1:0),m=Math.hypot(x,y)||1;I.lx=x/m;I.ly=y/m;I.rx=I.ry=0;s.a=[0,0,0,0]}
    else{[I.lx,I.ly]=palanca(s.a[0],s.a[1]);[I.rx,I.ry]=palanca(s.a[2],s.a[3],1.7);alc[0]=Math.max(alc[0],Math.hypot(s.a[0],s.a[1]));alc[1]=Math.max(alc[1],Math.hypot(s.a[2],s.a[3]))}
    I.cr=s.a}

  /* vibración: el motor grande admite fuerza; el pequeño solo encendido o apagado */
  const V={g:0,gd:0,p:0,min:0,u:-1,up:-1,t:0,conteo:[0,0],golpe(f,ms){if(f*255>this.g){this.g=f*255;this.gd=this.g/(ms/1000)}},zumba(ms){this.p=Math.max(this.p,ms/1000)},
    paso(dt,t){this.g=Math.max(0,this.g-this.gd*dt);this.p-=dt;const on=OPC.vib&&modo==='juego',x=Math.max(this.g,this.min),q=on&&x>12?Math.min(255,60+Math.round(x/24)*24*.8|0):0,p=on&&this.p>0?1:0;viva.mG.rotation.x+=q/255*50*dt;viva.mP.rotation.x+=p*60*dt;
      if((q!==this.u||p!==this.up)&&t-this.t>.035){if(q&&this.u<=0)this.conteo[0]++;if(p&&this.up<=0)this.conteo[1]++;this.u=q;this.up=p;this.t=t;io.rumble(q,p)}},
    corta(){this.g=this.p=this.min=0;this.u=this.up=0;io.rumble(0,0)}};

  /* estado de la partida */
  let modo='inicio',G,fs=[],reloj=0,sacudida=0;const J={};
  function nueva(){for(const l of[fs,bolas,anillos,granadas,cajas,ondas]){l.forEach(q=>S.remove(q.m||q.g));l.length=0}usos={};alc=[0,0];V.conteo=[0,0];bo0={};for(const k of ORDEN)bo0[k]=io.bounce(k);
    Object.assign(J,{x:0,y:0,z:17,vx:0,vy:0,vz:0,yaw:0,cy:0,cp:-.12,vida:100,esc:100,rep:2,arma:0,mun:ARMAS.map(a=>a.carg),rec:0,cad:0,carga:0,gran:3,tg:0,rueda:0,erueda:0,rx:0,rz:0,corre:false,suelo:true,paso:0,apunta:0,inv:0,mira:null,db:3});
    G={ronda:-1,pausaR:2.2,cola:[],tc:0,mapa:false,t:0,tiros:0,dados:0,bajas:0,av:0,fin:0};aviso('Limpia la placa','Elimina las fallas antes de que lleguen a ti.',3)}
  function aviso(a,b='',t=2.5){D.av.innerHTML='';if(a){D.av.append(h('b',{class:'t'},a),b);G.av=t}}
  const oj={x:0,y:0,z:0},dir=new T.Vector3(),der=new T.Vector3(),pv=new T.Vector3();
  const mirar=()=>{const c=Math.cos(J.cp);dir.set(-Math.sin(J.cy)*c,Math.sin(J.cp),-Math.cos(J.cy)*c);der.set(Math.cos(J.cy),0,-Math.sin(J.cy))};
  const visible=(a,b)=>{const d={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z},m=Math.hypot(d.x,d.y,d.z);return F.rayo(a,{x:d.x/m,y:d.y/m,z:d.z/m},m)>=m-.05};
  const haciaCam=f=>{const dx=f.p.x-pv.x,dy=f.p.y-pv.y,dz=f.p.z-pv.z,m=Math.hypot(dx,dz);return{y:Math.atan2(-dx,-dz),p:Math.atan2(dy,m),d:m}};
  const cercana=(lim,max=60)=>{let b=null,bm=1e9;for(const f of fs){if(f.nace>0)continue;const a=haciaCam(f),e=Math.hypot(ang(a.y-J.cy),a.p-J.cp);if(e>lim||a.d>max)continue;const s=lim>2?a.d:e*20+a.d*.1;if(s<bm&&visible({x:J.x,y:J.y+1.5,z:J.z},f.p)){bm=s;b={f,...a,e}}}return b};

  function nacer(k){const g=falla(k),d=FALLA[k];let x,z,n=0;do{if(k==='corto'){x=0;z=-6;break}const l=Math.random()*4|0;x=l<2?rnd(28,-28):(l===2?-29:29);z=l<2?(l?-18:17):rnd(16,-16)}while((Math.hypot(x-J.x,z-J.z)<13||cols.some(c=>Math.hypot(c.x-x,c.z-z)<4))&&++n<50);
    const f={k,g,p:g.position,r:d.r,vida:d.vida,max:d.vida,vx:0,vy:0,vz:0,t:rnd(1.4,.6),nace:.7,fase:rnd(6),lado:Math.random()<.5?-1:1,golpe:0,t2:3};g.position.set(x,k==='deriva'?2.6:k==='corto'?3.4:d.r,z);g.scale.setScalar(.01);S.add(g);fs.push(f);chispa(f.p,10,'#c4162a',4)}
  function herir(f,d,p){if(f.nace>0||f.muere)return;f.vida-=d;f.golpe=.09;chispa(p||f.p,4,'#ff6a5a',3);if(f.vida<=0){f.muere=true;G.bajas++;chispa(f.p,f.k==='corto'?70:20,'#c4162a',f.k==='corto'?11:6);chispa(f.p,8,'#ffd21f',5);son.mata();const e=cl(1-dist(f.p,J)/22,.15,1);V.golpe(f.k==='corto'?1:.45*e,f.k==='corto'?1100:220);if(f.k==='corto'){explota(f.p,6,0);sacudida=.6}else if(Math.random()<.22)caja(f.p)}}
  function caja(p){const g=malla(new T.BoxGeometry(.7,.5,.7),mat('#fff'),p.x,.6,p.z);g.add(malla(new T.BoxGeometry(.72,.12,.2),mat('#1a7a45'),0,.06,0),malla(new T.BoxGeometry(.2,.12,.72),mat('#1a7a45'),0,.06,0));S.add(g);cajas.push({m:g,t:16})}
  function explota(p,r,d){const m=new T.Mesh(gO,new T.MeshBasicMaterial({color:'#ffb300',transparent:true,opacity:.75,depthWrite:false}));m.position.set(p.x,p.y,p.z);S.add(m);ondas.push({m,r,t:.32});chispa(p,26,'#ff8a00',9);chispa(p,12,'#15181c',7);const q=Math.hypot(p.x-J.x,p.y-J.y-1,p.z-J.z),e=cl(1-q/20,0,1);son.boom(.35+.65*e);V.golpe(.3+.7*e,500);sacudida=Math.max(sacudida,.45*e);
    if(d)for(const f of fs){const k=Math.hypot(p.x-f.p.x,p.y-f.p.y,p.z-f.p.z)-f.r;if(k<r)herir(f,d*(1-.5*Math.max(0,k)/r))}}
  function danar(d,o){if(J.inv>0||modo!=='juego'||G.fin)return;if(I.b.L1&&J.esc>0){J.esc=Math.max(0,J.esc-d*1.1);V.zumba(140);chispa({x:J.x,y:J.y+1,z:J.z},6,'#2a7fd4',4);son.toca();return}
    J.vida-=d;J.inv=.45;D.dan.style.opacity=.75;son.da();V.golpe(cl(d/18,.5,1),320);sacudida=Math.max(sacudida,.3);if(o){const m=Math.hypot(J.x-o.x,J.z-o.z)||1;J.vx+=(J.x-o.x)/m*7;J.vz+=(J.z-o.z)/m*7}
    if(J.vida<=0){J.vida=0;G.fin=1.6;G.gano=false;aviso('Las fallas ganaron','',9);chispa({x:J.x,y:J.y+1,z:J.z},40,'#ffd21f',7);R.g.visible=false;V.golpe(1,900)}}

  const boca=new T.Vector3();
  function disparo(a,w,mult=1){G.tiros++;R.arma.localToWorld(boca.set(0,.03,-1.15));let dio=false;
    // El tiro sale del arma hacia el punto que marca la mira
    for(let i=0;i<(w.perd||1);i++){const s=w.disp*(J.apunta>.5?.4:1)*(I.dig?.3:1),d={x:dir.x+rnd(s,-s),y:dir.y+rnd(s,-s),z:dir.z+rnd(s,-s)},m=Math.hypot(d.x,d.y,d.z);d.x/=m;d.y/=m;d.z/=m;let ini=J.db+.4,o={x:cam.position.x+d.x*ini,y:cam.position.y+d.y*ini,z:cam.position.z+d.z*ini},t=F.rayo(o,d,90),bl=[];
      for(const f of fs){const q=esfera(o,d,f.p,f.r*1.12);if(q<t)bl.push([q,f])}bl.sort((x,y)=>x[0]-y[0]);if(!w.carga)bl=bl.slice(0,1);if(bl.length&&!w.carga)t=bl[0][0];const fin={x:o.x+d.x*t,y:o.y+d.y*t,z:o.z+d.z*t};
      for(const[q,f]of bl){herir(f,w.dano*mult,{x:o.x+d.x*q,y:o.y+d.y*q,z:o.z+d.z*q});dio=true}if(!bl.length)chispa(fin,2,'#c9a545',2);trazo(boca,fin,w.carga?3.2:1,w.carga?'#2a7fd4':'#ffb300')}
    if(dio){G.dados++;son.toca()}son.tiro(a);J.retro=.09;if(a===2){V.golpe(.9,260);sacudida=Math.max(sacudida,.22)}else if(a===1){V.golpe(.55,170);V.zumba(120)}else V.zumba(95)}

  function jugador(dt){const w=ARMAS[J.arma],vivo=!G.fin||G.gano;mirar();
    // cámara
    const obj=cercana(.1),vs=2.9*OPC.sens/100*(J.apunta>.5?.55:1)*(obj?.6:1);J.cy-=I.rx*vs*dt;J.cp=cl(J.cp-I.ry*(OPC.inv?-1:1)*vs*.72*dt,-1.05,.75);
    if(I.dig){J.cy-=I.lx*1.7*dt;const o=cercana(1.25,34);if(o&&(I.b.R2||I.b.L2)){J.cy+=ang(o.y-J.cy)*Math.min(1,9*dt);J.cp+=(o.p-J.cp)*Math.min(1,9*dt)}else J.cp+=(-.12-J.cp)*Math.min(1,2*dt)}
    if(I.p.L2){const o=cercana(.24);if(o)J.mira={y:o.y,p:o.p,t:.14}}if(I.p.R3){const o=cercana(9);J.mira=o?{y:o.y,p:o.p,t:.28}:{y:J.yaw,p:-.12,t:.25}}
    if(J.mira){const k=Math.min(1,dt/J.mira.t);J.cy+=ang(J.mira.y-J.cy)*k;J.cp+=(J.mira.p-J.cp)*k;J.mira.t-=dt;if(J.mira.t<=0)J.mira=null}
    J.apunta=lerp(J.apunta,I.b.L2?1:0,Math.min(1,12*dt));if(!vivo)return;
    // movimiento
    const f={x:-Math.sin(J.cy),z:-Math.cos(J.cy)},r={x:Math.cos(J.cy),z:-Math.sin(J.cy)};let mx=r.x*I.lx-f.x*I.ly,mz=r.z*I.lx-f.z*I.ly;const mag=Math.min(1,Math.hypot(mx,mz)),cubre=I.b.L1&&J.esc>0;
    if(I.p.L3)J.corre=!J.corre;if(mag<.3)J.corre=false;const vel=(J.corre&&!I.b.L2?8.8:5.8)*(I.b.L2?.55:1)*(cubre?.7:1);
    J.erueda-=dt;if(I.p.cir&&J.erueda<=0){const m=mag>.1?Math.hypot(mx,mz):0;J.rx=m?mx/m:f.x;J.rz=m?mz/m:f.z;J.rueda=.42;J.erueda=.75;J.inv=Math.max(J.inv,.4);son.salto();V.zumba(110);chispa({x:J.x,y:J.y+.2,z:J.z},6,'#dfe4e8',3)}
    const ac=J.suelo?14:5;if(J.rueda>0){J.rueda-=dt;J.vx=J.rx*13;J.vz=J.rz*13}else{J.vx=lerp(J.vx,mx*vel,Math.min(1,ac*dt));J.vz=lerp(J.vz,mz*vel,Math.min(1,ac*dt))}
    if(I.p.cro&&J.suelo&&J.rueda<=0){J.vy=8.7;J.suelo=false;son.salto()}J.vy-=GRAV*dt;J.x+=J.vx*dt;J.z+=J.vz*dt;J.y+=J.vy*dt;F.empuja(J,.42);const su=F.suelo(J.x,J.z,J.y-Math.min(0,J.vy)*dt);
    if(J.y<=su){if(!J.suelo&&J.vy<-6){V.golpe(cl(-J.vy/26,.2,.6),140);chispa({x:J.x,y:su+.1,z:J.z},5,'#dfe4e8',2)}J.y=su;J.vy=0;J.suelo=true}else if(J.y>su+.05)J.suelo=J.suelo&&J.y<su+.42&&J.vy<=0?(J.y=su,true):false;
    J.inv-=dt;J.esc=cubre?J.esc-14*dt:Math.min(100,J.esc+(I.b.L1?0:16)*dt);
    // armas
    const cambia=i=>{if(i===J.arma)return;J.arma=i;J.rec=0;J.carga=0;son.ui();V.zumba(70)};if(I.p.tri)cambia((J.arma+1)%3);if(!I.dig){if(I.p.left)cambia(0);if(I.p.up)cambia(1);if(I.p.right)cambia(2);if(I.p.down){if(J.rep>0&&J.vida<100){J.rep--;J.vida=Math.min(100,J.vida+50);son.vida();V.zumba(200);nota('Repuesto usado')}else nota(J.rep?'Ya tienes la vida completa':'No quedan repuestos')}}
    J.cad-=dt;const W=ARMAS[J.arma];if(I.p.squ&&J.mun[J.arma]<W.carg&&J.rec<=0){J.rec=W.rec;son.rec();V.zumba(80)}if(J.mun[J.arma]<=0&&J.rec<=0&&J.cad<=0){J.rec=W.rec;son.rec()}
    if(J.rec>0){J.rec-=dt;if(J.rec<=0){J.mun[J.arma]=W.carg;son.rec();V.zumba(80)}}
    V.min=0;if(!cubre&&J.rueda<=0&&J.rec<=0&&J.mun[J.arma]>0){if(W.carga){if(I.b.R2&&J.cad<=0){J.carga=Math.min(1,J.carga+dt/W.carga);V.min=30+J.carga*150;if((J.tc=(J.tc||0)-dt)<=0){J.tc=.07;son.carga(J.carga)}}else if(J.carga>0){const c=J.carga;J.carga=0;if(c>.25){J.mun[2]--;J.cad=W.cad;disparo(2,W,c)}}}
      else if(J.cad<=0&&(J.arma===1?I.p.R2:I.b.R2)){J.mun[J.arma]--;J.cad=W.cad;disparo(J.arma,W)}}else J.carga=0;
    if(J.gran<3&&(J.tg-=dt)<=0){J.gran++;J.tg=7}if(I.p.R1){if(J.gran>0){J.gran--;if(J.gran===2)J.tg=7;const m=malla(gG,mG,J.x+der.x*.5,J.y+1.5,J.z+der.z*.5);S.add(m);granadas.push({m,vx:dir.x*17+J.vx*.4,vy:dir.y*17+5.5,vz:dir.z*17+J.vz*.4,t:1.5});son.salto();V.zumba(80)}else nota('Las granadas se recargan solas')}
    // pose
    const activo=I.b.R2||I.b.L2||J.carga>0,meta=activo?J.cy:mag>.12?Math.atan2(-mx,-mz):J.yaw;J.yaw+=ang(meta-J.yaw)*Math.min(1,(activo?20:11)*dt);const sp=Math.hypot(J.vx,J.vz);J.paso+=sp*dt*1.9;const s=J.suelo?Math.sin(J.paso)*Math.min(1,sp/5)*.75:.5;R.pi[0].rotation.x=s;R.pi[1].rotation.x=-s;R.t.position.y=J.suelo?Math.abs(Math.cos(J.paso))*.05*Math.min(1,sp/5):0;R.t.rotation.x=J.rueda>0?0:-.02*sp*(J.corre?1.4:.6);R.g.position.set(J.x,J.y,J.z);R.g.rotation.set(0,J.yaw,0);
    if(J.rueda>0){const k=1-J.rueda/.42;R.g.rotation.y=Math.atan2(-J.rx,-J.rz);R.g.rotateX(-k*6.283);R.g.position.y+=Math.sin(k*Math.PI)*.35+(1-Math.cos(k*6.283))*.85}
    J.retro=Math.max(0,(J.retro||0)-dt);R.arma.position.z=-.1+J.retro*2;R.arma.rotation.x=activo?J.cp:-.5;R.esc.visible=cubre;R.esc.material.opacity=.14+.16*J.esc/100;R.g.visible=!(J.inv>0&&J.rueda<=0&&J.inv<.45&&(J.inv*20|0)%2)}

  function camara(dt){mirar();const a=J.apunta,al=1.72+J.y;pv.set(J.x,al,J.z);const lado=lerp(1.05,.95,a);const s=Math.min(lado,F.rayo(pv,der,lado+.3)-.3);pv.addScaledVector(der,Math.max(0,s));const at={x:-dir.x,y:-dir.y,z:-dir.z},q=lerp(5.4,2.7,a);let d=Math.min(q,F.rayo(pv,at,q+.35)-.35);d=Math.max(.7,d);J.db=d<J.db?d:lerp(J.db,d,Math.min(1,8*dt));
    cam.position.set(pv.x+at.x*J.db,Math.max(.3,pv.y+at.y*J.db),pv.z+at.z*J.db);sacudida=Math.max(0,sacudida-dt*1.6);if(sacudida&&!quieto){const k=sacudida*sacudida*.9;cam.position.x+=rnd(k,-k);cam.position.y+=rnd(k,-k)}cam.lookAt(cam.position.x+dir.x,cam.position.y+dir.y,cam.position.z+dir.z);const fv=lerp(J.corre?66:60,44,a);if(Math.abs(cam.fov-fv)>.05){cam.fov=lerp(cam.fov,fv,Math.min(1,10*dt));cam.updateProjectionMatrix()}
    D.mi.classList.toggle('ap',a>.5);const o={x:cam.position.x+dir.x*J.db,y:cam.position.y+dir.y*J.db,z:cam.position.z+dir.z*J.db},lim=F.rayo(o,dir,90);D.mi.classList.toggle('en',fs.some(f=>esfera(o,dir,f.p,f.r*1.12)<lim))}

  function enemigos(dt){const po={x:J.x,y:J.y+1,z:J.z},vivo=J.vida>0;for(const f of fs){const g=f.g,c=g.userData.c;if(f.nace>0){f.nace-=dt;g.scale.setScalar(cl(1-f.nace/.7,.01,1));continue}f.golpe-=dt;g.userData.m.emissiveIntensity=f.golpe>0?1.6:f.carga>0?.9:.12;const dx=J.x-f.p.x,dz=J.z-f.p.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;f.t-=dt;f.fase+=dt;g.rotation.y+=ang(Math.atan2(-dx,-dz)-g.rotation.y)*Math.min(1,5*dt);
      if(f.k==='rebote'){const s=F.suelo(f.p.x,f.p.z,f.p.y-f.r+.2,.3)+f.r;if(f.aire){f.vy-=GRAV*dt;f.p.x+=f.vx*dt;f.p.z+=f.vz*dt;f.p.y+=f.vy*dt;if(f.p.y<=s&&f.vy<0){f.p.y=s;f.aire=false;f.t=rnd(.9,.45);f.apl=1}}else{f.p.y=s;f.apl=f.t<.3?lerp(f.apl||0,.9,Math.min(1,9*dt)):lerp(f.apl||0,0,Math.min(1,7*dt));if(f.t<=0){const v=cl(d*.95,3,8.5);f.vx=ux*v+rnd(1.6,-1.6);f.vz=uz*v+rnd(1.6,-1.6);f.vy=rnd(8.6,6.8);f.aire=true;f.apl=-.5}}
        const q={x:f.p.x,y:f.p.y-f.r,z:f.p.z};F.empuja(q,f.r*.8);f.p.x=q.x;f.p.z=q.z;const k=(f.apl||0)*.35;c.scale.set(1+k*.6,1-k,1+k*.6);if(vivo&&Math.hypot(dx,f.p.y-po.y,dz)<f.r+.6){danar(12,f.p);f.vx=-ux*5;f.vz=-uz*5}}
      else if(f.k==='deriva'){if((f.t2-=dt)<0){f.lado*=-1;f.t2=rnd(3.4,1.4)}const e=cl((d-11)*.6,-1,1);f.vx=lerp(f.vx,ux*e*4-uz*f.lado*3.4,Math.min(1,2.5*dt));f.vz=lerp(f.vz,uz*e*4+ux*f.lado*3.4,Math.min(1,2.5*dt));f.p.x=cl(f.p.x+f.vx*dt,-LX,LX);f.p.z=cl(f.p.z+f.vz*dt,-LZ,LZ);const s=F.suelo(f.p.x,f.p.z,9,.8);f.p.y=lerp(f.p.y,s+2.5+Math.sin(f.fase*2)*.3,Math.min(1,3*dt));g.userData.aro.rotation.z+=dt*4;c.rotation.z=Math.sin(f.fase*2)*.25;
        if(f.t<.45&&!f.carga&&d<26&&visible(f.p,po))f.carga=.45;if(f.carga>0){f.carga-=dt;if(f.carga<=0){f.carga=0;f.t=rnd(2.6,1.7);if(vivo)bola(f.p,po,11)}}else if(f.t<=0)f.t=.6}
      else{f.p.y=3.3+Math.sin(f.fase)*.3;const e=d>9?1:d<6?-.7:0;f.vx=lerp(f.vx,ux*e*2.2,dt);f.vz=lerp(f.vz,uz*e*2.2,dt);f.p.x=cl(f.p.x+f.vx*dt,-24,24);f.p.z=cl(f.p.z+f.vz*dt,-15,15);c.rotation.z+=dt*.5;if(f.t<.7&&!f.carga)f.carga=.7;if(f.carga>0){f.carga-=dt;if(f.carga<=0){f.carga=0;f.n=(f.n||0)+1;f.t=f.vida<f.max/2?2:2.8;if(!vivo);else if(f.n%2){const m=new T.Mesh(gA,new T.MeshBasicMaterial({color:'#ff2d20',transparent:true,opacity:.9,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(f.p.x,.45,f.p.z);S.add(m);anillos.push({m,r:1.5});son.boom(.4);V.golpe(.45,220)}else for(let i=-2;i<3;i++)bola(f.p,po,10,i*.16)}}}
      for(const o of fs)if(o!==f&&o.k!=='corto'){const a=f.p.x-o.p.x,b=f.p.z-o.p.z,m=Math.hypot(a,b),k=f.r+o.r-m;if(k>0&&m>.01){f.p.x+=a/m*k*.5;f.p.z+=b/m*k*.5}}}
    for(let i=fs.length;i--;)if(fs[i].muere){S.remove(fs[i].g);fs.splice(i,1)}}
  function bola(a,b,v,g=0){const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,m=Math.hypot(dx,dy,dz),c=Math.cos(g),s=Math.sin(g),o=new T.Mesh(gB,mB);o.position.set(a.x,a.y,a.z);S.add(o);bolas.push({m:o,vx:(dx*c-dz*s)/m*v,vy:dy/m*v,vz:(dx*s+dz*c)/m*v,t:4});son.toca()}

  function objetos(dt){const quita=(l,i)=>{const m=l[i].m;S.remove(m);if(l===ondas||l===anillos)m.material.dispose();l.splice(i,1)};
    for(let i=bolas.length;i--;){const b=bolas[i],p=b.m.position,m=Math.hypot(b.vx,b.vy,b.vz),l=F.rayo(p,{x:b.vx/m,y:b.vy/m,z:b.vz/m},m*dt+.3);p.x+=b.vx*dt;p.y+=b.vy*dt;p.z+=b.vz*dt;b.t-=dt;if(J.vida>0&&Math.hypot(p.x-J.x,p.y-J.y-1,p.z-J.z)<(I.b.L1&&J.esc>0?1.5:.85)){danar(10,p);quita(bolas,i)}else if(l<m*dt+.25||b.t<0){chispa(p,3,'#ff2d20',2);quita(bolas,i)}}
    for(let i=anillos.length;i--;){const a=anillos[i];a.r+=9.5*dt;a.m.scale.setScalar(a.r);a.m.material.opacity=cl(1.2-a.r/26,0,.9);const d=dist(a.m.position,J);if(!a.dio&&Math.abs(d-a.r)<.7&&J.y<.75&&J.vida>0){a.dio=true;danar(16,a.m.position)}if(a.r>30)quita(anillos,i)}
    for(let i=granadas.length;i--;){const g=granadas[i],p=g.m.position;g.vy-=16*dt;p.x+=g.vx*dt;p.z+=g.vz*dt;p.y+=g.vy*dt;g.t-=dt;const s=F.suelo(p.x,p.z,p.y+.3,.1)+.26;if(p.y<s){p.y=s;g.vy*=-.42;g.vx*=.6;g.vz*=.6}const a=p.x,b=p.z,q={x:a,y:p.y-.2,z:b};F.empuja(q,.2);if(q.x!==a){g.vx*=-.5;p.x=q.x}if(q.z!==b){g.vz*=-.5;p.z=q.z}g.m.rotation.x+=9*dt;if(g.t<=0||fs.some(f=>f.nace<=0&&Math.hypot(f.p.x-p.x,f.p.y-p.y,f.p.z-p.z)<f.r+.35)){explota({x:p.x,y:p.y,z:p.z},5.2,85);quita(granadas,i)}}
    for(let i=cajas.length;i--;){const c=cajas[i];c.m.rotation.y+=2*dt;c.m.position.y=.7+Math.sin(G.t*3)*.12;c.t-=dt;if(dist(c.m.position,J)<1.4&&J.vida>0){J.rep++;son.vida();V.zumba(140);nota('Repuesto recogido: úsalo con ↓');quita(cajas,i)}else if(c.t<0)quita(cajas,i)}
    for(let i=ondas.length;i--;){const o=ondas[i];o.t-=dt;const k=1-o.t/.32;o.m.scale.setScalar(o.r*(.25+.75*Math.sqrt(k)));o.m.material.opacity=.75*(1-k);if(o.t<=0)quita(ondas,i)}
    for(let i=0;i<NP;i++){const q=ps[i];if(q.v<=0)continue;q.v-=dt;q.b-=14*dt;q.x+=q.a*dt;q.y=Math.max(.08,q.y+q.b*dt);q.z+=q.c*dt;ob.position.set(q.x,q.y,q.z);ob.rotation.set(q.v*9,q.v*7,0);ob.scale.setScalar(q.v>0?q.e*Math.min(1,q.v*4):0);ob.updateMatrix();par.setMatrixAt(i,ob.matrix)}par.instanceMatrix.needsUpdate=true;
    for(const q of traz)if(q.v>0){q.v-=dt;q.m.material.opacity=cl(q.v/q.t,0,1);if(q.v<=0)q.m.visible=false}}

  function rondas(dt){if(G.fin){G.fin-=dt;if(G.fin<=0)resumen();return}
    if(G.cola.length){if((G.tc-=dt)<=0&&fs.length<7){nacer(G.cola.shift());G.tc=.9}return}if(fs.length)return;
    if(G.pausaR>0){if((G.pausaR-=dt)<=0){G.ronda++;const r=RONDAS[G.ronda];G.cola=Object.entries(r).flatMap(([k,n])=>Array(n).fill(k)).sort((a,b)=>(b==='corto')-(a==='corto')||Math.random()-.5);aviso('Ronda '+(G.ronda+1)+' de '+RONDAS.length,['Los rebotes saltan sobre ti. Esquiva con ○.','Las derivas disparan de lejos. Cúbrete con L1.','El cortocircuito lanza ondas: salta con ✕.'][G.ronda],4)}return}
    if(G.ronda>=RONDAS.length-1){G.fin=2.4;G.gano=true;aviso('Placa limpia','No quedan fallas.',9);son.vida();return}G.pausaR=3.5;aviso('Ronda superada','Recarga con □ y prepárate.',3)}

  /* escenario vivo: refleja el control real en todo momento */
  function reflejar(dt){for(const k of ORDEN){const v=viva[k],o=I.b[k];v.e=lerp(v.e||0,o?1:0,Math.min(1,26*dt));v.arr.emissiveIntensity=v.e*.75;if(v.m)v.m.position.y=.05-v.e*.2}
    const a=I.cr||[0,0,0,0];[['L3',0],['R3',2]].forEach(([k,i])=>{const p=viva[k].p;p.rotation.set(a[i+1]*.42,0,-a[i]*.42);p.position.y=1.3-viva[k].e*.25})}

  /* pantalla */
  let tn=0;const nota=t=>{D.nota.textContent=t;tn=2.2};
  const mc=D.mc.getContext('2d');function mapa(){const w=D.mc.width,hh=D.mc.height,k=w/66,X=x=>(x+33)*k,Z=z=>(z+22)*k;mc.fillStyle='#0f5f4b';mc.fillRect(0,0,w,hh);mc.fillStyle='#ffffff38';for(const c of cols){if(c.h<.5)continue;if(c.k==='c'){mc.beginPath();mc.arc(X(c.x),Z(c.z),c.r*k,0,7);mc.fill()}else mc.fillRect(X(c.x-c.hx),Z(c.z-c.hz),c.hx*2*k,c.hz*2*k)}
    for(const c of cajas){mc.fillStyle='#fff';mc.fillRect(X(c.m.position.x)-3,Z(c.m.position.z)-3,6,6)}mc.fillStyle='#ff4a3d';for(const f of fs){mc.beginPath();mc.arc(X(f.p.x),Z(f.p.z),(f.k==='corto'?2.2:1.15)*k*(G.mapa?1:1.3),0,7);mc.fill()}
    mc.save();mc.translate(X(J.x),Z(J.z));mc.rotate(-J.cy);mc.fillStyle='#ffd21f';mc.beginPath();const s=G.mapa?9:7;mc.moveTo(0,-s*1.3);mc.lineTo(s*.8,s);mc.lineTo(0,s*.5);mc.lineTo(-s*.8,s);mc.fill();mc.restore()}
  const pon=(e,p,v)=>{if(e['_'+p]!==v){e['_'+p]=v;p==='txt'?e.textContent=v:p==='w'?e.style.transform=`scaleX(${v})`:e.className=v}};
  function pantalla(dt){const W=ARMAS[J.arma],q=fs.length+G.cola.length;if(D.ron._t!==G.ronda+'|'+q){D.ron._t=G.ronda+'|'+q;D.ron.innerHTML='';D.ron.append(h('b',{class:'t'},G.ronda<0?'Prepárate':'Ronda '+(G.ronda+1)+' de '+RONDAS.length),q?(q===1?'Queda 1 falla':'Quedan '+q+' fallas'):'Sin fallas a la vista')}
    pon(D.vt,'txt',Math.ceil(J.vida)+' de vida');pon(D.vb,'w',(J.vida/100).toFixed(3));pon(D.eb,'w',(Math.max(0,J.esc)/100).toFixed(2));D.vid.classList.toggle('mal',J.vida<35);pon(D.ac,'txt',J.rec>0?'Recargando':J.carga>0?Math.round(J.carga*100)+' %':J.mun[J.arma]+' / '+W.carg);pon(D.an,'txt',W.n);pon(D.ag,'txt',J.gran+(J.gran===1?' granada, ':' granadas, ')+J.rep+(J.rep===1?' repuesto':' repuestos'));
    D.dan.style.opacity=Math.max(0,(+D.dan.style.opacity||0)-dt*1.8);if(G.av>0&&(G.av-=dt)<=0)D.av.innerHTML='';if(tn>0&&(tn-=dt)<=0)D.nota.textContent='';const b=fs.find(f=>f.k==='corto');if(D.jef.hidden===!!b)D.jef.hidden=!b;if(b)pon(D.jb,'w',cl(b.vida/b.max,0,1).toFixed(3));
    if(I.dig&&!G.dg){G.dg=true;nota('Analog apagado: la cruceta te mueve y la cámara te sigue')}else if(!I.dig&&G.dg){G.dg=false;nota('Analog encendido')}
    if(I.p.sel){G.mapa=!G.mapa;D.mc.width=G.mapa?345:180;D.mc.height=G.mapa?230:120;son.ui()}mapa();
    for(const k of ORDEN)pon(D['e_'+k],'cls',I.b[k]?'o':usos[k]?'u':'');[[D.pl,0],[D.pr,2]].forEach(([e,i])=>{const c=e.querySelector('.p');c.setAttribute('cx',((I.cr?.[i]||0)*9).toFixed(1));c.setAttribute('cy',((I.cr?.[i+1]||0)*9).toFixed(1))})}

  /* menús, manejables con el control o el mouse */
  let ops=[],foco=0,rep=0;
  function abreMenu(titulo,cuerpo,lista,h2=false,ayuda='Muévete con la cruceta o el stick izquierdo. ✕ elige.'){ops=lista;foco=0;menu.hidden=false;menu.innerHTML='';const op=h('div',{class:'op'+(h2?' h':'')});ops.forEach((o,i)=>{o.e=h('button',{type:'button',on:()=>{foco=i;elige(1)}},h('span',{},o.t),o.v?h('span',{}):'');o.e.onmousemove=e=>{if((e.movementX||e.movementY)&&foco!==i){foco=i;pintaMenu()}};op.append(o.e)});menu.append(h('div',{class:'caja'},h('h2',{class:'t'},titulo),...cuerpo,op,h('p',{class:'ayu'},ayuda)));pintaMenu();hud.style.visibility=modo==='inicio'||modo==='fin'?'hidden':''}
  const pintaMenu=()=>ops.forEach((o,i)=>{o.e.className=i===foco?'f':'';if(o.v)o.e.lastChild.textContent=o.v()});
  const elige=s=>{const o=ops[foco];if(!o)return;son.ini();son.ui();o.f(s);if(!menu.hidden)pintaMenu()};
  function mueveMenu(dt){const y=I.p.down?1:I.p.up?-1:Math.abs(I.ly)>.6?Math.sign(I.ly):0,x=I.p.right?1:I.p.left?-1:Math.abs(I.lx)>.6?Math.sign(I.lx):0;rep-=dt;const pulso=I.p.up||I.p.down||I.p.left||I.p.right;if((x||y)&&(pulso||rep<=0)){rep=.24;const o=ops[foco];if(y||!o?.v){foco=(foco+(y||x)+ops.length)%ops.length;son.ui();ops[foco].e.scrollIntoView({block:'nearest'})}else elige(x);pintaMenu()}else if(!x&&!y)rep=0;
    if(I.p.cro)elige(1);else if(I.p.cir)modo==='pausa'?sigue():modo==='inicio'||modo==='fin'?0:0;else if(I.p.sta&&modo==='pausa')sigue()}
  const ajustes=()=>[{t:'Zona muerta de los sticks',v:()=>OPC.dz+' %',f:s=>{OPC.dz=OPC.dz+s*2>30?0:OPC.dz+s*2<0?30:OPC.dz+s*2;guarda()}},{t:'Sensibilidad de la cámara',v:()=>OPC.sens+' %',f:s=>{OPC.sens=OPC.sens+s*10>200?40:OPC.sens+s*10<40?200:OPC.sens+s*10;guarda()}},{t:'Eje vertical de la cámara',v:()=>OPC.inv?'Invertido':'Normal',f:()=>{OPC.inv=!OPC.inv;guarda()}},{t:'Vibración',v:()=>!io.canRumble()?'Sin canal: conéctalo en el tester':OPC.vib?'Activada':'Desactivada',f:()=>{OPC.vib=!OPC.vib;guarda()}},{t:'Sonido',v:()=>OPC.son?'Activado':'Desactivado',f:()=>{OPC.son=!OPC.son;guarda()}}];
  const pantallaCompleta={t:'Pantalla completa',f:()=>{document.fullscreenElement?document.exitFullscreen():raiz.requestFullscreen?.().catch(()=>{})}};
  function inicio(){modo='inicio';const l=h('dl',{class:'acc'});ACC.forEach(([a,b])=>l.append(h('div',{},h('dt',{},a),h('dd',{},b))));
    abreMenu('Dentro del control',[h('p',{},'Estás sobre la placa de un control gigante. Elimina las fallas en tres rondas. Los sticks, botones y motores del escenario se mueven con los tuyos.'),l],[{t:'Empezar',f:empezar},pantallaCompleta,{t:'Volver al tester',f:salir}],true)}
  function empezar(){nueva();modo='juego';menu.hidden=true;hud.style.visibility='';R.g.visible=true;io.lock(true);son.ini()}
  function pausa(t='Pausa',txt=''){if(modo!=='juego')return;modo='pausa';V.corta();io.lock(false);abreMenu(t,txt?[h('p',{},txt)]:[],[{t:'Continuar',f:sigue},...ajustes(),pantallaCompleta,{t:'Partir de nuevo',f:empezar},{t:'Terminar y ver el resumen',f:resumen},{t:'Volver al tester',f:salir}],false,'✕ elige y ← → cambian un ajuste. Con la zona muerta en 0 %, un stick con deriva mueve la cámara solo.')}
  function sigue(){if(modo!=='pausa')return;if(!I.ok){nota('Conecta el control para seguir');return}modo='juego';menu.hidden=true;io.lock(true)}
  function resumen(){const gano=G.gano;modo='fin';V.corta();io.lock(false);const g=h('div',{class:'res'});for(const k of ORDEN){const n=usos[k]||0,b=Math.max(0,io.bounce(k)-(bo0[k]||0));g.append(h('div',n?{class:'u'}:{},h('b',{},SIM[k]),n?n+(n>1?' veces':' vez')+(b?', '+b+(b>1?' rebotes':' rebote'):''):'sin usar'))}
    const f=ORDEN.filter(k=>!usos[k]),c=h('div',{class:'cif'}),p=G.tiros?Math.round(G.dados/G.tiros*100):0;[['Fallas eliminadas',G.bajas],['Puntería',p+' %'],['Tiempo',(G.t/60|0)+':'+String(G.t%60|0).padStart(2,'0')],['Alcance del stick izquierdo',Math.min(100,Math.round(alc[0]*100))+' %'],['Alcance del stick derecho',Math.min(100,Math.round(alc[1]*100))+' %'],['Órdenes al motor grande',V.conteo[0]],['Órdenes al motor pequeño',V.conteo[1]]].forEach(([a,b])=>c.append(h('div',{},h('b',{class:'t'},String(b)),h('div',{},a))));
    abreMenu(gano?'Placa limpia':gano===false?'Las fallas ganaron':'Resumen de la partida',[h('p',{},f.length?'No usaste '+f.map(k=>SIM[k]).join(', ')+'. Presiónalos en el tester para completar la revisión.':'Usaste todos los botones del control.'),g,c],[{t:'Jugar de nuevo',f:empezar},{t:'Volver al tester',f:salir}],true)}
  function salir(){if(modo==='salio')return;modo='salio';V.corta();cancelAnimationFrame(raf);io.lock(false);son.fin();removeEventListener('resize',tam);removeEventListener('blur',alSalir);document.removeEventListener('visibilitychange',alOcultar);removeEventListener('keydown',tecla,true);if(document.fullscreenElement)document.exitFullscreen();S.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())if(m){m.map?.dispose();m.dispose()}});ren.dispose();raiz.remove();document.documentElement.style.overflow=scrollAntes;delete window.__juego;io.end()}

  /* ciclo */
  const tam=()=>{const w=innerWidth,hh=innerHeight;ren.setPixelRatio(pr);ren.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix()},alSalir=()=>pausa('Pausa','La ventana perdió el foco. El navegador solo entrega el control a la ventana activa.'),alOcultar=()=>document.hidden&&pausa(),tecla=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();modo==='juego'?pausa():modo==='pausa'?sigue():salir()}else if(modo!=='juego'&&/^(Arrow(Up|Down|Left|Right)|Enter)$/.test(e.key)){e.preventDefault();if(e.key==='Enter')elige(1);else{const o=ops[foco],s=/Down|Right/.test(e.key)?1:-1;if(/Left|Right/.test(e.key)&&o.v)elige(s);else{foco=(foco+s+ops.length)%ops.length;pintaMenu()}}}};
  addEventListener('resize',tam);addEventListener('blur',alSalir);document.addEventListener('visibilitychange',alOcultar);addEventListener('keydown',tecla,true);tam();
  function paso(dt){leer();reloj+=dt;if(modo==='juego'){if(!I.ok)pausa('Se cortó la conexión','Revisa el cable y el adaptador. Presiona un botón del control para volver.');else if(I.p.sta)pausa();else{G.t+=dt;jugador(dt);camara(dt);enemigos(dt);objetos(dt);rondas(dt);if(modo==='juego')pantalla(dt)}}
    else{if(modo!=='salio')mueveMenu(dt);if(modo==='inicio'){const a=reloj*.09;cam.position.set(Math.sin(a)*30,15,Math.cos(a)*24+2);cam.lookAt(0,0,-1)}}
    if(modo==='salio')return;raiz.classList.toggle('jugando',modo==='juego');reflejar(dt);V.paso(dt,reloj)}
  let raf,ant=performance.now(),mal=0,bien=0;
  function cuadro(t){raf=requestAnimationFrame(cuadro);const real=(t-ant)/1000;ant=t;if(real>0){paso(Math.min(.05,real));if(modo==='salio')return;ren.render(S,cam)}
    // si el equipo no alcanza, baja la resolución y luego las sombras
    if(real>.024&&real<.3)mal++;else bien++;if(mal+bien>90){if(mal>50){if(pr>.65){pr*=.82;tam()}else if(sol.castShadow)sol.castShadow=false}mal=bien=0}}
  nueva();aviso('');R.g.position.set(0,0,17);inicio();raf=requestAnimationFrame(cuadro);
  // acceso para las pruebas automáticas
  window.__juego={J,I,V,OPC,get G(){return G},get modo(){return modo},get fs(){return fs},get usos(){return usos},paso,parar(){cancelAnimationFrame(raf)},pinta(){ren.render(S,cam);return ren.info.render},empezar,resumen,nacer,salir,cercana,get pr(){return pr}};
  return true}
