/* Pantalla de inicio: controles detectados arriba, controles para explorar abajo. Ninguno viene elegido de antemano.
   Para habilitar un control nuevo basta con sumar su clave a LISTOS, una vez que tenga su esquema en MOD (index.html). */
window.INICIO=K=>{
const{$,esc,ident,clase,AD,OT}=K;
const LISTOS=['ds2','ds4'];
// Clave, nombre y foto en Wikimedia Commons; con 1, controles blancos, que en gris translúcido se perderían contra el fondo. Todas de Evan-Amos y de dominio público, salvo las dos acreditadas al pie de la página.
const CAT=[
['PlayStation',[['ps1','PlayStation','PSX-Original-Controller.jpg'],['ds1','DualShock','PSX-DualShock-Controller.jpg'],['ds2','DualShock 2','DualShock 2.jpg'],['ds3','DualShock 3','PlayStation3-DualShock3.png'],['ds4','DualShock 4','DualShock 4.jpg'],['ds5','DualSense','Playstation DualSense Controller.png',1]]],
['Nintendo',[['nes','NES','NES-Controller-Flat.jpg'],['snes','Super Nintendo','SNES-Controller-Flat.jpg'],['n64','Nintendo 64','N64-Controller-Gray.jpg'],['gc','GameCube','Gamecube-controller.jpg'],['wii','Wii Remote y Nunchuk','Nintendo-Wii-Remote-wNunchuk.jpg',1],['wiic','Clásico de Wii','Wii-classic-controller.jpg',1],['wiiu','Wii U Pro','Nintendo-Wii-U-Pro-Controller-Black.jpg'],['joy','Joy-Con','Nintendo-Switch-JoyCon-Grip-FL.jpg'],['spro','Switch Pro','Nintendo-Switch-Pro-Controller-FL.jpg']]],
['Xbox',[['xbox','Xbox','Xbox-s-controller.jpg'],['x360','Xbox 360','Xbox-360-S-Controller.jpg'],['xone','Xbox One','Microsoft-Xbox-One-controller.jpg'],['xser','Xbox Series','Xbox Series Controller Gold Shadow Special Edition.jpg']]],
['Sega',[['sms','Master System','Sega-Master-System-Controllers.jpg'],['md3','Mega Drive','Sega-Genesis-3But-Cont.jpg'],['md6','Mega Drive, 6 botones','Sega-Genesis-6But-Cont.jpg'],['sat','Saturn','Sega-Saturn-Controller-NA-Mk-II-FL.jpg'],['dc','Dreamcast','Sega-Dreamcast-Controller-FL.jpg',1]]],
['Otros clásicos',[['a26','Atari 2600','Atari-2600-Joystick.jpg'],['tg16','TurboGrafx-16','NEC-TurboGrafx-16-Controller-FL.jpg'],['ngcd','Neo Geo CD','Neo-Geo-CD-Controller-FL.jpg']]]];
// Controles que el navegador ya sabe nombrar, con su lugar en la lista
const DE={'054c:0268':'ds3','054c:0ce6':'ds5','054c:0df2':'ds5','045e:028e':'x360','045e:02d1':'xone','045e:02ea':'xone','045e:02fd':'xone','045e:0b12':'xser','045e:0b13':'xser','057e:0306':'wii','057e:0330':'wiiu','057e:0337':'gc','057e:2006':'joy','057e:2007':'joy','057e:2009':'spro'};
const FOTO=Object.fromEntries(CAT.flatMap(g=>g[1]).map(c=>[c[0],'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(c[2])+'?width=330']));
// Si una foto no carga queda este dibujo genérico, que no representa a ningún control en particular.
const ICONO='<svg class="sinf" viewBox="0 0 96 64" aria-hidden="true"><path d="M26 12h44c14 0 22 14 22 30 0 9-5 14-11 14-8 0-11-12-19-12H34c-8 0-11 12-19 12C9 56 4 51 4 42c0-16 8-30 22-30z"/><path d="M24 22h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#fff"/><circle cx="68" cy="26" r="3.6" fill="#fff"/><circle cx="76" cy="34" r="3.6" fill="#fff"/></svg>';
const img=c=>FOTO[c]?`<img src="${FOTO[c]}" alt="" decoding="async">`:ICONO;
const CSS=`.en-inicio .ban,body:not(.en-inicio) #ini{display:none!important}
#cx{background:#15191f;color:#fff;border-radius:12px;padding:20px 24px;margin-bottom:38px}#cx p{font-size:20px;line-height:1.35}#cx small{display:block;color:#c3ccd6;font-size:15px;line-height:1.45;margin-top:4px}
#cx ul{list-style:none;margin:0;padding:0}#cx li{display:grid;grid-template-columns:84px minmax(0,1fr) auto;gap:8px 20px;align-items:center;padding:12px 0;border-top:1px solid #3a414b;animation:llega .35s ease-out}#cx li:first-child{border-top:0;padding-top:2px}#cx li:last-child{padding-bottom:2px}@keyframes llega{from{opacity:0;transform:translateY(-8px)}}
#cx li>span{width:84px;height:62px;background:#fff;border-radius:8px;display:grid;place-items:center;overflow:hidden}#cx li img,#cx li svg{width:100%;height:100%;object-fit:contain;padding:5px;box-sizing:border-box}
#cx .mas{max-width:none;margin-top:14px;padding-top:14px;border-top:1px solid #3a414b}#cx .mas small{margin:0}
.gr{display:grid;grid-template-columns:128px minmax(0,1fr);gap:8px 22px;border-top:1px solid var(--line);padding:18px 0}.gr:first-of-type{margin-top:20px}.gr h3{padding-top:12px}
.cts{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
.ct{all:unset;box-sizing:border-box;position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 8px 10px;border-radius:12px;text-align:center;font:600 17px/1.2 "Saira Semi Condensed","Arial Narrow",sans-serif;color:#7d858d}.ct:disabled{opacity:1}
.ct img,.ct svg{width:100%;height:92px;object-fit:contain;mix-blend-mode:multiply;filter:grayscale(1);opacity:.3;box-sizing:border-box;padding:0 6px}.sinf{fill:#59626c}
.ct.cl img{filter:url(#gris);opacity:.42}.ct.si{cursor:pointer;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}.ct.si img,.ct.si svg{filter:none;opacity:1}.ct.si:hover{background:var(--y);box-shadow:inset 0 0 0 1.5px var(--y)}.ct.si:active{transform:translateY(1px)}.ct:focus-visible{outline:3px solid var(--y);outline-offset:2px;box-shadow:0 0 0 2px #15191f}
.ct i{position:absolute;top:8px;right:8px;font:600 13px/1 "Saira Semi Condensed","Arial Narrow",sans-serif;background:var(--y);color:#15191f;border-radius:5px;padding:4px 7px}.ct.si:hover i{background:#15191f;color:#fff}
@media(max-width:1000px){.cts{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:760px){.gr{grid-template-columns:1fr}.gr h3{padding:0}.cts{grid-template-columns:repeat(3,minmax(0,1fr))}#cx li{grid-template-columns:64px minmax(0,1fr)}#cx li>span{width:64px;height:50px}#cx li button{grid-column:1/-1}}@media(max-width:430px){.cts{grid-template-columns:repeat(2,minmax(0,1fr))}}`;

$('ini').innerHTML=`<style>${CSS}</style><svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="gris" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${'RGB'.split('').map(c=>`<feFunc${c} type="gamma" exponent="3.2"/>`).join('')}</feComponentTransfer></filter></svg><div id="cx" aria-live="polite"></div><h2>Explorar controles</h2><p>En color, los que ya se pueden probar. En gris, los que se irán sumando.</p>`+
CAT.map(([g,l])=>`<section class="gr" style="padding-block:18px"><h3>${g}</h3><div class="cts">${l.map(([k,n,,cl])=>`<button type="button" class="ct${LISTOS.includes(k)?' si':cl?' cl':''}" data-c="${k}"${LISTOS.includes(k)?'':' disabled title="Todavía no disponible"'}>${img(k)}<span>${n}</span></button>`).join('')}</div></section>`).join('');
const rotas=e=>e.querySelectorAll('img').forEach(i=>{i.onerror=()=>{i.outerHTML=ICONO}});rotas($('ini'));
$('ini').querySelectorAll('.ct.si').forEach(b=>b.onclick=()=>K.ir(b.dataset.c));

// Un adaptador doble aparece como dos controles idénticos: aquí se muestra una sola vez.
function conectados(){const g=new Map();
  for(const p of K.getPads()){const{k,name}=ident(p.id),x=g.get(p.id);if(x)x.n++;else g.set(p.id,{k,name,c:clase(p),n:1,i:p.index})}
  // Con permiso previo del navegador, el control se ve apenas se enchufa, antes de la primera pulsación.
  for(const d of K.permitidos())if(![...g.values()].some(x=>x.k===d.k))g.set('hid'+d.k,{k:d.k,name:d.n,c:clase(null,d.k),n:1,i:null});
  return[...g.values()]}
const ficha=x=>{const xb=/xinput|xbox/i.test(x.name)&&!OT[x.k];
  if(x.c==='ds4')return['ds4','DualShock 4',x.i===null?'Conectado. Presiona un botón en él para que el navegador lo lea.':'Listo para probar.','Probar'];
  if(x.c==='ds2')return['ds2','Adaptador para DualShock 2',AD[x.k].n+(x.n>1?', '+x.n+' puertos':'')+'.','Probar'];
  return[DE[x.k]||'',OT[x.k]||(xb?'Control compatible con Xbox':x.name),(xb?'Si es un DualShock 4, cierra DS4Windows o Steam y vuelve a conectarlo. ':'')+'Todavía no tiene pantalla propia. Se puede probar sobre el esquema del DualShock 2.','Probar igual']};
let ant='';
function pinta(){const l=conectados().map(x=>({x,f:ficha(x)})),bl=K.bloqueado(),h=l.length?'<ul>'+l.map(({x,f},i)=>`<li><span>${img(f[0])}</span><p>${esc(f[1])}<small>${esc(f[2])}</small></p><button type="button" class="p" data-i="${i}">${f[3]}</button></li>`).join('')+'</ul><p class="mas"><small>Para sumar otro, conéctalo y presiona cualquiera de sus botones.</small></p>':
    bl?`<p>Esta ventana bloquea los controles.<small>Abre la página en una pestaña normal del navegador: <a style="color:#ffd21f" target="_blank" rel="noopener" href="${esc(bl)}">${esc(bl)}</a></small></p>`:
    '<p>Conecta un control y presiona cualquiera de sus botones.<small>Aparecerá aquí para que entres a probarlo. Puede ser por cable USB, Bluetooth o un adaptador.</small></p>';
  if(h!==ant){ant=h;const e=$('cx');e.innerHTML=h;rotas(e);e.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const{x}=l[+b.dataset.i];K.ir(x.c,x.i)});
    const hay=new Set(l.map(q=>q.f[0]));$('ini').querySelectorAll('.ct').forEach(b=>{const on=hay.has(b.dataset.c),i=b.querySelector('i');if(on&&!i)b.insertAdjacentHTML('beforeend','<i>Conectado</i>');else if(!on)i?.remove()})}}
return{pinta,LISTOS}};
