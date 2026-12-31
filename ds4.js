/* DualShock 4: esquema, lectura directa del control, revisión y pruebas de lo que un DualShock 2 no tiene.
   index.html carga este archivo antes que su propio código y le pasa sus utilidades en K.
   Fuentes de los datos: hid-playstation (kernel de Linux) y SDL para los informes y la calibración; dualshock-tools (MIT) para la tabla de placas;
   WebHID-DS4 de Denis Seleznev (MIT) para la verificación de la firma; DS4AudioStreamer (MIT) y psdevwiki para el parlante. */
window.DS4=K=>{
const{$,esc,log,say,ask,until,wait,guard,prog,sleep,lim,Sal,Out,Hid,list,pct}=K;

/* ───────── 1. Esquema ───────── */
// La foto se pide a Wikimedia Commons. Para servirla desde el repositorio basta con guardar la imagen como ds4.jpg y cambiar esta línea.
const FOTO='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent('Sony DualShock 4 wireless controller for PlayStation 4 (black) - top view.jpg')+'?width=1920';
// Contorno del control, para recortar el fondo de la foto. Si la foto no carga, queda como silueta.
const CONT='M206 1040C208 960 214 905 230 835C243 780 262 715 286 629C296 590 312 562 330 545C345 530 362 510 381 480C388 474 394 471 400 468C420 455 442 448 467 448C500 448 527 458 544 477C552 481 575 482 628 482L638 478H1052L1060 483C1100 484 1130 484 1150 479C1160 465 1185 450 1223 450C1260 450 1285 460 1297 472C1318 480 1325 505 1350 529C1378 560 1392 590 1404 646C1425 735 1462 860 1478 960C1486 1010 1488 1060 1484 1110C1478 1185 1440 1283 1353 1283C1275 1283 1230 1200 1200 1120C1180 1065 1172 1010 1157 985C1150 968 1135 955 1122 950C1100 967 1075 975 1048 975C1010 975 975 960 956 944H736C712 962 680 975 638 975C610 975 585 966 566 952C552 955 546 962 542 975C530 1020 505 1095 470 1168C440 1230 400 1281 342 1281C260 1281 215 1200 209 1120Z';
const foto=(x='')=>`<image href="${FOTO}" width="1650" height="1650" onerror="this.ownerSVGElement.classList.add('sf');this.remove()"${x}/>`;
const tecla=(c,d,x,y)=>`<g data-c="${c}"><path class="key" d="${d}"/>${c[1]==='2'?`<clipPath id="k${c}"><path d="${d}"/></clipPath><rect class="nv" id="n${c}" x="${x-90}" y="300" width="180" height="90" clip-path="url(#k${c})"/>`:''}<path class="f" d="${d}"/><text x="${x}" y="${y}">${c}</text></g>`;
const zona=(c,s)=>`<g data-c="${c}">${s}</g>`,bot=(c,x,y,r=43)=>zona(c,`<circle class="f" cx="${x}" cy="${y}" r="${r}"/>`);
const VB='180 288 1335 1010',SVG=`<defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4d51"/><stop offset=".18" stop-color="#24262a"/><stop offset="1" stop-color="#0b0c0e"/></linearGradient>
<linearGradient id="cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34373b"/><stop offset="1" stop-color="#141518"/></linearGradient><filter id="de" x="-40%" y="-250%" width="180%" height="600%"><feGaussianBlur stdDeviation="20"/></filter>
<clipPath id="ct"><path d="${CONT}"/></clipPath><clipPath id="cl"><ellipse cx="628" cy="797" rx="80" ry="77"/></clipPath><clipPath id="cr"><ellipse cx="1051" cy="794" rx="80" ry="76"/></clipPath><clipPath id="cp"><rect x="637" y="482" width="422" height="205" rx="18"/></clipPath></defs>
<g id="luz"><rect class="ha" x="690" y="416" width="316" height="60" rx="20" filter="url(#de)"/><path class="ba" d="M716 424H980L1000 490H696Z"/></g>
${tecla('L2','M396 386C394 338 404 312 432 308H510C538 312 548 338 546 386Z',471,361)}${tecla('R2','M1149 386C1147 338 1157 312 1185 308H1263C1291 312 1301 338 1299 386Z',1224,361)}
${tecla('L1','M392 492V428C392 410 404 398 424 398H518C538 398 550 410 550 428V492Z',471,437)}${tecla('R1','M1145 492V428C1145 410 1157 398 1177 398H1271C1291 398 1303 410 1303 428V492Z',1224,437)}
<path d="${CONT}" fill="url(#cu)"/><g clip-path="url(#ct)">${foto()}</g>
${zona('up','<path class="f" d="M408 552Q408 545 415 545H456Q463 545 463 552V595L443 626Q436 634 429 626L408 595Z"/>')}${zona('left','<path class="f" d="M333 617Q333 607 343 607H392L424 636Q430 643 424 650L398 675H343Q333 675 333 665Z"/>')}
${zona('right','<path class="f" d="M458 650Q452 643 458 636L490 607H536Q546 607 546 617V660Q546 670 536 670H492Z"/>')}${zona('down','<path class="f" d="M430 660Q437 652 444 660L471 691V733Q471 743 461 743H412Q402 743 402 733V691Z"/>')}
${bot('tri',1245,550)}${bot('squ',1153,642)}${bot('cir',1346,642)}${bot('cro',1253,732)}${zona('sel','<rect class="f" x="561" y="495" width="44" height="65" rx="21"/>')}${zona('sta','<rect class="f" x="1087" y="494" width="41" height="65" rx="20"/>')}${bot('ps',843,830,37)}
${zona('tou','<rect class="f" x="637" y="482" width="422" height="205" rx="18"/>')}<rect id="luz2" x="642" y="482" width="412" height="7" rx="3.5"/><g id="tq" clip-path="url(#cp)"><path class="tr"/><path class="tr"/><circle class="td" r="21"/><circle class="td b" r="21"/></g>
<rect class="pz" id="zpa" x="783" y="709" width="120" height="58" rx="14"/><rect class="pz" id="zex" x="783" y="919" width="80" height="27" rx="13"/><circle class="pz" id="zau" cx="887" cy="934" r="18"/>
<ellipse cx="628" cy="806" rx="86" ry="84" fill="#0b0c0d"/><ellipse cx="1051" cy="803" rx="86" ry="83" fill="#0b0c0d"/>
${zona('L3',`<g id="capl">${foto(' clip-path="url(#cl)"')}<ellipse class="f" cx="628" cy="797" rx="78" ry="75"/><text x="628" y="808">L3</text></g>`)}${zona('R3',`<g id="capr">${foto(' clip-path="url(#cr)"')}<ellipse class="f" cx="1051" cy="794" rx="78" ry="74"/><text x="1051" y="805">R3</text></g>`)}
<g id="mB"><circle class="mo" cx="332" cy="1060" r="64"/><g class="g"><circle cx="332" cy="1060" r="52" fill="transparent"/><path class="ec" d="M280 1060a52 52 0 0 0 104 0z"/></g></g><g id="mS"><circle class="mo" cx="1358" cy="1060" r="46"/><g class="g"><circle cx="1358" cy="1060" r="35" fill="transparent"/><path class="ec" d="M1323 1060a35 35 0 0 0 70 0z"/></g></g>`;

const NX=10,NY=5,AN=1920,AL=943;
const CSS=`.sf .f{stroke:#ffffff4d;stroke-width:4}#pad .nv{fill:#ffd21f;opacity:.85;transform:scaleY(0);transform-box:fill-box;transform-origin:bottom}
#luz .ba{fill:#2b2e33;stroke:#0b0c0e;stroke-width:2}#luz .ha{fill:none}#luz2{fill:none}
#tq .tr{fill:none;stroke:#ffd21f;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:.65}#tq .td{fill:#ffd21f;stroke:#fff;stroke-width:4;visibility:hidden}#tq .b{fill:#4fc0ff}
#pad .pz{fill:none;stroke:none}#pad .pz.on{stroke:#ffd21f;stroke-width:5}
#bar.fija{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:min(1200px,calc(100vw - 32px));z-index:20;box-shadow:0 10px 34px #0006}#d4{padding-top:36px}#d4g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px 34px;margin-top:20px}#d4g>div{border-top:1.5px solid var(--ink);padding-top:12px;display:flex;flex-direction:column;gap:10px;align-items:flex-start}
#d4g p,#d4g dl{font-size:15px;line-height:1.45;margin:0}#d4g .v{color:var(--mute)}#d4g .res{font-weight:700}#d4g .res.falla{color:var(--bad)}#d4g .res.aviso{color:var(--warn)}#d4g .res.ok{color:var(--ok)}
#d4g button{font-size:16px;margin-top:auto}#d4g .fb{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}#d4g .fb button{margin:0}
#tc{width:100%;height:auto;display:block;background:#15181c;border-radius:12px}#tc rect{fill:#2b2f35;stroke:#15181c;stroke-width:10}#tc rect.s{fill:#ffd21f}#tc rect.x{fill:#c4162a}#tc circle{fill:#fff;stroke:#15181c;stroke-width:14;visibility:hidden}#tc .b{fill:#4fc0ff}
#esc{width:100%;height:196px;perspective:1000px;display:grid;place-items:center;background:var(--soft);border-radius:12px;overflow:hidden}#cj{width:236px;height:154px;position:relative;transform-style:preserve-3d}#cj svg{position:absolute;inset:0;width:100%;height:100%;backface-visibility:hidden;overflow:visible}#cj svg+svg{transform:rotateY(180deg)}
.chs{display:flex;flex-wrap:wrap;gap:5px;list-style:none;padding:0;margin:0;font-size:14px;line-height:1.3}.chs li{padding:3px 9px;border-radius:6px;box-shadow:inset 0 0 0 1.5px var(--line);color:var(--mute)}.chs li.s{background:var(--y);color:#15191f;box-shadow:none}
.gt{width:100%;display:grid;grid-template-columns:28px minmax(0,1fr) 44px;gap:10px;align-items:center;font-size:15px}.gt i{height:20px;border-radius:5px;background:var(--soft);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;position:relative;display:block}.gt i b{position:absolute;inset:0;background:var(--y);transform-origin:left;transform:scaleX(0)}.gt i u{position:absolute;top:0;bottom:0;width:2px;background:var(--ink);left:0}
#co{display:flex;flex-wrap:wrap;gap:8px}#d4g #co button{width:44px;min-height:44px;padding:0;margin:0;border:1.5px solid #15181c40}#cop{width:64px;height:44px;padding:3px;border:1.5px solid var(--mute);border-radius:8px;background:#fff}#d4g label{font-size:15px}#d4g input[type=checkbox]{width:20px;height:20px;vertical-align:-4px;margin:0 7px 0 0}
#d4g dl{width:100%}#d4g dl div{display:flex;justify-content:space-between;gap:14px;padding:6px 0;border-bottom:1px solid var(--line)}#d4g dt{color:var(--mute)}#d4g dd{margin:0;font-weight:700;text-align:right}
@media(max-width:1000px){#d4g{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:640px){#d4g{grid-template-columns:1fr}}`;
const COL=[['Rojo','#ff0000'],['Verde','#00ff00'],['Azul','#0000ff'],['Blanco','#ffffff'],['Apagada','#000000']];
const POS=[['yp','Boca arriba'],['yn','Boca abajo'],['xp','Lado derecho arriba'],['xn','Lado izquierdo arriba'],['zn','Luz hacia arriba'],['zp','Luz hacia abajo']],GI=['Cabeceo','Giro plano','Balanceo'];
const mini=(x)=>`<svg viewBox="195 440 1300 850" aria-hidden="true">${x}</svg>`;
const HTML=`<style>${CSS}</style><h2>Funciones del DualShock 4</h2><p id="d4p"></p><button id="d4c" class="p" style="margin-top:12px" hidden>Conectar funciones del DualShock 4</button>
<div id="d4g"><div><h3>Panel táctil</h3><svg id="tc" viewBox="0 0 ${AN} ${AL+2}" role="img" aria-label="Zonas del panel táctil que ya respondieron">${Array.from({length:NX*NY},(_,i)=>`<rect x="${i%NX*AN/NX}" y="${(i/NX|0)*AL/NY}" width="${AN/NX}" height="${AL/NY}"/>`).join('')}<circle r="52"/><circle r="52" class="b"/></svg><p class="v" id="tcv"></p><p class="res" data-r="tactil"></p><button data-t="tactil">Probar panel táctil</button></div>
<div><h3>Movimiento</h3><div id="esc"><div id="cj">${mini(`<path d="${CONT}" fill="#1b1d20"/><g clip-path="url(#ct3)">${foto()}</g><defs><clipPath id="ct3"><path d="${CONT}"/></clipPath></defs>`)}${mini(`<path d="${CONT}" fill="#2a2d32"/><rect x="700" y="452" width="290" height="44" rx="10" fill="#4b5058"/>`)}</div></div><p class="m v" id="mvv" style="font-size:14px;white-space:pre-line"></p><ul class="chs" id="mvp">${POS.map(p=>`<li data-p="${p[0]}">${p[1]}</li>`).join('')}${GI.map((g,i)=>`<li data-g="${i}">${g}</li>`).join('')}</ul><p class="res" data-r="mov"></p><button data-t="mov">Probar movimiento</button></div>
<div><h3>Gatillos L2 y R2</h3>${['L2','R2'].map(c=>`<div class="gt" id="g${c}"><b>${c}</b><i><b></b><u></u></i><span class="m">–</span></div>`).join('')}<p class="v" id="gtv">Son analógicos: entregan de 0 a 255 según cuánto los aprietas. La línea negra marca el máximo alcanzado.</p><p class="res" data-r="gat"></p><button data-t="gat">Probar gatillos</button></div>
<div><h3>Barra de luz</h3><div id="co">${COL.map(([n,c])=>`<button data-l="${c}" style="background:${c}" aria-label="${n}" title="${n}"></button>`).join('')}<input type="color" id="cop" value="#ff8a00" aria-label="Otro color"></div><label><input type="checkbox" id="par">Parpadeo</label><p class="v">La luz son tres LED: rojo, verde y azul. Si falta uno, el blanco se ve teñido.</p><p class="res" data-r="luz"></p><button data-t="luz">Probar los tres LED</button></div>
<div><h3>Sonido</h3><dl id="sod"></dl><p class="v" id="sov"></p><p class="res" data-r="par"></p><p class="res" data-r="aud"></p><p class="res" data-r="mic"></p><div class="fb"><button data-t="par">Parlante</button><button data-t="aud">Audífonos</button><button data-t="mic">Micrófono</button></div></div>
<div><h3>Batería y conexión</h3><dl id="bad"></dl><p class="v" id="bav"></p></div></div>`;

/* ───────── 2. Lectura directa del control ───────── */
const TB=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0});
const crc=(pre,u,n=u.length)=>{let c=~0;for(const b of pre)c=TB[(c^b)&255]^c>>>8;for(let i=0;i<n;i++)c=TB[(c^u[i])&255]^c>>>8;return~c>>>0};
const pone32=(u,i,v)=>{for(let k=0;k<4;k++)u[i+k]=v>>>8*k&255};
const colec=d=>{const o=[],go=c=>{o.push(c);(c.children||[]).forEach(go)};(d.collections||[]).forEach(go);return o};
const tiene=(d,t,id)=>colec(d).some(c=>(c[t]||[]).some(r=>r.reportId===id));
const PID={0x05c4:1,0x09cc:2,0x0ba0:0},es=d=>!!d&&d.vendorId===0x54c&&d.productId in PID,esId=k=>/^054c:(05c4|09cc|0ba0)$/.test(k);
let devs=[],act=null,S=null;const datos=new WeakMap();   // S: última lectura del control en uso
const bt=d=>!!d&&tiene(d,'inputReports',0x11),F=()=>K.F.d4;
function lee(d,id,v){const b=bt(d);let o=0,basico=false;
  if(id===0x11){o=2;const u=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);if(u.length>=77&&crc([0xa1,0x11],u,73)!==v.getUint32(73,true)){const I=datos.get(d);if(I)I.malos++;return null}}
  else if(id!==1)return null;else if(b||v.byteLength<60)basico=true;
  const g=i=>v.getUint8(o+i),B=[g(4),g(5),g(6)],h=B[0]&15,b2=(n,m)=>B[n]&m?1:0,tr=(c,x)=>Math.max(x/255,c&&x<20?.31:0);
  const r={t:performance.now(),basico,b:{up:+(h===7||h<2),right:+(h>0&&h<4),down:+(h>2&&h<6),left:+(h>4&&h<8),squ:b2(0,16),cro:b2(0,32),cir:b2(0,64),tri:b2(0,128),L1:b2(1,1),R1:b2(1,2),L2:tr(b2(1,4),g(7)),R2:tr(b2(1,8),g(8)),sel:b2(1,16),sta:b2(1,32),L3:b2(1,64),R3:b2(1,128),ps:b2(2,1),tou:b2(2,2)},a:[0,1,2,3].map(i=>g(i)/127.5-1),g2:[g(7),g(8)]};
  if(basico)return r;
  const s=i=>v.getInt16(o+i,true),e=g(29),n=Math.min(g(32),b?4:3),dedos=i=>[0,4].flatMap(k=>{const p=33+i*9+1+k,c=g(p);return c&128?[]:[{id:c&127,x:(g(p+2)&15)<<8|g(p+1),y:g(p+3)<<4|g(p+2)>>4}]});
  return Object.assign(r,{gy:[s(12),s(14),s(16)],ac:[s(18),s(20),s(22)],bat:e&15,cable:!!(e&16),aud:!!(e&32),mic:!!(e&64),ext:!!(e&128),tq:Array.from({length:n},(_,i)=>dedos(i))})}
// Con dos DualShock 4 a la vez manda el que se está usando, igual que en la lectura normal del navegador.
function oye(d){let ant=null;Hid.n=0;d.oninputreport=e=>{const r=lee(d,e.reportId,e.data);if(!r)return;Hid.n++;const I=datos.get(d);if(I)I.u=r;const k=devs.length>1?Object.values(r.b).map(x=>+(x>.3)).join(''):null;if(ant!==null&&k!==null&&k!==ant){act=d;Hid.act=Hid.outs.find(o=>o.dev===d)||null}ant=k;if(d===act)llega(r);if(Hid.n%25===0)Hid.last='#'+e.reportId+'  '+[...new Uint8Array(e.data.buffer,e.data.byteOffset,Math.min(e.data.byteLength,64))].map(x=>x.toString(16).padStart(2,'0')).join(' ')}}
const vivo=()=>!!S&&performance.now()-S.t<400,pleno=()=>vivo()&&!S.basico;

/* ───────── 3. Medición: panel táctil, movimiento y gatillos ───────── */
const nT=()=>({cel:Array(NX*NY).fill(0),max:0,ult:{},tr:[[],[]],lim:[1e4,1e4,-1,-1],n:0}),nM=()=>({pos:{},g:[[0,0],[0,0],[0,0]],des:{}}),nG=()=>[0,1].map(()=>({lo:255,hi:0,v:new Set}));
let T=nT(),V=nM(),G=nG(),up=[0,1,0],yaw=0,tm=0,acu=null,cal=null;
const CAL0={g:[0,1,2].map(()=>[0,2000/32767]),a:[0,1,2].map(()=>[0,1/8192])};
const gir=r=>r.gy.map((v,i)=>(v-(cal||CAL0).g[i][0])*(cal||CAL0).g[i][1]),ace=r=>r.ac.map((v,i)=>(v-(cal||CAL0).a[i][0])*(cal||CAL0).a[i][1]);
function llega(r){S=r;r.g2.forEach((v,i)=>{const q=G[i];if(v<q.lo)q.lo=v;if(v>q.hi)q.hi=v;q.v.add(v)});if(r.basico)return;
  for(const c of r.tq){T.max=Math.max(T.max,c.length);const y={};c.forEach((p,j)=>{T.n++;y[p.id]=p;const q=T.ult[p.id],m=q?Math.min(6,Math.ceil(Math.hypot(p.x-q.x,p.y-q.y)/70)):1;
      for(let k=1;k<=m;k++){const x=q?q.x+(p.x-q.x)*k/m:p.x,z=q?q.y+(p.y-q.y)*k/m:p.y;const i=Math.min(NY-1,z*NY/AL|0)*NX+Math.min(NX-1,x*NX/AN|0);if(!T.cel[i]){T.cel[i]=1;K.sucio()}}
      T.lim=[Math.min(T.lim[0],p.x),Math.min(T.lim[1],p.y),Math.max(T.lim[2],p.x),Math.max(T.lim[3],p.y)];const l=T.tr[j];if(!q)l.length=0;l.push([p.x,p.y]);if(l.length>40)l.shift()});T.ult=y}
  const a=ace(r),g=gir(r),n=Math.hypot(...a)||1,dt=Math.min(.05,(r.t-tm)/1000)||0;tm=r.t;
  up=up.map((u,i)=>u+(a[i]/n-u)*.12);yaw=(yaw+g[1]*dt*Math.PI/180)*(1-dt*.35);
  a.forEach((v,i)=>{const e='xyz'[i];for(const[s,on]of[['p',v>.8],['n',v<-.8]]){const k=e+s;if(!on)V.des[k]=0;else if(!V.des[k])V.des[k]=r.t;else if(r.t-V.des[k]>120&&!V.pos[k]){V.pos[k]=1;K.sucio()}}});
  g.forEach((v,i)=>{if(v>V.g[i][1])V.g[i][1]=v;if(v<V.g[i][0])V.g[i][0]=v});
  if(acu)acu.push({a,g,tq:r.tq.some(c=>c.length),g2:r.g2,cr:r.ac.join()+r.gy.join()})}
const cob=()=>T.cel.reduce((a,b)=>a+b,0)/T.cel.length,giroOk=i=>V.g[i][0]<-60&&V.g[i][1]>60,movOk=()=>POS.every(p=>V.pos[p[0]])&&[0,1,2].every(giroOk);
function limpia(){T=nT();V=nM();G=nG();acu=null;ult=inf=null}

/* ───────── 4. Salida: motores, luz y volumen van en el mismo paquete ───────── */
let L=null,vol=null,des=false;   // L: color pedido (null, todavía ninguno). vol: volumen del parlante y los audífonos. des: hay que anular el parpadeo
function paquete(d,b,s){const x=bt(d),u=new Uint8Array(x?77:31),o=x?2:0;if(x)u[0]=0xc0;u[o]=1;u[o+3]=s;u[o+4]=b;
  if(L){u[o]|=2;u[o+5]=L.c[0];u[o+6]=L.c[1];u[o+7]=L.c[2];if(L.p||des){u[o]|=4;u[o+8]=u[o+9]=L.p?25:0;if(!L.p)des=false}}
  if(vol){u[o]|=0xb0;u[o+18]=u[o+19]=vol[0];u[o+21]=vol[1]}
  if(x)pone32(u,73,crc([0xa2,0x11],u,73));return[...u]}
const salidas=d=>[{dev:d,id:bt(d)?17:5,it:[{z:8,n:bt(d)?77:31,k:false}]}];
// nu: hay algo nuevo que mandar aunque los motores sigan igual. Lo atiende Sal, en la misma fila que la vibración.
function manda(){if(K.sim.on)return Promise.resolve();for(const o of Hid.outs)o.nu=true;return Sal.corre()}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
async function luz(h,p=false){if(L?.p&&!p)des=true;L={c:rgb(h),p};await manda()}

/* ───────── 5. Identificación: generación, placa, firmware y autenticidad ───────── */
// La placa sale del byte alto de la versión de hardware que declara el firmware.
const placa=h=>{const a=h>>8;return a===0x31?'JDM-001':a===0x43?'JDM-011':a>0x80&&a<0x84||a===0x93?'JDM-020':a===0x54?'JDM-030':a>=0x64&&a<=0x74?'JDM-040':[0x90,0xa0,0xa4].includes(a)?'JDM-050':[0xb0,0xb4].includes(a)?'JDM-055':null};
const gen=p=>+p.slice(4)<40?1:2,GEN={1:'CUH-ZCT1, primera generación (2013)',2:'CUH-ZCT2, segunda generación (2016)'};
const h4=x=>x.toString(16).toUpperCase().padStart(4,'0');
// Clave pública de la autoridad de Sony que certifica cada control. Solo sirve para comprobar firmas.
let CA={kty:'RSA',e:'AQAB',n:'jtf55KpcxdIxlvDeeX3-rPY-3nvJZxbxPPUq3vjaz6jiM9xlVxc0fUyMgm6rkDYW_5-4-XM2F_vUTsgQeK1uJLBiYZ9aF-4vVXK0J8A0qUk2PobTshM1H4kEpJn4YkAfTmCsITHNS7n939WQyOIrffltAVpBxUnz6g3t_DLOwy1yxTSTSu890StY2zV90E2akxGjgz_4VXoLhbRUzSHauQ1xSuot7ELm9O8gRTz22_OVTnOodpHPoD9HWUVci5bx0Lad091iYulDjcwmls_mS5MMbn1OAVH20bFdGkvi5g8LNhGMYPJT_bziJ6ikyc3yJghYWEq41xxinNQh7GZgWQ'};
// Trae un informe de características con su número en el primer byte, venga o no incluido.
async function pide(d,id,n,ms=1500){const v=await lim(d.receiveFeatureReport(id),ms),u=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);return u.length===n||u[0]!==id?Uint8Array.from([id,...u]):u.slice()}
/* El control guarda una clave privada con un certificado firmado por Sony. Se le envía un desafío al azar y se comprueba la respuesta.
   true: ambas firmas son válidas. false: alguna no lo es. null: no contestó, así que no se sabe. */
async function firma(d,I){if(![0xf0,0xf1,0xf2].every(i=>tiene(d,'featureReports',i))||!crypto.subtle)return null;const x=bt(d),q=crypto.getRandomValues(new Uint8Array(256)),n=1+Math.random()*250|0,t0=performance.now(),R=new Uint8Array(1040);
  const ve=(u,l)=>{if(u.length<l||new DataView(u.buffer,u.byteOffset).getUint32(l-4,true)!==crc(x?[0xa3]:[],u,l-4))throw new Error('paquete dañado');if(u[1]!==n)throw new Error('respuesta de otra consulta');return u};
  try{for(let p=0;p<5;p++){const u=new Uint8Array(64);u.set([0xf0,n,p]);u.set(q.subarray(p*56,p*56+56),4);pone32(u,60,crc(x?[0x53]:[],u,60));await lim(d.sendFeatureReport(0xf0,u.slice(1)),2000)}
    for(;;){const e=ve(await pide(d,0xf2,15,2000),16)[2];if(!e)break;if(e!==16&&e!==1)throw new Error('estado '+e);if(performance.now()-t0>30000||!d.opened)throw new Error('sin respuesta a tiempo');await sleep(120)}
    for(let p=0;p<19;p++){const u=ve(await pide(d,0xf1,63,2000),64);if(u[2]!==p)throw new Error('página fuera de orden');R.set(u.subarray(4,4+Math.min(56,1040-p*56)),p*56)}
  }catch(e){log('Autenticidad: '+e.message);return null}
  const al={name:'RSA-PSS',hash:'SHA-256'},op={name:'RSA-PSS',saltLength:32},b64=u=>{let i=0;while(i<u.length-1&&!u[i])i++;return btoa(String.fromCharCode(...u.subarray(i))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  try{const ca=await crypto.subtle.importKey('jwk',CA,al,false,['verify']);if(!await crypto.subtle.verify(op,ca,R.slice(784,1040),R.slice(256,784)))return false;
    const k=await crypto.subtle.importKey('jwk',{kty:'RSA',n:b64(R.subarray(272,528)),e:b64(R.subarray(528,784))},al,false,['verify']);return await crypto.subtle.verify(op,k,R.slice(0,256),q)}catch(e){return e.name==='DataError'?false:null}}
async function ficha(d){const I={gen:PID[d.productId],malos:0,estado:'leyendo',res:0};datos.set(d,I);const vig=()=>devs.includes(d)&&datos.get(d)===I,x=bt(d),txt=u=>{let s='';for(const c of u){if(!c)break;if(c<32||c>126)return'';s+=String.fromCharCode(c)}return s.trim()};
  // Por Bluetooth, pedir la calibración hace que el control pase a enviar el informe completo.
  try{const u=await pide(d,x?5:2,x?40:36),s=i=>(u[i]|u[i+1]<<8)<<16>>16;I.res++;if(u.length>=35&&u.slice(1,35).some(Boolean)){const v=s(19)+s(21),P=x?[[7,13],[9,15],[11,17]]:[[7,9],[11,13],[15,17]],c={g:P.map(([a,b],i)=>{const z=s(1+i*2),n=Math.abs(s(a)-z)+Math.abs(s(b)-z);return[z,v/n]}),a:[23,27,31].map(i=>{const r=s(i)-s(i+2);return[s(i)-r/2,2/r]})};
      // Una calibración absurda se ignora, igual que hace SDL.
      if(c.g.every(q=>Math.abs(q[0])<=1024&&Math.abs(1-q[1]*32767/2000)<=.5)&&c.a.every(q=>Math.abs(q[0])<=1024&&Math.abs(1-q[1]*8192)<=.5))I.cal=c}}catch(e){log('DualShock 4: sin calibración ('+e.message+')')}
  if(!vig())return;if(d===act)cal=I.cal||null;
  try{const u=await pide(d,0xa3,48);I.res++;if(u.length>=43){I.fecha=txt(u.slice(1,17));I.hora=txt(u.slice(17,33));I.hw=u[35]|u[36]<<8;I.fw=u[41]|u[42]<<8;I.placa=I.hw?placa(I.hw):null;I.a3=!!I.fecha&&!!I.hw}}catch(e){log('DualShock 4: no informa su versión ('+e.message+')')}
  try{const u=await pide(d,0x12,15);I.res++;if(u.length>=7&&u.slice(1,7).some(Boolean))I.mac=[...u.slice(1,7)].reverse().map(h=>h.toString(16).toUpperCase().padStart(2,'0')).join(':')}catch{}
  if(!vig())return;I.estado='firma';K.stat();
  if(!x)try{await pide(d,0x81,6,1000);I.r81=true}catch{I.r81=false}
  if(!vig())return;const f=await firma(d,I);if(!vig())return;I.firma=f;I.estado='listo';log('DualShock 4: '+revision(I)+'. '+origen(I));K.sucio();K.stat()}
const simI={gen:2,placa:'JDM-055',hw:0xb404,fw:0xa007,fecha:'Simulada',hora:'',firma:true,estado:'listo',malos:0,mac:'–'};
// Al desenchufar, el canal puede cerrarse antes de que se guarde el informe: ult e inf conservan lo último que se supo, hasta la próxima medición.
let ult=null,inf=null;
const info=()=>K.sim.on?(K.sim.bad?{...simI,gen:2,placa:'JDM-001',hw:0x3100,firma:false}:simI):act?datos.get(act):ult;
// Generación declarada por USB y placa declarada por el firmware. Si no calzan, se dice.
const choca=I=>!!I?.placa&&!!I.gen&&gen(I.placa)!==I.gen;
function revision(I){const g=I?.gen??PID[parseInt(K.ID.k.slice(5),16)];if(!I)return(GEN[g]||'Detrás del adaptador inalámbrico')+'. La placa se ve al conectar las funciones';
  if(I.placa)return(GEN[I.gen||gen(I.placa)])+', placa '+I.placa;return(GEN[g]||'Generación sin confirmar')+(I.estado==='leyendo'?', leyendo la placa':', no informa la placa')}
function origen(I){if(!I)return'Se comprueba al conectar las funciones';if(I.estado!=='listo')return'Comprobando la firma de Sony';
  if(I.firma)return'Original: firma de Sony verificada';if(I.firma===false)return'No original: la firma de Sony no es válida';if(!I.res)return'Sin confirmar: el control no contestó ninguna consulta';if(!I.a3||I.r81===false)return'Probable clon: no contesta como un control de Sony';return I.r81?'Probablemente original: contesta como uno, pero no entregó la firma':'Sin confirmar'}
const bateria=()=>{const s=S;if(!s||s.basico)return'–';const b=s.bat;if(s.cable){if(b<11)return Math.min(100,b*10+5)+' %, cargando';if(b===11)return'100 %, carga completa';return b===14?'Voltaje o temperatura fuera de rango':b===15?'Error de carga':'Sin lectura'}return Math.min(100,b*10+5)+' %, sin cable'};
const modoCon=()=>K.sim.on?'Simulada':!act?'–':act.productId===0xba0?'Adaptador inalámbrico de Sony':bt(act)?'Bluetooth':'Cable USB';
function filas(){const I=info(),o=[['Revisión',revision(I)],['Autenticidad',origen(I)]];if(I?.hw)o.push(['Firmware',(I.fecha+' '+I.hora).trim()+' · hardware '+h4(I.hw)+' · versión '+h4(I.fw)]);if(act||K.sim.on)o.push(['Conexión',modoCon()],['Batería',bateria()]);if(I?.mac&&!K.sim.on)o.push(['Dirección Bluetooth',I.mac]);return o}

/* ───────── 6. Sonido ───────── */
const deControl=l=>/wireless controller|dualshock.?4 usb wireless adaptor/i.test(l),concreto=d=>d.deviceId&&!['default','communications'].includes(d.deviceId);
// Un cuadro SBC por nota (750, 1000 y 1500 Hz), generados con pruebas/tono_sbc.py. Repetido, cada uno sostiene su tono.
const NOTA=['nH8wxQDhAAAA4QAAAL8BCt+AhW+JKDfElDRjkJoxyFaXzKtL5qvqhVX1QssEIuWCEY1/CMa/hD9PcJ+nuED9yqB+5ZB1rUg61subROXNoqlnCNSzhFQUUCoKKDT6spp9WXJ/zLk/5sCvZOBXsg==','nH8w9gDTEQAA0xEAANU3uNU3uP+4pf+4pSrGMirGMgBFRQBFRdU3uNU3uP+4pf+4pSrGMirGMgBFRQBFRdU3uNU3uP+4pf+4pSrGMirGMgBFRQBFRdU3uNU3uP+4pf+4pSrGMirGMgBFRQBFRQ==','nH8w0ADrAQAA6wEAAFw4r1w4r2n7bGn7bMLlS8LlSzdhkDdhkKPDT6PDT5YAkpYAkj0Wsz0Ws8iabsiablw4r1w4r2n7bGn7bMLlS8LlSzdhkDdhkKPDT6PDT5YAkpYAkj0Wsz0Ws8iabsiabg=='].map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
async function aparato(tipo){const ve=async()=>(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind===tipo&&concreto(d)&&deControl(d.label));let l=await ve();
  if(!l.length){try{(await navigator.mediaDevices.getUserMedia({audio:true})).getTracks().forEach(t=>t.stop())}catch{throw new Stop2('El navegador no dio permiso para ver los aparatos de audio.')}l=await ve()}return l[0]||null}
class Stop2 extends K.Stop{}
// Tres notas. canal: -1 izquierdo, 1 derecho, 0 ambos.
async function notas(id,canal,hasta){const x=new AudioContext();try{await x.setSinkId(id);await x.resume();const p=x.createStereoPanner();p.pan.value=canal;p.connect(x.destination);const t=x.currentTime+.1;for(let i=0;i<40;i++){const o=x.createOscillator(),g=x.createGain(),z=t+i*.28;o.frequency.value=[750,1000,1500][i%3];g.gain.setValueAtTime(0,z);g.gain.linearRampToValueAtTime(.5,z+.02);g.gain.setValueAtTime(.5,z+.2);g.gain.linearRampToValueAtTime(0,z+.24);o.connect(g).connect(p);o.start(z);o.stop(z+.26)}return await hasta()}finally{x.close()}}
// Por Bluetooth el sonido viaja en informes de salida 0x17, con cuatro cuadros de 4 ms cada uno.
async function corriente(d,sigue,destino=2){let c=0,n=0;const t0=performance.now();while(sigue()){guard();const f=t0+n*16-32-performance.now();if(f>3)await sleep(f);const u=new Uint8Array(461);u.set([0x40,0xa2,c&255,c>>8,destino]);const q=NOTA[(n/16|0)%3];for(let i=0;i<4;i++)u.set(q,5+i*109);pone32(u,457,crc([0xa2,0x17],u,457));await lim(d.sendReport(0x17,u),1000);c=c+4&0xffff;n++}}
// Pregunta que se responde en pantalla o con el propio control.
async function sino(t,s='',sim=true){const M=K.M,a=M.c.cro.n,b=M.c.cir.n,t0=performance.now();say(t,(s?s+' ':'')+'Responde aquí o con el control: ✕ es sí, ○ es no.');ask('Sí','No');let r=null;
  const w=await until(()=>{if(K.M.c.cro.n>a)r=true;else if(K.M.c.cir.n>b)r=false;else if(K.sim.on&&performance.now()-t0>1100)r=sim;return r!==null});ask();return w==='b1'?true:w==='b2'?false:r}
const brilla=(i,v)=>$(i)?.classList.toggle('on',v);
async function parlante(){const d=act,I=info(),no=(t,x='')=>pon('par','info',t,'El parlante quedó sin probar.',x);
  if(K.sim.on){const r=await sino('¿Suena el parlante del control?','Simulación.',!K.sim.bad);return r?pon('par','ok','El parlante suena','Confirmado por ti.'):pon('par','falla','El parlante no suena','Simulación.',ARR.par)}
  if(bt(d)){if(!tiene(d,'outputReports',0x17))return no('Este control no declara el canal de sonido por Bluetooth');
    vol=[0x50,0x50];await manda();let sig=true;brilla('zpa',true);const p=corriente(d,()=>sig).catch(e=>e);let r;try{r=await sino('¿Suena el parlante del control?','Deberías oír tres notas que se repiten.')}finally{sig=false;brilla('zpa',false)}const e=await p;if(e instanceof Error&&!r)return no('No se pudo enviar el sonido','Detalle: '+e.message);return fin(r)}
  if(d.productId!==0x9cc)return no(d.productId===0x5c4?'Por cable, el modelo CUH-ZCT1 no recibe sonido':'El adaptador de Sony solo envía sonido a los audífonos','Conéctalo por Bluetooth y repite la prueba.');
  const s=await aparato('audiooutput');if(!s)return no('El computador no muestra el control como salida de sonido','En Windows, revisa que «Wireless Controller» esté habilitado en los dispositivos de sonido.');
  // El informe 0xE0 dirige el sonido al parlante. Al terminar se devuelve el valor que tenía.
  let ant=null;try{ant=(await pide(d,0xe0,2)).slice(1,3)}catch{}vol=[0x50,0x50];await manda();try{await lim(d.sendFeatureReport(0xe0,new Uint8Array([0,3])),1500)}catch(e){return no('El control no aceptó dirigir el sonido al parlante','Detalle: '+e.message)}
  brilla('zpa',true);let r;try{r=await notas(s.deviceId,0,()=>sino('¿Suena el parlante del control?','Deberías oír tres notas que se repiten. Si tienes audífonos puestos en el control, sácalos.'))}finally{brilla('zpa',false);if(ant)d.sendFeatureReport(0xe0,ant).catch(()=>{})}return fin(r);
  function fin(r){return r?pon('par','ok','El parlante suena','Confirmado por ti'+(bt(d)?', por Bluetooth.':', por cable.')):pon('par','aviso','El parlante no se escuchó','El sonido se envió'+(bt(d)?' por Bluetooth':' por cable')+' sin errores.',ARR.par)}}
async function audifonos(){if(!K.sim.on&&(bt(act)||act.productId===0x5c4))return pon('aud','info','Audífonos sin probar',bt(act)?'Por Bluetooth, el computador no ve los audífonos del control.':'Por cable, el modelo CUH-ZCT1 no recibe sonido.',bt(act)&&info()?.gen===2?'Conéctalo por cable.':'Queda comprobar que el conector detecte el enchufe, aquí arriba.');
  if(!S?.aud){say('Enchufa unos audífonos en el control.','El esquema marca el conector cuando los detecta.');ask('No los detecta');if(await until(()=>S?.aud||K.sim.on)==='b1')return pon('aud','falla','El conector no detecta los audífonos','El control no avisó que hubiera algo enchufado.','Prueba con otros audífonos. Si siguen sin aparecer, limpia el conector de 3,5 mm o cámbialo.')}
  const f=[];if(K.sim.on){for(const n of['izquierdo','derecho'])if(!await sino('¿Suena el lado '+n+'?','Simulación.',!K.sim.bad))f.push(n)}
  else{const s=await aparato('audiooutput');if(!s)return pon('aud','info','Audífonos sin probar','El computador no muestra el control como salida de sonido.','En Windows, revisa que «Wireless Controller» esté habilitado en los dispositivos de sonido.');vol=[0x50,0x50];await manda();for(const[n,c]of[['izquierdo',-1],['derecho',1]])if(!await notas(s.deviceId,c,()=>sino('¿Suena solo el lado '+n+'?')))f.push(n)}
  f.length?pon('aud','falla','Audífonos: falla el lado '+list(f),'No se escuchó, o se escuchó en el lado equivocado.','Descarta primero los audífonos con otro aparato. Después, limpia o cambia el conector de 3,5 mm.'):pon('aud','ok','Los audífonos suenan por los dos lados','Confirmado por ti.')}
async function microfono(){if(!K.sim.on&&(bt(act)||act.productId===0x5c4))return pon('mic','info','Micrófono sin probar','Solo el modelo CUH-ZCT2 por cable, o el adaptador de Sony, muestran el micrófono al computador.');
  if(!S?.mic&&!K.sim.on){say('Enchufa en el control unos audífonos con micrófono.','El control no trae micrófono propio.');ask('No lo detecta');if(await until(()=>S?.mic)==='b1')return pon('mic','aviso','El conector no detecta un micrófono','Puede que tus audífonos no tengan, o que usen un conector de otro tipo.','Prueba con unos audífonos de teléfono, de cuatro contactos.')}
  if(K.sim.on)return pon('mic',K.sim.bad?'aviso':'ok',K.sim.bad?'El micrófono no captó sonido':'El micrófono capta sonido','Simulación.');
  const s=await aparato('audioinput');if(!s)return pon('mic','info','Micrófono sin probar','El computador no muestra el control como entrada de sonido.');
  const f=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:s.deviceId},echoCancellation:false,noiseSuppression:false,autoGainControl:false}}),x=new AudioContext(),n=x.createAnalyser(),b=new Float32Array(2048);try{await x.resume();n.fftSize=2048;x.createMediaStreamSource(f).connect(n);const niv=()=>{n.getFloatTimeDomainData(b);return 20*Math.log10(Math.sqrt(b.reduce((a,v)=>a+v*v,0)/b.length)+1e-7)},q=[];
    say('Guarda silencio un momento.');const t=performance.now();await until(()=>{q.push(niv());return performance.now()-t>1200});const base=pct(q.sort((a,c)=>a-c),.5);say('Ahora habla o sopla cerca del micrófono.');ask('No pasa nada');const t2=performance.now();let k=0;const r=await until(()=>{if(niv()>base+12)k++;return k>12||performance.now()-t2>12000});
    k>12?pon('mic','ok','El micrófono capta sonido','La señal subió más de 12 dB al hablar.'):pon('mic','falla','El micrófono no captó sonido','La señal no subió al hablar.','Descarta los audífonos con otro aparato. Después, revisa el conector de 3,5 mm.')}finally{f.getTracks().forEach(t=>t.stop());x.close()}}

/* ───────── 7. Pruebas ───────── */
// La barra de instrucciones se fija abajo y la página baja hasta el panel que se está probando.
function foco(k){delete F()[k];K.sucio();const b=$('bar'),e=$('d4').querySelector('[data-r='+k+']')?.parentElement;if(!b.classList.contains('fija')){$('stage').style.paddingBottom=b.offsetHeight+20+'px';b.classList.add('fija')}e?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
const ARR={par:'Sube el volumen y repite. Si sigue mudo, revisa los cables del parlante, que van soldados a la placa, o cámbialo.',tac:'Abre el control y revisa la cinta del panel: suele quedar mal asentada en su conector. Si está bien puesta y dañada, cambia el panel completo.',sen:'Los sensores van soldados a la placa. Si fallan de verdad, lo práctico es cambiar la placa.'};
function pon(k,v,t,d='',x='',c=[]){F()[k]=[{v,t,d,x,c}];K.sucio()}
const junta=(k,o)=>{F()[k]=o.map(([v,t,d='',x='',c=[]])=>({v,t,d,x,c}));K.sucio()};
function lugar(){const f=T.cel.map((v,i)=>v?null:[i%NX,i/NX|0]).filter(Boolean),m=j=>f.reduce((a,p)=>a+p[j],0)/f.length,x=m(0)/(NX-1),y=m(1)/(NY-1),q=[y<.34?'arriba':y>.66?'abajo':'',x<.34?'a la izquierda':x>.66?'a la derecha':''].filter(Boolean);return{n:f.length,t:q.length?q.join(' y '):'repartidas o al centro'}}
async function pTactil(a=0,b=100){foco('tactil');T=nT();K.meta({k:'tactil'});say('Pasa un dedo por todo el panel táctil, hasta los bordes.','Cada cuadro se pinta al responder. Insiste en los que falten y, si no se pintan, presiona Listo.');ask('Listo');
  await until(()=>{prog(a+(b-a)*.7*cob());return cob()>=1});const l=lugar(),o=[];
  if(!T.n)o.push(['falla','El panel táctil no responde','No llegó ningún contacto. El clic del panel es un botón aparte y puede funcionar igual.',ARR.tac,['tou']]);
  else if(l.n)o.push([l.n>3?'falla':'aviso','Panel táctil: '+l.n+(l.n>1?' zonas':' zona')+' sin respuesta','Faltaron '+l.n+' de '+NX*NY+' cuadros, '+l.t+'.',ARR.tac,l.n>3?['tou']:[]]);else o.push(['ok','Panel táctil completo','Respondieron los '+NX*NY+' cuadros. Rango medido: X '+T.lim[0]+'–'+T.lim[2]+', Y '+T.lim[1]+'–'+T.lim[3]+'.']);
  T.falta=l.n?T.cel.map(v=>!v):null;
  if(T.n){const m0=T.max;T.max=0;K.meta({k:'dos'});say('Apoya dos dedos a la vez en el panel, separados.');ask('No detecta los dos');const r=await until(()=>{prog(a+(b-a)*.85);return T.max>=2});T.max=Math.max(T.max,m0);o.push(r==='ok'?['ok','Detecta dos dedos a la vez']:['falla','No detecta dos dedos a la vez','Solo se vio un contacto.',ARR.tac,['tou']])}
  K.meta(null);if(!K.M.c.tou.n){K.meta({k:'hold',c:'tou'});say('Presiona el panel hasta sentir el clic.');ask('No responde');const r=await until(()=>K.M.c.tou.n);K.meta(null);if(r==='b1')o.push(['falla','El clic del panel táctil no responde','','El botón está debajo del panel, en la placa. Revisa que el panel baje libre y que la goma o el interruptor estén en su sitio.',['tou']])}
  ask();junta('tactil',o)}
async function pMov(a=0,b=100){foco('mov');V=nM();K.meta({k:'mov'});say('Gira el control en todas las direcciones: boca abajo, de costado y parado.','Las etiquetas de Movimiento se marcan a medida que cada posición y cada giro responden.');ask('Listo');
  const tot=()=>(POS.filter(p=>V.pos[p[0]]).length+[0,1,2].filter(giroOk).length)/9;await until(()=>{prog(a+(b-a)*tot());return tot()>=1});ask();K.meta(null);
  const p=POS.filter(q=>!V.pos[q[0]]).map(q=>q[1].toLowerCase()),g=GI.filter((_,i)=>!giroOk(i)).map(q=>q.toLowerCase()),o=[];
  p.length?o.push([p.length>3?'falla':'aviso','Acelerómetro: faltaron posiciones','No se registró '+list(p)+'.','Repite manteniendo cada posición medio segundo. '+ARR.sen]):o.push(['ok','Acelerómetro correcto','Reconoció las seis posiciones.']);
  g.length?o.push([g.length>2?'falla':'aviso','Giroscopio: faltaron giros','Sin respuesta suficiente en '+list(g)+'.','Repite girando más rápido, hacia ambos lados. '+ARR.sen]):o.push(['ok','Giroscopio correcto','Respondió en los tres ejes, hacia ambos lados.']);junta('mov',o)}
async function pGat(a=0,b=100){foco('gat');const o=[];for(const[i,c]of[[0,'L2'],[1,'R2']]){G[i]={lo:255,hi:0,v:new Set};K.marca(c);K.meta({k:'gat',i});say('Aprieta '+c+' lento hasta el fondo y suéltalo lento.','Tómate unos tres segundos: así se ve si salta valores.');ask('No llega al fondo');let ult=0;
    const r=await until(()=>{const v=S?.g2[i]??0;prog(a+(b-a)*(i+G[i].hi/255*.9)/2);if(v>8)ult=performance.now();return G[i].hi>=250&&v<=8&&performance.now()-ult>150});const q=G[i],fin=S?.g2[i]??0;
    if(q.hi<250)o.push(['falla',c+' no llega al fondo','El máximo fue '+q.hi+' de 255.','Limpia la goma conductora y la pista del gatillo. Si sigue igual, cambia la goma.',[c]]);
    else if(fin>8)o.push(['falla',c+' no vuelve a cero','Quedó en '+fin+' de 255 al soltarlo.','Revisa el resorte del gatillo y que la goma no esté pegada.',[c]]);
    else if(q.v.size<40)o.push(['aviso',c+' entrega pocos valores','Se vieron '+q.v.size+' valores distintos entre 0 y 255.','Si lo apretaste rápido es normal. Repite más lento antes de sospechar de la goma.']);else o.push(['ok',c+' con recorrido completo','De '+q.lo+' a '+q.hi+', con '+q.v.size+' valores intermedios.'])}
  K.marca();K.meta(null);ask();junta('gat',o)}
async function pLuz(a=0,b=100){foco('luz');const an=L,f=[];try{for(const[i,[n,h]]of COL.slice(0,3).entries()){prog(a+(b-a)*i/3);await luz(h);if(!await sino('¿La barra de luz se ve de color '+n.toLowerCase()+'?','Está en el borde trasero del control.',!(K.sim.bad&&i===2)))f.push(n.toLowerCase())}}finally{if(an)luz('#'+an.c.map(x=>x.toString(16).padStart(2,'0')).join(''),an.p);else luz('#000040')}
  junta('luz',[f.length?['falla',f.length===3?'La barra de luz no enciende':'La barra de luz pierde el '+list(f),'La orden de cada color se envió por separado.',f.length===3?'Revisa la cinta que une la placa de carga y luces con la placa principal.':'El LED de ese color está dañado. Va en la placa pequeña del puerto de carga, que se cambia completa.']:['ok','Barra de luz completa','Rojo, verde y azul, confirmados por ti.']])}
const PR={tactil:['Panel táctil',pTactil],mov:['Movimiento',pMov],gat:['Gatillos',pGat],luz:['Barra de luz',pLuz],par:['Parlante',parlante],aud:['Audífonos',audifonos],mic:['Micrófono',microfono]};
async function abreYprueba(k){if(K.busy)return;if(!K.sim.on&&!pleno()){if(!K.cur)return say('Primero conecta un DualShock 4.','Presiona cualquier botón para que el navegador lo detecte, o usa una simulación.');if(!Hid.dev&&await Hid.ask(true)!=='ok')return say('Falta un permiso del navegador para esta prueba.','Presiona Conectar funciones del DualShock 4 y elige «Wireless Controller» en la lista.');const t=performance.now();while(!pleno()&&performance.now()-t<2500)await sleep(50);if(!pleno())return say('El control no envía sus datos completos.','Cierra DS4Windows, Steam u otro programa que lo esté usando, vuelve a conectarlo y repite.')}
  const[n,f]=PR[k];K.run(k,async()=>{log('Prueba: '+n);foco(k);await f();const r=[].concat(F()[k]||[]),m=r.find(x=>x.v==='falla')||r.find(x=>x.v==='aviso')||r.find(x=>x.v==='info');say(m?m.t+'.':n+': sin fallas.',m?m.x||m.d:'El resultado quedó en el diagnóstico y en el informe.')})}
// Tramo final de la prueba guiada: lo que se comprueba sin enchufar nada más.
async function guiada(){if(!K.sim.on&&!pleno()){pon('tactil','info','Funciones propias del DualShock 4 sin probar','Falta el permiso para leer el panel táctil, los sensores, los gatillos y la luz.','Presiona Conectar funciones del DualShock 4 y repite la prueba guiada, o usa los botones de cada función.');return}await pGat(80,84);await pTactil(84,90);await pMov(90,96);await pLuz(96,100)}

/* ───────── 8. Diagnóstico automático en reposo ───────── */
const mide=()=>{acu=[];return()=>{const r=acu||[];acu=null;return r}};
function reposo(R){const o=[];if(R.length<20){if(K.cur&&!K.sim.on)o.push(['info','Sensores y panel táctil sin medir','Falta el permiso para leerlos.','Presiona Conectar funciones del DualShock 4 y repite el diagnóstico.']);return junta('rep',o)}
  const col=f=>R.map(f).sort((a,b)=>a-b),med=f=>pct(col(f),.5),pp=f=>{const s=col(f);return pct(s,.98)-pct(s,.02)},toc=R.filter(x=>x.tq).length;
  if(toc>R.length*.02)o.push(['falla','Contactos fantasma en el panel táctil','Registró toques en el '+Math.round(toc/R.length*100)+' % de la medición, sin que nadie lo tocara.','Limpia y seca la superficie y repite. Si sigue, '+ARR.tac[0].toLowerCase()+ARR.tac.slice(1),['tou']]);else o.push(['ok','Panel táctil quieto en reposo','No registró toques por su cuenta.']);
  [['L2',0],['R2',1]].forEach(([c,i])=>{const m=med(x=>x.g2[i]);if(m>8)o.push(['falla',c+' no descansa en cero','Marca '+m+' de 255 sin que nadie lo apriete.','Revisa el resorte del gatillo y que la goma no esté pegada.',[c]])});
  if(new Set(R.map(x=>x.cr)).size<3)o.push(['falla','Los sensores de movimiento no entregan señal','El acelerómetro y el giroscopio repiten siempre el mismo valor.',ARR.sen]);
  else{const mo=med(x=>Math.hypot(...x.a)),rg=Math.max(...[0,1,2].map(i=>pp(x=>x.g[i]))),de=Math.max(...[0,1,2].map(i=>Math.abs(med(x=>x.g[i])))),ra=pp(x=>Math.hypot(...x.a)),t='Gravedad medida '+mo.toFixed(2).replace('.',',')+' g (lo esperado es 1). Giro en reposo '+de.toFixed(1).replace('.',',')+' °/s.';
    if(ra>.15||rg>25)o.push(['info','El control se movió durante la medición',t,'Déjalo sobre una mesa firme y repite.']);
    else if(Math.abs(mo-1)>.25)o.push(['falla','El acelerómetro mide mal',t,ARR.sen]);else if(Math.abs(mo-1)>.1)o.push(['aviso','El acelerómetro está algo descalibrado',t,'Los juegos que usan movimiento pueden inclinarse un poco. No afecta a los demás.']);
    if(de>15)o.push([de>40?'falla':'aviso','El giroscopio deriva en reposo',t,ARR.sen]);if(Math.abs(mo-1)<=.1&&de<=15&&ra<=.15&&rg<=25)o.push(['ok','Sensores de movimiento estables',t])}
  junta('rep',o)}
// Qué tan fuerte tiembla el control: diferencia media entre lecturas seguidas del acelerómetro, en g.
const temblor=R=>R.length<10?null:R.slice(1).reduce((s,x,i)=>s+Math.hypot(...x.a.map((v,j)=>v-R[i].a[j])),0)/(R.length-1);
function hallazgos(){const o=Object.values(F()).flat(),I=info(),add=(v,t,d,x='')=>o.push({v,t,d,x,c:[]});if(!I)return o;
  if(I.estado==='listo'){if(I.firma)add('ok','DualShock 4 original','Respondió a un desafío al azar con un certificado firmado por Sony.');else if(I.firma===false)add('aviso','No es un DualShock 4 original','Su firma no corresponde a la de Sony. Las medidas de este informe valen igual, pero los repuestos originales pueden no calzar.');else if(/^Probable clon/.test(origen(I)))add('aviso','Probable clon','No contesta las consultas que todo DualShock 4 de Sony contesta.')}
  if(choca(I))add('aviso','La placa no corresponde a la generación','Por USB dice ser '+GEN[I.gen]+', pero su firmware declara una placa '+I.placa+', propia de '+GEN[gen(I.placa)]+'.','Puede ser un clon que copia datos de otro modelo. Compara con el código JDM impreso en la placa.');
  if(S&&!S.basico&&S.cable&&S.bat>13)add('falla','Problema de carga',bateria()+'.','Prueba otro cable y otro puerto. Si se repite, cambia la batería.');
  if(I.malos>20)add('aviso','Señal Bluetooth inestable','Llegaron '+I.malos+' paquetes dañados.','Acércalo al computador o usa un cable.');return o}

/* ───────── 9. Pantalla ───────── */
const cj=()=>$('cj');
function pinta(ST){const v=vivo(),s=v?S:null,b=s&&!s.basico;
  for(const[i,c]of[[0,'L2'],[1,'R2']]){const x=s?s.g2[i]:ST?Math.round(ST.b[c]*255):0;$('n'+c)?.style.setProperty('transform','scaleY('+x/255+')');const e=$('g'+c);if(e){e.children[1].firstChild.style.transform='scaleX('+x/255+')';e.children[1].lastChild.style.left='calc('+G[i].hi/255*100+'% - '+(G[i].hi?2:0)+'px)';e.lastChild.textContent=s||ST?x:'–'}}
  const u=b?s.tq.at(-1)||[]:[],l=$('tq'),c2=$('tc')?.querySelectorAll('circle');if(l&&c2)[0,1].forEach(i=>{const p=u[i],d=l.querySelectorAll('.td')[i],tr=l.querySelectorAll('.tr')[i];d.style.visibility=c2[i].style.visibility=p?'visible':'hidden';if(p){d.setAttribute('cx',640+p.x/AN*416);d.setAttribute('cy',485+p.y/AL*198);c2[i].setAttribute('cx',p.x);c2[i].setAttribute('cy',p.y)}tr.setAttribute('d',p&&T.tr[i].length>1?'M'+T.tr[i].map(q=>(640+q[0]/AN*416).toFixed(0)+' '+(485+q[1]/AL*198).toFixed(0)).join('L'):'')});
  brilla('zau',!!(b&&(s.aud||s.mic)));brilla('zex',!!(b&&s.ext));
  if(cj()){let D=[[1,0,0],[0,1,0],[0,0,1]];if(b){const n=Math.hypot(...up)||1,[x,y,z]=up.map(q=>q/n);if(y>-.985){const k=1/(1+y);D=[[1-x*x*k,-x,-x*z*k],[x,y,z],[-x*z*k,-z,1-z*z*k]]}else D=[[1,0,0],[0,-1,0],[0,0,-1]];const c=Math.cos(yaw),q=Math.sin(yaw);D=[D[0].map((v,i)=>c*v+q*D[2][i]),D[1],D[2].map((v,i)=>-q*D[0][i]+c*v)]}
    // De ejes del control (x derecha, y arriba, z hacia ti) a los de la pantalla: x, z, y.
    const P=[0,2,1],m=(i,j)=>i<3&&j<3?D[P[i]][P[j]]:+(i===j);cj().style.transform='rotateX(42deg) matrix3d('+[0,1,2,3].flatMap(j=>[0,1,2,3].map(i=>m(i,j).toFixed(4))).join()+')'}}
let lz='';function lento(){const s=vivo()?S:null,b=s&&!s.basico,I=info(),n=T.cel.reduce((a,c)=>a+c,0),pone=(i,t)=>{const e=$(i);if(e&&e.textContent!==t)e.textContent=t},dl=(i,r)=>{const e=$(i),h=r.map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('');if(e&&e._h!==h)e.innerHTML=e._h=h};
  const fa=!K.sim.on&&!!K.cur&&!b,bq=fa&&!!Hid.dev;pone('d4p',K.sim.on||b?'Se marcan solas al usar el control. Cada prueba deja su resultado en el diagnóstico y en el informe.':bq?'El canal está abierto, pero el control no envía sus datos completos. Cierra DS4Windows, Steam u otro programa que lo esté usando y vuelve a conectarlo.':fa?'Los botones y la vibración ya funcionan. Para el panel táctil, los sensores, los gatillos finos, la luz, la batería y la revisión, el navegador pide un permiso.':'Conecta un DualShock 4 por cable o Bluetooth y presiona cualquier botón.');$('d4c').hidden=!fa||bq||!K.HIDOK;
  $('tc').querySelectorAll('rect').forEach((e,i)=>{const c=T.cel[i]?'s':T.falta?.[i]?'x':'';if(e.getAttribute('class')!==c)e.setAttribute('class',c)});pone('tcv',n?n+' de '+NX*NY+' zonas respondieron. Máximo '+T.max+(T.max===1?' dedo':' dedos')+' a la vez.':'Los cuadros se pintan al pasar el dedo.');
  if(b){const a=ace(s),g=gir(s),f=(v,d)=>(v<0?'−':'+')+Math.abs(v).toFixed(d).replace('.',',');pone('mvv','Gravedad  '+a.map((v,i)=>'XYZ'[i]+' '+f(v,2)).join('  ')+' g\nGiro  '+g.map((v,i)=>'XYZ'[i]+' '+f(v,0)).join('  ')+' °/s')}else pone('mvv','Gravedad  –\nGiro  –');
  $('mvp').querySelectorAll('li').forEach(e=>e.classList.toggle('s',e.dataset.p?!!V.pos[e.dataset.p]:giroOk(+e.dataset.g)));
  const si=v=>b?v?'Conectado':'Nada enchufado':'–';dl('sod',[['Audífonos',si(b&&s.aud)],['Micrófono de los audífonos',si(b&&s.mic)]]);pone('sov',K.sim.on||!act?'El parlante es del propio control. Los audífonos y su micrófono se enchufan abajo, al centro.':bt(act)?'Por Bluetooth se prueba el parlante. Los audífonos y el micrófono necesitan el cable y un modelo CUH-ZCT2.':act.productId===0x5c4?'Por cable, este modelo no transmite sonido. El parlante se prueba por Bluetooth.':'Por cable se prueban el parlante, los audífonos y el micrófono.');
  dl('bad',[['Batería',b?bateria():'–'],['Cable de carga',b?s.cable?'Conectado':'Desconectado':'–'],['Conexión',modoCon()],['Puerto EXT',b?s.ext?'Accesorio conectado':'Nada conectado':'–']]);pone('bav','La batería se mide en pasos de 10 %. El puerto EXT, junto a los audífonos, es para accesorios y el cargador de base.');
  document.querySelectorAll('#d4 [data-r]').forEach(e=>{const r=[].concat(F()[e.dataset.r]||[]),q=r.find(x=>x.v==='falla')||r.find(x=>x.v==='aviso')||r.find(x=>x.v==='info')||r[0];e.className='res '+(q?.v||'');if(e.textContent!==(q?q.t+'.':''))e.textContent=q?q.t+'.':'';e.hidden=!q});
  const c=L&&L.c.some(Boolean)?'rgb('+L.c+')':'',k=c+(L?.p||'')+I?.gen;if(k!==lz&&$('luz')){lz=k;const[h,q]=[$('luz').querySelector('.ha'),$('luz').querySelector('.ba')];h.style.fill=c||'none';q.style.fill=c||'';for(const e of[$('luz'),$('luz2')]){e.getAnimations?.().forEach(a=>a.cancel());if(L?.p)e.animate([{opacity:1},{opacity:1,offset:.5},{opacity:.12,offset:.5},{opacity:.12}],{duration:500,iterations:Infinity})}$('luz2').style.fill=c&&I?.gen!==1?c:'none'}}
function monta(e){e.innerHTML=HTML;e.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>abreYprueba(b.dataset.t));$('d4c').onclick=()=>Hid.ask();
  const pinta1=async h=>{if(!K.sim.on&&!Hid.dev&&(!K.cur||await Hid.ask(true)!=='ok'))return say('Primero conecta un DualShock 4 y dale permiso al navegador.');await luz(h,$('par').checked)};
  e.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>pinta1(b.dataset.l));$('cop').onchange=x=>pinta1(x.target.value);$('par').onchange=()=>pinta1(L?'#'+L.c.map(x=>x.toString(16).padStart(2,'0')).join(''):$('cop').value)}
function informe(){if(!act&&!K.sim.on&&inf)return inf;const I=info(),o=['Revisión: '+revision(I),'Autenticidad: '+origen(I)];if(I?.hw)o.push('Firmware: '+(I.fecha+' '+I.hora).trim()+' · hardware '+h4(I.hw)+' · versión '+h4(I.fw)+' · consulta 0x81 '+(I.r81==null?'–':I.r81?'contestada':'sin respuesta'));if(I?.mac&&!K.sim.on)o.push('Dirección Bluetooth: '+I.mac);if(act||K.sim.on)o.push('Conexión: '+modoCon()+' · batería '+bateria()+(cal?' · sensores con calibración de fábrica':''));
  if(T.n)o.push('Panel táctil: '+Math.round(cob()*100)+' % cubierto, X '+T.lim[0]+'–'+T.lim[2]+', Y '+T.lim[1]+'–'+T.lim[3]+', hasta '+T.max+(T.max===1?' dedo':' dedos'));if(G.some(q=>q.hi))o.push('Gatillos: '+['L2','R2'].map((c,i)=>c+' '+G[i].lo+'–'+G[i].hi).join(' · '));if(act)inf=o;return o}

/* ───────── 10. Simulador ───────── */
function simula(t,meta,bad){const r=()=>Math.random()-.5,B=Object.fromEntries(K.CS.map(c=>[c,0])),p=[];let g2=[0,0],a=[0,1,0],g=[0,0,0],k=meta?.k;
  if(k==='tactil'){const w=t%5200/5200*NY,f=w|0,x=(w-f)*AN,y=(f+.5)*AL/NY;if(!(bad&&f>2&&x>AN*.7))p.push({id:f,x:x|0,y:y|0})}else if(k==='dos'){p.push({id:1,x:500,y:400});if(!bad)p.push({id:2,x:1400,y:500})}else if(!k&&!K.busy){const w=t/500;if(t%9000<4500)p.push({id:(t/9000|0)%100,x:960+Math.cos(w)*700|0,y:470+Math.sin(w*1.6)*320|0})}else if(bad&&!k&&t%900<60)p.push({id:5,x:1700,y:100});
  if(k==='gat'){const w=Math.min(1,t%2600/2100),v=Math.max(0,Math.min(1,1.25*Math.sin(w*Math.PI)));g2[meta.i]=Math.round(255*(bad&&meta.i===1?Math.min(v,.7):v))}
  if(k==='mov'||(!k&&!K.busy)){const w=t/(k?420:1500),am=k?1:.35;if(k&&w%12<6){a=[Math.sin(w*1.05),Math.cos(w*1.05),0];g=[0,Math.cos(w*3)*170,Math.cos(w*2)*170]}else if(k){a=[0,Math.cos(w*1.05),-Math.sin(w*1.05)];g=[Math.cos(w*2)*170,0,0]}else{a=[Math.sin(w)*am,.93,Math.cos(w*.7)*am*.6];g=[0,0,0]}if(bad&&k)a[0]=Math.min(a[0],.5)}
  const vb=Out.big>50||(Out.small&&!bad)?.12:.004;S=null;llega({t,basico:false,b:B,a:[0,0,0,0],g2,gy:g.map(v=>(v+r()*.6)*16.4|0),ac:a.map(v=>(v+r()*vb)*8192|0),bat:bad?15:7,cable:true,aud:!bad,mic:!bad,ext:false,tq:[p]})}

return{SVG,VB,es,esId,bt,salidas,paquete,oye,monta,pinta,lento,limpia,filas,informe,hallazgos,guiada,mide,reposo,temblor,simula,vivo,pleno,luz,
  st:()=>({b:{...S.b},a:[...S.a]}),
  abre(l){devs=l.filter(es);act=devs[0]||null;S=null;cal=null;if(L)L.p=false;for(const d of devs)ficha(d).catch(e=>log('DualShock 4: '+e.message))},
  cierra(d){devs=d?devs.filter(x=>x!==d):[];if(!devs.includes(act)){ult=act&&datos.get(act)||ult;act=devs[0]||null;S=null;cal=act&&datos.get(act)?.cal||null}if(!devs.length){vol=null;L=null;lz=''}},
  apaga(){S=null;L=null;lz=''},// Copia quieta del esquema, sin marcas, para el menú del juego. Lleva sus colores puestos porque fuera de #pad no valen los estilos.
  esquema(){const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox',VB);e.setAttribute('role','img');e.setAttribute('aria-label','Control DualShock 4');e.innerHTML=SVG;e.querySelectorAll('#tq,#luz2,#mB,#mS,.f,.pz,.nv,.ha,[id^=k]').forEach(x=>x.remove());
    e.querySelectorAll('.key').forEach(x=>{x.style.fill='url(#gk)'});e.querySelector('.ba').style.fill='#2b2e33';e.querySelectorAll('text').forEach(x=>{x.style.cssText='font:700 30px "Saira Semi Condensed","Arial Narrow",sans-serif;fill:#fff;text-anchor:middle'});e.querySelectorAll('[data-c]').forEach(x=>x.removeAttribute('data-c'));['luz','capl','capr'].forEach(k=>e.querySelector('#'+k)?.removeAttribute('id'));return e},
  get S(){return S},get T(){return T},get V(){return V},get L(){return L},get act(){return act},info,set CA(v){CA=v},placa,lee,crc,NOTA,corriente}};
