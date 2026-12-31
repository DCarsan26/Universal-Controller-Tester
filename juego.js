// Out of Control! · juego de prueba del Universal Controller Tester.
// Tercera persona dentro de un control infestado de bichos zombis. Sticks, botones y motores del escenario se mueven con los del control real.
// Recibe del tester un objeto `io` con la lectura del control y la vibración; no lee el control por su cuenta.
import{T,cl,lerp,rnd,ang,TAU,suav,lienzo,material,pieza,junta,caja,cil,torno}from'./juego/base.js?v=2.2';
import{escenario,reflejos,ORDEN,POS,NIDOS}from'./juego/escenario.js?v=2.2';
import{plaga,geoPata,crea,blancos,piensa,TIPOS}from'./juego/bichos.js?v=2.2';
import{efectos}from'./juego/fx.js?v=2.2';
import{chispa,ARMAS}from'./juego/chispa.js?v=2.2';
import{sonido}from'./juego/sonido.js?v=2.2';
import{CSS,h,SIM,CONTROLES}from'./juego/interfaz.js?v=2.2';

const LX=31,LZ=20,GRAV=23,DUR=.46;
const RONDAS=[
  {t:'Algo camina en la placa',s:'Cucarachas zombis. Una ráfaga las bota; algunas se vuelven a levantar.',h:{cucaracha:11},max:6,e:1.1},
  {t:'Zumbidos en la oscuridad',s:'Las moscas escupen ácido. Cúbrete con L1.',h:{cucaracha:9,mosca:5},max:8,e:1},
  {t:'No las dejes acercarse',s:'Las garrapatas revientan. Que sea lejos de ti y cerca de las demás.',h:{cucaracha:10,garrapata:6,mosca:3},max:10,e:.85},
  {t:'La plaga',s:'Vienen todas. Escopeta de cerca, y no te quedes en un rincón.',h:{cucaracha:22,mosca:6,garrapata:5},max:15,e:.5},
  {t:'La Reina',s:'Salta sus ondas con ✕. Si embiste contra algo, queda aturdida.',h:{reina:1},max:12,e:.4,jefe:true}];
const OPC={dz:12,sens:100,inv:false,vib:true,son:true,mus:true,graf:0};
const NIV=[{n:'Altos',pr:1.5,s:1536},{n:'Medios',pr:1,s:1024},{n:'Livianos',pr:.78,s:1024},{n:'Muy livianos',pr:.6,s:512}];

/* ── choques ── */
function fisica(cols){
  const dentro=(c,x,z,r)=>c.k==='c'?(x-c.x)**2+(z-c.z)**2<(c.r+r)**2:Math.abs(x-c.x)<c.hx+r&&Math.abs(z-c.z)<c.hz+r;
  return{
    suelo(x,z,y,r=.25){let s=0;for(const c of cols)if(c.h<=y+.42&&c.h>s&&dentro(c,x,z,r))s=c.h;return s},
    empuja(p,r){for(const c of cols){if(p.y>c.h-.42||!dentro(c,p.x,p.z,r))continue;if(c.k==='c'){const d=Math.hypot(p.x-c.x,p.z-c.z)||.001,k=(c.r+r)/d;p.x=c.x+(p.x-c.x)*k;p.z=c.z+(p.z-c.z)*k}else{const dx=p.x-c.x,dz=p.z-c.z,ax=c.hx+r-Math.abs(dx),az=c.hz+r-Math.abs(dz);if(ax<az)p.x+=ax*(dx<0?-1:1);else p.z+=az*(dz<0?-1:1)}}p.x=cl(p.x,-LX,LX);p.z=cl(p.z,-LZ,LZ)},
    rayo(o,d,max){let t=max;if(d.y<0)t=Math.min(t,-o.y/d.y);if(t<0)t=0;
      for(const c of cols){let a=0,b=t,u,w;
        if(Math.abs(d.y)<1e-6){if(o.y<0||o.y>c.h)continue}else{u=-o.y/d.y;w=(c.h-o.y)/d.y;if(u>w){const q=u;u=w;w=q}if(u>a)a=u;if(w<b)b=w;if(a>b)continue}
        if(c.k==='b'){if(Math.abs(d.x)<1e-6){if(Math.abs(o.x-c.x)>c.hx)continue}else{u=(c.x-c.hx-o.x)/d.x;w=(c.x+c.hx-o.x)/d.x;if(u>w){const q=u;u=w;w=q}if(u>a)a=u;if(w<b)b=w;if(a>b)continue}if(Math.abs(d.z)<1e-6){if(Math.abs(o.z-c.z)>c.hz)continue}else{u=(c.z-c.hz-o.z)/d.z;w=(c.z+c.hz-o.z)/d.z;if(u>w){const q=u;u=w;w=q}if(u>a)a=u;if(w<b)b=w;if(a>b)continue}}
        else{const x=o.x-c.x,z=o.z-c.z,A=d.x*d.x+d.z*d.z,B=x*d.x+z*d.z,C=x*x+z*z-c.r*c.r;if(A<1e-9){if(C>0)continue}else{const D=B*B-A*C;if(D<0)continue;const q=Math.sqrt(D);u=(-B-q)/A;w=(-B+q)/A;if(u>a)a=u;if(w<b)b=w;if(a>b)continue}}
        if(a>0&&a<t)t=a}return t}}}
const corta=(o,d,c,r)=>{const x=c.x-o.x,y=c.y-o.y,z=c.z-o.z,b=x*d.x+y*d.y+z*d.z,q=b*b-(x*x+y*y+z*z)+r*r;return q<0||b<0?Infinity:Math.max(0,b-Math.sqrt(q))};
const centro=f=>({x:f.x,y:f.y+(f.k==='mosca'?0:f.k==='reina'?1.35:f.k==='garrapata'?.95:.42),z:f.z});

export function abrir(io){const NB={sel:io.nombres?.sel?.[0]||'Select',sta:io.nombres?.sta?.[0]||'Start'};
  const raiz=h('div',{id:'jg',role:'dialog','aria-label':'Out of Control!'}),est=h('style');est.textContent=CSS;const cv=h('canvas',{class:'v'});raiz.append(est,cv);
  let ren;try{ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch{return false}
  document.body.append(raiz);const antes=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  try{Object.assign(OPC,JSON.parse(localStorage.getItem('bc.juego')||'{}'))}catch{}
  const guarda=()=>{try{localStorage.setItem('bc.juego',JSON.stringify(OPC))}catch{}};let record=0;try{record=+localStorage.getItem('bc.oc')||0}catch{}
  const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
  ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,160);S.environment=reflejos(ren);S.environmentIntensity=.72;
  S.add(new T.HemisphereLight('#b9c4ee','#3a4a1e',1.02));const luna=new T.DirectionalLight('#eef0ff',2.55);luna.castShadow=true;Object.assign(luna.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:5,far:62});luna.shadow.bias=-.0005;luna.shadow.normalBias=.035;S.add(luna,luna.target);
  const lint=new T.SpotLight('#fff0cf',85,36,.46,.7,1.25);S.add(lint,lint.target);

  // miniaturas de las armas, tomadas de los propios modelos
  const Q=chispa(S),fotos=(()=>{const s=new T.Scene();s.environment=S.environment;s.environmentIntensity=1.6;s.add(new T.HemisphereLight('#fff','#776',2.4));const c=new T.PerspectiveCamera(8.6,2.5,.1,20),l=new T.DirectionalLight('#fff',2.5);l.position.set(2,3,-1);s.add(l);ren.setPixelRatio(1);ren.setSize(300,120,false);ren.setClearColor(0,0);
    return Q.armas.map((a,i)=>{const p=a.g.parent;s.add(a.g);a.g.position.set(0,0,0);a.g.rotation.set(0,0,0);a.g.scale.setScalar(1);const m=[-.36,-.4,-.52][i];c.position.set(4.6,.5,m);c.lookAt(0,[0,.05,.04][i],m);ren.render(s,c);const u=cv.toDataURL();p.add(a.g);return u})})();
  S.background=new T.Color('#12111c');S.fog=new T.Fog('#12141a',26,92);
  const esc=escenario(S),F=fisica(esc.cols),FX=efectos(S,F,geoPata()),H=plaga(S,geoPata()),son=sonido(OPC);

  /* objetos de la partida, en depósitos fijos */
  const pool=(n,f)=>Array.from({length:n},()=>{const m=f();m.visible=false;S.add(m);return{m,v:0}}),libre=l=>l.find(q=>q.v<=0)||l[0];
  const gA=new T.IcosahedronGeometry(.24,2),mA=new T.MeshStandardMaterial({color:'#a8ee2a',emissive:'#7ac414',emissiveIntensity:1.1,roughness:.1}),acido=pool(34,()=>new T.Mesh(gA,mA));
  const gR=new T.RingGeometry(.86,1,72,1).rotateX(-Math.PI/2),anillos=pool(4,()=>{const g=new T.Group(),m=()=>new T.MeshBasicMaterial({color:'#b6f02c',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}),a=new T.Mesh(gR,m()),b=new T.Mesh(new T.CylinderGeometry(1,1,.75,60,1,true),m());b.position.y=.4;g.add(a,b);g.mats=[a.material,b.material];return g});
  const mP=material({roughness:.35}),gGr=junta([pieza(cil(.13,.13,.34,14),'#16233f'),pieza(cil(.115,.115,.03,14),'#d5d8d6',[0,.18,0]),pieza(caja(.06,.3,.02,.005,1),'#c4cdd4',[0,0,-.125]),pieza(cil(.012,.012,.2,6),'#d5d8d6',[.05,-.24,0]),pieza(cil(.012,.012,.2,6),'#d5d8d6',[-.05,-.24,0]),pieza(new T.SphereGeometry(.045,8,6),'#ff5a1f',[0,.23,0],[0,0,0],1,2.4)]),granadas=pool(6,()=>{const m=new T.Mesh(gGr,mP);m.castShadow=true;return m});
  const PREM={alcohol:{n:'Alcohol isopropílico',g:junta([pieza(cil(.22,.24,.56,18),'#eef4f6'),pieza(cil(.1,.2,.12,16),'#eef4f6',[0,.33,0]),pieza(cil(.09,.09,.14,14),'#2557c0',[0,.45,0]),pieza(cil(.243,.243,.26,18,true),'#2557c0',[0,0,0],[0,0,0],1,.35),pieza(caja(.2,.07,.02,.004,1),'#ffffff',[0,0,.236],[0,0,0],1,.4),pieza(caja(.07,.2,.02,.004,1),'#ffffff',[0,0,.238],[0,0,0],1,.4)])},
    furia:{n:'Batería cargada',g:junta([pieza(cil(.2,.2,.6,18),'#17181b'),pieza(cil(.203,.203,.2,18,true),'#ffb21f',[0,.2,0],[0,0,0],1,.7),pieza(cil(.07,.07,.07,12),'#d5d8d6',[0,.33,0]),pieza(caja(.06,.26,.03,.005,1),'#fff2a8',[.02,-.06,.2],[0,0,-.35],1,1.4)])},
    aire:{n:'Aire comprimido',g:junta([pieza(cil(.2,.2,.66,18),'#e8edf0'),pieza(cil(.203,.203,.34,18,true),'#18a0a8',[0,-.04,0],[0,0,0],1,.35),pieza(cil(.1,.19,.09,16),'#aeb6bb',[0,.37,0]),pieza(cil(.05,.05,.1,10),'#15171a',[0,.46,0]),pieza(cil(.014,.014,.5,6),'#e0261a',[.2,.5,0],[0,0,1.35],1,.4)])}},premios=pool(8,()=>{const m=new T.Mesh(PREM.alcohol.g,mP);m.castShadow=true;return m});
  const marca=lienzo(128,128,c=>{const g=c.createRadialGradient(64,64,20,64,64,64);g.addColorStop(0,'#000');g.addColorStop(.7,'#4a7a10');g.addColorStop(.86,'#caff5a');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,128,128)}),aros=premios.map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1.6,1.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:marca,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;S.add(m);return m});

  /* interfaz */
  const hud=h('div',{class:'hud'}),pl=(c,...x)=>{const e=h('div',{class:'pl '+c},...x);hud.append(e);return e},D={};
  D.dan=h('div',{class:'dan'});D.vin=h('div',{class:'vin'});D.mi=h('div',{class:'mi',html:'<svg class="m0" viewBox="-40 -40 80 80"><g class="q"><path d="M0-9V-19"/><path d="M0 9V19"/><path d="M-9 0H-19"/><path d="M9 0H19"/></g><circle r="1.8"/></svg><svg class="m1" viewBox="-60 -60 120 120"><path class="q" d="M-30-17A34 34 0 0 1-17-30M17-30A34 34 0 0 1 30-17M30 17A34 34 0 0 1 17 30M-17 30A34 34 0 0 1-30 17"/><circle r="2"/></svg><svg class="m2" viewBox="-40 -40 80 80"><circle class="f" r="22"/><circle class="c" r="22" pathLength="100"/><path d="M0-28V-16M0 28V16M-28 0H-16M28 0H16"/><circle r="1.6"/></svg><svg class="hi" viewBox="-20 -20 40 40"><path d="M-14-14l7 7M14-14l-7 7M14 14l-7-7M-14 14l7-7"/></svg>'});hud.append(D.vin,D.dan,D.mi);const[m0,m1,m2,mh]=D.mi.children;
  D.ron=pl('ron');D.pun=pl('pun',D.pt=h('b',{class:'t'},'0'),D.pc=h('span',{class:'t co'}));
  D.vid=pl('vid',h('div',{class:'fila'},D.vt=h('b',{class:'t'}),D.kit=h('span',{class:'kit'})),h('div',{class:'ba'},D.vb=h('i')),h('div',{class:'ba e'},D.eb=h('i')));
  D.arm=pl('arm',D.fu=h('div',{class:'fu t'}),h('div',{class:'mu'},D.ac=h('b',{class:'t'}),D.at=h('span')),D.an=h('div',{class:'t no'}),D.sl=h('div',{class:'sl'},...ARMAS.map((a,i)=>h('div',{},h('img',{src:fotos[i],alt:''}),h('span',{},['←','↑','→'][i])))));
  D.map=pl('map',D.mc=h('canvas',{width:180,height:120}));D.av=pl('av');D.av.setAttribute('aria-live','polite');D.nota=pl('nota');D.jef=pl('jef',h('span',{class:'t'},'La Reina'),h('div',{class:'ba'},D.jb=h('i')));D.jef.hidden=true;
  const pal=()=>h('span',{class:'pa',html:'<svg viewBox="-16 -16 32 32"><circle r="13" fill="none" stroke="#6d5a86" stroke-width="1.5"/><circle class="p" r="5" fill="#f4ead0"/></svg>'});D.ent=pl('ent',D.pl=pal(),...ORDEN.map(k=>(D['e_'+k]=h('span',{},k==='sel'?'Se':k==='sta'?'St':SIM[k]))),D.pr=pal());raiz.append(hud);const menu=h('div',{class:'menu'});raiz.append(menu);

  /* entrada */
  const I={ok:false,b:{},p:{},n:{},lx:0,ly:0,rx:0,ry:0,dig:false,cr:[0,0,0,0]};let usos={},alc=[0,0],bo0={};
  const palanca=(x,y,e=1)=>{const d=OPC.dz/100,m=Math.hypot(x,y);if(m<=d)return[0,0];const k=Math.pow(Math.min(1,(m-d)/(.95-d)),e)/m;return[x*k,y*k]};
  function leer(){const s=io.state();I.ok=!!s;if(!s){for(const k of ORDEN){I.b[k]=false;I.p[k]=false}I.lx=I.ly=I.rx=I.ry=0;I.cr=[0,0,0,0];return}
    I.dig=s.dig;for(const k of ORDEN){const n=io.count(k),a=I.n[k]??n;I.p[k]=n>a;if(n>a)usos[k]=(usos[k]||0)+n-a;I.n[k]=n;I.b[k]=s.b[k]>.3||I.p[k]}
    if(I.dig){const x=(I.b.right?1:0)-(I.b.left?1:0),y=(I.b.down?1:0)-(I.b.up?1:0),m=Math.hypot(x,y)||1;I.lx=x/m;I.ly=y/m;I.rx=I.ry=0;s.a=[0,0,0,0]}
    else{[I.lx,I.ly]=palanca(s.a[0],s.a[1]);[I.rx,I.ry]=palanca(s.a[2],s.a[3],1.7);alc[0]=Math.max(alc[0],Math.hypot(s.a[0],s.a[1]));alc[1]=Math.max(alc[1],Math.hypot(s.a[2],s.a[3]))}I.cr=s.a}

  /* vibración. El motor grande admite fuerza; el pequeño solo encendido o apagado.
     Subfusil: el pequeño zumba parejo y el grande tiembla suave, alternado en cada tiro.
     Escopeta: patada a fondo de los dos motores y, después, dos golpecitos de la corredera.
     Cautín: el grande sube con la carga y descarga de una vez. */
  const V={g:0,gd:0,s:0,p:0,min:0,u:-1,up:-1,t:0,cola:[],conteo:[0,0],
    golpe(f,ms,sost=0){if(f*255>=this.g){this.g=f*255;this.gd=this.g/(ms/1000);this.s=sost/1000}},zumba(ms){this.p=Math.max(this.p,ms/1000)},luego(ms,f,mg,mp){this.cola.push({t:ms/1000,f,mg,mp})},
    rafaga(par){this.zumba(105);this.golpe(par?.42:.24,95)},escopeta(){this.g=0;this.golpe(1,220,110);this.zumba(170);this.luego(330,.34,60,45);this.luego(520,.5,75,60)},
    paso(dt,t){for(let i=this.cola.length;i--;){const c=this.cola[i];if((c.t-=dt)<=0){this.golpe(c.f,c.mg);this.zumba(c.mp);this.cola.splice(i,1)}}if(this.s>0)this.s-=dt;else this.g=Math.max(0,this.g-this.gd*dt);this.p-=dt;const on=OPC.vib&&modo==='juego',x=Math.max(this.g,this.min),q=on&&x>14?Math.min(255,58+Math.round(x/22)*22*.78|0):0,p=on&&this.p>0?1:0;esc.viva.mG.rotation.x+=q/255*52*dt;esc.viva.mP.rotation.x+=p*62*dt;
      if((q!==this.u||p!==this.up)&&t-this.t>.032){if(q&&this.u<=0)this.conteo[0]++;if(p&&this.up<=0)this.conteo[1]++;this.u=q;this.up=p;this.t=t;io.rumble(q,p)}},
    corta(){this.g=this.p=this.min=0;this.cola.length=0;this.u=this.up=0;io.rumble(0,0)}};

  /* partida */
  let modo='inicio',G,fs=[],reloj=0,sac=0,freno=0,tn=0;const J={},sacude=v=>{sac=Math.max(sac,v)};
  const aviso=(a,b='',t=3)=>{D.av.innerHTML='';if(a){D.av.append(h('b',{class:'t'},a),h('span',{},b));G.av=t}},nota=t=>{D.nota.textContent=t;tn=2.4};
  function nueva(){fs.length=0;for(const l of[acido,anillos,granadas,premios])for(const q of l){q.v=0;q.m.visible=false}aros.forEach(a=>a.visible=false);FX.limpia();usos={};alc=[0,0];V.conteo=[0,0];V.cola.length=0;bo0={};for(const k of ORDEN)bo0[k]=io.bounce(k);
    Object.assign(J,{x:0,y:0,z:15.5,vx:0,vy:0,vz:0,yaw:0,pies:0,atras:false,cy:0,cp:-.1,pat:0,vida:100,esc:100,kit:2,arma:0,mun:ARMAS.map(a=>a.carg),rec:0,recT:1,cad:0,carga:0,gran:3,tg:0,rueda:0,erueda:0,rx:0,rz:0,corre:false,suelo:true,fase:0,apunta:0,inv:0,mira:null,db:4,flor:0,cambia:0,bombeo:-1,cola:0,furia:0,lado:.9,par:false,pasoS:0});Q.P.arma=0;Q.P.ret=Q.P.cal=0;
    G={ronda:-1,pausaR:3,cola:[],tc:0,mapa:false,t:0,tiros:0,dados:0,bajas:0,av:0,fin:0,puntos:0,combo:0,tcom:0,mejor:0,vis:0,sinfin:false};aviso('Chispa, técnica encogida','Los bichos se comieron el control por dentro. Y no están vivos.',3.4)}
  const boca=new T.Vector3(),dir=new T.Vector3(),der=new T.Vector3(),pv=new T.Vector3(),vt=new T.Vector3();
  const mirar=()=>{const p=cl(J.cp+J.pat,-1.2,1.15),c=Math.cos(p);dir.set(-Math.sin(J.cy)*c,Math.sin(p),-Math.cos(J.cy)*c);der.set(Math.cos(J.cy),0,-Math.sin(J.cy))};
  const visible=(a,b)=>{const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,m=Math.hypot(x,y,z)||1;return F.rayo(a,{x:x/m,y:y/m,z:z/m},m)>=m-.3};
  const activo=f=>f.est!=='cae'||f.revive;
  const cercana=(lim,max=60)=>{let b=null,bm=1e9;for(const f of fs){if(f.est==='nace'&&f.t<.3||!activo(f))continue;const c=centro(f),dx=c.x-pv.x,dy=c.y-pv.y,dz=c.z-pv.z,m=Math.hypot(dx,dz),y=Math.atan2(-dx,-dz),p=Math.atan2(dy,m),e=Math.hypot(ang(y-J.cy),p-J.cp);if(e>lim||m>max)continue;const s=lim>2?m:e*20+m*.1;if(s<bm&&visible({x:J.x,y:J.y+1.5,z:J.z},c)){bm=s;b={f,y,p,d:m,e}}}return b};

  function nace(k,x,z){if(x===undefined){const l=NIDOS.filter(([a,b])=>Math.hypot(a-J.x,b-J.z)>10);[x,z]=l[Math.random()*l.length|0]||NIDOS[0];if(k==='reina'){x=0;z=-14.6}else{x+=rnd(.7,-.7);z+=rnd(.7,-.7)}}
    const f=crea(k,cl(x,-LX,LX),cl(z,-LZ,LZ));if(G.sinfin&&k!=='reina'){const m=1+(G.ronda-4)*.12;f.vida*=m;f.max*=m;f.vel*=Math.min(1.35,1+(G.ronda-4)*.04)}fs.push(f);FX.baba({x:f.x,y:.2,z:f.z},7,3.4);if(k==='reina'){sacude(.7);V.golpe(1,900);son.chilla('reina',1)}return f}
  function puntos(n,f){G.combo++;G.tcom=2.8;G.mejor=Math.max(G.mejor,G.combo);const m=Math.min(8,1+(G.combo/4|0));G.puntos+=n*m;if(G.combo>2)son.combo(G.combo)}
  function suelta(p){const r=Math.random(),k=r<.13?'alcohol':r<.175?'furia':r<.215?'aire':null;if(!k)return;pon(k,p)}
  function pon(k,p){const q=libre(premios);q.v=17;q.k=k;q.m.geometry=PREM[k].g;q.m.visible=true;q.x=p.x;q.z=p.z;q.y=F.suelo(p.x,p.z,1.5,.2);const a=aros[premios.indexOf(q)];a.visible=true;a.position.set(q.x,q.y+.05,q.z)}
  // o: {p punto, gib deshace el cuerpo, dx,dz,fu empuje, crit}
  function herir(f,d,o={}){if(f.muere||!activo(f))return;f.vida-=d;f.golpe=.1;const c=o.p||centro(f);FX.baba(c,o.gib?5:3,o.gib?6:3.6);if(o.fu&&f.k!=='reina'){f.kx+=(o.dx||0)*o.fu;f.kz+=(o.dz||0)*o.fu}if(f.k==='cucaracha'&&!o.suave)f.aturde=Math.max(f.aturde||0,o.gib?.5:.16);if(f.est==='salta'&&o.gib)f.est='anda';if(f.vida<=0)matar(f,o)}
  function matar(f,o={}){if(f.muere)return;const c=centro(f),e=cl(1-Math.hypot(f.x-J.x,f.z-J.z)/22,.12,1);
    if(f.k==='cucaracha'&&!o.gib&&f.est!=='cae'){f.est='cae';f.t=0;f.vida=9;f.revive=!f.ya&&Math.random()<.2;f.y+=.3;FX.baba(c,10,4.5);FX.mancha(f.x,f.z,1.7,f.y+.5);son.aplasta(.6);if(!f.revive){G.bajas++;puntos(TIPOS[f.k].pts,f);if(Math.random()<.5)suelta(f)}return}
    f.muere=f.fuera=true;if(!(f.est==='cae'&&!f.revive)){G.bajas++;puntos(TIPOS[f.k].pts+(o.crit?25:0),f)}
    if(f.k==='garrapata'){revienta(f);return}
    if(f.k==='reina'){son.explota(1.2);son.chilla('reina',1);FX.restos(c,18,22,13,2.4);FX.baba(c,90,13);for(let i=0;i<9;i++)FX.mancha(f.x+rnd(4,-4),f.z+rnd(4,-4),rnd(4.5,2));FX.onda(c,8,'#b6f02c',.5);FX.humo(c,10,3,'#8fae5a',.5);FX.luz(c,'#b6ff4a',260,.5);sacude(1);V.golpe(1,1500);V.zumba(700);freno=.5;for(const q of fs)if(q!==f&&!q.muere)setTimeout(()=>modo==='juego'&&matar(q,{gib:true}),rnd(900,150));return}
    FX.restos(c,f.k==='mosca'?3:rnd(6,3)|0,f.k==='mosca'?3:5,o.fuerte?9:6.5,.95);FX.baba(c,o.fuerte?26:16,o.fuerte?8:6);FX.mancha(f.x,f.z,o.fuerte?3:2.2,f.y+.5);son.aplasta(1);V.golpe(.3*e,110);suelta(f)}
  function revienta(f){const c=centro(f),q=Math.hypot(f.x-J.x,f.z-J.z),e=cl(1-q/18,0,1);FX.onda(c,4.2,'#a6f02c',.34);FX.baba(c,54,10);FX.restos(c,7,5,9);FX.mancha(f.x,f.z,5.4,f.y+.5);FX.humo(c,5,1.9,'#9fc45a',.5);FX.luz(c,'#a6ff3a',150,.24);son.explota(.35+.5*e);son.aplasta(1.1);sacude(.55*e);V.golpe(.3+.7*e,420);if(q<4)danar(22*cl(1.35-q/4,.4,1),f);for(const g of fs)if(g!==f&&!g.muere){const d=Math.hypot(g.x-f.x,g.z-f.z);if(d<4.6)herir(g,95*(1.1-d/6),{gib:true,dx:(g.x-f.x)/d,dz:(g.z-f.z)/d,fu:12,fuerte:true})}}
  function explota(p,r,d){const q=Math.hypot(p.x-J.x,p.y-J.y-1,p.z-J.z),e=cl(1-q/22,0,1);FX.onda(p,r,'#ff9a2a',.34);FX.onda(p,r*.6,'#fff0b0',.18);FX.chispas(p,30,14);FX.humo(p,8,1.9,'#6a6570',.6);FX.luz(p,'#ffa03a',220,.26);FX.mancha(p.x,p.z,3.4,p.y+.3,'#1a1410');son.explota(.4+.7*e);sacude(.2+.6*e);V.golpe(.3+.7*e,560);if(e>.4)V.zumba(180);for(const f of fs){if(f.muere)continue;const c=centro(f),k=Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z)-TIPOS[f.k].r;if(k<r){const m=Math.hypot(c.x-p.x,c.z-p.z)||1;herir(f,d*(1-.55*Math.max(0,k)/r),{gib:true,fuerte:true,dx:(c.x-p.x)/m,dz:(c.z-p.z)/m,fu:14})}}}
  function danar(d,o){if(J.inv>0||modo!=='juego'||J.vida<=0||G.fin)return;if(I.b.L1&&J.esc>0){J.esc=Math.max(0,J.esc-d*1.25);V.zumba(150);V.golpe(.4,130);Q.P.dolor=.6;son.escudo();if(J.esc<=0)nota('Escudo agotado');return}
    J.vida-=d;J.inv=.5;Q.P.dolor=1;D.dan.style.opacity=.85;son.dolor();V.golpe(cl(d/16,.55,1),340);V.zumba(120);sacude(.38);if(o){const m=Math.hypot(J.x-o.x,J.z-o.z)||1;J.vx+=(J.x-o.x)/m*8;J.vz+=(J.z-o.z)/m*8}
    if(J.vida<=0){J.vida=0;G.fin=2.6;G.gano=false;aviso('Te comieron','',9);son.pierde();son.animo(0);FX.baba({x:J.x,y:1,z:J.z},24,6,'#ffb21f');FX.humo({x:J.x,y:.8,z:J.z},6,1.4);V.golpe(1,1100);freno=.35}}
  const C={J,F,fx:FX,V,son,sacude,danar,cuantos:()=>fs.length,ve:f=>visible(centro(f),{x:J.x,y:J.y+1.2,z:J.z}),nace:(k,x,z)=>{if(fs.length<22){const f=nace(k,x,z);f.dur=.5}},
    escupe(f,v,g=0){const c=f.k==='reina'?{x:f.x-Math.sin(f.yaw)*3.2,y:f.y+1.3,z:f.z-Math.cos(f.yaw)*3.2}:{x:f.x,y:f.y-.25,z:f.z},dx=J.x+J.vx*.28-c.x,dz=J.z+J.vz*.28-c.z,m=Math.hypot(dx,dz)||1,t=m/v,a=Math.cos(g),s=Math.sin(g),q=libre(acido);Object.assign(q,{v:4,x:c.x,y:c.y,z:c.z,a:(dx*a-dz*s)/m*v,b:(J.y+1-c.y)/t+4.5*t,c:(dx*s+dz*a)/m*v});q.m.visible=true;son.escupe()},
    anillo(f){const q=libre(anillos);Object.assign(q,{v:3.2,x:f.x,z:f.z,r:2,dio:false});q.m.visible=true}};

  /* disparo */
  function dispara(k=1){const w=ARMAS[J.arma],e=J.arma===1;G.tiros++;Q.boca(boca);mirar();const ap=J.apunta>.55,abre=(w.disp+J.flor)*(ap?(e?w.mira/w.disp:.3):1)*(I.dig?.4:1)*(J.corre?1.3:1),golp=new Map(),ini=.25-J.db*.08,ox=J.x+der.x*J.lado,oy=J.y+1.72,oz=J.z+der.z*J.lado; // la bala sale por la línea de la mira, desde la altura de Chispa
    for(let i=0;i<(w.perd||1);i++){let sx,sy;if(e){const a=i/w.perd*TAU*1.618+rnd(.5),r=abre*Math.sqrt((i+.4)/w.perd);sx=Math.cos(a)*r;sy=Math.sin(a)*r}else{sx=rnd(abre,-abre);sy=rnd(abre,-abre)}
      const d={x:dir.x+der.x*sx,y:dir.y+sy,z:dir.z+der.z*sx},m=Math.hypot(d.x,d.y,d.z);d.x/=m;d.y/=m;d.z/=m;const o={x:ox+d.x*ini,y:oy+d.y*ini,z:oz+d.z*ini},T0=F.rayo(o,d,95);let t=T0;const lista=[];
      for(const f of fs){if(f.muere||!activo(f)||(f.est==='nace'&&f.t<.15))continue;const bl=blancos(f);let b=Infinity,ix=0;for(let j=0;j<bl.length;j++){const q=corta(o,d,bl[j],bl[j].r*(e?1.3:1.12));if(q<b){b=q;ix=j}}if(b<T0)lista.push([b,f,ix])}
      lista.sort((a,b)=>a[0]-b[0]);const da=w.carga?lista:lista.slice(0,1);if(da.length&&!w.carga)t=da[0][0];const p={x:o.x+d.x*t,y:o.y+d.y*t,z:o.z+d.z*t};
      for(const[b,f,ix]of da){const g=golp.get(f)||{d:0,crit:false};g.d+=w.dano*k*(ix===0?1.6:1)*(e?cl(1.12-b/30,.3,1):1);g.crit||=ix===0;g.p={x:o.x+d.x*b,y:o.y+d.y*b,z:o.z+d.z*b};golp.set(f,g)}
      if(!da.length&&t<94){FX.chispas(p,e?2:3,7);if(!e||i%3===0)FX.polvo(p,1,2)}
      if(e){if(i%2===0)FX.trazo(boca,p,.6,.05)}else if(w.carga){FX.trazo(boca,p,5,.3,'#ff7a2a');FX.trazo(boca,p,1.6,.36,'#fff2c0');FX.humo(p,3,.8,'#b9a08a',.4)}else FX.trazo(boca,p,.8,.055)}
    let cr=false,mat=false;for(const[f,g]of golp){const v=f.vida;herir(f,g.d,{p:g.p,gib:e||!!w.carga,fuerte:g.d>70,crit:g.crit,dx:dir.x,dz:dir.z,fu:e?Math.min(17,g.d*.17):w.carga?9:1.1});cr||=g.crit;mat||=v>0&&f.vida<=0}
    if(golp.size){G.dados++;son.toca(cr);D.mi.classList.remove('dio');void D.mi.offsetWidth;D.mi.classList.add('dio');D.mi.classList.toggle('mata',mat)}
    const yaw=J.cy;Q.P.ret=1;if(e){son.escopeta();FX.fogonazo(boca,yaw,-J.cp,2.3,190);FX.humo(boca,3,.7,'#c9c2d2',.42);J.pat+=w.pata*(ap?.8:1);J.cy+=rnd(.012,-.012);sacude(.5);V.escopeta();J.bombeo=0;if(golp.size)freno=Math.max(freno,.055)}
    else if(w.carga){son.cautin(k);FX.fogonazo(boca,yaw,-J.cp,1.9*k,170*k);J.pat+=w.pata*k;sacude(.36*k);V.g=0;V.golpe(k,330);V.zumba(200*k)}
    else{J.par=!J.par;son.rafaga();FX.fogonazo(boca,yaw,-J.cp,rnd(1.25,.85),75);J.pat+=w.pata*(ap?.6:1);J.cy+=rnd(.0055,-.0055)*(ap?.6:1);J.flor=Math.min(w.flor,J.flor+.0055);Q.P.cal=Math.min(1.1,Q.P.cal+.035);sacude(.07);V.rafaga(J.par);Q.expulsa(vt);FX.casquillo(vt.x,vt.y,vt.z,der.x,der.z);if(Math.random()<.16)FX.humo(boca,1,.4,'#c9c2d2',.28)}}
  const cambia=i=>{if(i===J.arma||J.cambia>0)return;J.sig=i;J.cambia=.34;J.rec=0;J.carga=0;V.min=0;son.ui();V.zumba(55)};

  function jugador(dt){const w=ARMAS[J.arma],vivo=J.vida>0;J.pat*=Math.exp(-(J.arma===1?7:10)*dt);mirar();
    const ob=cercana(.1),vs=2.95*OPC.sens/100*lerp(1,[.5,.62,.36][J.arma],J.apunta)*(ob?.62:1);J.cy-=I.rx*vs*dt;J.cp=cl(J.cp-I.ry*(OPC.inv?-1:1)*vs*.72*dt,-1.05,.8);
    if(I.dig){J.cy-=I.lx*1.7*dt;const o=cercana(1.25,34);if(o&&(I.b.R2||I.b.L2)){J.cy+=ang(o.y-J.cy)*Math.min(1,9*dt);J.cp+=(o.p-J.cp)*Math.min(1,9*dt)}else J.cp+=(-.1-J.cp)*Math.min(1,2*dt)}
    if(I.p.L2){const o=cercana(.22);if(o)J.mira={f:o.f,t:.15}}if(I.p.R3){const o=cercana(9);J.mira=o?{f:o.f,t:.32}:{y:J.yaw,p:-.1,t:.25};V.zumba(40)}
    if(J.mira){if(J.mira.f){pv.set(J.x,J.y+1.72,J.z).addScaledVector(der,J.lado);const c=centro(J.mira.f),x=c.x-pv.x,z=c.z-pv.z;J.mira.y=Math.atan2(-x,-z);J.mira.p=Math.atan2(c.y-pv.y,Math.hypot(x,z))}const k=Math.min(1,dt*1.6/J.mira.t);J.cy+=ang(J.mira.y-J.cy)*k;J.cp+=(J.mira.p-J.cp)*k;J.mira.t-=dt;if(J.mira.t<=0)J.mira=null}
    const cubre=vivo&&I.b.L1&&J.esc>0;J.apunta=lerp(J.apunta,vivo&&I.b.L2&&!cubre&&J.rueda<=0&&J.cambia<=0?1:0,Math.min(1,13*dt));
    const f={x:-Math.sin(J.cy),z:-Math.cos(J.cy)},r={x:Math.cos(J.cy),z:-Math.sin(J.cy)};let mx=0,mz=0;if(vivo){mx=r.x*I.lx-f.x*I.ly;mz=r.z*I.lx-f.z*I.ly}const mag=Math.min(1,Math.hypot(mx,mz));
    const act=vivo&&!cubre&&(I.b.R2||I.b.L2||J.carga>0||J.act>0);J.act=I.b.R2||I.b.L2?.55:(J.act||0)-dt;
    if(vivo){if(I.p.L3)J.corre=!J.corre;if(mag<.3||I.b.L2)J.corre=false;const vel=(J.corre?9.2:6)*(I.b.L2?.55:1)*(cubre?.7:1);
      J.erueda-=dt;if(I.p.cir&&J.erueda<=0){const m=mag>.1?Math.hypot(mx,mz):0;J.rx=m?mx/m:f.x;J.rz=m?mz/m:f.z;J.rueda=DUR;J.erueda=.72;J.inv=Math.max(J.inv,.42);son.rueda();V.zumba(120);V.golpe(.3,160);FX.polvo({x:J.x,y:J.y+.2,z:J.z},5,2)}
      const ac=J.suelo?14:5;if(J.rueda>0){J.rueda-=dt;const q=14*(.45+.55*J.rueda/DUR)+2;J.vx=J.rx*q;J.vz=J.rz*q}else{J.vx=lerp(J.vx,mx*vel,Math.min(1,ac*dt));J.vz=lerp(J.vz,mz*vel,Math.min(1,ac*dt))}
      if(I.p.cro&&J.suelo&&J.rueda<=0){J.vy=9;J.suelo=false;son.salto();V.zumba(40)}}
    else{J.vx*=1-4*dt;J.vz*=1-4*dt}
    J.vy-=GRAV*dt;J.x+=J.vx*dt;J.z+=J.vz*dt;J.y+=J.vy*dt;F.empuja(J,.42);const su=F.suelo(J.x,J.z,J.y-Math.min(0,J.vy)*dt);
    if(J.y<=su){if(!J.suelo&&J.vy<-6){const q=cl(-J.vy/22,.2,.7);V.golpe(q,150);son.cae(q);FX.polvo({x:J.x,y:su+.1,z:J.z},5,2)}J.y=su;J.vy=0;J.suelo=true}else if(J.y>su+.05)J.suelo=J.suelo&&J.y<su+.42&&J.vy<=0?(J.y=su,true):false;
    const sp=Math.hypot(J.vx,J.vz);J.fase+=sp*dt*1.95;if(J.suelo&&sp>1&&J.rueda<=0){const q=J.fase/Math.PI|0;if(q!==J.pasoS){J.pasoS=q;son.pisa()}}
    J.inv-=dt;J.esc=cubre?J.esc-12*dt:Math.min(100,J.esc+(I.b.L1?0:17)*dt);J.furia-=dt;J.flor=Math.max(0,J.flor-dt*.09);
    // cambio de arma: △ pasa a la siguiente; la cruceta elige una
    if(vivo){if(I.p.tri)cambia((J.arma+1)%3);if(!I.dig){if(I.p.left)cambia(0);if(I.p.up)cambia(1);if(I.p.right)cambia(2);if(I.p.down){if(J.kit>0&&J.vida<100){J.kit--;J.vida=Math.min(100,J.vida+50);son.vida();V.zumba(220);FX.baba({x:J.x,y:1.2,z:J.z},14,3,'#8fe0ff');nota('Contactos limpios: +50 de vida')}else nota(J.kit?'Ya tienes la vida completa':'No te queda alcohol')}}}
    if(J.cambia>0){const a=J.cambia;J.cambia-=dt;if(a>.17&&J.cambia<=.17){J.arma=J.sig;Q.P.arma=J.arma;Q.P.ret=0;J.bombeo=-1;J.cad=0;son.elige();V.zumba(70);V.golpe(.3,60)}}
    // corredera de la escopeta: atrás y adelante, con su sonido
    let bom=0;if(J.bombeo>=0){const a=J.bombeo;J.bombeo+=dt;const b=J.bombeo;if(J.arma===1){if(a<.3&&b>=.3){son.corre1();Q.expulsa(vt);FX.cartucho(vt.x,vt.y,vt.z,der.x,der.z)}if(a<.5&&b>=.5)son.corre2();bom=cl((b-.27)/.13,0,1)*cl((.62-b)/.14,0,1)}if(b>.7)J.bombeo=-1}
    const W=ARMAS[J.arma],rap=J.furia>0?.6:1;J.cad-=dt;if(I.p.R2)J.cola=.28;J.cola-=dt;
    if(vivo&&I.p.squ&&J.mun[J.arma]<W.carg&&J.rec<=0&&J.cambia<=0){J.rec=J.recT=W.rec;son.carg1();V.zumba(60)}
    if(J.mun[J.arma]<=0&&J.rec<=0&&J.cad<=0&&J.cambia<=0&&vivo){J.rec=J.recT=W.rec*(W.porUno?1.2:1);son.vacio();son.carg1()}
    if(J.rec>0){if(W.porUno&&J.cola>0&&J.mun[J.arma]>0){J.rec=0}else if((J.rec-=dt)<=0){if(W.porUno){J.mun[1]++;son.cartucho();V.zumba(50);if(J.mun[1]<W.carg)J.rec=J.recT=W.rec;else{son.corre2();V.golpe(.4,70)}}else{J.mun[J.arma]=W.carg;son.carg2();V.zumba(90);V.golpe(.35,70)}}}
    V.min=0;const puede=vivo&&!cubre&&J.rueda<=0&&J.cambia<=0&&J.rec<=0&&J.mun[J.arma]>0,gasta=()=>{if(J.furia<=0)J.mun[J.arma]--;J.cad=Math.max(J.cad,-dt)+W.cad*rap};
    if(puede){if(W.carga){if(I.b.R2&&J.cad<=0){J.carga=Math.min(1,J.carga+dt/(W.carga*rap));V.min=26+J.carga*165;if((J.tc=(J.tc||0)-dt)<=0){J.tc=.075;son.carga(J.carga)}sacude(J.carga*.06)}else if(J.carga>0){const c=J.carga;J.carga=0;if(c>.2){gasta();dispara(c)}}}
      else if(J.cad<=0&&(W.auto?I.b.R2:J.cola>0)){J.cola=0;gasta();dispara()}}else if(!puede)J.carga=0;
    if(J.gran<3&&(J.tg-=dt)<=0){J.gran++;J.tg=7}if(vivo&&I.p.R1){if(J.gran>0){J.gran--;if(J.gran===2)J.tg=7;const q=libre(granadas);Object.assign(q,{v:1.5,x:J.x+der.x*.5,y:J.y+1.5,z:J.z+der.z*.5,a:dir.x*17+J.vx*.4,b:dir.y*17+5.5,c:dir.z*17+J.vz*.4});q.m.visible=true;son.rueda();V.zumba(80)}else nota('Las granadas se recargan solas')}
    // orientación: el torso sigue la mira; las piernas, el movimiento
    const md=Math.atan2(-mx,-mz);J.yaw+=ang((act||J.apunta>.3?J.cy:mag>.12?md:J.yaw)-J.yaw)*Math.min(1,(act?22:12)*dt);let pi=J.yaw;J.atras=false;if(mag>.12){pi=md;if(act&&Math.abs(ang(md-J.yaw))>1.75){pi=md+Math.PI;J.atras=true}}J.pies+=ang(pi-J.pies)*Math.min(1,13*dt);
    const u=J.recT?1-J.rec/J.recT:0;Q.pose(dt,{x:J.x,y:J.y,z:J.z,vx:J.vx,vz:J.vz,pies:J.pies,yaw:J.yaw,pitch:J.cp+J.pat,fase:J.fase,suelo:J.suelo,rueda:J.rueda,durR:DUR,rx:J.rx,rz:J.rz,activo:act,corre:J.corre,atras:J.atras,recarga:J.rec>0?cl(u,.001,1):0,cambia:J.cambia>0?1-J.cambia/.34:0,bombeo:bom,carga:J.carga,cubre,energia:J.esc/100,visible:vivo&&!(J.inv>0&&J.rueda<=0&&J.inv<.45&&(J.inv*18|0)%2)})}

  function camara(dt){const w=ARMAS[J.arma],a=J.apunta;pv.set(J.x,J.y+1.72,J.z);mirar();const lado=lerp(.95,.72,a),s=Math.max(0,Math.min(lado,F.rayo(pv,der,lado+.3)-.3));J.lado=s;pv.addScaledVector(der,s);const at={x:-dir.x,y:-dir.y,z:-dir.z},q=lerp(4.7,w.dist,a);let d=Math.min(q,F.rayo(pv,at,q+.35)-.35);d=Math.max(.7,d);J.db=d<J.db?d:lerp(J.db,d,Math.min(1,9*dt));
    cam.position.set(pv.x+at.x*J.db,Math.max(.3,pv.y+at.y*J.db),pv.z+at.z*J.db);sac=Math.max(0,sac-dt*1.75);if(sac&&!quieto){const k=sac*sac*.55;cam.position.x+=rnd(k,-k);cam.position.y+=rnd(k,-k);cam.position.z+=rnd(k,-k)}vt.copy(cam.position).add(dir);cam.lookAt(vt);if(sac&&!quieto)cam.rotateZ(rnd(1,-1)*sac*sac*.03);
    const fv=lerp(J.corre?68:61,w.fov,a)+J.pat*30;if(Math.abs(cam.fov-fv)>.04){cam.fov=lerp(cam.fov,fv,Math.min(1,13*dt));cam.updateProjectionMatrix()}
    const o={x:cam.position.x+dir.x*(J.db+.3),y:cam.position.y+dir.y*(J.db+.3),z:cam.position.z+dir.z*(J.db+.3)},lim=F.rayo(o,dir,90);let en=false;for(const f of fs)if(activo(f)&&blancos(f).some(b=>corta(o,dir,b,b.r*1.1)<lim)){en=true;break}D.mi.classList.toggle('en',en)}
  const alumbra=(x,z)=>{const k=38/luna.shadow.mapSize.x,X=Math.round(x/k)*k,Z=Math.round(z/k)*k;luna.position.set(X+11,30,Z+8);luna.target.position.set(X,0,Z)};

  function objetos(dt){
    for(const q of acido)if(q.v>0){q.v-=dt;q.b-=9*dt;const x=q.a*dt,y=q.b*dt,z=q.c*dt,m=Math.hypot(x,y,z)||1e-6,t=F.rayo(q,{x:x/m,y:y/m,z:z/m},m+.2);q.x+=x;q.y+=y;q.z+=z;q.m.position.set(q.x,q.y,q.z);q.m.scale.set(1,1,1.25+Math.sin(q.v*30)*.25);q.m.lookAt(q.x+x,q.y+y,q.z+z);let fin=false;if(J.vida>0&&Math.hypot(q.x-J.x,q.y-J.y-1,q.z-J.z)<(I.b.L1&&J.esc>0?1.45:.8)){danar(10,q);fin=true}else if(t<m+.15||q.v<=0||q.y<.1)fin=true;if(fin){q.v=0;q.m.visible=false;FX.baba(q,8,3.6);if(q.y<4)FX.mancha(q.x,q.z,1.4,q.y+.3)}}
    for(const q of anillos)if(q.v>0){q.v-=dt;q.r+=10*dt;q.m.position.set(q.x,.3,q.z);q.m.scale.set(q.r,1,q.r);const o=cl(1.15-q.r/28,0,1);q.m.mats[0].opacity=o*.8;q.m.mats[1].opacity=o*.4;if(!q.dio&&J.vida>0&&Math.abs(Math.hypot(J.x-q.x,J.z-q.z)-q.r)<.75&&J.y<.8){q.dio=true;danar(17,q)}if(q.v<=0||q.r>30){q.v=0;q.m.visible=false}}
    for(const q of granadas)if(q.v>0){q.b-=17*dt;q.x+=q.a*dt;q.z+=q.c*dt;q.y+=q.b*dt;q.v-=dt;const s=F.suelo(q.x,q.z,q.y+.3,.1)+.2;if(q.y<s){q.y=s;q.b*=-.42;q.a*=.62;q.c*=.62}const o={x:q.x,y:q.y-.2,z:q.z};F.empuja(o,.2);if(o.x!==q.x){q.a*=-.5;q.x=o.x}if(o.z!==q.z){q.c*=-.5;q.z=o.z}q.m.position.set(q.x,q.y,q.z);q.m.rotation.x+=(4+Math.hypot(q.a,q.c))*dt;q.m.rotation.z+=3*dt;if(Math.random()<dt*24)FX.chispas(q,1,2);if(q.v<=0||fs.some(f=>activo(f)&&blancos(f).some(b=>Math.hypot(b.x-q.x,b.y-q.y,b.z-q.z)<b.r+.3))){q.v=0;q.m.visible=false;explota({x:q.x,y:q.y,z:q.z},5.4,120)}}
    premios.forEach((q,i)=>{if(q.v<=0)return;q.v-=dt;q.m.rotation.y+=2.2*dt;q.m.position.set(q.x,q.y+.62+Math.sin(reloj*3+i)*.12,q.z);q.m.visible=q.v>3||(q.v*6|0)%2===0;const a=aros[i];a.material.opacity=.55+.25*Math.sin(reloj*5);if(J.vida>0&&Math.hypot(q.x-J.x,q.z-J.z)<1.5&&Math.abs(J.y-q.y)<2){q.v=0;V.zumba(160);V.golpe(.35,120);if(q.k==='alcohol'){J.kit++;son.toma();nota('Alcohol isopropílico: úsalo con ↓')}else if(q.k==='furia'){J.furia=9;son.furia();nota('Batería cargada: disparo rápido y sin gastar munición')}else{son.explota(.6);nota('Aire comprimido: fuera de aquí');FX.onda({x:J.x,y:1,z:J.z},12,'#8fe8ff',.5);FX.humo({x:J.x,y:.6,z:J.z},10,2.2,'#dff4fa',.5);sacude(.5);V.golpe(1,450);for(const f of fs){const m=Math.hypot(f.x-J.x,f.z-J.z)||1;if(m<13)herir(f,75,{gib:true,dx:(f.x-J.x)/m,dz:(f.z-J.z)/m,fu:26})}}}if(q.v<=0){q.v=0;q.m.visible=a.visible=false}})}
  function rondas(dt){if(G.tcom>0&&(G.tcom-=dt)<=0)G.combo=0;
    if(G.fin){G.fin-=dt;if(G.fin<=0)resumen();return}
    const R=G.R;if(G.cola.length){if((G.tc-=dt)<=0&&fs.length<R.max){nace(G.cola.shift());G.tc=R.e*rnd(1.3,.6)}}
    else if(R?.jefe&&fs.some(f=>f.k==='reina')){if((G.tc-=dt)<=0&&fs.length<6){nace(Math.random()<.25?'mosca':'cucaracha');G.tc=5.5}}
    else if(!fs.length){if(G.pausaR>0){if((G.pausaR-=dt)<=0)abreRonda()}else if(G.ronda>=RONDAS.length-1&&!G.sinfin){G.fin=3.6;G.gano=true;aviso('Placa limpia','La Reina cayó. Por esta noche, el control es tuyo.',9);son.gana();son.animo(1)}else{G.pausaR=4;aviso('Silencio en la placa','Recarga con □. Ya vienen más.',3);son.animo(1);if(J.kit<2)pon('alcohol',{x:cl(J.x+rnd(4,-4),-29,29),z:cl(J.z+rnd(4,-4),-18,18)})}}}
  function abreRonda(){G.ronda++;let R=RONDAS[G.ronda];if(!R){const n=G.ronda-4,j=n%5===0;R={t:'Plaga sin fin, oleada '+(G.ronda+1),s:j?'Volvió la Reina, y no vino sola.':'Más duras y más rápidas.',h:{cucaracha:16+n*2,mosca:4+n,garrapata:3+n},max:Math.min(20,14+n),e:.42,jefe:j};if(j)R.h={reina:1,...R.h}}G.R=R;G.cola=Object.entries(R.h).flatMap(([k,n])=>Array(n).fill(k)).sort((a,b)=>(b==='reina')-(a==='reina')||Math.random()-.5);G.tc=.6;aviso((G.sinfin?'':'Escena '+(G.ronda+1)+': ')+R.t,R.s,4.2);son.ronda();son.animo(R.jefe?3:2);V.golpe(.6,500)}

  /* marcador */
  const mc=D.mc.getContext('2d');function mapa(){const w=D.mc.width,hh=D.mc.height,k=w/66,X=x=>(x+33)*k,Z=z=>(z+22)*k;mc.fillStyle='#0d3a2c';mc.fillRect(0,0,w,hh);mc.fillStyle='#ffffff30';for(const c of esc.cols){if(c.h<.6)continue;if(c.k==='c'){mc.beginPath();mc.arc(X(c.x),Z(c.z),c.r*k,0,7);mc.fill()}else mc.fillRect(X(c.x-c.hx),Z(c.z-c.hz),c.hx*2*k,c.hz*2*k)}mc.fillStyle='#8fd41c55';for(const[x,z]of NIDOS){mc.beginPath();mc.arc(X(x),Z(z),1.7*k,0,7);mc.fill()}mc.fillStyle='#8fe0ff';for(const q of premios)if(q.v>0)mc.fillRect(X(q.x)-3,Z(q.z)-3,6,6);
    for(const f of fs){if(!activo(f))continue;mc.fillStyle=f.k==='reina'?'#ff5a1f':'#c8f23a';mc.beginPath();mc.arc(X(f.x),Z(f.z),(f.k==='reina'?2.4:1.1)*k*(G.mapa?1:1.25),0,7);mc.fill()}mc.save();mc.translate(X(J.x),Z(J.z));mc.rotate(-J.cy);mc.fillStyle='#ffb21f';mc.strokeStyle='#17071f';mc.lineWidth=1.5;mc.beginPath();const s=G.mapa?9:7;mc.moveTo(0,-s*1.3);mc.lineTo(s*.8,s);mc.lineTo(0,s*.5);mc.lineTo(-s*.8,s);mc.closePath();mc.fill();mc.stroke();mc.restore()}
  const pon1=(e,p,v)=>{if(e['_'+p]!==v){e['_'+p]=v;p==='txt'?e.textContent=v:p==='w'?e.style.transform=`scaleX(${v})`:e.className=v}};let tm=0;
  function pantalla(dt){const W=ARMAS[J.arma],q=fs.filter(activo).length+G.cola.length,rr=G.ronda+'|'+q;if(D.ron._t!==rr){D.ron._t=rr;D.ron.innerHTML='';D.ron.append(h('b',{class:'t'},G.ronda<0?'Prepárate':G.sinfin?'Oleada '+(G.ronda+1):'Escena '+(G.ronda+1)+' de '+RONDAS.length),h('span',{},q?(q===1?'Queda 1 bicho':'Quedan '+q+' bichos'):'Nada se mueve'))}
    if(G.vis!==G.puntos){G.vis+=Math.ceil((G.puntos-G.vis)*Math.min(1,9*dt));pon1(D.pt,'txt',G.vis.toLocaleString('es-CL'))}const mu=Math.min(8,1+(G.combo/4|0));pon1(D.pc,'txt',G.combo>1?G.combo+' seguidos'+(mu>1?' ×'+mu:''):'');
    pon1(D.vt,'txt',String(Math.ceil(J.vida)));pon1(D.vb,'w',(J.vida/100).toFixed(3));pon1(D.eb,'w',(Math.max(0,J.esc)/100).toFixed(2));D.vid.classList.toggle('mal',J.vida<35);pon1(D.kit,'txt',J.kit+' alcohol · '+J.gran+(J.gran===1?' granada':' granadas'));
    pon1(D.ac,'txt',J.furia>0?'∞':String(J.mun[J.arma]));pon1(D.at,'txt',J.rec>0?'Recargando':J.furia>0?'Batería '+Math.ceil(J.furia)+' s':'de '+W.carg);pon1(D.an,'txt',W.n);D.arm.classList.toggle('poco',J.mun[J.arma]<=W.carg*.25&&J.furia<=0);[...D.sl.children].forEach((e,i)=>pon1(e,'cls',i===J.arma?'s':''));D.arm.classList.toggle('fur',J.furia>0);
    // mira propia de cada arma: el subfusil se abre con la ráfaga, la escopeta marca su dispersión y el cautín se llena
    m0.style.display=J.arma===0?'':'none';m1.style.display=J.arma===1?'':'none';m2.style.display=J.arma===2?'':'none';const px=innerHeight/2/Math.tan(cam.fov*Math.PI/360),ap=J.apunta>.55;if(J.arma===0){const g=(W.disp+J.flor)*(ap?.3:1)*px;m0.style.transform=`scale(${cl(.62+g/34,.6,2.2).toFixed(2)})`}else if(J.arma===1){const g=lerp(W.disp,W.mira,J.apunta)*px;m1.style.transform=`scale(${cl(g/34,.6,4).toFixed(2)})`}else m2.querySelector('.c').style.strokeDashoffset=100-J.carga*100;
    D.dan.style.opacity=Math.max(J.vida<30&&J.vida>0?.22+.12*Math.sin(reloj*6):0,(+D.dan.style.opacity||0)-dt*1.7);if(G.av>0&&(G.av-=dt)<=0)D.av.innerHTML='';if(tn>0&&(tn-=dt)<=0)D.nota.textContent='';const b=fs.find(f=>f.k==='reina');if(D.jef.hidden===!!b)D.jef.hidden=!b;if(b)pon1(D.jb,'w',cl(b.vida/b.max,0,1).toFixed(3));
    if(io.mudo()&&!G.mu){G.mu=true;nota('El adaptador no contesta a la vibración: desenchufa su USB y vuelve a conectarlo')}
    if(I.dig&&!G.dg){G.dg=true;nota('Analog apagado: la cruceta te mueve y la cámara te sigue')}else if(!I.dig&&G.dg){G.dg=false;nota('Analog encendido')}
    if(I.p.sel){G.mapa=!G.mapa;D.mc.width=G.mapa?345:180;D.mc.height=G.mapa?230:120;son.ui()}if((tm-=dt)<=0){tm=.05;mapa()}
    for(const k of ORDEN)pon1(D['e_'+k],'cls',I.b[k]?'o':usos[k]?'u':'');[[D.pl,0],[D.pr,2]].forEach(([e,i])=>{const c=e.querySelector('.p');c.setAttribute('cx',((I.cr?.[i]||0)*9).toFixed(1));c.setAttribute('cy',((I.cr?.[i+1]||0)*9).toFixed(1))})}

  /* menús, manejables con el control, el teclado o el mouse */
  let ops=[],foco=0,rep=0,ctl=null,sale=0;const logo=()=>h('img',{class:'logo',src:'juego/medios/logo.svg',alt:'Out of Control!'});
  function abreMenu(cl2,cuerpo,lista,{ayuda='Muévete con la cruceta o el stick izquierdo. ✕ elige.',f0=0,h2=false}={}){ctl=null;ops=lista;foco=f0;menu.hidden=false;menu.className='menu '+cl2;menu.innerHTML='';const op=h('div',{class:'op'+(h2?' h':'')});ops.forEach((o,i)=>{o.e=h('button',{type:'button',on:()=>{foco=i;elige(1)}},h('span',{},o.t),o.v?h('span',{}):'');o.e.onmousemove=e=>{if((e.movementX||e.movementY)&&foco!==i){foco=i;pintaMenu()}};op.append(o.e)});menu.append(h('div',{class:'caja'},...cuerpo,op,h('p',{class:'ayu'},ayuda)));pintaMenu();hud.style.visibility=modo==='pausa'?'':'hidden'}
  const pintaMenu=()=>ops.forEach((o,i)=>{o.e.className=i===foco?'f':'';if(o.v)o.e.lastChild.textContent=o.v()});
  const elige=s=>{const o=ops[foco];if(!o)return;son.ini();son.elige();o.f(s);if(!menu.hidden&&ops.includes(o))pintaMenu()};
  function mueveMenu(dt){if(ctl){muestraControles(dt);return}const y=I.p.down?1:I.p.up?-1:Math.abs(I.ly)>.6?Math.sign(I.ly):0,x=I.p.right?1:I.p.left?-1:Math.abs(I.lx)>.6?Math.sign(I.lx):0;rep-=dt;const pulso=I.p.up||I.p.down||I.p.left||I.p.right;if((x||y)&&(pulso||rep<=0)){rep=.24;const o=ops[foco];if(y||!o?.v){foco=(foco+(y||x)+ops.length)%ops.length;son.ui();ops[foco].e.scrollIntoView({block:'nearest'})}else elige(x);pintaMenu()}else if(!x&&!y)rep=0;if(I.p.cro)elige(1);else if(I.p.cir&&atras){son.ui();atras()}else if(I.p.sta&&modo==='pausa')sigue()}
  let atras=null;
  const ajustes=()=>[{t:'Zona muerta de los sticks',v:()=>OPC.dz+' %',f:s=>{OPC.dz=OPC.dz+s*2>30?0:OPC.dz+s*2<0?30:OPC.dz+s*2;guarda()}},{t:'Sensibilidad de la cámara',v:()=>OPC.sens+' %',f:s=>{OPC.sens=OPC.sens+s*10>200?40:OPC.sens+s*10<40?200:OPC.sens+s*10;guarda()}},{t:'Eje vertical de la cámara',v:()=>OPC.inv?'Invertido':'Normal',f:()=>{OPC.inv=!OPC.inv;guarda()}},{t:'Vibración',v:()=>!io.canRumble()?io.falta()?'Conectar':'No disponible':OPC.vib?'Activada':'Desactivada',f:()=>{if(io.canRumble()){OPC.vib=!OPC.vib;guarda()}else if(io.falta())conectaVib(()=>opciones(atras))}},{t:'Efectos de sonido',v:()=>OPC.son?'Activados':'Desactivados',f:()=>{OPC.son=!OPC.son;guarda()}},{t:'Música',v:()=>OPC.mus?'Activada':'Desactivada',f:()=>{OPC.mus=!OPC.mus;guarda()}},{t:'Gráficos',v:()=>OPC.graf?NIV[OPC.graf-1].n:'Automáticos ('+NIV[niv].n.toLowerCase()+')',f:s=>{OPC.graf=(OPC.graf+s+NIV.length+1)%(NIV.length+1);guarda();nivel(OPC.graf?OPC.graf-1:1);fijo=0}}];
  // El permiso lo da el navegador y solo acepta un clic del mouse o Enter, no un botón del control.
  async function conectaVib(vuelve){const r=await io.conecta();if(modo==='juego'||modo==='salio')return;if(r==='ok'){OPC.vib=true;guarda();vuelve()}const a=menu.querySelector('.ayu');if(a)a.textContent=r==='ok'?'Vibración conectada: tu control debería dar un golpe ahora.':r==='gesto'?'Haz clic en Conectar vibración con el mouse: el navegador no acepta el botón del control para dar este permiso.':r==='no'?'No se eligió ningún adaptador. Márcalo en la lista y confirma.':'No se pudo conectar: '+r}
  const vibra=v=>io.falta()?[{t:'Conectar vibración',f:()=>conectaVib(v)}]:[];
  const opciones=v=>{atras=v;abreMenu('col',[h('h2',{class:'t'},'Opciones')],[...ajustes(),{t:'Volver',f:v}],{ayuda:'← → cambian un ajuste. ○ vuelve. Con la zona muerta en 0 %, un stick con deriva mueve la cámara solo.'})};
  const completa={t:'Pantalla completa',f:()=>{document.fullscreenElement?document.exitFullscreen():raiz.requestFullscreen?.().catch(()=>{})}};
  // qué hace cada botón, con el control real iluminando su línea
  function controles(v){atras=v;abreMenu('ctl',[h('h2',{class:'t'},'Controles')],[{t:'Volver',f:v}],{ayuda:'Presiona un botón de tu control para ver qué hace. '+NB.sta+' vuelve.'});ctl={v,t:0};sale=0;const fila=(k,s)=>{const e=h('div',{class:'li'},h('b',{class:'t'},NB[k]||CONTROLES[k][0]),h('span',{},CONTROLES[k][1]));e.k=k;return e},iz=['L2','L1','dpad','down','L3','lst','sel'],de=['R2','R1','tri','cir','cro','squ','R3','rst','sta'];ctl.e=[...iz,...de].map(k=>fila(k));const g=h('div',{class:'cg'},h('div',{class:'ci'},...ctl.e.slice(0,iz.length)),h('div',{class:'cf'},...(io.esquema?[io.esquema()]:[h('img',{src:'ds2.jpg',alt:'Control DualShock 2'}),h('p',{},'Con Analog apagado, la cruceta te mueve y la cámara te sigue.')])),h('div',{class:'cd'},...ctl.e.slice(iz.length)));menu.querySelector('h2').after(g)}
  function muestraControles(dt){for(const e of ctl.e){const k=e.k,o=k==='dpad'?I.b.left||I.b.up||I.b.right:k==='lst'?Math.hypot(I.lx,I.ly)>.3:k==='rst'?Math.hypot(I.rx,I.ry)>.3:I.b[k];pon1(e,'cls',o?'li o':'li')}if(I.p.sta&&!sale)sale=.22;if(sale>0&&(sale-=dt)<=0){const v=ctl.v;sale=0;v()}}
  function inicio(){modo='inicio';atras=null;son.animo(0);abreMenu('ini',[logo(),h('p',{class:'le'},'Chispa abrió un control para cambiarle la goma a un botón. Algo mordió el cautín, hubo un fogonazo y despertó adentro, encogida y acompañada.')],[{t:'Empezar',f:empezar},...vibra(inicio),{t:'Controles',f:()=>controles(inicio)},{t:'Opciones',f:()=>opciones(inicio)},completa,{t:'Volver al tester',f:salir}],{ayuda:record?'Récord: '+record.toLocaleString('es-CL')+' puntos. ✕ elige.':undefined})}
  function empezar(){nueva();modo='juego';atras=null;menu.hidden=true;hud.style.visibility='';io.lock(true);son.ini();son.animo(1);V.golpe(.85,300,60);V.zumba(200)}
  let txtP='';function menuPausa(){atras=sigue;abreMenu('col',[h('h2',{class:'t'},txtP?'Se cortó la conexión':'Pausa'),txtP?h('p',{},txtP):''],[{t:'Continuar',f:sigue},...vibra(menuPausa),{t:'Controles',f:()=>controles(menuPausa)},{t:'Opciones',f:()=>opciones(menuPausa)},completa,{t:'Partir de nuevo',f:empezar},{t:'Terminar y ver el resumen',f:resumen},{t:'Volver al tester',f:salir}],{ayuda:'✕ elige. ○ o Start continúan.'})}
  function pausa(t=''){if(modo!=='juego')return;modo='pausa';txtP=t;V.corta();io.lock(false);son.animo(0);menuPausa()}
  function sigue(){if(modo!=='pausa')return;if(!I.ok){nota('Conecta el control para seguir');return}modo='juego';atras=null;ctl=null;menu.hidden=true;io.lock(true);son.animo(G.R?.jefe&&fs.length?3:fs.length?2:1)}
  function resumen(){const gano=G.gano;modo='fin';atras=null;V.corta();io.lock(false);son.animo(0);const nr=G.puntos>record;if(nr){record=G.puntos;try{localStorage.setItem('bc.oc',record)}catch{}}
    const g=h('div',{class:'res'});for(const k of ORDEN){const n=usos[k]||0,b=Math.max(0,io.bounce(k)-(bo0[k]||0));g.append(h('div',n?{class:'u'}:{},h('b',{},(NB[k]||SIM[k])),n?n+(n>1?' veces':' vez')+(b?', '+b+(b>1?' rebotes':' rebote'):''):'sin usar'))}
    const f=ORDEN.filter(k=>!usos[k]),c=h('div',{class:'cif'}),p=G.tiros?Math.round(G.dados/G.tiros*100):0;[[nr?'Puntaje, nuevo récord':'Puntaje',G.puntos.toLocaleString('es-CL')],['Bichos eliminados',G.bajas],['Mejor racha',G.mejor],['Puntería',p+' %'],['Tiempo',(G.t/60|0)+':'+String(G.t%60|0).padStart(2,'0')],['Alcance de los sticks',Math.min(100,Math.round(alc[0]*100))+' % y '+Math.min(100,Math.round(alc[1]*100))+' %'],['Órdenes a los motores',V.conteo[0]+' al grande, '+V.conteo[1]+' al pequeño']].forEach(([a,b])=>c.append(h('div',{},h('b',{class:'t'},String(b)),h('div',{},a))));
    abreMenu('fin',[h('h2',{class:'t'},gano?'Placa limpia':gano===false?'Te comieron':'Fin de la función'),c,h('p',{},f.length?'Botones que no usaste: '+f.map(k=>(NB[k]||SIM[k])).join(', ')+'. Presiónalos en el tester para completar la revisión.':'Usaste todos los botones del control.'),g],[...(gano&&!G.sinfin?[{t:'Seguir en plaga sin fin',f:()=>{G.fin=0;G.gano=undefined;G.sinfin=true;G.pausaR=2.5;J.vida=100;J.kit=Math.max(2,J.kit);modo='juego';menu.hidden=true;hud.style.visibility='';io.lock(true);son.animo(1);aviso('Plaga sin fin','A ver cuánto duras.',2.5)}}]:[]),{t:'Jugar de nuevo',f:empezar},{t:'Volver al tester',f:salir}],{h2:true})}
  function salir(){if(modo==='salio')return;modo='salio';V.corta();cancelAnimationFrame(raf);io.lock(false);son.fin();removeEventListener('resize',tam);removeEventListener('blur',alSalir);document.removeEventListener('visibilitychange',alOcultar);removeEventListener('keydown',tecla,true);if(document.fullscreenElement)document.exitFullscreen();S.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())if(m){for(const k of['map','normalMap','roughnessMap','emissiveMap'])m[k]?.dispose();m.dispose()}});S.environment?.dispose();ren.dispose();ren.forceContextLoss?.();raiz.remove();document.documentElement.style.overflow=antes;delete window.__juego;io.end()}

  /* calidad: se decide en el menú y durante el juego solo baja si hace falta */
  let niv=1,fijo=0;const tam=()=>{const w=innerWidth,hh=innerHeight;ren.setPixelRatio(Math.min(NIV[niv].pr,Math.max(1,devicePixelRatio||1)*(NIV[niv].pr<1?NIV[niv].pr:1.5)));ren.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix()};
  function nivel(n){niv=cl(n,0,NIV.length-1);const s=NIV[niv].s;if(luna.shadow.mapSize.x!==s){luna.shadow.mapSize.set(s,s);luna.shadow.map?.dispose();luna.shadow.map=null}tam()}
  const med={n:0,s:0,m:0,sube:true};function mide(ms){if(ms>250)return;med.s+=ms;med.n++;if(OPC.graf||med.n<100)return;const m=med.s/med.n;med.n=med.s=0;med.m=m;if(fijo>0)fijo--;else if(m>(modo==='juego'?21.5:19.5)&&niv<NIV.length-1){med.sube=false;nivel(niv+1);fijo=modo==='juego'?3:1}else if(modo!=='juego'&&med.sube&&m<17.6&&niv>0){nivel(niv-1);fijo=1}}

  const alSalir=()=>pausa('La ventana perdió el foco. El navegador solo entrega el control a la ventana activa.'),alOcultar=()=>{son.silencio(document.hidden);if(document.hidden)pausa()},tecla=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();modo==='juego'?pausa():atras?atras():modo==='inicio'||modo==='fin'?salir():0}else if(modo!=='juego'&&/^(Arrow(Up|Down|Left|Right)|Enter)$/.test(e.key)){e.preventDefault();if(e.key==='Enter')elige(1);else{const o=ops[foco],s=/Down|Right/.test(e.key)?1:-1;if(/Left|Right/.test(e.key)&&o.v)elige(s);else{foco=(foco+s+ops.length)%ops.length;pintaMenu()}}}};
  addEventListener('resize',tam);addEventListener('blur',alSalir);document.addEventListener('visibilitychange',alOcultar);addEventListener('keydown',tecla,true);nivel(OPC.graf?OPC.graf-1:1);

  /* escena del menú: Chispa espera mientras la rondan */
  const vit=[];for(let i=0;i<7;i++){const f=crea('cucaracha',rnd(14,-14),rnd(-3,-14));f.est='anda';f.y=0;vit.push(f)}{const f=crea('mosca',5,-6);f.est='anda';f.y=2.6;f.cd=1e9;vit.push(f)}
  const JV={x:0,y:0,z:-8,vx:0,vz:0,vida:100},CV={...C,J:JV,danar(){},escupe(){},ve:()=>false,son:{...son,chilla(){},muerde(){}}};
  function vitrina(dt){const t=reloj;JV.x=Math.sin(t*.37)*13;JV.z=-7+Math.cos(t*.53)*6;for(const f of vit){f.cd=1;piensa(f,dt,CV)}H.pinta(vit,t);const a=Math.sin(t*.16)*.16;Q.pose(dt,{x:0,y:0,z:14.2,vx:0,vz:0,pies:2.62+a*.4,yaw:2.5+a,pitch:.05+Math.sin(t*.4)*.06,fase:0,suelo:true,rueda:0,durR:DUR,activo:(t%9)>6.4,corre:false,recarga:0,cambia:0,bombeo:0,carga:0,cubre:false,energia:1,visible:true});Q.P.arma=(t/9|0)%3;cam.fov=lerp(cam.fov,36,.2);cam.updateProjectionMatrix();const an=cam.aspect<1.2?0:1;cam.position.set(2.5+Math.sin(t*.13)*.3+.0*an,1.35+Math.sin(t*.21)*.12,18.9);cam.lookAt(-1.35*an,1.18,14);alumbra(0,10);lint.position.set(3,4.5,19);lint.target.position.set(0,.8,14);if(Math.random()<dt*.9)FX.baba({x:rnd(12,-12),y:.2,z:rnd(6,-12)},3,3)}

  /* ciclo */
  function paso(dt){leer();reloj+=dt;if(modo==='juego'){if(!I.ok)pausa('Revisa el cable y el adaptador. Presiona un botón del control para volver.');else if(I.p.sta)pausa();else{let d=dt;if(freno>0){freno-=dt;d=dt*.12}G.t+=dt;jugador(d);camara(dt);for(const f of fs)if(!f.muere)piensa(f,d,C);
        for(let i=0;i<fs.length;i++){const a=fs[i];if(a.k==='mosca'||a.est==='cae'||a.est==='nace')continue;for(let j=i+1;j<fs.length;j++){const b=fs[j];if(b.k==='mosca'||b.est==='cae'||b.est==='nace')continue;const x=a.x-b.x,z=a.z-b.z,m=Math.hypot(x,z),k=(a.k==='reina'||b.k==='reina'?2.9:1.25)-m;if(k>0&&m>.01){const p=a.k==='reina'?0:b.k==='reina'?1:.5;a.x+=x/m*k*p;a.z+=z/m*k*p;b.x-=x/m*k*(1-p);b.z-=z/m*k*(1-p)}}if(J.vida>0&&J.y<1.2){const x=J.x-a.x,z=J.z-a.z,m=Math.hypot(x,z),k=(a.k==='reina'?2.7:.95)-m;if(k>0&&m>.01){J.x+=x/m*k*.4;J.z+=z/m*k*.4}}}
        for(let i=fs.length;i--;){const f=fs[i];if(f.revienta&&!f.muere)matar(f,{gib:true});if(f.fuera)fs.splice(i,1)}objetos(d);rondas(d);H.pinta(fs,G.t);FX.paso(d,cam);alumbra(J.x-Math.sin(J.cy)*7,J.z-Math.cos(J.cy)*7);lint.position.set(J.x+der.x*.3,J.y+1.75,J.z+der.z*.3);lint.target.position.set(lint.position.x+dir.x*9,lint.position.y+dir.y*9,lint.position.z+dir.z*9);if(modo==='juego')pantalla(dt)}}
    else{if(modo!=='salio')mueveMenu(dt);if(modo==='inicio'){vitrina(dt);FX.paso(dt,cam)}}
    if(modo==='salio')return;raiz.classList.toggle('jugando',modo==='juego');esc.paso(dt,I);V.paso(dt,reloj)}
  let raf,ant=performance.now();function cuadro(t){raf=requestAnimationFrame(cuadro);const ms=t-ant;ant=t;if(ms<=0)return;paso(Math.min(.05,ms/1000));if(modo==='salio')return;ren.render(S,cam);mide(ms)}
  nueva();aviso('');inicio();
  // deja listos los programas de la tarjeta gráfica para que el primer disparo no dé un tirón
  {const oc=[];S.traverse(o=>{if(!o.visible){oc.push(o);o.visible=true}});cam.position.set(0,6,24);cam.lookAt(0,0,0);H.pinta([...vit,crea('garrapata',3,3),crea('reina',0,-5)],0);ren.render(S,cam);oc.forEach(o=>o.visible=false)}
  raf=requestAnimationFrame(cuadro);
  // acceso para las pruebas automáticas
  window.__juego={J,I,V,OPC,Q,cam,get G(){return G},get modo(){return modo},get fs(){return fs},get usos(){return usos},paso,parar(){cancelAnimationFrame(raf)},pinta(){ren.render(S,cam);return ren.info.render},empezar,resumen,nace,matar,herir,salir,cercana,centro,pon,controles:()=>controles(modo==='pausa'?menuPausa:inicio),nivel,get niv(){return niv},med,ARMAS};
  return true}
